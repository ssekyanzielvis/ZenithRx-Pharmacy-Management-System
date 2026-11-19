import type {Express,Request,Response} from 'express';
import type {SupabaseClient} from '@supabase/supabase-js';
import {FlutterwaveProvider,validWebhookSignature,paymentEvidence,refundEvidence} from './paymentProvider';

export function registerPosPaymentRoutes(app:Express,getDatabase:()=>SupabaseClient|null,transport:typeof fetch=fetch){
 const database=()=>{const db=getDatabase();if(!db)throw new Error('Database unavailable; no payment request was sent.');return db;};
 const provider=(tenant:string)=>{
  if(process.env.POS_FLUTTERWAVE_ENABLED!=='true'||tenant!==process.env.POS_FLUTTERWAVE_TENANT_ID||!process.env.FLUTTERWAVE_SECRET_KEY||!process.env.FLUTTERWAVE_WEBHOOK_SECRET)throw new Error('Payment provider is not configured for this pharmacy.');
  return new FlutterwaveProvider(process.env.FLUTTERWAVE_SECRET_KEY,transport);
 };
 const event=async(id:string,action:string,evidence:unknown)=>{const {data,error}=await database().rpc('zenithrx_provider_event',{p_id:id,p_action:action,p_event:evidence});if(error)throw new Error(error.message);return data;};
 const staff=(req:Request)=>{if(req.auth?.role!=='staff'||!req.auth.tenantId)throw new Error('Verified pharmacy staff required');return req.auth;};
 const payment=async(req:Request)=>{const user=staff(req);const {data,error}=await database().from('pos_payment_intents').select('*').eq('id',req.params.id).eq('tenant_id',user.tenantId).eq('actor_id',user.sub).single();if(error||!data)throw new Error('Payment not found for this account');return data;};
 const refund=async(req:Request)=>{const user=staff(req);if(!['Pharmacy Owner','Supervising Pharmacist'].includes(user.rankRole||''))throw new Error('Supervisor authorization required');const {data,error}=await database().from('pos_refunds').select('*').eq('id',req.params.id).eq('tenant_id',user.tenantId).single();if(error||!data)throw new Error('Refund not found');return data;};
 const handler=(fn:(req:Request,res:Response)=>Promise<unknown>)=>async(req:Request,res:Response)=>{try{await fn(req,res);}catch(e){res.status(409).json({success:false,error:e instanceof Error?e.message:'Payment status unknown. Reconcile before retrying.'});}};
 app.post('/api/payments/pos/:id/start',handler(async(req,res)=>{
  const p=await payment(req),api=provider(p.tenant_id);
  const email=String(req.body.email||'');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Payer email required for hosted checkout');
  const redirect=process.env.POS_PAYMENT_RETURN_URL;if(!redirect||!redirect.startsWith('https://'))throw new Error('HTTPS payment return URL is not configured');
  const claim=await event(p.id,'claim',{});
  if(!claim.claimed)return res.json({success:true,payment:claim.payment,message:'Existing request retained; do not initiate another payment.'});
  try{
   const data=await api.checkout(p,email,redirect);const url=new URL(data.link);
   if(url.protocol!=='https:'||!(url.hostname==='checkout.flutterwave.com'||url.hostname.endsWith('.flutterwave.com')))throw new Error('Unexpected provider checkout URL');
   const saved=await event(p.id,'checkout',{url:url.href});res.json({success:true,payment:saved});
  }catch(e){await event(p.id,'uncertain',{});throw e;}
 }));
 app.post('/api/payments/pos/:id/reconcile',handler(async(req,res)=>{
  const p=await payment(req),api=provider(p.tenant_id);
  if(p.status==='refunded')return res.json({success:true,payment:p});
  const evidence=paymentEvidence(await api.verifyReference(p.provider_reference),p);
  const saved=evidence.status==='pending'?p:await event(p.id,evidence.status==='successful'?'verify':'failed',evidence);
  res.json({success:true,payment:saved});
 }));
 app.post('/api/payments/pos/refunds/:id/start',handler(async(req,res)=>{
  const r=await refund(req),api=provider(r.tenant_id),claim=await event(r.id,'refund_claim',{});
  if(!claim.claimed)return res.json({success:true,refund:claim.refund});
  try{const data=await api.refund(claim.payment.provider_transaction_id,Number(r.amount),r.id);if(!/^\d+$/.test(String(data.id)))throw new Error('Refund response missing identifier');const saved=await event(r.id,'refund_started',{refundId:String(data.id)});res.json({success:true,refund:saved});}
  catch(e){await event(r.id,'refund_uncertain',{});throw e;}
 }));
 app.post('/api/payments/pos/refunds/:id/reconcile',handler(async(req,res)=>{
  const r=await refund(req),api=provider(r.tenant_id);
  const {data:p,error}=await database().from('pos_payment_intents').select('*').eq('id',r.intent_id).eq('tenant_id',r.tenant_id).single();if(error||!p)throw new Error('Original payment unavailable');
  if(!r.provider_refund_id)throw new Error('Refund request requires operator/provider reconciliation; do not submit a second refund');
  const evidence=refundEvidence(await api.refundStatus(r.provider_refund_id),r,p.provider_transaction_id);
  res.json({success:true,refund:evidence.final?await event(r.id,'refund_verified',evidence):r});
 }));
 app.post('/api/payments/webhook/flutterwave-pos',async(req,res)=>{
  if(!validWebhookSignature(req.headers['verif-hash'],process.env.FLUTTERWAVE_WEBHOOK_SECRET))return res.status(401).json({error:'Invalid provider signature'});
  try{
   const id=String(req.body?.data?.id||'');const api=provider(process.env.POS_FLUTTERWAVE_TENANT_ID||'');
   const data=await api.verify(id);
   const {data:p,error}=await database().from('pos_payment_intents').select('*').eq('provider_reference',data.tx_ref).eq('tenant_id',process.env.POS_FLUTTERWAVE_TENANT_ID).single();if(error||!p)throw new Error('Unknown provider reference');
   const evidence=paymentEvidence(data,p,id);
   if(evidence.status!=='pending')await event(p.id,evidence.status==='successful'?'verify':'failed',evidence);
   res.json({acknowledged:true});
  }catch{res.status(503).json({acknowledged:false,error:'Provider confirmation could not be durably verified. Retry or reconcile.'});}
 });
}
