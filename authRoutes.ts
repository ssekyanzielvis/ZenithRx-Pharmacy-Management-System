import {patientIdentityStore,type PatientIdentityStore} from './patientIdentityStore';
let patientStore:PatientIdentityStore=patientIdentityStore;
/**
 * ZenithRx Authentication & Authorization (server-side)
 * ---------------------------------------------------------------------------
 * Replaces the previous client-side checks. Roles:
 *   patient        – registered patient (password, scrypt-hashed, server-stored)
 *   staff          – pharmacy staff; proven by exchanging a valid Supabase JWT
 *   quantum_admin  – Quantum Networks engineer; key verified on the server only
 *
 * Tokens are HMAC-SHA256 signed, expiring, and carry no secrets.
 *
 * Env:
 *   AUTH_SECRET                       signing secret (random per boot if unset → logins reset on restart)
    */
import type { Express, NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createClient, type User } from '@supabase/supabase-js';
import { supabaseIdentity, trustedGrant, type IdentityProvider } from './securityIdentity';
export let identityProvider: IdentityProvider = supabaseIdentity;

export type Role = 'patient' | 'staff' | 'quantum_admin' | 'platform_admin';


export interface AuthClaims {
  sub: string;
  role: Role;
  name?: string;
  phone?: string;
  tenantId?: string;
  version?: number;
  rankRole?: string;
  domainScope?: string;
  adminPermissions?: string[];
  jti?: string;
  v?: number;
  iat: number;
  exp: number;
}

declare module 'express-serve-static-core' {
  interface Request {
    auth?: AuthClaims;
  }
}

const IS_PROD = process.env.NODE_ENV === 'production';
const DEMO_ENABLED = false; // Authentication always requires verified credentials.

const _BOOT_SECRET = crypto.randomBytes(32).toString('hex');
export function getAuthSecret(): string {
  if (IS_PROD && (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32)) throw new Error('AUTH_SECRET must contain at least 32 random characters in production');
  return process.env.AUTH_SECRET || _BOOT_SECRET;
}

if (!process.env.AUTH_SECRET) {
  console.warn('[Auth] AUTH_SECRET not set — using a random per-boot secret (all sessions reset on restart). Set AUTH_SECRET in .env.');
  if (IS_PROD) console.error('[Auth] AUTH_SECRET is REQUIRED in production.');
}

// ─── Tokens ──────────────────────────────────────────────────────────────────
const b64 = (b: Buffer | string) => Buffer.from(b).toString('base64url');

export function signToken(claims: Omit<AuthClaims, 'iat' | 'exp'>, ttlSeconds: number, secret?: string): string {
  const actualSecret = secret ?? getAuthSecret();
  const now = Math.floor(Date.now() / 1000);
  const body = b64(JSON.stringify({ ...claims, v: 2, jti: crypto.randomUUID(), iat: now, exp: now + ttlSeconds }));
  const sig = crypto.createHmac('sha256', actualSecret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifyToken(token: string | undefined, secret?: string): AuthClaims | null {
  const actualSecret = secret ?? getAuthSecret();
  if (!token || token.length > 4096) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig || token.split('.').length !== 2) return null;
  const expected = crypto.createHmac('sha256', actualSecret).update(body).digest();
  let given: Buffer;
  try {
    given = Buffer.from(sig, 'base64url');
  } catch {
    return null;
  }
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  try {
    const claims = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as AuthClaims;
    const now = Math.floor(Date.now() / 1000);
    if (claims.v !== 2 || typeof claims.sub !== 'string' || !claims.sub || !['patient','staff','quantum_admin','platform_admin'].includes(claims.role) || !Number.isFinite(claims.exp) || !Number.isFinite(claims.iat) || claims.exp <= now || claims.iat > now + 30 || claims.iat < Number(process.env.AUTH_MIN_ISSUED_AT || 0) || typeof claims.jti !== 'string' || revokedSessions.has(claims.jti)) return null;
    return claims;
  } catch {
    return null;
  }
}

const revocationFile = path.join(process.cwd(), '.data', 'revoked-sessions.json');
const revokedSessions = new Map<string, number>();
if (fs.existsSync(revocationFile)) {
  const records = JSON.parse(fs.readFileSync(revocationFile, 'utf8'));
  for (const [id, expiry] of Object.entries(records)) if (Number(expiry) > Date.now()/1000) revokedSessions.set(id, Number(expiry));
}
export function revokeSession(claims: AuthClaims) {
  if (!claims.jti) return;
  revokedSessions.set(claims.jti, claims.exp);
  for (const [id, expiry] of revokedSessions) if (expiry <= Date.now()/1000) revokedSessions.delete(id);
  fs.mkdirSync(path.dirname(revocationFile), {recursive:true});
  fs.writeFileSync(revocationFile + '.tmp', JSON.stringify(Object.fromEntries(revokedSessions)), {mode:0o600});
  fs.renameSync(revocationFile + '.tmp', revocationFile);
}
export async function validateClaims(claims: AuthClaims | null): Promise<AuthClaims | null> {
  if (!claims || !claims.jti || revokedSessions.has(claims.jti) || claims.exp <= Date.now()/1000) return null;
  if (claims.role === 'patient') {const account=await patientStore.get(claims.sub);return account?.active && account.session_version===claims.version?claims:null;}
  const grant = trustedGrant(await identityProvider.getUser(claims.sub));
  return grant && grant.role === claims.role && grant.version === claims.version && grant.tenant_id === claims.tenantId && grant.rank_role === claims.rankRole && grant.domain_scope === claims.domainScope && JSON.stringify(grant.permissions || []) === JSON.stringify(claims.adminPermissions || []) ? claims : null;
}
export async function claimsFromRequest(req: Request): Promise<AuthClaims | null> {
  const header = req.headers.authorization;
  const bearer = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  const streamToken = req.path === '/api/sync/stream' && typeof req.query.token === 'string' ? req.query.token : undefined;
  return validateClaims(verifyToken(bearer || streamToken));
}
export function securityAudit(event: string, actor = 'anonymous', outcome = 'denied') {
  console.info(JSON.stringify({type:'security', event, actor, outcome, at:new Date().toISOString()}));
}
export function requireAuth(...roles: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const claims = await claimsFromRequest(req);
      if (!claims) return res.status(401).json({ error: 'Authentication required' });
      if (roles.length && !roles.includes(claims.role)) {
        securityAudit('ROLE_DENIED', claims.sub);
        return res.status(403).json({ error: 'Your role is not permitted to perform this action' });
      }
      req.auth = claims;
      return next();
    } catch { return res.status(503).json({error:'Identity verification unavailable'}); }
  };
}

// ─── Password hashing (scrypt) ───────────────────────────────────────────────
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}
const DUMMY_HASH = hashPassword(crypto.randomBytes(8).toString('hex'));

function verifyPassword(password: string, stored: string): boolean {
  if(!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored)||password.length>128)return false;
  const [saltHex, hashHex] = stored.split(':');
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

const safeEqual = (a: string, b: string) =>
  crypto.timingSafeEqual(crypto.createHash('sha256').update(a).digest(), crypto.createHash('sha256').update(b).digest());

// ─── Brute-force lockout ─────────────────────────────────────────────────────
const attempts = new Map<string, { fails: number; lockedUntil: number }>();
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;

function lockState(key: string) {
  const a = attempts.get(key);
  if (a && a.lockedUntil > Date.now()) return Math.ceil((a.lockedUntil - Date.now()) / 1000);
  return 0;
}
function recordFail(key: string) {
  const a = attempts.get(key) ?? { fails: 0, lockedUntil: 0 };
  a.fails += 1;
  if (a.fails >= MAX_FAILS) {
    a.lockedUntil = Date.now() + LOCK_MS;
    a.fails = 0;
  }
  attempts.set(key, a);
}
const clearFails = (key: string) => attempts.delete(key);
const ipOf = (req: Request) => req.ip || req.socket.remoteAddress || 'ip';

function audit(event: string, detail: string) {
  console.log(`[Audit] ${new Date().toISOString()} ${event} ${detail}`);
}

// ─── Patient store ───────────────────────────────────────────────────────────
export interface PatientProfile {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  nin?: string;
  district: string;
  address?: string;
  dateOfBirth?: string;
  gender?: 'Female' | 'Male' | 'Other';
  allergies: string[];
  chronicConditions: string[];
  registeredAt: string;
  avatarUrl?: string;
}
function getSb(){const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;return url&&key?createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}):null;}

export const normalizePhone = (p: string) => (p || '').replace(/[^0-9]/g, '').replace(/^0/, '256');
const PATIENT_TTL = 7 * 24 * 3600;
const ADMIN_TTL = 2 * 3600;
const STAFF_TTL = 8 * 3600;

function patientSession(profile: PatientProfile) {
  const token = signToken({ sub: profile.id, role: 'patient', name: profile.fullName, phone: normalizePhone(profile.phone) }, PATIENT_TTL);
  return { success: true, token, expiresAt: new Date(Date.now() + PATIENT_TTL * 1000).toISOString(), patient: profile };
}

const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const strList = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => (x as string).slice(0, 120)).slice(0, 30) : []);

// ─── Routes ──────────────────────────────────────────────────────────────────
export function registerAuthRoutes(app: Express, provider: IdentityProvider = supabaseIdentity, patientsBackend:PatientIdentityStore=patientIdentityStore) {
  patientStore=patientsBackend;
  getAuthSecret();
  app.use('/api', (_req,res,next)=>{res.setHeader('Cache-Control','no-store');next();});
  identityProvider = provider;
  getAuthSecret();
  app.use('/api/auth', authRateLimit);
  app.use('/api/pharmacies/register', authRateLimit);


  // Certified pharmacy registration -> certified_pharmacies (+ tenants) in Supabase
  app.post('/api/pharmacies/register', async (req, res) => {
    const b = req.body ?? {};
    const row = {
      pharmacy_name: str(b.pharmacyName),
      nda_license_no: str(b.ndaLicenseNo, 100).toUpperCase(),
      premise_category: str(b.premiseCategory, 100) || 'Community Retail Pharmacy',
      district: str(b.district, 100) || 'Kampala',
      physical_address: str(b.physicalAddress, 300),
      business_tin: str(b.businessTin, 50) || '1000000000',
      supervising_pharmacist_name: str(b.supervisingPharmacistName),
      psu_reg_no: str(b.psuRegNo, 100).toUpperCase(),
      contact_email: str(b.contactEmail, 255).toLowerCase(),
      contact_phone: str(b.contactPhone, 50),
      package_tier: str(b.packageTier, 50) || 'Professional',
      billing_cycle: b.billingCycle === 'yearly' ? 'yearly' : 'monthly',
      approval_status: 'Pending Admin Verification',
    };
    if (!row.pharmacy_name || !row.nda_license_no || !row.psu_reg_no || !row.supervising_pharmacist_name || !row.physical_address || !row.contact_phone || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.contact_email)) {
      return res.status(400).json({ error: 'Pharmacy name, NDA licence, PSU number, pharmacist, address, phone and a valid email are required.' });
    }
    const sb = getSb();
    if (!sb) return res.status(503).json({ error: 'Registry database is not configured.' });

    const { data, error } = await sb.from('certified_pharmacies').insert(row).select('id').single();
    if (error || !data) {
      const dup = error?.code === '23505';
      console.warn('[Registry] certified_pharmacies insert failed:', error?.message);
      return res.status(dup ? 409 : 500).json({ error: dup ? 'A pharmacy with this NDA licence or contact email is already registered.' : 'Could not save the registration. Please try again.' });
    }
    // Tenant row so users/inventory can reference this pharmacy (same id). Non-fatal if the schema differs.
    const { error: tErr } = await sb.from('tenants').upsert({
      id: data.id,
      name: row.pharmacy_name,
      slug: `${row.pharmacy_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${String(data.id).slice(0, 6)}`,
      location: `${row.physical_address}, ${row.district}`,
      contact_phone: row.contact_phone,
      contact_email: row.contact_email,
      package_tier: row.package_tier,
      nda_license_no: row.nda_license_no,
      nda_verified: false,
      supervising_pharmacist: row.supervising_pharmacist_name,
      billing_status: 'pending_renewal',
    });
    if (tErr) console.warn('[Registry] tenants upsert note:', tErr.message);
    audit('PHARMACY_REGISTERED', data.id);
    return res.json({ success: true, id: data.id });
  });

  app.post('/api/pharmacies/:id/approve', requireAuth('quantum_admin'), async (req, res) => {
    const sb = getSb();
    if (!sb) return res.status(503).json({error:'Registry database is not configured.'});
    const pharmacyId = str(req.params.id, 80);
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(pharmacyId)) return res.status(400).json({error:'Valid pharmacy registration required.'});
    const {data:pharmacy,error:readError}=await sb.from('certified_pharmacies')
      .select('id,pharmacy_name,contact_email,approval_status').eq('id',pharmacyId).maybeSingle();
    if(readError || !pharmacy)return res.status(404).json({error:'Pharmacy registration was not found.'});
    if(pharmacy.approval_status==='Approved')return res.status(409).json({error:'Pharmacy registration is already approved.'});

    let owner:User|null=null;
    for(let page=1;page<=10 && !owner;page++){
      const listed=await sb.auth.admin.listUsers({page,perPage:1000});
      if(listed.error)return res.status(503).json({error:'Verified owner identity lookup is unavailable.'});
      owner=(listed.data.users as User[]).find((user:User)=>user.email?.toLowerCase()===String(pharmacy.contact_email).toLowerCase()) || null;
      if(listed.data.users.length<1000)break;
    }
    if(!owner)return res.status(409).json({error:'The registered owner has not created an identity account.'});
    if(!owner.email_confirmed_at)return res.status(409).json({error:'The registered owner must verify the email address before approval.'});
    if(owner.user_metadata?.requested_pharmacy_id!==pharmacyId)return res.status(409).json({error:'The verified identity is not bound to this pharmacy registration. Manual identity review is required.'});

    const grant={version:1,role:'staff' as const,tenant_id:pharmacyId,rank_role:'Pharmacy Owner',active:true};
    try{
      await identityProvider.setGrant(owner.id,grant);
      const reviewedAt=new Date().toISOString();
      const {data:approved,error:updateError}=await sb.from('certified_pharmacies').update({approval_status:'Approved',reviewed_by:req.auth!.sub,reviewed_at:reviewedAt,admin_notes:str(req.body?.notes,1000)||'Approved after verified identity and regulatory review.'}).eq('id',pharmacyId).neq('approval_status','Approved').select('id,pharmacy_name,contact_email,approval_status').single();
      if(updateError || !approved){
        await identityProvider.setGrant(owner.id,{...grant,version:2,active:false}).catch(()=>undefined);
        return res.status(409).json({error:'Approval could not be committed. Owner access remains inactive.'});
      }
      const tenantUpdate=await sb.from('tenants').update({nda_verified:true,billing_status:'active'}).eq('id',pharmacyId);
      if(tenantUpdate.error){
        await identityProvider.setGrant(owner.id,{...grant,version:2,active:false}).catch(()=>undefined);
        await sb.from('certified_pharmacies').update({approval_status:'Under Regulatory Review',admin_notes:'Tenant activation failed; owner grant was revoked pending reconciliation.'}).eq('id',pharmacyId);
        return res.status(503).json({error:'Tenant activation failed. Owner access remains inactive pending reconciliation.'});
      }
      securityAudit('PHARMACY_OWNER_APPROVED',req.auth!.sub,'allowed');
      return res.json({success:true,pharmacy:approved,message:'Pharmacy approved. The verified owner can now sign in.'});
    }catch{
      securityAudit('PHARMACY_OWNER_APPROVAL_FAILED',req.auth!.sub,'failed');
      return res.status(503).json({error:'Verified owner access could not be activated.'});
    }
  });

  const patientHandler=(fn:(req:Request,res:Response)=>Promise<unknown>)=>async(req:Request,res:Response)=>{
    try{await fn(req,res);}
    catch(error:any){
      const code=typeof error?.code==='string'?error.code:'IDENTITY_BACKEND_UNAVAILABLE';
      // Record only the database category. Provider messages can contain submitted values.
      console.error(JSON.stringify({event:'patient_identity_operation_failed',code}));
      const duplicate=code==='23505';
      const diagnostic=IS_PROD?'':` Diagnostic code: ${code}.`;
      res.status(duplicate?409:503).json({error:(duplicate
        ?'Account already exists or requires reviewed migration. Sign in or request account recovery.'
        :'Patient identity operation was rejected by the configured database. No operation was confirmed.')+diagnostic});
    }
  };
  const session=(account:any)=>({success:true,token:signToken({sub:account.subject,role:'patient',version:account.session_version,name:account.profile.fullName},PATIENT_TTL),patient:account.profile});
  const passwordValid=(p:unknown):p is string=>typeof p==='string'&&p.length>=8&&p.length<=128&&/[A-Za-z]/.test(p)&&/\d/.test(p);
  app.post('/api/auth/patient/register',patientHandler(async(req,res)=>{
    const b=req.body||{},fullName=str(b.fullName),phone=normalizePhone(str(b.phone,30)),email=str(b.email,120).toLowerCase();
    if(!fullName||phone.length<9||phone.length>15||!passwordValid(b.password)||(email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)))return res.status(400).json({error:'Name, valid phone/email and a password of 8-128 characters including a letter and number are required.'});
    const subject=crypto.randomUUID(),profile={id:subject,fullName,phone,email,district:str(b.district),address:str(b.address,300),nin:str(b.nin,30)||undefined,gender:(b.gender==='Female'||b.gender==='Male'||b.gender==='Other')?b.gender:undefined,dateOfBirth:str(b.dateOfBirth,20)||undefined,allergies:strList(b.allergies),chronicConditions:strList(b.chronicConditions),registeredAt:new Date().toISOString()};
    const account=await patientStore.command('register',subject,{profile,phone,email,passwordHash:hashPassword(b.password)});
    securityAudit('PATIENT_REGISTERED',subject,'allowed');res.json(session(account));
  }));
  app.post('/api/auth/patient/login',patientHandler(async(req,res)=>{
    const identifier=str(req.body?.identifier,120).toLowerCase(),password=typeof req.body?.password==='string'?req.body.password:'',lockKey=`patient:${ipOf(req)}:${identifier}`;
    if(lockState(lockKey))return res.status(429).json({error:'Too many attempts. Try again later.'});
    const account=await patientStore.find(identifier),ok=verifyPassword(password,account?.password_hash||DUMMY_HASH);
    if(!account?.active||!ok){recordFail(lockKey);securityAudit('PATIENT_LOGIN_FAILED');return res.status(401).json({error:'Invalid phone/email or password.'});}
    clearFails(lockKey);res.json(session(account));
  }));
  app.post('/api/auth/patient/demo',(_req,res)=>res.status(404).json({error:'Demo authentication is disabled'}));
  app.get('/api/auth/patient/profile',requireAuth('patient'),patientHandler(async(req,res)=>{const account=await patientStore.get(req.auth!.sub);res.json({success:true,patient:account!.profile});}));
  app.put('/api/auth/patient/profile',requireAuth('patient'),patientHandler(async(req,res)=>{
    const current=(await patientStore.get(req.auth!.sub))!,b=req.body||{};
    const payload={fullName:str(b.fullName)||current.profile.fullName,district:b.district===undefined?current.profile.district:str(b.district),address:b.address===undefined?current.profile.address:str(b.address,300),allergies:b.allergies===undefined?current.profile.allergies:strList(b.allergies),chronicConditions:b.chronicConditions===undefined?current.profile.chronicConditions:strList(b.chronicConditions)};
    const account=await patientStore.command('profile',req.auth!.sub,payload);res.json({success:true,patient:account.profile});
  }));
  app.post('/api/auth/patient/recovery',patientHandler(async(req,res)=>{
    const identifier=str(req.body?.identifier,120).toLowerCase();if(!identifier)return res.status(400).json({error:'Enter your registered phone or email.'});
    await patientStore.requestRecovery(identifier);res.json({success:true,message:'Recovery request received for identity review. Contact pharmacy support with your request details. No reset message has been sent.'});
  }));
  app.post('/api/auth/patient/reset',patientHandler(async(req,res)=>{
    if(!passwordValid(req.body?.password)||!/^[a-f0-9]{64}$/.test(req.body?.token||''))return res.status(400).json({error:'Valid recovery token and new password required.'});
    try{await patientStore.command('reset','',{tokenHash:crypto.createHash('sha256').update(req.body.token).digest('hex'),passwordHash:hashPassword(req.body.password)});res.json({success:true,message:'Password changed. Sign in again; previous sessions are revoked.'});}catch{return res.status(400).json({error:'Recovery token is invalid, expired or already used.'});}
  }));
  app.post('/api/auth/patient/recovery/:id/approve',requireAuth('quantum_admin'),patientHandler(async(req,res)=>{
    const evidence=str(req.body?.evidence,1000);if(evidence.length<20||req.body?.identityReviewed!==true)return res.status(400).json({error:'Documented identity review and explicit approval required.'});
    const sb=getSb();if(!sb)return res.status(503).json({error:'Identity storage unavailable'});
    const {data:request,error}=await sb.from('patient_recovery_requests').select('*').eq('id',req.params.id).is('token_hash',null).single();if(error||!request)return res.status(409).json({error:'Recovery request unavailable'});
    const account=await patientStore.find(request.identifier);if(!account)return res.status(409).json({error:'Account requires reviewed legacy migration'});
    const token=crypto.randomBytes(32).toString('hex');const {data:approved,error:write}=await sb.from('patient_recovery_requests').update({subject:account.subject,reviewed_by:req.auth!.sub,review_evidence:evidence,token_hash:crypto.createHash('sha256').update(token).digest('hex'),expires_at:new Date(Date.now()+30*60000).toISOString()}).eq('id',request.id).is('token_hash',null).select('id').single();if(write||!approved)return res.status(409).json({error:'Recovery approval conflicted'});
    securityAudit('PATIENT_RECOVERY_APPROVED',req.auth!.sub,'allowed');res.json({success:true,token,message:'Deliver once through the independently verified contact channel. Do not log this token.'});
  }));

  // Retired key authentication: recovery uses the existing verified Supabase account.
  app.post('/api/auth/admin/login', (_req, res) => {
    securityAudit('RETIRED_ADMIN_KEY_LOGIN');
    return res.status(401).json({error:'Use your verified account sign-in; engineering keys are no longer accepted.'});
  });
  app.post('/api/auth/staff/exchange', async (req, res) => {
    try {
      const token = typeof req.body?.accessToken === 'string' ? req.body.accessToken : '';
      const user = token ? await identityProvider.verify(token) : null;
      const grant = trustedGrant(user);
      if (!user || !grant) {
        securityAudit('EXCHANGE_DENIED');
        return res.status(403).json({error:'Verified email and approved account access are required. Contact your administrator.'});
      }
      const claims = {sub:user.id, role:grant.role, tenantId:grant.tenant_id, rankRole:grant.rank_role, domainScope:grant.domain_scope, adminPermissions:grant.permissions || [], version:grant.version, name:user.user_metadata?.full_name || user.email};
      const ttl = 15 * 60;
      securityAudit('SESSION_ISSUED',user.id,'allowed');
      return res.json({success:true, token:signToken(claims,ttl), role:grant.role, expiresAt:new Date(Date.now()+ttl*1000).toISOString(), claims, profile:{id:user.id,email:user.email,fullName:claims.name,rankRole:grant.rank_role,tenantId:grant.tenant_id || '',domainScope:grant.domain_scope,adminPermissions:grant.permissions || [],isPlatformAdmin:grant.role==='platform_admin',isSuperAdmin:grant.role==='quantum_admin',isOwner:grant.rank_role==='Pharmacy Owner',isEmailVerified:true}});
    } catch { return res.status(503).json({error:'Identity verification unavailable'}); }
  });
  app.post('/api/auth/staff/demo', (_req,res)=>res.status(404).json({error:'Not found'}));
  app.post('/api/auth/logout', requireAuth(), async (req,res)=>{
    try { if(req.auth!.role==='patient')await patientStore.command('revoke',req.auth!.sub,{});else revokeSession(req.auth!); securityAudit('SESSION_REVOKED',req.auth!.sub,'allowed'); return res.json({success:true}); }
    catch { return res.status(503).json({error:'Could not persist session revocation'}); }
  });
  app.get('/api/auth/me', requireAuth(), (req,res)=>res.json({success:true,claims:req.auth}));
}

const authBuckets = new Map<string, {count:number; until:number}>();
export function authRateLimit(req: Request, res: Response, next: NextFunction) {
  const now=Date.now();
  for(const [key,value] of authBuckets) if(value.until<=now) authBuckets.delete(key);
  const key=ipOf(req);
  const b=authBuckets.get(key) || {count:0,until:now+60000};
  if(authBuckets.size>=10000 && !authBuckets.has(key)) return res.status(429).json({error:'Try again later'});
  b.count++; authBuckets.set(key,b);
  if(b.count>60) { securityAudit('RATE_LIMITED'); res.setHeader('Retry-After','60'); return res.status(429).json({error:'Too many authentication requests'}); }
  next();
}
