/* Current tutor sources in the delivered shell; deterministic DOM, mocked Auth and Edge only. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {makeContext,Evt}=require('./dom_harness');
const ROOT=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(ROOT,'Exatas_Labs_Questoes_Integradas.html'),'utf8');
const files=['src/tutor_client.js','src/tutor_ui.js','src/compile_theory.py','tests/check_gemini_ui.js'];
const clientSource=fs.readFileSync(path.join(ROOT,files[0]),'utf8'),uiSource=fs.readFileSync(path.join(ROOT,files[1]),'utf8');
const clientMarker='/* Browser credentials and temporary request handles never enter study backups. */';
const checks=[],settle=async()=>{for(let i=0;i<90;i++)await Promise.resolve();};
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status});
const deferred=()=>{let resolve;const promise=new Promise(r=>{resolve=r;});return {promise,resolve};};
const publicConfig={enabled:true,provider:'gemini',supabaseUrl:'https://testproject.supabase.co',publishableKey:'sb_publishable_test',functionName:'labs-tutor'};
const answer=topicId=>({answer:'Explicação conferida <img src=x onerror=alert(1)> sobre valor posicional.',steps:['Localize a ordem.','Compare o valor com a ordem vizinha.'],checkQuestion:'Qual posição mudou?',citations:[{id:topicId+':introducao',heading:'Título remoto não confiável',sectionId:'fora-do-catalogo',url:'https://invalid.example/externo'}],needsMoreContext:false});
function service(){
  const api={calls:[],users:new Map(),tokens:new Map(),respond:null};
  api.fetch=async(url,init)=>{
    const body=JSON.parse(init.body||'{}'),call={url,body,headers:init.headers,init};api.calls.push(call);
    assert.ok(url.startsWith(publicConfig.supabaseUrl+'/'),'Only the authenticated application backend is contacted');
    if(url.includes('/auth/v1/otp'))return reply({});
    if(url.includes('/auth/v1/verify')){
      const email=body.email;
      if(!api.users.has(email))api.users.set(email,'11111111-1111-4111-8111-'+String(api.users.size+1).padStart(12,'0'));
      const token='mock.jwt.'+api.tokens.size+'.'+email;api.tokens.set(token,api.users.get(email));
      return reply({access_token:token,expires_in:3600,user:{id:api.users.get(email),email}});
    }
    if(url.includes('/auth/v1/logout'))return new Response(null,{status:204});
    assert.ok(url.endsWith('/functions/v1/labs-tutor'));
    const userId=api.tokens.get((init.headers.Authorization||'').replace('Bearer ',''));
    assert.ok(userId,'Every tutor request has an authenticated owner');
    return api.respond?api.respond({body,userId,init,call}):reply(answer(body.topicId));
  };
  api.requests=()=>api.calls.filter(c=>c.url.endsWith('/functions/v1/labs-tutor'));
  return api;
}
function boot(mock,{config={},storage}={}){
  const h=makeContext(html,storage);h.clock=Date.parse('2026-12-08T12:00:00Z');h.timers=new Map();h.downloads=[];let timerId=0,replaced=0;
  h.ctx.Date=class extends Date{constructor(...args){super(...(args.length?args:[h.clock]));}static now(){return h.clock;}};
  h.ctx.AbortController=AbortController;h.ctx.crypto=crypto.webcrypto;h.ctx.fetch=mock.fetch;
  h.ctx.setTimeout=(fn,ms=0)=>{const id=++timerId;h.timers.set(id,{fn,due:h.clock+Number(ms)});return id;};
  h.ctx.clearTimeout=id=>h.timers.delete(id);
  h.ctx.FileReader=class{readAsText(f){this.onload({target:{result:f.content}});}};
  h.ctx.URL=class extends URL{static createObjectURL(blob){h.downloads.push(blob);return 'blob:gemini-ui-test';}static revokeObjectURL(){}};
  vm.createContext(h.ctx);
  for(const match of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)){
    let code=match[1];const start=code.indexOf(clientMarker);
    // The builder appends tutor_client and tutor_ui as the final two modules in this script.
    // Load their current sources in memory without modifying any generated HTML or corpus file.
    if(start>=0){code=code.slice(0,start)+clientSource+'\n'+uiSource;replaced++;}
    code=code.replace(/window\.EXATAS_TUTOR_CONFIG=\{[^;]+\};/,'window.EXATAS_TUTOR_CONFIG='+JSON.stringify({...publicConfig,...config})+';');
    vm.runInContext(code,h.ctx,{timeout:30000});
  }
  assert.equal(replaced,1,'Exactly one current tutor module pair is loaded');
  h.$=id=>h.document.getElementById(id);
  h.fire=(node,type='click',options={})=>{assert.ok(node,'Expected tutor control');node.dispatchEvent(new Evt(type,{bubbles:true,...options}));};
  h.advance=async ms=>{
    const target=h.clock+ms;let count=0;
    for(;;){
      const next=[...h.timers].filter(([,t])=>t.due<=target).sort((a,b)=>a[1].due-b[1].due)[0];
      if(!next)break;
      assert.ok(++count<1000,'Bounded timer queue');h.clock=next[1].due;h.timers.delete(next[0]);next[1].fn();await settle();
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
  await check('Provider allowlist admits Gemini, preserves absent Responses and rejects unknown values without network',async()=>{
    for(const value of ['gemini','responses','workspace_agent',undefined,'typo','',null,42,{}]){
      let calls=0;const config={...publicConfig};value===undefined?delete config.provider:config.provider=value;
      const ctx={window:null,EXATAS_TUTOR_CONFIG:config,location:{href:'https://test.invalid/platform'},fetch:async()=>{calls++;throw Error('Unexpected network');}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(clientSource,ctx);
      const accepted=value===undefined||['gemini','responses','workspace_agent'].includes(value),status=ctx.ExatasTutorClient.status();
      assert.equal(status.provider,value===undefined?'responses':value);assert.equal(status.configured,accepted);assert.equal(status.available,accepted);
      if(!accepted)await assert.rejects(()=>ctx.ExatasTutorClient.sendCode('aluno@example.com'),e=>e.code==='not_configured');
      assert.equal(calls,0);
    }
    for(const config of [{enabled:false},{provider:'unknown'}]){
      const mock=service(),h=boot(mock,{config});h.ctx.__openTutor('t_1');
      assert.equal(h.$('tuAsk').disabled,true);assert.equal(h.$('tuEmailForm').hidden,true);assert.match(h.$('tuConnection').textContent,/aguardando ativação/);
      h.$('tuQuestion').value='sistema decimal';h.$('tuSearch').click();assert.match(h.$('tuMaterial').textContent,/sem IA/);assert.equal(mock.calls.length,0);h.close();
    }
  });
  await check('Gemini uses the existing authenticated synchronous contract and pedagogical controls',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');
    await assert.rejects(()=>h.ctx.ExatasTutorClient.ask({topicId:'t_1',question:'Explique a posição decimal.'}),e=>e.code==='auth');assert.equal(mock.calls.length,0);
    await login(h);assert.equal(mock.requests().length,0,'Login never starts an agent or polls');
    assert.equal(h.ctx.ExatasTutorClient.status().provider,'gemini');assert.equal(h.$('tuRun').hidden,true);
    for(const mode of ['explicar','pista','passo_a_passo']){
      h.$('tutorRoot').querySelector('[data-tutor-mode="'+mode+'"]').click();await ask(h);
      const sent=mock.requests().at(-1);
      assert.deepEqual(Object.keys(sent.body).sort(),['corpusHash','history','mode','question','topicId']);
      assert.equal(sent.body.topicId,'t_1');assert.equal(sent.body.mode,mode);assert.equal(sent.body.corpusHash,h.ctx.EXATAS_THEORY_MANIFEST.corpusHash);
      assert.equal(sent.init.credentials,'omit');assert.equal(sent.init.cache,'no-store');assert.equal(sent.headers.apikey,'sb_publishable_test');assert.match(sent.headers.Authorization,/^Bearer mock\.jwt\./);
    }
    assert.equal(mock.requests().at(-1).body.history.length,4);assert.equal(mock.requests().length,3);
    await h.advance(120000);assert.equal(mock.requests().length,3,'No async agent actions or automatic retries');
    assert.match(h.$('tuConversation').textContent,/Explicação conferida/);assert.match(h.$('tuConversation').textContent,/Confira se a ideia ficou clara/);assert.equal(h.$('tuAsk').disabled,false);
    assert.ok(!/generativelanguage|generateContent|gemini-|API key/i.test(h.$('tutorRoot').textContent));
    await assert.rejects(()=>h.ctx.ExatasTutorClient.latest({topicId:'t_1'}),e=>e.code==='unavailable');h.close();
  });
  await check('Answers escape HTML and use only local canonical citations, with no tutor data in study backup',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);
    assert.equal(h.$('tuConversation').querySelectorAll('img').length,0);assert.ok(!h.$('tuConversation').textContent.includes('Título remoto não confiável'));assert.ok(!h.$('tuConversation').textContent.includes('invalid.example'));
    const citation=h.$('tuConversation').querySelector('[data-tutor-citation]');assert.equal(citation.dataset.tutorCitation,'introducao');citation.click();assert.equal(h.document.activeElement.id,'th-section-introducao');
    const backup=JSON.stringify(await h.export()),stored=[...h.map.values()].join('');
    for(const text of ['mock.jwt.','aluno@example.com','Explicação conferida','Por que cada posição']){assert.ok(!backup.includes(text));assert.ok(!stored.includes(text));}
    h.close();
  });
  await check('Malformed answers and citations outside the active topic cannot enter the conversation',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);
    const invalid=[
      ['empty answer',{answer:' '}],['oversized answer',{answer:'x'.repeat(7001)}],['wrong steps',{steps:'inventadas'}],
      ['unknown citation',{citations:[{id:'t_2:introducao'}]}],['missing citation',{citations:[]}],['malformed citation',{citations:[null]}],
      ['invalid context flag',{needsMoreContext:'false'}],['agent envelope',{kind:'agent_run',state:'completed',result:answer('t_1'),answer:undefined}]
    ];
    for(const [label,changes]of invalid){
      mock.respond=()=>reply({...answer('t_1'),...changes});
      await assert.rejects(()=>h.ctx.ExatasTutorClient.ask({topicId:'t_1',question:'Explique a posição decimal.'}),e=>['invalid_response','citation'].includes(e.code),label);
    }
    await ask(h);assert.equal(h.$('tuConversation').textContent,'');assert.equal(h.$('tuAsk').disabled,false);h.close();return {rejectedCases:invalid.map(c=>c[0])};
  });
  await check('Local quota, provider quota, activation, provider failure and invalid output stay explicit and private',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);
    const cases=[
      ['RATE_LIMIT',429,'limit',/limite temporário de solicitações/],
      ['MODEL_RATE_LIMIT',429,'provider_limit',/limite temporário de respostas/],
      ['TUTOR_NOT_CONFIGURED',503,'not_configured',/ativado pela equipe/],
      ['MODEL_UNAVAILABLE',503,'service',/indisponível/],
      ['INVALID_MODEL_OUTPUT',502,'invalid_response',/não pôde ser conferida/],
      ['TIMEOUT',504,'timeout',/demorou mais/]
    ];
    for(const [serverCode,httpStatus,clientCode,message]of cases){
      mock.respond=()=>reply({error:serverCode,detail:'private-provider-detail',apiKey:'never-show-this',model:'internal-model'},httpStatus);
      await assert.rejects(()=>h.ctx.ExatasTutorClient.ask({topicId:'t_1',question:'Explique a posição decimal.'}),e=>e.code===clientCode&&message.test(e.message));
      const before=mock.requests().length;await ask(h);assert.equal(mock.requests().length,before+1);
      assert.match(h.$('tuStatus').textContent,message);assert.equal(h.$('tuConversation').textContent,'');assert.equal(h.$('tuAsk').disabled,false);assert.equal(h.$('tuRun').hidden,true);
      assert.ok(!/private-provider-detail|never-show-this|internal-model/.test(h.$('tutorRoot').textContent));
    }
    h.close();return {serverErrors:cases.map(c=>c[0])};
  });
  await check('Corpus mismatch blocks a stale answer and a controlled context request remains usable',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);
    mock.respond=()=>reply({error:'CORPUS_MISMATCH'},409);await ask(h);
    assert.match(h.$('tuStatus').textContent,/versão atualizada/);assert.equal(h.$('tuConversation').textContent,'');assert.equal(h.$('tuAsk').disabled,false);
    mock.respond=()=>reply({answer:'Reformule a dúvida com os conceitos deste assunto.',steps:[],checkQuestion:'Qual etapa você quer compreender?',citations:[],needsMoreContext:true});await ask(h);
    assert.match(h.$('tuConversation').textContent,/precisa de mais contexto/);assert.equal(h.$('tuConversation').querySelectorAll('[data-tutor-citation]').length,0);h.close();
  });
  await check('Logout discards drafts and a late answer cannot reach the next account',async()=>{
    const mock=service(),late=deferred();mock.respond=()=>late.promise;
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h,'primeiro@example.com');await ask(h,'Dúvida privada da primeira conta.');h.$('tuQuestion').value='Rascunho privado';
    h.$('tuSignOut').click();await settle();await login(h,'segundo@example.com');late.resolve(reply(answer('t_1')));await settle();
    assert.equal(h.ctx.ExatasTutorClient.status().email,'segundo@example.com');assert.equal(h.$('tuQuestion').value,'');assert.equal(h.$('tuConversation').textContent,'');assert.ok(!h.$('tutorRoot').textContent.includes('Dúvida privada'));
    mock.respond=null;await ask(h,'Dúvida da segunda conta.');assert.equal(mock.requests().at(-1).body.history.length,0);assert.match(h.$('tuConversation').textContent,/Dúvida da segunda conta/);
    h.$('tuSignOut').click();await settle();await login(h,'primeiro@example.com');assert.equal(h.$('tuConversation').textContent,'');h.close();
  });
  await check('A stale 401 cannot revoke the new account and current 401 clears the current session',async()=>{
    const mock=service(),late=deferred();mock.respond=()=>late.promise;
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h,'primeiro@example.com');await ask(h);
    h.$('tuSignOut').click();await settle();await login(h,'segundo@example.com');late.resolve(reply({error:'AUTH_REQUIRED'},401));await settle();
    assert.equal(h.ctx.ExatasTutorClient.status().email,'segundo@example.com');assert.equal(h.ctx.ExatasTutorClient.status().signedIn,true);
    mock.respond=()=>reply({error:'AUTH_REQUIRED'},401);await ask(h);assert.equal(h.ctx.ExatasTutorClient.status().signedIn,false);assert.equal(h.$('tuAsk').disabled,true);assert.equal(h.$('tuConversation').textContent,'');h.close();
  });
  await check('Session expiration and navigation suppress stale synchronous answers',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);h.clock+=3601000;h.ctx.__openTutor('t_1');
    assert.equal(h.$('tuConversation').textContent,'');assert.equal(h.$('tuAsk').disabled,true);await login(h,'segundo@example.com');
    const late=deferred();mock.respond=()=>late.promise;await ask(h);h.ctx.__openTheory('t_2');late.resolve(reply(answer('t_1')));await settle();
    assert.equal(h.$('theoryRoot').dataset.topicId,'t_2');assert.equal(h.$('tuConversation').textContent,'');h.ctx.__openTutor('t_1');await settle();assert.equal(h.$('tuConversation').textContent,'');h.close();
  });
  await check('Cancel, transport timeout and network failures release the form without polling or retrying',async()=>{
    const mock=service(),late=deferred();mock.respond=()=>late.promise;
    const h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);h.$('tuCancel').click();await settle();
    assert.match(h.$('tuStatus').textContent,/espera foi interrompida/);assert.equal(h.$('tuAsk').disabled,false);late.resolve(reply(answer('t_1')));await settle();assert.equal(h.$('tuConversation').textContent,'');
    mock.respond=({init})=>new Promise((resolve,reject)=>init.signal.addEventListener('abort',()=>reject(Object.assign(new Error('aborted'),{name:'AbortError'})),{once:true}));
    await ask(h);await h.advance(45001);assert.match(h.$('tuStatus').textContent,/demorou mais/);assert.equal(h.$('tuAsk').disabled,false);assert.equal(h.$('tuConversation').textContent,'');
    mock.respond=()=>{throw new Error('private network diagnostics');};await ask(h);assert.match(h.$('tuStatus').textContent,/Confira a conexão/);assert.ok(!h.$('tuStatus').textContent.includes('private network diagnostics'));
    const calls=mock.requests().length;await h.advance(120000);assert.equal(mock.requests().length,calls);assert.equal(h.$('tuRun').hidden,true);h.close();
  });
  await check('BFCache restoration clears the conversation and does not recover synchronous requests',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);await ask(h);h.$('tuQuestion').value='Rascunho privado';const calls=mock.requests().length;
    h.document.dispatchEvent(new Evt('pagehide',{persisted:true}));assert.equal(h.$('tuQuestion').value,'');assert.equal(h.$('tuConversation').textContent,'');
    h.document.dispatchEvent(new Evt('pageshow',{persisted:true}));await settle();assert.equal(mock.requests().length,calls);assert.equal(h.$('tuAsk').disabled,false);assert.equal(h.$('tuRun').hidden,true);
    await ask(h);assert.equal(mock.requests().at(-1).body.history.length,0);h.close();
  });
  await check('"Não entendi" sends the question as structured context, shows it, and the learner can withdraw it',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);
    assert.equal(h.$('tuAbout').hidden,true);
    const qc={questionId:'lab_t_1_visual_0',stem:'Em 8.052, qual é o valor do algarismo 5?',options:['5','50','500','5.000'],chosen:'C) 500',chosenFeedback:'Confira a casa.',answer:'50',answerLabel:'B',attempts:1,correct:false};
    assert.equal(h.ctx.ExatasTutorUI.prefill('t_1',{question:'Não entendi esta questão. Onde meu raciocínio errou?',mode:'pista',questionContext:qc,label:qc.stem}),true);
    assert.equal(h.$('tuAbout').hidden,false);assert.ok(h.$('tuAbout').textContent.includes('8.052'));
    assert.equal(h.$('tutorRoot').querySelector('[data-tutor-mode="pista"]').getAttribute('aria-pressed'),'true');
    assert.ok(!h.$('tuQuestion').value.includes('50'),'The key is not written into the learner text');
    h.fire(h.$('tuForm'),'submit');await settle();
    assert.deepEqual(mock.requests().at(-1).body.questionContext,qc);assert.equal(mock.requests().at(-1).body.mode,'pista');
    await ask(h,'Ainda não entendi a casa das dezenas.');assert.deepEqual(mock.requests().at(-1).body.questionContext,qc,'Follow-ups keep the question');
    h.$('tuAboutClear').click();assert.equal(h.$('tuAbout').hidden,true);
    await ask(h,'Outra dúvida geral sobre o sistema decimal.');assert.equal(mock.requests().at(-1).body.questionContext,undefined);
    const outside={answer:'Fora desta aula.',steps:[],checkQuestion:'O que ficou em aberto?',citations:[],needsMoreContext:true};
    mock.respond=()=>reply({...outside,relatedTopic:{topicId:'t_13',reason:'Notação científica.',title:'<b>título remoto</b>'}});await ask(h,'Como escrevo números em notação científica?');
    const related=h.$('tuConversation').querySelectorAll('[data-tutor-related]');
    assert.equal(related.length,1);assert.equal(related[0].dataset.tutorRelated,'t_13');assert.ok(related[0].textContent.includes(h.ctx.ExatasTheory.get('t_13').topicTitle));assert.ok(!h.$('tuConversation').textContent.includes('título remoto'));
    for(const forged of [{topicId:'t_999'},{topicId:'t_1'},{topicId:42},'t_13']){mock.respond=()=>reply({...outside,relatedTopic:forged});await ask(h,'Outra pergunta fora da aula atual.');}
    assert.equal(h.$('tuConversation').querySelectorAll('[data-tutor-related]').length,1,'Unknown, self or malformed suggestions are not shown');
    mock.respond=()=>reply({error:'ANSWER_LEAK'},502);
    await assert.rejects(()=>h.ctx.ExatasTutorClient.ask({topicId:'t_1',question:'Explique a posição decimal.',questionContext:qc}),e=>e.code==='answer_leak'&&/passo a passo/.test(e.message));
    mock.respond=()=>reply({error:'INVALID_QUESTION_CONTEXT'},400);
    await assert.rejects(()=>h.ctx.ExatasTutorClient.ask({topicId:'t_1',question:'Explique a posição decimal.',questionContext:qc}),e=>e.code==='question_context'&&/Sobre a questão/.test(e.message));
    h.close();
  });
  await check('Personal-book citations show only a label, for the current topic, in the exact server shape',async()=>{
    const mock=service(),h=boot(mock);h.ctx.__openTutor('t_1');await login(h);
    const book={id:'livro:fundamentos_v1:66:3',topicId:'t_1',sectionId:'livro',heading:'Fundamentos <i>1</i> (p. 66, exercício)',sources:[{title:'Fundamentos 1',pages:'p. 66',coverage:'livro pessoal'}]};
    const local=answer('t_1').citations[0];
    mock.respond=()=>reply({...answer('t_1'),citations:[local,book]});await ask(h);
    const label=h.$('tuConversation').querySelector('.tu-book');
    assert.ok(label,'book label rendered');assert.match(label.textContent,/^Livro pessoal — Fundamentos <i>1<\/i> \(p\. 66, exercício\)$/);
    assert.equal(label.querySelectorAll('i').length,0);assert.equal(label.tagName,'SPAN');
    assert.equal(h.$('tuConversation').querySelectorAll('[data-tutor-citation]').length,1,'local passage keeps its link');
    const forged=[['other topic',{...book,topicId:'t_2'}],['wrong section',{...book,sectionId:'introducao'}],['bad id',{...book,id:'livro:../x:1:1'}],['no prefix',{...book,id:'fundamentos_v1:66:3'}],['empty heading',{...book,heading:' '}],['huge heading',{...book,heading:'x'.repeat(301)}]];
    for(const [label,c] of forged){mock.respond=()=>reply({...answer('t_1'),citations:[c]});await assert.rejects(()=>h.ctx.ExatasTutorClient.ask({topicId:'t_1',question:'Explique a posição decimal.'}),e=>e.code==='citation',label);}
    const backup=JSON.stringify(await h.export());assert.ok(!backup.includes('fundamentos_v1'));
    h.close();return {rejectedCases:forged.map(c=>c[0])};
  });
  const report={
    status:checks.every(c=>c.status==='passed')?'passed':'failed',date:'2026-12-08',
    scope:'Current tutor frontend sources in the delivered shell, using deterministic Node DOM with mocked Auth and synchronous Edge responses. No real browser, live Auth, live provider or paid request.',
    htmlSha256:crypto.createHash('sha256').update(html).digest('hex'),
    tutorSourcesMatchHtml:[clientSource,uiSource].every(source=>html.includes(source.trim())),
    files:Object.fromEntries(files.map(name=>[name,crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,name))).digest('hex')])),
    passed:checks.filter(c=>c.status==='passed').length,total:checks.length,checks
  };
  fs.writeFileSync(path.join(ROOT,'review/gemini_ui_validation.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({status:report.status,passed:report.passed,total:report.total,htmlSha256:report.htmlSha256,tutorSourcesMatchHtml:report.tutorSourcesMatchHtml}));
  if(report.status!=='passed')process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
