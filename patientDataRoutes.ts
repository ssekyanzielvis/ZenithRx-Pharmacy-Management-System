import type {Express,Request,Response} from 'express';
import type {SupabaseClient} from '@supabase/supabase-js';

const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function registerPatientDataRoutes(app:Express,getDatabase:()=>SupabaseClient|null) {
 const subject=(req:Request)=>req.auth!.sub;
 const safe=(handler:(req:Request,res:Response)=>Promise<unknown>)=>(req:Request,res:Response)=>{void handler(req,res).catch(()=>{if(!res.headersSent)res.status(503).json({error:'Service unavailable. No success was confirmed. Retry safely.'});});};
 const failure=(res:Response,error:{code?:string;message:string})=>res.status(error.code==='42501'?403:error.code==='23505'||error.code==='40001'?409:error.code==='0A000'?503:400).json({success:false,error:error.message});
 const command=(kind:string,build:(req:Request)=>Record<string,unknown>)=>async(req:Request,res:Response)=>{
  if(req.auth!.role!=='patient')return res.status(403).json({error:'Patient self-service only'});
  const db=getDatabase();if(!db)return res.status(503).json({success:false,error:'Database unavailable. No operation was confirmed.'});
  const operationId=req.body.operationId;
  if(!uuid.test(operationId||'') || !subject(req))return res.status(400).json({error:'A stable UUID operationId and verified patient identity are required'});
  try {
   const {data,error}=await db.rpc('zenithrx_patient_command',{p_subject:subject(req),p_key:operationId,p_kind:kind,p_payload:build(req)});
   if(error)return failure(res,error);
   if(!data?.committed)return res.status(502).json({success:false,error:'Commit status is unknown. Retry with the same operationId.'});
   return res.json({success:true,...data});
  }catch{return res.status(503).json({success:false,error:'Connection lost. Commit status is unknown. Retry with the same operationId.'});}
 };
 app.get('/api/medicines',safe(async(req,res)=>{const db=getDatabase();if(!db)return res.status(503).json({error:'Medicine availability is unavailable. Try again later.'});const {data,error}=await db.rpc('zenithrx_patient_catalog',{p_tenant:typeof req.query.pharmacyId==='string'?req.query.pharmacyId:null,p_search:String(req.query.q||'').slice(0,100)});if(error)return failure(res,error);res.json({success:true,data,limit:200});}));
 app.get('/api/medicines/pharmacies',safe(async(_req,res)=>{const db=getDatabase();if(!db)return res.status(503).json({error:'Pharmacy discovery unavailable'});const {data,error}=await db.from('patient_portal_settings').select('tenant_id,accepting_requests,service_notice,tenants(name,location,contact_phone,billing_status)').eq('published',true);if(error)return failure(res,error);res.json({success:true,data:(data||[]).filter((r:any)=>r.tenants?.billing_status!=='suspended')});}));
 const owned=(table:string)=>async(req:Request,res:Response)=>{
  if(req.auth?.role!=='patient')return res.status(403).json({error:'Patient self-service only'});
  const db=getDatabase();if(!db)return res.status(503).json({error:'Patient records unavailable'});
  const {data:binding,error:bindingError}=await db.from('patient_subject_bindings').select('patient_id').eq('subject',req.auth.sub).single();if(bindingError||!binding)return res.status(409).json({error:'Identity requires reviewed migration'});
  const {data,error}=await db.from(table).select('*').eq('patient_id',binding.patient_id).order('created_at',{ascending:false}).limit(200);if(error)return failure(res,error);res.json({success:true,data});
 };
 app.get('/api/patient/notifications',safe(owned('patient_inbox')));
 app.get('/api/patient/prescriptions',safe(owned('patient_rx_submissions')));
 app.post('/api/patient/notifications/read',command('notification_read',req=>({id:req.body.id})));
 app.post('/api/patient/prescriptions',command('prescription_submit',req=>({pharmacyId:req.body.pharmacyId,fileId:req.body.fileId})));
 app.post('/api/patient/orders',command('order_create',req=>({pharmacyId:req.body.pharmacyId,items:req.body.items,deliveryAddress:req.body.deliveryAddress,paymentMethod:req.body.paymentMethod,submissionId:req.body.submissionId||null})));
 app.post('/api/patient/adherence/log-dose',command('dose_log',req=>({scheduleId:req.body.scheduleId,scheduledAt:req.body.scheduledAt,status:req.body.status,notes:req.body.notes||null})));
 app.post('/api/patient/teleconsult/book',command('teleconsult_request',req=>({pharmacyId:req.body.pharmacyId,scheduledAt:req.body.scheduledAt,chiefComplaint:req.body.chiefComplaint})));
 app.get('/api/patient/portal-settings',safe(async(req,res)=>{if(req.auth?.role!=='staff'||!['Pharmacy Owner','Supervising Pharmacist'].includes(req.auth.rankRole||''))return res.status(403).json({error:'Supervisor access required'});const db=getDatabase();if(!db)return res.status(503).json({error:'Settings unavailable'});const {data,error}=await db.from('patient_portal_settings').select('*').eq('tenant_id',req.auth.tenantId).maybeSingle();if(error)return failure(res,error);res.json({data});}));
 app.get('/api/patient/review-queue',safe(async(req,res)=>{
  if(req.auth?.role!=='staff'||!['Pharmacy Owner','Supervising Pharmacist'].includes(req.auth.rankRole||''))return res.status(403).json({error:'Supervisor access required'});
  const db=getDatabase();if(!db)return res.status(503).json({error:'Review queue unavailable'});
  const {data,error}=await db.from('patient_rx_submissions').select('*,patient_profiles(full_name,phone)').eq('pharmacy_id',req.auth.tenantId).order('created_at',{ascending:false}).limit(200);if(error)return failure(res,error);res.json({success:true,data});
 }));
 app.get('/api/patient/fulfillment',async(req,res)=>{
  if(req.auth!.role!=='staff')return res.status(403).json({error:'Pharmacy staff required'});
  const db=getDatabase();if(!db)return res.status(503).json({error:'Database unavailable. Orders could not be loaded.'});
  try {
   const {data,error}=await db.from('patient_orders').select('*,patient_order_items(*),patient_profiles(full_name,phone)').eq('pharmacy_id',req.auth!.tenantId).order('created_at',{ascending:false});
   if(error)return failure(res,error);return res.json({success:true,data});
  }catch{return res.status(503).json({error:'Orders could not be loaded.'});}
 });
 app.get('/api/patient/orders/:patientId',async(req,res)=>{
  if(req.auth!.role==='patient' && req.params.patientId!=='self' && req.params.patientId!==req.auth!.sub)return res.status(403).json({error:'You can only view your own orders'});
  const db=getDatabase();if(!db)return res.status(503).json({success:false,error:'Database unavailable. Orders could not be loaded.'});
  try {
   const {data:binding,error:bindingError}=await db.from('patient_subject_bindings').select('patient_id').eq('subject',req.auth!.role==='patient'?req.auth!.sub:req.params.patientId).maybeSingle();
   if(bindingError)return failure(res,bindingError);
   if(!binding)return res.status(409).json({error:'Patient identity requires reviewed profile migration'});
   let query=db.from('patient_orders').select('*,patient_order_items(*),patient_profiles(full_name,phone)').eq('patient_id',binding.patient_id);
   if(req.auth!.role==='staff')query=query.eq('pharmacy_id',req.auth!.tenantId);
   const {data,error}=await query.order('created_at',{ascending:false});
   if(error)return failure(res,error);return res.json({success:true,data});
  }catch{return res.status(503).json({success:false,error:'Orders could not be loaded.'});}
 });
}
