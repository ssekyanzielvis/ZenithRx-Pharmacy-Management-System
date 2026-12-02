import {createClient} from '@supabase/supabase-js';
export interface PatientAccount {subject:string;profile:any;password_hash:string;session_version:number;active:boolean}
export interface PatientIdentityStore {find(identifier:string):Promise<PatientAccount|null>;get(subject:string):Promise<PatientAccount|null>;command(action:string,subject:string,payload:any):Promise<PatientAccount>;requestRecovery(identifier:string):Promise<void>;}
const db=()=>{if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)throw new Error('Patient identity storage unavailable');return createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});};
export const patientIdentityStore:PatientIdentityStore={
 async find(identifier){const client=db();const column=identifier.includes('@')?'email':'phone';const value=column==='phone'?identifier.replace(/[^0-9]/g,'').replace(/^0/,'256'):identifier.toLowerCase();const {data,error}=await client.from('patient_accounts').select('*').eq(column,value).maybeSingle();if(error)throw error;return data;},
 async get(subject){const {data,error}=await db().from('patient_accounts').select('*').eq('subject',subject).maybeSingle();if(error)throw error;return data;},
 async command(action,subject,payload){const {data,error}=await db().rpc('zenithrx_patient_identity',{p_action:action,p_subject:subject,p_payload:payload});if(error)throw error;return data;},
 async requestRecovery(identifier){const {error}=await db().from('patient_recovery_requests').insert({identifier});if(error)throw error;}
};
