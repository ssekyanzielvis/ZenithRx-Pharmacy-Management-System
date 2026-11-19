import {spawn} from 'node:child_process';
import fs from 'node:fs';
const directory='.data/phase8';fs.mkdirSync(directory,{recursive:true});
const gates=['typecheck','test:unit','test:operations','test:security','test:payments','test:patient-api','test:data','build:all','test:performance','test:e2e'];
const results=[];
for(const gate of gates){
 const started=Date.now(); console.log(`\nQUALITY GATE: ${gate}`);
 const log=fs.createWriteStream(`${directory}/${gate.replaceAll(':','-')}.log`);
 const code=await new Promise(resolve=>{
   const child=spawn(process.execPath,[process.env.npm_execpath,'run',gate],{env:process.env,windowsHide:true});
   child.stdout.on('data',data=>{process.stdout.write(data);log.write(data)});
   child.stderr.on('data',data=>{process.stderr.write(data);log.write(data)});
   child.on('error',error=>{log.write(String(error));resolve(1)});
   child.on('close',code=>resolve(code??1));
 });
 log.end();results.push({gate,exitCode:code,durationMs:Date.now()-started});
 fs.writeFileSync(`${directory}/quality-results.json`,JSON.stringify(results,null,2));
}
console.table(results);process.exitCode=results.some(result=>result.exitCode!==0)?1:0;
