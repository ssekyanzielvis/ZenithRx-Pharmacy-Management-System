import express from 'express';
import type {PatientIdentityStore} from '../../patientIdentityStore';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {Client,type ClientConfig} from 'pg';
import fs from 'node:fs';
import path from 'node:path';

export async function testPatientWorkflows(admin:Client,config:ClientConfig) {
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


 const staffCommand=(kind:string,payload:any,user=actor)=>asUser(user,async c=>(await c.query('SELECT zenithrx_patient_staff_command($1,$2) AS result',[kind,payload])).rows[0].result);
 const patientCommand=async(subject:string,kind:string,payload:any,key=crypto.randomUUID())=>(await admin.query('SELECT zenithrx_patient_command($1,$2,$3,$4) AS result',[subject,key,kind,payload])).rows[0].result;
 const store:PatientIdentityStore={
  async get(id){return (await admin.query('SELECT * FROM patient_accounts WHERE subject=$1',[id])).rows[0]||null;},
  async find(id){return (await admin.query('SELECT * FROM patient_accounts WHERE email=$1 OR phone=$2',[id,id.replace(/[^0-9]/g,'').replace(/^0/,'256')])).rows[0]||null;},
  async command(action,subject,payload){return (await admin.query('SELECT zenithrx_patient_identity($1,$2,$3) AS result',[action,subject,payload])).rows[0].result;},
  async requestRecovery(identifier){await admin.query('INSERT INTO patient_recovery_requests(identifier) VALUES($1)',[identifier]);}
 };
 process.env.AUTH_SECRET=process.env.AUTH_SECRET||crypto.randomBytes(32).toString('hex');
 const {registerAuthRoutes,validateClaims,verifyToken}=await import('../../authRoutes');
 const app=express();app.use(express.json());registerAuthRoutes(app,undefined,store);
 const server=app.listen(0,'127.0.0.1');await new Promise<void>(resolve=>server.once('listening',resolve));const origin='http://127.0.0.1:'+(server.address() as any).port;
 const request=async(path:string,body?:any,token?:string,method='POST')=>{const response=await fetch(origin+path,{method:body===undefined?'GET':method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body)});return {status:response.status,data:await response.json()};};
 try {
 const accountPayload={fullName:'Patient fixture',phone:'2567'+String(crypto.randomInt(10000000,99999999)),email:crypto.randomUUID()+'@example.invalid',password:'SyntheticPassword123',allergies:['Fixture allergy']};
 const registered=await request('/api/auth/patient/register',accountPayload);assert.equal(registered.status,200,JSON.stringify(registered.data));const subject=registered.data.patient.id,token=registered.data.token;
 const stored=(await admin.query('SELECT * FROM patient_accounts WHERE subject=$1',[subject])).rows[0];assert.equal(stored.patient_id,(await admin.query('SELECT patient_id FROM patient_subject_bindings WHERE subject=$1',[subject])).rows[0].patient_id);assert.notEqual(stored.password_hash,accountPayload.password);assert.equal(registered.data.password_hash,undefined);check('patient: HTTP registration atomically binds durable account and profile without returning credential hash');
 assert.equal((await request('/api/auth/patient/login',{identifier:accountPayload.email,password:accountPayload.password})).status,200);
 assert.equal((await request('/api/auth/patient/login',{identifier:accountPayload.email,password:'wrong'})).status,401);
 const count=Number((await admin.query('SELECT count(*) FROM patient_profiles')).rows[0].count);assert.equal((await request('/api/auth/patient/register',accountPayload)).status,409);assert.equal(Number((await admin.query('SELECT count(*) FROM patient_profiles')).rows[0].count),count);check('patient: real credential login and duplicate registration rollback');
 const profile=await request('/api/auth/patient/profile',{allergies:['Updated fixture'],id:'other',phone:'other',email:'other@example.invalid'},token,'PUT');assert.equal(profile.status,200);assert.equal(profile.data.patient.id,subject);assert.equal(profile.data.patient.phone,accountPayload.phone);assert.deepEqual((await admin.query('SELECT known_allergies FROM patient_profiles WHERE id=$1',[stored.patient_id])).rows[0].known_allergies,['Updated fixture']);check('patient: profile changes persist but cannot rewrite ownership or login identifiers');
 await assert.rejects(asUser(actor,c=>c.query('SELECT * FROM patient_accounts')),/permission denied/);await assert.rejects(asUser(actor,c=>c.query("SELECT zenithrx_patient_identity('register','x','{}')")),/permission denied/);check('patient: browser roles cannot read credential records or invoke trusted identity commands');
 await staffCommand('settings',{published:true,acceptingRequests:true,notice:'Synthetic test pharmacy'});
 await assert.rejects(staffCommand('settings',{published:true},cashier),/Supervisor/);
 const catalog=async()=>(await admin.query('SELECT zenithrx_patient_catalog($1,$2) AS rows',[tenant,'Test'])).rows[0].rows;
 assert.equal((await catalog()).length,2);assert.equal(Number((await catalog())[0].available_quantity),10);
 await admin.query("UPDATE stock_lots SET state='quarantined' WHERE drug_id=$1",[ids[0]]);assert.equal(Number((await catalog()).find((r:any)=>r.id===ids[0]).available_quantity),0);check('patient: published search uses actual eligible batches and excludes quarantined quantities');
 const orderPayload={pharmacyId:tenant,items:[{drugId:ids[0],quantity:1,unitPriceUgx:100}],paymentMethod:'CASH_ON_DELIVERY',deliveryAddress:'Pharmacy pickup'};
 await assert.rejects(patientCommand(subject,'order_create',orderPayload),/Eligible stock/);
 await assert.rejects(patientCommand(subject,'order_create',{...orderPayload,paymentMethod:'MTN_MOMO'}),/Online payment is unavailable/);
 await admin.query("UPDATE stock_lots SET state='available' WHERE drug_id=$1",[ids[0]]);
 const orderKey=crypto.randomUUID();const placed=await patientCommand(subject,'order_create',orderPayload,orderKey);assert.equal(placed.order.payment_status,'Pending');assert.deepEqual(await patientCommand(subject,'order_create',orderPayload,orderKey),placed);assert.equal(await stock(),10);
 assert.equal(Number((await admin.query('SELECT count(*) FROM patient_inbox WHERE event_key=$1',['order:'+orderKey])).rows[0].count),1);check('patient: pickup requests persist once with a notification and never claim payment or reservation');
 await staffCommand('settings',{published:true,acceptingRequests:false,notice:'Closed for test'});await assert.rejects(patientCommand(subject,'order_create',orderPayload),/not accepting/);await staffCommand('settings',{published:true,acceptingRequests:true,notice:'Test open'});check('patient: unavailable pharmacy cannot receive a new request');
 const otherSubject=crypto.randomUUID();const other=await store.command('register',otherSubject,{profile:{fullName:'Other fixture',phone:'2567'+String(crypto.randomInt(10000000,99999999)),email:'',allergies:[],chronicConditions:[]},phone:'2567'+String(crypto.randomInt(10000000,99999999)),email:'',passwordHash:stored.password_hash});
 const notification=(await admin.query('SELECT id FROM patient_inbox WHERE patient_id=$1',[stored.patient_id])).rows[0].id;
 await assert.rejects(patientCommand(otherSubject,'notification_read',{id:notification}),/access denied/);await patientCommand(subject,'notification_read',{id:notification});assert.ok((await admin.query('SELECT read_at FROM patient_inbox WHERE id=$1',[notification])).rows[0].read_at);check('patient: inbox read state is durable and bound to the authenticated patient');
 const fileId=crypto.randomUUID();await admin.query("INSERT INTO files(id,tenant_id,original_name,r2_key,mime_type,size_bytes,status,retention_class) VALUES($1,$2,'synthetic.pdf',$3,'application/pdf',100,'pending','clinical')",[fileId,tenant,'patient/'+subject+'/synthetic.pdf']);
 await assert.rejects(patientCommand(subject,'prescription_submit',{pharmacyId:tenant,fileId}),/query returned no rows/);await admin.query("UPDATE files SET status='active' WHERE id=$1",[fileId]);await assert.rejects(patientCommand(otherSubject,'prescription_submit',{pharmacyId:tenant,fileId}),/query returned no rows/);
 const submitted=await patientCommand(subject,'prescription_submit',{pharmacyId:tenant,fileId});assert.equal(submitted.prescription.status,'submitted');
 await assert.rejects(staffCommand('prescription_review',{id:submitted.prescription.id,status:'reviewed',notes:'Synthetic review evidence',documentReviewed:true}),/credential/);
 await admin.query("INSERT INTO clinical_authorizations(tenant_id,user_id,license_reference,expires_on,status,verified_by,evidence_reference) VALUES($1,$2,'SYNTHETIC',current_date+1,'active','fixture','fixture')",[tenant,actor]);
 const reviewed=await staffCommand('prescription_review',{id:submitted.prescription.id,status:'reviewed',notes:'Document legibility reviewed; clinical checks still required',documentReviewed:true});assert.equal(reviewed.prescription.status,'reviewed');
 await assert.rejects(patientCommand(otherSubject,'order_create',{...orderPayload,submissionId:submitted.prescription.id}),/access denied/);check('patient: upload requires confirmed owned file; document review requires clinical credential and cannot cross patients');
 assert.equal((await asUser(cashier,c=>c.query('SELECT id FROM files WHERE id=$1',[fileId]))).rowCount,0);await assert.rejects(asUser(actor,c=>c.query("UPDATE files SET status='active' WHERE id=$1",[fileId])),/permission denied/);check('patient: file metadata cannot be confirmed in browser or read by a cashier');
 await assert.rejects(staffCommand('order_status',{id:placed.order.id,status:'Delivered',notes:'Synthetic handover',recipientVerified:true,saleId:crypto.randomUUID()}),/query returned no rows/);
 const tx=await commit(crypto.randomUUID(),'sale',{...sale(1),customerName:accountPayload.fullName});
 const fulfilled=await staffCommand('order_status',{id:placed.order.id,status:'Delivered',notes:'Patient verified and collected medicine',recipientVerified:true,saleId:tx.transaction.id});assert.equal(fulfilled.order.payment_status,'Paid');assert.equal(fulfilled.order.portal_sale_id,tx.transaction.id);
 await commit(crypto.randomUUID(),'sale_reverse',{id:tx.transaction.id,reason:'Synthetic return',cashReturned:true,disposition:'quarantine'});assert.equal((await admin.query('SELECT payment_status FROM patient_orders WHERE id=$1',[placed.order.id])).rows[0].payment_status,'Refunded');check('patient: collection requires matching committed sale and later refunds update patient payment status');
 await admin.query(`CREATE FUNCTION phase6_inbox_fault() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.patient_id='${stored.patient_id}'::uuid THEN RAISE EXCEPTION 'Injected inbox failure'; END IF; RETURN NEW; END $$; CREATE TRIGGER phase6_inbox_fault BEFORE INSERT ON patient_inbox FOR EACH ROW EXECUTE FUNCTION phase6_inbox_fault()`);
 const failureKey=crypto.randomUUID();await assert.rejects(patientCommand(subject,'order_create',orderPayload,failureKey),/Injected inbox failure/);assert.equal(Number((await admin.query('SELECT count(*) FROM patient_orders WHERE order_number=$1',['ORD-'+failureKey])).rows[0].count),0);await admin.query('DROP TRIGGER phase6_inbox_fault ON patient_inbox; DROP FUNCTION phase6_inbox_fault()');check('patient: notification storage failure rolls back the associated order');
 const recoveryToken=crypto.randomBytes(32).toString('hex');await admin.query("INSERT INTO patient_recovery_requests(identifier,subject,token_hash,expires_at,review_evidence) VALUES($1,$2,$3,now()+interval '30 minutes','Synthetic identity review')",[accountPayload.email,subject,crypto.createHash('sha256').update(recoveryToken).digest('hex')]);
 assert.equal((await request('/api/auth/patient/reset',{token:'0'.repeat(64),password:'UpdatedPassword123'})).status,400);
 assert.equal((await request('/api/auth/patient/reset',{token:recoveryToken,password:'UpdatedPassword123'})).status,200);assert.equal((await request('/api/auth/patient/reset',{token:recoveryToken,password:'UpdatedPassword123'})).status,400);assert.equal(await validateClaims(verifyToken(token)),null);assert.equal((await request('/api/auth/patient/login',{identifier:accountPayload.email,password:'UpdatedPassword123'})).status,200);check('patient: one-use recovery changes the verified credential and revokes existing sessions');
 const fresh=await request('/api/auth/patient/login',{identifier:accountPayload.email,password:'UpdatedPassword123'});assert.equal((await request('/api/auth/logout',{},fresh.data.token)).status,200);assert.equal(await validateClaims(verifyToken(fresh.data.token)),null);assert.equal((await store.get(subject))!.session_version,3);check('patient: logout revokes patient sessions durably across instances');
 const expired=crypto.randomBytes(32).toString('hex');await admin.query("INSERT INTO patient_recovery_requests(identifier,subject,token_hash,expires_at,review_evidence) VALUES($1,$2,$3,now()-interval '1 minute','Synthetic expired recovery')",[accountPayload.email,subject,crypto.createHash('sha256').update(expired).digest('hex')]);assert.equal((await request('/api/auth/patient/reset',{token:expired,password:'UpdatedPassword123'})).status,400);check('patient: expired recovery cannot establish identity');
 const legacyId=crypto.randomUUID(),legacySubject='PAT-UG-999999999';await admin.query("INSERT INTO patient_profiles(id,full_name,phone) VALUES($1,'Synthetic legacy patient','256799999999')",[legacyId]);const legacyProfile={id:legacySubject,fullName:'Synthetic legacy patient',phone:'0799999999',email:'legacy@example.invalid',allergies:[],chronicConditions:[]};
 await assert.rejects(admin.query('SELECT zenithrx_import_patient_account($1,$2,$3,$4,$5)',[legacySubject,legacyId,legacyProfile,stored.password_hash,'short']),/Reviewed identity/);
 await admin.query('SELECT zenithrx_import_patient_account($1,$2,$3,$4,$5)',[legacySubject,legacyId,legacyProfile,stored.password_hash,'Synthetic reviewed mapping preserving existing identity']);assert.equal((await store.get(legacySubject))!.patient_id,legacyId);assert.equal((await store.get(legacySubject))!.password_hash,stored.password_hash);check('patient: reviewed legacy import preserves profile identity and existing password hash');
 console.log(`Patient workflow checks: ${checks}`);
 return {subject,patientId:stored.patient_id,orderId:placed.order.id,notificationId:notification};
 }finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));}
}
