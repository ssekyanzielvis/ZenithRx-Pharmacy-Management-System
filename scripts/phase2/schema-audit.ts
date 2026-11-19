import type {Client} from 'pg';
import fs from 'node:fs';
import path from 'node:path';

export async function auditSchema(client:Client,dir:string) {
 const tables=(await client.query(`SELECT c.relname AS table_name,c.relrowsecurity AS rls_enabled,c.relforcerowsecurity AS rls_forced,
 (SELECT count(*)::int FROM pg_policy p WHERE p.polrelid=c.oid) AS policy_count
 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r' ORDER BY c.relname`)).rows;
 const constraints=(await client.query(`SELECT c.conrelid::regclass::text AS table_name,c.conname AS name,c.contype AS type,c.convalidated AS validated,pg_get_constraintdef(c.oid) AS definition
 FROM pg_constraint c JOIN pg_namespace n ON n.oid=c.connamespace WHERE n.nspname='public' ORDER BY table_name,name`)).rows;
 const indexes=(await client.query(`SELECT tablename,indexname,indexdef FROM pg_indexes WHERE schemaname='public' ORDER BY tablename,indexname`)).rows;
 const policies=(await client.query(`SELECT tablename,policyname,roles,cmd,qual,with_check FROM pg_policies WHERE schemaname='public' ORDER BY tablename,policyname`)).rows;
 const routines=(await client.query(`SELECT p.proname,pg_get_function_identity_arguments(p.oid) AS arguments,p.prosecdef AS security_definer,p.proconfig AS settings,p.proacl::text AS privileges FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.prosecdef ORDER BY p.proname`)).rows;
 const audit={tables,constraints,indexes,policies,routines};
 fs.writeFileSync(path.join(dir,'schema-audit.json'),JSON.stringify(audit,null,2));
 fs.mkdirSync('docs/audit',{recursive:true});
 fs.writeFileSync('docs/audit/PHASE2_SCHEMA_INVENTORY.md',`# Phase 2 schema inventory\n\nGenerated from isolated PostgreSQL after complete migration replay. Auth platform contract shims are used; this is not a deployed Supabase project. Contains schema metadata only.\n\n${tables.length} tables; ${constraints.length} constraints; ${indexes.length} indexes; ${policies.length} policies; ${routines.length} security-definer routines.\n\n## Tables and RLS\n\n| Table | RLS | Policies |\n|---|---|---|\n`+tables.map(r=>`| ${r.table_name} | ${r.rls_enabled} | ${r.policy_count} |`).join('\n')+`\n\n## Constraints awaiting historical-data validation\n\n`+constraints.filter(r=>!r.validated).map(r=>`- ${r.table_name}.${r.name}: \`${r.definition}\``).join('\n')+`\n\n## Index definitions\n\n\`\`\`sql\n`+indexes.map(r=>r.indexdef+';').join('\n')+`\n\`\`\`\n\n## Policies\n\n\`\`\`json\n`+JSON.stringify(policies,null,2)+`\n\`\`\`\n\n## Privileged routines\n\n\`\`\`json\n`+JSON.stringify(routines,null,2)+`\n\`\`\`\n`);
 console.log(`Schema audit: ${tables.length} tables, ${policies.length} policies, ${constraints.filter(r=>!r.validated).length} NOT VALID constraints`);
 return audit;
}
