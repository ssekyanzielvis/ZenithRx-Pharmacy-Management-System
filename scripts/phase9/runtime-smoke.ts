import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import crypto from 'node:crypto';import net from 'node:net';import {spawn} from 'node:child_process';
const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'zenithrx-deploy-'));fs.mkdirSync(path.join(cwd,'dist'));
for(const name of ['index.html','patient.html'])fs.copyFileSync(path.resolve('dist',name),path.join(cwd,'dist',name));
const socket=net.createServer();await new Promise<void>(r=>socket.listen(0,'127.0.0.1',r));const port=(socket.address() as net.AddressInfo).port;await new Promise<void>(r=>socket.close(()=>r()));
const env={...process.env,NODE_ENV:'production',PORT:String(port),HOST:'127.0.0.1',AUTH_SECRET:crypto.randomBytes(48).toString('hex'),DOTENV_CONFIG_PATH:path.join(cwd,'no-environment-file')};
for(const key of Object.keys(env))if(/^(SUPABASE_|R2_|FLUTTERWAVE_|POS_|GEMINI_|GOOGLE_|ZENITHRX_NO_LISTEN)/.test(key))delete env[key];
const child=spawn(process.execPath,[path.resolve('build/server.cjs')],{cwd,env,windowsHide:true,stdio:['ignore','pipe','pipe']});
let output='';child.stdout.on('data',d=>output+=d);child.stderr.on('data',d=>output+=d);
const base=`http://127.0.0.1:${port}`;
try{
 let started=false;for(let i=0;i<80;i++){try{if((await fetch(base+'/api/health')).ok){started=true;break;}}catch{}if(child.exitCode!==null)break;await new Promise(r=>setTimeout(r,250));}
 assert.ok(started,'Production bundle did not start: '+output.slice(-1500));
 assert.equal((await fetch(base+'/api/ready')).status,503);
 for(const route of ['/','/inventory','/patient','/patient/orders']){const response=await fetch(base+route);assert.equal(response.status,200,route);assert.match(response.headers.get('content-type')||'',/text\/html/);}
 assert.equal((await fetch(base+'/server.cjs')).status,404);
 assert.equal((await fetch(base+'/server.cjs.map')).status,404);
 const api=await fetch(base+'/api/nonexistent');assert.equal(api.status,401);assert.match(api.headers.get('content-type')||'',/application\/json/);
 console.log('PASS built Express runtime: liveness, fail-closed readiness, pharmacy/patient deep links and JSON API boundary');
}finally{child.kill();}
