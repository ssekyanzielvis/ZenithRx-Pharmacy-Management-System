import assert from 'node:assert/strict';
import express from 'express';
import {registerPosPaymentRoutes} from '../../posPaymentRoutes';
const tenant='test-tenant',actor='test-actor';
Object.assign(process.env,{POS_FLUTTERWAVE_ENABLED:'true',POS_FLUTTERWAVE_TENANT_ID:tenant,FLUTTERWAVE_SECRET_KEY:'synthetic-key',FLUTTERWAVE_WEBHOOK_SECRET:'synthetic-signature',POS_PAYMENT_RETURN_URL:'https://example.invalid/return'});
let p:any={id:'payment',tenant_id:tenant,actor_id:actor,provider_reference:'reference',amount:100,currency:'UGX',method:'Card',status:'prepared'};
let unavailable=false,providerFailure=false,checkoutCalls=0,verificationAmount=100,events=0;
const db:any={from(){const filters:Record<string,unknown>={};const query:any={select(){return query;},eq(k:string,v:unknown){filters[k]=v;return query;},async single(){return Object.entries(filters).every(([k,v])=>p[k]===v)?{data:p,error:null}:{data:null,error:{message:'Not found'}};}};return query;},async rpc(_name:string,args:any){if(unavailable)return {error:{message:'Injected durable storage failure'}};if(args.p_action==='claim'){const claimed=p.status==='prepared';if(claimed)p={...p,status:'initiating'};return {data:{claimed,payment:p}};}if(args.p_action==='uncertain')p={...p,status:'review_required'};if(args.p_action==='checkout')p={...p,status:'pending',checkout_url:args.p_event.url};if(args.p_action==='verify'){events++;p={...p,status:'verified'};}return {data:p};}};
const transport:typeof fetch=async(url)=>{if(String(url).endsWith('/payments')){checkoutCalls++;if(providerFailure)throw new Error('Synthetic connection loss');return new Response(JSON.stringify({status:'success',data:{link:'https://checkout.flutterwave.com/synthetic'}}));}return new Response(JSON.stringify({status:'success',data:{id:123,tx_ref:'reference',amount:verificationAmount,currency:'UGX',status:'successful'}}));};
const app=express();app.use(express.json());app.use((req,_res,next)=>{if(req.headers['x-test-user'])req.auth={sub:String(req.headers['x-test-user']),role:'staff',tenantId:tenant,rankRole:'POS Cashier / Dispenser'} as any;next();});registerPosPaymentRoutes(app,()=>db,transport);
const server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));const address=server.address() as any;const origin=`http://127.0.0.1:${address.port}`;
const post=(path:string,body:unknown={},headers:Record<string,string>={})=>fetch(origin+path,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
try{
 const hook='/api/payments/webhook/flutterwave-pos';
 assert.equal((await post(hook,{data:{id:123}})).status,401);
 unavailable=true;assert.equal((await post(hook,{data:{id:123}},{'verif-hash':'synthetic-signature'})).status,503);unavailable=false;
 verificationAmount=99;assert.equal((await post(hook,{data:{id:123}},{'verif-hash':'synthetic-signature'})).status,503);verificationAmount=100;
 assert.equal(events,0);
 assert.equal((await post('/api/payments/pos/payment/start',{email:'test@example.invalid'},{'x-test-user':'other'})).status,409);assert.equal(checkoutCalls,0);
 providerFailure=true;assert.equal((await post('/api/payments/pos/payment/start',{email:'test@example.invalid'},{'x-test-user':actor})).status,409);assert.equal(p.status,'review_required');
 providerFailure=false;assert.equal((await post('/api/payments/pos/payment/start',{email:'test@example.invalid'},{'x-test-user':actor})).status,200);assert.equal(checkoutCalls,1);
 assert.equal((await post(hook,{data:{id:123,amount:1}},{'verif-hash':'synthetic-signature'})).status,200);assert.equal(p.status,'verified');
 console.log('PASS HTTP payment routes: invalid signature, durable failure retry, mismatched evidence, foreign actor denial, ambiguous initiation without resend, trusted API verification');
}finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
