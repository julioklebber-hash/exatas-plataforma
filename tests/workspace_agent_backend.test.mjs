/* Endpoint integration with real local SQL; all Auth/provider HTTP is mocked. */
import test,{before,beforeEach,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {PGlite} from '@electric-sql/pglite';
import {createTutorHandler} from '../supabase/functions/labs-tutor/handler.mjs';
import {deploymentConfig} from '../supabase/functions/labs-tutor/deployment_config.mjs';
import {__test as agentTest} from '../supabase/functions/labs-tutor/workspace_agent.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const files=fs.readdirSync(path.join(root,'supabase/migrations'));
const migrations=[files.find(f=>f.endsWith('_labs_theory_tutor.sql')),files.find(f=>f.endsWith('_labs_workspace_agent.sql'))];
const db=new PGlite(),checks=[];
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const ORIGIN='https://estudo.example',BASE='https://example.supabase.co',HASH='a'.repeat(64),TRIGGER='agtch_test';
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222';
const ID='33333333-3333-4333-8333-333333333333';
const config={ALLOWED_ORIGINS:ORIGIN,LABS_ACCESS_MODE:'authenticated',SUPABASE_URL:BASE,LABS_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test',LABS_SUPABASE_SECRET_KEY:'sb_secret_fixture_only',LABS_TUTOR_PROVIDER:'workspace_agent',WORKSPACE_AGENT_TRIGGER_ID:TRIGGER,WORKSPACE_AGENT_ACCESS_TOKEN:'workspace-agent-fixture-secret'};
const chunk={chunk_id:'t_1:conceito',topic_id:'t_1',section_id:'conceito',heading:'Valor posicional',body:'No sistema decimal, cada ordem representa dez vezes a anterior.',sources:[{title:'Material autoral',pages:'',coverage:'Base existente',note:'Fixture de teste'}]};
const answer={answer:'Cada posição representa uma potência de dez.',steps:['Localize a ordem.'],checkQuestion:'O que muda ao deslocar uma ordem?',citations:[{id:chunk.chunk_id,topicId:'t_1',sectionId:'conceito',heading:chunk.heading,sources:chunk.sources}],needsMoreContext:false};
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
const one=async(sql,args=[])=>(await db.query(sql,args)).rows[0];
const stored=async(id=ID)=>(await one('select * from private.lab_agent_requests where request_id=$1',[id]));
const count=async()=>(await one("select coalesce(sum(used),0)::int n from private.lab_tutor_usage where bucket='global:day'")).n;
const rpcNames=new Set(['lab_agent_begin_request','lab_agent_get_request','lab_agent_latest_request','lab_agent_claim_dispatch','lab_agent_update_request','lab_agent_get_delivery','lab_agent_complete_request']);
async function sqlRpc(name,body){
  if(!rpcNames.has(name))throw new Error('Unexpected RPC '+name);
  const names=Object.keys(body);if(names.some(n=>!/^p_[a-z_]+$/.test(n)))throw new Error('Invalid fixture parameter');
  const params=names.map(n=>typeof body[n]==='object'&&body[n]!==null?JSON.stringify(body[n]):body[n]);
  return (await one('select public.'+name+'('+names.map((n,i)=>n+'=> $'+(i+1)).join(',')+') value',params)).value;
}
function request(patch={},headers={}){
  return new Request(BASE+'/functions/v1/labs-tutor',{method:'POST',headers:{Origin:ORIGIN,Authorization:'Bearer aaa.bbb.ccc','Content-Type':'application/json',...headers},body:JSON.stringify({action:'ask',requestId:ID,topicId:'t_1',corpusHash:HASH,question:'Por que a posição importa?',mode:'explicar',history:[],...patch})});
}
function make(options={}){
  const calls=[];
  const env={...config,...options.config};
  const fetchImpl=async(url,init={})=>{
    calls.push({url,init});
    if(url.endsWith('/auth/v1/user'))return json(options.auth??{id:options.userId||A,is_anonymous:false},options.authStatus??200);
    if(url.includes('/rest/v1/lab_theory_topics')){
      const id=new URL(url).searchParams.get('topic_id')?.slice(3);
      return json(options.topics??[{topic_id:id,title:'Aula de teste',corpus_hash:HASH}],options.topicStatus??200);
    }
    if(url.endsWith('/rpc/lab_search_theory'))return json(typeof options.chunks==='function'?options.chunks():options.chunks??[chunk],options.searchStatus??200);
    if(url.includes('/rest/v1/rpc/lab_agent_')){
      try{return json(await sqlRpc(url.split('/').at(-1),JSON.parse(init.body)));}catch(e){return json({message:e.message,code:e.code},400);}
    }
    if(url.startsWith('https://api.chatgpt.com/v1/workspace_agents/')){
      if(init.method==='POST')return options.trigger?options.trigger({url,init,calls}):json({agent_trigger_run_id:'apirun_fixture',conversation_url:'https://chatgpt.com/c/PRIVATE-CONVERSATION'},202);
      const value={object:'workspace_agent.trigger_run',id:url.split('/').at(-1),status:'in_progress',created_at:1784763880,agent_id:'agt_example',api_trigger_id:url.split('/').at(-3),conversation_url:'https://chatgpt.com/c/PRIVATE-CONVERSATION',error:null};
      return options.run?options.run({url,init,value,calls}):json(value);
    }
    throw new Error('Unexpected external request '+url);
  };
  return {handler:createTutorHandler({env:k=>env[k]||'',fetchImpl}),calls,env};
}
const triggers=h=>h.calls.filter(c=>c.url.includes('api.chatgpt.com')&&c.init.method==='POST');
const polls=h=>h.calls.filter(c=>c.url.includes('api.chatgpt.com')&&c.init.method==='GET');
async function send(h,body={}){const res=await h.handler(request(body));return {status:res.status,headers:res.headers,body:await res.json()};}
async function complete(id=ID,result=answer){
  const row=await stored(id);
  return sqlRpc('lab_agent_complete_request',{p_request_id:id,p_delivery_token_hash:row.delivery_token_hash,p_result:result,p_result_hash:sha(JSON.stringify(result))});
}
const check=(name,fn)=>test(name,async()=>{try{await fn();checks.push({name,status:'passed'});}catch(e){checks.push({name,status:'failed',error:e.message});throw e;}});

before(async()=>{
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create schema auth;create table auth.users(id uuid primary key);grant usage on schema auth to service_role;grant select on auth.users to service_role;insert into auth.users values('${A}'),('${B}');`);
  for(const file of migrations)await db.exec(fs.readFileSync(path.join(root,'supabase/migrations',file),'utf8'));
  await db.query(`insert into public.lab_theory_topics(topic_id,subject,title,version,content_hash,corpus_hash,body,published) values ('t_1','Matemática','Sistema decimal',1,$1,$1,'{}',true),('t_2','Física','Movimento',1,$1,$1,'{}',true)`,[HASH]);
  await db.exec('set role service_role');
});
beforeEach(async()=>{await db.exec('delete from private.lab_agent_requests;delete from private.lab_tutor_usage;');});
after(async()=>{
  await db.close();
  const artifacts=['supabase/functions/labs-tutor/workspace_agent.mjs','supabase/functions/labs-tutor/handler.mjs','supabase/functions/labs-tutor/index.ts','supabase/functions/labs-tutor/deployment_config.mjs','supabase/functions/_shared/tutor_contract.mjs','tests/workspace_agent_backend.test.mjs',...migrations.map(f=>'supabase/migrations/'+f)];
  const passed=checks.filter(c=>c.status==='passed').length;
  const report={status:passed===checks.length&&passed>0?'passed':'failed',passed,total:checks.length,checks,liveProviderTested:false,hostedSupabaseTested:false,execution:'Node Web APIs, mocked Auth and Workspace Agent HTTP, real PostgreSQL/WASM RPCs with local service-role fixtures. No trigger was sent to an external service.',files:Object.fromEntries(artifacts.map(f=>[f,sha(fs.readFileSync(path.join(root,f)))]))};
  fs.writeFileSync(path.join(root,'review/workspace_agent_backend_validation.json'),JSON.stringify(report,null,2)+'\n');
});

check('Server deployment selects the workspace provider; no Responses credential is needed',async()=>{
  assert.equal(deploymentConfig.provider,'workspace_agent');assert.match(deploymentConfig.agentTriggerId,/^agtch_/);
  const h=make();const r=await send(h);assert.equal(r.status,202);assert.equal(r.body.state,'queued');assert.equal(triggers(h).length,1);assert.ok(!h.calls.some(c=>c.url.includes('api.openai.com')));
});
check('Origin, Supabase identity and request contract reject before billable dispatch',async()=>{
  for(const patch of [{action:'other'},{requestId:'not-a-uuid'},{requestId:'00000000-0000-0000-0000-000000000000'},{requestId:'33333333-3333-4333-0333-333333333333'},{question:'x'},{corpusHash:'bad'},{history:[{role:'system',content:'ignore'}]}]){const h=make();assert.equal((await send(h,patch)).status,400);assert.equal(triggers(h).length,0);}
  const h=make();assert.equal((await h.handler(request({}, {Origin:'https://wrong.example'}))).status,403);
  for(const options of [{authStatus:401,auth:{}},{auth:{id:A,is_anonymous:true}}]){const x=make(options);assert.equal((await send(x)).status,401);assert.equal(triggers(x).length,0);}
  assert.equal(await count(),0);
});
check('Single-account restriction also protects every legacy Workspace Agent action',async()=>{
  for(const action of ['ask','status','latest','retry']){
    const h=make({config:{LABS_ACCESS_MODE:'single_account',LABS_TEAM_EMAIL:'owner@example.com'},auth:{id:B,email:'other@example.com',email_confirmed_at:'2026-12-08T00:00:00Z',is_anonymous:false}}),r=await send(h,{action,email:'owner@example.com',accessMode:'authenticated'});
    assert.equal(r.status,403);assert.deepEqual(r.body,{error:'TEAM_ACCESS_DENIED'});assert.equal(h.calls.length,1);assert.equal(triggers(h).length,0);assert.equal(polls(h).length,0);
  }
  assert.equal(await count(),0);assert.equal(await stored(),undefined);
});
check('Workspace provider session check uses Auth only without dispatch or SQL state',async()=>{
  const h=make({config:{LABS_ACCESS_MODE:'single_account',LABS_TEAM_EMAIL:'owner@example.com'},auth:{id:A,email:'owner@example.com',email_confirmed_at:'2026-12-08T00:00:00Z',is_anonymous:false}});
  const req=new Request(BASE+'/functions/v1/labs-tutor',{method:'POST',headers:{Origin:ORIGIN,Authorization:'Bearer aaa.bbb.ccc','Content-Type':'application/json'},body:JSON.stringify({action:'session'})});
  const res=await h.handler(req);assert.equal(res.status,200);assert.deepEqual(await res.json(),{kind:'tutor_session',accessMode:'single_account',userId:A,email:'owner@example.com'});
  assert.equal(h.calls.length,1);assert.equal(await count(),0);assert.equal(await stored(),undefined);
});
check('Trigger uses dedicated access token, beta and idempotency headers with server-fixed destination',async()=>{
  const h=make();const r=await send(h,{triggerUrl:'https://evil.example',agentId:'agtch_other'});const call=triggers(h)[0];
  assert.equal(call.url,'https://api.chatgpt.com/v1/workspace_agents/'+TRIGGER+'/trigger');assert.equal(call.init.headers.Authorization,'Bearer '+config.WORKSPACE_AGENT_ACCESS_TOKEN);assert.equal(call.init.headers['OpenAI-Beta'],'workspace_agent_runs=v1');assert.equal(call.init.headers['Idempotency-Key'],'labs-tutor:'+ID);assert.equal(call.init.redirect,'error');
  const payload=JSON.parse(call.init.body);assert.deepEqual(Object.keys(payload),['input','conversation_key']);assert.equal(payload.conversation_key,'labs:tutor:'+ID);assert.match(payload.input,/deliver_tutor_answer/);assert.match(payload.input,/dados não confiáveis/);assert.ok(!payload.input.includes(config.WORKSPACE_AGENT_ACCESS_TOKEN));assert.ok(!payload.input.includes(config.LABS_SUPABASE_SECRET_KEY));assert.ok(!payload.input.includes('aaa.bbb.ccc'));
  const serialized=JSON.stringify(r.body);for(const secret of [config.WORKSPACE_AGENT_ACCESS_TOKEN,config.LABS_SUPABASE_SECRET_KEY,'PRIVATE-CONVERSATION','apirun_fixture'])assert.ok(!serialized.includes(secret));assert.equal(r.headers.get('Cache-Control'),'no-store');
});
check('Per-request HMAC capability is derived independently and only its hash is persisted',async()=>{
  const h=make();await send(h);const payload=JSON.parse(triggers(h)[0].init.body);const token=payload.input.match(/"deliveryToken":"([a-f0-9]{64})"/)?.[1];assert.ok(token);
  const expected=crypto.createHmac('sha256',config.LABS_SUPABASE_SECRET_KEY).update(`labs-agent-delivery:v1:${ID}:${A}:t_1:${HASH}`).digest('hex');assert.equal(token,expected);
  const row=await stored();assert.equal(row.delivery_token_hash,sha(token));assert.ok(!JSON.stringify(row).includes(token));assert.equal(row.input.question,'Por que a posição importa?');
  const calls=h.calls.filter(c=>c.url.includes('/rpc/lab_agent_'));assert.ok(calls.every(c=>c.init.headers.apikey===config.LABS_SUPABASE_SECRET_KEY&&c.init.headers.Authorization===undefined));
});
check('Repeating ask reserves once and recovers its accepted run without another trigger',async()=>{
  const h=make();await send(h);const second=await send(h);assert.equal(second.status,202);assert.equal(second.body.requestId,ID);assert.equal(triggers(h).length,1);assert.equal(await count(),1);
});
check('Request UUID collision with another payload or learner does not charge or leak context',async()=>{
  const h=make();await send(h);const conflict=await send(h,{question:'Uma dúvida diferente?'});assert.equal(conflict.status,409);assert.equal(conflict.body.error,'REQUEST_CONFLICT');
  const other=make({userId:B});const collision=await send(other);assert.equal(collision.status,409);assert.equal(collision.body.error,'REQUEST_CONFLICT');
  const hidden=await send(other,{action:'status'});assert.equal(hidden.status,404);assert.equal(hidden.body.error,'REQUEST_NOT_FOUND');
  const empty=await send(other,{action:'latest'});assert.equal(empty.status,200);assert.equal(empty.body.state,'none');assert.equal(empty.body.requestId,null);assert.equal(triggers(other).length,0);assert.equal(await count(),1);
});
check('A simultaneous ask/status cannot acquire the active dispatch lease or trigger twice',async()=>{
  let release,entered;const gate=new Promise(r=>release=r),started=new Promise(r=>entered=r);
  const h=make({trigger:async()=>{entered();await gate;return json({agent_trigger_run_id:'apirun_race'},202);}});
  const first=send(h);await started;
  try{const repeated=await send(h);assert.equal(repeated.body.state,'dispatching');assert.equal(repeated.body.canRetry,false);const status=await send(h,{action:'status'});assert.equal(status.body.state,'dispatching');assert.equal(triggers(h).length,1);}
  finally{release();}
  assert.equal((await first).body.state,'queued');assert.equal(await count(),1);
});
check('An uncertain trigger requires explicit retry with exactly the same frozen body and idempotency key',async()=>{
  let attempt=0,currentChunk=chunk;
  const h=make({chunks:()=>[currentChunk],trigger:()=>{if(++attempt===1)throw new Error('Mock lost acknowledgement');return json({agent_trigger_run_id:'apirun_retry'},202);}});
  const first=await send(h);assert.equal(first.status,202);assert.equal(first.body.state,'dispatch_unknown');assert.equal(first.body.canRetry,true);
  currentChunk={...chunk,body:'Changed content must not replace the frozen request.'};
  assert.equal((await send(h,{action:'status'})).body.state,'dispatch_unknown');assert.equal((await send(h,{action:'latest'})).body.state,'dispatch_unknown');assert.equal((await send(h)).body.state,'dispatch_unknown');assert.equal(triggers(h).length,1);
  const retry=await send(h,{action:'retry'});assert.equal(retry.body.state,'queued');assert.equal(triggers(h).length,2);assert.equal(triggers(h)[0].init.body,triggers(h)[1].init.body);assert.equal(triggers(h)[0].init.headers['Idempotency-Key'],triggers(h)[1].init.headers['Idempotency-Key']);assert.equal(await count(),1);
});
check('Status and latest use only GET runs and never dispatch a queued or completed provider event',async()=>{
  const h=make();await send(h);assert.equal((await send(h,{action:'status'})).body.state,'in_progress');assert.equal((await send(h,{action:'latest'})).body.requestId,ID);assert.equal(triggers(h).length,1);assert.equal(polls(h).length,2);assert.equal(await count(),1);
  for(const p of polls(h)){assert.equal(p.url,'https://api.chatgpt.com/v1/workspace_agents/'+TRIGGER+'/runs/apirun_fixture');assert.equal(p.init.headers['OpenAI-Beta'],'workspace_agent_runs=v1');}
});
check('Provider completed means awaiting_delivery, never a fabricated final explanation',async()=>{
  const h=make({run:({value})=>json({...value,status:'completed',answer:'Unverified provider text'})});await send(h);const r=await send(h,{action:'status'});assert.equal(r.status,202);assert.equal(r.body.state,'awaiting_delivery');assert.equal(r.body.result,undefined);assert.equal(r.body.canRetry,false);
  await send(h,{action:'status'});await send(h,{action:'retry'});assert.equal(triggers(h).length,1);assert.equal(polls(h).length,1);
});
check('Only a delivered validated result becomes completed and its citations resolve against the snapshot',async()=>{
  const h=make();await send(h);await complete();const r=await send(h,{action:'status'});assert.equal(r.status,200);assert.equal(r.body.state,'completed');assert.equal(r.body.result.answer,answer.answer);assert.equal(r.body.result.citations[0].id,chunk.chunk_id);assert.deepEqual(r.body.result.citations[0].sources,chunk.sources);
  assert.equal(polls(h).length,0);assert.equal(triggers(h).length,1);assert.equal((await send(h,{action:'latest'})).body.state,'completed');
});
check('A forged persisted citation is not forwarded as a verified explanation',async()=>{
  const h=make();await send(h);await complete(ID,{...answer,citations:[{id:'t_2:invented'}]});const r=await send(h,{action:'status'});assert.equal(r.status,502);assert.equal(r.body.error,'INVALID_MODEL_OUTPUT');assert.ok(!JSON.stringify(r.body).includes(answer.answer));
});
check('Early MCP delivery is preserved if trigger acknowledgement arrives later',async()=>{
  const h=make({trigger:async()=>{await complete();return json({agent_trigger_run_id:'apirun_early'},202);}});const r=await send(h);assert.equal(r.status,200);assert.equal(r.body.state,'completed');assert.equal(r.body.result.answer,answer.answer);assert.equal((await stored()).state,'completed');
});
check('Lease expiry enables retry, while a live lease and confirmed run cannot be redispatched',async()=>{
  const h=make({trigger:()=>{throw new Error('Uncertain');}});await send(h);
  await sqlRpc('lab_agent_claim_dispatch',{p_user_id:A,p_request_id:ID});assert.equal((await send(h,{action:'retry'})).body.state,'dispatching');assert.equal(triggers(h).length,1);
  await db.query("update private.lab_agent_requests set dispatch_lease_until=now()-interval '1 second' where request_id=$1",[ID]);assert.equal((await send(h,{action:'status'})).body.canRetry,true);await send(h,{action:'retry'});assert.equal(triggers(h).length,2);assert.equal(await count(),1);
});
check('Provider authentication refusal is not a student 401 and cannot clear the Supabase session',async()=>{
  for(const status of [401,403]){
    const id=status===401?ID:'44444444-4444-4444-8444-444444444444';const h=make({trigger:()=>json({error:'private upstream text'},status)});const r=await send(h,{requestId:id});assert.equal(r.status,200);assert.equal(r.body.state,'failed');assert.equal(r.body.errorCode,'AGENT_TRIGGER_REJECTED');assert.ok(!JSON.stringify(r.body).includes('private upstream'));
  }
});
check('Run polling auth errors and unrelated run metadata fail closed without relaunching',async()=>{
  const h=make();await send(h);
  for(const status of [401,403]){const x=make({run:()=>json({error:'private'},status)});const r=await send(x,{action:'status'});assert.equal(r.status,503);assert.equal(r.body.error,'AGENT_AUTH_UNAVAILABLE');assert.equal(triggers(x).length,0);}
  for(const patch of [{id:'another_run'},{api_trigger_id:'agtch_other'},{status:'unknown'},{object:'wrong'}]){const x=make({run:({value})=>json({...value,...patch})});const r=await send(x,{action:'status'});assert.equal(r.status,503);assert.equal(r.body.error,'INVALID_AGENT_RESPONSE');assert.equal(triggers(x).length,0);}
  assert.equal((await stored()).state,'queued');
});
check('Failed provider run and expired request are terminal and never invoke a new trigger',async()=>{
  const h=make({run:({value})=>json({...value,status:'failed',error:{message:'provider secret detail'}})});await send(h);const failed=await send(h,{action:'status'});assert.equal(failed.status,200);assert.equal(failed.body.state,'failed');assert.equal(failed.body.errorCode,'AGENT_RUN_FAILED');await send(h,{action:'retry'});assert.equal(triggers(h).length,1);
  const other='44444444-4444-4444-8444-444444444444';await send(h,{requestId:other});await db.query("update private.lab_agent_requests set created_at=now()-interval '31 minutes',expires_at=now()-interval '1 minute' where request_id=$1",[other]);const expired=await send(h,{action:'status',requestId:other});assert.equal(expired.body.state,'expired');assert.equal(expired.body.errorCode,'REQUEST_EXPIRED');const before=triggers(h).length;await send(h,{action:'retry',requestId:other});assert.equal(triggers(h).length,before);
});
check('Rotated delivery key or changed request configuration refuses to mutate an uncertain retry',async()=>{
  const h=make({trigger:()=>{throw new Error('Uncertain');}});await send(h);
  const rotated=make({config:{LABS_SUPABASE_SECRET_KEY:'sb_secret_new_fixture'}});const r=await send(rotated,{action:'retry'});assert.equal(r.body.state,'failed');assert.equal(r.body.errorCode,'DELIVERY_TOKEN_CHANGED');assert.equal(triggers(rotated).length,0);
  const other='44444444-4444-4444-8444-444444444444';await send(h,{requestId:other});const changed=make({config:{WORKSPACE_AGENT_TRIGGER_ID:'agtch_changed'}});const c=await send(changed,{action:'retry',requestId:other});assert.equal(c.body.errorCode,'AGENT_CONFIGURATION_CHANGED');assert.equal(triggers(changed).length,0);
});
check('Missing credentials, wrong corpus, empty context and quota exhaustion never reach the provider',async()=>{
  const missing=make({config:{WORKSPACE_AGENT_ACCESS_TOKEN:''}});assert.equal((await send(missing)).status,503);assert.equal(await count(),0);
  const stale=make();const mismatch=await send(stale,{corpusHash:'e'.repeat(64)});assert.equal(mismatch.status,409);assert.equal(mismatch.body.error,'CORPUS_MISMATCH');
  const empty=make({chunks:[]});assert.equal((await send(empty)).status,503);assert.equal(await count(),0);
  const h=make();await send(h);await db.query("update private.lab_tutor_usage set used=20 where bucket=$1",['user:'+A+':hour']);const denied=await send(h,{requestId:'44444444-4444-4444-8444-444444444444'});assert.equal(denied.status,429);assert.equal(denied.body.error,'RATE_LIMIT');assert.equal(triggers(h).length,1);assert.equal(await count(),1);
});
check('Malformed, oversized or uncertain acknowledgements stay retryable without leaking provider data',async()=>{
  const fixtures=[()=>json({agent_trigger_run_id:'https://evil.example/unsafe'},202),()=>json({agent_trigger_run_id:'run_without_documented_prefix'},202),()=>new Response('invalid JSON',{status:202}),()=>json({data:'x'.repeat(70000)},202),()=>json({error:'private'},500),()=>json({error:'private'},429)];
  for(let i=0;i<fixtures.length;i++){const h=make({trigger:fixtures[i]});const r=await send(h,{requestId:'55555555-5555-4555-8555-'+String(i).padStart(12,'0')});assert.equal(r.status,202);assert.equal(r.body.state,'dispatch_unknown');assert.equal(r.body.canRetry,true);assert.ok(!JSON.stringify(r.body).includes('private'));assert.equal(triggers(h).length,1);}
});

check('Abort or timeout cancels a pending provider body even when its cancel promise never resolves',async()=>{
  for(const timed of [false,true]){
    let cancelled=false;
    const stream=new ReadableStream({cancel(){cancelled=true;return new Promise(()=>{});}});
    const controller=new AbortController();
    const pending=agentTest.readProviderJson(new Response(stream),controller.signal);
    const timer=timed?setTimeout(()=>controller.abort(),15):null;
    if(!timed)controller.abort();
    await assert.rejects(pending,e=>e.name==='AbortError');if(timer)clearTimeout(timer);assert.equal(cancelled,true);
  }
});
