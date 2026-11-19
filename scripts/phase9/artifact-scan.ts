import 'dotenv/config';import fs from 'node:fs';import path from 'node:path';
const secrets=Object.entries(process.env).filter(([key,value])=>!key.startsWith('VITE_')&&!/PUBLIC|ANON/.test(key)&&/SECRET|PASSWORD|TOKEN|PRIVATE|SERVICE_ROLE|API_KEY|ACCESS_KEY/.test(key)&&value&&value.length>=16&&!/YOUR_|CHANGE.ME/i.test(value));
const failures:Array<{file:string;key:string}>=[];let files=0;
function walk(dir:string){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,item.name);if(item.isDirectory())walk(file);else if(/\.(js|css|html|map)$/.test(file)&&!file.endsWith('server.cjs.map')){const text=fs.readFileSync(file,'utf8');files++;for(const [key,value] of secrets)if(text.includes(value!))failures.push({file,key});}}}
for(const dir of ['dist','dist-patient'])walk(dir);
console.log(JSON.stringify({check:'browser_artifacts',files,configuredSecretValuesChecked:secrets.length,failures,limitation:'Exact values available in this environment only; not a universal secret detector'},null,2));
process.exitCode=failures.length?1:0;
