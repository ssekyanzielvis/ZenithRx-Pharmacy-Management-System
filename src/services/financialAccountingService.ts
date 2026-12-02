import type {SupabaseClient} from '@supabase/supabase-js';
import {supabase} from '../lib/supabase';
import {requireTenant,commitIntent} from './durableOperations';
export interface FinancialEntry {id:string;kind:string;channel:string;amount:number|string;cost_amount:number|string;reason:string;created_at:string;sale_id:string|null;session_id:string|null;actor_id:string}
export interface CashSession {id:string;actor_id:string;till:string;opening_float:number;opened_at:string;closed_at:string|null;counted_cash:number|null;expected_cash:number|null;variance:number|null}
export async function loadFinancialSnapshot(from?:string,to?:string){
 const tenant=await requireTenant(),db=supabase as SupabaseClient;
 const all=async(table:string)=>{const rows:any[]=[];for(let offset=0;;offset+=1000){let query=db.from(table).select('*').eq('tenant_id',tenant).order('id').range(offset,offset+999);if(table==='pos_financial_entries'){if(from)query=query.gte('created_at',from);if(to)query=query.lt('created_at',to);}const {data,error}=await query;if(error)throw new Error(error.message);rows.push(...(data||[]));if(!data||data.length<1000)return rows;}};
 const [entries,sessions,payments,refunds]=await Promise.all(['pos_financial_entries','pos_cash_sessions','pos_payment_intents','pos_refunds'].map(all));
 if(await requireTenant()!==tenant)throw new Error('Account changed. Reload financial records.');
 return {entries:entries as FinancialEntry[],sessions:sessions as CashSession[],payments,refunds};
}
export function summarizeFinancialEntries(entries:FinancialEntry[]){
 const sales=entries.filter(e=>e.kind==='sale'),reversals=entries.filter(e=>['refund','void'].includes(e.kind));
 const sum=(rows:FinancialEntry[],field:'amount'|'cost_amount'='amount')=>rows.reduce((n,e)=>n+Number(e[field]),0);
 return {grossCollections:sum(sales),reversals:sum(reversals),netSales:sum([...sales,...reversals]),costOfSales:sum([...sales,...reversals],'cost_amount'),recordedExpenses:-sum(entries.filter(e=>e.kind==='expense')),cashMovement:sum(entries.filter(e=>e.channel==='Cash')),byChannel:Object.fromEntries(['Cash','Mobile Money','Card'].map(channel=>[channel,sum([...sales,...reversals].filter(e=>e.channel===channel))]))};
}
export const openCashDrawer=(till:string,openingFloat:number)=>commitIntent('cash_open',{till,openingFloat});
export const closeCashDrawer=(sessionId:string,countedCash:number,reason:string)=>commitIntent('cash_close',{sessionId,countedCash,reason});
export const recordCashMovement=(sessionId:string,movement:string,amount:number,reason:string)=>commitIntent('cash_movement',{sessionId,movement,amount,reason});
