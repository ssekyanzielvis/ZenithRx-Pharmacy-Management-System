import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
process.chdir(fs.mkdtempSync(path.join(os.tmpdir(),'zenithrx-server-security-')));
process.env.NODE_ENV='production';
process.env.ZENITHRX_NO_LISTEN='true';
process.env.AUTH_SECRET=crypto.randomBytes(32).toString('hex');
for(const key of Object.keys(process.env)) if(/^(SUPABASE_|R2_|SMTP_|FLUTTERWAVE_|GEMINI_|GOOGLE_)/.test(key)) delete process.env[key];
const {app}=await import('../server');
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address() as {port:number};
const base=`http://127.0.0.1:${address.port}`;
let count=0;
try {
 for(const [route,method] of [['/api/collaborators','GET'],['/api/collaborators/sync','POST'],['/api/files/upload-url','POST'],['/api/files/download-url','POST'],['/api/patient/orders','POST'],['/api/payments/initiate','POST'],['/api/sync/snapshot','GET']] as const) {
  const response=await fetch(base+route,{method,headers:{'Content-Type':'application/json'},body:method==='POST'?'{}':undefined});
  assert.equal(response.status,401,route+' must reject anonymous access');
  assert.equal(response.headers.get('Cache-Control'),'no-store');
  count++;
 }
 const response=await fetch(base+'/api/auth/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'invalid@example.invalid',password:'invalid-password',key:'invalid-key'})});
 assert.equal(response.status,401);count++;
 const registration=await fetch(base+'/api/auth/patient/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fullName:'Data integrity fixture',phone:'+25670'+Math.floor(1000000+Math.random()*8999999),password:crypto.randomBytes(24).toString('hex')})});
 const registered=await registration.json();assert.equal(registration.status,503);assert.equal(registered.token,undefined);count++;
 const recovery=await fetch(base+'/api/auth/patient/recovery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({identifier:'fixture@example.invalid'})});assert.equal(recovery.status,503);count++;
 console.log(`${count} real server security checks passed`);
} finally {server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));}
