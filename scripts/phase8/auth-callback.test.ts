import assert from 'node:assert/strict';
import {restoreProviderSession} from '../../src/services/authCallback';

const session={access_token:'synthetic-access',refresh_token:'synthetic-refresh',user:{id:'test',email_confirmed_at:'2026-01-01'}};
function client(existing:any=null, confirmed=true){
  const calls:string[]=[];
  return {calls,auth:{
    getSession:async()=>({data:{session:existing},error:null}),
    setSession:async()=>{calls.push('restore');return {data:{session},error:null};},
    getUser:async()=>{calls.push('verify');return {data:{user:confirmed?session.user:{id:'test'}},error:null};},
  }};
}
const url='http://localhost/auth/confirm#access_token=synthetic-access&refresh_token=synthetic-refresh';
const fallback=client();
assert.equal((await restoreProviderSession(fallback as any,url))?.user.id,'test');
assert.deepEqual(fallback.calls,['restore','verify']);
const consumed=client(session);
await restoreProviderSession(consumed as any,url);
assert.deepEqual(consumed.calls,['verify']);
await assert.rejects(()=>restoreProviderSession(client(null,false) as any,url));
await assert.rejects(()=>restoreProviderSession(client() as any,'http://localhost/auth/confirm#error=access_denied'));
assert.equal(await restoreProviderSession(client() as any,'http://localhost/auth/confirm'),null);
const unavailable=client();
unavailable.auth.getSession=async()=>{throw new Error('network unavailable');};
await assert.rejects(()=>restoreProviderSession(unavailable as any,url));
console.log('PASS callback recovery, provider validation, consumed links, rejected links, absent sessions and network failure');
