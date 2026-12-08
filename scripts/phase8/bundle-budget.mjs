import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';

const results=[];
for(const [directory,maxJs,maxCss] of [['dist',650000,45000],['dist-patient',85000,45000]]){
  const assetDir=path.join(directory,'assets');
  const htmlFiles=fs.existsSync(directory)?fs.readdirSync(directory).filter(name=>name.endsWith('.html')):[];
  const entries=[];
  for(const htmlName of htmlFiles){
    const html=fs.readFileSync(path.join(directory,htmlName),'utf8');
    const assets=new Set();
    for(const match of html.matchAll(/(?:src|href)=['"]([^'"]*\/assets\/[^'"]+)['"]/g)) assets.add(path.basename(match[1]));
    const files=[...assets].filter(name=>/\.(js|css)$/.test(name)).map(name=>({name,gzipBytes:gzipSync(fs.readFileSync(path.join(assetDir,name))).length}));
    const js=files.filter(e=>e.name.endsWith('.js')).reduce((n,e)=>n+e.gzipBytes,0);
    const css=files.filter(e=>e.name.endsWith('.css')).reduce((n,e)=>n+e.gzipBytes,0);
    entries.push({html:htmlName,initialJs:js,initialCss:css,maxJs,maxCss,passed:js<=maxJs&&css<=maxCss,files});
  }
  results.push({directory,entries,passed:entries.every(entry=>entry.passed)});
}
fs.mkdirSync('.data/phase8',{recursive:true});
fs.writeFileSync('.data/phase8/bundle.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
if(results.some(r=>!r.passed))process.exitCode=1;
