/* Tutor tab planner: pure core rules plus the shipped tab in a deterministic DOM. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {makeContext,Evt}=require('./dom_harness');
const ROOT=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(ROOT,'Exatas_Labs_Questoes_Integradas.html'),'utf8');
const checks=[];
async function check(name,fn){try{await fn();checks.push({name,status:'passed'});console.log('OK',name);}catch(e){checks.push({name,status:'failed',error:e.message});console.log('FAIL',name,'\n',e.stack);}}

const core={window:{}};vm.createContext(core);
vm.runInContext(fs.readFileSync(path.join(ROOT,'src/tutor_plan_core.js'),'utf8'),core);
const P=core.window.ExatasTutorPlan,plain=x=>JSON.parse(JSON.stringify(x));
const topic=(id,subject,title,extra={})=>({id,subject,title,module:extra.module||'M',levelRank:extra.levelRank??1,status:extra.status||'Não iniciado',order:Number(id.slice(2)),hasLab:extra.hasLab!==false,prerequisites:extra.prerequisites||[]});
const catalog=[
  topic('t_1','Matemática','Frações'),
  topic('t_2','Matemática','Plano cartesiano',{prerequisites:['t_1']}),
  topic('t_3','Matemática','Função afim',{prerequisites:['t_2']}),
  topic('t_4','Matemática','Função quadrática',{prerequisites:['t_3']}),
  topic('t_5','Física','Movimento uniforme',{module:'Cinemática'}),
  topic('t_6','Física','Leis de Newton',{module:'Dinâmica',levelRank:3}),
  topic('t_7','Química','Modelos atômicos',{hasLab:false}),
  topic('t_8','Biologia','Organelas celulares',{status:'Dominado'})
];
const TODAY='2026-12-08';// Tuesday

(async()=>{
  await check('Preferences are normalized and unknown topics, days and minutes are rejected',async()=>{
    const p=P.normalizePrefs({subjects:['Física','Física','Alquimia'],topics:['t_1','nope','t_1','<x>'],minutes:999,days:[9,'2',2,0],goal:'Olimpíada',wish:'  quero   aprender '+'x'.repeat(400),configured:'yes'},new Set(['t_1']));
    assert.deepEqual(plain(p.subjects),['Física']);assert.deepEqual(plain(p.topics),['t_1']);assert.equal(p.minutes,60);
    assert.deepEqual(plain(p.days),[0,2]);assert.equal(p.goal,'');assert.equal(p.wish.length,300);assert.equal(p.configured,false);
    assert.deepEqual(plain(P.normalizePrefs({}).days),[1,2,3,4,5]);
    const many=P.normalizePrefs({topics:Array.from({length:20},(_,i)=>'t_'+i)});assert.equal(many.topics.length,P.maxTopics);
  });
  await check('Free text finds catalog topics, including everyday names and plurals',async()=>{
    assert.equal(P.searchTopics(catalog,'funções do primeiro grau')[0].id,'t_3');
    assert.equal(P.searchTopics(catalog,'átomos')[0].id,'t_7');
    assert.equal(P.searchTopics(catalog,'movimento',{subjects:['Matemática']}).length,0);
    assert.equal(P.searchTopics(catalog,'de para com').length,0);
  });
  await check('Chosen topics come after unfinished direct prerequisites, split into theory, lab and questions',async()=>{
    const plan=P.build({catalog,prefs:{configured:true,topics:['t_3'],subjects:['Matemática'],minutes:60,days:[2]},today:TODAY});
    const first=plan.days[0];assert.equal(first.isToday,true);assert.equal(first.study,true);
    assert.deepEqual(plain(first.blocks.map(b=>b.key)),['theory:t_2','lab:t_2','questions:t_2']);
    assert.match(first.blocks[0].reason,/Base necessária para “Função afim”/);
    assert.ok(plan.days.every(d=>d.study===(d.weekday==='Terça')));
    assert.ok(!plan.days.flatMap(d=>d.blocks).some(b=>b.topicId==='t_1'),'only direct prerequisites');
    assert.ok(plan.days.every(d=>d.minutes<=60));
    const spaced=P.build({catalog,prefs:{configured:true,topics:['t_3'],subjects:['Matemática'],minutes:60,days:[2,3,4]},today:TODAY});
    const recall=spaced.days.find(d=>d.blocks.some(b=>b.key==='recall:t_2'));assert.equal(recall.date,'2026-12-10','two study days later');
  });
  await check('Mastered topics, missing labs, subject and goal filters are respected',async()=>{
    const plan=P.build({catalog,prefs:{configured:true,minutes:180,days:[0,1,2,3,4,5,6],goal:'ENEM'},today:TODAY});
    const keys=plan.days.flatMap(d=>d.blocks.map(b=>b.key));
    assert.ok(!keys.some(k=>k.endsWith(':t_8')),'mastered topic skipped');
    assert.ok(!keys.includes('lab:t_7')&&keys.includes('theory:t_7'),'no lab block without a Lab');
    assert.ok(!keys.some(k=>k.endsWith(':t_6')),'ITA/IME level excluded from ENEM');
    const physics=P.build({catalog,prefs:{configured:true,subjects:['Física'],minutes:180,days:[2]},today:TODAY});
    assert.ok(physics.days[0].blocks.every(b=>b.subject==='Física'));
  });
  await check('Reviews from the route come first and are capped to about a third of the day',async()=>{
    const routeItems=['t_1','t_2','t_5','t_7'].map(topicId=>({topicId,kind:'due',questionId:'q_'+topicId}));
    const plan=P.build({catalog,routeItems,prefs:{configured:true,minutes:60,days:[2]},today:TODAY});
    const b=plan.days[0].blocks;assert.equal(b[0].kind,'review');assert.equal(b[0].questionId,'q_t_1');
    assert.equal(b.filter(x=>x.kind==='review').length,1);assert.ok(b.some(x=>x.kind==='theory'));
  });
  await check('Completed blocks stay checked today and leave the plan on later days',async()=>{
    let done=P.toggleDone({},TODAY,'theory:t_2',true);done=P.toggleDone(done,TODAY,'bad key',true);
    assert.deepEqual(JSON.parse(JSON.stringify(done)),{[TODAY]:['theory:t_2']});
    const sameDay=P.build({catalog,prefs:{configured:true,topics:['t_3'],subjects:['Matemática'],minutes:60,days:[2,3]},today:TODAY,done});
    assert.equal(sameDay.days[0].blocks[0].done,true);
    const tomorrow=P.build({catalog,prefs:{configured:true,topics:['t_3'],subjects:['Matemática'],minutes:60,days:[2,3]},today:'2026-12-09',done});
    assert.ok(!tomorrow.days.flatMap(d=>d.blocks).some(b=>b.key==='theory:t_2'));
    assert.deepEqual(JSON.parse(JSON.stringify(P.normalizeDone({'2025-01-01':['theory:t_1'],'nope':['x']},TODAY))),{});
    assert.deepEqual(JSON.parse(JSON.stringify(P.toggleDone(done,TODAY,'theory:t_2',false))),{});
  });

  await check('Shipped Tutor tab: onboarding builds a saved plan, blocks open study areas, backup keeps it',async()=>{
    const h=makeContext(html);h.ctx.fetch=()=>{throw Error('Unexpected network request');};
    h.ctx.URL=class extends URL{static createObjectURL(blob){h.blob=blob;return 'blob:t';}static revokeObjectURL(){}};
    vm.createContext(h.ctx);let i=0;
    for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],h.ctx,{timeout:30000,filename:'s'+i++});
    const $=id=>h.document.getElementById(id),fire=(n,t='click')=>{assert.ok(n,'control exists');n.dispatchEvent(new Evt(t,{bubbles:true}));};
    const navBtn=h.document.querySelector('[data-tab="Tutor"]');assert.ok(navBtn,'Tutor tab in navigation');
    fire(navBtn);assert.ok($('tpForm'),'onboarding form');
    $('tpWish').value='funções do primeiro grau';fire($('tpWish'),'input');
    const add=h.document.querySelector('#tpSuggest [data-tp-add]');assert.ok(add,'suggestions shown');fire(add);
    assert.equal(h.document.querySelectorAll('.tp-chosen li').length,1);
    fire(h.document.querySelector('[data-tp-minutes="90"]'));fire(h.document.querySelector('[data-tp-subject="Matemática"]'));
    fire($('tpForm'),'submit');
    assert.ok(!$('tpForm'),'form closed after saving');
    assert.ok(h.document.querySelectorAll('.tp-day-col').length===7,'seven-day grid');
    const blocks=h.document.querySelectorAll('.tp-today .tp-block');
    if(blocks.length){
      const box=h.document.querySelector('[data-tp-done]');box.checked=true;fire(box,'change');
      assert.equal(h.document.querySelector(`[data-tp-done="${box.dataset.tpDone}"]`).checked,true);
    }
    assert.ok($('tutorChatRoot').querySelector('#tutorRoot'),'tutor chat embedded');
    fire($('btnExportJSON'));const saved=JSON.parse(await h.blob.text());
    assert.equal(saved.tutorPlan.prefs.configured,true);assert.equal(saved.tutorPlan.prefs.minutes,90);
    assert.deepEqual([...saved.tutorPlan.prefs.subjects],['Matemática']);assert.equal(saved.tutorPlan.prefs.topics.length,1);
    const opener=h.document.querySelector('[data-tp-open="lab"]')||h.document.querySelector('[data-tp-open]');
    if(opener){fire(opener);assert.notEqual(h.document.getElementById('lxCurrentPage').textContent,'Tutor IA');}
  });

  const passed=checks.filter(c=>c.status==='passed').length;
  console.log(JSON.stringify({status:passed===checks.length?'passed':'failed',passed,total:checks.length}));
  if(passed!==checks.length)process.exitCode=1;
})();
