/* Deterministic DOM and mocked Auth/agent endpoints; never a live browser or provider call. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {makeContext,Evt}=require('./dom_harness');
const ROOT=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(ROOT,'Exatas_Labs_Questoes_Integradas.html'),'utf8');
const files=['src/tutor_client.js','src/tutor_ui.js','src/theory.css','tests/check_workspace_agent_ui.js'];
for(const name of files.slice(0,3))assert.ok(html.includes(fs.readFileSync(path.join(ROOT,name),'utf8').trim()),'Rebuild the HTML before testing '+name);
const checks=[],settle=async()=>{for(let i=0;i<90;i++)await Promise.resolve();};
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status});
const deferred=()=>{let resolve;const promise=new Promise(r=>{resolve=r;});return {promise,resolve};};
function service(){
  const api={calls:[],jobs:new Map(),users:new Map(),tokens:new Map(),quota:0,triggerCalls:0,triggerEvents:new Set(),state:'queued',sequence:[],retryState:'queued',before:null,after:null,now:()=>Date.now()};
  const answer=topicId=>({answer:'Explicação conferida <img src=x onerror=alert(1)> sobre valor posicional.',steps:['Localize a ordem.','Compare o valor com a ordem vizinha.'],checkQuestion:'Qual posição mudou?',citations:[{id:topicId+':introducao',heading:'Título remoto não confiável',sectionId:'fora-do-catalogo',url:'https://chatgpt.com/c/privado'}],needsMoreContext:false});
  api.envelope=(job,overrides={})=>{
    const data={kind:'agent_run',requestId:job.requestId,topicId:job.topicId,corpusHash:job.corpusHash,state:job.state,...api.extras,...overrides};
    if(['completed','failed','expired'].includes(data.state)){
      if(data.state==='completed')data.result=job.result||answer(job.topicId);
      else data.errorCode=data.state==='expired'?'REQUEST_EXPIRED':'AGENT_RUN_FAILED';
      return reply(data);
    }
    return reply({...data,canRetry:job.canRetry===true,expiresAt:new Date(job.createdAt+1800000).toISOString(),pollAfterMs:1000},202);
  };
  api.none=body=>reply({kind:'agent_run',requestId:null,topicId:body.topicId,corpusHash:body.corpusHash,state:'none'});
  api.fetch=async(url,init)=>{
    const body=JSON.parse(init.body||'{}'),call={url,body,headers:init.headers,time:api.now()};
    api.calls.push(call);assert.ok(url.startsWith('https://testproject.supabase.co/'),'No network outside mocked service');
    if(url.includes('/auth/v1/otp'))return reply({});
    if(url.includes('/auth/v1/verify')){
      const email=body.email;
      if(!api.users.has(email))api.users.set(email,'11111111-1111-4111-8111-'+String(api.users.size+1).padStart(12,'0'));
      const token='mock.jwt.'+api.tokens.size+'.'+email;api.tokens.set(token,api.users.get(email));
      return reply({access_token:token,expires_in:3600,user:{id:api.users.get(email),email}});
    }
    if(url.includes('/auth/v1/logout'))return new Response(null,{status:204});
    assert.ok(url.endsWith('/functions/v1/labs-tutor'));
    const userId=api.tokens.get((init.headers.Authorization||'').replace('Bearer ','')),ctx={body,userId,call,init};
    assert.ok(userId,'Authenticated service request');
    if(api.before){const overridden=await api.before(ctx);if(overridden!==undefined)return overridden;}
    let job;
    if(body.action==='ask'){
      assert.match(body.requestId,/^[0-9a-f-]{36}$/);
      job=api.jobs.get(body.requestId);
      if(!job){
        job={requestId:body.requestId,topicId:body.topicId,corpusHash:body.corpusHash,userId,state:api.state,sequence:[...api.sequence],createdAt:api.now(),canRetry:['created','dispatch_unknown'].includes(api.state),input:JSON.parse(JSON.stringify(body))};
        api.jobs.set(body.requestId,job);api.quota++;api.triggerCalls++;api.triggerEvents.add(body.requestId);
      }
    }else if(body.action==='latest'){
      job=[...api.jobs.values()].filter(j=>j.userId===userId&&j.topicId===body.topicId&&j.corpusHash===body.corpusHash).at(-1);
    }else{
      assert.ok(['status','retry'].includes(body.action),'No unexpected agent action');
      job=api.jobs.get(body.requestId);
      if(!job||job.userId!==userId)return reply({error:'REQUEST_NOT_FOUND'},404);
      assert.ok(!Object.hasOwn(body,'question')&&!Object.hasOwn(body,'history'),'A resume does not send the prompt again');
      if(body.action==='retry'){
        assert.equal(job.canRetry,true,'Only retry eligible requests');
        api.triggerCalls++;api.triggerEvents.add(body.requestId);job.state=api.retryState;job.canRetry=false;
      }else if(job.sequence.length)job.state=job.sequence.shift();
    }
    ctx.job=job;
    if(api.after){const overridden=await api.after(ctx);if(overridden!==undefined)return overridden;}
    return job?api.envelope(job):api.none(body);
  };
  api.actions=name=>api.calls.filter(c=>c.body.action===name);
  return api;
}
function boot(mock,{storage,online=true}={}){
  const h=makeContext(html,storage);h.clock=Date.parse('2026-12-07T15:00:00Z');h.timers=new Map();h.downloads=[];let timerId=0;
  h.ctx.Date=class extends Date{constructor(...args){super(...(args.length?args:[h.clock]));}static now(){return h.clock;}};
  h.ctx.AbortController=AbortController;h.ctx.crypto=crypto.webcrypto;
  h.ctx.fetch=mock.fetch;mock.now=()=>h.clock;
  h.ctx.setTimeout=(fn,ms=0)=>{const id=++timerId;h.timers.set(id,{fn,due:h.clock+Number(ms),ms:Number(ms)});return id;};
  h.ctx.clearTimeout=id=>h.timers.delete(id);
  h.ctx.FileReader=class{readAsText(f){this.onload({target:{result:f.content}});}};
  h.ctx.URL=class extends URL{static createObjectURL(blob){h.downloads.push(blob);return 'blob:agent-ui-test';}static revokeObjectURL(){}};
  vm.createContext(h.ctx);
  for(const match of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)){
    const code=match[1].replace(/window\.EXATAS_TUTOR_CONFIG=\{[^;]+\};/,'window.EXATAS_TUTOR_CONFIG='+JSON.stringify({enabled:online,provider:'workspace_agent',supabaseUrl:'https://testproject.supabase.co',publishableKey:'sb_publishable_test',functionName:'labs-tutor'})+';');
    vm.runInContext(code,h.ctx,{timeout:30000});
  }
  h.$=id=>h.document.getElementById(id);
  h.fire=(node,type='click',options={})=>{assert.ok(node,'Expected shipped control');node.dispatchEvent(new Evt(type,{bubbles:true,...options}));};
  h.advance=async ms=>{
    const target=h.clock+ms;let count=0;
    for(;;){
      const next=[...h.timers].filter(([,t])=>t.due<=target).sort((a,b)=>a[1].due-b[1].due)[0];
      if(!next)break;
      assert.ok(++count<1000,'Bounded test timer queue');h.clock=next[1].due;h.timers.delete(next[0]);next[1].fn();await settle();
    }
    h.clock=target;await settle();
  };
  h.export=async()=>{h.$('btnExportJSON').click();return JSON.parse(await h.downloads.at(-1).text());};
  h.close=()=>{h.document.dispatchEvent(new Evt('pagehide',{persisted:true}));h.timers.clear();};
  return h;
}
async function login(h,email='aluno@example.com'){
  h.$('tuEmail').value=email;h.fire(h.$('tuEmailForm'),'submit');await settle();
  h.$('tuCode').value='123456';h.fire(h.$('tuCodeForm'),'submit');await settle();
  assert.equal(h.ctx.ExatasTutorClient.status().signedIn,true);
}
async function ask(h,question='Por que cada posição decimal muda o valor?'){
  h.$('tuQuestion').value=question;h.fire(h.$('tuForm'),'submit');await settle();
}
async function check(name,fn){
  try{const detail=await fn();checks.push({name,status:'passed',...detail});console.log('OK',name);}
  catch(e){checks.push({name,status:'failed',error:e.message,stack:e.stack.split('\n').slice(0,8)});console.error('FAIL',name,e.stack);}
}
(async()=>{
  await check('Disabled agent keeps offline material available and describes server/workspace retention accurately',async()=>{
    const mock=service(),h=boot(mock,{online:false});h.ctx.__openTutor('t_1');
    assert.equal(h.$('tuAsk').disabled,true);assert.match(h.$('tuConnection').textContent,/aguardando ativação/);
    assert.match(h.$('tutorRoot').textContent,/mais de 24 horas.*usos seguintes/);assert.match(h.$('tutorRoot').textContent,/ambiente de IA da equipe/);
    assert.ok(!h.$('tutorRoot').textContent.includes('fica apenas nesta sessão'));
    h.$('tuQuestion').value='sistema decimal';h.$('tuSearch').click();assert.match(h.$('tuMaterial').textContent,/sem IA/);
    assert.equal(mock.calls.length,0);h.close();
  });
  await check('Login recovers latest without creating a request or consuming a mocked quota',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);
    assert.equal(mock.actions('latest').length,1);assert.equal(mock.actions('ask').length,0);assert.equal(mock.quota,0);
    assert.equal(h.$('tuAsk').disabled,false);assert.equal(h.$('tuRun').hidden,true);
    assert.deepEqual(Object.keys(mock.actions('latest')[0].body).sort(),['action','corpusHash','topicId']);h.close();
  });
  await check('202, processing and awaiting delivery stay distinct from a validated final explanation',async()=>{
    const mock=service();mock.sequence=['in_progress','awaiting_delivery','completed'];
    mock.extras={conversation_url:'https://chatgpt.com/c/segredo',providerRunId:'external-secret-run',deliveryToken:'secret-delivery'};
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);
    assert.match(h.$('tuRunTitle').textContent,/fila/);assert.equal(h.$('tuConversation').textContent,'');assert.equal(h.$('tuAsk').disabled,true);
    await h.advance(1000);assert.match(h.$('tuRunTitle').textContent,/Preparando/);assert.equal(h.$('tuConversation').textContent,'');
    await h.advance(1500);assert.match(h.$('tuRunTitle').textContent,/Aguardando/);assert.equal(h.$('tuConversation').textContent,'');
    await h.advance(2250);assert.match(h.$('tuConversation').textContent,/Explicação conferida/);assert.equal(h.$('tuAsk').disabled,false);
    assert.equal(h.$('tuConversation').querySelectorAll('img').length,0);assert.ok(!h.$('tutorRoot').textContent.includes('external-secret-run'));
    assert.ok(!h.$('tutorRoot').textContent.includes('https://chatgpt.com'));assert.ok(!h.$('tutorRoot').textContent.includes('Título remoto não confiável'));
    const citation=h.$('tuConversation').querySelector('[data-tutor-citation]');assert.equal(citation.dataset.tutorCitation,'introducao');citation.click();assert.equal(h.document.activeElement.id,'th-section-introducao');
    assert.equal(mock.actions('ask').length,1);assert.equal(mock.actions('status').length,3);assert.equal(mock.actions('retry').length,0);assert.equal(mock.quota,1);assert.equal(mock.triggerCalls,1);
    const backup=JSON.stringify(await h.export()),requestId=mock.actions('ask')[0].body.requestId;
    for(const forbidden of [requestId,'mock.jwt.','aluno@example.com','secret-delivery','Explicação conferida','Por que cada posição'])assert.ok(!backup.includes(forbidden),'No temporary tutor data in backup: '+forbidden);
    assert.ok(![...h.map.values()].join('').includes(requestId));h.close();
    return {acceptedRequests:1,statusReads:3,quotaReservations:1,externalTriggerCalls:1};
  });
  await check('Polling uses bounded backoff and never invents a result while awaiting delivery',async()=>{
    const mock=service();mock.state='awaiting_delivery';mock.extras={result:{answer:'Do not show this premature result'}};
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);await h.advance(130000);
    const reads=mock.actions('status');assert.ok(reads.length>1&&reads.length<=12);
    const gaps=reads.map((c,i)=>c.time-(i?reads[i-1].time:mock.actions('ask')[0].time));
    assert.ok(gaps[1]>gaps[0]);assert.ok(gaps.every(ms=>ms>=1000&&ms<=15000));
    assert.equal(h.$('tuConversation').textContent,'');assert.equal(h.$('tuResume').hidden,false);assert.equal(h.$('tuAsk').disabled,true);assert.equal(mock.triggerCalls,1);assert.equal(mock.quota,1);
    h.close();return {statusReads:reads.length,backoffMilliseconds:gaps,maximumTrackingWindowMilliseconds:120000};
  });
  await check('Stopping polling and resuming uses status with the same UUID, never another ask',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);
    const id=mock.actions('ask')[0].body.requestId;h.$('tuCancel').click();await settle();
    assert.match(h.$('tuStatus').textContent,/pedido pode continuar/);assert.equal(h.$('tuResume').hidden,false);
    await h.advance(60000);assert.equal(mock.actions('status').length,0);
    mock.jobs.get(id).state='completed';h.$('tuResume').click();await settle();
    assert.equal(mock.actions('status').length,1);assert.equal(mock.actions('status')[0].body.requestId,id);
    assert.equal(mock.actions('ask').length,1);assert.equal(mock.actions('retry').length,0);assert.equal(mock.triggerCalls,1);assert.equal(mock.quota,1);
    assert.match(h.$('tuConversation').textContent,/Explicação conferida/);h.close();
  });
  await check('An uncertain dispatch retries only after the eligible retry button is explicitly clicked',async()=>{
    const mock=service();mock.state='dispatch_unknown';mock.retryState='completed';
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);
    const id=mock.actions('ask')[0].body.requestId;assert.equal(h.$('tuRetry').hidden,false);assert.equal(h.$('tuResume').hidden,false);
    await h.advance(10000);assert.equal(mock.actions('retry').length,0);assert.equal(mock.actions('status').length,0);
    h.$('tuRetry').click();await settle();
    assert.equal(mock.actions('retry').length,1);assert.equal(mock.actions('retry')[0].body.requestId,id);
    assert.equal(mock.quota,1);assert.equal(mock.triggerEvents.size,1);assert.equal(mock.actions('ask').length,1);
    assert.match(h.$('tuConversation').textContent,/Explicação conferida/);h.close();
    return {explicitRetryCalls:1,logicalTriggerEvents:1,quotaReservations:1};
  });
  await check('Suspended and nonretryable unknown states never expose retry or create a new trigger',async()=>{
    for(const state of ['suspended','dispatch_unknown']){
      const mock=service();mock.state=state;mock.after=ctx=>{if(ctx.job)ctx.job.canRetry=false;};
      const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);
      assert.equal(h.$('tuRetry').hidden,true);assert.equal(h.$('tuResume').hidden,false);assert.equal(h.$('tuConversation').textContent,'');
      await h.advance(10000);assert.equal(mock.actions('status').length,0);h.$('tuResume').click();await settle();
      assert.equal(mock.actions('status').length,1);assert.equal(mock.actions('retry').length,0);assert.equal(mock.triggerCalls,1);h.close();
    }
  });
  await check('Reload and reopening recover latest for the authenticated owner without resending the prompt',async()=>{
    const mock=service(),first=boot(mock);first.ctx.__openTutor('t_1');await login(first);await ask(first,'Pedido persistido no servidor, fora do backup.');
    const id=mock.actions('ask')[0].body.requestId,storage=new Map(first.map);first.close();
    const second=boot(mock,{storage});second.ctx.__openTutor('t_1');assert.equal(second.ctx.ExatasTutorClient.status().signedIn,false);await login(second);
    assert.equal(mock.actions('latest').length,2);assert.equal(mock.actions('ask').length,1);assert.match(second.$('tuRunTitle').textContent,/fila/);
    mock.jobs.get(id).state='completed';await second.advance(1000);assert.match(second.$('tuConversation').textContent,/Explicação conferida/);
    assert.ok(!second.$('tuConversation').textContent.includes('Pedido persistido no servidor'));
    second.ctx.__openTutor('t_1');await settle();assert.equal(mock.actions('latest').length,3);
    assert.equal(second.$('tuConversation').querySelectorAll('.tu-message').length,1,'Recovered answer is deduplicated by request UUID');
    assert.equal(mock.triggerCalls,1);assert.equal(mock.quota,1);second.close();
  });
  await check('BFCache pagehide/pageshow clears drafts and remounts an existing request through latest',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);
    h.$('tuQuestion').value='Rascunho privado ainda não enviado';
    h.document.dispatchEvent(new Evt('pagehide',{persisted:true}));assert.equal(h.$('tuQuestion').value,'');
    h.document.dispatchEvent(new Evt('pageshow',{persisted:true}));await settle();
    assert.equal(mock.actions('latest').length,2);assert.equal(mock.actions('ask').length,1);assert.equal(h.$('tuQuestion').value,'');
    h.$('tutorRoot').querySelector('[data-tutor-mode="pista"]').click();assert.equal(h.$('tutorRoot').querySelector('[data-tutor-mode="pista"]').getAttribute('aria-pressed'),'true');
    assert.equal(h.$('tuConversation').textContent,'');assert.equal(h.$('tuAsk').disabled,true);h.close();
  });
  await check('Logout and a late result cannot expose the previous account request to the next account',async()=>{
    const mock=service(),late=deferred();mock.after=ctx=>ctx.body.action==='ask'?late.promise:undefined;
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h,'primeiro@example.com');await ask(h,'Dúvida privada da primeira conta.');
    const id=mock.actions('ask')[0].body.requestId;h.$('tuQuestion').value='Rascunho secreto';h.$('tuSignOut').click();await settle();await login(h,'segundo@example.com');
    mock.jobs.get(id).state='completed';late.resolve(await mock.envelope(mock.jobs.get(id)));await settle();
    assert.equal(h.ctx.ExatasTutorClient.status().email,'segundo@example.com');assert.equal(h.$('tuConversation').textContent,'');assert.equal(h.$('tuQuestion').value,'');assert.equal(h.$('tuRun').hidden,true);
    assert.ok(!h.$('tutorRoot').textContent.includes('Dúvida privada'));assert.equal(mock.actions('ask').length,1);
    h.$('tuSignOut').click();await settle();await login(h,'primeiro@example.com');assert.match(h.$('tuConversation').textContent,/Explicação conferida/);h.close();
  });
  await check('A late 401 from an old status request does not revoke the new account session',async()=>{
    const mock=service(),late=deferred();mock.after=ctx=>ctx.body.action==='status'?late.promise:undefined;
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h,'primeiro@example.com');await ask(h);await h.advance(1000);
    h.$('tuSignOut').click();await settle();await login(h,'segundo@example.com');late.resolve(reply({error:'AUTH_REQUIRED'},401));await settle();
    assert.equal(h.ctx.ExatasTutorClient.status().email,'segundo@example.com');assert.equal(h.ctx.ExatasTutorClient.status().signedIn,true);assert.equal(h.$('tuConversation').textContent,'');h.close();
  });
  await check('Topic navigation ignores stale results and reopening follows the existing request',async()=>{
    const mock=service(),late=deferred();mock.after=ctx=>ctx.body.action==='ask'?late.promise:undefined;
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);
    const id=mock.actions('ask')[0].body.requestId;h.ctx.__openTheory('t_2');await settle();
    mock.jobs.get(id).state='completed';late.resolve(await mock.envelope(mock.jobs.get(id)));await settle();
    assert.equal(h.$('theoryRoot').dataset.topicId,'t_2');assert.equal(h.$('tuConversation').textContent,'');
    h.ctx.__openTutor('t_1');await settle();assert.match(h.$('tuConversation').textContent,/Explicação conferida/);
    assert.equal(mock.actions('ask').length,1);assert.equal(mock.triggerCalls,1);assert.equal(mock.quota,1);h.close();
  });
  await check('Validation rejects mismatched envelopes, malformed completed results and private workspace links',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);
    const cases=[
      ['request mismatch',(d)=>({...d,requestId:'22222222-2222-4222-8222-222222222222'})],
      ['topic mismatch',(d)=>({...d,topicId:'t_2'})],
      ['corpus mismatch',(d)=>({...d,corpusHash:'different'})],
      ['unknown state',(d)=>({...d,state:'external_completed'})],
      ['completed without result',(d)=>({...d,result:undefined})],
      ['noncanonical citation',(d)=>({...d,result:{...d.result,citations:[{id:'t_2:introducao'}]}})],
      ['private conversation URL',(d)=>({...d,result:{...d.result,answer:'Veja https://chatgpt.com/c/conversa-privada'}})],
      ['malformed citation',(d)=>({...d,result:{...d.result,citations:[null]}})]
    ];
    for(const [label,change]of cases){
      mock.after=async ctx=>{
        if(ctx.body.action!=='ask')return;
        ctx.job.state='completed';const data=await (await mock.envelope(ctx.job)).json();return reply(change(data));
      };
      await assert.rejects(()=>h.ctx.ExatasTutorClient.ask({topicId:'t_1',question:'Explique a posição decimal.'}),e=>['invalid_response','citation'].includes(e.code),label);
    }
    assert.equal(h.$('tuConversation').textContent,'');h.close();return {invalidCases:cases.map(c=>c[0])};
  });
  await check('Final output is shown only after a valid completed envelope, with HTML escaped and canonical source labels',async()=>{
    const mock=service();let invalid=true;
    mock.after=ctx=>ctx.body.action==='ask'&&invalid?reply({kind:'agent_run',requestId:ctx.job.requestId,topicId:ctx.job.topicId,corpusHash:ctx.job.corpusHash,state:'completed'}):undefined;
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);
    assert.equal(h.$('tuConversation').textContent,'');assert.match(h.$('tuStatus').textContent,/conferida/);
    const job=[...mock.jobs.values()][0];invalid=false;job.state='completed';h.$('tuResume').click();await settle();
    assert.match(h.$('tuConversation').textContent,/Explicação conferida/);assert.equal(h.$('tuConversation').querySelectorAll('img').length,0);
    assert.ok(!h.$('tuConversation').textContent.includes('Título remoto'));assert.equal(mock.actions('ask').length,1);h.close();
  });
  await check('Corpus mismatches stay distinguishable from request conflicts and retry needs explicit eligibility',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);
    for(const [code,expected]of [['CORPUS_MISMATCH','version'],['REQUEST_CONFLICT','conflict']]){
      mock.before=ctx=>ctx.body.action==='ask'?reply({error:code},409):undefined;
      await assert.rejects(()=>h.ctx.ExatasTutorClient.ask({topicId:'t_1',question:'Explique a posição decimal.'}),e=>e.code===expected);
    }
    const before=mock.calls.length;
    await assert.rejects(()=>h.ctx.ExatasTutorClient.retry({topicId:'t_1',requestId:'11111111-1111-4111-8111-111111111111'}),e=>e.code==='retry');
    assert.equal(mock.calls.length,before);h.close();
  });
  await check('Terminal failure and expiry expose no answer and permit only a deliberate new question',async()=>{
    for(const state of ['failed','expired']){
      const mock=service();mock.state=state;
      const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);await h.advance(20000);
      assert.equal(h.$('tuConversation').textContent,'');assert.equal(h.$('tuAsk').disabled,false);assert.equal(h.$('tuRetry').hidden,true);
      assert.equal(mock.actions('ask').length,1);assert.equal(mock.triggerCalls,1);h.close();
    }
  });
  await check('Definitive refusal before creation clears the local handle instead of locking the student out',async()=>{
    for(const [errorCode,httpStatus]of [['RATE_LIMIT',429],['TUTOR_NOT_CONFIGURED',503],['CONTENT_UNAVAILABLE',503],['CORPUS_MISMATCH',409]]){
      const mock=service();mock.before=ctx=>ctx.body.action==='ask'?reply({error:errorCode},httpStatus):undefined;
      const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);
      assert.equal(h.$('tuAsk').disabled,false,errorCode);assert.equal(h.$('tuRun').hidden,true,errorCode);
      assert.equal(mock.jobs.size,0);assert.equal(mock.quota,0);assert.equal(mock.triggerCalls,0);assert.equal(mock.actions('ask').length,1);
      await h.advance(10000);assert.equal(mock.actions('status').length,0);h.close();
    }
  });
  await check('Uncertain send plus a not-found status can be explicitly dismissed without cancellation or automatic redispatch',async()=>{
    const mock=service();mock.before=ctx=>{if(ctx.body.action==='ask')throw new Error('Mock network interruption before receipt');};
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);
    const id=mock.actions('ask')[0].body.requestId;assert.equal(h.$('tuAsk').disabled,true);assert.equal(h.$('tuResume').hidden,false);
    h.$('tuResume').click();await settle();assert.equal(mock.actions('status')[0].body.requestId,id);assert.equal(h.$('tuDismiss').hidden,false);
    assert.match(h.$('tuRunDetail').textContent,/não cancela/);h.$('tuDismiss').click();await settle();
    assert.equal(h.$('tuAsk').disabled,false);assert.equal(h.$('tuRun').hidden,true);assert.match(h.$('tuStatus').textContent,/Nenhuma nova pergunta foi enviada/);
    assert.equal(mock.actions('ask').length,1);assert.equal(mock.actions('retry').length,0);assert.equal(mock.triggerCalls,0);assert.equal(mock.quota,0);h.close();
  });
  await check('An uncertain local wait has a deadline and latest none remains recoverable instead of permanently blocked',async()=>{
    const mock=service();mock.before=ctx=>{if(ctx.body.action==='ask')throw new Error('Uncertain mock dispatch');};
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);
    h.ctx.__openTutor('t_1');await settle();assert.equal(h.$('tuDismiss').hidden,false,'A confirmed latest-none permits explicit local dismissal');
    h.$('tuDismiss').click();mock.before=ctx=>{if(ctx.body.action==='ask')throw new Error('Second uncertain dispatch');if(ctx.body.action==='status')return reply({error:'AGENT_STORAGE_UNAVAILABLE'},503);};await ask(h);
    assert.equal(h.$('tuDismiss').hidden,true);h.clock+=1800001;h.$('tuResume').click();await settle();
    assert.equal(h.$('tuDismiss').hidden,false);h.$('tuDismiss').click();assert.equal(h.$('tuAsk').disabled,false);
    assert.equal(mock.actions('ask').length,2);assert.equal(mock.actions('retry').length,0);h.close();
  });
  await check('A failed latest check never creates a request, and the student can retry recovery safely',async()=>{
    const mock=service();let fail=true;
    mock.before=ctx=>ctx.body.action==='latest'&&fail?reply({error:'AGENT_STORAGE_UNAVAILABLE'},503):undefined;
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);
    assert.equal(h.$('tuAsk').disabled,true);assert.equal(h.$('tuResume').hidden,false);assert.match(h.$('tuResume').textContent,/Consultar/);
    fail=false;h.$('tuResume').click();await settle();assert.equal(h.$('tuAsk').disabled,false);assert.equal(mock.actions('latest').length,2);assert.equal(mock.quota,0);assert.equal(mock.triggerCalls,0);h.close();
  });
  const report={
    status:checks.every(c=>c.status==='passed')?'passed':'failed',date:'2026-12-07',
    scope:'Actual shipped frontend handlers in deterministic Node DOM with controlled Auth, async agent envelopes and server quota/trigger counters. No real browser, server, live Auth, workspace agent or paid provider call.',
    htmlSha256:crypto.createHash('sha256').update(html).digest('hex'),
    files:Object.fromEntries(files.map(name=>[name,crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,name))).digest('hex')])),
    passed:checks.filter(c=>c.status==='passed').length,total:checks.length,checks
  };
  fs.writeFileSync(path.join(ROOT,'review/workspace_agent_ui_validation.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({status:report.status,passed:report.passed,total:report.total,htmlSha256:report.htmlSha256}));
  if(report.status!=='passed')process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
