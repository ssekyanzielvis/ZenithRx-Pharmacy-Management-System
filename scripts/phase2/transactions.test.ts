import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {Client,type ClientConfig} from 'pg';
import fs from 'node:fs';
import path from 'node:path';

export async function testTransactions(admin:Client,config:ClientConfig,dir:string) {
 const tenant=crypto.randomUUID(),otherTenant=crypto.randomUUID(),actor=crypto.randomUUID(),cashier=crypto.randomUUID();
 const ids=[crypto.randomUUID(),crypto.randomUUID()];let checks=0;
 const check=(label:string)=>{checks++;console.log('PASS '+label);};
 await admin.query(`INSERT INTO public.tenants(id,name,slug,location,contact_phone,contact_email,package_tier) SELECT x,'Phase2 test',x::text,'Test','Test','test@example.invalid','Starter' FROM unnest($1::uuid[]) x`,[[tenant,otherTenant]]);
 await admin.query('INSERT INTO patient_portal_settings(tenant_id,published,accepting_requests) SELECT x,true,true FROM unnest($1::uuid[]) x',[[tenant,otherTenant]]);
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
 const concurrent=await Promise.allSettled([commit(crypto.randomUUID(),'sale',sale(8)),commit(crypto.randomUUID(),'sale',sale(8))]);
 assert.equal(concurrent.filter(r=>r.status==='fulfilled').length,1,JSON.stringify(concurrent.map(r=>r.status==='rejected'?{code:r.reason.code,message:r.reason.message}:r.status)));assert.equal(await stock(),2);check('concurrent sale cannot oversell');
 const key=crypto.randomUUID();const dupPayload=sale(1);
 const dup=await Promise.all([commit(key,'sale',dupPayload),commit(key,'sale',dupPayload)]);
 assert.deepEqual(dup[0],dup[1]);assert.equal(await stock(),1);check('concurrent duplicate returns original receipt and deducts once');
 await assert.rejects(commit(key,'sale',sale(2)),/Idempotency/);assert.equal(await stock(),1);check('same key with changed input rejected');
 await assert.rejects(commit(crypto.randomUUID(),'sale',sale(1),otherTenant),/Tenant access denied/);check('cross-tenant RPC denied');
 const visible=await asUser(actor,async c=>(await c.query('SELECT id FROM tenants WHERE id=ANY($1::uuid[])',[[tenant,otherTenant]])).rows);
 assert.equal(visible.length,1);assert.equal(visible[0].id,tenant);check('real RLS hides another tenant');
 await assert.rejects(asUser(actor,c=>c.query('UPDATE drugs SET stock_qty=999 WHERE id=$1',[ids[0]])),/permission denied/);check('direct stock mutation cannot bypass ledger');
 await assert.rejects(commit(crypto.randomUUID(),'inventory',{id:ids[0],stockQty:10,expectedStock:1,reason:'test'},tenant,cashier),/Inventory permission/);check('cashier cannot adjust inventory');
 const expected=crypto.randomUUID();await commit(expected,'inventory',{id:ids[0],stockQty:10,expectedStock:1,reason:'Counted replenishment'});
 await assert.rejects(commit(crypto.randomUUID(),'inventory',{id:ids[0],stockQty:99,expectedStock:1,reason:'Stale count'}),/Stock changed/);assert.equal(await stock(),10);check('stale stock adjustment fails');
 const metadataEdit={id:ids[0],barcode:'reviewed-barcode',batchNumber:ids[0],category:'Analgesics',manufacturer:'Reviewed manufacturer',prescriptionRequired:true,unit:'capsule'};
 const edited=await commit(crypto.randomUUID(),'inventory',metadataEdit);
 const stored=(await admin.query('SELECT * FROM drugs WHERE id=$1',[ids[0]])).rows[0];
 for(const [column,value] of Object.entries({barcode:metadataEdit.barcode,batch_number:metadataEdit.batchNumber,category:metadataEdit.category,manufacturer:metadataEdit.manufacturer,prescription_required:true,unit:'capsule'})) {
  assert.equal(edited.drug[column],value);assert.equal(stored[column],value);
 }
 assert.equal(await stock(),10);check('all editable inventory metadata persists without changing stock');
 await commit(crypto.randomUUID(),'inventory',{id:ids[0],prescriptionRequired:false});
 assert.equal((await admin.query('SELECT prescription_required FROM drugs WHERE id=$1',[ids[0]])).rows[0].prescription_required,false);check('explicit false inventory flag persists');
 assert.equal((await admin.query('SELECT notes FROM stock_movements WHERE reference_id=$1',[expected])).rows[0].notes,'Counted replenishment');check('stock ledger preserves submitted adjustment reason');
 // Inject a genuine DB failure after the first ledger insertion, not a mock RPC error.
 await admin.query(`CREATE FUNCTION public.phase2_fault() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.drug_id='${ids[1]}'::uuid THEN RAISE EXCEPTION 'Injected ledger storage failure'; END IF; RETURN NEW; END $$; CREATE TRIGGER phase2_fault BEFORE INSERT ON stock_movements FOR EACH ROW EXECUTE FUNCTION public.phase2_fault();`);
 const rollbackKey=crypto.randomUUID();
 await assert.rejects(commit(rollbackKey,'sale',{items:ids.map(drugId=>({drugId,quantity:1})),paymentMethod:'Cash',cashTendered:200}),/Injected ledger/);
 assert.equal(await stock(),10);assert.equal(await stock(ids[1]),10);
 assert.equal(Number((await admin.query('SELECT count(*) FROM pharmacy_operations WHERE request_id=$1',[rollbackKey])).rows[0].count),0);
 assert.equal(Number((await admin.query('SELECT count(*) FROM pos_transactions WHERE operation_id=$1',[rollbackKey])).rows[0].count),0);check('ledger failure rolls back header lines stock and idempotency claim');
 await admin.query('DROP TRIGGER phase2_fault ON stock_movements; DROP FUNCTION public.phase2_fault()');
 const recovered=await commit(rollbackKey,'sale',{items:ids.map(drugId=>({drugId,quantity:1})),paymentMethod:'Cash',cashTendered:200});assert.equal(recovered.committed,true);check('failed operation can safely retry with same key');
 assert.equal(recovered.transaction.pos_transaction_items[0].batch_expiry!==null,true);check('receipt contains committed batch provenance');
 const poKey=crypto.randomUUID();const poPayload={supplierName:'Test supplier',supplierEmail:'supplier@example.invalid',items:[{drugId:ids[0],orderQty:2}]};
 const po=await commit(poKey,'purchase_order_create',poPayload);
 assert.equal(po.purchaseOrder.purchase_order_items.length,1);assert.equal(Number(po.purchaseOrder.total_amount),100);assert.equal(po.purchaseOrder.status,'draft');
 assert.deepEqual(await commit(poKey,'purchase_order_create',poPayload),po);check('purchase order header and lines commit once as draft');
 const badPoKey=crypto.randomUUID();
 await assert.rejects(commit(badPoKey,'purchase_order_create',{...poPayload,items:[...poPayload.items,{drugId:ids[1],orderQty:0}]}),/Valid order quantity/);
 assert.equal(Number((await admin.query('SELECT count(*) FROM purchase_orders WHERE po_number=$1',['PO-'+badPoKey])).rows[0].count),0);check('invalid purchase order line rolls back header');
 await admin.query("INSERT INTO clinical_authorizations(tenant_id,user_id,license_reference,expires_on,status,verified_by,evidence_reference) VALUES($1,$2,'ISOLATED TEST ONLY',current_date+1,'active','test fixture','synthetic fixture')",[tenant,actor]);
 const profile=await commit(crypto.randomUUID(),'customer_save',{name:'Test patient',phone:'fixture-'+actor,gender:'Female',age:30});
 const rxCreated=await commit(crypto.randomUUID(),'prescription_create',{customerId:profile.customer.id,patientName:'Test Patient',patientAge:30,patientGender:'Female',patientPhone:'Test',doctorName:'Test Doctor',doctorLicence:'Test',hospitalName:'Test',medications:[{drugId:ids[0],quantity:3,dosage:'1',frequency:'daily',duration:'3 days'}]});
 const rx=rxCreated.prescription;
 for(const medications of [[{drugId:ids[0],quantity:1},{drugId:ids[0],quantity:2}],[{drugId:ids[0],quantity:0}],[{drugId:ids[0]}]]) {
  const invalidKey=crypto.randomUUID();
  await assert.rejects(commit(invalidKey,'prescription_create',{patientName:'Test',patientPhone:'Test',patientGender:'Female',doctorName:'Test Doctor',doctorLicence:'Test',hospitalName:'Test',medications}),/Duplicate prescription|Positive prescribed/);
  assert.equal(Number((await admin.query('SELECT count(*) FROM pharmacy_operations WHERE request_id=$1',[invalidKey])).rows[0].count),0);
 }
 check('ambiguous duplicate and invalid prescription quantities roll back');
 await assert.rejects(commit(crypto.randomUUID(),'dispense',{prescriptionId:rx.id,expectedRevision:1,items:[{drugId:ids[0],quantity:1}]}),/verified prescription/);check('unverified prescription cannot dispense');
 await commit(crypto.randomUUID(),'prescription_verify',{id:rx.id,expectedRevision:1,profileRevision:profile.customer.revision,review:{patientIdentityChecked:true,allergiesReviewed:true,medicationReconciled:true,regimenReviewed:true,notes:'Synthetic test review only'}});
 const dispenseKey=crypto.randomUUID();
 const dispensed=await commit(dispenseKey,'dispense',{prescriptionId:rx.id,expectedRevision:2,items:[{drugId:ids[0],quantity:2}]});
 assert.equal(dispensed.prescription.prescription_items[0].dispensed_qty,2);assert.equal(await stock(),7);check('partial dispensing and stock commit together');
 await assert.rejects(commit(crypto.randomUUID(),'dispense',{prescriptionId:rx.id,expectedRevision:3,items:[{drugId:ids[0],quantity:2}]}),/exceeds prescribed/);assert.equal(await stock(),7);check('overdispensing is rolled back');
 const replayed=await commit(dispenseKey,'dispense',{prescriptionId:rx.id,expectedRevision:2,items:[{drugId:ids[0],quantity:2}]});assert.deepEqual(dispensed,replayed);assert.equal(await stock(),7);check('dispensing retries do not deduct twice');
 const reverseKey=crypto.randomUUID();await commit(reverseKey,'sale_reverse',{id:recovered.transaction.id,reason:'Confirmed customer return',cashReturned:true,disposition:'return_to_saleable_stock'});
 assert.equal(await stock(),8);assert.equal(await stock(ids[1]),10);
 await assert.rejects(commit(crypto.randomUUID(),'sale_reverse',{id:recovered.transaction.id,reason:'Repeated return',cashReturned:true,disposition:'return_to_saleable_stock'}),/Completed sale/);check('reversal restores inventory once');
 const customerKey=crypto.randomUUID();const customerPayload={name:'Test customer',phone:'test-'+crypto.randomUUID(),gender:'Female',age:30,allergies:['test allergy'],chronicConditions:[],chronicMedications:[],totalAmountSpent:999999,loyaltyPoints:999};
 const customerResult=await commit(customerKey,'customer_save',customerPayload);
 assert.equal(Number(customerResult.customer.total_purchases_ugx),0);assert.equal(customerResult.customer.loyalty_points,0);
 assert.deepEqual(await commit(customerKey,'customer_save',customerPayload),customerResult);check('patient profile saves durably once without fabricated purchases or rewards');
 const updateProfile={...customerPayload,id:customerResult.customer.id,expectedRevision:customerResult.customer.revision,chronicMedications:[{drugName:'Recorded medicine',dosage:'Recorded dose',daysSupply:30}]};
 const updatedProfile=await commit(crypto.randomUUID(),'customer_save',updateProfile);
 assert.equal(updatedProfile.customer.chronic_medications.length,1);
 await assert.rejects(commit(crypto.randomUUID(),'customer_save',updateProfile),/Patient profile changed/);check('patient profile version prevents lost concurrent clinical edits');
 await assert.rejects(commit(crypto.randomUUID(),'customer_save',customerPayload,tenant,cashier),/Clinical role required/);check('cashier cannot alter clinical patient profiles');

 const patient=crypto.randomUUID(),foreignPatient=crypto.randomUUID(),patientSubject='legacy-test-'+crypto.randomUUID();
 await admin.query(`INSERT INTO patient_profiles(id,full_name,phone) SELECT x,'Test patient',x::text FROM unnest($1::uuid[]) x`,[[patient,foreignPatient]]);
 await admin.query('INSERT INTO patient_subject_bindings(subject,patient_id,approved_by) VALUES($1,$2,$3)',[patientSubject,patient,'isolated fixture']);
 const patientCommand=async(key:string,kind:string,payload:any,subject=patientSubject)=>{
  const c=new Client(config);await c.connect();try{await c.query('SET ROLE service_role');return (await c.query('SELECT zenithrx_patient_command($1,$2,$3,$4) AS result',[subject,key,kind,payload])).rows[0].result;}finally{await c.end();}
 };
 const orderPayload={pharmacyId:tenant,items:[{drugId:ids[0],quantity:1,unitPriceUgx:100}],paymentMethod:'CASH_ON_DELIVERY',deliveryAddress:'Test address'};
 const orderKey=crypto.randomUUID();
 const orders=await Promise.all([patientCommand(orderKey,'order_create',orderPayload),patientCommand(orderKey,'order_create',orderPayload)]);
 assert.deepEqual(orders[0],orders[1]);assert.equal(orders[0].order.payment_status,'Pending');assert.equal(orders[0].order.rider_name,null);assert.equal(orders[0].order.patient_order_items.length,1);assert.equal(await stock(),8);check('patient order commits once without claiming payment dispatch or stock reservation');
 await assert.rejects(patientCommand(crypto.randomUUID(),'order_create',orderPayload,'unmapped-subject'),/reviewed profile migration/);check('patient identity cannot be inferred from browser or phone data');
 await assert.rejects(asUser(actor,c=>c.query('SELECT zenithrx_patient_command($1,$2,$3,$4)',[patientSubject,crypto.randomUUID(),'order_create',orderPayload])),/permission denied/);check('browser database role cannot invoke service-only patient command');
 const foreignOrderKey=crypto.randomUUID();
 await assert.rejects(patientCommand(foreignOrderKey,'order_create',{...orderPayload,pharmacyId:otherTenant}),/query returned no rows/);
 assert.equal(Number((await admin.query('SELECT count(*) FROM patient_orders WHERE order_number=$1',['ORD-'+foreignOrderKey])).rows[0].count),0);check('foreign pharmacy drug fails and rolls back order header');
 await admin.query(`CREATE FUNCTION public.phase2_order_fault() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.drug_id='${ids[1]}'::uuid THEN RAISE EXCEPTION 'Injected order line failure'; END IF; RETURN NEW; END $$; CREATE TRIGGER phase2_order_fault BEFORE INSERT ON patient_order_items FOR EACH ROW EXECUTE FUNCTION public.phase2_order_fault();`);
 const failedOrderKey=crypto.randomUUID();await assert.rejects(patientCommand(failedOrderKey,'order_create',{...orderPayload,items:ids.map(drugId=>({drugId,quantity:1}))}),/Injected order line failure/);
 assert.equal(Number((await admin.query('SELECT count(*) FROM patient_orders WHERE order_number=$1',['ORD-'+failedOrderKey])).rows[0].count),0);
 assert.equal(Number((await admin.query('SELECT count(*) FROM patient_commands WHERE request_id=$1',[failedOrderKey])).rows[0].count),0);check('patient order storage failure rolls back header lines and retry claim');
 await admin.query('DROP TRIGGER phase2_order_fault ON patient_order_items; DROP FUNCTION public.phase2_order_fault()');
 const schedule=crypto.randomUUID(),foreignSchedule=crypto.randomUUID();
 await admin.query("INSERT INTO adherence_schedules(id,patient_id,drug_name,dosage,frequency) VALUES($1,$2,'Test','Test','Daily'),($3,$4,'Test','Test','Daily')",[schedule,patient,foreignSchedule,foreignPatient]);
 const dosePayload={scheduleId:schedule,scheduledAt:'2026-11-11T10:00:00Z',status:'TAKEN'};const doseKey=crypto.randomUUID();
 const dose=await patientCommand(doseKey,'dose_log',dosePayload);assert.equal(dose.dose.patient_id,patient);assert.deepEqual(await patientCommand(doseKey,'dose_log',dosePayload),dose);
 await assert.rejects(patientCommand(crypto.randomUUID(),'dose_log',dosePayload),/already recorded/);check('dose retry is idempotent and duplicate occurrence is rejected');
 await assert.rejects(patientCommand(crypto.randomUUID(),'dose_log',{...dosePayload,scheduleId:foreignSchedule}),/Schedule access denied/);check('cross-patient dose logging denied');
 fs.writeFileSync(path.join(dir,'transaction-results.json'),JSON.stringify({checks,tenant,drugId:ids[0],expectedStock:8,requestId:key},null,2));
 return {checks,tenant,drugId:ids[0],expectedStock:8,requestId:key};
}
