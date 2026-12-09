/* Actual shipped handlers in a deterministic DOM; no browser layout claim. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {makeContext,Evt}=require('./dom_harness');
const ROOT=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(ROOT,'Exatas_Labs_Questoes_Integradas.html'),'utf8');
const KEY='simulador_estudos_vestibulares_v2_state',checks=[];
const plain=x=>JSON.parse(JSON.stringify(x));
const settle=async()=>{for(let i=0;i<40;i++)await Promise.resolve();};
function boot({storage,online=false,fetchImpl}={}){
  const h=makeContext(html,storage);h.downloads=[];h.clock=Date.now();
  h.ctx.Date=class extends Date{constructor(...args){super(...(args.length?args:[h.clock]));}static now(){return h.clock;}};
  h.ctx.AbortController=AbortController;h.ctx.fetch=fetchImpl||(()=>{throw Error('Unexpected network request');});
  h.ctx.FileReader=class{readAsText(f){this.onload({target:{result:f.content}});}};
  h.ctx.URL=class extends URL{static createObjectURL(blob){h.downloads.push(blob);return 'blob:theory-test';}static revokeObjectURL(){}};
  vm.createContext(h.ctx);let i=0;
  for(const match of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)){
    const code=online?match[1].replace(/window\.EXATAS_TUTOR_CONFIG=\{[^;]+\};/, 'window.EXATAS_TUTOR_CONFIG={enabled:true,supabaseUrl:"https://testproject.supabase.co",publishableKey:"sb_publishable_test",functionName:"labs-tutor"};'):match[1];
    vm.runInContext(code,h.ctx,{timeout:30000,filename:'delivered-'+i++});
  }
  h.$=id=>h.document.getElementById(id);
  h.fire=(node,type='click',options={})=>{assert.ok(node,'Expected shipped control');node.dispatchEvent(new Evt(type,{bubbles:true,...options}));};
  h.export=async()=>{h.$('btnExportJSON').click();return JSON.parse(await h.downloads.at(-1).text());};
  return h;
}
const learned=s=>({topics:s.topics,studyLog:s.studyLog,questions:s.questions});
async function check(name,fn){try{const detail=await fn();checks.push({name,status:'passed',...detail});console.log('OK',name);}catch(e){checks.push({name,status:'failed',error:e.message,stack:e.stack.split('\n').slice(0,7)});console.error('FAIL',name,e.message);}}
async function login(h,email='aluno@example.com'){
  h.$('tuEmail').value=email;h.fire(h.$('tuEmailForm'),'submit');await settle();assert.equal(h.$('tuCodeForm').hidden,false);
  h.$('tuCode').value='123456';h.fire(h.$('tuCodeForm'),'submit');await settle();assert.equal(h.$('tuAsk').disabled,false);
}
function service(options={}){
  const calls=[];let currentEmail='';
  return {calls,fetch:async(url,init)=>{
    calls.push({url,body:JSON.parse(init.body||'{}'),headers:init.headers});
    if(url.includes('/auth/v1/otp')){currentEmail=JSON.parse(init.body).email;return new Response('{}',{status:200});}
    if(url.includes('/auth/v1/verify'))return new Response(JSON.stringify({access_token:'test.jwt.token',expires_in:3600,user:{id:currentEmail,email:currentEmail}}));
    if(url.includes('/auth/v1/logout'))return new Response(null,{status:204});
    if(url.includes('/functions/v1/labs-tutor')){
      if(options.reply)return options.reply(url,init);
      const body=JSON.parse(init.body);return new Response(JSON.stringify({answer:'Explicação de teste <img src=x onerror=alert(1)>',steps:['Localize a posição.','Compare a ordem.'],checkQuestion:'Qual posição mudou?',citations:[{id:body.topicId+':'+options.sectionId}],needsMoreContext:false}));
    }
    throw Error('Unexpected endpoint');
  }};
}
(async()=>{
  await check('Every one of the 321 shipped Labs has substantial theory and a separate tutor panel',async()=>{
    const h=boot(),before=await h.export();let sections=0;
    for(const topic of h.ctx.EXATAS_TOPICS){
      h.ctx.__openTheory(topic.id);const l=h.ctx.ExatasTheory.get(topic.id);
      assert.equal(h.$('vPanel_theory').hidden,false);assert.equal(h.$('vPanel_experiment').hidden,true);
      assert.ok(h.$('theoryRoot').textContent.includes(l.sections[0].paragraphs[0]));
      assert.equal(h.$('theoryRoot').querySelectorAll('[data-theory-read]').length,l.sections.length+4);
      assert.equal(h.$('theoryRoot').querySelectorAll('.th-sources article').length,l.sources.length);
      assert.ok(h.$('tuAsk').disabled);
      assert.match(h.$('tuConnection').textContent,h.ctx.ExatasTutorClient.status().available?/entre para conversar|acesso reservado à equipe/:/aguardando ativação/);
      assert.equal(h.document.querySelector('.v-investigation').hidden,true);
      const ids=h.$('labsRoot').querySelectorAll('[id]').map(e=>e.id);assert.equal(ids.length,new Set(ids).size,'unique IDs '+topic.id);
      sections+=l.sections.length;
    }
    assert.deepEqual(learned(await h.export()),learned(before));return {topics:321,sections,automaticLearningCredit:false};
  });
  await check('Six-tab keyboard navigation, source jumps and experiment state are preserved',async()=>{
    const h=boot();h.ctx.__openLab('t_1');
    const before=h.$('labControl_'+h.ctx.LABS30.t_1.controls[0].key).value;
    h.fire(h.$('vTab_experiment'),'keydown',{key:'Home'});assert.equal(h.$('vTab_theory').getAttribute('aria-selected'),'true');
    h.fire(h.$('vTab_theory'),'keydown',{key:'End'});assert.equal(h.$('vTab_tutor').getAttribute('aria-selected'),'true');
    h.fire(h.$('vTab_tutor'),'keydown',{key:'ArrowRight'});assert.equal(h.$('vTab_theory').getAttribute('aria-selected'),'true');
    h.fire(h.$('vTab_theory'),'keydown',{key:'ArrowLeft'});assert.equal(h.$('vTab_tutor').getAttribute('aria-selected'),'true');
    h.$('tuReadTheory').click();h.$('theoryRoot').querySelector('[data-theory-jump="fontes"]').click();assert.equal(h.document.activeElement.id,'th-section-fontes');
    h.$('thExperiment').click();assert.equal(h.$('vPanel_experiment').hidden,false);assert.equal(h.document.querySelector('.v-investigation').hidden,false);assert.equal(h.$('labControl_'+h.ctx.LABS30.t_1.controls[0].key).value,before);
  });
  await check('Reading marks and notes persist in backup without hours, question credits or automatic mastery',async()=>{
    const h=boot(),before=await h.export();h.ctx.__openTheory('t_1');
    const read=h.$('theoryRoot').querySelector('[data-theory-read]');read.click();assert.equal(read.getAttribute('aria-pressed'),'true');
    h.$('thNote').value='Minha nota <img src=x onerror=alert(1)> & símbolos.';
    const backup=await h.export();assert.equal(backup.labs.records.t_1.theory.note,h.$('thNote').value);assert.equal(backup.labs.records.t_1.theory.readSections.length,1);assert.deepEqual(learned(backup),learned(before));
    const reloaded=boot({storage:new Map(h.map)});reloaded.ctx.__openTheory('t_1');assert.equal(reloaded.$('thNote').value,backup.labs.records.t_1.theory.note);assert.equal(reloaded.$('theoryRoot').querySelectorAll('img').length,0);
    reloaded.$('theoryRoot').querySelector('[data-theory-read]').click();assert.equal((await reloaded.export()).labs.records.t_1.theory.readSections.length,0);
  });
  await check('Backup import replaces unsaved notes deliberately and filters malformed reader state',async()=>{
    const h=boot();h.ctx.__openTheory('t_1');const backup=await h.export();
    backup.labs.records.t_1={theory:{sectionId:'unknown',readSections:['unknown','introducao','introducao'],note:'Nota importada'}};
    h.$('thNote').value='Rascunho antigo';const input=h.$('inputImportJSON');input.files=[{content:JSON.stringify(backup)}];h.fire(input,'change');
    h.ctx.__openTheory('t_1');assert.equal(h.$('thNote').value,'Nota importada');const after=await h.export();assert.deepEqual(after.labs.records.t_1.theory.readSections,['introducao']);assert.equal(after.labs.records.t_1.theory.sectionId,'introducao');
  });
  await check('Offline search respects scope, accents and source destinations across all subjects',async()=>{
    const h=boot();h.ctx.__openTheory('t_1');const cases=[['t_20','equação'],['t_132','força'],['t_227','equilíbrio'],['t_267','fotossíntese']];
    for(const [topicId,query]of cases){const hits=h.ctx.ExatasTheory.search(query,{topicId});assert.ok(hits.length,topicId);assert.ok(hits.every(p=>p.topicId===topicId));assert.ok(hits.every(p=>p.sources.length));}
    assert.deepEqual(plain(h.ctx.ExatasTheory.search('fotossíntese').map(p=>p.id)),plain(h.ctx.ExatasTheory.search('fotossintese').map(p=>p.id)));
    h.$('thSearchInput').value='fotossíntese';h.$('thSearchScope').value='all';h.fire(h.$('thSearchForm'),'submit');const result=h.$('thSearchResults').querySelector('[data-result-topic]');assert.ok(result);const id=result.dataset.resultTopic;result.click();assert.equal(h.$('theoryRoot').dataset.topicId,id);assert.equal(h.$('vPanel_theory').hidden,false);
    h.ctx.__openTutor('t_1');h.$('tuQuestion').value='sistema decimal';h.$('tuSearch').click();assert.match(h.$('tuMaterial').textContent,/sem IA/);assert.ok(h.$('tuAsk').disabled);
  });
  await check('Catalog theory entry and links to prerequisites, questions and experiments use canonical topics',async()=>{
    const h=boot();h.ctx.__goTab('Labs');const b=h.$('labsRoot').querySelector('[data-theory-open]');const id=b.dataset.theoryOpen;b.click();assert.equal(h.$('theoryRoot').dataset.topicId,id);assert.equal(h.$('vPanel_theory').hidden,false);
    h.$('thQuestions').click();assert.equal(h.$('qTopic').value,id);
    h.ctx.__openTheory('t_20');const next=h.$('theoryRoot').querySelector('[data-theory-topic]');assert.ok(next);const linked=next.dataset.theoryTopic;next.click();assert.equal(h.$('theoryRoot').dataset.topicId,linked);
  });
  await check('Connected tutor authenticates, sends only the requested context, escapes output and opens verified sources',async()=>{
    const section=JSON.parse(fs.readFileSync(path.join(ROOT,'src/theory_math.json'),'utf8'))[0].sections[0].id;
    const mock=service({sectionId:section}),h=boot({online:true,fetchImpl:mock.fetch});h.ctx.__openTutor('t_1');await login(h);
    h.$('tutorRoot').querySelector('[data-tutor-mode="pista"]').click();h.$('tuQuestion').value='Como a posição muda o valor?';h.fire(h.$('tuForm'),'submit');await settle();
    const sent=mock.calls.find(c=>c.url.includes('/functions/'));assert.equal(sent.body.topicId,'t_1');assert.equal(sent.body.mode,'pista');assert.equal(sent.body.corpusHash,h.ctx.EXATAS_THEORY_MANIFEST.corpusHash);assert.ok(!Object.hasOwn(sent.body,'model'));assert.ok(!Object.hasOwn(sent.body,'sources'));
    assert.match(h.$('tuConversation').textContent,/Explicação de teste/);assert.equal(h.$('tuConversation').querySelectorAll('img').length,0);
    h.$('tuConversation').querySelector('[data-tutor-citation]').click();assert.equal(h.$('vPanel_theory').hidden,false);assert.equal(h.document.activeElement.id,'th-section-'+section);
    const backup=JSON.stringify(await h.export());assert.ok(!backup.includes('test.jwt.token'));assert.ok(!backup.includes('aluno@example.com'));assert.ok(!backup.includes('Explicação de teste'));
    return {service:'mocked Auth and Edge HTTP responses; no live AI request'};
  });
  await check('Account changes and expired sessions do not expose another account conversation',async()=>{
    const section=JSON.parse(fs.readFileSync(path.join(ROOT,'src/theory_math.json'),'utf8'))[0].sections[0].id,mock=service({sectionId:section}),h=boot({online:true,fetchImpl:mock.fetch});h.ctx.__openTutor('t_1');await login(h,'primeiro@example.com');
    h.$('tuQuestion').value='Explique a posição.';h.fire(h.$('tuForm'),'submit');await settle();assert.ok(h.$('tuConversation').textContent.includes('Explicação de teste'));
    h.clock+=3601000;h.ctx.__openTutor('t_1');assert.equal(h.$('tuConversation').textContent,'');assert.ok(h.$('tuAsk').disabled);await login(h,'segundo@example.com');assert.equal(h.$('tuConversation').textContent,'');
    h.$('tuSignOut').click();await settle();assert.ok(h.$('tuAsk').disabled);assert.equal(h.$('tuConversation').textContent,'');
  });
  await check('Navigation cancels pending tutor output, and unavailable/stale service remains explicit',async()=>{
    let complete;const mock=service({reply:()=>new Promise(r=>{complete=r;})}),h=boot({online:true,fetchImpl:mock.fetch});h.ctx.__openTutor('t_1');await login(h);h.$('tuQuestion').value='Explique este conceito.';h.fire(h.$('tuForm'),'submit');await settle();
    h.ctx.__openTheory('t_2');complete(new Response(JSON.stringify({answer:'Resposta antiga',steps:[],checkQuestion:'',citations:[{id:'t_1:introducao'}],needsMoreContext:false})));await settle();assert.equal(h.$('theoryRoot').dataset.topicId,'t_2');assert.equal(h.$('tuConversation').textContent,'');
    const stale=service({reply:async()=>new Response(JSON.stringify({error:'CORPUS_MISMATCH'}),{status:409})}),g=boot({online:true,fetchImpl:stale.fetch});g.ctx.__openTutor('t_1');await login(g);g.$('tuQuestion').value='Qual é a ideia?';g.fire(g.$('tuForm'),'submit');await settle();assert.match(g.$('tuStatus').textContent,/versão atualizada/);assert.equal(g.$('tuAsk').disabled,false);
  });
  const report={status:checks.every(c=>c.status==='passed')?'passed':'failed',sha256:crypto.createHash('sha256').update(html).digest('hex'),passed:checks.filter(c=>c.status==='passed').length,checks,environment:'Node VM deterministic DOM; no rendered browser or live provider validation'};
  fs.writeFileSync(path.join(ROOT,'review/theory_ui_validation.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,passed:report.passed}));if(report.status!=='passed')process.exitCode=1;
})();
