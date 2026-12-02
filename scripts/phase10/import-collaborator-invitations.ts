import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createClient} from '@supabase/supabase-js';

const statuses=['INVITATION_PENDING','ACCEPTING','ACTIVE','EXPIRED','SUSPENDED','REVOKED'];
const platformRoles=['Domain Admin','Admin Collaborator'];
const scopes=['FINANCE','INVENTORY','CLINICAL_OVERSIGHT','SECURITY_COMPLIANCE','FULL_PLATFORM'];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function prepareCollaboratorImports(records:any[],manifest:any[]){
 if(!Array.isArray(records)||!Array.isArray(manifest))throw new Error('Legacy records and reviewed manifest must be arrays');
 return records.map(record=>{
  const review=manifest.find(item=>item.invitationId===record.id);
  if(!review||!uuid.test(review.createdBy)||typeof review.review!=='string'||review.review.length<20||typeof review.reviewedBy!=='string'||review.reviewedBy.length<3)throw new Error('Every invitation requires an attributable inviter and documented review');
  if(!uuid.test(record.id)||!/^[0-9a-f]{64}$/.test(record.tokenHash||'')||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(record.email||'')||!statuses.includes(record.status)||!Number.isFinite(Date.parse(record.expiresAt)))throw new Error('Legacy invitation contains invalid identity, token hash, status, or expiry data');
  const isPlatform=record.role==='platform_admin';
  if(isPlatform&&(!platformRoles.includes(record.rankRole)||!scopes.includes(record.domainScope)||record.tenantId))throw new Error('Platform invitation scope requires review');
  if(record.role==='staff'&&(!uuid.test(record.tenantId)||record.domainScope))throw new Error('Staff invitation requires one valid tenant and no platform domain');
  if(!['staff','platform_admin'].includes(record.role))throw new Error('Unsupported legacy authority role');
  if(['ACTIVE','ACCEPTING','SUSPENDED'].includes(record.status)&&(!uuid.test(review.userId)||review.userId!==record.userId))throw new Error('Current authority records require a reviewed matching identity');
  return {id:record.id,token_hash:record.tokenHash,email:String(record.email).toLowerCase(),full_name:String(record.fullName||'').slice(0,200),tenant_id:record.tenantId||null,authority_role:record.role,rank_role:record.rankRole,created_by:review.createdBy,user_id:review.userId||null,status:record.status,domain_scope:record.domainScope||null,permissions:Array.isArray(record.permissions)?record.permissions:[],invitation_expires_at:new Date(record.expiresAt).toISOString(),access_expires_at:record.accessExpiresAt?new Date(record.accessExpiresAt).toISOString():null,created_at:Number.isFinite(Date.parse(record.createdAt))?new Date(record.createdAt).toISOString():new Date(record.expiresAt).toISOString(),invitation_sent_at:record.invitationSentAt||null,accepted_at:record.acceptedAt||null,revoked_at:record.revokedAt||null,last_resend_at:record.lastResendAt||null,delivery_status:record.deliveryStatus||'NOT_SENT',delivery_attempted_at:record.deliveryAttemptedAt||null,delivery_attempt_count:Number(record.deliveryAttemptCount)||0,delivery_error_category:record.deliveryErrorCategory||null,provider_message_id:record.providerMessageId||null};
 });
}
async function main(){
 const [source,manifestPath,mode]=process.argv.slice(2);if(!source||!manifestPath)throw new Error('Usage: import-collaborator-invitations <legacy JSON> <reviewed manifest JSON> [--apply]');
 const jobs=prepareCollaboratorImports(JSON.parse(fs.readFileSync(source,'utf8')),JSON.parse(fs.readFileSync(manifestPath,'utf8')));
 console.log(`Validated ${jobs.length} reviewed collaborator invitation records. ${mode==='--apply'?'Applying explicitly requested import.':'Dry run only; database unchanged.'}`);
 if(mode!=='--apply')return;
 if(process.env.CONFIRM_COLLABORATOR_IMPORT!=='APPLY_REVIEWED_IMPORT')throw new Error('Explicit CONFIRM_COLLABORATOR_IMPORT acknowledgement required');
 if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)throw new Error('Target database configuration required');
 const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});let imported=0;
 for(const job of jobs){const {error}=await db.from('collaborator_invitations').insert(job);if(error)throw new Error(`Import halted after ${imported} records; reconcile before retrying. Database code ${error.code}`);imported++;}
 console.log(`Imported ${imported} reviewed records. No source file was changed.`);
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)await main();
