/* Executes the SQL in PostgreSQL/WASM. Auth roles are a local fixture, not a
   claim of end-to-end validation of the hosted Supabase Auth/Edge stack. */
import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const schemaOnly=process.argv.includes('--schema-only');
const file=fs.readdirSync(path.join(root,'supabase/migrations')).find(n=>n.endsWith('_labs_theory_tutor.sql'));
const migration=fs.readFileSync(path.join(root,'supabase/migrations',file),'utf8');
const userCheckFile=fs.readdirSync(path.join(root,'supabase/migrations')).find(n=>n.endsWith('_labs_tutor_user_check.sql'));
const userCheck=fs.readFileSync(path.join(root,'supabase/migrations',userCheckFile),'utf8');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const db=new PGlite(),checks=[];
const record=(name,detail)=>{checks.push({name,status:'passed',detail});console.log('OK',name);};
const one=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
async function role(name,fn){await db.exec('set role '+name);try{return await fn();}finally{await db.exec('reset role');}}
async function denied(fn){let rejected=false;try{await fn();}catch(e){assert.equal(e.code,'42501');rejected=true;}assert.ok(rejected,'Operation should be denied');}
let knowledge=null,seed='';
try{
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create schema auth;create table auth.users(id uuid primary key);grant usage on schema auth to service_role;insert into auth.users values('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');`);
  // Like hosted Supabase: service_role has no SELECT on auth.users.
  await role('service_role',()=>denied(()=>db.query('select 1 from auth.users')));
  await db.exec(migration);await db.exec(userCheck);record('Migration executes with explicit roles and RLS');
  if(schemaOnly){
    await db.query(`insert into public.lab_theory_topics(topic_id,subject,title,version,content_hash,corpus_hash,body,published) values ('t_1','Matemática','Sistema decimal',1,$1,$1,'{}',true),('t_2','Matemática','Operações',1,$1,$1,'{}',true)`,['a'.repeat(64)]);
    await db.query(`insert into public.lab_theory_chunks values('t_1:conceito','t_1','conceito','Sistema decimal','Cada posição vale dez vezes a anterior.',1,'[]',$1,default)`,['a'.repeat(64)]);
  }else{
    knowledge=JSON.parse(fs.readFileSync(path.join(root,'Base_Conhecimento_Tutor.json'),'utf8'));
    seed=fs.readFileSync(path.join(root,'supabase/seed.sql'),'utf8');await db.exec(seed);
    assert.equal((await one('select count(*)::int as n from public.lab_theory_topics')).n,321);
    assert.equal((await one('select count(*)::int as n from public.lab_theory_chunks')).n,knowledge.chunks.length);
    assert.equal((await one('select count(distinct corpus_hash)::int as n from public.lab_theory_topics')).n,1);
    assert.equal((await one('select corpus_hash from public.lab_theory_topics limit 1')).corpus_hash,knowledge.corpusHash);
    record('Complete authored corpus imports with canonical IDs',{lessons:321,chunks:knowledge.chunks.length});
  }
  const total=(await one('select count(*)::int n from public.lab_theory_topics')).n;
  await db.exec("update public.lab_theory_topics set published=false where topic_id='t_2'");
  await role('anon',async()=>{assert.equal((await one('select count(*)::int n from public.lab_theory_topics')).n,total-1);assert.equal((await one("select count(*)::int n from public.lab_theory_chunks where topic_id='t_2'")).n,0);});
  await role('authenticated',async()=>assert.equal((await one("select count(*)::int n from public.lab_theory_topics where topic_id='t_2'")).n,0));
  record('Anonymous and authenticated readers cannot see unpublished lessons or passages');
  for(const r of ['anon','authenticated'])await role(r,async()=>{
    await denied(()=>db.exec("update public.lab_theory_topics set published=true where topic_id='t_2'"));
    await denied(()=>db.exec("delete from public.lab_theory_chunks where topic_id='t_1'"));
    await denied(()=>db.query('select * from private.lab_tutor_usage'));
    await denied(()=>db.query("select public.lab_reserve_tutor_request('11111111-1111-4111-8111-111111111111')"));
    await denied(()=>db.query("select private.lab_user_exists('11111111-1111-4111-8111-111111111111')"));
  });record('Content writes and private budgets are unavailable to browser roles');
  await db.exec("update public.lab_theory_topics set published=true where topic_id='t_2'");
  await role('authenticated',async()=>{
    const {rows}=await db.query("select * from public.lab_search_theory('t_1','posições decimais',99)");assert.ok(rows.length>0&&rows.length<=8);assert.ok(rows.every(r=>r.topic_id==='t_1'));
    assert.equal((await db.query("select * from public.lab_search_theory('t_999','decimal',7)")).rows.length,0);
  });record('Portuguese search is bounded and restricted to the requested published topic');
  await role('service_role',async()=>{
    for(let i=0;i<20;i++)assert.equal((await one("select public.lab_reserve_tutor_request('11111111-1111-4111-8111-111111111111') as remaining")).remaining,19-i);
    let refused=false;try{await one("select public.lab_reserve_tutor_request('11111111-1111-4111-8111-111111111111')");}catch(e){assert.equal(e.code,'P0001');assert.equal(e.message,'TUTOR_RATE_LIMIT');refused=true;}assert.ok(refused);
    assert.equal((await one("select used from private.lab_tutor_usage where bucket='global:day'")).used,20);
    assert.equal((await one("select public.lab_reserve_tutor_request('22222222-2222-4222-8222-222222222222') as remaining")).remaining,19);
  });record('Hourly quota stops at twenty, rejected calls roll back, and users have separate quotas');
  await role('service_role',async()=>{
    await db.exec("update private.lab_tutor_usage set used=100 where bucket='user:22222222-2222-4222-8222-222222222222:day'");
    await assert.rejects(()=>db.query("select public.lab_reserve_tutor_request('22222222-2222-4222-8222-222222222222')"),/TUTOR_RATE_LIMIT/);
    await db.exec("update private.lab_tutor_usage set used=1 where bucket='user:22222222-2222-4222-8222-222222222222:day'");
    await db.exec("update private.lab_tutor_usage set used=2000 where bucket='global:day'");
    await assert.rejects(()=>db.query("select public.lab_reserve_tutor_request('22222222-2222-4222-8222-222222222222')"),/TUTOR_RATE_LIMIT/);
    await db.exec("update private.lab_tutor_usage set used=21 where bucket='global:day'");
  });record('Daily learner and global project ceilings are enforced');
  await role('service_role',async()=>{
    await assert.rejects(()=>db.query("select public.lab_reserve_tutor_request('99999999-9999-4999-8999-999999999999')"),/INVALID_USER/);
    await db.exec("insert into private.lab_tutor_usage values('old',now()-interval '9 days',1)");
    await db.query("select public.lab_reserve_tutor_request('22222222-2222-4222-8222-222222222222')");
    assert.equal((await one("select count(*)::int n from private.lab_tutor_usage where bucket='old'")).n,0);
  });record('Unknown users are rejected and expired usage counters are pruned');
  const {rows:funcs}=await db.query("select proname,prosecdef,proconfig from pg_proc where proname in ('lab_search_theory','lab_reserve_tutor_request')");
  assert.equal(funcs.length,2);assert.ok(funcs.every(f=>f.prosecdef===false));record('Exposed functions do not elevate caller privileges');
  if(!schemaOnly){
    const before=await one('select sum(used)::int n from private.lab_tutor_usage');await db.exec(seed);
    assert.equal((await one('select count(*)::int n from public.lab_theory_chunks')).n,knowledge.chunks.length);
    assert.equal((await one('select sum(used)::int n from private.lab_tutor_usage')).n,before.n);record('Reimport is idempotent and preserves usage counters');
    const {rows}=await db.query('select chunk_id,body,content_hash from public.lab_theory_chunks');assert.ok(rows.every(c=>hash(c.body)===c.content_hash));record('Every stored passage matches its authored content hash');
  }
  const engine=(await one('select version()')).version;
  const topicsJsonbFingerprint=(await one("select encode(sha256(convert_to(string_agg(topic_id||':'||encode(sha256(convert_to(body::text,'UTF8')),'hex'), E'\\n' order by topic_id),'UTF8')),'hex') as fingerprint from public.lab_theory_topics")).fingerprint;
  const report={status:'passed',schemaOnly,engine,execution:'Local PostgreSQL/WASM using PGlite 0.6.2; Supabase Auth role fixture; no hosted integration tested',migration:file,migrationSha256:hash(migration),seedSha256:seed?hash(seed):null,corpusHash:knowledge?.corpusHash||null,topicsJsonbFingerprint,passed:checks.length,checks};
  fs.writeFileSync(path.join(root,'review',schemaOnly?'theory_database_schema_validation.json':'theory_database_validation.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({status:report.status,checks:checks.length,schemaOnly}));
}finally{await db.close();}
