import {validateAuthSession} from './authSession';
import {supabase} from '../lib/supabase';
import type {SupabaseClient} from '@supabase/supabase-js';
import {commitIntent,requireTenant} from './durableOperations';
export interface PosPayment {id:string;actor_id:string;status:string;method:string;amount:number;quote:any;checkout_url:string|null;sale_id:string|null;provider_transaction_id:string|null}
async function request(path:string,body:unknown={}){const r=await fetch('/api/payments/pos/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await r.json();if(!r.ok||data.success!==true)throw new Error(data.error||'Provider response not confirmed. Keep this request and reconcile.');return data;}
export const preparePosPayment=async(payload:Record<string,unknown>):Promise<PosPayment>=>(await commitIntent('payment_prepare',payload)).payment;
export const startPosPayment=async(id:string,email:string):Promise<PosPayment>=>(await request(id+'/start',{email})).payment;
export const reconcilePosPayment=async(id:string):Promise<PosPayment>=>(await request(id+'/reconcile')).payment;
export async function listPosPayments():Promise<PosPayment[]>{const tenant=await requireTenant();const claims=await validateAuthSession();if(!claims)throw new Error('Session expired');const {data,error}=await (supabase as SupabaseClient).from('pos_payment_intents').select('*').eq('tenant_id',tenant).eq('actor_id',claims.sub).is('sale_id',null).order('created_at',{ascending:false});if(error)throw new Error(error.message);return data||[];}
export const prepareProviderRefund=async(payload:Record<string,unknown>)=>(await commitIntent('refund_prepare',payload)).refund;
export const startProviderRefund=async(id:string)=>(await request('refunds/'+id+'/start')).refund;
export const reconcileProviderRefund=async(id:string)=>(await request('refunds/'+id+'/reconcile')).refund;
