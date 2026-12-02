import nodemailer, { type Transporter } from 'nodemailer';

export type EmailHealthStatus =
  | 'NOT_CONFIGURED'
  | 'CONFIGURATION_INCOMPLETE'
  | 'OPERATIONAL'
  | 'AUTHENTICATION_FAILED'
  | 'CONNECTION_FAILED'
  | 'PROVIDER_UNAVAILABLE';

export interface EmailConfig {
  provider: 'smtp';
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  fromName: string;
  fromAddress: string;
  replyTo?: string;
  publicUrl: string;
}

export interface EmailDiagnostics {
  status: EmailHealthStatus;
  configured: boolean;
  provider: 'smtp';
  hostConfigured: boolean;
  senderConfigured: boolean;
  publicUrlConfigured: boolean;
  checkedAt: string;
  message: string;
}

export interface InvitationEmailInput {
  to: string;
  recipientName: string;
  role: string;
  domainScope?: string;
  tenantScope: string;
  invitedBy: string;
  expiresAt: string;
  invitationUrl: string;
  idempotencyKey: string;
}

export interface EmailSendResult {
  accepted: boolean;
  status: 'PROVIDER_ACCEPTED' | 'DELIVERY_FAILED';
  messageId?: string;
  attemptCount: number;
  errorCategory?: EmailHealthStatus;
  message: string;
}

const sentKeys = new Map<string, EmailSendResult>();
const asBool=(value:string|undefined,fallback:boolean)=>value===undefined?fallback:/^(true|1|yes)$/i.test(value);
const parseAddress=(value:string|undefined)=>value?.match(/<([^>]+)>/)?.[1] || value || '';

export function readEmailConfig(env:NodeJS.ProcessEnv=process.env):{config?:EmailConfig;diagnostics:EmailDiagnostics} {
  const host=(env.SMTP_HOST || '').trim();
  const user=(env.SMTP_USER || '').trim();
  const password=(env.SMTP_PASS || '').trim();
  const publicUrl=(env.APP_PUBLIC_URL || env.APP_URL || '').trim();
  const legacyFrom=parseAddress(env.SMTP_FROM?.trim());
  const fromAddress=(env.EMAIL_FROM_ADDRESS || legacyFrom || user).trim();
  const port=Number(env.SMTP_PORT || 587);
  const checkedAt=new Date().toISOString();
  const present=[host,user,password,publicUrl];
  const configured=present.every(Boolean) && Number.isInteger(port) && port>0 && port<=65535;
  const status:EmailHealthStatus=present.every(v=>!v)?'NOT_CONFIGURED':'CONFIGURATION_INCOMPLETE';
  const diagnostics:EmailDiagnostics={status:configured?'OPERATIONAL':status,configured,provider:'smtp',hostConfigured:!!host,senderConfigured:!!fromAddress,publicUrlConfigured:!!publicUrl,checkedAt,message:configured?'SMTP configuration is complete but has not yet been connection-verified.':'Required server-side email configuration is incomplete.'};
  if(!configured) return {diagnostics};
  try {
    const parsed=new URL(publicUrl);
    if(!['http:','https:'].includes(parsed.protocol)) throw new Error('invalid URL');
  } catch {return {diagnostics:{...diagnostics,status:'CONFIGURATION_INCOMPLETE',configured:false,message:'The application public URL is invalid.'}};}
  return {config:{provider:'smtp',host,port,secure:asBool(env.SMTP_SECURE,port===465),user,password,fromName:(env.EMAIL_FROM_NAME || 'ZenithRx').trim(),fromAddress,replyTo:env.EMAIL_REPLY_TO?.trim() || undefined,publicUrl},diagnostics};
}

function transport(config:EmailConfig):Transporter {
  return nodemailer.createTransport({host:config.host,port:config.port,secure:config.secure,requireTLS:!config.secure,auth:{user:config.user,pass:config.password},connectionTimeout:10_000,greetingTimeout:10_000,socketTimeout:20_000,pool:true,maxConnections:3,maxMessages:50});
}

export function normalizeEmailError(error:any):{status:EmailHealthStatus;message:string;retryable:boolean} {
  if(error?.code==='EAUTH' || error?.responseCode===535) return {status:'AUTHENTICATION_FAILED',message:'The email provider rejected authentication. Review the server-side SMTP credential.',retryable:false};
  if(['ECONNECTION','ESOCKET','ETIMEDOUT','ECONNREFUSED','ENOTFOUND'].includes(error?.code)) return {status:'CONNECTION_FAILED',message:'The email provider could not be reached. Check host, port, TLS and network access.',retryable:['ECONNECTION','ESOCKET','ETIMEDOUT'].includes(error?.code)};
  return {status:'PROVIDER_UNAVAILABLE',message:'The email provider rejected or could not process the request.',retryable:false};
}

export async function verifyEmailConfiguration():Promise<EmailDiagnostics> {
  const loaded=readEmailConfig();
  if(!loaded.config) return loaded.diagnostics;
  try {const smtp=transport(loaded.config);await smtp.verify();smtp.close();return {...loaded.diagnostics,status:'OPERATIONAL',checkedAt:new Date().toISOString(),message:'SMTP connection and authentication were verified.'};}
  catch(error){const normalized=normalizeEmailError(error);return {...loaded.diagnostics,status:normalized.status,checkedAt:new Date().toISOString(),message:normalized.message};}
}

const escapeHtml=(value:string)=>value.replace(/[&<>'"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]!));
export function renderInvitationEmail(input:InvitationEmailInput):{subject:string;text:string;html:string} {
  const role=escapeHtml(input.role),scope=escapeHtml((input.domainScope || 'Assigned scope').replace(/_/g,' '));
  const subject=`ZenithRx invitation: ${input.role}`;
  const text=`Hello ${input.recipientName},\n\n${input.invitedBy} invited you to ZenithRx as ${input.role}.\nAuthorized domain: ${input.domainScope || 'Assigned scope'}\nTenant scope: ${input.tenantScope}\nAccess expires: ${input.expiresAt}\n\nReview and accept the invitation: ${input.invitationUrl}\n\nUse only the email address that received this invitation. ZenithRx will never email you a password.`;
  const html=`<!doctype html><html><body style="margin:0;background:#f3f8f6;font-family:Arial,sans-serif;color:#263b33"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:28px 12px"><table role="presentation" width="100%" style="max-width:600px;background:#fff;border:1px solid #dbe9e3;border-radius:20px;overflow:hidden"><tr><td style="background:#066b4b;color:#fff;padding:24px 28px"><div style="font-size:24px;font-weight:800">ZenithRx</div><div style="margin-top:4px">Secure delegated access invitation</div></td></tr><tr><td style="padding:28px"><p>Hello <strong>${escapeHtml(input.recipientName)}</strong>,</p><p>${escapeHtml(input.invitedBy)} invited you to serve as <strong>${role}</strong> within ZenithRx.</p><table role="presentation" width="100%" style="background:#f3f8f6;border-radius:12px;padding:16px"><tr><td><strong>Authorized domain</strong><br>${scope}<br><br><strong>Tenant scope</strong><br>${escapeHtml(input.tenantScope)}<br><br><strong>Access expiry</strong><br>${escapeHtml(input.expiresAt)}</td></tr></table><p style="margin:26px 0"><a href="${escapeHtml(input.invitationUrl)}" style="background:#0b9f6e;color:#fff;text-decoration:none;padding:13px 20px;border-radius:10px;font-weight:700;display:inline-block">Review invitation</a></p><p style="font-size:13px;color:#5e7a70">Use only the email address that received this invitation. ZenithRx will never email you a password. If you did not expect this invitation, do not open the link.</p></td></tr></table></td></tr></table></body></html>`;
  return {subject,text,html};
}

export async function sendInvitationEmail(input:InvitationEmailInput):Promise<EmailSendResult> {
  const prior=sentKeys.get(input.idempotencyKey);if(prior?.accepted)return prior;
  const loaded=readEmailConfig();
  if(!loaded.config)return {accepted:false,status:'DELIVERY_FAILED',attemptCount:0,errorCategory:loaded.diagnostics.status,message:loaded.diagnostics.message};
  const content=renderInvitationEmail(input);let attempts=0;
  while(attempts<2){attempts++;
    try {const smtp=transport(loaded.config);const info=await smtp.sendMail({from:{name:loaded.config.fromName,address:loaded.config.fromAddress},replyTo:loaded.config.replyTo,to:input.to,subject:content.subject,text:content.text,html:content.html,headers:{'X-ZenithRx-Idempotency-Key':input.idempotencyKey}});smtp.close();const result:EmailSendResult={accepted:true,status:'PROVIDER_ACCEPTED',messageId:info.messageId,attemptCount:attempts,message:'The configured email provider accepted the invitation message.'};sentKeys.set(input.idempotencyKey,result);return result;}
    catch(error){const normalized=normalizeEmailError(error);if(!normalized.retryable || attempts===2)return {accepted:false,status:'DELIVERY_FAILED',attemptCount:attempts,errorCategory:normalized.status,message:normalized.message};}
  }
  return {accepted:false,status:'DELIVERY_FAILED',attemptCount:attempts,errorCategory:'PROVIDER_UNAVAILABLE',message:'The email provider did not accept the invitation.'};
}
