import type { Express, Request } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import { authRateLimit, identityProvider, requireAuth, securityAudit } from './authRoutes';
import { STAFF_RANKS, trustedGrant, type AccessGrant } from './securityIdentity';

interface Invitation {
  id:string; tokenHash:string; email:string; fullName:string; tenantId?:string;
  role:AccessGrant['role']; rankRole:string; createdBy:string; expiresAt:string; accessExpiresAt?:string;
  status:'INVITATION_PENDING'|'ACCEPTING'|'ACTIVE'|'REVOKED'; userId?:string;
}
const hash=(value:string)=>crypto.createHash('sha256').update(value).digest('hex');
const file=path.join(process.cwd(),'.data','verified-invitations.json');
const invites:Invitation[]=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[];
function persist() {
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file+'.tmp',JSON.stringify(invites),{mode:0o600});
  fs.renameSync(file+'.tmp',file);
}
function dto(i:Invitation) { return {id:i.id,email:i.email,fullName:i.fullName,tenantId:i.tenantId,role:i.rankRole,rankRole:i.rankRole,status:i.status,expiresAt:i.accessExpiresAt,invitationExpiresAt:i.expiresAt,userId:i.userId}; }
function manages(req:Request,i:Invitation) {
  return req.auth?.role==='quantum_admin' || (req.auth?.rankRole==='Pharmacy Owner' && i.role==='staff' && i.rankRole!=='Pharmacy Owner' && i.tenantId===req.auth.tenantId);
}
export function registerCollaboratorRoutes(app:Express) {
  app.use('/api/collaborators',authRateLimit);
  app.get('/api/collaborators/invite/:token',(req,res)=>{
    const i=invites.find(i=>i.tokenHash===hash(req.params.token));
    if(!i || i.status!=='INVITATION_PENDING' || Date.parse(i.expiresAt)<=Date.now()) return res.status(404).json({error:'Invitation invalid or expired'});
    return res.json({success:true,collaborator:dto(i)});
  });
  app.post('/api/collaborators/accept',async(req,res)=>{
    const i=invites.find(i=>i.tokenHash===hash(String(req.body?.token || '')));
    if(!i || i.status!=='INVITATION_PENDING' || Date.parse(i.expiresAt)<=Date.now() || (i.accessExpiresAt && Date.parse(i.accessExpiresAt)<=Date.now())) return res.status(400).json({error:'Invitation invalid, used or expired'});
    try {
      const user=await identityProvider.verify(String(req.body?.accessToken || ''));
      if(!user?.email_confirmed_at || (user.banned_until && Date.parse(user.banned_until)>Date.now()) || user.email?.toLowerCase()!==i.email) return res.status(403).json({error:'Sign in with the verified email addressed by this invitation'});
      const issuer=trustedGrant(await identityProvider.getUser(i.createdBy));
      if(!issuer || (issuer.role!=='quantum_admin' && !(issuer.rank_role==='Pharmacy Owner' && issuer.tenant_id===i.tenantId && i.role==='staff' && i.rankRole!=='Pharmacy Owner'))) return res.status(403).json({error:'Invitation issuer is no longer authorized'});
      const prior=trustedGrant(user);
      if(prior && (prior.role!==i.role || prior.tenant_id!==i.tenantId)) return res.status(409).json({error:'Existing account scope differs; an administrator must review the transfer'});
      // Recheck after asynchronous identity lookup; only one request may claim the invite.
      if(i.status!=='INVITATION_PENDING') return res.status(409).json({error:'Invitation already being accepted'});
      i.status='ACCEPTING'; persist();
      try {
        await identityProvider.setGrant(user.id,{role:i.role,rank_role:i.rankRole,tenant_id:i.tenantId,active:true,expires_at:i.accessExpiresAt,version:(user.app_metadata?.zenithrx?.version || 0)+1});
      } catch(error) { i.status='INVITATION_PENDING'; persist(); throw error; }
      i.userId=user.id; i.status='ACTIVE'; persist();
      securityAudit('INVITATION_ACCEPTED',user.id,'allowed');
      return res.json({success:true,collaborator:dto(i)});
    } catch { return res.status(503).json({error:'Invitation acceptance unavailable; contact your administrator before retrying'}); }
  });
  // Everything else in this namespace requires a verified administrator or owner.
  app.use('/api/collaborators',requireAuth('staff','quantum_admin'),(req,res,next)=>{
    if(req.auth!.role!=='quantum_admin' && req.auth!.rankRole!=='Pharmacy Owner') { securityAudit('COLLABORATOR_DENIED',req.auth!.sub); return res.status(403).json({error:'Account management permission required'}); }
    next();
  });
  app.get('/api/collaborators',(req,res)=>res.json({success:true,collaborators:invites.filter(i=>manages(req,i)).map(dto)}));
  app.post('/api/collaborators/invitations',(req,res)=>{
    const b=req.body || {};
    // Never accept credential fields, arbitrary permission maps or caller-supplied inviter.
    if(['password','engineeringMasterKey','isSuperAdmin','permissions','accessRights'].some(k=>k in b)) return res.status(400).json({error:'Credential and permission fields are not accepted'});
    const email=String(b.email || '').trim().toLowerCase();
    const rankRole=String(b.rankRole || '');
    const role=rankRole==='Super Admin'?'quantum_admin':'staff';
    const tenantId=role==='staff'?String(b.tenantId || ''):undefined;
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length>254 || (role==='staff' && (!STAFF_RANKS.includes(rankRole as any) || !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(tenantId!)))) return res.status(400).json({error:'Valid email, approved role and tenant UUID required'});
    const raw=crypto.randomBytes(32).toString('hex');
    if(b.expiresAt && (!Number.isFinite(Date.parse(b.expiresAt)) || Date.parse(b.expiresAt)<=Date.now())) return res.status(400).json({error:'Access expiry must be a future timestamp'});
    const i:Invitation={id:crypto.randomUUID(),tokenHash:hash(raw),email,fullName:String(b.fullName || '').slice(0,200),role,rankRole,tenantId,createdBy:req.auth!.sub,expiresAt:new Date(Date.now()+48*3600000).toISOString(),status:'INVITATION_PENDING'};
    if(!manages(req,i)) return res.status(403).json({error:'Cannot grant this role or tenant'});
    if(b.expiresAt) i.accessExpiresAt=new Date(b.expiresAt).toISOString();
    try {
      const base=new URL(process.env.APP_URL || 'http://localhost:3000');
      if(process.env.NODE_ENV==='production' && base.protocol!=='https:') return res.status(503).json({error:'Secure application URL required'});
      const invitationLink=new URL('/#accept-invite?token='+raw,base).href;
      invites.push(i); persist();
      securityAudit('INVITATION_CREATED',req.auth!.sub,'allowed');
      return res.status(201).json({success:true,collaborator:dto(i),invitationLink,invitationToken:raw});
    } catch { const index=invites.indexOf(i); if(index>=0) invites.splice(index,1); return res.status(503).json({error:'Could not persist invitation'}); }
  });
  app.post('/api/collaborators/send-invite-email',async(req,res)=>{
    const i=invites.find(i=>i.id===req.body?.id && i.tokenHash===hash(String(req.body?.token || '')));
    if(!i || !manages(req,i) || i.status!=='INVITATION_PENDING' || Date.parse(i.expiresAt)<=Date.now()) return res.status(403).json({error:'Valid authorized invitation required'});
    if(!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.APP_URL) return res.status(503).json({error:'Email service not configured; share the generated invitation securely'});
    try {
      const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT || 587),secure:process.env.SMTP_PORT==='465',requireTLS:process.env.SMTP_PORT!=='465',auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});
      const link=new URL('/#accept-invite?token='+encodeURIComponent(req.body.token),process.env.APP_URL).href;
      await transport.sendMail({from:process.env.SMTP_USER,to:i.email,subject:'ZenithRx account invitation',text:'Sign in or create an account with your verified email, then accept this invitation: '+link+'\nExpires: '+i.expiresAt});
      securityAudit('INVITATION_SENT',req.auth!.sub,'allowed');
      return res.json({success:true});
    } catch { return res.status(502).json({error:'Invitation email was not sent'}); }
  });
  app.post('/api/collaborators/:id/resend',(req,res)=>{
    const i=invites.find(i=>i.id===req.params.id);
    if(!i || !manages(req,i) || i.status!=='INVITATION_PENDING') return res.status(403).json({error:'Pending authorized invitation required'});
    const previous={...i};
    try {
      const base=new URL(process.env.APP_URL || 'http://localhost:3000');
      if(process.env.NODE_ENV==='production' && base.protocol!=='https:') return res.status(503).json({error:'Secure application URL required'});
      const raw=crypto.randomBytes(32).toString('hex');
      i.tokenHash=hash(raw); i.expiresAt=new Date(Date.now()+48*3600000).toISOString(); i.createdBy=req.auth!.sub;
      persist(); securityAudit('INVITATION_ROTATED',req.auth!.sub,'allowed');
      return res.json({success:true,collaborator:dto(i),invitationToken:raw,invitationLink:new URL('/#accept-invite?token='+raw,base).href});
    } catch {Object.assign(i,previous);return res.status(503).json({error:'Invitation could not be rotated'});}
  });
  app.post('/api/collaborators/:id/revoke',async(req,res)=>{
    const i=invites.find(i=>i.id===req.params.id);
    if(!i || !manages(req,i) || i.userId===req.auth!.sub) return res.status(403).json({error:'Cannot revoke this account'});
    try {
      if(i.userId) {
        const user=await identityProvider.getUser(i.userId); const grant=trustedGrant(user);
        if(grant && (grant.role!==i.role || grant.tenant_id!==i.tenantId || grant.rank_role!==i.rankRole)) return res.status(409).json({error:'Account scope changed; review before revocation'});
        if(grant) await identityProvider.setGrant(i.userId,{...grant,active:false,version:grant.version+1});
      }
      i.status='REVOKED'; persist(); securityAudit('ACCESS_REVOKED',req.auth!.sub,'allowed'); return res.json({success:true});
    } catch { return res.status(503).json({error:'Could not revoke access'}); }
  });
  app.post('/api/collaborators/sync',(_req,res)=>res.status(410).json({error:'Client-defined account synchronization is retired; use verified invitations'}));
  app.post('/api/collaborators/send-quantum-credentials',(_req,res)=>res.status(410).json({error:'Master keys are retired; use verified account invitations'}));
}
