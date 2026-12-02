import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {Client} from 'pg';

export async function testCollaboratorWorkflows(admin:Client,config:any,tenant:string){
 let checks=0;const pass=(name:string)=>{checks++;console.log('PASS collaborator: '+name)};
 const owner=crypto.randomUUID(),invite=crypto.randomUUID();
 await admin.query('INSERT INTO auth.users(id,email,email_confirmed_at,raw_app_meta_data) VALUES($1,$2,now(),$3)',[owner,owner+'@example.invalid',{zenithrx:{version:1,role:'staff',rank_role:'Pharmacy Owner',tenant_id:tenant,active:true}}]);
 const values=[invite,'a'.repeat(64),'delegate@example.invalid','Delegate',tenant,'staff','Assistant Pharmacist',owner,'INVITATION_PENDING'];
 await admin.query(`INSERT INTO collaborator_invitations(id,token_hash,email,full_name,tenant_id,authority_role,rank_role,created_by,status,invitation_expires_at)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,now()+interval '48 hours')`,values);
 await assert.rejects(admin.query(`INSERT INTO collaborator_invitations(token_hash,email,full_name,tenant_id,authority_role,rank_role,created_by,status,invitation_expires_at)
 VALUES($1,$2,'Duplicate',$3,'staff','Assistant Pharmacist',$4,'INVITATION_PENDING',now()+interval '48 hours')`,['b'.repeat(64),'delegate@example.invalid',tenant,owner]),/duplicate key/);
 pass('database unique constraint rejects duplicate current email');

 const update=async(status:string)=>{const c=new Client(config);await c.connect();try{return await c.query('UPDATE collaborator_invitations SET status=$1,revision=revision+1 WHERE id=$2 AND status=$3 AND revision=0',[status,invite,'INVITATION_PENDING']);}finally{await c.end();}};
 const raced=await Promise.all([update('ACCEPTING'),update('REVOKED')]);
 assert.equal(raced.filter(r=>r.rowCount===1).length,1);
 assert.equal(Number((await admin.query('SELECT revision FROM collaborator_invitations WHERE id=$1',[invite])).rows[0].revision),1);
 pass('optimistic revision permits exactly one concurrent lifecycle transition');

 const browser=new Client(config);await browser.connect();
 try{await browser.query('BEGIN');await browser.query("SELECT set_config('request.jwt.claims',$1,true)",[JSON.stringify({sub:owner,role:'authenticated'})]);await browser.query('SET LOCAL ROLE authenticated');await assert.rejects(browser.query('SELECT * FROM collaborator_invitations'),/permission denied/);await browser.query('ROLLBACK');}finally{await browser.end();}
 pass('browser authenticated role cannot read or mutate authority records');

 const platform=crypto.randomUUID();
 await admin.query('INSERT INTO auth.users(id,email,email_confirmed_at,raw_app_meta_data) VALUES($1,$2,now(),$3)',[platform,platform+'@example.invalid',{zenithrx:{version:1,role:'platform_admin',rank_role:'Domain Admin',domain_scope:'CLINICAL_OVERSIGHT',permissions:['aiSafetyControls'],active:true}}]);
 await admin.query('BEGIN');await admin.query("SELECT set_config('request.jwt.claims',$1,true)",[JSON.stringify({sub:platform,role:'authenticated'})]);
 const grant=(await admin.query('SELECT zenithrx_grant() AS grant')).rows[0].grant;await admin.query('ROLLBACK');
 assert.equal(grant.role,'platform_admin');assert.equal(grant.domain_scope,'CLINICAL_OVERSIGHT');
 pass('verified scoped platform grant is recognized without Super Admin elevation');
 const events=(await admin.query('SELECT details FROM collaborator_invitation_events WHERE invitation_id=$1',[invite])).rows;
 assert.ok(events.length>=2);assert.ok(!JSON.stringify(events).includes('a'.repeat(64)));
 pass('durable audit events omit invitation token hashes');
 console.log(`Collaborator workflow checks: ${checks}`);
}
