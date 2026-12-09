/* Estudo+ (ideias dos estudos de LearnHouse, Frappe, Aula, flashcards, Canvas e Moodle):
   retomar de onde parou, revisão de conceitos, questões que ensinam no erro, resposta numérica,
   modo simulado, Labs (previsão, progresso, tutor com valores), Teoria (Anterior/Próximo,
   índice recolhível, voltar), Roteiro em grupos e plano que cabe no tempo. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {makeContext,Evt}=require('./dom_harness');
const ROOT=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(ROOT,'Exatas_Labs_Questoes_Integradas.html'),'utf8');
const KEY='simulador_estudos_vestibulares_v2_state';
const checks=[];
async function check(name,fn){try{await fn();checks.push({name,status:'passed'});console.log('OK',name);}catch(e){checks.push({name,status:'failed',error:e.message});console.log('FAIL',name,'\n',e.stack);}}
function boot(storage){
  const h=makeContext(html,storage);h.ctx.fetch=()=>{throw Error('Unexpected network request');};
  h.ctx.URL=class extends URL{static createObjectURL(blob){h.blob=blob;return 'blob:t';}static revokeObjectURL(){}};
  vm.createContext(h.ctx);let i=0;
  for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],h.ctx,{timeout:30000,filename:'s'+i++});
  h.q=s=>h.document.querySelector(s);h.qa=s=>h.document.querySelectorAll(s);h.w=h.ctx.window;
  h.fire=(n,t='click')=>{assert.ok(n,'control exists');n.dispatchEvent(new Evt(t,{bubbles:true}));};
  h.saved=async()=>{h.fire(h.document.getElementById('btnExportJSON'));return JSON.parse(await h.blob.text());};
  return h;
}
const day=(d=0)=>{const x=new Date();x.setDate(x.getDate()+d);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-');};
function withState(storage,fn){const m=new Map(storage);const s=JSON.parse(m.get(KEY));fn(s);m.set(KEY,JSON.stringify(s));return m;}

(async()=>{
  let storage;
  await check('Painel › Hoje: retomar aponta o próximo passo e o plano diz o que cabe no tempo',async()=>{
    const h=boot();h.w.__goTab('Painel');
    for(const a of ['ENEM e vestibulares','1 h','Todos os dias','Matemática'])h.fire(h.q(`[data-np-onboard="${a}"]`));
    assert.match(h.q('.ep-resume').textContent,/próximo passo do plano/);
    assert.ok(h.q('.ep-resume [data-np-open]'),'fallback opens the first pending task');
    assert.match(h.q('.ep-review').textContent,/Nenhum conceito na fila/);
    assert.match(h.q('.ep-fit').textContent,/Faltam \d+ min para fechar o plano/);
    h.fire(h.q('[data-ep-fit="15"]'));
    assert.equal(h.q('[data-ep-fit="15"]').getAttribute('aria-pressed'),'true');
    assert.ok(h.q('.ep-fit-answer'),'answers what fits in 15 min');
    storage=new Map(h.map);
  });

  await check('O último lugar visitado vira o botão de retomar',async()=>{
    const h=boot(new Map(storage));
    h.w.__openQuestion('physics_conv_01');
    let s=await h.saved();
    assert.equal(s.estudoPlus.last.kind,'question');assert.equal(s.estudoPlus.last.questionId,'physics_conv_01');
    h.w.__goTab('Painel');
    assert.match(h.q('.ep-resume').textContent,/Voltar à questão/);
    h.fire(h.q('[data-ep-resume]'));
    assert.ok(h.q('#qStem'),'question reopened');
    h.w.__openTheory('t_122','introducao');
    s=await h.saved();assert.equal(s.estudoPlus.last.kind,'theory');assert.equal(s.estudoPlus.last.section,'introducao');
  });

  await check('Erro ensina: pista e 2ª tentativa, a escolha errada fica marcada e o conceito vai para a revisão',async()=>{
    const h=boot(new Map(storage));
    const q=h.w.ExatasQuestionCore.bank({}).find(x=>x.kind==='choice'&&x.topicId==='t_122');
    h.w.__openQuestion(q.id);
    const wrong=q.answer===0?1:0;
    h.fire(h.q(`[data-qchoice="${wrong}"]`));h.fire(h.q('#qCheck'));
    assert.equal(h.q('#qSolution').hidden,true,'solution waits');
    assert.match(h.q('#qFeedback').textContent,/Pista/);
    assert.equal(h.q(`[data-qchoice="${q.answer}"]`).className.includes('is-correct'),false,'answer not given away');
    assert.equal(h.q('#qBackLab').hidden,false,'back to the experiment');
    h.fire(h.q('#qConcept'));
    assert.match(h.q('#qAnswerMessage').textContent,/revisão de conceitos/);
    h.fire(h.q('#qRetry'));
    assert.ok(h.q(`[data-qchoice="${wrong}"]`).disabled,'first wrong choice stays marked');
    assert.equal(h.q('#qHintBox').hidden,false,'hint stays open');
    h.fire(h.q(`[data-qchoice="${q.answer}"]`));h.fire(h.q('#qCheck'));
    assert.equal(h.q('#qSolution').hidden,false,'solution after the second attempt');
    const s=await h.saved();
    assert.equal(s.questions.records[q.id].firstCorrect,false,'first answer kept');
    assert.equal(s.questions.records[q.id].attempts,2);
    assert.equal(s.estudoPlus.cards.t_122.due,day(1),'concept due tomorrow');
    storage=new Map(h.map);
  });

  await check('Revisão de conceitos: revelar, autoavaliar, intervalo e estado vazio com a próxima data',async()=>{
    const h=boot(withState(storage,s=>{s.estudoPlus.cards.t_122.due=day(0);}));
    h.w.__goTab('Painel');
    assert.match(h.q('.ep-review').textContent,/1 para hoje · 1 na fila/);
    h.fire(h.q('[data-ep-start]'));
    assert.ok(h.q('.ep-flash'),'card front');
    h.fire(h.q('[data-ep-reveal]'));
    assert.ok(h.q('.ep-back-face'),'answer revealed');
    assert.equal(h.qa('[data-ep-grade]').length,4);
    h.fire(h.q('[data-ep-grade="good"]'));
    const s=await h.saved();
    assert.equal(s.estudoPlus.cards.t_122.interval,3);assert.equal(s.estudoPlus.cards.t_122.due,day(3));
    assert.match(h.q('.ep-review').textContent,new RegExp('Nada para revisar hoje\\. Próxima revisão em '+day(3).split('-').reverse().slice(0,2).join('/')));
    h.fire(h.q('[data-ep-list="1"]'));
    assert.ok(h.q('.ep-list [data-ep-remove="t_122"]'),'count opens the list');
    h.fire(h.q('[data-ep-remove="t_122"]'));
    assert.match(h.q('.ep-review').textContent,/Nenhum conceito na fila/);
  });

  await check('Resposta numérica: vazio, fator de dez e margem aceita',async()=>{
    const h=boot(new Map(storage));
    h.w.__openQuestion('physics_conv_01');assert.match(h.q('#qNumberHelp').textContent,/Margem aceita: ±0,01 m/);h.w.__openQuestion('physics_conv_02');
    h.fire(h.q('#qCheck'));
    assert.match(h.q('#qAnswerMessage').textContent,/Digite sua resposta/);
    h.q('#qNumeric').value='8,4';h.fire(h.q('#qNumeric'),'input');h.fire(h.q('#qCheck'));
    assert.match(h.q('#qFeedback').textContent,/fator de 10²/);
    h.w.__openQuestion('physics_conv_03');
    h.q('#qNumeric').value='-2,05';h.fire(h.q('#qNumeric'),'input');h.fire(h.q('#qCheck'));
    assert.match(h.q('#qFeedback').textContent,/sinal trocado/);
  });

  await check('Modo simulado: sem correção durante a prova; no fim, certas, erradas e em branco',async()=>{
    const h=boot(new Map(storage));
    h.w.__openQuestions('t_122');
    h.q('#qTrainCount').value='5';h.q('#qExamMode').checked=true;
    h.fire(h.q('#qSmartStart'));
    assert.match(h.q('.q-session-track').textContent,/Simulado · 1 de/);
    assert.equal(h.q('#qHint'),null,'no hints in the exam');
    if(h.q('[data-qchoice]'))h.fire(h.q('[data-qchoice="0"]'));else{h.q('#qNumeric').value='1';h.fire(h.q('#qNumeric'),'input');}
    h.fire(h.q('#qCheck'));
    assert.equal(h.q('#qFeedback').hidden,true,'no feedback yet');assert.equal(h.q('#qSolution').hidden,true);
    assert.match(h.q('#qAnswerMessage').textContent,/correção aparece no fim/);
    h.fire(h.q('#qNext'));
    for(let i=0;i<10&&h.q('#qSkip');i++)h.fire(h.q('#qSkip'));
    assert.match(h.q('.q-result-hero').textContent,/SIMULADO CONCLUÍDO/);
    const split=h.q('.q-result-split').textContent;
    assert.match(split,/4 em branco/);assert.match(split,/certas/);assert.match(split,/erradas/);
    assert.equal(h.qa('.q-result-items article.is-blank').length,4);
    const s=await h.saved();assert.equal(s.questions.sessions.at(-1).exam,true);
  });

  await check('Teoria: Anterior/Próximo com o título, índice recolhível e voltar depois de um salto externo',async()=>{
    const h=boot(new Map(storage));
    h.w.__goTab('Questões');h.fire(h.q('#questionsRoot h1'));
    h.w.__openTheory('t_122','sintese');
    assert.match(h.q('#theoryRoot .ep-back').textContent,/Voltar para Questões/);
    const next=h.q('#th-section-introducao .th-next');
    assert.ok(next,'pager in each section');assert.match(next.textContent,/Próxima →/);
    const target=next.dataset.theoryStep;h.fire(next);
    assert.equal(h.q(`[data-theory-jump="${target}"]`).getAttribute('aria-current'),'location');
    assert.equal(h.q('#th-section-introducao .th-prev'),null,'first section has no previous');
    const toggle=h.q('#thTocToggle');h.fire(toggle);
    assert.equal(toggle.getAttribute('aria-expanded'),'false');assert.equal(h.q('#thTocList').hidden,true);
    h.fire(h.q('[data-ep-back]'));
    assert.equal(h.q('#theoryRoot'),null,'back to the question bank');assert.ok(h.q('#questionsRoot'));
  });

  await check('Labs: progresso N de M, previsão registrada e pergunta ao tutor com o assunto',async()=>{
    const h=boot(new Map(storage));
    h.w.__openLab('t_122');
    assert.match(h.q('#labsRoot .ep-lab-progress').textContent,/\d+ de \d+ experimentos de Física concluídos/);
    assert.ok(h.q('#labsRoot .ep-predict'),'prediction box');
    h.q('#epPrediction').value='A distância dobra quando o tempo dobra.';
    h.fire(h.q('[data-ep-predict="t_122"]'));
    assert.match(h.q('.ep-predict .ep-status').textContent,/Previsão registrada/);
    assert.match(h.q('.v-investigation .ep-compare').textContent,/Você previu/);
    let s=await h.saved();assert.equal(s.estudoPlus.predictions.t_122,'A distância dobra quando o tempo dobra.');
    h.fire(h.q('[data-ep-ask-lab="t_122"]'));
    assert.equal(h.q('[data-vtab="tutor"]').getAttribute('aria-selected'),'true','tutor tab open');
    assert.ok(h.q('#labsRoot [data-vpanel="tutor"] .ep-where'),'"Você está em" bar in the Lab tutor');
    s=await h.saved();assert.equal(s.estudoPlus.last.tab,'tutor');
  });

  await check('Roteiro: grupos com contagem, só o primeiro aberto, conclusão nomeada que se desfaz',async()=>{
    const h=boot(new Map(storage));h.w.__goTab('Roteiro');
    const groups=h.qa('.ep-group');assert.ok(groups.length>=1);
    assert.ok('open' in groups[0].attrs,'group in focus open');
    groups.forEach((g,i)=>{if(i)assert.ok(!('open' in g.attrs),'others closed');});
    assert.match(h.q('.ep-group summary .ep-count').textContent,/\d+ sugest/);
    const b=h.q('[data-ep-route]'),key=b.dataset.epRoute;
    assert.match(b.getAttribute('aria-label'),/^Marcar como feita: /);
    h.fire(b);
    const on=h.q(`[data-ep-route="${key}"]`);assert.equal(on.getAttribute('aria-pressed'),'true');assert.match(on.textContent,/desfazer/);
    let s=await h.saved();assert.equal(s.estudoPlus.routeDone[key],day(0));
    h.fire(on);s=await h.saved();assert.equal(s.estudoPlus.routeDone[key],undefined);
  });

  await check('Estado inválido em estudoPlus é normalizado sem quebrar a abertura',async()=>{
    const h=boot(withState(storage,s=>{s.estudoPlus={cards:{t_999:{due:'x'},t_1:{due:'ontem',interval:-4}},last:{kind:'hack',topicId:'t_1'},routeDone:[],predictions:{t_1:42}};}));
    h.w.__goTab('Painel');
    const s=await h.saved();
    assert.deepEqual(Object.keys(s.estudoPlus.cards),['t_1']);assert.equal(s.estudoPlus.cards.t_1.interval,0);
    assert.equal(s.estudoPlus.last,null);assert.deepEqual(s.estudoPlus.predictions,{});
  });

  const failed=checks.filter(c=>c.status==='failed');
  console.log(JSON.stringify({passed:checks.length-failed.length,failed:failed.length},null,2));
  if(failed.length)process.exitCode=1;
})();
