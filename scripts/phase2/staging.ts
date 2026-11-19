import EmbeddedPostgres from 'embedded-postgres';
import { Client } from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import net from 'node:net';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

export async function startStaging() {
  const root=path.resolve('.data/phase2');
  fs.mkdirSync(root,{recursive:true});
  const dir=fs.mkdtempSync(path.join(root,'postgres-'));
  const password=crypto.randomBytes(32).toString('hex');
  const socket=net.createServer();
  await new Promise<void>(resolve=>socket.listen(0,'127.0.0.1',resolve));
  const port=(socket.address() as net.AddressInfo).port;
  await new Promise<void>(resolve=>socket.close(()=>resolve()));
  const logs:string[]=[];
  const embedded=new EmbeddedPostgres({databaseDir:dir,user:'postgres',password,port,persistent:true,authMethod:'scram-sha-256',initdbFlags:['--locale=C','--encoding=UTF8'],postgresFlags:['-h','127.0.0.1'],onLog:m=>logs.push(String(m)),onError:m=>logs.push(String(m))});
  // pg_ctl performs a bounded, graceful stop on Windows, avoiding taskkill's
  // process-tree/pipe lifecycle races in the embedded package's stop method.
  const ctl=path.resolve(`node_modules/@embedded-postgres/${process.platform==='win32'?'windows':process.platform}-${process.arch}/native/bin/pg_ctl${process.platform==='win32'?'.exe':''}`);
  const run=promisify(execFile);let running=false;
  const cluster={
    async start(){await run(ctl,['start','-D',dir,'-l',path.join(dir,'postgres.log'),'-o',`-h 127.0.0.1 -p ${port}`,'-w','-t','30'],{windowsHide:true,timeout:40000});running=true;},
    async stop(){if(running){await run(ctl,['stop','-D',dir,'-m','fast','-w','-t','30'],{windowsHide:true,timeout:40000});running=false;}}
  };
  try {await embedded.initialise();await cluster.start();}
  catch(e) {fs.writeFileSync(path.join(dir,'runtime.log'),logs.join('\n'));throw new Error('Isolated PostgreSQL startup failed: '+String(e)+'; '+logs.slice(-8).join('\n'));}
  const config={host:'127.0.0.1',port,user:'postgres',password,database:'postgres'};
  const client=new Client(config);await client.connect();
  const stop=async()=>{await client.end();await cluster.stop();fs.writeFileSync(path.join(dir,'runtime.log'),logs.join('\n'));};
  return {client,config,cluster,dir,stop};
}

export async function bootstrapSupabaseContracts(client:Client) {
  // Only the platform contracts referenced by application migrations.
  // This does not emulate GoTrue/PostgREST, storage or provider-delivered JWTs.
  await client.query(`
    CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
    CREATE SCHEMA auth;
    CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,email_confirmed_at timestamptz,banned_until timestamptz,raw_app_meta_data jsonb DEFAULT '{}',raw_user_meta_data jsonb DEFAULT '{}',created_at timestamptz DEFAULT now(),updated_at timestamptz DEFAULT now());
    CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT COALESCE(NULLIF(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT (auth.jwt()->>'sub')::uuid $$;
    CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ SELECT auth.jwt()->>'role' $$;
    GRANT USAGE ON SCHEMA auth,public TO anon,authenticated,service_role;
    GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA auth TO anon,authenticated,service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT,INSERT,UPDATE,DELETE ON TABLES TO anon,authenticated,service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE,SELECT ON SEQUENCES TO anon,authenticated,service_role;
  `);
}

export async function replayMigrations(client:Client,dir:string) {
  const files=fs.readdirSync('supabase/migrations').filter(f=>/^\d+.*\.sql$/.test(f)).sort();
  const results:Array<{file:string;status:string;code?:string;message?:string}>=[];
  for(const file of files) {
    try {
      let legacyReceipt:string|undefined;
      if(file.startsWith('043_')) {
        const legacyTenant=crypto.randomUUID();legacyReceipt='LEGACY-'+crypto.randomUUID();
        await client.query("INSERT INTO tenants(id,name,slug,location,contact_phone,contact_email,package_tier) VALUES($1,'Legacy fixture',$2,'Test','Test','test@example.invalid','Starter')",[legacyTenant,legacyTenant]);
        await client.query("INSERT INTO pos_transactions(tenant_id,receipt_no,customer_name,subtotal,total_paid,payment_method,cashier_name,timestamp) VALUES($1,$2,'Legacy fixture',100,100,'Cash','Test',now()::text)",[legacyTenant,legacyReceipt]);
      }
      const countSql='SELECT (SELECT count(*) FROM drugs) AS drugs,(SELECT count(*) FROM prescriptions) AS prescriptions,(SELECT count(*) FROM pos_transactions) AS sales,(SELECT count(*) FROM stock_movements) AS movements';
      const before=file.startsWith('043_')?(await client.query(countSql)).rows[0]:null;
      await client.query(fs.readFileSync(path.join('supabase/migrations',file),'utf8'));
      if(before && JSON.stringify(before)!==JSON.stringify((await client.query(countSql)).rows[0]))throw new Error('Phase 2 migration changed existing critical row counts');
      if(legacyReceipt && (await client.query('SELECT status FROM pos_transactions WHERE receipt_no=$1',[legacyReceipt])).rows[0]?.status!=='legacy_unverified')throw new Error('Migration falsely certified an incomplete legacy sale');
      results.push({file,status:'passed'});console.log('PASS migration '+file);
    }
    catch(e:any) {results.push({file,status:'failed',code:e.code,message:e.message});fs.writeFileSync(path.join(dir,'migrations.json'),JSON.stringify(results,null,2));throw new Error(`Migration ${file} failed (${e.code}): ${e.message}`);}
  }
  fs.writeFileSync(path.join(dir,'migrations.json'),JSON.stringify(results,null,2));
  return results;
}
