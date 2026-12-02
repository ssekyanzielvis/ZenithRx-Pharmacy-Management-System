import {startStaging,bootstrapSupabaseContracts,replayMigrations} from '../phase2/staging';
import {testTransactions} from '../phase2/transactions.test';
import {Client} from 'pg';import {execFile} from 'node:child_process';import {promisify} from 'node:util';
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const run=promisify(execFile);const started=Date.now();
const bin=process.env.ZENITHRX_PG_CLIENT_BIN || path.resolve(`node_modules/@embedded-postgres/${process.platform==='win32'?'windows':process.platform}-${process.arch}/native/bin`);
const suffix=process.platform==='win32'?'.exe':'';
for(const name of ['pg_dump','pg_restore'])if(!fs.existsSync(path.join(bin,name+suffix)))throw new Error('Restore prerequisite missing: PostgreSQL 18 client tools. Set ZENITHRX_PG_CLIENT_BIN to a verified matching client bin directory. No restore was verified.');
const staging=await startStaging();
const artifact=path.join(staging.dir,'synthetic-backup.dump');
const connection=['-h','127.0.0.1','-p',String(staging.config.port),'-U','postgres'];
const env={...process.env,PGPASSWORD:staging.config.password};
try{
 await bootstrapSupabaseContracts(staging.client);await replayMigrations(staging.client,staging.dir);
 const fixture=await testTransactions(staging.client,staging.config,staging.dir);
 await run(path.join(bin,'pg_dump'+suffix),[...connection,'-Fc','-f',artifact,'postgres'],{env,windowsHide:true,timeout:120000});
 const sha256=crypto.createHash('sha256').update(fs.readFileSync(artifact)).digest('hex');
 // Both source and destination are newly-created, synthetic databases in this isolated cluster.
 await staging.client.query('CREATE DATABASE zenithrx_restore_drill');
 const restoreStarted=Date.now();
 await run(path.join(bin,'pg_restore'+suffix),[...connection,'--exit-on-error','-d','zenithrx_restore_drill',artifact],{env,windowsHide:true,timeout:120000});
 const restored=new Client({...staging.config,database:'zenithrx_restore_drill'});await restored.connect();
 try{
  const row=(await restored.query('SELECT stock_qty FROM drugs WHERE id=$1',[fixture.drugId])).rows[0];assert.equal(row.stock_qty,fixture.expectedStock);
  assert.equal((await restored.query('SELECT result FROM pharmacy_operations WHERE tenant_id=$1 AND request_id=$2',[fixture.tenant,fixture.requestId])).rows[0].result.committed,true);
  for(const table of ['drugs','pos_transactions','pos_transaction_items','stock_movements','pharmacy_operations']){
   assert.deepEqual((await restored.query(`SELECT count(*) FROM ${table}`)).rows,(await staging.client.query(`SELECT count(*) FROM ${table}`)).rows);
  }
  assert.deepEqual((await restored.query('SELECT count(*) FROM pg_policies')).rows,(await staging.client.query('SELECT count(*) FROM pg_policies')).rows);
  fs.mkdirSync('.data/phase9',{recursive:true});fs.writeFileSync('.data/phase9/restore-evidence.json',JSON.stringify({scope:'isolated synthetic PostgreSQL only; not hosted DR',passed:true,sha256,backupBytes:fs.statSync(artifact).size,restoreMs:Date.now()-restoreStarted,totalMs:Date.now()-started,checks:['stock balance','committed operation receipt','five critical table counts','policy count'],limitations:['same cluster roles','no object storage','no hosted identity','no offsite retrieval','no RPO/RTO certification']},null,2));
  console.log('PASS real pg_dump / pg_restore into a separate synthetic database; balances, receipts, row and policy counts match');
 }finally{await restored.end();}
}finally{await staging.stop();}
