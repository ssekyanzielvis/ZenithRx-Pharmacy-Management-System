import {supabase} from '../lib/supabase';
import {validateAuthSession} from './authSession';
import type {Json} from '../lib/database.types';

export type PharmacyOperation='cash_open'|'cash_close'|'cash_movement'|'payment_prepare'|'refund_prepare'|'sale'|'dispense'|'inventory'|'prescription_create'|'prescription_verify'|'prescription_cancel'|'prescription_amend'|'prescription_link_patient'|'clinical_intervention'|'clinical_override'|'clinical_suggestion'|'sale_reverse'|'purchase_order_create'|'customer_save'|'supplier_create'|'location_create'|'lot_reconcile'|'lot_adopt'|'lot_adjust'|'lot_state'|'lot_transfer'|'goods_receive'|'po_supplier';
export class PersistenceError extends Error {
  constructor(message:string,readonly operationId?:string,readonly code?:string) {super(message);this.name='PersistenceError';}
}
export async function requireTenant():Promise<string> {
  const claims=await validateAuthSession();
  if(!claims || claims.role!=='staff' || !claims.tenantId) throw new PersistenceError('A verified pharmacy account is required.');
  if(!supabase) throw new PersistenceError('Database unavailable. No operation was committed.');
  return claims.tenantId;
}
export async function commitOperation(kind:PharmacyOperation,payload:Record<string,unknown>,operationId:string,tenantId?:string):Promise<any> {
  const tenant=await requireTenant();
  if(tenantId && tenantId!==tenant) throw new PersistenceError('Tenant access denied.',operationId,'42501');
  try {
    const rpc=supabase!.rpc.bind(supabase) as unknown as (name:'zenithrx_commit_operation',args:{p_tenant:string;p_key:string;p_kind:string;p_payload:Json})=>Promise<{data:Json|null;error:{message:string;code:string}|null}>;
    const {data,error}=await rpc('zenithrx_commit_operation',{p_tenant:tenant,p_key:operationId,p_kind:kind,p_payload:payload as Json});
    if(error) throw new PersistenceError(error.message,operationId,error.code);
    if(!data || typeof data!=='object' || Array.isArray(data) || data.committed!==true) throw new PersistenceError('Commit could not be confirmed. Retry the same operation; do not create another sale.',operationId);
    return data;
  } catch(error) {
    if(error instanceof PersistenceError)throw error;
    throw new PersistenceError('Connection lost. Commit status is unknown. Retry with the same operation ID: '+operationId,operationId);
  }
}

/** Only an opaque retry key is stored in the tab. Records and commit status live in PostgreSQL. */
export async function commitIntent(kind:PharmacyOperation,payload:Record<string,unknown>,tenantId?:string) {
  const tenant=await requireTenant();
  if(tenantId && tenantId!==tenant)throw new PersistenceError('Tenant access denied.');
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([tenant,kind,payload])));
  const key='zenithrx__pending_operation_'+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  const operationId=sessionStorage.getItem(key)||crypto.randomUUID();
  sessionStorage.setItem(key,operationId);
  const result=await commitOperation(kind,payload,operationId,tenant);
  sessionStorage.removeItem(key);
  return result;
}
