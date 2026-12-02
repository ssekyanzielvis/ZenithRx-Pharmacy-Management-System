import assert from 'node:assert/strict';import express from 'express';
import {installHealth,requestTelemetry} from '../../operations';import {validateEnvironment} from './environment';
import {BackupDisasterRecoveryService as DR} from '../../src/services/backupDisasterRecoveryService';
const logs:string[]=[];const original=console.log;console.log=(line)=>logs.push(String(line));
const app=express();app.use(requestTelemetry);installHealth(app,async()=>false);
app.get('/api/patients/:id',(req,res)=>res.json({ok:true}));
app.get('/frontend-success',(_req,res)=>res.type('html').send('<main>ok</main>'));
const server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));
const base='http://127.0.0.1:'+(server.address() as any).port;
try{
 assert.equal((await fetch(base+'/api/health')).status,200);
 const ready=await fetch(base+'/api/ready');assert.equal(ready.status,503);assert.equal(ready.headers.get('cache-control'),'no-store');
 const response=await fetch(base+'/api/patients/synthetic-private-id?token=synthetic-private-token',{headers:{Authorization:'Bearer synthetic-private-credential'}});
 assert.ok(response.headers.get('x-request-id'));
 assert.ok(!logs.join('').includes('synthetic-private'));assert.ok(logs.some(s=>s.includes('/api/patients/:id')));
 const beforeFrontend=logs.length;assert.equal((await fetch(base+'/frontend-success')).status,200);assert.equal(logs.length,beforeFrontend);
 for(const call of [()=>DR.getSnapshots(),()=>DR.getActivePolicy(),()=>DR.runRestoreDrill('synthetic'),()=>DR.triggerBackup()])await assert.rejects(call,/No backup or restore has been verified/);
 assert.ok(validateEnvironment({}).length>0);
 const env={NODE_ENV:'production',AUTH_SECRET:'x'.repeat(48),APP_URL:'https://staging.example.invalid',SUPABASE_URL:'https://synthetic.supabase.co',VITE_SUPABASE_URL:'https://synthetic.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'synthetic-server',VITE_SUPABASE_ANON_KEY:'synthetic-public'};
 assert.deepEqual(validateEnvironment(env),[]);assert.ok(validateEnvironment({...env,VITE_AUTH_SECRET:'synthetic'}).length>0);
}finally{server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()));console.log=original;}
console.log('PASS health failure, request correlation/redaction, mock DR denial and environment validation');
