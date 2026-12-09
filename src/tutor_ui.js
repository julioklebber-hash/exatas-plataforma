/* AI conversation is distinct from deterministic, offline material search. */
(() => {
  'use strict';
  const core=window.ExatasTheory,client=window.ExatasTutorClient;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const conversations=new Map(),jobs=new Map();let session=null,suspended=null,unsubscribeAuth=null,draft=null;
  const MODES=['explicar','pista','passo_a_passo'];
  // A question screen prepares an editable draft; nothing is sent until the learner submits it.
  function applyDraft(current){
    if(!current||!draft||draft.topicId!==current.topicId)return false;
    const {question,mode,origin,questionContext,label}=draft;draft=null;
    current.questionContext=questionContext||null;current.questionLabel=questionContext?label:'';renderAbout(current);
    const box=current.root.querySelector('#tuQuestion');box.value=question.slice(0,1600);
    current.mode=mode;current.root.querySelectorAll('[data-tutor-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tutorMode===mode)));
    const s=client.status();
    setStatus('Dúvida preparada a partir '+origin+'. '+(s.signedIn?'Revise o texto e envie ao tutor.':s.available?'Entre com a conta autorizada para enviá-la ao tutor, ou consulte o material sem IA.':'O tutor IA não está ativo neste endereço; use "Consultar o material" para ver os trechos da aula.'));
    try{box.focus({preventScroll:true});box.setSelectionRange(box.value.length,box.value.length);}catch{/* Focus is a convenience only. */}
    return true;
  }
  // questionContext (optional) travels with every question of this conversation until the learner removes it.
  function prefill(topicId,{question,mode='passo_a_passo',origin='da questão',questionContext=null,label=''}={}){
    if(!core.get(topicId)||typeof question!=='string'||question.trim().length<4)return false;
    const context=questionContext&&typeof questionContext==='object'&&!Array.isArray(questionContext)?questionContext:null;
    draft={topicId,question:question.trim(),mode:MODES.includes(mode)?mode:'explicar',origin,questionContext:context,label:String(label||'').slice(0,140)};
    return session?.topicId===topicId?applyDraft(session):true;
  }
  function renderAbout(current){
    const box=current.root.querySelector('#tuAbout');if(!box)return;
    box.hidden=!current.questionContext;
    box.querySelector('[data-about-label]').textContent=current.questionLabel||'questão do banco';
  }
  const isAsync=()=>client.status().provider==='workspace_agent';
  const isTeam=()=>client.status().accessMode==='single_account';
  const isLink=()=>client.status().authMode==='magic_link';
  const isPending=job=>!!job&&!['none','completed','failed','expired'].includes(job.state);
  const canDismiss=job=>isPending(job)&&(job.notFound===true||(Number.isFinite(job.localDeadline)&&Date.now()>=job.localDeadline)||(job.expiresAt&&Date.now()>=Date.parse(job.expiresAt)));
  const conversationKey=topicId=>(client.status().userId||'offline')+':'+topicId;
  function markup(topicId){
    const l=core.get(topicId),privacy=isAsync()?'Pedidos de IA podem continuar depois que você fecha esta aba. A plataforma guarda temporariamente a dúvida, o contexto necessário e a resposta para permitir a retomada. Registros com mais de 24 horas são removidos nos usos seguintes do serviço. O processamento também gera registros no ambiente de IA da equipe, sujeitos à política desse ambiente. Pedidos e códigos de acesso não entram no backup de estudos.':'As conversas com IA enviam sua dúvida e os trechos necessários ao serviço de resposta. O histórico visível e os códigos de acesso não entram no backup de estudos.';return `<div id="tutorRoot" class="tu-workspace" data-topic-id="${esc(topicId)}"><header class="tu-heading"><p class="th-eyebrow">${isTeam()?'TUTOR IA · ACESSO INTERNO DA EQUIPE':'APRENDER COM A SUA BASE DE ESTUDO'}</p><h2>Uma dúvida. Um próximo passo.</h2><p>Explore ${esc(l.topicTitle.toLowerCase())} com explicações ligadas à teoria desta plataforma.</p><span id="tuConnection" class="tu-badge"></span></header>
      <div class="tu-grid"><div class="tu-card"><h3>O que você quer entender?</h3><p>Consulte trechos da aula ou converse com o tutor quando o serviço estiver ativo.</p><div class="tu-mode-row" aria-label="Como o tutor deve ajudar"><button type="button" data-tutor-mode="explicar" aria-pressed="true">Entender o conceito</button><button type="button" data-tutor-mode="pista" aria-pressed="false">Receber uma pista</button><button type="button" data-tutor-mode="passo_a_passo" aria-pressed="false">Ver um passo a passo</button></div>
      <form id="tuForm"><div id="tuAbout" class="tu-about" hidden><span class="tu-about-text">Sobre a questão: <b data-about-label></b><small>O tutor recebe o enunciado, sua resposta e o gabarito, e só mostra o gabarito quando for a hora.</small></span><button type="button" id="tuAboutClear" class="tu-about-clear" aria-label="Não enviar os dados da questão">×</button></div><label for="tuQuestion">Sua dúvida sobre este assunto</label><textarea id="tuQuestion" rows="4" maxlength="1600" placeholder="Conte o que você já entendeu e onde ficou a dúvida."></textarea><div class="tu-actions"><button type="button" id="tuSearch" class="q-button q-secondary">Consultar o material</button><button type="submit" id="tuAsk" class="q-button q-primary">Perguntar ao tutor IA</button><button type="button" id="tuCancel" class="q-button" hidden>${isAsync()?'Parar acompanhamento':'Parar espera'}</button></div></form><p id="tuStatus" class="tu-status" role="status" aria-live="polite"></p><section id="tuRun" class="tu-run" aria-label="Andamento do pedido" hidden><div class="tu-run-heading"><span class="tu-run-indicator" aria-hidden="true"></span><h3 id="tuRunTitle"></h3></div><p id="tuRunDetail"></p><p id="tuRunQuestion" class="tu-run-question" hidden></p><div class="tu-actions"><button type="button" id="tuResume" class="q-button q-secondary" hidden>Retomar acompanhamento</button><button type="button" id="tuRetry" class="q-button q-secondary" hidden>Tentar enviar este pedido novamente</button><button type="button" id="tuDismiss" class="q-button" hidden>Encerrar esta espera</button></div></section><div id="tuMaterial"></div><div id="tuConversation" aria-label="Conversa com o tutor"></div><button type="button" id="tuClear" class="q-button" hidden>Limpar esta conversa</button></div>
      <aside class="tu-card tu-side"><h3>Da dúvida à compreensão</h3><ul><li>Peça uma explicação em etapas e confira as condições de cada relação.</li><li>Abra os trechos citados para acompanhar a base da resposta.</li><li>Use a bancada para experimentar a ideia e as questões para praticar.</li></ul><button type="button" id="tuReadTheory" class="q-button q-secondary">Voltar à teoria</button><div id="tuAuth" class="tu-auth"><h3>${isTeam()?'Conta da equipe':'Seu acesso ao tutor'}</h3><p id="tuAuthInfo"></p><form id="tuEmailForm"><label for="tuEmail">E-mail</label><input id="tuEmail" type="email" autocomplete="email" maxlength="254" placeholder="seu@email.com"><button type="submit" id="tuSendCode" class="q-button q-primary">${isLink()?'Receber link de acesso':'Receber código'}</button></form><form id="tuCodeForm" hidden><label for="tuCode">Código recebido por e-mail</label><input id="tuCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10"><button type="submit" id="tuVerify" class="q-button q-primary">Entrar</button></form><button type="button" id="tuSignOut" class="q-button" hidden>Sair da conta</button><p id="tuAuthStatus" role="status" class="tu-status"></p></div><p class="tu-small">A consulta ao material usa busca de trechos e funciona sem IA. ${esc(privacy)} Confira sempre o raciocínio e as fontes.</p></aside></div></div>`;
  }
  // Inside a Lab the theory is a sibling tab; from the Tutor tab it opens the lesson.
  function showTheory(root,topicId,section){if(root.closest('#labsRoot')){window.Labs30.changeTab('theory');if(section)window.ExatasTheoryUI.jump(section);}else if(topicId&&typeof window.__openTheory==='function')window.__openTheory(topicId,section);}
  function detach(){if(session?.controller)session.controller.abort();unsubscribeAuth?.();unsubscribeAuth=null;session=null;suspended=null;}
  function setStatus(message){if(session){const node=session.root.querySelector('#tuStatus');if(node.textContent!==message)node.textContent=message;}}
  function clearPrivate(root){for(const id of ['tuQuestion','tuEmail','tuCode'])root.querySelector('#'+id).value='';root.querySelector('#tuMaterial').innerHTML='';}
  function remember(job){if(!session?.userId)return;const key=conversationKey(session.topicId);job?jobs.set(key,job):jobs.delete(key);}
  function updateAuth(){
    if(!session)return;const {root}=session,s=client.status();
    if(session.userId!==s.userId){
      session.controller?.abort();session.controller=null;
      if(session.userId){clearPrivate(root);conversations.clear();jobs.clear();setStatus(s.signedIn?'Acesso alterado. Recuperando os pedidos desta conta.':'Entre novamente para consultar os pedidos da sua conta.');}
      session.job=jobs.get((s.userId||'offline')+':'+session.topicId)||null;
      session.recoveryNeeded=isAsync()&&s.signedIn;
      session.userId=s.userId;
    }
    root.querySelector('#tuConnection').textContent=s.initializing?'Tutor IA · conferindo acesso':s.signedIn?(isTeam()?'Tutor IA · equipe conectada':'Tutor IA · acesso conectado'):s.available?(isTeam()?'Tutor IA · acesso reservado à equipe':'Tutor IA · entre para conversar'):'Tutor IA · aguardando ativação';
    root.querySelector('#tuConnection').dataset.connected=String(s.signedIn);
    root.querySelector('#tuAsk').disabled=!s.available||!s.signedIn||!!session.controller||(isAsync()&&(isPending(session.job)||session.recoveryNeeded));
    root.querySelector('#tuAuthInfo').textContent=s.signedIn?(isTeam()?'Conta da equipe conectada: ':'Conectado como ')+s.email:s.initializing?'Conferindo a identidade e a autorização desta conta.':s.available?(isLink()?(isTeam()?'Uso interno, reservado à única conta autorizada da equipe. Receba o link no e-mail dessa conta e abra-o para entrar.':'Receba um link de acesso no seu e-mail e abra-o para entrar.'):'Receba um código de acesso no seu e-mail.'):'A equipe ainda precisa ativar o serviço. Você já pode estudar as aulas e consultar os trechos do material.';
    if(s.authNotice)root.querySelector('#tuAuthStatus').textContent=s.authNotice;
    root.querySelector('#tuEmailForm').hidden=!s.available||s.signedIn||s.initializing;
    root.querySelector('#tuCodeForm').hidden=isLink()||!s.available||s.signedIn||!s.pendingEmail;
    root.querySelector('#tuSignOut').hidden=!s.signedIn;
    root.querySelector('#tuCancel').hidden=!session.controller;
    renderRun();
  }
  function runCopy(job){
    const descriptions={
      created:['Pedido preparado','O envio deste pedido ainda precisa ser confirmado.'],
      dispatching:['Enviando seu pedido','Aguardando a confirmação de recebimento da sua dúvida.'],
      dispatch_unknown:['Confirmação de envio pendente','Ainda não foi possível confirmar o envio. Retome a consulta para conferir o mesmo pedido.'],
      queued:['Seu pedido está na fila','Sua dúvida foi recebida. Você pode continuar estudando enquanto aguarda.'],
      in_progress:['Preparando a explicação','O tutor está trabalhando no seu pedido com os trechos deste assunto.'],
      suspended:['Pedido em espera','O processamento está pausado. Você pode consultar o material e conferir este pedido mais tarde.'],
      awaiting_delivery:['Aguardando a explicação','O processamento terminou, mas a resposta ainda precisa chegar à plataforma e ser conferida.'],
      completed:['Resposta recebida','Abra as referências da resposta para acompanhar o raciocínio.'],
      failed:['Não foi possível concluir','Este pedido terminou sem uma explicação disponível. Você pode escrever uma nova dúvida.'],
      expired:['O prazo deste pedido terminou','Não foi recebida uma resposta válida dentro do prazo. Você pode escrever uma nova dúvida.']
    };
    return descriptions[job?.state]||['Consultando seu pedido recente','Procurando um pedido desta conta para este assunto.'];
  }
  function renderRun(){
    if(!session)return;const {root,job,controller,recoveryNeeded}=session,box=root.querySelector('#tuRun'),s=client.status();
    box.hidden=!isAsync()||!s.signedIn||(!job&&!recoveryNeeded);
    if(box.hidden)return;
    const [title,detail]=runCopy(job);
    root.querySelector('#tuRunTitle').textContent=title;
    root.querySelector('#tuRunDetail').textContent=(job?.notFound?'Ainda não localizamos este pedido. Você pode conferir novamente ou encerrar esta espera neste dispositivo.':detail)+(job?.trackingPaused&&isPending(job)?' O acompanhamento automático está pausado neste dispositivo. Retome quando quiser; isso não cancela o pedido.':'')+(canDismiss(job)?' Encerrar a espera libera uma nova dúvida, mas não cancela um pedido que já tenha sido recebido pelo serviço.':'');
    box.dataset.state=job?.state||'checking';box.dataset.tracking=String(!!controller);
    const question=root.querySelector('#tuRunQuestion');question.hidden=!job?.question;question.textContent=job?.question?'Sua dúvida: '+job.question:'';
    const resume=root.querySelector('#tuResume');resume.hidden=!!controller||(!isPending(job)&&!recoveryNeeded);resume.textContent=job?'Retomar acompanhamento':'Consultar pedido recente';
    root.querySelector('#tuRetry').hidden=!!controller||!isPending(job)||job?.canRetry!==true;
    root.querySelector('#tuDismiss').hidden=!!controller||!canDismiss(job);
  }
  function renderConversation(){
    if(!session)return;const {root,topicId}=session,list=conversations.get(conversationKey(topicId))||[];
    root.querySelector('#tuConversation').innerHTML=list.map(m=>m.role==='user'?`<article class="tu-message"><strong>Você</strong><p>${esc(m.content)}</p></article>`:`<article class="tu-message"><strong>Tutor IA${m.result.needsMoreContext?' · precisa de mais contexto':''}</strong><p>${esc(m.result.answer)}</p>${m.result.steps.length?`<ol>${m.result.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>`:''}${m.result.checkQuestion?`<div class="tu-check"><strong>Confira se a ideia ficou clara</strong><p>${esc(m.result.checkQuestion)}</p></div>`:''}<div class="tu-citations">${m.result.citations.map(c=>c.book?`<span class="tu-book" title="Trecho do seu livro pessoal; o texto fica só no servidor.">Livro pessoal — ${esc(c.heading)}</span>`:`<button type="button" data-tutor-citation="${esc(c.sectionId)}">Ler: ${esc(c.heading)} ↗</button>`).join('')}${m.result.relatedTopic?`<button type="button" class="tu-related" data-tutor-related="${esc(m.result.relatedTopic.topicId)}">Abrir a aula: ${esc(m.result.relatedTopic.title)} →</button>`:''}</div></article>`).join('');
    root.querySelector('#tuClear').hidden=!list.length;
    root.querySelectorAll('[data-tutor-citation]').forEach(b=>b.onclick=()=>showTheory(root,session?.topicId,b.dataset.tutorCitation));
    root.querySelectorAll('[data-tutor-related]').forEach(b=>b.onclick=()=>{if(core.get(b.dataset.tutorRelated)&&typeof window.__openLab==='function')window.__openLab(b.dataset.tutorRelated);});
  }
  function stopTracking(){
    if(!session)return;session.controller?.abort();session.controller=null;
    if(isPending(session.job)){session.job={...session.job,trackingPaused:true,...(session.job.local?{state:'dispatch_unknown'}:{})};remember(session.job);}
    setStatus(isAsync()?'Acompanhamento interrompido neste dispositivo. O pedido pode continuar; retome para conferir.':'A espera foi interrompida neste dispositivo.');
    updateAuth();
  }
  function applyProgress(run,current,question){
    if(run.state==='none'){
      if(isPending(current.job)){current.job={...current.job,trackingPaused:true,notFound:true};remember(current.job);setStatus('Ainda não localizamos a confirmação do pedido anterior. Consulte o mesmo pedido ou encerre a espera neste dispositivo.');}
      else{current.job=null;remember(null);setStatus('Nenhum pedido recente neste assunto. Você pode enviar sua dúvida.');}
      current.recoveryNeeded=false;updateAuth();return;
    }
    const previous=current.job;
    current.job={...run,question:previous?.requestId===run.requestId?previous.question:(question||''),localDeadline:previous?.requestId===run.requestId?previous.localDeadline:run.localDeadline};
    current.recoveryNeeded=false;remember(current.job);
    const [title]=runCopy(run);
    setStatus(run.trackingPaused?'Acompanhamento pausado. Você pode retomar o mesmo pedido.':title+'.');
    updateAuth();
  }
  function storeAnswer(key,result,requestId,question){
    const list=conversations.get(key)||[];
    if(requestId&&list.some(m=>m.role==='assistant'&&m.requestId===requestId))return;
    conversations.set(key,[...list,...(question?[{role:'user',content:question}]:[]),{role:'assistant',content:result.answer,result,...(requestId?{requestId}:{})}].slice(-12));
  }
  async function operate(action='ask'){
    if(!session||session.controller)return;
    const current=session,{root,topicId}=current,key=conversationKey(topicId),asyncMode=isAsync(),question=root.querySelector('#tuQuestion').value.trim();
    if(action==='ask'){
      if(asyncMode&&(isPending(current.job)||current.recoveryNeeded)){setStatus('Consulte o pedido em andamento antes de enviar outra dúvida.');return;}
      if(question.length<4||question.length>1600){setStatus('Escreva uma dúvida entre 4 e 1.600 caracteres antes de enviar.');return;}
    }
    if(action==='retry'&&(!isPending(current.job)||current.job.canRetry!==true))return;
    if(action==='resume'&&!current.job?.requestId)action='latest';
    const history=conversations.get(key)||[],controller=new AbortController();current.controller=controller;updateAuth();
    setStatus(action==='latest'?'Consultando seu pedido mais recente neste assunto…':asyncMode?'Consultando o andamento do pedido…':'Buscando a teoria do assunto e preparando a explicação…');
    const active=()=>session===current&&current.controller===controller&&!controller.signal.aborted&&conversationKey(topicId)===key;
    try{
      const options={topicId,signal:controller.signal,onProgress:run=>{if(active())applyProgress(run,current,action==='ask'?question:'');}};
      let result;
      if(action==='ask')result=await client.ask({...options,question,mode:current.mode,history:history.map(m=>({role:m.role,content:m.content})),questionContext:current.questionContext||null});
      else if(action==='latest')result=await client.latest(options);
      else if(action==='retry')result=await client.retry({...options,requestId:current.job.requestId,canRetry:current.job.canRetry});
      else result=await client.resume({...options,requestId:current.job.requestId});
      if(!active())return;
      if(asyncMode){
        if(result.state==='completed'){
          const asked=current.job?.question||'';
          storeAnswer(key,result.result,result.requestId,asked);
          if(asked&&root.querySelector('#tuQuestion').value.trim()===asked)root.querySelector('#tuQuestion').value='';
          setStatus('Resposta pronta. Abra as referências para conferir a explicação.');
        }
      }else{
        storeAnswer(key,result,null,question);
        if(root.querySelector('#tuQuestion').value.trim()===question)root.querySelector('#tuQuestion').value='';
        setStatus('Resposta pronta. Abra as referências para conferir a explicação.');
      }
      renderConversation();
    }catch(e){
      if(active()){
        if(asyncMode&&isPending(current.job)){
          if(current.job.local&&e.definitive){current.job=null;current.recoveryNeeded=false;remember(null);}
          else{current.job={...current.job,trackingPaused:true,...(current.job.local?{state:'dispatch_unknown'}:{}),...(e.code==='not_found'?{notFound:true}:{})};remember(current.job);}
        }
        setStatus(e.message);
      }
    }finally{
      if(session===current&&current.controller===controller){current.controller=null;updateAuth();renderConversation();}
    }
  }
  function mount(root,topicId){
    detach();if(!root)return;
    const s=client.status(),current={root,topicId,mode:'explicar',questionContext:null,questionLabel:'',controller:null,userId:s.userId,job:jobs.get(conversationKey(topicId))||null,recoveryNeeded:isAsync()&&s.signedIn};
    session=current;
    root.querySelectorAll('[data-tutor-mode]').forEach(b=>b.onclick=()=>{if(session!==current)return;current.mode=b.dataset.tutorMode;root.querySelectorAll('[data-tutor-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
    root.querySelector('#tuForm').onsubmit=e=>{e.preventDefault();if(session===current)operate('ask');};
    root.querySelector('#tuCancel').onclick=()=>{if(session===current)stopTracking();};
    root.querySelector('#tuAboutClear').onclick=()=>{if(session!==current)return;current.questionContext=null;current.questionLabel='';renderAbout(current);setStatus('Os dados da questão não serão mais enviados nesta conversa.');root.querySelector('#tuQuestion').focus();};
    root.querySelector('#tuResume').onclick=()=>{if(session===current)operate(current.job?.requestId?'resume':'latest');};
    root.querySelector('#tuRetry').onclick=()=>{if(session===current&&current.job?.canRetry)operate('retry');};
    root.querySelector('#tuDismiss').onclick=()=>{if(session!==current||current.controller||!canDismiss(current.job))return;current.job=null;current.recoveryNeeded=false;remember(null);setStatus('Espera encerrada neste dispositivo. Um pedido recebido pode continuar no serviço. Nenhuma nova pergunta foi enviada.');updateAuth();};
    root.querySelector('#tuSearch').onclick=()=>{if(session!==current)return;const q=root.querySelector('#tuQuestion').value,hits=core.search(q,{topicId}),box=root.querySelector('#tuMaterial');box.innerHTML=core.tokens(q).length?'<h3>Consulta ao material · sem IA</h3>'+window.ExatasTheoryUI.resultsMarkup(hits):'<p>Digite um conceito ou uma dúvida para buscar trechos.</p>';window.ExatasTheoryUI.bindResults(box);setStatus('A consulta mostra trechos existentes da aula; não é uma resposta gerada por IA.');};
    root.querySelector('#tuReadTheory').onclick=()=>{if(session===current)showTheory(root,current.topicId);};
    root.querySelector('#tuClear').onclick=()=>{if(session!==current)return;stopTracking();conversations.delete(conversationKey(topicId));renderConversation();setStatus(isAsync()?'Histórico visual removido deste dispositivo. Isso não exclui nem cancela um pedido no serviço.':'Conversa removida desta sessão.');};
    const authAction=async(button,fn,message)=>{
      if(session!==current)return;const previousUser=client.status().userId;button.disabled=true;root.querySelector('#tuAuthStatus').textContent='Aguarde…';
      try{await fn();if(session===current)root.querySelector('#tuAuthStatus').textContent=message;}
      catch(e){if(session===current)root.querySelector('#tuAuthStatus').textContent=e.message;}
      finally{
        button.disabled=false;
        if(session===current){
          updateAuth();renderConversation();
          if(isAsync()&&client.status().signedIn&&client.status().userId!==previousUser)operate('latest');
        }
      }
    };
    root.querySelector('#tuEmailForm').onsubmit=e=>{e.preventDefault();authAction(root.querySelector('#tuSendCode'),()=>client.sendCode(root.querySelector('#tuEmail').value),isLink()?'Se a conta estiver autorizada, o link chegará ao seu e-mail. Abra esse link para entrar na plataforma.':'Se o acesso estiver disponível, o código chegará ao seu e-mail.');};
    root.querySelector('#tuCodeForm').onsubmit=e=>{e.preventDefault();authAction(root.querySelector('#tuVerify'),()=>client.verifyCode(root.querySelector('#tuCode').value),isAsync()?'Acesso confirmado. Recuperando seus pedidos deste assunto.':'Acesso confirmado. Você pode conversar com o tutor.');};
    root.querySelector('#tuSignOut').onclick=()=>{
      if(session!==current)return;current.controller?.abort();current.controller=null;current.job=null;current.recoveryNeeded=false;conversations.clear();jobs.clear();clearPrivate(root);renderConversation();
      authAction(root.querySelector('#tuSignOut'),()=>{const done=client.signOut();updateAuth();return done;},'Você saiu da conta.');
    };
    unsubscribeAuth=client.subscribe?.(()=>{
      if(session!==current)return;const previousUser=current.userId;updateAuth();renderConversation();
      if(isLink()&&isAsync()&&client.status().signedIn&&current.userId!==previousUser)operate('latest');
    })||null;
    renderConversation();updateAuth();applyDraft(current);
    if(current.recoveryNeeded)operate('latest');
  }
  window.ExatasTutorUI={markup,mount,detach,prefill};
  window.addEventListener('pagehide',()=>{
    const current=session;conversations.clear();jobs.clear();
    if(current){current.job=null;current.recoveryNeeded=false;renderConversation();clearPrivate(current.root);renderRun();setStatus(isAsync()?'A página foi fechada. Pedidos enviados podem continuar no serviço.':'A conversa foi encerrada ao sair da página.');}
    detach();if(current)suspended={root:current.root,topicId:current.topicId};
  });
  window.addEventListener('pageshow',()=>{
    const previous=suspended;suspended=null;
    if(previous&&document.getElementById('tutorRoot')===previous.root){
      mount(previous.root,previous.topicId);
      if(!isAsync())setStatus('Você pode iniciar uma nova conversa sobre este assunto.');
    }
  });
})();
