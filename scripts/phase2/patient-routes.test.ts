import assert from 'node:assert/strict';
import express from 'express';
import {registerPatientDataRoutes} from '../../patientDataRoutes';
const patient='patient-A',other='patient-B',tenant='11111111-1111-4111-8111-111111111111';
const tables:Record<string,any[]>={patient_subject_bindings:[{subject:patient,patient_id:patient},{subject:other,patient_id:other}],patient_orders:[{id:'order-A',patient_id:patient,pharmacy_id:tenant},{id:'order-B',patient_id:other,pharmacy_id:'other-tenant'}],patient_inbox:[{id:'notice-A',patient_id:patient},{id:'notice-B',patient_id:other}],patient_rx_submissions:[{id:'rx-A',patient_id:patient},{id:'rx-B',patient_id:other}]};
let called:any=null,offline=false;
const db:any={from(table:string){const filters:Record<string,unknown>={};const result=()=>({data:(tables[table]||[]).filter(r=>Object.entries(filters).every(([k,v])=>r[k]===v)),error:null});const q:any={select(){return q;},eq(k:string,v:unknown){filters[k]=v;return q;},order(){return q;},limit(){return q;},async single(){return {...result(),data:result().data[0]};},async maybeSingle(){return q.single();},then(resolve:any,reject:any){return Promise.resolve(result()).then(resolve,reject);}};return q;},async rpc(name:string,args:any){called={name,...args};return {data:{committed:true,operationId:args.p_key},error:null};}};
const app=express();app.use(express.json());app.use((req,res,next)=>{if(req.path.startsWith('/api/medicines'))return next();const actor=req.headers['x-fixture-user'];if(!actor)return res.status(401).json({error:'Authentication required'});req.auth={sub:String(actor),role:req.headers['x-fixture-role']==='staff'?'staff':'patient',tenantId:tenant} as any;next();});registerPatientDataRoutes(app,()=>offline?null:db);
const server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));const url='http://127.0.0.1:'+(server.address() as any).port;
const request=async(path:string,body?:any,user=patient,role='patient')=>{const r=await fetch(url+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','x-fixture-user':user,'x-fixture-role':role},body:body?JSON.stringify(body):undefined});return {status:r.status,data:await r.json()};};
try{
 assert.equal((await request('/api/patient/orders/'+other)).status,403);
 assert.deepEqual((await request('/api/patient/orders/self')).data.data.map((r:any)=>r.id),['order-A']);
 assert.deepEqual((await request('/api/patient/notifications')).data.data.map((r:any)=>r.id),['notice-A']);
 assert.deepEqual((await request('/api/patient/prescriptions')).data.data.map((r:any)=>r.id),['rx-A']);
 assert.equal((await request('/api/patient/notifications',undefined,'staff','staff')).status,403);
 assert.equal((await request('/api/patient/orders',{operationId:'22222222-2222-4222-8222-222222222222',patientId:other,pharmacyId:tenant,items:[],paymentMethod:'CASH_ON_DELIVERY',deliveryAddress:'Pickup'})).status,200);assert.equal(called.p_subject,patient);
 assert.equal((await request('/api/patient/orders',{operationId:'22222222-2222-4222-8222-222222222222'},'staff','staff')).status,403);
 assert.equal((await request('/api/patient/review-queue')).status,403);
 offline=true;assert.equal((await request('/api/patient/orders/self')).status,503);assert.equal((await request('/api/medicines')).status,503);
 console.log('PASS patient HTTP privacy: own orders, prescriptions, notifications, forged subject ignored, role separation and unavailable catalogue');
}finally{server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()));}
