import fs from 'node:fs';import path from 'node:path';import {gzipSync} from 'node:zlib';
const results=[];
// Baseline ceilings detect growth; they do not certify acceptable initial load.
for(const [directory,maxJs,maxCss] of [['dist',650000,60000],['dist-patient',100000,60000]]){
 const files=fs.readdirSync(`${directory}/assets`).filter(name=>/\.(js|css)$/.test(name));
 const entries=files.map(name=>({name,gzipBytes:gzipSync(fs.readFileSync(path.join(directory,'assets',name))).length}));
 const js=entries.filter(e=>e.name.endsWith('.js')).reduce((n,e)=>n+e.gzipBytes,0);
 const css=entries.filter(e=>e.name.endsWith('.css')).reduce((n,e)=>n+e.gzipBytes,0);
 results.push({directory,js,css,maxJs,maxCss,passed:js<=maxJs&&css<=maxCss,entries});
}
fs.mkdirSync('.data/phase8',{recursive:true});fs.writeFileSync('.data/phase8/bundle.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));if(results.some(r=>!r.passed))process.exitCode=1;
