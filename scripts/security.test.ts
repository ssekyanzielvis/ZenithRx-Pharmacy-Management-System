import {testPatientStore} from './phase2/patient-test-store';
import { registerCollaboratorRoutes } from '../collaboratorRoutes';
import { verifyEmailIdentity } from '../src/services/verifiedIdentity';
import express from 'express';
import { signToken, registerAuthRoutes, requireAuth } from '../authRoutes';
import { registerSyncRoutes } from '../syncRoutes';
import {collaboratorStore} from '../collaboratorStore';

process.env.AUTH_SECRET = process.env.AUTH_SECRET || 'test-secret-123';
process.env.QUANTUM_ENGINEERING_MASTER_KEY = process.env.QUANTUM_ENGINEERING_MASTER_KEY || 'test-master-key-9876';
process.env.QUANTUM_ENGINEER_DEFAULT_ID = process.env.QUANTUM_ENGINEER_DEFAULT_ID || 'QN-ENG-8801';

const tenantA='11111111-1111-4111-8111-111111111111';
const tenantB='22222222-2222-4222-8222-222222222222';
const users=new Map<string,any>();
function identity(id:string,role='staff',rank='Pharmacy Owner',tenant:string|undefined=tenantA) {
 const u={id,email:id+'@test.invalid',email_confirmed_at:new Date().toISOString(),app_metadata:{zenithrx:{active:true,version:1,role,rank_role:rank,tenant_id:tenant}},user_metadata:{}};users.set(id,u);return u;
}
identity('x'); identity('staff-1'); identity('other-owner','staff','Pharmacy Owner',tenantB); identity('cashier','staff','POS Cashier / Dispenser');identity('admin','quantum_admin','Super Admin',undefined);
const provider={verify:async(token:string)=>users.get(token)||null,getUser:async(id:string)=>users.get(id)||null,password:async()=>null,setGrant:async(id:string,grant:any)=>{users.get(id).app_metadata.zenithrx=grant;}};
const claims=(id:string)=>({sub:id,role:users.get(id).app_metadata.zenithrx.role,tenantId:users.get(id).app_metadata.zenithrx.tenant_id,rankRole:users.get(id).app_metadata.zenithrx.rank_role,version:1});
const PORT = 3055;
const BASE = process.env.BASE || `http://127.0.0.1:${PORT}`;
const SECRET = process.env.AUTH_SECRET;
const MASTER = process.env.QUANTUM_ENGINEERING_MASTER_KEY;

let failures = 0;
const check = (name: string, ok: boolean, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  ${extra}`}`);
  if (!ok) failures++;
};

type Opts = { token?: string; body?: unknown; method?: string };
async function api(path: string, { token, body, method }: Opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method: method ?? (body === undefined ? 'GET' : 'POST'),
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data: any = {};
  try {
    data = await res.json();
  } catch {
    /* non-json */
  }
  return { status: res.status, data };
}
const put = (key: string, value: unknown, token?: string, baseVersion = 0) =>
  api(`/api/sync/key/${key}`, { method: 'PUT', token, body: { value: JSON.stringify(value), baseVersion, clientId: 'test' } });
const snapshot = (token: string) => api('/api/sync/snapshot', { token });
const parse = (s: any, k: string) => (s.data.keys?.[k] ? JSON.parse(s.data.keys[k].value) : undefined);

const ORDERS = 'zenithrx_patient_online_orders_v1';
const INBOX = 'zenithrx_notification_inbox_v1';
const SUPPLIERS = 'zenithrx_suppliers_v1';
const REGISTRY = 'zenithrx_certified_pharmacies_v1';

async function ensureServer() {
  const app = express();
  app.use(express.json());
  registerAuthRoutes(app,provider,testPatientStore());
  registerCollaboratorRoutes(app);
  registerSyncRoutes(app);
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.post('/api/ai/counseling', requireAuth(), (_req, res) => res.json({ ok: true }));
  app.post('/api/patient/orders', requireAuth(), (_req, res) => res.json({ ok: true }));
  app.post('/api/files/upload-url', requireAuth(), (_req, res) => res.json({ ok: true }));
  app.post('/api/payments/initiate', requireAuth(), (_req, res) => res.json({ ok: true }));
  app.post('/api/payments/webhook/flutterwave', (_req, res) => res.json({ received: true }));
  app.get('/api/patient/orders/:patientId', requireAuth(), (req, res) => {
    const user = (req as any).auth;
    if (user && user.role === 'patient' && user.sub !== req.params.patientId) {
      return res.status(403).json({ error: 'Access denied: cannot access another patient data' });
    }
    return res.json({ orders: [] });
  });
  await new Promise<void>((resolve) => {
    app.listen(PORT, '127.0.0.1', () => resolve());
  });
}

(async () => {
  await ensureServer();
  console.log('\n— Unauthenticated access —');
  check('GET /api/health is public', (await api('/api/health')).status === 200);
  for (const [name, p, b] of [
    ['sync snapshot', '/api/sync/snapshot', undefined],
    ['AI counseling', '/api/ai/counseling', {}],
    ['patient orders', '/api/patient/orders', {}],
    ['file upload-url', '/api/files/upload-url', {}],
    ['payment initiate', '/api/payments/initiate', {}],
  ] as const) {
    check(`${name} requires auth (401)`, (await api(p, { body: b as any })).status === 401);
  }
  const wh = await api('/api/payments/webhook/flutterwave', { body: {} });
  check('payment webhook is NOT blocked by token auth', !JSON.stringify(wh.data).includes('Authentication required'), JSON.stringify(wh.data));

  console.log('\n— Token integrity —');
  const good = signToken(claims('x'), 60, SECRET);
  check('valid staff token accepted', (await snapshot(good)).status === 200);
  check('token signed with wrong secret rejected', (await snapshot(signToken(claims('x'), 60, 'wrong'))).status === 401);
  check('expired token rejected', (await snapshot(signToken(claims('x'), -10, SECRET))).status === 401);
  const [body, sig] = good.split('.');
  const forgedBody = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(body, 'base64url').toString()), role: 'quantum_admin' })).toString('base64url');
  check('role-escalated payload (bad signature) rejected', (await snapshot(`${forgedBody}.${sig}`)).status === 401);
  check('garbage token rejected', (await snapshot('not.a.token')).status === 401);

  console.log('\n— Patient accounts —');
  const phoneA = `+25670${Math.floor(1000000 + Math.random() * 8999999)}`;
  const phoneB = `+25675${Math.floor(1000000 + Math.random() * 8999999)}`;
  const weak = await api('/api/auth/patient/register', { body: { fullName: 'Weak Pw', phone: phoneA, password: 'short' } });
  check('weak password rejected (400)', weak.status === 400);
  const regA = await api('/api/auth/patient/register', { body: { fullName: 'Alice Test', phone: phoneA, email: `a${Date.now()}@t.ug`, password: 'Passw0rd!x', district: 'Kampala' } });
  check('register patient A returns token', regA.status === 200 && !!regA.data.token);
  const regB = await api('/api/auth/patient/register', { body: { fullName: 'Bob Test', phone: phoneB, password: 'Passw0rd!y', district: 'Jinja' } });
  check('register patient B returns token', regB.status === 200 && !!regB.data.token);
  check('duplicate phone rejected (409)', (await api('/api/auth/patient/register', { body: { fullName: 'Dup', phone: phoneA, password: 'Passw0rd!z' } })).status === 409);
  check('password is never returned', !JSON.stringify(regA.data).includes('Passw0rd'));
  check('correct login works', (await api('/api/auth/patient/login', { body: { identifier: phoneA, password: 'Passw0rd!x' } })).status === 200);
  check('wrong password rejected (401)', (await api('/api/auth/patient/login', { body: { identifier: phoneA, password: 'nope-nope-1' } })).status === 401);
  check('passwordless login to demo account rejected', (await api('/api/auth/patient/login', { body: { identifier: 'grace.nakato@gmail.com', password: 'anything1' } })).status === 401);
  check('empty password rejected', (await api('/api/auth/patient/login', { body: { identifier: phoneA, password: '' } })).status === 401);
  let last = 0;
  for (let i = 0; i < 6; i++) last = (await api('/api/auth/patient/login', { body: { identifier: phoneB, password: `bad-guess-${i}` } })).status;
  check('brute force locks the account (429)', last === 429);
  check('lockout also blocks the correct password', (await api('/api/auth/patient/login', { body: { identifier: phoneB, password: 'Passw0rd!y' } })).status === 429);

  const A = regA.data.token as string;
  const B = regB.data.token as string;
  const idA = regA.data.patient.id as string;
  const idB = regB.data.patient.id as string;

  console.log('\n— Quantum admin —');
  check('admin login with wrong key rejected', (await api('/api/auth/admin/login', { body: { employeeId: 'QN-ENG-8801', key: 'admin' } })).status === 401);
  check('legacy hardcoded keys rejected', (await api('/api/auth/admin/login', { body: { employeeId: 'QN-ENG-8801', key: 'QUANTUM-SYS-2026' } })).status === 401);
  check('right key + wrong engineer id rejected', (await api('/api/auth/admin/login', { body: { employeeId: 'HACKER-1', key: MASTER } })).status === 401);
  const adm = await api('/api/auth/admin/login', { body: { employeeId: 'QN-ENG-8801', key: MASTER } });
  check('configured legacy key is also rejected', adm.status === 401);
  const verifiedAdmin=await api('/api/auth/staff/exchange',{body:{accessToken:'admin'}});
  check('verified administrator exchange succeeds',verifiedAdmin.status===200 && !!verifiedAdmin.data.token);
  const ADMIN = verifiedAdmin.data.token as string;
  const staff = signToken(claims('staff-1'), 300, SECRET);

  console.log('\nPhase 2: critical data cannot use generic synchronization');
  for(const key of [ORDERS,SUPPLIERS,REGISTRY,INBOX,'zenithrx_prescriptions_lifecycle','zenithrx_pos_transactions','zenithrx_inventory']) {
    for(const [label,token] of [['staff',staff],['patient',A],['admin',ADMIN]]) {
      check(label+' cannot mirror critical collection '+key,(await put(key,[{id:'test'}],token)).status===403);
    }
    check('critical collection absent from snapshot '+key,parse(await snapshot(staff),key)===undefined);
  }
  const articleKey='zenithrx_health_articles_v1';
  check('staff cannot publish public reference content',(await put(articleKey,[],staff)).status===403);
  check('patient cannot publish public reference content',(await put(articleKey,[],A)).status===403);
  check('administrator can publish reference content',(await put(articleKey,[{id:'reference',title:'Test article'}],ADMIN)).status===200);
  check('patient can read public reference content',parse(await snapshot(A),articleKey)?.[0]?.id==='reference');
  check('patient cannot read another patient API orders',(await api('/api/patient/orders/'+idB,{token:A})).status===403);
  const noTok=await fetch(BASE+'/api/sync/stream');
  check('stream without token rejected',noTok.status===401);

  console.log('\nVerified identity regression cases');
  check('invalid provider credentials rejected',(await api('/api/auth/staff/exchange',{body:{accessToken:'invalid'}})).status===403);
  const unapproved=identity('unapproved');unapproved.app_metadata={};unapproved.user_metadata={role:'Super Admin',is_super_admin:true};
  check('signup metadata cannot elevate role',(await api('/api/auth/staff/exchange',{body:{accessToken:'unapproved'}})).status===403);
  check('unauthorized collaborator creation rejected',(await api('/api/collaborators/invitations',{body:{email:'person@test.invalid',rankRole:'Super Admin'}})).status===401);
  const cashier=signToken(claims('cashier'),300,SECRET);
  check('cashier cannot create collaborators',(await api('/api/collaborators/invitations',{token:cashier,body:{email:'person@test.invalid',rankRole:'Super Admin'}})).status===403);
  check('owner cannot grant administrator',(await api('/api/collaborators/invitations',{token:staff,body:{email:'person@test.invalid',rankRole:'Super Admin'}})).status===403);
  check('owner cannot grant another tenant',(await api('/api/collaborators/invitations',{token:staff,body:{email:'person@test.invalid',rankRole:'Assistant Pharmacist',tenantId:tenantB}})).status===403);
  check('plaintext credential fields rejected',(await api('/api/collaborators/invitations',{token:ADMIN,body:{email:'person@test.invalid',rankRole:'Super Admin',password:'never-store-this'}})).status===400);
  const platformInvite=await api('/api/collaborators/invitations',{token:ADMIN,body:{email:'platform@test.invalid',fullName:'Platform Delegate',rankRole:'Domain Admin',domainScope:'CLINICAL_OVERSIGHT',permissions:{policyConfiguration:true,aiSafetyControls:true,collaboratorManagement:false}}});
  check('verified Super Admin can invite scoped platform administrator',platformInvite.status===201 && platformInvite.data.collaborator?.domainScope==='CLINICAL_OVERSIGHT');
  const platformInvitee=identity('platform');platformInvitee.email='platform@test.invalid';platformInvitee.app_metadata={};
  check('scoped platform invitation can be accepted',(await api('/api/collaborators/accept',{body:{token:platformInvite.data.invitationToken,accessToken:'platform'}})).status===200);
  const platformSession=await api('/api/auth/staff/exchange',{body:{accessToken:'platform'}});
  check('delegated administrator is not elevated to Super Admin',platformSession.status===200 && platformSession.data.role==='platform_admin' && platformSession.data.profile?.isSuperAdmin===false && platformSession.data.profile?.domainScope==='CLINICAL_OVERSIGHT');
  check('duplicate active platform invitation is rejected',(await api('/api/collaborators/invitations',{token:ADMIN,body:{email:'platform@test.invalid',rankRole:'Domain Admin',domainScope:'CLINICAL_OVERSIGHT',permissions:{}}})).status===409);
  check('legacy collaborator synchronization retired',(await api('/api/collaborators/sync',{token:ADMIN,body:{}})).status===410);
  const invite=await api('/api/collaborators/invitations',{token:staff,body:{email:'invitee@test.invalid',rankRole:'Assistant Pharmacist',tenantId:tenantA}});
  check('authorized owner can issue invitation',invite.status===201 && !!invite.data.invitationToken);
  check('invitation list does not disclose tokens',!JSON.stringify((await api('/api/collaborators',{token:staff})).data).includes(invite.data.invitationToken));
  check('wrong identity cannot accept invitation',(await api('/api/collaborators/accept',{body:{token:invite.data.invitationToken,accessToken:'cashier'}})).status===403);
  const invitee=identity('invitee');invitee.app_metadata={};
  check('verified addressed identity accepts invitation',(await api('/api/collaborators/accept',{body:{token:invite.data.invitationToken,accessToken:'invitee'}})).status===200);
  check('invitation cannot be replayed',(await api('/api/collaborators/accept',{body:{token:invite.data.invitationToken,accessToken:'invitee'}})).status===409);
  const resendOriginal=await api('/api/collaborators/invitations',{token:staff,body:{email:'resend@test.invalid',rankRole:'Assistant Pharmacist',tenantId:tenantA}});
  const resent=await api('/api/collaborators/'+resendOriginal.data.collaborator.id+'/resend',{token:staff,body:{}});
  check('resend rotates invitation token even when provider is unavailable',resent.status===200 && resent.data.invitationToken!==resendOriginal.data.invitationToken);
  check('replaced invitation token is invalid',(await api('/api/collaborators/invite/'+resendOriginal.data.invitationToken)).status===404);
  check('immediate repeated resend is rate limited',(await api('/api/collaborators/'+resendOriginal.data.collaborator.id+'/resend',{token:staff,body:{}})).status===429);
  const revokedInvite=await api('/api/collaborators/invitations',{token:staff,body:{email:'revoked@test.invalid',rankRole:'Assistant Pharmacist',tenantId:tenantA}});
  check('authorized owner can revoke pending invitation',(await api('/api/collaborators/'+revokedInvite.data.collaborator.id+'/revoke',{token:staff,body:{}})).status===200);
  check('revoked invitation reports revoked state',(await api('/api/collaborators/invite/'+revokedInvite.data.invitationToken)).status===410);
  const interrupted=await api('/api/collaborators/invitations',{token:staff,body:{email:'reconcile@test.invalid',rankRole:'Assistant Pharmacist',tenantId:tenantA}});
  const reconcileUser=identity('reconcile');reconcileUser.email='reconcile@test.invalid';reconcileUser.app_metadata.zenithrx={active:true,version:1,role:'staff',rank_role:'Assistant Pharmacist',tenant_id:tenantA};
  const interruptedRecord=await collaboratorStore.byId(interrupted.data.collaborator.id);if(!interruptedRecord)throw new Error('reconciliation fixture missing');interruptedRecord.status='ACCEPTING';interruptedRecord.userId='reconcile';await collaboratorStore.save(interruptedRecord,'INVITATION_PENDING');
  const reconciled=await api('/api/collaborators/'+interruptedRecord.id+'/reconcile-activation',{token:staff,body:{}});
  check('matching provider grant safely finalizes interrupted activation',reconciled.status===200&&reconciled.data.collaborator.status==='ACTIVE');
  const mismatch=await api('/api/collaborators/invitations',{token:staff,body:{email:'mismatch@test.invalid',rankRole:'Assistant Pharmacist',tenantId:tenantA}});
  const mismatchUser=identity('mismatch');mismatchUser.email='mismatch@test.invalid';mismatchUser.app_metadata.zenithrx={active:true,version:1,role:'staff',rank_role:'Finance & Claims Officer',tenant_id:tenantA};
  const mismatchRecord=await collaboratorStore.byId(mismatch.data.collaborator.id);if(!mismatchRecord)throw new Error('mismatch fixture missing');mismatchRecord.status='ACCEPTING';mismatchRecord.userId='mismatch';await collaboratorStore.save(mismatchRecord,'INVITATION_PENDING');
  check('reconciliation refuses a mismatched identity grant',(await api('/api/collaborators/'+mismatchRecord.id+'/reconcile-activation',{token:staff,body:{}})).status===409);
  check('cashier cannot change inventory',(await put(SUPPLIERS,[],cashier)).status===403);
  const other=signToken(claims('other-owner'),300,SECRET);
  check('cross-tenant snapshot hides supplier data',parse(await snapshot(other),SUPPLIERS)===undefined);
  check('cross-tenant personal data write denied',(await put(ORDERS,[{id:'o1',patient_id:idA,tenant_id:tenantA}],other)).status===403);
  check('invalid OTP rejected',await verifyEmailIdentity({verifyOtp:async()=>({data:{},error:{message:'invalid'}})} as any,'a@test.invalid','123456')===null);
  check('OTP without provider session rejected',await verifyEmailIdentity({verifyOtp:async()=>({data:{user:{email_confirmed_at:'yes'}},error:null})} as any,'a@test.invalid','123456')===null);
  const otpSession={access_token:'verified',user:{email:'a@test.invalid',email_confirmed_at:new Date().toISOString()}};
  check('provider-verified OTP succeeds',await verifyEmailIdentity({verifyOtp:async()=>({data:{session:otpSession,user:otpSession.user},error:null})} as any,'a@test.invalid','123456')===otpSession);
  check('logout revokes session',(await api('/api/auth/logout',{token:cashier,body:{}})).status===200 && (await snapshot(cashier)).status===401);
  users.get('staff-1').app_metadata.zenithrx.version++;
  check('grant version change revokes existing token',(await snapshot(staff)).status===401);
  const expiredUser=identity('expired-user');expiredUser.app_metadata.zenithrx.expires_at=new Date(Date.now()-1000).toISOString();
  check('expired account grant cannot create a session',(await api('/api/auth/staff/exchange',{body:{accessToken:'expired-user'}})).status===403);

  // Storage can carry a token, but cannot supply verified authority.
  const memoryStorage=()=>{const m=new Map<string,string>();return {get length(){return m.size;},key:(i:number)=>[...m.keys()][i]??null,getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>m.set(k,v),removeItem:(k:string)=>m.delete(k),clear:()=>m.clear()};};
  Object.assign(globalThis,{localStorage:memoryStorage(),sessionStorage:memoryStorage(),window:{dispatchEvent:()=>true}});
  const client=await import('../src/services/authSession');
  client.setAuthToken(ADMIN,'quantum_admin');
  check('stored administrator role alone grants no privileges',client.getAuthRole()===null);
  const originalFetch=globalThis.fetch;
  globalThis.fetch=async()=>new Response(JSON.stringify({error:'Invalid session'}),{status:401});
  check('rejected stored token cannot authenticate',await client.validateAuthSession()===null && client.getAuthRole()===null);
  globalThis.fetch=originalFetch;
  let limited=false;
  for(let i=0;i<65;i++) {
    const response=await fetch(`${BASE}/api/auth/admin/login`,{method:'POST',headers:{'Content-Type':'application/json','X-Forwarded-For':`203.0.113.${i}`},body:'{}'});
    if(response.status===429) {limited=!!response.headers.get('Retry-After');break;}
  }
  check('spoofed forwarded addresses cannot bypass rate limit',limited);
  console.log(failures ? `\n${failures} FAILED` : '\nALL PASSED');
  process.exit(failures ? 1 : 0);
})();
