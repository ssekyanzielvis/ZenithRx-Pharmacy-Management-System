import fs from 'node:fs';
import {createClient} from '@supabase/supabase-js';
// Identifiers, contact details and hashes are never printed. Dry run is the default.
const [source,manifest,mode]=process.argv.slice(2);if(!source||!manifest)throw new Error('Usage: import-patient-accounts <legacy JSON> <reviewed mapping JSON> [--apply]');
const records=JSON.parse(fs.readFileSync(source,'utf8')),mappings=JSON.parse(fs.readFileSync(manifest,'utf8'));
if(!Array.isArray(records)||!Array.isArray(mappings))throw new Error('Arrays required');
const jobs=mappings.map((m:any)=>{const record=records.find((r:any)=>r.profile?.id===m.subject);if(!record||typeof record.passwordHash!=='string'||!m.patientId||typeof m.review!=='string'||m.review.length<20)throw new Error('Incomplete reviewed mapping; no data imported');return {p_subject:m.subject,p_patient:m.patientId,p_profile:record.profile,p_hash:record.passwordHash,p_review:m.review};});
console.log(`Reviewed mapping count: ${jobs.length}. ${mode==='--apply'?'Applying explicitly requested imports.':'Dry run only; database unchanged.'}`);
if(mode==='--apply'){if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)throw new Error('Target database configuration required');const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});let done=0;for(const job of jobs){const {error}=await db.rpc('zenithrx_import_patient_account',job);if(error)throw new Error(`Import halted after ${done} records; inspect securely and reconcile before retrying. Database code ${error.code}`);done++;}console.log(`Imported ${done} reviewed accounts. Existing profiles preserved.`);}
