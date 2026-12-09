/* Exercise all available expanded Labs and verify scientific outputs remain intact. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {makeContext,Evt}=require('./dom_harness');
const ROOT=path.resolve(__dirname,'..'),draft=process.argv.includes('--draft');
const html=fs.readFileSync(path.join(ROOT,draft?'Exatas_Labs_Questoes_Rascunho.html':'Exatas_Labs_Questoes_Integradas.html'),'utf8');
const h=makeContext(html),w=h.ctx,d=h.document,$=id=>d.getElementById(id),errors=[],logs=[],results=[];
w.console={...console,error:(...a)=>logs.push(a.map(String).join(' '))};vm.createContext(w);
for(const s of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(s[1],w,{timeout:30000});
const plain=x=>JSON.parse(JSON.stringify(x)),defaults=s=>Object.fromEntries(s.controls.map(c=>[c.key,c.value]));
function readParams(s){return Object.fromEntries(s.controls.map(c=>{const value=$('labControl_'+c.key).value;return [c.key,c.type==='select'?c.options.find(o=>String(o.value)===value)?.value:Number(value)];}));}
function input(c,value){const e=$('labControl_'+c.key);e.value=String(value);e.dispatchEvent(new Evt(c.type==='select'?'change':'input'));}
function candidateStates(s){const base=defaults(s),out=[base];for(const preset of s.presets||[])out.push({...base,...preset.values});for(const c of s.controls)for(const value of c.type==='select'?c.options.map(o=>o.value):[c.min,c.max])out.push({...base,[c.key]:value});return out;}
function assertOutput(r,label){assert.ok(r&&r.metrics?.length,label+' metrics');for(const m of r.metrics)if(typeof m.value==='number')assert.ok(Number.isFinite(m.value),label+' '+m.label);assert.equal(typeof r.explanation,'string',label+' interpretation');}
let preservedStates=0,missionWitnesses=0,changedControls=0,sharedQuestions=0,plots=0;
for(const t of w.EXATAS_TOPICS){if(!w.LABS30[t.id]){if(!draft)errors.push({id:t.id,error:'Missing expanded Lab'});continue;}try{
 const spec=w.LABS30[t.id],base=w.EXATAS_LABS[t.id],expanded=!w.ORIGINAL_VISUAL_IDS.includes(t.id);
 w.__openLab(t.id);assert.equal(d.querySelector('.v-heading .lab-heading').textContent,t.topico);assert.ok($('vScene').querySelector('svg'),t.id+' visual scene');assert.ok($('labResults').children.length);assert.ok($('vQuestionBank'));
 assert.equal(spec.questions.length,3);assert.equal(w.LAB_QUESTION_IDS[t.id].length,3);
 for(const name of ['lesson','worked','practice','experiment']){$('vTab_'+name).click();assert.equal($('vPanel_'+name).hidden,false);assert.equal($('vTab_'+name).disabled,false);}
 $('vTab_worked').click();$('vWorkedAll').click();assert.equal($('vWorkedConclusion').hidden,false);$('vTab_experiment').click();
 const p=readParams(spec),c=spec.controls.find(c=>(!c.enabled||c.enabled(p))&&(c.type==='select'?c.options.length>1:c.max>c.min));assert.ok(c);
 const value=c.type==='select'?c.options.find(o=>o.value!==p[c.key]).value:p[c.key]===c.max?c.min:c.max;input(c,value);assert.equal(readParams(spec)[c.key],value);$('vUndo').click();assert.equal(readParams(spec)[c.key],p[c.key]);$('vRedo').click();assert.equal(readParams(spec)[c.key],value);changedControls++;
 $('labSnapshot').click();assert.equal($('labComparison').hidden,false);
 if(expanded){
  assert.ok(d.querySelector('.v-investigation'));assert.ok($('vScene').querySelector('[data-set-key]'));
  const candidates=candidateStates(base);
  for(const params of candidates){const got=spec.compute(params),expected=base.compute(params);assertOutput(got,t.id);assert.deepEqual(plain(got.metrics),plain(expected.metrics),t.id+' scientific metrics');assert.deepEqual(plain(got.table||null),plain(expected.table||null));assert.equal(got.explanation,expected.explanation);const drawing=spec.draw(params,got);assert.ok(drawing.includes('<svg'));assert.equal(/(?:NaN|Infinity|undefined)/.test(drawing),false,t.id+' invalid SVG numeric output');preservedStates++;}
  for(let i=0;i<3;i++){const mission=spec.missions[i],witness=candidates.find(p=>mission.check(p));assert.ok(witness,t.id+' mission '+i+' reachable');d.querySelector('[data-vmission-start="'+i+'"]').click();for(const c of [...spec.controls.filter(c=>c.type==='select'),...spec.controls.filter(c=>c.type!=='select')])input(c,witness[c.key]);d.querySelector('[data-vmission-check="'+i+'"]').click();assert.equal($('vMissionFeedback_'+i).dataset.result,'success',t.id+' mission '+i);missionWitnesses++;}
 }
 if(spec.plot){const plot=spec.plot(readParams(spec));assert.ok(Array.isArray(plot.series));for(const series of plot.series)for(const point of series.points||[])if(point!==null)assert.ok(Array.isArray(point)&&point.length===2&&point.every(Number.isFinite),t.id+' graph point');plots++;}
 $('vTab_practice').click();for(let i=0;i<3;i++){const q=spec.questions[i],id=w.LAB_QUESTION_IDS[t.id][i],canonical=w.EXATAS_QUESTIONS.find(x=>x.id===id);assert.ok(canonical);assert.equal(q.answer,canonical.answer);d.querySelector('[data-vq="'+i+'"][data-vo="'+q.answer+'"]').click();$('vCheck_'+i).click();assert.equal($('vQuestionFeedback_'+i).dataset.result,'success');sharedQuestions++;}
 w.Labs30.flush();const stored=JSON.parse(h.map.get('simulador_estudos_vestibulares_v2_state'));assert.equal(stored.labs.records[t.id].completed,true);assert.equal(stored.topics.find(x=>x.id===t.id).horasEstudadas,0);for(const id of w.LAB_QUESTION_IDS[t.id])assert.equal(stored.questions.records[id].attempts,1);
 $('vQuestionBank').click();assert.equal($('qTopic').value,t.id);assert.ok(Number($('qResultCount').textContent.split(' ')[0])>=3);
 results.push({id:t.id,subject:t.materia,expanded,passed:true});
 }catch(e){errors.push({id:t.id,error:e.message,stack:e.stack.split('\n').slice(0,3).join('\n')});}}
w.ExatasLabs.stop();
const report={test_environment:'Node.js VM with deterministic DOM. All actual Lab handlers are exercised; no browser layout or assistive-technology assertions.',draft,labs_passed:results.length,original_specialized_labs:results.filter(r=>!r.expanded).length,expanded_labs:results.filter(r=>r.expanded).length,preserved_scientific_states:preservedStates,reachable_guided_missions:missionWitnesses,changed_controls:changedControls,shared_questions_checked:sharedQuestions,plots_checked:plots,errors,console_errors:logs};
fs.writeFileSync(path.join(ROOT,'review/expanded_labs_validation.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));if(errors.length||logs.length)process.exitCode=1;
