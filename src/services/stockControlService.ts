import type {SupabaseClient} from '@supabase/supabase-js';
import {supabase} from '../lib/supabase';
import {requireTenant,commitIntent,type PharmacyOperation} from './durableOperations';

export interface StockLot {id:string;tenant_id:string;drug_id:string;location_id:string;supplier_id:string|null;batch_number:string;expiry_date:string;quantity:number;revision:number;state:string;effective_state:string;days_until_expiry:number}
export interface StockMedicine {id:string;brand_name:string;generic_name:string;barcode:string;stock_qty:number;reorder_level:number;selling_price:number;cost_price:number;archived:boolean}
export interface StockLocation {id:string;name:string;active:boolean}
export interface StockSupplier {id:string;name:string;reference:string;active:boolean}
export interface StockOrder {id:string;po_number:string;status:string;stock_supplier_id:string|null;purchase_order_items:Array<{id:string;drug_id:string;brand_name:string;order_qty:number;received_quantity:number}>}
export interface StockMovement {id:string;lot_id:string;kind:string;quantity_before:number;quantity_after:number;reason:string;actor_id:string;created_at:string}
export interface StockSnapshot {tenant:string;lots:StockLot[];medicines:StockMedicine[];locations:StockLocation[];suppliers:StockSupplier[];orders:StockOrder[];movements:StockMovement[]}

export async function loadStockSnapshot():Promise<StockSnapshot> {
 const tenant=await requireTenant();const db=supabase as SupabaseClient;
 const all=async(table:string,selection='*')=>{
  const rows=[];
  for(let offset=0;;offset+=1000){
   const result=await db.from(table).select(selection).eq('tenant_id',tenant).order('id').range(offset,offset+999);
   if(result.error)throw new Error(result.error.message);
   rows.push(...(result.data||[]));if(!result.data||result.data.length<1000)return {data:rows,error:null};
  }
 };
 const queries=await Promise.all([
  all('stock_lot_availability'),all('drugs'),all('stock_locations'),all('stock_suppliers'),all('purchase_orders','*,purchase_order_items(*)'),
  db.from('stock_lot_movements').select('*').eq('tenant_id',tenant).order('created_at',{ascending:false}).limit(200),
 ]);
 for(const result of queries)if(result.error)throw new Error(result.error.message);
 if(await requireTenant()!==tenant)throw new Error('Account changed. Reload inventory.');
 return {tenant,lots:queries[0].data||[],medicines:queries[1].data||[],locations:queries[2].data||[],suppliers:queries[3].data||[],orders:queries[4].data||[],movements:queries[5].data||[]};
}
export const stockCommand=(kind:PharmacyOperation,payload:Record<string,unknown>)=>commitIntent(kind,payload);
export function stockStatus(lot:StockLot) {return lot.effective_state;}
export function availableQuantity(lots:StockLot[],drugId:string) {return lots.filter(l=>l.drug_id===drugId&&stockStatus(l)==='available').reduce((n,l)=>n+l.quantity,0);}
