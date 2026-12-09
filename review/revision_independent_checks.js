/* Independent feature-transition checks against the generated application.
   Deterministic DOM and actual inline/event-handler code; no browser layout claims. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {makeContext,Evt}=require('../tests/dom_harness');
const ROOT=path.resolve(__dirname,'..'),file=process.argv[2]||'Exatas_Labs_Questoes_Integradas.html';
const html=fs.readFileSync(path.join(ROOT,file),'utf8'),KEY='simulador_estudos_vestibulares_v2_state';
const fixed=Date.parse('2026-12-07T15:00:00.000Z');
class FixedDate extends Date {constructor(...args){super(...(args.length?args:[fixed]));}static now(){return fixed;}}
function boot(state){
  const storage=state?new Map([[KEY,JSON.stringify(state)]]):new Map();
  const h=makeContext(html,storage);h.logs=[];h.ctx.Date=FixedDate;h.ctx.console={...console,error:(...a)=>h.logs.push(a.map(String).join(' '))};
  vm.createContext(h.ctx);for(const s of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(s[1],h.ctx,{timeout:30000});
  h.$=id=>h.document.getElementById(id);h.saved=()=>JSON.parse(h.map.get(KEY));
  h.fire=(el,type='click')=>{assert(el,'Control must exist');if(type==='click'&&el.disabled)return;const event=new Evt(type,{target:el,bubbles:true}),source=el.getAttribute('on'+type);if(source&&typeof el['on'+type]!=='function')vm.runInContext('(function(event){'+source+'})',h.ctx).call(el,event);el.dispatchEvent(event);};
  return h;
}
function baseline(){const h=boot();h.ctx.__goTab('Roteiro');h.$('srSubject').value='Física';h.fire(h.$('srSubject'),'change');const s=h.saved();delete s.studyRoute;return s;}
function answer(h,q,value){h.ctx.__openQuestion(q.id);h.document.querySelector('[data-qchoice="'+value+'"]').click();h.$('qCheck').click();}
const probes=[];
function check(name,run){try{const evidence=run()||{};probes.push({name,status:'passed',...evidence});}catch(error){probes.push({name,status:'failed',error:error.message,stack:error.stack.split('\n').slice(0,6)});}}

check('New state is neutral and opening the route neither enrols nor writes progress',()=>{
  const h=boot();assert.equal(h.$('lxHeaderGoal').textContent,'Todos os conteúdos');assert.equal(h.map.has(KEY),false);
  h.ctx.__goTab('Roteiro');const main=h.$('appMain').textContent;
  assert.equal(h.map.has(KEY),false);assert.equal(h.$('srSubject').value,'');assert.equal(h.$('srGoal').value,'');
  assert.match(main,/ponto de partida/i);assert.doesNotMatch(main,/Fase\s+1|70%|Nível ITA\/IME/);
  const cards=h.document.querySelectorAll('[data-route-topic]');assert.ok(cards.length>=4);assert.equal(new Set(cards.slice(0,4).map(c=>c.querySelector('.sr-subject').textContent)).size,4);
  h.$('srSubject').value='Física';h.fire(h.$('srSubject'),'change');const s=h.saved();assert.equal(s.config.provaAlvo,'');assert.equal(s.topics.length,321);assert.ok(s.topics.every(t=>t.status==='Não iniciado'&&!Number(t.exercicios)&&!Number(t.horasEstudadas)));
  return {initialSuggestions:cards.length,firstFourSubjects:4,allTopicsUnstarted:true,routeOpenSavedNothing:true,consoleErrors:h.logs};
});
check('Route filters affect only recommendations, persist, clear, and support real navigation',()=>{
  const h=boot();h.ctx.__goTab('Roteiro');h.$('srSubject').value='Física';h.fire(h.$('srSubject'),'change');h.$('srGoal').value='ENEM';h.fire(h.$('srGoal'),'change');
  const s=h.saved(),before=JSON.stringify(s.topics);assert.equal(s.studyRoute.preferences.subject,'Física');assert.equal(s.studyRoute.preferences.goal,'ENEM');assert.equal(s.config.provaAlvo,'');
  assert.ok(h.document.querySelectorAll('.sr-subject').every(e=>e.textContent==='Física'));
  const first=h.document.querySelector('[data-route-topic]'),topicId=first.dataset.routeTopic;h.fire(first.querySelector('.lx-primary'));assert.ok(h.$('vTab_experiment'));
  h.ctx.__goTab('Roteiro');assert.equal(h.$('srSubject').value,'Física');h.fire(h.document.querySelector('[data-route-topic] .lx-secondary'));assert.equal(h.$('qTopic').value,topicId);
  h.ctx.__goTab('Roteiro');h.fire(h.document.querySelector('[data-route-topic] .sr-text-button'));assert.equal(h.$('lxCurrentPage').textContent,'Física');
  assert.equal(JSON.stringify(h.saved().topics),before);
  const fresh=boot(h.saved());fresh.ctx.__goTab('Roteiro');assert.equal(fresh.$('srGoal').value,'ENEM');fresh.fire(fresh.$('srClear'));assert.equal(fresh.$('srSubject').value,'');assert.equal(fresh.$('srGoal').value,'');assert.equal(fresh.$('srClear').disabled,true);
  return {persistedFilters:true,labQuestionAndTrailLinks:true,topicProgressUnchanged:true,consoleErrors:h.logs.concat(fresh.logs)};
});
check('A wrong answer changes the recommendation and opens that actual question without extra credit',()=>{
  const h=boot(),q=h.ctx.EXATAS_QUESTIONS.find(q=>q.id==='autor_t_260_conceito');answer(h,q,(q.answer+1)%q.options.length);
  const before=h.saved();h.ctx.__goTab('Roteiro');const first=h.document.querySelector('[data-route-topic]');
  assert.equal(first.dataset.routeTopic,q.topicId);assert.equal(first.dataset.routeKind,'errors');assert.match(first.textContent,/incorreta|reforço/i);
  h.fire(first.querySelector('.lx-primary'));assert.equal(h.$('qStem').textContent,q.stem);assert.equal(h.saved().questions.records[q.id].attempts,1);assert.equal(h.saved().topics.find(t=>t.id===q.topicId).exercicios,1);
  h.document.querySelector('[data-qchoice="'+q.answer+'"]').click();h.$('qCheck').click();h.ctx.__goTab('Roteiro');
  const after=h.saved(),row=h.document.querySelector('[data-route-topic="'+q.topicId+'"]');assert.equal(after.questions.records[q.id].lastCorrect,true);assert.equal(after.questions.records[q.id].firstCorrect,false);assert.equal(after.topics.find(t=>t.id===q.topicId).exercicios,1);assert.equal(after.topics.find(t=>t.id===q.topicId).horasEstudadas,0);assert.ok(row);assert.notEqual(row.dataset.routeKind,'errors');
  return {firstRecommendation:q.topicId,attemptsAfterCorrection:2,topicCredit:1,hours:0,consoleErrors:h.logs};
});
check('Due review uses dated activity and points to the due exercise',()=>{
  const seed=baseline(),helper=boot(seed),q=helper.ctx.EXATAS_QUESTIONS.find(q=>q.id==='autor_t_122_conceito');
  helper.ctx.ExatasQuestionCore.recordAttempt(seed.questions,q.id,q.answer,{at:'2026-12-05T15:00:00.000Z',day:'2026-12-05'});
  const h=boot(seed),snapshot=h.map.get(KEY);h.ctx.__goTab('Roteiro');const first=h.document.querySelector('[data-route-topic]');
  assert.equal(first.dataset.routeTopic,q.topicId);assert.equal(first.dataset.routeKind,'overdue');assert.equal(h.map.get(KEY),snapshot);
  h.fire(first.querySelector('.lx-primary'));assert.equal(h.$('qStem').textContent,q.stem);assert.equal(h.saved().questions.records[q.id].attempts,1);
  return {dueQuestion:q.id,openedWithoutAttempt:true,consoleErrors:h.logs};
});
check('Simulations have no date or score form, honestly state availability, and preserve legacy records',()=>{
  const seed=baseline();seed.config.provaAlvo='ITA/IME';seed.topics[0].status='Dominado';seed.topics[0].horasEstudadas=2.5;
  seed.simulados=[{id:'old_1',date:'2025-11-02',nome:'Registro <img src=x onerror=alert(1)>',matA:30,matT:45,fisA:8,fisT:15,quiA:9,quiT:15,bioA:10,bioT:15,customField:'preservar'},{id:'old_2',nome:'Sem data anterior',matA:99,matT:10}];
  const h=boot(seed),snapshot=h.map.get(KEY);h.ctx.__goTab('Simulados');
  assert.equal(h.$('formAddSimulado'),null);assert.equal(h.$('appMain').querySelector('input[type="date"]'),null);assert.match(h.$('appMain').textContent,/Nenhum simulado publicado/);assert.ok(h.$('sxPractice'));
  assert.match(h.document.querySelector('.sx-legacy').textContent,/registros anteriores/i);assert.equal(h.document.querySelector('.sx-history img'),null);assert.equal(h.map.get(KEY),snapshot);
  h.ctx.__goTab('Roteiro');h.ctx.__goTab('Simulados');assert.deepEqual(h.saved().simulados,seed.simulados);assert.equal(h.saved().config.provaAlvo,'ITA/IME');assert.equal(h.saved().topics[0].status,'Dominado');assert.equal(h.saved().topics[0].horasEstudadas,2.5);
  return {legacyRecordsPreserved:2,legacyPreferencePreserved:true,noDateInput:true,noExternalScoreForm:true,escapedLegacyName:true,consoleErrors:h.logs};
});
check('All four practice shortcuts in Simulations reach the correct internal bank',()=>{
  const h=boot(),counts={};
  for(const subject of ['Matemática','Física','Química','Biologia']){h.ctx.__goTab('Simulados');const button=h.document.querySelectorAll('.sx-subjects button').find(b=>b.textContent.includes(subject));h.fire(button);assert.equal(h.ctx.ExatasQuestionUI.getView().subject,subject);const expected=h.ctx.EXATAS_QUESTIONS.filter(q=>h.ctx.ExatasQuestionCore.topicMap.get(q.topicId).materia===subject).length;assert.match(h.$('qResultCount').textContent,new RegExp('^'+expected+' '));counts[subject]=expected;}
  h.ctx.__goTab('Simulados');h.fire(h.$('sxPractice'));assert.equal(h.ctx.ExatasQuestionUI.getView().subject,'');assert.match(h.$('qResultCount').textContent,/^1047 /);
  return {counts,allPracticeCount:1047,consoleErrors:h.logs};
});
check('The dashboard recognizes an answered question while time remains zero',()=>{
  const h=boot(),q=h.ctx.EXATAS_QUESTIONS.find(q=>q.id==='autor_t_260_conceito');answer(h,q,q.answer);h.ctx.__goTab('Painel');
  const main=h.$('appMain').textContent,history=h.document.querySelector('.lx-recent').textContent;
  assert.match(h.document.querySelector('.lx-statline').textContent,/Tempo nesta semana0 s/);assert.match(h.document.querySelector('.lx-statline').textContent,/Constância1 dia seguido/);assert.match(history,/1 questão/);assert.doesNotMatch(history,/Começar minha primeira sessão|Sua jornada começa aqui/);assert.doesNotMatch(main,/30% Teoria|70% Questões|Equilibrado|Faça mais questões/);
  assert.equal(h.saved().topics.find(t=>t.id===q.topicId).horasEstudadas,0);assert.equal(h.saved().studyLog.find(x=>x.questionId===q.id).hours,0);
  return {realQuestionShown:true,streak:1,hoursRemainZero:true,noUniversalRatio:true,consoleErrors:h.logs};
});
check('An active training and its notes survive the new route and Simulations navigation',()=>{
  const h=boot();h.ctx.__goTab('Simulados');h.fire(h.$('sxPractice'));h.$('qTrainCount').value='5';h.$('qSmartStart').click();const id=h.saved().questions.active.ids[0],q=h.ctx.EXATAS_QUESTIONS.find(q=>q.id===id);
  h.document.querySelector('[data-qchoice="'+q.answer+'"]').click();h.$('qCheck').click();h.$('qNotes').value='Rascunho mantido após o roteiro';h.$('qNotes').dispatchEvent(new Evt('input'));
  const original=JSON.stringify(h.saved().questions.active);h.ctx.__goTab('Roteiro');h.ctx.__goTab('Simulados');h.fire(h.$('sxPractice'));assert.ok(h.$('qResume'));h.$('qResume').click();
  assert.equal(JSON.stringify(h.saved().questions.active),original);assert.equal(h.$('qNotes').value,'Rascunho mantido após o roteiro');assert.equal(h.saved().questions.records[id].attempts,1);assert.equal(h.$('qFeedback').dataset.result,'correct');
  return {trainingPreserved:true,notesPreserved:true,attempts:1,consoleErrors:h.logs};
});
check('Sufficient distinct correct practice advances the actual route without marking mastery or study time',()=>{
  const h=boot();h.ctx.__goTab('Roteiro');
  const initialIds=h.document.querySelectorAll('[data-route-topic]').map(card=>card.dataset.routeTopic);
  assert.equal(initialIds.length,8);
  const practice=initialIds.map(topicId=>({topicId,questions:h.ctx.EXATAS_QUESTIONS.filter(q=>q.topicId===topicId&&q.kind==='choice').slice(0,3)}));
  for(const row of practice){assert.equal(row.questions.length,3);for(const q of row.questions.slice(0,2))answer(h,q,q.answer);}
  // A retry is another attempt, not another distinct result for this criterion.
  const repeated=practice[0].questions[0];answer(h,repeated,repeated.answer);
  h.ctx.__goTab('Roteiro');
  const afterTwo=h.document.querySelectorAll('[data-route-topic]');
  assert.deepEqual(afterTwo.map(card=>card.dataset.routeTopic),initialIds);
  assert.ok(afterTwo.every(card=>card.dataset.routeKind==='continue'));
  assert.equal(h.saved().questions.records[repeated.id].attempts,2);
  assert.equal(h.saved().topics.find(t=>t.id===repeated.topicId).exercicios,2);
  for(const row of practice){const q=row.questions[2];answer(h,q,q.answer);}
  const afterAnswers=h.saved(),snapshot=h.map.get(KEY);h.ctx.__goTab('Roteiro');
  assert.equal(h.map.get(KEY),snapshot,'Opening recommendations must not mutate the learner state');
  const next=h.document.querySelectorAll('[data-route-topic]'),nextIds=next.map(card=>card.dataset.routeTopic);
  assert.equal(nextIds.length,8);assert.ok(nextIds.every(id=>!initialIds.includes(id)));
  assert.ok(next.every(card=>card.dataset.routeKind==='foundation'||card.dataset.routeKind==='next'));
  const practiced=afterAnswers.topics.filter(t=>initialIds.includes(t.id));
  assert.ok(practiced.every(t=>t.status==='Estudando'&&t.exercicios===3&&t.acertos===3&&t.horasEstudadas===0));
  assert.ok(afterAnswers.topics.filter(t=>!initialIds.includes(t.id)).every(t=>t.status==='Não iniciado'&&Number(t.exercicios)===0&&Number(t.horasEstudadas)===0));
  assert.equal(afterAnswers.topics.filter(t=>t.status==='Dominado').length,0);
  const records=Object.values(afterAnswers.questions.records).filter(r=>r.attempts);
  assert.equal(records.length,24);assert.equal(records.reduce((sum,r)=>sum+r.attempts,0),25);
  assert.ok(records.every(r=>r.lastCorrect===true&&r.lastDay==='2026-12-07'&&r.nextReview>'2026-12-07'));
  assert.ok(afterAnswers.studyLog.every(entry=>entry.hours===0));
  const reloaded=boot(afterAnswers);reloaded.ctx.__goTab('Roteiro');
  assert.deepEqual(reloaded.document.querySelectorAll('[data-route-topic]').map(card=>card.dataset.routeTopic),nextIds);
  return {initialRecommendations:initialIds,afterTwoDistinctQuestions:afterTwo.map(card=>card.dataset.routeTopic),afterThreeDistinctCorrectQuestions:nextIds,
    configuredAccuracyTarget:afterAnswers.config.metaAcerto,correctDistinctQuestions:24,attemptsIncludingOneRetry:25,
    practicedTopics:practiced.map(t=>({id:t.id,status:t.status,questions:t.exercicios,correct:t.acertos,hours:t.horasEstudadas})),
    dominatedTopics:0,routeOpenSavedNothing:true,persistedAfterReload:true,consoleErrors:h.logs.concat(reloaded.logs)};
});
check('Revised styles and focus declarations are incorporated, without claiming a pixel audit',()=>{
  assert.match(html,/<style id="study-experience-design">/);assert.ok(html.includes('.sr-page'));assert.ok(html.includes('.sx-page'));assert.ok(html.includes(':focus-visible'));
  return {styleBlockPresent:true,sourceOnly:true};
});

const failures=probes.filter(p=>p.status!=='passed'||p.consoleErrors?.length);
const result={file,sha256:crypto.createHash('sha256').update(html).digest('hex'),environment:'Actual generated scripts in Node.js VM with deterministic DOM; inline HTML handlers executed from their shipped attributes. No browser, screenshot or layout assertions.',status:failures.length?'failed':'passed',passed:probes.length-failures.length,total:probes.length,probes};
fs.writeFileSync(path.join(ROOT,'review/revision_independent_validation.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
