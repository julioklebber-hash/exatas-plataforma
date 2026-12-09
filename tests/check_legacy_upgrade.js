/* Simulate upgrading an actual pre-Questões Observatório save. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {makeContext}=require('./dom_harness');
const ROOT=path.resolve(__dirname,'..'),draft=process.argv.includes('--draft'),KEY='simulador_estudos_vestibulares_v2_state';
const oldHTML=fs.readFileSync(path.join(ROOT,'src/platform_observatorio_original.html'),'utf8'),newHTML=fs.readFileSync(path.join(ROOT,draft?'Exatas_Labs_Questoes_Rascunho.html':'Exatas_Labs_Questoes_Integradas.html'),'utf8');
const logs=[];
function boot(html,map){const h=makeContext(html,map);h.ctx.console={...console,error:(...a)=>logs.push(a.map(String).join(' '))};vm.createContext(h.ctx);for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],h.ctx,{timeout:30000});return h;}
const old=boot(oldHTML),o=old.ctx,od=old.document;
o.__openLab('t_1');od.getElementById('vTab_practice').click();
for(let i=0;i<2;i++){const q=o.LABS30.t_1.questions[i],answer=i===0?(q.answer+1)%q.options.length:q.answer;od.querySelector('[data-vq="'+i+'"][data-vo="'+answer+'"]').click();od.getElementById('vCheck_'+i).click();}
for(const id of ['t_132','t_260']){o.__openLab(id);const q=o.EXATAS_LABS[id].challenge,answer=id==='t_132'?q.answer:(q.answer+1)%q.options.length;od.querySelector('[data-answer="'+answer+'"]').click();od.getElementById('labCheck').click();}
o.ExatasLabs.stop();
const previous=JSON.parse(old.map.get(KEY));assert.equal(Object.keys(previous.labAttempts).length,4);assert.equal(previous.questions,undefined);
previous.topics.find(t=>t.id==='t_1').obs='Anotação anterior da equipe';previous.topics.find(t=>t.id==='t_1').horasEstudadas=2.5;previous.topics.find(t=>t.id==='t_1').horasTeoria=2.5;
previous.studyLog.push({id:'manual_previo',date:'2026-12-06',topicId:'t_1',materia:'Matemática',hours:2.5,type:'Teoria',exercicios:0,acertos:0});old.map.set(KEY,JSON.stringify(previous));
const upgraded=boot(newHTML,old.map),w=upgraded.ctx,d=upgraded.document,records=[];
for(const id of ['lab_t_1_visual_0','lab_t_1_visual_1','lab_t_132_challenge','lab_t_260_challenge']){
 const q=w.EXATAS_QUESTIONS.find(q=>q.id===id);w.__openQuestion(id);d.querySelector('[data-qchoice="'+q.answer+'"]').click();d.getElementById('qCheck').click();
 const current=JSON.parse(upgraded.map.get(KEY)),before=previous.topics.find(t=>t.id===q.topicId),after=current.topics.find(t=>t.id===q.topicId);
 assert.equal(after.exercicios,before.exercicios,id+' duplicate exercise credit');assert.equal(after.acertos,before.acertos,id+' first accuracy changed');assert.equal(current.questions.records[id].attempts,2);assert.equal(current.questions.records[id].lastCorrect,true);records.push(id);
}
const final=JSON.parse(upgraded.map.get(KEY)),first=final.topics.find(t=>t.id==='t_1');assert.equal(first.horasEstudadas,2.5);assert.equal(first.horasTeoria,2.5);assert.equal(first.obs,'Anotação anterior da equipe');assert.ok(final.studyLog.some(x=>x.id==='manual_previo'));assert.equal(final.questions.records.lab_t_1_visual_0.firstCorrect,false);assert.equal(final.questions.records.lab_t_260_challenge.firstCorrect,false);assert.equal(final.topics.length,321);
const report={environment:'Node.js VM with deterministic DOM, upgrading state produced by the unmodified source HTML',draft,migrated_questions:records,preserved_first_results:true,preserved_topic_totals:true,preserved_manual_hours_and_notes:true,console_errors:logs};
fs.writeFileSync(path.join(ROOT,'review/legacy_upgrade_validation.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(logs.length)process.exitCode=1;
