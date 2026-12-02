import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {Client,type ClientConfig} from 'pg';
import fs from 'node:fs';
import path from 'node:path';

export async function testFinancialWorkflows(admin:Client,config:ClientConfig) {
 const tenant=crypto.randomUUID(),otherTenant=crypto.randomUUID(),actor=crypto.randomUUID(),cashier=crypto.randomUUID();
 const ids=[crypto.randomUUID(),crypto.randomUUID()];let checks=0;
 const check=(label:string)=>{checks++;console.log('PASS '+label);};
 await admin.query(`INSERT INTO public.tenants(id,name,slug,location,contact_phone,contact_email,package_tier) SELECT x,'Phase2 test',x::text,'Test','Test','test@example.invalid','Starter' FROM unnest($1::uuid[]) x`,[[tenant,otherTenant]]);
 for(const [user,rank] of [[actor,'Supervising Pharmacist'],[cashier,'POS Cashier / Dispenser']]) {
  await admin.query(`INSERT INTO auth.users(id,email,email_confirmed_at,raw_app_meta_data) VALUES($1,$2,now(),$3)`,[user,user+'@example.invalid',{zenithrx:{version:1,role:'staff',rank_role:rank,tenant_id:tenant,active:true}}]);
  await admin.query(`INSERT INTO public.users(id,tenant_id,full_name,email,phone,rank_role,status) VALUES($1,$2,'Test User',$3,'Test',$4,'active')`,[user,tenant,user+'@example.invalid',rank]);
 }
 for(const id of ids) await admin.query(`INSERT INTO public.drugs(id,tenant_id,brand_name,generic_name,barcode,batch_number,category,shelf_location,cost_price,selling_price,stock_qty,expiry_date,manufacturer,unit) VALUES($1::uuid,$2,'Test Drug','Test',$1::text,$1::text,'Analgesics','Shelf',50,100,10,current_date+100,'Test','tablet')`,[id,tenant]);
 const location=crypto.randomUUID();
 await admin.query("INSERT INTO stock_locations(id,tenant_id,name) VALUES($1,$2,'Reviewed fixture location')",[location,tenant]);
 for(const id of ids) await admin.query('INSERT INTO stock_lots(tenant_id,drug_id,location_id,batch_number,expiry_date,quantity) VALUES($1,$2::uuid,$3,$2::text,current_date+100,10)',[tenant,id,location]);
 async function asUser<T>(user:string,fn:(c:Client)=>Promise<T>):Promise<T> {
  const c=new Client(config);await c.connect();
  try {await c.query('BEGIN');await c.query(`SELECT set_config('request.jwt.claims',$1,true)`,[JSON.stringify({sub:user,role:'authenticated'})]);await c.query('SET LOCAL ROLE authenticated');const value=await fn(c);await c.query('COMMIT');return value;}
  catch(e){await c.query('ROLLBACK');throw e;}finally{await c.end();}
 }
 const commit=(key:string,kind:string,payload:unknown,t=tenant,user=actor)=>asUser(user,async c=>(await c.query('SELECT public.zenithrx_commit_operation($1,$2,$3,$4) AS result',[t,key,kind,payload])).rows[0].result);
 await commit(crypto.randomUUID(),'cash_open',{till:'Synthetic test till',openingFloat:0});
 const sale=(qty:number,drug=ids[0])=>({items:[{drugId:drug,quantity:qty,unitPrice:100}],paymentMethod:'Cash',cashTendered:qty*100,customerName:'Test'});
 const stock=async(id=ids[0])=>Number((await admin.query('SELECT stock_qty FROM drugs WHERE id=$1',[id])).rows[0].stock_qty);

 const cmd=(kind:string,payload:unknown,key=crypto.randomUUID(),user=actor)=>commit(key,kind,payload,tenant,user);
 const event=async(id:string,action:string,evidence:unknown)=>(await admin.query('SELECT zenithrx_provider_event($1,$2,$3) AS result',[id,action,evidence])).rows[0].result;
 const cash=await cmd('sale',sale(2));
 const ledger=(await admin.query('SELECT * FROM pos_financial_entries WHERE sale_id=$1',[cash.transaction.id])).rows;
 assert.equal(ledger.length,1);assert.equal(Number(ledger[0].amount),200);assert.equal(Number(ledger[0].cost_amount),100);check('finance: cash sale records exact revenue and cost atomically');
 await assert.rejects(cmd('sale_reverse',{id:cash.transaction.id,reason:'Test refund',disposition:'quarantine',cashReturned:true},crypto.randomUUID(),cashier),/Supervisor/);check('finance: cashier cannot reverse a sale');
 const refundKey=crypto.randomUUID(),refundPayload={id:cash.transaction.id,reason:'Test refund',disposition:'quarantine',cashReturned:true};
 const refunded=await cmd('sale_reverse',refundPayload,refundKey);assert.equal(refunded.transaction.status,'refunded');
 assert.deepEqual(await cmd('sale_reverse',refundPayload,refundKey),refunded);assert.equal(await stock(),10);
 assert.equal(Number((await admin.query("SELECT sum(quantity) AS qty FROM stock_lots WHERE drug_id=$1 AND state='quarantined'",[ids[0]])).rows[0].qty),2);check('finance: full cash refund restores physical stock into quarantine once');
 const voidSale=await cmd('sale',sale(1));
 await assert.rejects(cmd('sale_reverse',{id:voidSale.transaction.id,action:'void',reason:'Mistaken checkout',disposition:'return_to_saleable_stock',cashReturned:true}),/not handed over/);
 assert.equal((await cmd('sale_reverse',{id:voidSale.transaction.id,action:'void',reason:'Mistaken checkout',disposition:'return_to_saleable_stock',cashReturned:true,goodsNotHandedOver:true})).transaction.status,'voided');check('finance: cash void requires goods and cash attestations');
 const quote={items:[{drugId:ids[1],quantity:1,unitPrice:100}],paymentMethod:'Card',customerName:'Test'};
 const p=(await cmd('payment_prepare',quote)).payment;
 await assert.rejects(cmd('sale',{...quote,paymentId:p.id}),/Verified unused/);
 await assert.rejects(asUser(actor,c=>c.query("SELECT zenithrx_provider_event($1,'verify',$2)",[p.id,{}])),/permission denied/);check('finance: browser cannot confirm provider payments');
 const proof={reference:p.provider_reference,transactionId:'55501',amount:100,currency:'UGX',status:'successful'};
 for(const altered of [{amount:99},{currency:'USD'},{reference:'other'},{status:'pending'}])await assert.rejects(event(p.id,'verify',{...proof,...altered}),/verification mismatch/);check('finance: expected amount currency reference and status are mandatory');
 const claims=await Promise.all([event(p.id,'claim',{}),event(p.id,'claim',{})]);assert.equal(claims.filter(c=>c.claimed).length,1);check('finance: only one provider request can be claimed');
 await event(p.id,'verify',proof);await event(p.id,'verify',proof);
 assert.equal(Number((await admin.query("SELECT count(*) FROM pos_provider_events WHERE intent_id=$1 AND kind='verify'",[p.id])).rows[0].count),1);check('finance: repeated verified callback records one event');
 const electronicKey=crypto.randomUUID(),electronicPayload={...quote,paymentId:p.id};
 const electronic=await cmd('sale',electronicPayload,electronicKey);assert.equal(electronic.transaction.payment_method,'Card');assert.equal(await stock(ids[1]),9);
 assert.deepEqual(await cmd('sale',electronicPayload,electronicKey),electronic);
 await assert.rejects(cmd('sale',electronicPayload),/Verified unused/);check('finance: verified electronic payment commits once with stock and ledger');
 const r=(await cmd('refund_prepare',{id:electronic.transaction.id,action:'refund',reason:'Customer return',disposition:'quarantine'})).refund;
 await event(r.id,'refund_claim',{});await event(r.id,'refund_started',{refundId:'77701'});
 const refundProof={refundId:'77701',transactionId:'55501',amount:100,status:'completed'};
 await assert.rejects(event(r.id,'refund_verified',refundProof),/not disbursed/);
 await assert.rejects(cmd('sale_reverse',{id:electronic.transaction.id,refundId:r.id,action:'refund',reason:'Customer return',disposition:'quarantine'}),/Provider-confirmed/);
 await event(r.id,'refund_verified',{...refundProof,status:'completed-mpgs'});
 await cmd('sale_reverse',{id:electronic.transaction.id,refundId:r.id,action:'refund',reason:'Customer return',disposition:'quarantine'});assert.equal(await stock(ids[1]),10);check('finance: initiated refund cannot release stock; disbursed refund reverses ledger and quarantines stock');
 const failed=(await cmd('payment_prepare',quote)).payment;await event(failed.id,'failed',{reference:failed.provider_reference,status:'failed'});
 await assert.rejects(cmd('sale',{...quote,paymentId:failed.id}),/Verified unused/);check('finance: failed payment cannot complete checkout');
 const unfulfilled=(await cmd('payment_prepare',quote)).payment;await event(unfulfilled.id,'verify',{...proof,reference:unfulfilled.provider_reference,transactionId:'55502'});
 const pendingRefund=(await cmd('refund_prepare',{paymentId:unfulfilled.id,reason:'Unable to fulfill'})).refund;
 await assert.rejects(cmd('sale',{...quote,paymentId:unfulfilled.id}),/refund already requested/);
 await event(pendingRefund.id,'refund_claim',{});await event(pendingRefund.id,'refund_started',{refundId:'77702'});await event(pendingRefund.id,'refund_verified',{refundId:'77702',transactionId:'55502',amount:100,status:'completed-mpgs'});
 assert.equal((await admin.query('SELECT status FROM pos_payment_intents WHERE id=$1',[unfulfilled.id])).rows[0].status,'refunded');check('finance: unfulfilled paid orders can be refunded without fabricating sales');
 await admin.query(`CREATE FUNCTION phase5_fault() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.tenant_id='${tenant}'::uuid THEN RAISE EXCEPTION 'Injected finance failure'; END IF; RETURN NEW; END $$; CREATE TRIGGER phase5_fault BEFORE INSERT ON pos_financial_entries FOR EACH ROW EXECUTE FUNCTION phase5_fault()`);
 const before=await stock(),failureKey=crypto.randomUUID();await assert.rejects(cmd('sale',sale(1),failureKey),/Injected finance failure/);assert.equal(await stock(),before);assert.equal(Number((await admin.query('SELECT count(*) FROM pos_transactions WHERE operation_id=$1',[failureKey])).rows[0].count),0);
 await admin.query('DROP TRIGGER phase5_fault ON pos_financial_entries; DROP FUNCTION phase5_fault()');check('finance: ledger failure rolls back receipt and stock');
 const session=(await admin.query('SELECT id FROM pos_cash_sessions WHERE tenant_id=$1 AND actor_id=$2',[tenant,actor])).rows[0].id;
 const closed=await cmd('cash_close',{sessionId:session,countedCash:5,reason:'Count discrepancy'});assert.equal(Number(closed.session.expected_cash),0);assert.equal(Number(closed.session.variance),5);check('finance: drawer close retains real expected count and variance');
 await assert.rejects(cmd('sale',sale(1)),/Open your cash drawer/);check('finance: closed drawer cannot accept cash sales');
 const otherRows=await asUser(actor,c=>c.query('SELECT id FROM pos_financial_entries WHERE tenant_id=$1',[otherTenant]));assert.equal(otherRows.rowCount,0);
 await assert.rejects(asUser(actor,c=>c.query('DELETE FROM pos_financial_entries WHERE tenant_id=$1',[tenant])),/permission denied/);check('finance: ledger is tenant scoped and immutable to browser writes');
 console.log(`Financial workflow checks: ${checks}`);return checks;
}
