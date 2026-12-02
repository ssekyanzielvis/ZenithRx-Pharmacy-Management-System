import type { Express, Request } from 'express';
import crypto from 'crypto';
import { authRateLimit, identityProvider, requireAuth, securityAudit } from './authRoutes';
import { STAFF_RANKS, trustedGrant, type AccessGrant } from './securityIdentity';
import { sendInvitationEmail, verifyEmailConfiguration } from './emailService';
import {collaboratorStore, type Invitation} from './collaboratorStore';
const PLATFORM_ROLES=['Domain Admin','Admin Collaborator'] as const;
const PLATFORM_SCOPES=['FINANCE','INVENTORY','CLINICAL_OVERSIGHT','SECURITY_COMPLIANCE','FULL_PLATFORM'] as const;
const PLATFORM_PERMISSIONS=['tenantOnboarding','tierManagement','policyConfiguration','dispensingOverrides','posSettings','aiSafetyControls','collaboratorManagement','complianceExport'] as const;
const hash=(value:string)=>crypto.createHash('sha256').update(value).digest('hex');
function dto(i:Invitation) { return {id:i.id,email:i.email,fullName:i.fullName,tenantId:i.tenantId,role:i.rankRole,rankRole:i.rankRole,domainScope:i.domainScope,permissions:Object.fromEntries(PLATFORM_PERMISSIONS.map(p=>[p,i.permissions?.includes(p) || false])),status:i.status,createdAt:i.createdAt,grantedAt:i.createdAt,invitationSentAt:i.invitationSentAt,emailDeliveryStatus:i.deliveryStatus,emailDeliveryAttemptedAt:i.deliveryAttemptedAt,emailDeliveryAttemptCount:i.deliveryAttemptCount || 0,emailDeliveryErrorCategory:i.deliveryErrorCategory,providerMessageId:i.providerMessageId,invitationAcceptedAt:i.acceptedAt,revokedAt:i.revokedAt,expiresAt:i.accessExpiresAt,invitationExpiresAt:i.expiresAt,userId:i.userId,createdBy:i.createdBy,grantAppliedAt:i.grantAppliedAt,activationLastCheckedAt:i.activationLastCheckedAt,activationErrorCategory:i.activationErrorCategory}; }
function manages(req:Request,i:Invitation) {
  return (req.auth?.role==='quantum_admin' && req.auth.rankRole==='Super Admin') || (req.auth?.role==='platform_admin' && req.auth.adminPermissions?.includes('collaboratorManagement')===true && i.role==='platform_admin') || (req.auth?.rankRole==='Pharmacy Owner' && i.role==='staff' && i.rankRole!=='Pharmacy Owner' && i.tenantId===req.auth.tenantId);
}
function grantMatches(i:Invitation,g:AccessGrant|null){
 if(!g||!g.active||g.role!==i.role||g.rank_role!==i.rankRole||g.tenant_id!==i.tenantId||g.domain_scope!==i.domainScope)return false;
 const expected=[...(i.permissions||[])].sort(),actual=[...(g.permissions||[])].sort();
 return expected.length===actual.length&&expected.every((permission,index)=>permission===actual[index])&&(!i.accessExpiresAt||g.expires_at===i.accessExpiresAt);
}
export function registerCollaboratorRoutes(app:Express) {
  app.use('/api/collaborators',authRateLimit);
  app.get('/api/collaborators/invite/:token',async(req,res)=>{
   try {
    const i=await collaboratorStore.byToken(hash(req.params.token));
    if(!i) return res.status(404).json({error:'Invitation not found',code:'INVITATION_INVALID'});
    if(i.status==='ACTIVE') return res.status(409).json({error:'Invitation already accepted',code:'INVITATION_ACCEPTED'});
    if(i.status==='REVOKED') return res.status(410).json({error:'Invitation revoked',code:'INVITATION_REVOKED'});
    if(i.status==='EXPIRED' || Date.parse(i.expiresAt)<=Date.now()){if(i.status!=='EXPIRED'){const previous=i.status;i.status='EXPIRED';await collaboratorStore.save(i,previous);}return res.status(410).json({error:'Invitation expired',code:'INVITATION_EXPIRED'});}
    if(i.status!=='INVITATION_PENDING') return res.status(409).json({error:'Invitation is being processed',code:'INVITATION_PROCESSING'});
    return res.json({success:true,collaborator:dto(i)});
   } catch {return res.status(503).json({error:'Invitation storage unavailable',code:'INVITATION_STORAGE_UNAVAILABLE'});}
  });
  app.post('/api/collaborators/accept',async(req,res)=>{
   try {
    const i=await collaboratorStore.byToken(hash(String(req.body?.token || '')));
    if(!i) return res.status(404).json({error:'Invitation invalid',code:'INVITATION_INVALID'});
    if(i.status==='REVOKED') return res.status(410).json({error:'Invitation revoked',code:'INVITATION_REVOKED'});
    if(i.status==='ACTIVE') return res.status(409).json({error:'Invitation already accepted',code:'INVITATION_ACCEPTED'});
    if(i.status!=='INVITATION_PENDING' || Date.parse(i.expiresAt)<=Date.now() || (i.accessExpiresAt && Date.parse(i.accessExpiresAt)<=Date.now())) {if(Date.parse(i.expiresAt)<=Date.now()){i.status='EXPIRED';await collaboratorStore.save(i,'INVITATION_PENDING');}return res.status(410).json({error:'Invitation expired or unavailable',code:'INVITATION_EXPIRED'});}
      const user=await identityProvider.verify(String(req.body?.accessToken || ''));
      if(!user?.email_confirmed_at || (user.banned_until && Date.parse(user.banned_until)>Date.now()) || user.email?.toLowerCase()!==i.email) return res.status(403).json({error:'Sign in with the verified email addressed by this invitation'});
      const issuer=trustedGrant(await identityProvider.getUser(i.createdBy));
      if(!issuer || (i.role==='platform_admin' ? issuer.role!=='quantum_admin' || issuer.rank_role!=='Super Admin' : (issuer.role!=='quantum_admin' && !(issuer.rank_role==='Pharmacy Owner' && issuer.tenant_id===i.tenantId && i.role==='staff' && i.rankRole!=='Pharmacy Owner')))) return res.status(403).json({error:'Invitation issuer is no longer authorized'});
      const prior=trustedGrant(user);
      if(prior && (prior.role!==i.role || prior.tenant_id!==i.tenantId)) return res.status(409).json({error:'Existing account scope differs; an administrator must review the transfer'});
      // Recheck after asynchronous identity lookup; only one request may claim the invite.
      i.status='ACCEPTING';i.userId=user.id;i.activationLastCheckedAt=new Date().toISOString();delete i.activationErrorCategory;
      if(!await collaboratorStore.save(i,'INVITATION_PENDING'))return res.status(409).json({error:'Invitation already being accepted',code:'INVITATION_PROCESSING'});
      try {
        await identityProvider.setGrant(user.id,{role:i.role,rank_role:i.rankRole,tenant_id:i.tenantId,domain_scope:i.domainScope,permissions:i.permissions,active:true,expires_at:i.accessExpiresAt,version:(user.app_metadata?.zenithrx?.version || 0)+1});
      } catch(error) { i.status='INVITATION_PENDING';delete i.userId;i.activationErrorCategory='IDENTITY_GRANT_FAILED';await collaboratorStore.save(i,'ACCEPTING');throw error; }
      i.status='ACTIVE';i.grantAppliedAt=new Date().toISOString();i.acceptedAt=i.grantAppliedAt;
      if(!await collaboratorStore.save(i,'ACCEPTING'))throw new Error('Invitation activation conflict');
      securityAudit('INVITATION_ACCEPTED',user.id,'allowed');
      return res.json({success:true,collaborator:dto(i)});
   } catch { return res.status(503).json({error:'Invitation acceptance unavailable; contact your administrator before retrying'}); }
  });
  // Everything else in this namespace requires a verified administrator or owner.
  app.use('/api/collaborators',requireAuth('staff','quantum_admin','platform_admin'),(req,res,next)=>{
    if(req.auth!.role!=='quantum_admin' && req.auth!.rankRole!=='Pharmacy Owner' && !req.auth!.adminPermissions?.includes('collaboratorManagement')) { securityAudit('COLLABORATOR_DENIED',req.auth!.sub); return res.status(403).json({error:'Account management permission required'}); }
    next();
  });
  app.get('/api/collaborators',async(req,res)=>{try{const rows=await collaboratorStore.list();return res.json({success:true,collaborators:rows.filter(i=>manages(req,i)).map(dto)});}catch{return res.status(503).json({error:'Collaborator storage unavailable'});}});
  app.get('/api/collaborators/email/diagnostics',async(req,res)=>{
    if(req.auth!.role!=='quantum_admin' || req.auth!.rankRole!=='Super Admin') return res.status(403).json({error:'Super Admin email diagnostics permission required'});
    const diagnostics=await verifyEmailConfiguration();
    securityAudit('EMAIL_DIAGNOSTICS_CHECKED',req.auth!.sub,diagnostics.status==='OPERATIONAL'?'allowed':'failed');
    return res.status(diagnostics.status==='OPERATIONAL'?200:503).json({success:diagnostics.status==='OPERATIONAL',diagnostics});
  });
  app.post('/api/collaborators/:id/reconcile-activation',async(req,res)=>{
   try{
    const i=await collaboratorStore.byId(req.params.id);
    if(!i||!manages(req,i)||i.status!=='ACCEPTING'||!i.userId)return res.status(403).json({error:'Reconciliation requires an authorized activation in progress'});
    const user=await identityProvider.getUser(i.userId);i.activationLastCheckedAt=new Date().toISOString();
    if(!user||user.email?.toLowerCase()!==i.email){i.activationErrorCategory='IDENTITY_NOT_FOUND';await collaboratorStore.save(i,'ACCEPTING');return res.status(409).json({error:'The addressed identity could not be verified; no authority was changed'});}
    if(!grantMatches(i,trustedGrant(user))){i.activationErrorCategory='GRANT_MISMATCH';await collaboratorStore.save(i,'ACCEPTING');securityAudit('INVITATION_RECONCILIATION_MISMATCH',req.auth!.sub,'failed');return res.status(409).json({error:'Identity grant does not exactly match this invitation; manual security review required'});}
    i.status='ACTIVE';i.grantAppliedAt=i.grantAppliedAt||i.activationLastCheckedAt;i.acceptedAt=i.acceptedAt||i.activationLastCheckedAt;delete i.activationErrorCategory;
    if(!await collaboratorStore.save(i,'ACCEPTING'))return res.status(409).json({error:'Activation changed during reconciliation'});
    securityAudit('INVITATION_RECONCILED',req.auth!.sub,'allowed');return res.json({success:true,collaborator:dto(i)});
   }catch{return res.status(503).json({error:'Activation reconciliation unavailable'});}
  });
  app.post('/api/collaborators/invitations',async(req,res)=>{
    const b=req.body || {};
    // Never accept credential fields, arbitrary permission maps or caller-supplied inviter.
    if(['password','engineeringMasterKey','isSuperAdmin','accessRights'].some(k=>k in b)) return res.status(400).json({error:'Credential and client-defined access fields are not accepted'});
    const email=String(b.email || '').trim().toLowerCase();
    const rankRole=String(b.rankRole || '');
    const platformRole=PLATFORM_ROLES.includes(rankRole as any);
    const role:AccessGrant['role']=rankRole==='Super Admin'?'quantum_admin':platformRole?'platform_admin':'staff';
    const tenantId=role==='staff'?String(b.tenantId || ''):undefined;
    const domainScope=platformRole?String(b.domainScope || '') as AccessGrant['domain_scope']:undefined;
    const permissions=platformRole && b.permissions && typeof b.permissions==='object'?PLATFORM_PERMISSIONS.filter(p=>b.permissions[p]===true):undefined;
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length>254 || (role==='staff' && (!STAFF_RANKS.includes(rankRole as any) || !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(tenantId!))) || (platformRole && (!PLATFORM_SCOPES.includes(domainScope as any) || req.auth!.role!=='quantum_admin' || req.auth!.rankRole!=='Super Admin'))) return res.status(400).json({error:'Valid email, approved role and scope are required'});
    const raw=crypto.randomBytes(32).toString('hex');
    if(b.expiresAt && (!Number.isFinite(Date.parse(b.expiresAt)) || Date.parse(b.expiresAt)<=Date.now())) return res.status(400).json({error:'Access expiry must be a future timestamp'});
    const i:Invitation={id:crypto.randomUUID(),tokenHash:hash(raw),email,fullName:String(b.fullName || '').slice(0,200),role,rankRole,tenantId,domainScope,permissions,createdBy:req.auth!.sub,createdAt:new Date().toISOString(),expiresAt:new Date(Date.now()+48*3600000).toISOString(),status:'INVITATION_PENDING',deliveryStatus:'NOT_SENT',deliveryAttemptCount:0};
    if(!manages(req,i)) return res.status(403).json({error:'Cannot grant this role or tenant'});
    if(b.expiresAt) i.accessExpiresAt=new Date(b.expiresAt).toISOString();
    try {
      const base=new URL(process.env.APP_URL || 'http://localhost:3000');
      if(process.env.NODE_ENV==='production' && base.protocol!=='https:') return res.status(503).json({error:'Secure application URL required'});
      const invitationLink=new URL('/#accept-invite?token='+raw,base).href;
      await collaboratorStore.create(i);
      securityAudit('INVITATION_CREATED',req.auth!.sub,'allowed');
      return res.status(201).json({success:true,collaborator:dto(i),invitationLink,invitationToken:raw});
    } catch(error:any) {return res.status(error?.code==='23505'?409:503).json({error:error?.code==='23505'?'A current invitation already exists for this identity':'Could not persist invitation',code:error?.code==='23505'?'INVITATION_DUPLICATE':'INVITATION_STORAGE_UNAVAILABLE'}); }
  });
  app.post('/api/collaborators/send-invite-email',async(req,res)=>{
   try {
    const i=await collaboratorStore.byId(String(req.body?.id||''));
    if(i?.tokenHash!==hash(String(req.body?.token || '')))return res.status(403).json({error:'Valid authorized invitation required'});
    if(!i || !manages(req,i) || i.status!=='INVITATION_PENDING' || Date.parse(i.expiresAt)<=Date.now()) return res.status(403).json({error:'Valid authorized invitation required'});
    const base=process.env.APP_PUBLIC_URL || process.env.APP_URL || 'http://localhost:3000';
    const result=await sendInvitationEmail({to:i.email,recipientName:i.fullName,role:i.rankRole,domainScope:i.domainScope,tenantScope:i.tenantId || 'Platform scope',invitedBy:req.auth!.name || req.auth!.sub,expiresAt:i.expiresAt,invitationUrl:new URL('/#accept-invite?token='+encodeURIComponent(req.body.token),base).href,idempotencyKey:`collaborator-invite:${i.id}:${i.tokenHash}`});
    i.deliveryAttemptedAt=new Date().toISOString();i.deliveryAttemptCount=(i.deliveryAttemptCount || 0)+result.attemptCount;i.deliveryStatus=result.status;i.deliveryErrorCategory=result.errorCategory;
    if(result.accepted){i.invitationSentAt=i.deliveryAttemptedAt;i.providerMessageId=result.messageId;delete i.deliveryErrorCategory;}
    if(!await collaboratorStore.save(i,'INVITATION_PENDING'))return res.status(409).json({error:'Invitation changed before delivery status was recorded'});
    securityAudit(result.accepted?'INVITATION_PROVIDER_ACCEPTED':'INVITATION_DELIVERY_FAILED',req.auth!.sub,result.accepted?'allowed':'failed');
    return res.status(result.accepted?200:502).json({success:result.accepted,delivery:{status:result.status,attemptedAt:i.deliveryAttemptedAt,attemptCount:i.deliveryAttemptCount,errorCategory:result.errorCategory,message:result.message}});
   }catch{return res.status(503).json({error:'Invitation delivery status could not be persisted'});}
  });
  app.post('/api/collaborators/:id/resend',async(req,res)=>{
   try {
    const i=await collaboratorStore.byId(req.params.id);
    if(!i || !manages(req,i) || !['INVITATION_PENDING','EXPIRED'].includes(i.status)) return res.status(403).json({error:'Pending or expired authorized invitation required'});
    if(i.lastResendAt && Date.now()-Date.parse(i.lastResendAt)<60_000){res.setHeader('Retry-After','60');return res.status(429).json({error:'Wait before resending this invitation',code:'RESEND_RATE_LIMITED'});}
    const previousStatus=i.status;
      const base=new URL(process.env.APP_PUBLIC_URL || process.env.APP_URL || 'http://localhost:3000');
      if(process.env.NODE_ENV==='production' && base.protocol!=='https:') return res.status(503).json({error:'Secure application URL required'});
      const raw=crypto.randomBytes(32).toString('hex');
      i.tokenHash=hash(raw); i.status='INVITATION_PENDING';i.expiresAt=new Date(Date.now()+48*3600000).toISOString(); i.createdBy=req.auth!.sub;i.lastResendAt=new Date().toISOString();i.deliveryStatus='NOT_SENT';i.deliveryAttemptCount=0;delete i.invitationSentAt;delete i.deliveryAttemptedAt;delete i.deliveryErrorCategory;delete i.providerMessageId;
      if(!await collaboratorStore.save(i,previousStatus))return res.status(409).json({error:'Invitation changed before it could be rotated',code:'INVITATION_CONFLICT'});
      securityAudit('INVITATION_ROTATED',req.auth!.sub,'allowed');
      const invitationLink=new URL('/#accept-invite?token='+raw,base).href;
      const delivery=await sendInvitationEmail({to:i.email,recipientName:i.fullName,role:i.rankRole,domainScope:i.domainScope,tenantScope:i.tenantId || 'Platform scope',invitedBy:req.auth!.name || req.auth!.sub,expiresAt:i.expiresAt,invitationUrl:invitationLink,idempotencyKey:`collaborator-invite:${i.id}:${i.tokenHash}`});
      i.deliveryAttemptedAt=new Date().toISOString();i.deliveryAttemptCount=delivery.attemptCount;i.deliveryStatus=delivery.status;i.deliveryErrorCategory=delivery.errorCategory;if(delivery.accepted){i.invitationSentAt=i.deliveryAttemptedAt;i.providerMessageId=delivery.messageId;}await collaboratorStore.save(i,'INVITATION_PENDING');
      return res.json({success:true,collaborator:dto(i),invitationToken:raw,invitationLink,delivery:{status:delivery.status,message:delivery.message,errorCategory:delivery.errorCategory}});
   } catch {return res.status(503).json({error:'Invitation could not be rotated'});}
  });
  app.post('/api/collaborators/:id/revoke',async(req,res)=>{
    const i=await collaboratorStore.byId(req.params.id).catch(()=>null);
    if(!i || !manages(req,i) || i.userId===req.auth!.sub) return res.status(403).json({error:'Cannot revoke this account'});
    try {
      if(i.userId) {
        const user=await identityProvider.getUser(i.userId); const grant=trustedGrant(user);
        if(grant && (grant.role!==i.role || grant.tenant_id!==i.tenantId || grant.rank_role!==i.rankRole)) return res.status(409).json({error:'Account scope changed; review before revocation'});
        if(grant) await identityProvider.setGrant(i.userId,{...grant,active:false,version:grant.version+1});
      }
      const priorStatus=i.status;i.status='REVOKED'; i.revokedAt=new Date().toISOString();if(!await collaboratorStore.save(i,priorStatus))return res.status(409).json({error:'Account changed before revocation'});securityAudit('ACCESS_REVOKED',req.auth!.sub,'allowed'); return res.json({success:true});
    } catch { return res.status(503).json({error:'Could not revoke access'}); }
  });
  app.post('/api/collaborators/sync',(_req,res)=>res.status(410).json({error:'Client-defined account synchronization is retired; use verified invitations'}));
  app.post('/api/collaborators/send-quantum-credentials',(_req,res)=>res.status(410).json({error:'Master keys are retired; use verified account invitations'}));
}
