/* Exercise the delivered scripts and navigation; this is not browser-layout QA. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {makeContext,Evt}=require('./dom_harness');
const ROOT=path.resolve(__dirname,'..'),draft=process.argv.includes('--draft');
const html=fs.readFileSync(path.join(ROOT,draft?'Exatas_Labs_Questoes_Rascunho.html':'Exatas_Labs_Questoes_Integradas.html'),'utf8');
const KEY='simulador_estudos_vestibulares_v2_state',checks=[],errors=[];
function boot(map){
  const h=makeContext(html,map);h.downloads=[];
  h.ctx.console={...console,error:(...args)=>errors.push(args.map(String).join(' '))};
  h.ctx.FileReader=class{readAsText(file){this.onload({target:{result:file.content}});}};
  h.ctx.URL=class extends URL{static createObjectURL(blob){h.downloads.push(blob);return 'blob:study-check';}static revokeObjectURL(){}};
  vm.createContext(h.ctx);
  for(const match of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(match[1],h.ctx,{timeout:30000});
  h.$=id=>h.document.getElementById(id);h.saved=()=>JSON.parse(h.map.get(KEY));
  h.export=async()=>{h.$('btnExportJSON').click();return JSON.parse(await h.downloads.at(-1).text());};
  return h;
}
const check=(label,fn)=>{fn();checks.push(label);};
(async()=>{
  const h=boot(),w=h.ctx,d=h.document;
  const initial=await h.export();
  check('New learners have no preselected exam goal or seeded study status',()=>{assert.equal(initial.config.provaAlvo,'');assert.equal(initial.topics.length,321);assert.ok(initial.topics.every(t=>t.status==='Não iniciado'));assert.equal(h.$('headerProvaAlvo').value,'');assert.equal(h.map.get(KEY),undefined);});
  w.__goTab('Roteiro');
  check('The initial route is a balanced suggestion with no fixed stages or durations',()=>{assert.equal(d.querySelectorAll('[data-route-topic]').length,8);assert.equal(new Set(d.querySelectorAll('.sr-subject').map(el=>el.textContent)).size,4);assert.match(h.$('appMain').textContent,/ponto de partida/);assert.doesNotMatch(h.$('appMain').textContent,/Fase [1-5]|6 a 10 semanas|70%|30%/);assert.equal(h.$('srSubject').value,'');assert.equal(h.$('srGoal').value,'');});
  const afterView=await h.export();
  check('Opening the route never writes a plan, hours, selections, or progress',()=>{assert.deepEqual(afterView,initial);assert.equal(h.map.get(KEY),undefined);});
  check('A selected discipline is saved explicitly and limits the displayed suggestions',()=>{h.$('srSubject').value='Física';h.$('srSubject').dispatchEvent(new Evt('change'));assert.equal(h.saved().studyRoute.preferences.subject,'Física');assert.ok(d.querySelectorAll('.sr-subject').every(el=>el.textContent==='Física'));assert.deepEqual(h.saved().topics,initial.topics);assert.equal(h.saved().config.provaAlvo,'');});
  check('Goal options use the actual recommendation contract and clearing resets only route filters',()=>{h.$('srGoal').value='ENEM + Vestibulares';h.$('srGoal').dispatchEvent(new Evt('change'));assert.equal(h.saved().studyRoute.preferences.goal,'ENEM + Vestibulares');h.$('srClear').click();assert.equal(h.saved().studyRoute.preferences.subject,'');assert.equal(h.saved().studyRoute.preferences.goal,'');assert.equal(h.saved().config.provaAlvo,'');assert.deepEqual(h.saved().topics,initial.topics);});
  check('A recommendation opens its real Lab and the bank remains reachable from the route',()=>{const first=d.querySelector('[data-route-topic]'),id=first.dataset.routeTopic;first.querySelector('button').click();assert.equal(h.$('appMain').dataset.view,'Labs');assert.ok(h.$('vTab_experiment'));w.__goTab('Roteiro');d.querySelector('[data-route-topic]').querySelectorAll('button')[1].click();assert.equal(h.$('appMain').dataset.view,'Questões');assert.equal(h.$('qTopic').value,id);});
  const q=w.EXATAS_QUESTIONS.find(item=>item.id==='autor_t_260_conceito');
  w.__openQuestion(q.id);d.querySelector('[data-qchoice="'+((q.answer+1)%q.options.length)+'"]').click();h.$('qCheck').click();
  check('A wrong answer changes the recommendation using its real question and reason',()=>{w.__goTab('Roteiro');const card=d.querySelector('[data-route-topic="'+q.topicId+'"]');assert.ok(card);assert.equal(card.dataset.routeKind,'errors');assert.match(card.textContent,/incorreta|reforço/i);card.querySelector('button').click();assert.equal(h.$('appMain').dataset.view,'Questões');assert.equal(h.$('qStem').textContent,q.stem);});
  check('Question-only study appears on the home page without fictitious hours',()=>{w.__goTab('Painel');assert.match(d.querySelector('.lx-history').textContent,/1 questão/);assert.match(d.querySelector('.lx-statline').textContent,/Constância\s*1\s*dia seguido/);assert.equal(h.saved().topics.find(t=>t.id===q.topicId).horasEstudadas,0);assert.doesNotMatch(h.$('appMain').textContent,/Sua jornada começa aqui|Meta do Roteiro|30% Teoria|70% Questões|Faça mais questões/);});
  check('Simulados has an honest internal empty state with no dates or external-score form',()=>{w.__goTab('Simulados');assert.match(h.$('appMain').textContent,/Nenhum simulado publicado/);assert.equal(h.$('formAddSimulado'),null);assert.equal(h.$('appMain').querySelector('input[type="date"]'),null);assert.equal(h.$('appMain').querySelector('form'),null);assert.doesNotMatch(h.$('appMain').textContent,/Fuvest|ENEM 2024|Registrar Novo Simulado/);});
  check('Practice shortcuts in Simulados open the matching discipline in Questões',()=>{d.querySelectorAll('.sx-subjects button')[1].click();assert.equal(h.$('appMain').dataset.view,'Questões');assert.equal(d.querySelector('[data-qsubject="Física"]').getAttribute('aria-pressed'),'true');assert.ok(h.$('qList').textContent.includes('Física'));});
  const backup=await h.export();
  backup.config.provaAlvo='ENEM';backup.topics[0].status='Estudando';
  backup.simulados=[{id:'old_result',date:'2026-05-10',nome:'Registro anterior <script>não executar</script>',matA:8,matT:10,fisA:0,fisT:0,quiA:0,quiT:0,bioA:0,bioT:0}];
  h.$('inputImportJSON').files=[{content:JSON.stringify(backup)}];h.$('inputImportJSON').dispatchEvent(new Evt('change'));
  check('Existing goals, statuses, results and original dates survive compatible backup import',()=>{assert.equal(h.saved().config.provaAlvo,'ENEM');assert.equal(h.saved().topics[0].status,'Estudando');assert.deepEqual(h.saved().simulados,backup.simulados);w.__goTab('Simulados');assert.ok(d.querySelector('.sx-legacy'));assert.match(d.querySelector('.sx-history').textContent,/80%/);assert.equal(d.querySelector('.sx-history script'),null);assert.equal(h.$('appMain').querySelector('input[type="date"]'),null);assert.doesNotMatch(h.$('appMain').textContent,/10\/05\/2026/);});
  w.__goTab('Roteiro');w.__studyRouteSet('subject','Biologia');
  const stateBeforeReload=h.saved(),fresh=boot(h.map);
  check('Route preferences and prior data survive reload while recommendations remain a view',()=>{fresh.ctx.__goTab('Roteiro');assert.equal(fresh.$('srSubject').value,'Biologia');assert.deepEqual(fresh.saved(),stateBeforeReload);assert.equal(fresh.saved().config.provaAlvo,'ENEM');assert.equal(fresh.saved().topics[0].status,'Estudando');});
  check('Every visible area can be opened with the integrated scripts',()=>{const tabs=['Painel','Plano da semana','Matemática','Física','Química','Biologia','Labs','Questões','Simulados','Roteiro','Configurações'];for(const tab of tabs){fresh.ctx.__goTab(tab);assert.ok(fresh.$('appMain').textContent.trim(),tab);}assert.equal(errors.length,0);});
  const report={test_environment:'Node.js VM and deterministic DOM, actual generated scripts and handlers; no browser-layout assertions.',draft,passed:checks.length,checks,console_errors:errors};
  fs.writeFileSync(path.join(ROOT,'review/study_experience_validation.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
