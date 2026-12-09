/* New panel (prototype v2, approved 08/12/2026) in the shipped page:
   first-day conversation, the real planner's day plan, XP from the shared
   done map, "como foi" feedback turned into a reinforcement, week review,
   trail cycles, side tutor and the saved state. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {makeContext,Evt}=require('./dom_harness');
const ROOT=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(ROOT,'Exatas_Labs_Questoes_Integradas.html'),'utf8');
const checks=[];
async function check(name,fn){try{await fn();checks.push({name,status:'passed'});console.log('OK',name);}catch(e){checks.push({name,status:'failed',error:e.message});console.log('FAIL',name,'\n',e.stack);}}
function boot(storage){
  const h=makeContext(html,storage);h.ctx.fetch=()=>{throw Error('Unexpected network request');};
  h.ctx.URL=class extends URL{static createObjectURL(blob){h.blob=blob;return 'blob:t';}static revokeObjectURL(){}};
  vm.createContext(h.ctx);let i=0;
  for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],h.ctx,{timeout:30000,filename:'s'+i++});
  h.q=s=>h.document.querySelector(s);h.tick=k=>[...h.document.querySelectorAll('[data-np-tick]')].find(b=>b.dataset.npTick===k);h.qa=s=>h.document.querySelectorAll(s);
  h.fire=(n,t='click')=>{assert.ok(n,'control exists');n.dispatchEvent(new Evt(t,{bubbles:true}));};
  h.saved=async()=>{h.fire(h.document.getElementById('btnExportJSON'));return JSON.parse(await h.blob.text());};
  return h;
}

(async()=>{
  let storage;
  await check('Painel opens with the tutor conversation, the trail and the old overview kept below',async()=>{
    const h=boot();
    h.ctx.window.__goTab('Painel');
    assert.ok(h.q('.np-page'),'new panel rendered');
    assert.match(h.q('#npPlanTitle').textContent,/Vamos montar sua rotina/);
    assert.equal(h.qa('[data-np-onboard]').length,3,'first question offers three exams');
    assert.equal(h.qa('.np-cyc').length,5,'five cycles');
    assert.equal(h.qa('.np-day').length,7,'seven days');
    assert.ok(h.q('.np-more .lx-statline'),'previous overview still available');
    assert.ok(h.q('.np-more .ref-practice-summary'),'practice summary still available');
    assert.ok(h.q('#npFab')&&!h.q('#npFab').hidden,'side tutor button on the Painel');
    assert.ok(h.q('#mainTabs .np-focus-btn'),'focus mode in the sidebar');
  });

  await check('Four answers configure the real planner: diagnosis first, plan saved in tutorPlan',async()=>{
    const h=boot();h.ctx.window.__goTab('Painel');
    for(const a of ['ENEM e vestibulares','1 h','Todos os dias','Matemática'])h.fire(h.q(`[data-np-onboard="${a}"]`));
    assert.match(h.q('#npPlanTitle').textContent,/Plano de hoje/);
    const ticks=h.qa('[data-np-tick]');assert.ok(ticks.length>=2,'diagnosis plus planner blocks');
    assert.equal(ticks[0].dataset.npTick,'diag');assert.match(h.q('.np-step-title').textContent,/Diagnóstico de Matemática/);
    const s=await h.saved();
    assert.equal(s.tutorPlan.prefs.configured,true);assert.equal(s.tutorPlan.prefs.minutes,60);
    assert.deepEqual([...s.tutorPlan.prefs.subjects],['Matemática']);assert.equal(s.tutorPlan.prefs.days.length,7);
    assert.equal(s.tutorPlan.prefs.goal,'ENEM + Vestibulares');
    assert.equal(s.novoPainel.answers.subject,'Matemática');
    storage=new Map(h.map);
  });

  await check('Ticking gives XP, asks how it went, and "Difícil" becomes a reinforcement',async()=>{
    const h=boot(new Map(storage));h.ctx.window.__goTab('Painel');
    h.fire(h.q('[data-np-tick="diag"]'));
    assert.equal(h.q('[data-np-tick="diag"]').getAttribute('aria-pressed'),'true');
    assert.match(h.q('.np-ring-label b').textContent,/^50$/,'diagnosis is worth 50 XP');
    assert.equal(h.qa('[data-np-feel]').length,3,'feedback choices');
    const second=h.qa('[data-np-tick]')[1];const key=second.dataset.npTick,topicId=key.split(':')[1];
    h.fire(h.q('[data-np-feel="No ponto"]'));
    h.fire(h.tick(key));h.fire(h.q('[data-np-feel="Difícil"]'));
    let s=await h.saved();
    assert.equal(s.novoPainel.diag.length,10);
    assert.ok(Object.values(s.tutorPlan.done).flat().includes(key),'block shares the Tutor tab done map');
    assert.deepEqual(s.novoPainel.log.map(l=>l.feeling),['No ponto','Difícil']);
    assert.equal(s.novoPainel.log[1].topicId,topicId);
    assert.ok(s.novoPainel.record>=1,'record starts with the first day');
    h.fire(h.tick(key));
    s=await h.saved();assert.ok(!Object.values(s.tutorPlan.done).flat().includes(key),'untick removes the block');
    h.fire(h.q('[data-np-tab="semana"]'));
    assert.ok(h.q('.np-review'),'week review');assert.match(h.q('.np-review').textContent,/difícil/i);
    assert.ok([...h.qa('[data-np-theory]')].find(b=>b.dataset.npTheory===topicId),'hard topic can be reopened');
    h.fire(h.q('[data-np-tab="trilha"]'));
    assert.equal(h.qa('.np-path .np-card').length,5);assert.equal(h.qa('.np-path .is-now').length,1);
    storage=new Map(h.map);
  });

  await check('The reinforcement for a hard topic enters the next study day plan',async()=>{
    const h=boot(new Map(storage));
    const s=JSON.parse(h.map.get([...h.map.keys()].find(k=>{try{return 'novoPainel' in JSON.parse(h.map.get(k));}catch{return false;}})));
    const hard=s.novoPainel.log.find(l=>l.feeling==='Difícil').topicId;
    const items=h.ctx.window.NPPlanBridge.feedbackToRouteItems(s.novoPainel.log);
    assert.deepEqual(JSON.parse(JSON.stringify(items)),[{kind:'errors',topicId:hard}]);
  });

  await check('Side tutor mounts the real tutor and steps aside on the Tutor and Labs tabs',async()=>{
    const h=boot(new Map(storage));h.ctx.window.__goTab('Painel');
    h.fire(h.q('#npFab'));
    assert.equal(h.q('#npDock').hidden,false);assert.ok(h.q('#npDockBody #tutorRoot'),'real tutor workspace');
    assert.ok(h.qa('#npDockTopic option').length>=1);
    h.ctx.window.__goTab('Tutor');
    assert.equal(h.q('#npDock').hidden,true,'dock closes where the page has its own tutor');
    assert.equal(h.q('#npFab').hidden,true);
    h.ctx.window.__goTab('Painel');assert.equal(h.q('#npFab').hidden,false);
  });

  await check('Focus mode shows the next task and completing it ticks the task',async()=>{
    const h=boot(new Map(storage));h.ctx.window.__goTab('Painel');
    h.fire(h.q('[data-np-tab="hoje"]'));
    const next=[...h.qa('[data-np-tick]')].find(b=>b.getAttribute('aria-pressed')!=='true');
    h.fire(h.q('.np-plan [data-np-action="focus"]'));
    assert.equal(h.q('#npFocus').hidden,false);assert.match(h.q('#npClock').textContent,/^\d\d:\d\d$/);
    h.fire(h.q('[data-np-action="focus-done"]'));
    assert.equal(h.q('#npFocus').hidden,true);
    assert.equal(h.tick(next.dataset.npTick).getAttribute('aria-pressed'),'true');
  });

  await check('Each subject page opens with its module grid, and a module filters the trail below',async()=>{
    const h=boot(new Map(storage));h.ctx.window.__goTab('Física');
    const cards=h.qa('[data-np-module]');assert.ok(cards.length>5,'module cards');
    assert.ok(h.q('.np-subject-modules .np-module-cycle').textContent.length>0,'cycle tag');
    const name=cards[1].dataset.npModule;h.fire(cards[1]);
    const again=[...h.qa('[data-np-module]')].find(b=>b.dataset.npModule===name);
    assert.equal(again.getAttribute('aria-pressed'),'true');
    assert.ok([...h.qa('.lx-module h3')].every(x=>x.textContent===name),'trail shows only that module');
    h.fire(again);assert.ok(h.qa('.lx-module').length>1,'second click clears the filter');
  });

  await check('No import or export control is brought back by the new panel',async()=>{
    const h=boot(new Map(storage));h.ctx.window.__goTab('Painel');
    assert.ok(!/export|import|backup/i.test(h.q('.np-page').textContent.replace(h.q('.np-more').textContent,'')));
    assert.ok(!/[Ee]xportar|[Ii]mportar/.test(h.q('#npDock')?.textContent||''));
  });

  await check('Gamificação: XP, níveis, ofensiva, conquistas, missões e mapa de progresso no Painel',async()=>{
    const h=boot();
    const G=h.ctx.window.ExatasGamificacao;
    assert.ok(G,'ExatasGamificacao disponível');
    assert.equal(G.levelOf(0),1);
    assert.equal(G.levelOf(249),1);
    assert.equal(G.levelOf(250),2);
    assert.equal(G.levelOf(500),3);
    const norm=G.normalize({xp:-50,ofensiva:3,recorde:1,ultimoDia:'invalido',conquistas:['primeira_questao','fake']});
    assert.equal(norm.xp,0);assert.equal(norm.nivel,1);assert.equal(norm.recorde,3);assert.equal(norm.ultimoDia,'');
    assert.deepEqual([...norm.conquistas],['primeira_questao']);

    const simState={
      questions:{records:{q1:{attempts:1,correct:true,lastAnsweredAt:'2026-12-09T12:00:00Z'},q2:{attempts:1,correct:false,lastAnsweredAt:'2026-12-09T12:05:00Z'}},sessions:[{exam:true,finishedAt:'2026-12-09T12:10:00Z'}]},
      labs:{records:{t_1:{completed:true,completedAt:'2026-12-09T12:15:00Z'}}},
      estudoPlus:{cards:{t_1:{reps:2,last:'2026-12-09',due:'2026-12-12'}}},
      studyLog:[{date:'2026-12-09',hours:0.5}],
      tutorPlan:{done:{}},
      config:{horasSemana:10}
    };
    const res=G.collectStats(simState,{today:'2026-12-09',monday:'2026-12-07'});
    // 1 certa (10) + 1 feita errada (3) + 1 lab (30) + 2 revisões (10) + 3 missões do dia completas (lab, foco, revisão = 60) = 113 XP
    assert.equal(res.gamificacao.xp,113);
    assert.equal(res.gamificacao.nivel,1);
    assert.ok(res.gamificacao.conquistas.includes('primeira_questao'));
    assert.ok(res.gamificacao.conquistas.includes('primeiro_simulado'));

    h.ctx.window.__goTab('Painel');
    assert.ok(h.q('.ex-status-strip'),'faixa de status escura no topo');
    assert.ok(h.q('.ex-missions'),'bloco de missões');
    assert.equal(h.qa('.ex-mission').length,4,'4 missões visíveis');
    h.fire(h.q('[data-ex-mission-tab="semana"]'));
    assert.equal(h.q('[data-ex-mission-tab="semana"]').getAttribute('aria-pressed'),'true');
    assert.ok(h.q('.ex-kpi-grid .ex-acc-ring'),'anel de acertos nos indicadores');
    assert.equal(h.qa('.ex-progress-map .ex-subj-card').length,4,'4 disciplinas no mapa de progresso');
    h.ctx.window.__goTab('Configurações');
    assert.ok(h.q('#appMain h1'),'Preferências possui h1');
  });

  const passed=checks.filter(c=>c.status==='passed').length;
  console.log(JSON.stringify({status:passed===checks.length?'passed':'failed',passed,total:checks.length}));
  if(passed!==checks.length)process.exitCode=1;
})();
