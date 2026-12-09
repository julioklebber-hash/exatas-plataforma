/* Offline question workspace, integrated through a narrow platform bridge. */
window.ExatasQuestionUI = (() => {
  'use strict';
  const C=window.ExatasQuestionCore;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=n=>new Intl.NumberFormat('pt-BR',{maximumSignificantDigits:8}).format(n);
  const colors={'Matemática':'#a995ed','Física':'#f1bc72','Química':'#79e2ca','Biologia':'#7acccc'};
  const ui={view:'catalog',subject:'',topicId:'',difficulty:'',query:'',status:'all',page:1,id:null,session:false,answer:null,result:null,assisted:false,tried:[],importReview:null};
  let root=null,bridge=null,sequence=0;
  const state=()=>bridge.getState(),$=id=>root?.querySelector('#'+id);
  const btn=(id,label,cls='')=>`<button type="button" id="${id}" class="q-button ${cls}">${label}</button>`;
  const icon=(name)=>bridge?.icon?.(name)||'';
  const getTopic=q=>C.topicMap.get(q.topicId);
  const opts=(list,current,placeholder)=>`<option value="">${esc(placeholder)}</option>`+list.map(([value,label])=>`<option value="${esc(value)}" ${value===current?'selected':''}>${esc(label)}</option>`).join('');
  const statusName=r=>!r?.attempts?'Ainda não respondida':r.lastCorrect?'Última resposta correta':'Rever o raciocínio';
  function filters(){return {subject:ui.subject,topicId:ui.topicId,difficulty:ui.difficulty,query:ui.query,status:ui.status,day:bridge.today()};}
  function save(){bridge.save();}
  function focusHeading(){root?.querySelector('h1')?.focus({preventScroll:true});root?.scrollIntoView({block:'start',behavior:'instant'});}
  function mount(element,api){root=element;bridge=api;render();}
  function prepareTopic(id){Object.assign(ui,{view:'catalog',topicId:C.topicMap.has(id)?id:'',subject:C.topicMap.get(id)?.materia||'',query:'',difficulty:'',status:'all',page:1,session:false});}
  function prepareQuestion(id){Object.assign(ui,{view:'question',id,session:false,answer:null,result:null,assisted:false,tried:[]});}
  function catalog(){ui.view='catalog';ui.session=false;render();focusHeading();}
  function render(){if(!root||!bridge)return;if(ui.view==='question'&&C.get(state(),ui.id))renderQuestion();else if(ui.view==='result')renderResult();else renderCatalog();}
  function renderCatalog(){
    const st=C.stats(state(),bridge.today()), topics=C.topics.filter(t=>!ui.subject||t.materia===ui.subject),subjectEntries=Object.entries(st.bySubject);
    root.innerHTML=`<div class="q-workspace"><header class="q-page-heading"><div><p class="lx-eyebrow">QUESTÕES / DA IDEIA À PRÁTICA</p><h1 tabindex="-1">Um problema. Uma descoberta.</h1><p>Resolva, entenda o caminho e volte ao laboratório para testar a ideia.</p></div><div class="q-page-tools">${btn('qToolsToggle',icon('layers')+' Ferramentas da equipe','q-quiet')}${btn('qHistoryToggle',icon('clock')+' Histórico','q-quiet')}</div></header>
      <section class="q-hero"><div class="q-hero-copy"><span class="q-kicker">SEU ESPAÇO DE PRÁTICA</span><h2>O próximo passo<br>é colocar a ideia <em>à prova.</em></h2><p>Questões comentadas de Matemática, Física, Química e Biologia. Seu treino e seus Labs compartilham o mesmo progresso.</p><div class="q-hero-actions">${btn('qSmartStart','Montar meu treino '+icon('arrow'),'q-primary')}<label class="q-count-label">Questões por treino<select id="qTrainCount"><option>5</option><option selected>10</option><option>20</option><option>30</option></select></label><label class="q-exam-toggle"><input type="checkbox" id="qExamMode"/> Modo simulado: correção só no fim</label></div><span class="q-hero-note">Prioridade: revisões vencidas, erros recentes e questões novas.</span></div><div class="q-constellation" aria-hidden="true"><svg viewBox="0 0 340 240" fill="none"><path d="M25 188H320M40 210V24" stroke="currentColor" opacity=".24"/><path d="M40 186C93 183 116 159 151 130S217 85 298 40" stroke="currentColor" stroke-width="2"/><path d="M40 53C86 125 145 163 298 185" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 7" opacity=".5"/><circle cx="151" cy="130" r="42" stroke="currentColor" opacity=".14"/><circle cx="151" cy="130" r="8" fill="currentColor"/><circle cx="298" cy="40" r="5" fill="currentColor"/><circle cx="74" cy="181" r="4" fill="currentColor"/><path d="M264 40h-17m17 0v17" stroke="currentColor"/><text x="193" y="224" fill="currentColor" font-size="10" font-family="monospace" letter-spacing="3">OBSERVE · RESOLVA</text></svg><span>CONHECIMENTO EM MOVIMENTO</span></div></section>
      <section class="q-stats" aria-label="Seu progresso em questões"><div><b>${st.total.toLocaleString('pt-BR')}</b><span>questões disponíveis</span></div><div><b>${st.answered}</b><span>questões respondidas</span></div><div><b>${st.accuracy===null?'—':Math.round(st.accuracy*100)+'%'}</b><span>acerto na primeira resposta</span></div><div><b>${st.due}</b><span>revisões para hoje</span></div></section>
      ${state().active?`<section class="q-resume"><div><b>Seu treino continua de onde parou.</b><p>${Object.keys(state().active.responses).length} de ${state().active.ids.length} questões conferidas.</p></div>${btn('qResume','Retomar treino '+icon('arrow'),'q-primary')}</section>`:''}
      <section class="q-subjects" aria-label="Disciplina">${subjectEntries.map(([name,v])=>`<button type="button" data-qsubject="${esc(name)}" class="q-subject ${ui.subject===name?'is-active':''}" aria-pressed="${ui.subject===name}" style="--q-subject:${colors[name]}"><span>${icon(name==='Matemática'?'math':name==='Física'?'physics':name==='Química'?'chemistry':'biology')}</span><strong>${esc(name)}</strong><small>${v.answered} / ${v.total}</small></button>`).join('')}</section>
      <section class="q-bank" aria-labelledby="qBankHeading"><div class="q-bank-heading"><div><p class="lx-eyebrow">CADA RESPOSTA TEM UM CAMINHO</p><h2 id="qBankHeading">Banco de questões</h2></div>${btn('qClear','Limpar filtros','q-quiet')}</div><div class="q-filters"><label class="q-search">${icon('search')}<input type="search" id="qSearch" placeholder="Busque um conceito, assunto ou enunciado" aria-label="Pesquisar questões" value="${esc(ui.query)}"/></label><label><span class="q-sr">Assunto</span><select id="qTopic">${opts(topics.map(t=>[t.id,t.num+'. '+t.topico]),ui.topicId,'Todos os assuntos')}</select></label><label><span class="q-sr">Dificuldade</span><select id="qDifficulty">${opts([...new Set(C.bank(state()).map(q=>q.difficulty))].map(x=>[x,x]),ui.difficulty,'Todos os níveis')}</select></label></div><div class="q-filter-chips">${[['all','Todas'],['new','Não respondidas'],['due','Para revisar'],['wrong','Errei'],['favorites','Favoritas'],['flagged','Marcadas']].map(([id,label])=>`<button type="button" data-qstatus="${id}" aria-pressed="${ui.status===id}" class="${ui.status===id?'is-active':''}">${label}</button>`).join('')}<span id="qResultCount" role="status"></span></div><div id="qList"></div><nav id="qPagination" aria-label="Páginas de questões"></nav></section>
      <section id="qHistory" class="q-editor" hidden></section><section id="qEditor" class="q-editor" hidden></section><p class="q-footnote">O acerto inicial conta uma vez por questão. Repetições atualizam sua revisão. O domínio do assunto continua sendo acompanhado na trilha.</p></div>`;
    $('qSmartStart').onclick=()=>startSession();
    $('qSearch').oninput=e=>{ui.query=e.target.value;ui.page=1;renderList();};
    $('qTopic').onchange=e=>{ui.topicId=e.target.value;ui.page=1;renderList();};
    $('qDifficulty').onchange=e=>{ui.difficulty=e.target.value;ui.page=1;renderList();};
    root.querySelectorAll('[data-qsubject]').forEach(b=>b.onclick=()=>{ui.subject=ui.subject===b.dataset.qsubject?'':b.dataset.qsubject;ui.topicId='';ui.page=1;renderCatalog();});
    root.querySelectorAll('[data-qstatus]').forEach(b=>b.onclick=()=>{ui.status=b.dataset.qstatus;ui.page=1;root.querySelectorAll('[data-qstatus]').forEach(x=>{x.classList.toggle('is-active',x===b);x.setAttribute('aria-pressed',String(x===b));});renderList();});
    $('qClear').onclick=()=>{prepareTopic('');renderCatalog();};
    $('qResume')?.addEventListener('click',()=>{ui.session=true;ui.view='question';ui.id=state().active.ids[state().active.index];resetAnswer();render();focusHeading();});
    $('qToolsToggle').onclick=()=>{$('qEditor').hidden=!$('qEditor').hidden;if(!$('qEditor').hidden){renderEditor();$('qEditor').scrollIntoView({block:'start'});}};
    $('qHistoryToggle').onclick=()=>{$('qHistory').hidden=!$('qHistory').hidden;if(!$('qHistory').hidden){renderHistory();$('qHistory').scrollIntoView({block:'start'});}};
    renderList();
  }
  function renderList(){
    const all=C.filter(state(),filters()),pageSize=12,pages=Math.max(1,Math.ceil(all.length/pageSize));ui.page=Math.min(pages,Math.max(1,ui.page));
    $('qResultCount').textContent=all.length+' questões encontradas';
    const rows=all.slice((ui.page-1)*pageSize,ui.page*pageSize);
    $('qList').innerHTML=rows.length?rows.map(q=>{const t=getTopic(q),r=state().records[q.id];return `<article class="q-row" style="--q-subject:${colors[t.materia]}"><div class="q-row-marker" aria-hidden="true">${r?.lastCorrect===true?'✓':r?.lastCorrect===false?'↺':q.kind==='numeric'?'#':'?'}</div><div class="q-row-content"><div class="q-row-meta"><span>${esc(t.materia)}</span><span>${esc(q.difficulty)}</span><span>${q.kind==='numeric'?'Resposta numérica':'Alternativas'}</span></div><button type="button" class="q-row-title" data-qopen="${esc(q.id)}">${esc(q.stem.length>230?q.stem.slice(0,227)+'…':q.stem)}</button><p>${esc(t.topico)}</p><small class="q-state ${r?.lastCorrect===true?'q-state-good':''}">${statusName(r)}</small></div><div class="q-row-actions"><button type="button" data-qfav="${esc(q.id)}" aria-pressed="${!!r?.favorite}" aria-label="${r?.favorite?'Remover dos':'Adicionar aos'} favoritos" class="q-star">${r?.favorite?'★':'☆'}</button><button type="button" data-qopen="${esc(q.id)}" class="q-button q-quiet">Resolver ${icon('arrow')}</button></div></article>`;}).join(''):`<div class="q-empty"><h3>Nenhuma questão nesta seleção.</h3><p>Altere a busca ou limpe os filtros para explorar os outros assuntos.</p></div>`;
    root.querySelectorAll('[data-qopen]').forEach(b=>b.onclick=()=>openQuestion(b.dataset.qopen));
    root.querySelectorAll('[data-qfav]').forEach(b=>b.onclick=()=>{const r=C.ensure(state(),b.dataset.qfav);r.favorite=!r.favorite;save();renderList();});
    $('qPagination').innerHTML=pages>1?`${btn('qPrevPage','← Anterior','q-secondary')}<span>${ui.page} de ${pages}</span>${btn('qNextPage','Próxima →','q-secondary')}`:'';
    if(pages>1){$('qPrevPage').disabled=ui.page===1;$('qNextPage').disabled=ui.page===pages;$('qPrevPage').onclick=()=>{ui.page--;renderList();$('qBankHeading').scrollIntoView();};$('qNextPage').onclick=()=>{ui.page++;renderList();$('qBankHeading').scrollIntoView();};}
  }
  function resetAnswer(){ui.answer=null;ui.result=null;ui.assisted=false;ui.tried=[];}
  function openQuestion(id){prepareQuestion(id);render();focusHeading();}
  function startSession(){
    const count=Number($('qTrainCount')?.value||10),qs=C.queue(state(),{...filters(),count});
    if(!qs.length){bridge.toast('Nenhuma questão corresponde aos filtros.');return;}
    if(state().active&&Object.keys(state().active.responses).length&& !window.confirm('Substituir o treino em andamento? As respostas já registradas serão preservadas.'))return;
    const exam=!!$('qExamMode')?.checked;
    state().active={id:(exam?'simulado_':'treino_')+Date.now()+'_'+(++sequence),ids:qs.map(q=>q.id),index:0,responses:{},startedAt:new Date().toISOString(),mode:ui.subject||'Todas as disciplinas',...(exam?{exam:true}:{})};
    save();ui.session=true;ui.view='question';ui.id=qs[0].id;resetAnswer();render();focusHeading();
  }
  function choose(value){if(ui.result)return;ui.answer=value;root.querySelectorAll('[data-qchoice]').forEach(b=>{const yes=Number(b.dataset.qchoice)===value;b.setAttribute('aria-checked',String(yes));b.tabIndex=yes?0:-1;b.classList.toggle('is-selected',yes);});}
  function renderQuestion(retrying=false){
    const q=C.get(state(),ui.id),t=getTopic(q),r=state().records[q.id]||C.emptyRecord(),active=ui.session?state().active:null;
    if(typeof window.__epPlace==='function')window.__epPlace({kind:active?'training':'question',topicId:q.topicId,questionId:q.id});
    const number=active?active.index+1:1,total=active?active.ids.length:1,exam=!!active?.exam,tol=q.kind==='numeric'?Math.max(q.toleranceAbs||0,(q.toleranceRel||0)*Math.abs(q.answer)):0;
    root.innerHTML=`<div class="q-workspace q-solving" style="--q-subject:${colors[t.materia]}"><div class="q-solve-top">${btn('qBack','← Banco de questões','q-quiet')}<div class="q-session-track">${active?`<span>${exam?'Simulado':'Treino'} · ${number} de ${total}</span><div><i style="width:${Object.keys(active.responses).length/total*100}%"></i></div>`:`<span>${esc(t.materia)} / ${esc(t.modulo)}</span>`}</div>${btn('qFavorite',r.favorite?'★ Favorita':'☆ Favoritar','q-quiet')}</div><div class="q-solve-layout"><section class="q-question-panel"><header><p class="lx-eyebrow">${esc(t.materia.toUpperCase())} / ${esc(q.difficulty.toUpperCase())}</p><h1 tabindex="-1">${esc(t.topico)}</h1><div class="q-question-meta"><span>${q.kind==='numeric'?'Resposta numérica':'Escolha uma alternativa'}</span><span>${esc(q.skill||'Compreensão do conceito')}</span></div></header>${q.context?`<aside class="q-context"><strong>Dados do cenário</strong>${esc(q.context)}</aside>`:''}<div class="q-stem" id="qStem">${esc(q.stem)}</div>
      ${q.kind==='choice'?`<div class="q-options" role="radiogroup" aria-labelledby="qStem">${q.options.map((o,i)=>`<button type="button" role="radio" aria-checked="false" tabindex="${i===0?0:-1}" data-qchoice="${i}"><span>${String.fromCharCode(65+i)}</span><div>${esc(o)}</div></button>`).join('')}</div>`:`<div class="q-numeric"><label for="qNumeric">Sua resposta em ${esc(q.unit||'valor numérico')}</label><div><input id="qNumeric" type="text" inputmode="decimal" autocomplete="off" aria-describedby="qNumberHelp" placeholder="Digite o valor"/><span>${esc(q.unit)}</span></div><p id="qNumberHelp">Use vírgula ou ponto decimal, fração (1/2) ou notação científica (1,2e3). Sem separador de milhar.${tol>1e-6*Math.max(1,Math.abs(q.answer))?' Margem aceita: ±'+fmt(tol)+(q.unit?' '+esc(q.unit):'')+'.':''}</p></div>`}
      <div class="q-answer-actions">${btn('qCheck',(exam?'Registrar resposta ':'Conferir resposta ')+icon('check'),'q-primary')}${exam?btn('qSkip','Deixar em branco e seguir','q-quiet'):btn('qHint','Preciso de uma pista','q-quiet')}<span id="qAnswerMessage" role="status"></span></div><aside id="qHintBox" class="q-hint" hidden><b>Uma pista para começar</b><p>${esc(q.hint||'Identifique o que é dado, o que foi pedido e quais hipóteses ligam essas informações.')}</p></aside><section id="qFeedback" role="status" class="q-feedback" hidden></section><section id="qSolution" class="q-solution" hidden><p class="lx-eyebrow">ACOMPANHE O RACIOCÍNIO</p><h2>Resolução comentada</h2><ol>${q.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${q.steps.some(s=>String(s).trim()===String(q.explanation||'').trim())?'':`<p>${esc(q.explanation)}</p>`}<div class="q-answer-key"><b>Resposta</b><span>${q.kind==='choice'?String.fromCharCode(65+q.answer)+'. '+esc(q.options[q.answer]):fmt(q.answer)+' '+esc(q.unit)}</span></div></section><div class="q-after-answer" id="qAfter" hidden>${btn('qReveal','Ver a resolução','q-quiet')}${btn('qConcept','Revisar este conceito depois','q-quiet')}${btn('qBackLab','Voltar ao experimento','q-quiet')}<button type="button" id="qAskTutor" class="q-button q-quiet q-ask-tutor" aria-describedby="qFeedback" hidden>Não entendi · perguntar ao tutor</button>${btn('qRetry','Tentar novamente','q-secondary')}${active?btn('qNext',number<total?'Próxima questão →':'Ver meu resultado →','q-primary'):btn('qMoreTopic','Mais deste assunto →','q-primary')}</div><details class="q-sources"><summary>Origem e referências do conteúdo</summary><p>${esc(q.origin||'Plataforma')} · Atividade didática. A referência indica o fundamento consultado.</p>${q.sources.length?`<ul>${q.sources.map(s=>`<li><b>${esc(s.title)}</b>${s.pages?' — '+esc(s.pages):''}${s.note?'. '+esc(s.note):''}</li>`).join('')}</ul>`:'<p>Base conceitual do laboratório correspondente. Não foi atribuído um livro específico a esta questão.</p>'}</details></section>
      <aside class="q-study-aside"><section class="q-companion"><span class="q-kicker">CONECTE AS IDEIAS</span><h2>Veja o conceito<br>em movimento.</h2><p>${esc(window.LABS30?.[q.topicId]?.objective||'Explore as relações deste assunto no laboratório.')}</p>${btn('qOpenLab','Abrir o Lab '+icon('up'),'q-secondary')}${btn('qOpenTopic','Ver assunto na trilha','q-quiet')}</section><section class="q-scratch"><label for="qNotes">Seu rascunho</label><p>Organize dados, hipóteses e contas. Fica salvo com esta questão.</p><textarea id="qNotes" rows="7" maxlength="12000" placeholder="O que eu sei…\nO que preciso encontrar…">${esc(r.notes)}</textarea><span id="qNotesStatus" role="status">Salvo neste navegador.</span></section><section class="q-review-card"><span class="q-kicker">HISTÓRICO DA QUESTÃO</span><strong id="qReviewStatus">${statusName(r)}</strong><p id="qReviewInfo">${r.nextReview?'Próxima revisão: '+esc(r.nextReview.split('-').reverse().join('/')):'Sua próxima revisão será sugerida após a primeira resposta.'}</p>${btn('qFlag',r.flagged?'✓ Marcada para estudar':'Marcar para estudar','q-quiet')}</section></aside></div></div>`;
    $('qBack').onclick=catalog;$('qFavorite').onclick=()=>{const item=C.ensure(state(),q.id);item.favorite=!item.favorite;save();$('qFavorite').textContent=item.favorite?'★ Favorita':'☆ Favoritar';};
    $('qFlag').onclick=()=>{const item=C.ensure(state(),q.id);item.flagged=!item.flagged;save();$('qFlag').textContent=item.flagged?'✓ Marcada para estudar':'Marcar para estudar';};
    $('qNotes').oninput=()=>{C.ensure(state(),q.id).notes=$('qNotes').value.slice(0,12000);save();$('qNotesStatus').textContent=bridge.storageOK()?'Rascunho salvo.':'Não foi possível salvar no navegador. Exporte seu backup.';};
    $('qOpenLab').onclick=()=>bridge.openLab(q.topicId);$('qOpenTopic').onclick=()=>bridge.openTopic(q.topicId);
    if($('qHint'))$('qHint').onclick=()=>{ui.assisted=true;$('qHintBox').hidden=false;$('qHint').disabled=true;};
    $('qSkip')?.addEventListener('click',nextQuestion);
    $('qBackLab').onclick=()=>bridge.openLab(q.topicId);
    $('qReveal').onclick=()=>revealSolution(q);
    $('qConcept').onclick=()=>{const add=window.__epAddConcept;$('qAnswerMessage').textContent=typeof add==='function'?add(q.topicId):'A revisão de conceitos não está disponível.';$('qConcept').disabled=true;};
    // Segunda tentativa: a primeira escolha errada fica marcada e a pista fica aberta.
    if(ui.tried.length){ui.tried.forEach(i=>{const b=root.querySelector(`[data-qchoice="${i}"]`);if(b){b.disabled=true;b.classList.add('is-tried');b.setAttribute('aria-label','Alternativa '+String.fromCharCode(65+i)+', já tentada');}});$('qHintBox').hidden=false;if($('qHint'))$('qHint').disabled=true;}
    root.querySelectorAll('[data-qchoice]').forEach(b=>{b.onclick=()=>choose(Number(b.dataset.qchoice));b.onkeydown=e=>{if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const i=Number(b.dataset.qchoice),n=q.options.length,next=e.key==='Home'?0:e.key==='End'?n-1:(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:n-1))%n;choose(next);root.querySelector(`[data-qchoice="${next}"]`).focus();}};});
    if($('qNumeric')){$('qNumeric').oninput=e=>{ui.answer=e.target.value;};$('qNumeric').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit();}};}
    $('qCheck').onclick=submit;$('qRetry').onclick=()=>{const tried=[...ui.tried,...(Number.isInteger(ui.answer)&&ui.result&&!ui.result.correct?[ui.answer]:[])];resetAnswer();ui.assisted=true;ui.tried=tried;renderQuestion(true);focusHeading();};
    $('qMoreTopic')?.addEventListener('click',()=>{prepareTopic(q.topicId);render();focusHeading();});
    $('qNext')?.addEventListener('click',nextQuestion);
    // A resumed session retains the submitted response and does not silently count it again.
    if(!retrying&&active?.responses[q.id]&&r.attempts){const response=active.responses[q.id];ui.answer=response.lastAnswer??response.answer??null;ui.assisted=response.lastAssisted??response.assisted;ui.result={correct:response.lastCorrect??response.correct,record:r,duplicate:true,restored:true};showFeedback(q,ui.result);}
  }
  function submit(){
    if(ui.result)return;
    const q=C.get(state(),ui.id),answer=q.kind==='numeric'?$('qNumeric').value:ui.answer;
    if(q.kind==='numeric'&&!String(answer??'').trim()){$('qAnswerMessage').textContent='Digite sua resposta antes de conferir.';return;}
    const result=bridge.attempt(q.id,answer,{origin:'questoes',eventKey:(ui.session?state().active?.id:'avulsa')+'_'+q.id+'_'+(++sequence)+'_'+Date.now(),assisted:ui.assisted});
    if(!result.valid){$('qAnswerMessage').textContent=result.message;return;}
    ui.answer=answer;ui.result=result;
    if(ui.session&&state().active){
      const responses=state().active.responses;
      if(!Object.hasOwn(responses,q.id))responses[q.id]={correct:result.correct,assisted:ui.assisted,answer};
      Object.assign(responses[q.id],{lastAnswer:answer,lastCorrect:result.correct,lastAssisted:ui.assisted});save();
    }
    showFeedback(q,result);
  }
  // Diagnóstico de erro numérico: sinal trocado ou fator de potência de dez (unidade).
  function numericHint(q,value){
    const n=C.parseNumber(value),a=q.answer;if(n===null||!Number.isFinite(a)||a===0||n===0)return '';
    const tol=Math.max(q.toleranceAbs||0,(q.toleranceRel||0)*Math.abs(a),Math.abs(a)*0.02);
    if(Math.abs(n+a)<=tol)return ' Seu valor tem o sinal trocado: confira o sentido adotado.';
    const ratio=n/a,k=Math.round(Math.log10(Math.abs(ratio)));
    if(k!==0&&ratio>0&&Math.abs(ratio/Math.pow(10,k)-1)<0.02)return ` Seu valor difere da resposta por um fator de 10${String(k).replace(/-/g,'⁻').replace(/[0-9]/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}: confira a conversão de unidades${q.unit?' (a resposta é em '+q.unit+')':''} e as potências de dez.`;
    return '';
  }
  function revealSolution(q){
    $('qSolution').hidden=false;$('qReveal').hidden=true;
    root.querySelectorAll('[data-qchoice]').forEach(b=>b.classList.toggle('is-correct',Number(b.dataset.qchoice)===q.answer));
    $('qSolution').scrollIntoView({block:'nearest'});
  }
  function showFeedback(q,result){
    const exam=!!(ui.session&&state().active?.exam);
    const teach=!exam&&!result.correct&&!result.restored&&!ui.tried.length;
    $('qCheck').disabled=true;if($('qHint'))$('qHint').disabled=true;if($('qSkip'))$('qSkip').hidden=true;$('qAnswerMessage').textContent='';
    if(exam){
      root.querySelectorAll('[data-qchoice]').forEach(b=>{const i=Number(b.dataset.qchoice);b.disabled=true;b.setAttribute('aria-checked',String(i===ui.answer));});
      if($('qNumeric')){$('qNumeric').value=ui.answer??'';$('qNumeric').disabled=true;}
      $('qAnswerMessage').textContent='Resposta registrada. A correção aparece no fim do simulado.';
      $('qAfter').hidden=false;['qReveal','qConcept','qBackLab','qRetry','qAskTutor'].forEach(id=>{if($(id))$(id).hidden=true;});
      return;
    }
    root.querySelectorAll('[data-qchoice]').forEach(b=>{const i=Number(b.dataset.qchoice);b.disabled=true;b.setAttribute('aria-checked',String(i===ui.answer));b.classList.toggle('is-correct',!teach&&i===q.answer);b.classList.toggle('is-wrong',i===ui.answer&&!result.correct);});
    if($('qNumeric')){$('qNumeric').value=ui.answer??'';$('qNumeric').disabled=true;}
    const f=$('qFeedback');f.hidden=false;f.dataset.result=result.correct?'correct':'wrong';
    const specific=q.kind==='choice'&&Number.isInteger(ui.answer)?q.feedback[ui.answer]:result.correct||teach?'':q.explanation;
    const extra=q.kind==='numeric'&&!result.correct?numericHint(q,ui.answer):'';
    f.innerHTML=teach?`<strong>Ainda não. Vamos por partes.</strong>${specific?`<p>${esc(specific)}</p>`:''}${extra?`<p>${esc(extra.trim())}</p>`:''}<p><b>Pista:</b> ${esc(q.hint||'Identifique o que é dado, o que foi pedido e quais hipóteses ligam essas informações.')}</p><small>${result.credit?'Primeira resposta registrada na sua trilha.':'Revisão registrada.'} Tente de novo: a segunda tentativa conta como revisão e a primeira fica guardada.</small>`
      :`<strong>${result.correct?'✓ Você chegou ao resultado.':'Vamos rever o caminho.'}</strong><p>${esc(specific||q.explanation)}${esc(extra)}</p><small>${result.restored?'Resposta deste treino restaurada.':result.credit?'Primeira resposta registrada na sua trilha.':'Revisão registrada; a primeira resposta da trilha foi preservada.'}${ui.assisted?' Você usou apoio nesta tentativa.':''}</small>`;
    $('qSolution').hidden=teach;$('qAfter').hidden=false;$('qReveal').hidden=!teach;$('qConcept').hidden=result.correct;$('qBackLab').hidden=result.correct||!window.LABS30?.[q.topicId];
    $('qRetry').textContent=teach?'Tentar de novo com a pista':'Tentar novamente';$('qRetry').classList.toggle('q-primary',teach);if($('qMoreTopic'))$('qMoreTopic').classList.toggle('q-primary',!teach);
    if($('qAskTutor')){$('qAskTutor').hidden=!window.ExatasTheory?.get(q.topicId);$('qAskTutor').onclick=()=>askTutor(q,result);}
    $('qReviewInfo').textContent='Próxima revisão: '+result.record.nextReview.split('-').reverse().join('/');
    if($('qReviewStatus'))$('qReviewStatus').textContent=statusName(result.record);
    f.scrollIntoView({block:'nearest'});
  }
  /* "Não entendi": the question travels as structured context (questionContext), within the
     contract limits; the key goes to the tutor, which withholds it until a second wrong attempt. */
  const cut=(s,n)=>{s=String(s??'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s;};
  const QC_LIMIT=3900;// server limit is 4000 characters of JSON
  function tutorContext(q,result){
    const letter=i=>String.fromCharCode(65+i),choice=q.kind==='choice';
    const record=state().records[q.id]||{};
    const build=k=>{
      const chosen=choice?(Number.isInteger(ui.answer)?letter(ui.answer)+') '+cut(q.options[ui.answer],Math.round(290*k)):''):cut(String(ui.answer??'')+(q.unit?' '+q.unit:''),300);
      return {questionId:String(q.id).slice(0,80),stem:cut(q.stem,Math.round(1200*k)),context:cut(q.context,Math.round(800*k)),
        ...(choice?{options:q.options.slice(0,6).map(o=>cut(o,Math.round(300*k))),answerLabel:letter(q.answer)}:{}),
        chosen,chosenFeedback:choice&&Number.isInteger(ui.answer)?cut(q.feedback?.[ui.answer],Math.round(600*k)):'',
        answer:choice?cut(q.options[q.answer],300):cut(fmt(q.answer)+(q.unit?' '+q.unit:''),300),
        attempts:Math.min(99,Math.max(1,Number(record.attempts)||1)),correct:result.correct===true};
    };
    // Long questions shrink proportionally (the key is never shortened) until they fit.
    for(const k of [1,.8,.6,.45,.3]){const c=build(k);if(JSON.stringify(c).length<=QC_LIMIT)return c;}
    return null;
  }
  function tutorDraft(q,result){
    return result.correct?'Acertei esta questão, mas quero entender por que essa é a resposta.':'Não entendi esta questão. Onde meu raciocínio errou?';
  }
  function askTutor(q,result){
    const T=window.ExatasTutorUI;
    if(!T?.prefill||typeof window.__openTutor!=='function'||!window.ExatasTheory?.get(q.topicId)){$('qAnswerMessage').textContent='O tutor não está disponível para este assunto. Consulte a resolução comentada e a teoria.';return;}
    // A wrong first answer starts with a hint; the learner can still choose "Ver um passo a passo".
    T.prefill(q.topicId,{question:tutorDraft(q,result),mode:result.correct?'explicar':'pista',origin:'da questão',questionContext:tutorContext(q,result),label:cut(q.stem,110)});
    window.__openTutor(q.topicId);
    document.getElementById('tuQuestion')?.scrollIntoView({block:'center'});
  }
  function nextQuestion(){const a=state().active;if(!a)return catalog();if(a.index+1<a.ids.length){a.index++;save();ui.id=a.ids[a.index];resetAnswer();render();focusHeading();}else finishSession();}
  function finishSession(){
    const a=state().active;if(!a)return catalog();
    const result={id:a.id,startedAt:a.startedAt,finishedAt:new Date().toISOString(),mode:a.mode,total:a.ids.length,answered:Object.keys(a.responses).length,correct:Object.values(a.responses).filter(x=>x.correct).length,...(a.exam?{exam:true}:{})};
    state().sessions=state().sessions.filter(s=>s.id!==result.id).concat(result).slice(-100);ui.finished={...result,ids:[...a.ids],responses:{...a.responses}};state().active=null;save();ui.view='result';render();focusHeading();
  }
  function renderResult(){
    const r=ui.finished;if(!r)return catalog();
    root.innerHTML=`<div class="q-workspace"><section class="q-result-hero"><p class="lx-eyebrow">${r.exam?'SIMULADO CONCLUÍDO · CORREÇÃO':'SESSÃO CONCLUÍDA'}</p><h1 tabindex="-1">Cada tentativa deixa<br>uma ideia mais clara.</h1><div class="q-result-score"><b>${r.correct}<small> / ${r.exam?r.total:r.answered}</small></b><span>${r.exam?'acertos no simulado (em branco conta como não acertada)':'respostas corretas nesta sessão'}</span></div><ul class="q-result-split" aria-label="Resumo do ${r.exam?'simulado':'treino'}"><li class="is-right"><b>${r.correct}</b> certas</li><li class="is-wrong"><b>${r.answered-r.correct}</b> erradas</li><li class="is-blank"><b>${r.total-r.answered}</b> em branco</li></ul><p>Seus erros e revisões já estão organizados. O resultado desta sessão não substitui o histórico da primeira resposta.</p><div>${btn('qResultBack','Voltar ao banco','q-primary')}${btn('qResultWrong','Revisar os erros','q-secondary')}</div></section><div class="q-result-items">${r.ids.map(id=>{const q=C.get(state(),id);const resp=r.responses[id];return `<article class="${!resp?'is-blank':resp.correct?'is-right':'is-wrong'}"><span aria-label="${!resp?'Em branco':resp.correct?'Certa':'Errada'}">${!resp?'—':resp.correct?'✓':'↺'}</span><div><b>${esc(getTopic(q).topico)}</b><p>${esc(q.stem)}</p></div><button type="button" data-result-open="${id}" class="q-button q-quiet">Rever</button></article>`;}).join('')}</div></div>`;
    $('qResultBack').onclick=catalog;$('qResultWrong').onclick=()=>{ui.view='catalog';ui.status='wrong';ui.page=1;ui.topicId='';ui.subject='';ui.query='';ui.difficulty='';render();focusHeading();};root.querySelectorAll('[data-result-open]').forEach(b=>b.onclick=()=>openQuestion(b.dataset.resultOpen));
  }
  function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function renderHistory(){
    const rows=C.bank(state()).filter(q=>state().records[q.id]?.attempts).sort((a,b)=>state().records[b.id].lastAt.localeCompare(state().records[a.id].lastAt)).slice(0,30);
    $('qHistory').innerHTML=`<div class="q-bank-heading"><div><p class="lx-eyebrow">CONTINUIDADE DO ESTUDO</p><h2>Respostas recentes</h2></div>${btn('qExportHistory','Exportar histórico CSV','q-secondary')}</div>${rows.length?`<div class="q-table-scroll"><table><thead><tr><th>Assunto</th><th>Tentativas</th><th>Última resposta</th><th>Próxima revisão</th></tr></thead><tbody>${rows.map(q=>{const r=state().records[q.id];return `<tr><td>${esc(getTopic(q).topico)}</td><td>${r.attempts}</td><td>${r.lastCorrect?'Correta':'Rever'}</td><td>${esc(r.nextReview)}</td></tr>`;}).join('')}</tbody></table></div>`:'<p>As questões respondidas aparecerão aqui.</p>'}<p>${state().sessions.length} treinos concluídos no histórico desta versão.</p>`;
    $('qExportHistory').onclick=()=>{const cell=x=>'"'+String(x??'').replace(/^(?=[=+@])/,"'").replace(/"/g,'""')+'"',data=[['id','assunto','tentativas','primeira_correta','ultima_correta','ultima_resposta','proxima_revisao'],...C.bank(state()).filter(q=>state().records[q.id]?.attempts).map(q=>{const r=state().records[q.id];return[q.id,getTopic(q).topico,r.attempts,r.firstCorrect,r.lastCorrect,r.lastAt,r.nextReview];})];download('Historico_Questoes.csv','\uFEFF'+data.map(r=>r.map(cell).join(';')).join('\r\n'),'text/csv;charset=utf-8');};
  }
  function renderEditor(){
    $('qEditor').innerHTML=`<div class="q-bank-heading"><div><p class="lx-eyebrow">AMPLIAÇÃO EDITORIAL</p><h2>Um banco que a equipe pode ampliar</h2></div></div><p>Importe questões em JSON com enunciado, alternativas ou resposta numérica, resolução e ID do assunto. A validação mostra os problemas antes de incluir o lote. IDs existentes com conteúdo diferente são recusados para preservar o histórico.</p><div class="q-editor-actions">${btn('qTemplate','Baixar modelo JSON','q-secondary')}${btn('qExportBank','Exportar banco completo','q-secondary')}<label class="q-button q-primary" for="qImportFile">Selecionar banco JSON<input type="file" id="qImportFile" accept=".json,application/json" class="q-sr"/></label></div><p class="q-editor-note">Questões da equipe ficam neste navegador e acompanham o backup da plataforma. Use IDs iniciados por equipe_.</p><div id="qImportPreview" role="status"></div>`;
    $('qTemplate').onclick=()=>{const q={id:'equipe_exemplo_001',topicId:'t_122',kind:'choice',difficulty:'Fundamentos',skill:'Converter comprimento',stem:'Uma fita mede 2,5 m. Qual é seu comprimento em centímetros?',options:['25 cm','250 cm','2.500 cm','0,25 cm'],answer:1,hint:'Um metro corresponde a cem centímetros.',steps:['Identifique o fator: 1 m = 100 cm.','Multiplique 2,5 por 100 para obter 250 cm.'],explanation:'A medida física é a mesma. O número aumenta ao expressar o comprimento numa unidade cem vezes menor.',feedback:['Esse valor corresponde a 0,25 m.','Correto: 2,5 × 100 = 250 cm.','Esse valor corresponde a 25 m.','A conversão para centímetros aumenta o número nesta relação.'],sources:[{title:'Autoria da equipe',pages:'',note:'Exemplo de cadastro.'}],version:1};download('Modelo_Questoes_Equipe.json',JSON.stringify({version:1,questions:[q]},null,2),'application/json');};
    $('qExportBank').onclick=()=>download('Banco_Questoes_Exatas.json',JSON.stringify({version:1,questions:C.bank(state())},null,2),'application/json');
    $('qImportFile').onchange=e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>8*1024*1024){$('qImportPreview').textContent='Arquivo acima do limite de 8 MB.';return;}const reader=new FileReader();reader.onload=ev=>{try{const result=C.importQuestions(state(),JSON.parse(ev.target.result));ui.importReview=result;renderImportPreview();}catch{$('qImportPreview').textContent='Não foi possível ler o JSON. Confira a estrutura do arquivo.';}};reader.onerror=()=>{$('qImportPreview').textContent='Falha ao ler o arquivo.';};reader.readAsText(file);e.target.value='';};
  }
  function renderImportPreview(){const r=ui.importReview;if(!r)return;if(!r.valid){$('qImportPreview').innerHTML=`<div class="q-import-error"><b>O lote ainda não foi importado.</b><ul>${r.errors.slice(0,30).map(e=>`<li>${esc(e)}</li>`).join('')}</ul>${r.errors.length>30?`<p>E mais ${r.errors.length-30} erros.</p>`:''}</div>`;return;}$('qImportPreview').innerHTML=`<div class="q-import-ready"><b>${r.added} questões válidas para adicionar.</b><p>${r.skipped} já estavam presentes com o mesmo conteúdo.</p><ul>${r.accepted.slice(0,3).map(q=>`<li>${esc(q.stem)}</li>`).join('')}</ul>${btn('qConfirmImport','Adicionar '+r.added+' questões','q-primary')}</div>`;$('qConfirmImport').disabled=!r.added;$('qConfirmImport').onclick=()=>{state().custom.push(...r.accepted);save();ui.importReview=null;renderCatalog();bridge.toast(r.added+' questões adicionadas.');};}
  function detach(){root=null;}
  return Object.freeze({mount,prepareTopic,prepareQuestion,catalog,openQuestion,detach,getView:()=>({...ui,finished:undefined,importReview:undefined})});
})();
