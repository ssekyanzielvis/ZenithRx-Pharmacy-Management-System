import type {PatientIdentityStore,PatientAccount} from '../../patientIdentityStore';
// Explicit test dependency; production always uses PostgreSQL.
export function testPatientStore():PatientIdentityStore{const records=new Map<string,PatientAccount>();return {
 async get(id){return records.get(id)||null;},async find(identifier){const phone=identifier.replace(/[^0-9]/g,'').replace(/^0/,'256');return [...records.values()].find(r=>r.profile.email===identifier||r.profile.phone===phone)||null;},async requestRecovery(){},
 async command(action,subject,p){if(action==='register'){if([...records.values()].some(r=>r.profile.phone===p.phone||(p.email&&r.profile.email===p.email)))throw {code:'23505'};const a={subject,profile:p.profile,password_hash:p.passwordHash,session_version:1,active:true};records.set(subject,a);return a;}if(action==='revoke'){const a=records.get(subject)!;a.session_version++;return a;}if(action==='profile'){const a=records.get(subject)!;a.profile={...a.profile,...p};return a;}throw new Error('Unsupported test identity action');}
};}
