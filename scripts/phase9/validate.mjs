import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
fs.mkdirSync('.data/phase9',{recursive:true});
const gates=['typecheck','build:all','test:deployment-runtime','check:browser-secrets','test:operations','test:security','test:payments','check:deployment','test:restore'];
const results=[];
for(const gate of gates){
 const log=fs.openSync(`.data/phase9/verified-${gate.replaceAll(':','-')}.log`,'w');
 const started=Date.now();
 const result=spawnSync(process.execPath,[process.env.npm_execpath,'run',gate],{stdio:['ignore',log,log],windowsHide:true});
 fs.closeSync(log);results.push({gate,exitCode:result.status,error:result.error?.code,durationMs:Date.now()-started});
 fs.writeFileSync('.data/phase9/command-results.json',JSON.stringify(results,null,2));console.log(gate+': '+result.status);
}
process.exitCode=results.some(r=>r.exitCode!==0)?1:0;
