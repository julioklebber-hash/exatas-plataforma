/* Exercise the redesigned shell through actual shipped controls and handlers.
   Deterministic DOM only: no rendered layout, color or browser-compatibility claims. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {makeContext,Evt}=require('./dom_harness');
const ROOT=path.resolve(__dirname,'..'),draft=process.argv.includes('--draft');
const file=draft?'Exatas_Labs_Questoes_Rascunho.html':'Exatas_Labs_Questoes_Integradas.html';
const html=fs.readFileSync(path.join(ROOT,file),'utf8');
const KEY='simulador_estudos_vestibulares_v2_state',THEME='simulador_estudos_vestibulares_v2_theme';
const TABS=['Painel','Plano da semana','Tutor','Matemática','Física','Química','Biologia','Labs','Questões','Simulados','Roteiro','Configurações'];
const SUBJECTS=new Set(['Matemática','Física','Química','Biologia']);
const checks=[],consoleErrors=[];

function boot(storage){
  const h=makeContext(html,storage);h.downloads=[];h.clock=Date.parse('2026-12-07T15:00:00.000Z');
  h.ctx.Date=class extends Date{constructor(...args){super(...(args.length?args:[h.clock]));}static now(){return h.clock;}};
  h.ctx.console={...console,error:(...args)=>consoleErrors.push(args.map(String).join(' '))};
  h.ctx.FileReader=class{readAsText(file){this.onload({target:{result:file.content}});}};
  h.ctx.URL=class extends URL{static createObjectURL(blob){h.downloads.push(blob);return 'blob:reference-design-'+h.downloads.length;}static revokeObjectURL(){}};
  vm.createContext(h.ctx);
  let i=0;for(const match of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(match[1],h.ctx,{filename:'delivered-script-'+i++,timeout:30000});
  h.$=id=>h.document.getElementById(id);
  h.fire=(el,type='click',extra={})=>{
    assert(el,'The shipped control must exist');
    if(type==='click'&&el.disabled)return;
    const event=new Evt(type,{target:el,bubbles:true,...extra}),source=el.getAttribute('on'+type);
    if(source&&typeof el['on'+type]!=='function')vm.runInContext('(function(event){'+source+'})',h.ctx).call(el,event);
    el.dispatchEvent(event);
  };
  h.tab=name=>{const button=h.$('mainTabs').querySelector('[data-tab="'+name+'"]');h.fire(button);};
  h.export=async()=>{h.fire(h.$('btnExportJSON'));return JSON.parse(await h.downloads.at(-1).text());};
  return h;
}
function choose(h,q,answer){
  h.ctx.__openQuestion(q.id);
  if(q.kind==='numeric'){h.$('qNumeric').value=String(answer);h.fire(h.$('qNumeric'),'input');}
  else h.fire(h.document.querySelector('[data-qchoice="'+answer+'"]'));
  h.fire(h.$('qCheck'));
}
function learning(state){return {topics:state.topics,studyLog:state.studyLog,questions:state.questions};}
async function check(name,run){
  try{checks.push({name,status:'passed',...(await run()||{})});}
  catch(error){checks.push({name,status:'failed',error:error.message,stack:error.stack.split('\n').slice(0,6)});}
}

(async()=>{
  await check('A new learner sees a neutral, truthful home without enrolment or invented activity',async()=>{
    const h=boot(),s=await h.export();
    // Redesign 09/12/2026 (decisão do dono): sem preferência salva, abre no tema claro.
    assert(h.document.documentElement.classList.contains('light'));
    assert.equal(h.document.documentElement.classList.contains('dark'),false);
    assert.equal(h.map.has(KEY),false);
    assert.equal(s.topics.length,321);assert.equal(h.ctx.EXATAS_QUESTIONS.length,1047);
    assert(s.topics.every(t=>t.status==='Não iniciado'&&Number(t.horasEstudadas)===0&&Number(t.exercicios)===0));
    assert.equal(s.config.provaAlvo,'');
    const summary=h.document.querySelector('.ref-practice-summary');
    assert.deepEqual(summary.querySelectorAll('b').map(n=>n.textContent),['0','0']);
    assert.match(h.document.querySelector('.ref-hero-actions').textContent,/Encontrar meu primeiro passo/);
    assert(h.document.querySelector('.ref-recommendation[data-ref-topic]'));
    for(const id of ['mainTabs','appMain','globalSearchInput','globalSearchResults','headerProvaAlvo','lxCurrentPage','lxHeaderGoal','btnToggleTimer','timerWidget','btnToggleTheme','themeIcon','btnExportJSON','btnImportJSON','inputImportJSON','btnExportCSV'])assert.equal(h.document.querySelectorAll('#'+id).length,1,id);
    return {topics:321,questions:1047,initialAnswered:0,initialDue:0,progressWritten:false};
  });

  await check('All eleven real navigation buttons select one active route and preserve learning state',async()=>{
    const h=boot(),initial=await h.export();
    assert.deepEqual(h.$('mainTabs').querySelectorAll('[data-tab]').map(b=>b.dataset.tab),TABS);
    for(const name of TABS){
      h.tab(name);
      assert.equal(h.$('appMain').dataset.view,SUBJECTS.has(name)?'subject':name,name);
      const selected=h.$('mainTabs').querySelectorAll('[aria-current="page"]');
      assert.equal(selected.length,1,name);assert.equal(selected[0].dataset.tab,name);
      assert(h.$('appMain').textContent.trim(),name);
    }
    assert.deepEqual(learning(await h.export()),learning(initial));
    return {routes:TABS.length,oneCurrentPage:true,learningUnchanged:true};
  });

  await check('Home actions open the route, Lab catalog, question bank and the actual suggested Lab',async()=>{
    const h=boot(),initial=await h.export();
    h.fire(h.document.querySelector('.ref-hero-actions [data-study-tab="Roteiro"]'));
    assert.equal(h.$('appMain').dataset.view,'Roteiro');assert(h.$('srHeading'));
    h.tab('Painel');h.fire(h.document.querySelector('.ref-hero-actions [data-study-tab="Labs"]'));
    assert.equal(h.$('appMain').dataset.view,'Labs');assert(h.$('labSearch'));
    h.tab('Painel');h.fire(h.document.querySelector('.ref-practice-summary [data-study-questions]'));
    assert.equal(h.$('appMain').dataset.view,'Questões');assert(h.$('qBankHeading'));
    h.tab('Painel');const card=h.document.querySelector('.ref-recommendation'),topic=card.dataset.refTopic;
    const action=card.querySelector('[data-route-open]');assert.equal(action.dataset.routeId,topic);assert.equal(action.dataset.routeOpen,'lab');
    h.fire(action);assert.equal(h.$('appMain').dataset.view,'Labs');assert(h.$('vTab_experiment'));
    assert.equal(new URL(h.ctx.location.href).searchParams.get('lab'),topic);
    assert.deepEqual(learning(await h.export()),learning(initial));
    return {suggestedLab:topic,hoursAndQuestionCreditsUnchanged:true};
  });

  await check('Actual practice updates the home counts and its recommendation opens the linked question',async()=>{
    const h=boot(),q=h.ctx.EXATAS_QUESTIONS.find(q=>q.id==='autor_t_1_conceito');
    assert(q&&q.kind==='choice');choose(h,q,(q.answer+1)%q.options.length);
    const before=await h.export();h.tab('Painel');
    const stats=h.ctx.ExatasQuestionCore.stats(before.questions,'2026-12-07');
    assert.deepEqual(h.document.querySelector('.ref-practice-summary').querySelectorAll('b').map(n=>n.textContent),[stats.answered.toLocaleString('pt-BR'),stats.due.toLocaleString('pt-BR')]);
    assert.match(h.document.querySelector('.ref-hero-actions').textContent,/Continuar estudando/);
    const action=h.document.querySelector('.ref-recommendation [data-route-open]');
    assert.equal(action.dataset.routeOpen,'question');assert.equal(action.dataset.routeId,q.id);
    h.fire(action);assert.equal(h.$('qStem').textContent,q.stem);
    const after=await h.export();assert.deepEqual(learning(after),learning(before));
    assert.equal(after.questions.records[q.id].attempts,1);
    assert.equal(after.topics.find(t=>t.id===q.topicId).horasEstudadas,0);
    return {answered:stats.answered,due:stats.due,linkedQuestion:q.id,noExtraAttempt:true};
  });

  await check('Global search, a real result and the keyboard shortcut remain connected to the curriculum',async()=>{
    const h=boot(),initial=await h.export(),topic=initial.topics[0];
    const input=h.$('globalSearchInput');input.value=topic.topico;h.fire(input,'input');
    assert.equal(h.$('globalSearchResults').classList.contains('hidden'),false);
    const result=h.$('globalSearchResults').querySelectorAll('[onclick]').find(n=>n.getAttribute('onclick').includes("__jumpToTopic('"+topic.id+"')"));
    h.fire(result);assert.equal(h.$('appMain').dataset.view,'subject');
    assert.equal(h.$('filterSearch').value,topic.topico);assert(h.$('topic-'+topic.id));
    assert.equal(input.value,'');assert(h.$('globalSearchResults').classList.contains('hidden'));
    const shortcut=new Evt('keydown',{key:'d',ctrlKey:true,metaKey:false,target:h.document.body});
    h.document.dispatchEvent(shortcut);assert(shortcut.defaultPrevented);assert.equal(h.document.activeElement,input);
    input.value=topic.topico;h.fire(input,'input');h.document.dispatchEvent(new Evt('keydown',{key:'Escape',target:input}));
    assert(h.$('globalSearchResults').classList.contains('hidden'));
    assert.deepEqual(learning(await h.export()),learning(initial));
    return {topicId:topic.id,shortcutFocusedSearch:true,escapeClosedResults:true};
  });

  await check('Theme changes use the header control and retain a saved dark or light preference',async()=>{
    const h=boot(),initial=await h.export();
    h.fire(h.$('btnToggleTheme'));assert(h.document.documentElement.classList.contains('dark'));assert.equal(h.map.get(THEME),'dark');
    const dark=boot(new Map(h.map));assert(dark.document.documentElement.classList.contains('dark'));
    dark.fire(dark.$('btnToggleTheme'));assert(dark.document.documentElement.classList.contains('light'));assert.equal(dark.map.get(THEME),'light');
    const light=boot(new Map(dark.map));assert(light.document.documentElement.classList.contains('light'));
    assert.deepEqual(learning(await dark.export()),learning(initial));
    return {savedDarkPreserved:true,savedLightPreserved:true,learningUnchanged:true};
  });

  await check('The Foco selector remains an explicit preference and does not credit any study',async()=>{
    const h=boot(),initial=await h.export();
    h.$('headerProvaAlvo').value='ENEM';h.fire(h.$('headerProvaAlvo'),'change');
    const changed=await h.export();assert.equal(changed.config.provaAlvo,'ENEM');assert.equal(h.$('lxHeaderGoal').textContent,'ENEM');
    assert.deepEqual(learning(changed),learning(initial));
    h.tab('Labs');assert.equal(h.$('headerProvaAlvo').value,'ENEM');
    const restored=boot(new Map(h.map));assert.equal(restored.$('headerProvaAlvo').value,'ENEM');
    return {explicitGoal:'ENEM',savedAcrossNavigationAndReload:true};
  });

  await check('A timer started from the header survives navigation, pauses and records only elapsed time',async()=>{
    const h=boot(),widget=h.$('timerWidget');
    h.fire(h.$('btnToggleTimer'));assert.equal(widget.classList.contains('hidden'),false);
    h.$('timerSubjectSelect').value='Física';h.fire(h.$('timerSubjectSelect'),'change');
    const id=h.$('timerTopicSelect').value;
    h.fire(h.$('btnTimerStartPause'));assert.equal(h.$('btnTimerStartPause').textContent,'Pausar');
    h.clock+=75000;h.tab('Questões');assert.equal(h.$('timerWidget'),widget);
    h.fire(h.$('btnTimerStartPause'));assert.equal(h.$('timerDisplay').textContent,'00:01:15');
    assert.equal(h.$('btnTimerStartPause').textContent,'Continuar');assert(h.$('timerTopicSelect').disabled);
    const paused=await h.export();assert.equal(paused.topics.find(t=>t.id===id).horasEstudadas,0);
    h.fire(h.$('btnTimerCommit'));const saved=await h.export(),topic=saved.topics.find(t=>t.id===id);
    assert(Math.abs(topic.horasEstudadas-75/3600)<1e-9);assert.equal(Number(topic.exercicios),0);
    assert.equal(saved.studyLog.filter(log=>log.topicId===id).length,1);
    h.fire(h.$('btnCloseTimer'));assert(widget.classList.contains('hidden'));
    return {topicId:id,secondsRecorded:75,oneSession:true};
  });

  await check('Header backup and CSV actions remain available and restore answers and notes',async()=>{
    const h=boot(),q=h.ctx.EXATAS_QUESTIONS.find(q=>q.id==='autor_t_1_conceito');
    choose(h,q,q.answer);h.$('qNotes').value='Nota preservada na mudança visual.';h.fire(h.$('qNotes'),'input');
    h.tab('Painel');const backup=await h.export();
    h.fire(h.$('btnExportCSV'));const csv=await h.downloads.at(-1).text();
    assert.match(csv,/Matéria;Nº;Tópico/);assert.equal(csv.trim().split('\n').length,322);
    const fresh=boot();fresh.$('inputImportJSON').files=[{content:JSON.stringify(backup)}];fresh.fire(fresh.$('inputImportJSON'),'change');
    const restored=await fresh.export();assert.deepEqual(learning(restored),learning(backup));
    fresh.ctx.__openQuestion(q.id);assert.equal(fresh.$('qNotes').value,'Nota preservada na mudança visual.');
    return {csvTopics:321,answersAndNotesRestored:true};
  });

  const errors=checks.filter(c=>c.status==='failed');
  const report={file,sha256:crypto.createHash('sha256').update(html).digest('hex'),draft,
    environment:'Actual delivered scripts and controls in Node.js VM with deterministic DOM; no browser rendering, layout or accessibility-engine assertions.',
    status:errors.length||consoleErrors.length?'failed':'passed',passed:checks.length-errors.length,total:checks.length,
    checks,console_errors:consoleErrors,browserVisualValidation:false};
  fs.writeFileSync(path.join(ROOT,'review/reference_design_validation.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
  if(report.status!=='passed')process.exitCode=1;
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
