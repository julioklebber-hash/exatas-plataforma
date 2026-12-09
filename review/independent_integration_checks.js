/* Independent review probes. Does not mutate application source files. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {makeContext,Evt}=require('../tests/dom_harness');
const ROOT=path.resolve(__dirname,'..'),file=process.argv[2]||'Exatas_Labs_Questoes_Rascunho.html',html=fs.readFileSync(path.join(ROOT,file),'utf8'),KEY='simulador_estudos_vestibulares_v2_state';
function boot(map){const h=makeContext(html,map);h.logs=[];h.ctx.console={...console,error:(...a)=>h.logs.push(a.map(String).join(' '))};h.ctx.FileReader=class{readAsText(f){this.onload({target:{result:f.content}});}};h.ctx.URL=class extends URL{static createObjectURL(){return 'blob:review';}static revokeObjectURL(){}};vm.createContext(h.ctx);for(const s of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(s[1],h.ctx,{timeout:30000});h.$=id=>h.document.getElementById(id);h.saved=()=>JSON.parse(h.map.get(KEY));return h;}
function choose(h,q,value){if(q.kind==='choice')h.document.querySelector('[data-qchoice="'+value+'"]').click();else{h.$('qNumeric').value=String(value);h.$('qNumeric').dispatchEvent(new Evt('input'));}}
function answer(h,q,value){h.ctx.__openQuestion(q.id);choose(h,q,value);h.$('qCheck').click();}
const result={file,sha256:crypto.createHash('sha256').update(html).digest('hex'),probes:[]};
// A newly authored exercise is mirrored into the expanded Lab and earns one curriculum contribution.
{
 const h=boot(),w=h.ctx,q=w.EXATAS_QUESTIONS.find(q=>q.id==='autor_t_132_conceito');assert(q);
 answer(h,q,q.answer);const first=h.saved();w.__openLab('t_132');h.$('vTab_practice').click();h.document.querySelector('[data-vq="1"][data-vo="'+q.answer+'"]').click();h.$('vCheck_1').click();const after=h.saved();
 const a=after.topics.find(t=>t.id==='t_132');assert.equal(a.exercicios,1);assert.equal(a.acertos,1);assert.equal(after.questions.records[q.id].attempts,2);assert.equal(after.labs.records.t_132.visual30.answers[1],q.answer);
 h.$('vCheck_1').click();assert.equal(h.saved().questions.records[q.id].attempts,2);
 result.probes.push({name:'New authored question → expanded Lab → repeat check',status:'passed',topicCredits:a.exercicios,questionAttempts:2,duplicateRepeatIgnored:true});
}
// Restore an active training that was answered differently in another workspace in the meantime.
{
 const h=boot(),w=h.ctx;w.__openQuestions();h.$('qTrainCount').value='5';h.$('qSmartStart').click();const id=h.saved().questions.active.ids[0],q=w.EXATAS_QUESTIONS.find(q=>q.id===id),wrong=(q.answer+1)%q.options.length;
 choose(h,q,wrong);h.$('qCheck').click();h.$('qBack').click();answer(h,q,q.answer);w.__openQuestions();h.$('qResume').click();const s=h.saved();
 assert.equal(s.questions.active.responses[id].correct,false);assert.equal(s.questions.records[id].lastCorrect,true);assert.equal(h.$('qFeedback').dataset.result,'wrong');assert.equal(Number(h.document.querySelector('[aria-checked="true"]').dataset.qchoice),wrong);
 const fresh=boot(h.map);fresh.ctx.__openQuestions();fresh.$('qResume').click();assert.equal(fresh.$('qFeedback').dataset.result,'wrong');assert.equal(Number(fresh.document.querySelector('[aria-checked="true"]').dataset.qchoice),wrong);assert.equal(fresh.saved().questions.records[id].attempts,s.questions.records[id].attempts);
 result.probes.push({name:'Resume after answering same exercise elsewhere',status:'resolved-verified',reloadAlsoPreservesSessionAnswer:true,id,sessionFirstCorrect:s.questions.active.responses[id].correct,latestGlobalCorrect:s.questions.records[id].lastCorrect,resumedFeedback:h.$('qFeedback').dataset.result,resumedCheckedAnswer:h.document.querySelector('[aria-checked="true"]').dataset.qchoice,originalSessionAnswer:wrong,topicCredits:s.topics.find(t=>t.id===q.topicId).exercicios});
}
// Backup import validates config/topics too shallowly and replaces valid state with an empty catalog.
{
 const h=boot(),w=h.ctx,q=w.EXATAS_QUESTIONS.find(q=>q.id==='autor_t_132_conceito');answer(h,q,q.answer);h.$('qNotes').value='Anotação anterior ao arquivo inválido';h.$('qNotes').dispatchEvent(new Evt('input'));const before=h.saved();
 h.$('inputImportJSON').files=[{content:JSON.stringify({config:{},topics:[]})}];h.$('inputImportJSON').dispatchEvent(new Evt('change'));const after=h.saved();
 const reload=boot(h.map);reload.ctx.__openQuestion(q.id);const notesAfterReload=reload.$('qNotes').value;
 assert.deepEqual(after.topics,before.topics);assert.deepEqual(after.questions,before.questions);assert.deepEqual(after.studyLog,before.studyLog);assert.equal(notesAfterReload,before.questions.records[q.id].notes);
 result.probes.push({name:'Invalid empty backup is rejected without replacing progress',status:'resolved-verified',beforeTopics:before.topics.length,afterTopics:after.topics.length,beforeQuestionAttempts:before.questions.records[q.id].attempts,afterQuestionRecord:after.questions.records[q.id]||null,notesAfterReload,consoleErrors:h.logs});
}
// Extra scenario context is stripped by the validation layer and is absent from the central renderer.
{
 const h=boot(),w=h.ctx,q=w.EXATAS_QUESTIONS[0],marker='CONTEXTO_REVIEW: dois veículos partem de posições diferentes, com velocidades conhecidas.';
 const validated=w.ExatasQuestionCore.validateQuestion({...q,context:marker});const survived=Object.hasOwn(validated.question,'context');
 const base=w.ExatasQuestionCore.normalizeState(),custom={...q,id:'equipe_context_review',context:marker};const imp=w.ExatasQuestionCore.importQuestions(base,[custom]);
 result.probes.push({name:'Context through validateQuestion and editorial import',status:survived&&imp.valid&&Object.hasOwn(imp.accepted[0],'context')?'passed':'issue-confirmed',validationErrors:[...validated.errors],contextPreserved:survived,importAccepted:imp.valid,centralRendererUsesContext:fs.readFileSync(path.join(ROOT,'src/questions_ui.js'),'utf8').includes('q.context')});
}
// Normal backup normalization preserves active training, notes, team questions, and first result.
{
 const h=boot(),C=h.ctx.ExatasQuestionCore,q=h.ctx.EXATAS_QUESTIONS[0],s=C.normalizeState(),at='2026-12-07T15:00:00.000Z';
 C.recordAttempt(s,q.id,q.answer,{at,day:'2026-12-07'});s.records[q.id].notes='Teste de preservação';s.records[q.id].favorite=true;
 const imp=C.importQuestions(s,[{...q,id:'equipe_preservacao_review'}]);assert.equal(imp.valid,true);s.custom.push(...imp.accepted);s.active={id:'independent_session',ids:[q.id],index:0,responses:{[q.id]:{correct:true,assisted:false}},startedAt:at,mode:'Treino'};
 const restored=C.normalizeState(JSON.parse(JSON.stringify(s)));assert.equal(restored.records[q.id].notes,s.records[q.id].notes);assert.equal(restored.records[q.id].firstCorrect,true);assert.equal(restored.active.responses[q.id].correct,true);assert.equal(restored.custom.length,1);
 result.probes.push({name:'Normal question backup round trip',status:'passed',activeTrainingPreserved:true,customQuestionPreserved:true,notesAndFirstResultPreserved:true});
}
fs.writeFileSync(path.join(ROOT,'review/independent_integration_probes.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
