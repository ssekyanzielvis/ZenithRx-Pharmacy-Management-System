import type {Client} from 'pg';import fs from 'node:fs';
/** Only called with the newly-created isolated migration test database. */
export async function measureQueries(client:Client,tenant:string){
 await client.query('BEGIN');
 try{
  await client.query(`INSERT INTO drugs(id,tenant_id,brand_name,generic_name,barcode,batch_number,category,shelf_location,cost_price,selling_price,stock_qty,expiry_date,manufacturer,unit)
    SELECT gen_random_uuid(),$1,'Synthetic '||n,'Synthetic','PERF-'||n,'PERF-'||n,'Analgesics','Test',10,20,10,current_date+100,'Synthetic','tablet' FROM generate_series(1,10000) n`,[tenant]);
  await client.query('ANALYZE drugs');
  const queries=[['catalogue-page','SELECT id,brand_name,stock_qty FROM drugs WHERE tenant_id=$1 ORDER BY brand_name,id LIMIT 40'],['exact-barcode',"SELECT id,stock_qty FROM drugs WHERE tenant_id=$1 AND barcode='PERF-9999'"]];
  const reports=[];
  for(const [name,sql] of queries){const result=await client.query('EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) '+sql,[tenant]);reports.push({name,plan:result.rows[0]['QUERY PLAN']});}
  fs.mkdirSync('.data/phase8',{recursive:true});fs.writeFileSync('.data/phase8/query-plans.json',JSON.stringify(reports,null,2));
  console.log('QUERY_PERFORMANCE',JSON.stringify(reports.map(r=>({name:r.name,executionMs:r.plan[0]['Execution Time']}))));
 }finally{await client.query('ROLLBACK');}
}
