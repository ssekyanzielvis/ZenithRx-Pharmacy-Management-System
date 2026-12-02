import type {Express,RequestHandler} from 'express';
import crypto from 'node:crypto';
export const requestTelemetry:RequestHandler=(req,res,next)=>{
 const requestId=crypto.randomUUID(),started=Date.now();
 res.setHeader('X-Request-Id',requestId);
 if(req.path.startsWith('/api/'))res.setHeader('Cache-Control','no-store');
 res.once('finish',()=>{
  const isApi=req.path.startsWith('/api/');
  // Successful Vite modules and frontend navigation are intentionally omitted. They are
  // high-volume development traffic, not API operations or route failures.
  if(!isApi&&res.statusCode<400)return;
  console.log(JSON.stringify({event:'http_request',requestId,method:req.method,
   // Matched route templates exclude patient identifiers, tokens and query strings.
   route:typeof req.route?.path==='string'?req.route.path:(isApi?'api_unmatched':'frontend_error'),status:res.statusCode,durationMs:Date.now()-started}));
 });
 next();
};
export function installHealth(app:Express,probe:()=>Promise<boolean>){
 let checked=0,healthy=false,pending:Promise<void>|undefined;
 app.get('/api/health',(_req,res)=>res.json({status:'ok',check:'liveness'}));
 app.get('/api/ready',async(_req,res)=>{
  if(Date.now()-checked>5000){
   pending??=(async()=>{try{healthy=await probe();}catch{healthy=false;}finally{checked=Date.now();pending=undefined;}})();
   await pending;
  }
  res.status(healthy?200:503).json({status:healthy?'ready':'unavailable',check:'database-readiness'});
 });
}
