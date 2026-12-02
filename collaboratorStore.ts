import fs from 'node:fs';
import path from 'node:path';
import {createClient, type SupabaseClient} from '@supabase/supabase-js';
import type {AccessGrant} from './securityIdentity';

export type InvitationStatus='INVITATION_PENDING'|'ACCEPTING'|'ACTIVE'|'EXPIRED'|'SUSPENDED'|'REVOKED';
export interface Invitation {
 id:string;tokenHash:string;email:string;fullName:string;tenantId?:string;role:AccessGrant['role'];rankRole:string;
 createdBy:string;expiresAt:string;accessExpiresAt?:string;status:InvitationStatus;userId?:string;
 domainScope?:AccessGrant['domain_scope'];permissions?:string[];createdAt:string;invitationSentAt?:string;
 deliveryStatus?:'NOT_SENT'|'PROVIDER_ACCEPTED'|'DELIVERY_FAILED';deliveryAttemptedAt?:string;deliveryAttemptCount?:number;
 deliveryErrorCategory?:string;providerMessageId?:string;acceptedAt?:string;revokedAt?:string;lastResendAt?:string;
 grantAppliedAt?:string;activationLastCheckedAt?:string;activationErrorCategory?:string;
 revision?:number;
}

const localFile=()=>path.join(process.cwd(),'.data','verified-invitations.json');
const localEnabled=()=>process.env.ZENITHRX_INVITATION_STORE==='local';
let client:SupabaseClient|null=null;
function db(){
 if(localEnabled())return null;
 const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)throw new Error('Authoritative collaborator storage is not configured');
 return client??=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
function localRead():Invitation[]{const file=localFile();return fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[];}
function localWrite(rows:Invitation[]){const file=localFile();fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file+'.tmp',JSON.stringify(rows),{mode:0o600});fs.renameSync(file+'.tmp',file);}
const row=(i:Invitation)=>({id:i.id,token_hash:i.tokenHash,email:i.email,full_name:i.fullName,tenant_id:i.tenantId||null,authority_role:i.role,rank_role:i.rankRole,created_by:i.createdBy,invitation_expires_at:i.expiresAt,access_expires_at:i.accessExpiresAt||null,status:i.status,user_id:i.userId||null,domain_scope:i.domainScope||null,permissions:i.permissions||[],created_at:i.createdAt,invitation_sent_at:i.invitationSentAt||null,delivery_status:i.deliveryStatus||'NOT_SENT',delivery_attempted_at:i.deliveryAttemptedAt||null,delivery_attempt_count:i.deliveryAttemptCount||0,delivery_error_category:i.deliveryErrorCategory||null,provider_message_id:i.providerMessageId||null,accepted_at:i.acceptedAt||null,revoked_at:i.revokedAt||null,last_resend_at:i.lastResendAt||null,grant_applied_at:i.grantAppliedAt||null,activation_last_checked_at:i.activationLastCheckedAt||null,activation_error_category:i.activationErrorCategory||null,revision:i.revision||0});
const entity=(r:any):Invitation=>({id:r.id,tokenHash:r.token_hash,email:r.email,fullName:r.full_name||'',tenantId:r.tenant_id||undefined,role:r.authority_role,rankRole:r.rank_role,createdBy:r.created_by,expiresAt:r.invitation_expires_at,accessExpiresAt:r.access_expires_at||undefined,status:r.status,userId:r.user_id||undefined,domainScope:r.domain_scope||undefined,permissions:r.permissions||[],createdAt:r.created_at,invitationSentAt:r.invitation_sent_at||undefined,deliveryStatus:r.delivery_status,deliveryAttemptedAt:r.delivery_attempted_at||undefined,deliveryAttemptCount:r.delivery_attempt_count||0,deliveryErrorCategory:r.delivery_error_category||undefined,providerMessageId:r.provider_message_id||undefined,acceptedAt:r.accepted_at||undefined,revokedAt:r.revoked_at||undefined,lastResendAt:r.last_resend_at||undefined,grantAppliedAt:r.grant_applied_at||undefined,activationLastCheckedAt:r.activation_last_checked_at||undefined,activationErrorCategory:r.activation_error_category||undefined,revision:r.revision||0});

async function result<T>(promise:PromiseLike<{data:any;error:any}>,map:(data:any)=>T):Promise<T>{const {data,error}=await promise;if(error)throw Object.assign(new Error('Collaborator storage operation failed'),{code:error.code});return map(data);}
export const collaboratorStore={
 async list(){const sb=db();if(!sb)return localRead();return result(sb.from('collaborator_invitations').select('*').order('created_at',{ascending:false}),d=>(d||[]).map(entity));},
 async byToken(tokenHash:string){const sb=db();if(!sb)return localRead().find(i=>i.tokenHash===tokenHash)||null;return result(sb.from('collaborator_invitations').select('*').eq('token_hash',tokenHash).maybeSingle(),d=>d?entity(d):null);},
 async byId(id:string){const sb=db();if(!sb)return localRead().find(i=>i.id===id)||null;return result(sb.from('collaborator_invitations').select('*').eq('id',id).maybeSingle(),d=>d?entity(d):null);},
 async create(i:Invitation){const sb=db();if(!sb){const rows=localRead();if(rows.some(x=>x.email===i.email&&!['REVOKED','EXPIRED'].includes(x.status)))throw Object.assign(new Error('Current invitation exists'),{code:'23505'});rows.push(i);localWrite(rows);return i;}return result(sb.from('collaborator_invitations').insert(row(i)).select('*').single(),entity);},
 async save(i:Invitation,expectedStatus?:InvitationStatus){const expectedRevision=i.revision||0,next={...i,revision:expectedRevision+1};const sb=db();if(!sb){const rows=localRead(),index=rows.findIndex(x=>x.id===i.id&&(!expectedStatus||x.status===expectedStatus)&&(x.revision||0)===expectedRevision);if(index<0)return null;rows[index]=next;localWrite(rows);Object.assign(i,next);return i;}let q=sb.from('collaborator_invitations').update(row(next)).eq('id',i.id).eq('revision',expectedRevision);if(expectedStatus)q=q.eq('status',expectedStatus);return result(q.select('*').maybeSingle(),d=>{const saved=d?entity(d):null;if(saved)Object.assign(i,saved);return saved;});},
 async remove(id:string){const sb=db();if(!sb){localWrite(localRead().filter(i=>i.id!==id));return;}await result(sb.from('collaborator_invitations').delete().eq('id',id),()=>undefined);}
};
