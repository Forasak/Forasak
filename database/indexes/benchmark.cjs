// Run with node + pg on a disposable local PostgreSQL instance only.
const { Client } = require('pg');
const { readFileSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const { deepStrictEqual, equal } = require('node:assert/strict');
const schema = 'bench_' + randomUUID().replaceAll('-', '');
const client = new Client({host:'127.0.0.1', port:Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE || 'postgres', user: process.env.PGUSER || 'postgres'});
const run = (sql, args) => client.query(sql, args);
async function script(file) {
  const sql = readFileSync(__dirname + '/' + file, 'utf8').replace(/^--.*$/gm,'').replaceAll('forasak.', schema + '.');
  for(const statement of sql.split(';').filter(s => s.trim())) await run(statement);
}

const queries = [
  'SELECT * FROM "ContentItems" WHERE "Status"=1 ORDER BY "PublishedAt" DESC,"TitleEn","Id" LIMIT 50',
  'SELECT * FROM "ContentItems" WHERE "Status"=1 AND "Type"=\'Courses\' ORDER BY "PublishedAt" DESC,"TitleEn","Id" LIMIT 50',
  'SELECT * FROM "ContentItems" ORDER BY "UpdatedAt" DESC LIMIT 12',
  'SELECT * FROM "Inquiries" WHERE "EmailDeliveryStatus"=\'AwaitingSender\' ORDER BY "Id" LIMIT 1',
  'SELECT * FROM "Subscribers" WHERE "UnsubscribedAt" IS NULL AND "WelcomeDueAt" <= now() ORDER BY "WelcomeDueAt" LIMIT 10'
];

async function measure() {
  const results = [];
  for(const sql of queries) {
    const rows = (await run(sql)).rows;
    const samples = [];
    for(let n=0;n<5;n++){
      const result = await run('EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) '+sql);
      const plan = result.rows[0]['QUERY PLAN'][0];
      const node = plan.Plan.Plans[0];
      samples.push({ms:plan['Execution Time'], blocks:plan.Plan['Shared Hit Blocks']+plan.Plan['Shared Read Blocks'],
        access:node['Index Name'] || node['Node Type']});
    }
    console.log(samples.sort((a,b)=>a.ms-b.ms)[2]);
    results.push(rows);
  }
  return results;
}

async function main(){
  await client.connect();
  await run('CREATE SCHEMA '+schema);
  try {
    await run('SET search_path TO '+schema);
    await run(`
      CREATE TABLE "ContentItems" ("Id" uuid PRIMARY KEY, "Status" int, "Type" text, "TitleEn" text, "PublishedAt" timestamptz, "UpdatedAt" timestamptz);
      CREATE INDEX baseline_status ON "ContentItems" ("Status","Type","UpdatedAt");
      INSERT INTO "ContentItems" SELECT md5(i::text)::uuid, i%3, CASE WHEN i%5=0 THEN 'Courses' ELSE 'Sessions' END,
         'title '||(i%100), now()-(i%1000)*interval '1 hour',now()-i*interval '1 second' FROM generate_series(1,60000) i;
      CREATE TABLE "Inquiries" ("Id" uuid PRIMARY KEY,"EmailDeliveryStatus" text);
      INSERT INTO "Inquiries" SELECT md5(i::text)::uuid, CASE WHEN i%5000=0 THEN 'AwaitingSender' ELSE 'Sent' END FROM generate_series(1,60000) i;
      CREATE TABLE "Subscribers" ("Id" uuid PRIMARY KEY, "UnsubscribedAt" timestamptz, "WelcomeDueAt" timestamptz);
      CREATE INDEX baseline_due ON "Subscribers" ("WelcomeDueAt");
      INSERT INTO "Subscribers" SELECT md5(i::text)::uuid, NULL, CASE WHEN i%100=0 THEN now()-i*interval '1 second' END FROM generate_series(1,60000) i;
      ANALYZE "ContentItems"; ANALYZE "Inquiries"; ANALYZE "Subscribers";`);
    const before = await measure();
    await script('001-up.sql');
    deepStrictEqual(await measure(),before);
    await script('001-down.sql');
    equal((await run("SELECT count(*)::int AS n FROM pg_indexes WHERE schemaname=$1 AND indexname LIKE 'fs_%'", [schema])).rows[0].n,0);
    for (const [i,sql] of queries.entries()) deepStrictEqual((await run(sql)).rows,before[i]);
    console.log('Verified identical ordered rows and rollback.');
  } finally {
    await run('DROP SCHEMA '+schema+' CASCADE');
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>client.end());
