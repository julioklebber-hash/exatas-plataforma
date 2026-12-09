/* Acceptance cases for the recommendation policy; no UI or browser assertions. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const context = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(ROOT,'src/study_route_core.js'),'utf8'),context,{filename:'study_route_core.js'});
const C = context.window.ExatasStudyRoute, TODAY = '2026-12-07';
const topics = JSON.parse(fs.readFileSync(path.join(ROOT,'src/topics.json'),'utf8'));
const bank = JSON.parse(fs.readFileSync(path.join(ROOT,'Banco_Questoes_Exatas.json'),'utf8')).questions;
const clone = x => JSON.parse(JSON.stringify(x));
const checks = [], errors = [];
function check(name, fn) {try {fn(); checks.push({name,passed:true});} catch (err) {checks.push({name,passed:false});errors.push({name,message:err.message});}}
function frozen(value) {if(value && typeof value === 'object') {Object.freeze(value);Object.values(value).forEach(frozen);}return value;}
const topic = (id, subject='Matemática', extra={}) => ({id,materia:subject,topico:'Assunto '+id,modulo:'Fundamentos',num:Number(id.replace(/\D/g,''))||1,nivel:subject==='Matemática'?'Base (6º–9º ano)':'Básico (Ensino Médio)',foco:'ENEM',status:'Não iniciado',horasEstudadas:0,exercicios:'',acertos:'',ultimaRevisao:'',erros:[],...extra});
const question = (id, topicId) => ({id,topicId});
const record = extra => ({attempts:1,lastCorrect:true,lastDay:'2026-12-06',nextReview:'2026-12-08',...extra});
const run = (data={}) => C.build({today:TODAY,...data});
const kind = (result,id) => result.items.find(t=>t.topicId===id)?.kind;

check('A fresh canonical catalog yields balanced suggestions without treating seeded statuses as study history',()=>{
  const result=run({topics,questionBank:bank,questionRecords:{},config:{provaAlvo:'ITA/IME',horasSemana:20}});
  assert.equal(result.mode,'suggestion'); assert.equal(result.basis.kind,'initial'); assert.equal(result.summary.historyTopics,0);
  assert.equal(result.summary.totalTopics,321); assert.equal(result.summary.subjectsCovered,4); assert.equal(result.items.length,8);
  assert.ok(result.items.every(t=>t.kind==='foundation'&&t.action==='lab'&&t.questionId===null));
  for(const subject of ['Matemática','Física','Química','Biologia'])assert.equal(result.items.filter(t=>t.subject===subject).length,2);
  assert.equal(result.preferences.subject,'');assert.equal(result.preferences.goal,'');
});
check('Configuration defaults and computed optional flags never act as a student-selected goal',()=>{
  const a=run({topics,questionBank:bank,config:{provaAlvo:'ITA/IME',pesos:{Matemática:100}}});
  const altered=topics.map(t=>({...t,isOpcional:true,prioridade:'Opcional',filaEstudo:null}));
  const b=run({topics:altered,questionBank:bank,config:{provaAlvo:'ENEM',pesos:{Biologia:100}}});
  assert.equal(JSON.stringify(a),JSON.stringify(b));
});
check('Only explicit valid subject and goal preferences constrain the catalog',()=>{
  const result=run({topics,questionBank:bank,preferences:{subject:'Física',goal:'ENEM',limit:4}});
  assert.equal(result.preferences.goal,'ENEM');assert.equal(result.items.length,4);assert.equal(result.summary.scopeTopics,64);
  assert.ok(result.items.every(t=>t.subject==='Física'&&!t.level.startsWith('Avançado')));
  assert.equal(C.normalizePreferences({subject:'História',goal:'inventado',limit:10000}).subject,'');
  assert.equal(C.normalizePreferences({subject:'História',goal:'inventado',limit:10000}).goal,'');
  assert.equal(C.normalizePreferences({limit:10000}).limit,24);
});
check('A known overdue question is explained and linked before a new subject in the same discipline',()=>{
  const result=run({topics:[topic('t_1'),topic('t_2')],questionBank:[question('q_2','t_2')],questionRecords:{q_2:record({nextReview:'2026-12-01'})}});
  assert.equal(result.items[0].topicId,'t_2');assert.equal(result.items[0].kind,'overdue');assert.equal(result.items[0].questionId,'q_2');assert.equal(result.items[0].action,'question');
  assert.match(result.items[0].reason,/revisão vencida/);assert.equal(result.summary.dueTopics,1);assert.equal(result.summary.dueQuestions,1);
});
check('Due today, current errors and unfinished real study are distinct recommendation reasons',()=>{
  const result=run({topics:[topic('t_1'),topic('t_2'),topic('t_3','Matemática',{horasEstudadas:0.5,status:'Estudando'})],
    questionBank:[question('q_today','t_1'),question('q_wrong','t_2')],questionRecords:{q_today:record({nextReview:TODAY}),q_wrong:record({lastCorrect:false})}});
  assert.equal(kind(result,'t_1'),'due');assert.equal(kind(result,'t_2'),'errors');assert.equal(kind(result,'t_3'),'continue');
  assert.equal(result.summary.historyTopics,3);assert.equal(result.summary.inProgressTopics,3);
});
check('A single-subject backlog does not hide the other available disciplines',()=>{
  const ts=Array.from({length:12},(_,i)=>topic('t_'+(i+1),'Matemática'));
  ts.push(topic('t_122','Física'),topic('t_207','Química'),topic('t_260','Biologia'));
  const qs=ts.slice(0,12).map(t=>question('q_'+t.id,t.id)), rs=Object.fromEntries(qs.map(q=>[q.id,record({nextReview:'2026-12-01'})]));
  const result=run({topics:ts,questionBank:qs,questionRecords:rs,preferences:{limit:4}});
  assert.equal(result.items[0].kind,'overdue');assert.equal(result.summary.subjectsCovered,4);assert.equal(result.items.length,4);
});
check('Unstarted advanced topics wait behind unfinished foundational levels',()=>{
  const ts=[topic('t_1'),topic('t_2','Matemática',{nivel:'Básico (Ensino Médio)'}),topic('t_3','Matemática',{nivel:'Intermediário'}),topic('t_4','Matemática',{nivel:'Avançado (ITA/IME)',foco:'ITA/IME'})];
  const result=run({topics:ts,preferences:{goal:'ITA/IME'}});
  assert.equal(result.items.length,1);assert.equal(result.items[0].topicId,'t_1');assert.equal(result.summary.heldTopics,3);
});
check('A due review of an already worked advanced topic remains accessible while new advanced starts wait',()=>{
  const ts=[topic('t_1'),topic('t_2','Matemática',{nivel:'Avançado (ITA/IME)'}),topic('t_3','Matemática',{nivel:'Avançado (ITA/IME)'})];
  const result=run({topics:ts,questionBank:[question('q_adv','t_2')],questionRecords:{q_adv:record({nextReview:'2026-12-01'})}});
  assert.equal(result.items[0].topicId,'t_2');assert.equal(result.items[0].kind,'overdue');assert.ok(!result.items.some(t=>t.topicId==='t_3'));
});
check('Completing the lower recorded levels makes the next level eligible without changing its status',()=>{
  const ts=[topic('t_1','Matemática',{status:'Dominado'}),topic('t_2','Matemática',{nivel:'Básico (Ensino Médio)',status:'Dominado'}),topic('t_3','Matemática',{nivel:'Intermediário'})];
  const result=run({topics:ts});assert.equal(result.items[0].topicId,'t_3');assert.equal(result.items[0].kind,'next');assert.equal(ts[2].status,'Não iniciado');
});
check('Recent successful corrections can remove reinforcement priority without rewriting initial accuracy',()=>{
  const ts=[topic('t_1','Matemática',{status:'Revisar',exercicios:10,acertos:1})],qs=[1,2,3].map(i=>question('q_'+i,'t_1'));
  const rs=Object.fromEntries(qs.map(q=>[q.id,record({attempts:2,firstCorrect:false,lastCorrect:true})]));
  const result=run({topics:ts,questionBank:qs,questionRecords:rs});
  assert.equal(result.items[0].kind,'maintenance');assert.equal(result.summary.wrongTopics,0);assert.equal(result.items[0].metrics.practiceReady,true);
  assert.equal(result.items[0].metrics.recordedAccuracy,0.1);assert.equal(result.items[0].metrics.recentAccuracy,1);assert.equal(ts[0].acertos,1);assert.equal(ts[0].status,'Revisar');
});
check('Completing the available questions moves suggestions beyond the first studying topics without marking mastery',()=>{
  const ts=clone(topics),qs=bank.filter(q=>['t_1','t_2'].includes(q.topicId)),rs=Object.fromEntries(qs.map(q=>[q.id,record({lastCorrect:true})]));
  ts.filter(t=>['t_1','t_2'].includes(t.id)).forEach(t=>{t.status='Estudando';t.exercicios=5;t.acertos=5;});
  const snapshot=JSON.stringify(ts),result=run({topics:ts,questionBank:bank,questionRecords:rs,preferences:{subject:'Matemática',limit:1}});
  assert.equal(result.items[0].topicId,'t_3');assert.equal(result.items[0].kind,'foundation');assert.equal(result.summary.practiceReadyTopics,2);
  assert.equal(result.summary.dominatedTopics,0);assert.equal(JSON.stringify(ts),snapshot);
});
check('Repeated success on only one distinct question does not release the next recommendation',()=>{
  const ts=[topic('t_1','Matemática',{status:'Estudando'}),topic('t_2'),topic('t_3','Matemática',{nivel:'Básico (Ensino Médio)'})];
  const result=run({topics:ts,questionBank:[question('q_1','t_1')],questionRecords:{q_1:record({attempts:50,lastCorrect:true})},preferences:{limit:1}});
  assert.equal(result.items[0].topicId,'t_1');assert.equal(result.items[0].kind,'continue');assert.equal(result.summary.practiceReadyTopics,0);
  assert.equal(result.summary.heldTopics,1);assert.equal(ts[0].status,'Estudando');
});
check('Sufficient practice across a lower level opens exploration of the next level, and overdue work regains priority',()=>{
  const ts=[topic('t_1','Matemática',{status:'Estudando'}),topic('t_2','Matemática',{status:'Estudando'}),topic('t_3','Matemática',{nivel:'Básico (Ensino Médio)'})];
  const qs=['t_1','t_2'].flatMap(tid=>[1,2,3].map(i=>question('q_'+tid+'_'+i,tid))),rs=Object.fromEntries(qs.map(q=>[q.id,record({lastCorrect:true})]));
  const result=run({topics:ts,questionBank:qs,questionRecords:rs,preferences:{limit:1}});
  assert.equal(result.items[0].topicId,'t_3');assert.equal(result.summary.heldTopics,0);assert.equal(result.summary.practiceReadyTopics,2);assert.equal(result.summary.dominatedTopics,0);
  rs.q_t_1_1.nextReview='2026-12-01';
  const due=run({topics:ts,questionBank:qs,questionRecords:rs,preferences:{limit:1}});
  assert.equal(due.items[0].topicId,'t_1');assert.equal(due.items[0].kind,'overdue');assert.equal(due.summary.practiceReadyTopics,1);assert.equal(due.summary.heldTopics,1);
  assert.equal(ts[0].status,'Estudando');assert.equal(ts[1].status,'Estudando');assert.equal(ts[2].status,'Não iniciado');
});
check('Undated or future-dated successful records cannot silently open a higher level',()=>{
  const ts=[topic('t_1','Matemática',{status:'Estudando'}),topic('t_2','Matemática',{nivel:'Básico (Ensino Médio)'})],qs=[1,2,3].map(i=>question('q_'+i,'t_1'));
  for(const dates of [{lastDay:'',nextReview:''},{lastDay:'2026-12-08',nextReview:'2026-12-09'},{lastDay:'2026-12-06',nextReview:''}]){
    const rs=Object.fromEntries(qs.map(q=>[q.id,record({lastCorrect:true,...dates})])),result=run({topics:ts,questionBank:qs,questionRecords:rs});
    assert.equal(result.summary.practiceReadyTopics,0);assert.equal(result.summary.heldTopics,1);assert.equal(result.items[0].kind,'continue');
  }
});
check('Low manual accuracy needs sufficient evidence, while an explicit unresolved error remains actionable',()=>{
  const a=run({topics:[topic('t_1','Matemática',{exercicios:1,acertos:0})]});assert.equal(a.items[0].kind,'continue');
  const b=run({topics:[topic('t_1','Matemática',{exercicios:10,acertos:2})]});assert.equal(b.items[0].kind,'errors');assert.match(b.items[0].reason,/20%/);
  const c=run({topics:[topic('t_1','Matemática',{erros:[{desc:'Confundi as unidades',resolvedAt:''}]})]});assert.equal(c.items[0].kind,'errors');assert.match(c.items[0].reason,/caderno de erros/);
});
check('Resolved errors and favorites or notes without attempts do not manufacture review or performance history',()=>{
  const result=run({topics:[topic('t_1','Matemática',{erros:[{desc:'Já revisado',resolvedAt:TODAY}]})],questionBank:[question('q_note','t_1')],
    questionRecords:{q_note:{attempts:0,favorite:true,notes:'Rascunho',lastCorrect:false,nextReview:'2026-01-01'},orphan:record({lastCorrect:false,nextReview:'2026-01-01'})}});
  assert.equal(result.basis.kind,'initial');assert.equal(result.summary.historyTopics,0);assert.equal(result.summary.dueQuestions,0);assert.equal(result.summary.wrongTopics,0);
});
check('Recorded topic review dates are supported without depending on computed topic fields',()=>{
  const result=run({topics:[topic('t_1','Matemática',{status:'Dominado',ultimaRevisao:'2026-11-01',exercicios:10,acertos:10})],config:{revisaoDias:{meta:30}}});
  assert.equal(result.items[0].kind,'overdue');assert.equal(result.items[0].metrics.nextReview,'2026-12-01');
  const noRecord=run({topics:[topic('t_1','Matemática',{proximaRevisao:'2026-01-01',situacaoRevisao:'Atrasada'})]});assert.equal(noRecord.summary.dueTopics,0);
});
check('Invalid dates never create calendar urgency or silently fall back to the execution clock',()=>{
  const result=C.build({today:'2026-02-30',topics:[topic('t_1','Matemática',{ultimaRevisao:'bad',proximaRevisao:'2026-01-01'})],questionBank:[question('q_bad','t_1')],questionRecords:{q_bad:record({nextReview:'2026-02-30'})}});
  assert.equal(result.summary.dateAvailable,false);assert.equal(result.summary.dueTopics,0);assert.equal(result.summary.dueQuestions,0);
});
check('A fully mastered catalog is labeled maintenance and never marked incomplete to create a plan',()=>{
  const ts=topics.map(t=>({...t,status:'Dominado'}));const result=run({topics:ts,questionBank:bank});
  assert.equal(result.basis.kind,'maintenance');assert.equal(result.summary.dominatedTopics,321);assert.equal(result.summary.historyTopics,0);
  assert.equal(result.summary.subjectsCovered,4);assert.ok(result.items.every(t=>t.kind==='maintenance'&&t.action==='questions'));
});
check('Malformed, duplicate and out-of-curriculum records are bounded and empty input is handled',()=>{
  const result=run({topics:[null,{},topic('bad id'),topic('t_1'),topic('t_1'),topic('t_human','História'),topic('t_2','Física',{horasEstudadas:'NaN',exercicios:-3,acertos:Infinity})],
    questionBank:[null,question('q_1','missing'),question('q_2','t_2'),question('q_2','t_2')],questionRecords:{q_2:{attempts:'invalid',lastCorrect:false,nextReview:TODAY}},preferences:{subject:['Física'],goal:{},limit:-100}});
  assert.equal(result.summary.totalTopics,2);assert.equal(result.summary.historyTopics,0);assert.equal(result.summary.dueTopics,0);
  assert.equal(C.build().basis.kind,'empty');assert.equal(C.build(null).items.length,0);assert.equal(result.items.length,2);assert.ok(result.items.every(t=>t.metrics.studyHours===0&&t.metrics.exerciseCount===0));
});
check('Repeated computation and output edits cannot mutate a frozen learner state or canonical content',()=>{
  const input=frozen({today:TODAY,topics:clone(topics),questionBank:clone(bank),questionRecords:{},config:{provaAlvo:'ITA/IME'},preferences:{}});
  const before=JSON.stringify(input),a=C.build(input),b=C.build(input);
  assert.equal(JSON.stringify(a),JSON.stringify(b));a.items[0].title='Edited output';a.items[0].metrics.studyHours=999;
  assert.equal(JSON.stringify(input),before);assert.equal(input.topics[0].status,topics[0].status);
});

const canonical = run({topics,questionBank:bank});
const report={status:errors.length?'failed':'passed',environment:'Node.js VM; pure recommendation policy, without browser layout claims',
  checkedAtDay:TODAY,passed:checks.filter(c=>c.passed).length,total:checks.length,
  canonical:{topics:canonical.summary.totalTopics,questions:bank.length,initialSuggestionIds:canonical.items.map(t=>t.topicId),initialHistoryTopics:canonical.summary.historyTopics,subjectsCovered:canonical.summary.subjectsCovered},
  decisions:['Only explicit preferences select a subject or goal. Config defaults and optional flags do not select a route.',
    'A view computes suggestions without saving preferences, status, hours, answers or a chosen plan.',
    'Due question reviews, unresolved mistakes and real study activity determine the reasons displayed.',
    'A new subject waits behind lower levels without either marked mastery or sufficient current practice; a previously worked advanced subject can still be reviewed.',
    'One subject per selection round prevents a large single-subject backlog from hiding all other disciplines.',
    'At least three recent known answers can update reinforcement priority while preserving the first-answer totals.',
    'At least three distinct current results at the configured target, with valid future reviews and no pending errors, release further exploration without changing mastery, hours or status. One repeatedly answered question does not qualify.',
    'A catalog marked mastered produces explicitly optional maintenance; those statuses alone do not count as activity history.'],checks,errors};
fs.writeFileSync(path.join(ROOT,'review/study_route_core_validation.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));if(errors.length)process.exitCode=1;
