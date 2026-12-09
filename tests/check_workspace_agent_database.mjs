/* Real PostgreSQL/WASM execution, with local Auth roles; no hosted DB calls. */
import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dir=path.join(root,'supabase/migrations');
const baseFile=fs.readdirSync(dir).find(f=>f.endsWith('_labs_theory_tutor.sql'));
const agentFile=fs.readdirSync(dir).find(f=>f.endsWith('_labs_workspace_agent.sql'));
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const db=new PGlite(),checks=[];
const one=async(sql,args=[])=>(await db.query(sql,args)).rows[0];
const call=async(name,args)=>(await one('select public.'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222';
const HASH='a'.repeat(64),TOKEN='b'.repeat(64),INPUT='c'.repeat(64),TRIGGER='agtch_test_only';
const requestId=n=>'33333333-3333-4333-8333-'+String(n).padStart(12,'0');
const input={topicId:'t_1',corpusHash:HASH,mode:'explicar',question:'Por que a posição importa?',history:[]};
const chunks=[{topic_id:'t_1',section_id:'conceito',chunk_id:'t_1:conceito',heading:'Posição',body:'Cada ordem decimal vale dez vezes a anterior.',sources:[]}];
const begin=(id,user=A,overrides={})=>call('lab_agent_begin_request',[user,id,'t_1',HASH,overrides.inputHash||INPUT,JSON.stringify(overrides.input||input),JSON.stringify(overrides.chunks||chunks),overrides.token||TOKEN,TRIGGER]);
const get=(id,user=A)=>call('lab_agent_get_request',[user,id]);
const claim=(id,user=A)=>call('lab_agent_claim_dispatch',[user,id]);
const update=(id,state,run=null,error=null,user=A)=>call('lab_agent_update_request',[user,id,state,run,error]);
const lookup=(id,token=TOKEN)=>call('lab_agent_get_delivery',[id,token]);
const answer={answer:'Cada posição representa uma potência de dez.',steps:[],checkQuestion:'Qual é a ordem seguinte?',citations:[{id:'t_1:conceito',topicId:'t_1',sectionId:'conceito',heading:'Posição',sources:[]}],needsMoreContext:false};
const finish=(id,result=answer,resultHash=hash(JSON.stringify(result)),token=TOKEN)=>call('lab_agent_complete_request',[id,token,JSON.stringify(result),resultHash]);
const expect=async(fn,message)=>{let actual;try{await fn();}catch(e){actual=e;}assert.ok(actual,'Expected rejection '+message);assert.equal(actual.message,message);};
const role=async(name,fn)=>{await db.exec('set role '+name);try{return await fn();}finally{await db.exec('reset role');}};
const test=async(name,fn)=>{await fn();checks.push({name,status:'passed'});console.log('OK',name);};
let error;
try{
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create schema auth;create table auth.users(id uuid primary key);grant usage on schema auth to service_role;grant select on auth.users to service_role;insert into auth.users values('${A}'),('${B}');`);
  await db.exec(fs.readFileSync(path.join(dir,baseFile),'utf8'));
  await db.exec(fs.readFileSync(path.join(dir,agentFile),'utf8'));
  await db.query(`insert into public.lab_theory_topics(topic_id,subject,title,version,content_hash,corpus_hash,body,published) values ('t_1','Matemática','Sistema decimal',1,$1,$1,'{}',true),('t_2','Física','Movimento',1,$1,$1,'{}',true)`,[HASH]);
  await test('Migration executes and all seven RPC signatures are server-only SECURITY INVOKER',async()=>{
    const {rows}=await db.query("select p.proname,p.prosecdef,pg_get_function_identity_arguments(p.oid) args,has_function_privilege('anon',p.oid,'execute') anon,has_function_privilege('authenticated',p.oid,'execute') authenticated,has_function_privilege('service_role',p.oid,'execute') server from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'lab_agent_%' order by p.proname");
    assert.equal(rows.length,7);assert.ok(rows.every(r=>!r.prosecdef&&!r.anon&&!r.authenticated&&r.server));
    const signatures={
      lab_agent_begin_request:'p_user_id uuid, p_request_id uuid, p_topic_id text, p_corpus_hash text, p_input_hash text, p_input jsonb, p_chunks jsonb, p_delivery_token_hash text, p_trigger_id text',
      lab_agent_get_request:'p_user_id uuid, p_request_id uuid',lab_agent_latest_request:'p_user_id uuid, p_topic_id text, p_corpus_hash text',
      lab_agent_claim_dispatch:'p_user_id uuid, p_request_id uuid',lab_agent_update_request:'p_user_id uuid, p_request_id uuid, p_state text, p_provider_run_id text, p_error_code text',
      lab_agent_get_delivery:'p_request_id uuid, p_delivery_token_hash text',lab_agent_complete_request:'p_request_id uuid, p_delivery_token_hash text, p_result jsonb, p_result_hash text'};
    rows.forEach(r=>assert.equal(r.args,signatures[r.proname]));
    const table=await one("select relrowsecurity,relforcerowsecurity from pg_class where oid='private.lab_agent_requests'::regclass");assert.ok(table.relrowsecurity&&table.relforcerowsecurity);
    assert.equal((await one("select count(*)::int n from pg_policies where schemaname='private' and tablename='lab_agent_requests'")).n,0);
  });
  await test('Browser roles cannot read request rows or call any request/delivery RPC',async()=>{
    for(const name of ['anon','authenticated'])await role(name,async()=>{
      await assert.rejects(()=>db.query('select * from private.lab_agent_requests'),e=>e.code==='42501');
      for(const fn of [()=>begin(requestId(1)),()=>get(requestId(1)),()=>call('lab_agent_latest_request',[A,'t_1',HASH]),()=>claim(requestId(1)),()=>update(requestId(1),'queued','run_1'),()=>lookup(requestId(1)),()=>finish(requestId(1))])await assert.rejects(fn,e=>e.code==='42501');
    });
  });
  await role('service_role',async()=>{
    await test('Creation freezes input and context and reserves exactly one quota for repeated UUID',async()=>{
      const first=await begin(requestId(1));assert.equal(first.created,true);assert.equal(first.request.state,'created');assert.deepEqual(first.request.input,input);assert.deepEqual(first.request.chunks,chunks);
      assert.equal(Date.parse(first.request.expires_at)-Date.parse(first.request.created_at),30*60000);assert.equal(Date.parse(first.request.purge_after)-Date.parse(first.request.created_at),24*3600000);
      const repeated=await begin(requestId(1),A,{chunks:[{...chunks[0],body:'A newly retrieved context must not replace the snapshot.'}]});assert.equal(repeated.created,false);assert.deepEqual(repeated.request.chunks,chunks);
      assert.equal((await one("select used from private.lab_tutor_usage where bucket='global:day'")).used,1);
      await expect(()=>lookup(requestId(1)),'DELIVERY_NOT_AUTHORIZED');
    });
    await test('Owner isolation and payload collisions reject without exposing or changing another request',async()=>{
      for(const fn of [()=>get(requestId(1),B),()=>claim(requestId(1),B),()=>update(requestId(1),'queued','run_x',null,B)])await expect(fn,'REQUEST_NOT_FOUND');
      assert.equal(await call('lab_agent_latest_request',[B,'t_1',HASH]),null);
      await expect(()=>begin(requestId(1),B),'REQUEST_CONFLICT');
      await expect(()=>begin(requestId(1),A,{inputHash:'d'.repeat(64)}),'REQUEST_CONFLICT');
      await expect(()=>begin(requestId(1),A,{input:{...input,question:'Uma pergunta diferente?'}}),'REQUEST_CONFLICT');
      assert.deepEqual((await get(requestId(1))).input,input);assert.equal((await one("select used from private.lab_tutor_usage where bucket='global:day'")).used,1);
    });
    await test('A dispatch claim leases thirty seconds and only an expired lease can be reclaimed',async()=>{
      const first=await claim(requestId(1));assert.equal(first.claimed,true);assert.equal(first.request.state,'dispatching');assert.ok(Date.parse(first.request.dispatch_lease_until)>Date.now()+28000);
      const other=await claim(requestId(1));assert.equal(other.claimed,false);
      await db.query("update private.lab_agent_requests set dispatch_lease_until=now()-interval '1 second' where request_id=$1",[requestId(1)]);
      assert.equal((await claim(requestId(1))).claimed,true);
      await update(requestId(1),'dispatch_unknown',null,'AGENT_DISPATCH_UNCERTAIN');assert.equal((await claim(requestId(1))).claimed,true);
      assert.equal((await one("select used from private.lab_tutor_usage where bucket='global:day'")).used,1);
    });
    await test('Confirmed states do not regress and provider completion only awaits a separate delivery',async()=>{
      await update(requestId(1),'queued','apirun_1');assert.equal((await claim(requestId(1))).claimed,false);
      assert.equal((await update(requestId(1),'dispatch_unknown',null,'AGENT_DISPATCH_UNCERTAIN')).state,'queued');
      await update(requestId(1),'in_progress','apirun_1');assert.equal((await update(requestId(1),'queued','apirun_1')).state,'in_progress');
      await update(requestId(1),'suspended','apirun_1');await update(requestId(1),'in_progress','apirun_1');
      const done=await update(requestId(1),'completed','apirun_1');assert.equal(done.state,'awaiting_delivery');assert.equal(done.result,null);
      assert.equal((await update(requestId(1),'in_progress','apirun_1')).state,'awaiting_delivery');
      await expect(()=>update(requestId(1),'queued','apirun_different'),'REQUEST_CONFLICT');
    });
    await test('Delivery requires the matching token and persists a result exactly once',async()=>{
      await expect(()=>lookup(requestId(999)),'DELIVERY_NOT_AUTHORIZED');await expect(()=>lookup(requestId(1),'0'.repeat(64)),'DELIVERY_NOT_AUTHORIZED');
      assert.equal((await lookup(requestId(1))).request_id,requestId(1));
      const first=await finish(requestId(1));assert.equal(first.state,'completed');assert.equal(first.already_saved,false);assert.deepEqual(first.result,answer);
      const second=await finish(requestId(1));assert.equal(second.already_saved,true);
      await expect(()=>finish(requestId(1),{...answer,answer:'A different result'}),'DELIVERY_CONFLICT');
      await expect(()=>finish(requestId(1),{...answer,answer:'Same hash with different content'},first.result_hash),'DELIVERY_CONFLICT');
      await expect(()=>finish(requestId(1),answer,first.result_hash,'0'.repeat(64)),'DELIVERY_NOT_AUTHORIZED');
      assert.equal((await update(requestId(1),'failed',null,'AGENT_RUN_FAILED')).state,'completed');assert.deepEqual((await get(requestId(1))).result,answer);
    });
    await test('Delivery may arrive before trigger acknowledgement; a later queue update preserves it',async()=>{
      await begin(requestId(2));await claim(requestId(2));assert.equal((await finish(requestId(2))).state,'completed');
      assert.equal((await update(requestId(2),'queued','apirun_2')).state,'completed');
    });
    await test('Overlapping scheduled calls create once, claim once and report duplicate delivery atomically',async()=>{
      const starts=await Promise.all([begin(requestId(3)),begin(requestId(3))]);assert.equal(starts.filter(r=>r.created).length,1);
      const claims=await Promise.all([claim(requestId(3)),claim(requestId(3))]);assert.equal(claims.filter(r=>r.claimed).length,1);
      const ends=await Promise.all([finish(requestId(3)),finish(requestId(3))]);assert.equal(ends.filter(r=>!r.already_saved).length,1);assert.equal(ends.filter(r=>r.already_saved).length,1);
      assert.equal((await one("select used from private.lab_tutor_usage where bucket='global:day'")).used,3);
    });
    await test('Failed requests are terminal and reject even an otherwise matching delivery token',async()=>{
      await begin(requestId(4));await claim(requestId(4));await update(requestId(4),'failed',null,'AGENT_TRIGGER_REJECTED');
      await expect(()=>lookup(requestId(4)),'DELIVERY_NOT_AUTHORIZED');await expect(()=>finish(requestId(4)),'DELIVERY_NOT_AUTHORIZED');
      assert.equal((await update(requestId(4),'queued','apirun_4')).state,'failed');assert.equal((await claim(requestId(4))).claimed,false);
    });
    await test('Execution expires at thirty minutes and delivery rechecks the deadline',async()=>{
      await begin(requestId(5));await claim(requestId(5));await lookup(requestId(5));
      await db.query("update private.lab_agent_requests set created_at=now()-interval '31 minutes',expires_at=now()-interval '1 minute' where request_id=$1",[requestId(5)]);
      await expect(()=>finish(requestId(5)),'DELIVERY_NOT_AUTHORIZED');await expect(()=>lookup(requestId(5)),'DELIVERY_NOT_AUTHORIZED');
      const expired=await get(requestId(5));assert.equal(expired.state,'expired');assert.equal(expired.error_code,'REQUEST_EXPIRED');assert.equal((await claim(requestId(5))).claimed,false);
    });
    await test('A transaction opened before the deadline cannot deliver after wall-clock expiry',async()=>{
      await begin(requestId(8));await claim(requestId(8));
      await db.query("update private.lab_agent_requests set created_at=clock_timestamp()-interval '1 second',expires_at=clock_timestamp()+interval '300 milliseconds' where request_id=$1",[requestId(8)]);
      await db.exec('begin');
      try{
        assert.equal((await one('select now()<expires_at as before from private.lab_agent_requests where request_id=$1',[requestId(8)])).before,true);
        await new Promise(resolve=>setTimeout(resolve,350));
        assert.equal((await one('select now()<expires_at and clock_timestamp()>expires_at as crossed from private.lab_agent_requests where request_id=$1',[requestId(8)])).crossed,true);
        await expect(()=>finish(requestId(8)),'DELIVERY_NOT_AUTHORIZED');
      }finally{await db.exec('rollback');}
      assert.equal((await get(requestId(8))).state,'expired');
    });
    await test('Latest is scoped by learner, topic and corpus; cleanup removes records older than retention',async()=>{
      await begin(requestId(6),B);
      const latest=await call('lab_agent_latest_request',[B,'t_1',HASH]);assert.equal(latest.request_id,requestId(6));
      assert.equal(await call('lab_agent_latest_request',[B,'t_2',HASH]),null);assert.equal(await call('lab_agent_latest_request',[B,'t_1','e'.repeat(64)]),null);
      await db.query("update private.lab_agent_requests set created_at=now()-interval '25 hours',expires_at=now()-interval '24 hours',purge_after=now()-interval '1 minute' where request_id=$1",[requestId(6)]);
      assert.equal(await call('lab_agent_latest_request',[B,'t_1',HASH]),null);assert.equal((await one('select count(*)::int n from private.lab_agent_requests where request_id=$1',[requestId(6)])).n,0);
    });
    await test('Quota failure rolls back request creation and repeats do not reserve again',async()=>{
      const count=(await one("select used from private.lab_tutor_usage where bucket='global:day'")).used;
      await db.query("update private.lab_tutor_usage set used=20 where bucket=$1",['user:'+A+':hour']);
      await expect(()=>begin(requestId(7)),'TUTOR_RATE_LIMIT');assert.equal((await one('select count(*)::int n from private.lab_agent_requests where request_id=$1',[requestId(7)])).n,0);
      assert.equal((await one("select used from private.lab_tutor_usage where bucket='global:day'")).used,count);
      assert.equal((await begin(requestId(1))).created,false);assert.equal((await one("select used from private.lab_tutor_usage where bucket='global:day'")).used,count);
    });
  });
}catch(e){error=e;console.error(e);}
finally{
  const engine=(await one('select version()')).version;await db.close();
  const files=['supabase/migrations/'+baseFile,'supabase/migrations/'+agentFile,'tests/check_workspace_agent_database.mjs'];
  const report={status:error?'failed':'passed',passed:checks.length,total:checks.length,execution:'PostgreSQL/WASM PGlite 0.6.2 with local Supabase role fixtures. No hosted database or Auth calls.',concurrencyLimit:'Promise scheduling overlaps callers, but PGlite executes on one connection. This is not a claim of multi-connection PostgreSQL concurrency testing.',engine,checks,files:Object.fromEntries(files.map(f=>[f,hash(fs.readFileSync(path.join(root,f)))])),...(error?{error:String(error.message)}:{})};
  fs.writeFileSync(path.join(root,'review/workspace_agent_database_validation.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,passed:checks.length}));if(error)process.exitCode=1;
}
