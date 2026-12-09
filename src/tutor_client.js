/* Browser credentials and temporary request handles never enter study backups. */
(() => {
  'use strict';
  const cfg=Object.freeze({...window.EXATAS_TUTOR_CONFIG});
  const provider=Object.hasOwn(cfg,'provider')?cfg.provider:'responses';
  const supportedProvider=new Set(['responses','gemini','workspace_agent']).has(provider);
  const authMode=Object.hasOwn(cfg,'authMode')?cfg.authMode:'email_otp';
  const accessMode=Object.hasOwn(cfg,'accessMode')?cfg.accessMode:'authenticated';
  const supportedAccess=['email_otp','magic_link'].includes(authMode)&&['authenticated','single_account'].includes(accessMode);
  const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  // Same id shape as supabase/functions/labs-tutor/books.mjs (prefix + CHUNK_ID).
  const BOOK_CITATION=/^livro:[a-z0-9_]{3,40}:\d{1,4}:\d{1,6}$/;
  const pendingStates=new Set(['created','dispatching','dispatch_unknown','queued','in_progress','suspended','awaiting_delivery']);
  const terminalErrors=new Set(['REQUEST_EXPIRED','AGENT_TRIGGER_REJECTED','AGENT_RUN_FAILED','DELIVERY_TOKEN_CHANGED','AGENT_CONFIGURATION_CHANGED']);
  const rejectedBeforeCreation=new Set(['INVALID_BODY','INVALID_ACTION','INVALID_TOPIC','INVALID_CORPUS','INVALID_REQUEST_ID','INVALID_QUESTION','INVALID_MODE','INVALID_HISTORY','INVALID_QUESTION_CONTEXT','INVALID_JSON','INVALID_AGENT_REQUEST','AUTH_REQUIRED','TEAM_ACCESS_DENIED','ORIGIN_NOT_ALLOWED','TOPIC_UNAVAILABLE','CORPUS_MISMATCH','BODY_TOO_LARGE','JSON_REQUIRED','RATE_LIMIT','TUTOR_NOT_CONFIGURED','CONTENT_UNAVAILABLE']);
  let auth=null,pendingEmail='',authGeneration=0,initializing=false,authNotice='',initialization=null;
  const listeners=new Set();
  const configured=()=>supportedProvider&&supportedAccess&&cfg.enabled===true&&/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.supabaseUrl||'')&&/^sb_publishable_/.test(cfg.publishableKey||'');
  // The Windows app serves the page from app://exatas/ and signs in with an e-mailed code.
  const available=()=>configured()&&(authMode==='magic_link'?/^https:/:/^(https?:|app:\/\/exatas\/)/).test(window.location.href);
  const signedIn=()=>!!(auth&&auth.expiresAt>Date.now()+5000);
  const error=(code,message,details={})=>Object.assign(new Error(message),{code,...details});
  function status(){return {configured:configured(),available:available(),provider,authMode,accessMode,signedIn:signedIn(),userId:signedIn()?auth.userId:'',email:signedIn()?auth.email:'',pendingEmail,initializing,authNotice};}
  const notify=()=>{for(const listener of listeners)try{listener(status());}catch{/* UI listeners cannot change authentication. */}};
  const subscribe=listener=>{if(typeof listener!=='function')return ()=>{};listeners.add(listener);return ()=>listeners.delete(listener);};
  async function request(path,{body,token,signal,method='POST',withStatus=false}={}){
    if(!available())throw error('not_configured','O tutor ainda não está ativado nesta versão. Você pode consultar toda a teoria sem conexão.');
    const generation=authGeneration,controller=new AbortController();
    const abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});
    if(signal?.aborted)controller.abort();
    const timeout=setTimeout(abort,45000);
    try{
      const response=await fetch(cfg.supabaseUrl+path,{method,headers:{'Content-Type':'application/json','apikey':cfg.publishableKey,...(token?{'Authorization':'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal,credentials:'omit',cache:'no-store'});
      if(controller.signal.aborted)throw Object.assign(new Error('Aborted'),{name:'AbortError'});
      let data;try{data=response.status===204?{}:await response.json();}catch{throw error('invalid_response','O serviço não retornou uma resposta válida. Tente novamente.');}
      if(!response.ok){
        const failure=(code,message)=>error(code,message,{definitive:body?.action==='ask'&&rejectedBeforeCreation.has(data?.error)});
        if(response.status===401){if(token&&generation===authGeneration&&auth?.accessToken===token)auth=null;throw failure('auth','Sua sessão expirou. Entre novamente para continuar.');}
        if(response.status===403&&data?.error==='TEAM_ACCESS_DENIED'){
          if(token&&generation===authGeneration&&auth?.accessToken===token){auth=null;authNotice='Este tutor está reservado à conta autorizada da equipe.';notify();}
          throw failure('team_access','Este tutor está reservado à conta autorizada da equipe.');
        }
        if(data?.error==='MODEL_RATE_LIMIT')throw failure('provider_limit','O tutor atingiu o limite temporário de respostas. Tente novamente mais tarde. Você pode continuar consultando o material.');
        if(response.status===429)throw failure('limit','O limite temporário de solicitações foi atingido. Aguarde antes de tentar novamente.');
        if(provider==='gemini'){
          if(data?.error==='TUTOR_NOT_CONFIGURED')throw failure('not_configured','O tutor ainda precisa ser ativado pela equipe. A teoria e a consulta ao material continuam disponíveis.');
          if(data?.error==='TIMEOUT')throw failure('timeout','O tutor demorou mais que o esperado. Tente enviar sua dúvida novamente.');
          if(data?.error==='INVALID_MODEL_OUTPUT'||data?.error==='MISSING_CITATIONS')throw failure('invalid_response','A resposta não pôde ser conferida. Tente enviar sua dúvida novamente.');
          if(data?.error==='ANSWER_LEAK')throw failure('answer_leak','A resposta entregaria o gabarito antes da hora e foi bloqueada. Tente de novo, ou escolha "Ver um passo a passo" para ver a resolução completa.');
          if(data?.error==='INVALID_QUESTION_CONTEXT')throw failure('question_context','Os dados da questão não puderam ser enviados. Feche o aviso "Sobre a questão" e escreva sua dúvida.');
        }
        if(response.status===409){
          if(data?.error==='REQUEST_CONFLICT')throw failure('conflict','Não foi possível retomar este pedido. Consulte seu pedido recente antes de enviar outra dúvida.');
          throw failure('version','Esta versão das aulas difere da base do tutor. Abra a versão atualizada da plataforma para conversar.');
        }
        if(response.status===404&&data?.error==='REQUEST_NOT_FOUND')throw error('not_found','Este pedido ainda não foi localizado. Consulte novamente para conferir se o envio foi recebido.');
        if(response.status===400&&path==='/auth/v1/verify')throw error('code','O código está inválido ou expirou. Confira o e-mail ou solicite outro código.');
        throw failure('service','O tutor está indisponível no momento. A teoria e a consulta ao material continuam disponíveis.');
      }
      return withStatus?{data,statusCode:response.status}:data;
    }catch(e){if(e.name==='AbortError')throw error(signal?.aborted?'cancelled':'timeout',signal?.aborted?'Acompanhamento interrompido neste dispositivo.':provider==='gemini'?'O tutor demorou mais que o esperado. Tente enviar sua dúvida novamente.':'A resposta demorou mais que o esperado. Consulte o pedido para conferir seu andamento.');throw e.code?e:error('network',provider==='gemini'?'Não foi possível conectar. Confira a conexão e tente novamente.':'Não foi possível conectar. Confira a conexão e consulte novamente o pedido.');}
    finally{clearTimeout(timeout);signal?.removeEventListener('abort',abort);}
  }
  async function sendCode(email){
    const value=String(email||'').trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)||value.length>254)throw error('email','Digite um e-mail válido.');
    const generation=++authGeneration;
    auth=null;pendingEmail='';initializing=false;authNotice='';notify();
    const redirect=authMode==='magic_link'?'?redirect_to='+encodeURIComponent(new URL(window.location.href).origin):'';
    await request('/auth/v1/otp'+redirect,{body:{email:value,create_user:true}});
    if(generation!==authGeneration)return;
    pendingEmail=value;notify();
  }
  async function verifiedIdentity(token,generation){
    const user=await request('/auth/v1/user',{token,method:'GET'});
    if(generation!==authGeneration)return null;
    if(!user||!UUID.test(user.id||'')||typeof user.email!=='string'||!user.email.trim()||user.email.length>254||user.is_anonymous===true)throw error('auth','Não foi possível confirmar seu acesso. Solicite um novo link.');
    const session=await request('/functions/v1/'+cfg.functionName,{token,body:{action:'session'}});
    if(generation!==authGeneration)return null;
    if(!session||session.kind!=='tutor_session'||session.accessMode!==accessMode||session.userId!==user.id||typeof session.email!=='string'||session.email.trim().toLowerCase()!==user.email.trim().toLowerCase())throw error('auth','Não foi possível confirmar o acesso autorizado ao tutor.');
    return {userId:user.id,email:session.email};
  }
  function initialize(){
    if(initialization)return initialization;
    const take=window.ExatasTutorAuthReturn;
    delete window.ExatasTutorAuthReturn;
    let returned=typeof take==='function'?take():null;
    if(!returned){initialization=Promise.resolve(status());return initialization;}
    const generation=++authGeneration;auth=null;pendingEmail='';initializing=true;authNotice='Conferindo o acesso da equipe…';notify();
    initialization=(async()=>{
      try{
        if(authMode!=='magic_link'||!available())throw error('not_configured','O acesso por link não está disponível nesta versão da plataforma.');
        if(returned.kind!=='session'||typeof returned.accessToken!=='string'||returned.accessToken.length>16000||!Number.isFinite(returned.expiresAt)||returned.expiresAt<=Date.now()+5000)throw error('link','Este link está inválido ou expirou. Solicite um novo link de acesso.');
        const token=returned.accessToken,expiresAt=Math.min(returned.expiresAt,Date.now()+86400000);returned=null;
        const identity=await verifiedIdentity(token,generation);
        if(generation!==authGeneration||!identity)return;
        if(expiresAt<=Date.now()+5000)throw error('link','Este link expirou. Solicite um novo link de acesso.');
        auth={accessToken:token,...identity,expiresAt};authNotice='Acesso da equipe confirmado. Você pode conversar com o tutor.';
      }catch(e){if(generation===authGeneration){auth=null;authNotice=e.code?e.message:'Não foi possível confirmar o acesso. Solicite um novo link.';}}
      finally{returned=null;if(generation===authGeneration){initializing=false;notify();}}
      return status();
    })();
    return initialization;
  }
  async function verifyCode(code){
    if(authMode==='magic_link')throw error('link','Abra o link recebido no e-mail da conta autorizada da equipe.');
    if(!pendingEmail)throw error('email','Solicite primeiro seu código de acesso.');
    const token=String(code||'').trim();if(!/^\d{6,10}$/.test(token))throw error('code','Digite o código numérico recebido por e-mail.');
    const generation=authGeneration,email=pendingEmail;
    const data=await request('/auth/v1/verify',{body:{email,token,type:'email'}});
    if(generation!==authGeneration)return;
    if(typeof data.access_token!=='string'||!data.user?.id)throw error('auth','Não foi possível confirmar seu acesso.');
    const identity=accessMode==='single_account'?await verifiedIdentity(data.access_token,generation):{userId:data.user.id,email:data.user.email||email};
    if(generation!==authGeneration||!identity)return;
    auth={accessToken:data.access_token,...identity,expiresAt:Date.now()+Math.min(86400,Math.max(0,Number(data.expires_in)||0))*1000};pendingEmail='';notify();
  }
  async function signOut(){
    const token=auth?.accessToken;auth=null;pendingEmail='';authGeneration++;initializing=false;authNotice='';notify();
    if(token)try{await request('/auth/v1/logout?scope=local',{token});}catch{/* The local identity was already discarded. */}
  }
  function capture(topicId){
    if(!signedIn())throw error('auth','Entre para conversar com o tutor.');
    if(!window.ExatasTheory.get(topicId))throw error('topic','Escolha um assunto do catálogo.');
    return {generation:authGeneration,userId:auth.userId,token:auth.accessToken};
  }
  function guard(identity,signal){
    if(signal?.aborted)throw error('cancelled','Acompanhamento interrompido neste dispositivo.');
    if(!signedIn())throw error('auth','Sua sessão expirou. Entre novamente para continuar.');
    if(identity.generation!==authGeneration||identity.userId!==auth.userId||identity.token!==auth.accessToken)throw error('session_changed','O acesso mudou. Consulte os pedidos da conta atual.');
  }
  function validateAnswer(data,topicId,agent=false){
    if(!data||typeof data.answer!=='string'||!data.answer.trim()||data.answer.length>7000||!Array.isArray(data.steps)||data.steps.length>8||!data.steps.every(s=>typeof s==='string'&&s.length<=1800)||typeof data.checkQuestion!=='string'||data.checkQuestion.length>1000||!Array.isArray(data.citations)||data.citations.length>8||typeof data.needsMoreContext!=='boolean')throw error('invalid_response','A resposta não pôde ser conferida. Consulte novamente o pedido.');
    if(agent&&[data.answer,data.checkQuestion,...data.steps].some(s=>/https?:\/\/(?:[a-z0-9-]+\.)?(?:chatgpt\.com|chat\.openai\.com)(?:[\/:?#]|$)/i.test(s)))throw error('invalid_response','A resposta não pôde ser conferida para exibição na plataforma.');
    const allowed=new Map(window.ExatasTheory.passages(window.ExatasTheory.get(topicId)).map(p=>[p.id,p]));
    // Excerpts from the owner's private book library stay on the server; only a label is shown.
    // Accepted from the Edge Function only (never the workspace agent), for this topic, in the exact shape books.mjs emits.
    for(const c of data.citations)if(!agent&&c&&typeof c.id==='string'&&BOOK_CITATION.test(c.id)&&c.sectionId==='livro'&&c.topicId===topicId&&typeof c.heading==='string'&&c.heading.trim()&&c.heading.length<=300&&!allowed.has(c.id))
      allowed.set(c.id,{id:c.id,topicId,sectionId:'livro',heading:c.heading.replace(/\s+/g,' ').trim(),book:true});
    if(data.citations.some(c=>!c||typeof c.id!=='string'||!allowed.has(c.id))||(!data.needsMoreContext&&!data.citations.length))throw error('citation','A resposta não trouxe referências verificáveis do assunto. Consulte novamente o pedido.');
    // A suggested lesson is shown only when it exists in this catalog; its title comes from the catalog, never from the server.
    const related=data.needsMoreContext&&data.relatedTopic&&typeof data.relatedTopic.topicId==='string'&&data.relatedTopic.topicId!==topicId?window.ExatasTheory.get(data.relatedTopic.topicId):null;
    return {answer:data.answer,steps:[...data.steps],checkQuestion:data.checkQuestion,needsMoreContext:data.needsMoreContext,citations:[...new Set(data.citations.map(c=>c.id))].map(id=>allowed.get(id)),...(related?{relatedTopic:{topicId:data.relatedTopic.topicId,title:related.topicTitle}}:{})};
  }
  function validateRun(data,topicId,requestId,statusCode,allowNone){
    const invalid=()=>error('invalid_response','O andamento do pedido não pôde ser conferido. Consulte novamente.');
    if(!data||data.kind!=='agent_run'||data.topicId!==topicId||data.corpusHash!==window.EXATAS_THEORY_MANIFEST.corpusHash)throw invalid();
    if(data.state==='none'){
      if(!allowNone||statusCode!==200||data.requestId!==null)throw invalid();
      return {kind:'agent_run',requestId:null,topicId,corpusHash:data.corpusHash,state:'none',canRetry:false};
    }
    if(typeof data.requestId!=='string'||!UUID.test(data.requestId)||(requestId&&data.requestId!==requestId))throw invalid();
    const result={kind:'agent_run',requestId:data.requestId,topicId,corpusHash:data.corpusHash,state:data.state,canRetry:false};
    if(data.state==='completed'){
      if(statusCode!==200)throw invalid();
      result.result=validateAnswer(data.result,topicId,true);
    }else if(pendingStates.has(data.state)){
      if(statusCode!==202||typeof data.canRetry!=='boolean'||typeof data.expiresAt!=='string'||!Number.isFinite(Date.parse(data.expiresAt))||!Number.isFinite(data.pollAfterMs)||data.pollAfterMs<0||data.pollAfterMs>60000)throw invalid();
      if(data.canRetry&&!['created','dispatching','dispatch_unknown'].includes(data.state))throw invalid();
      result.canRetry=data.canRetry;result.expiresAt=data.expiresAt;result.pollAfterMs=Math.min(15000,Math.max(1000,data.pollAfterMs));
    }else if(data.state==='failed'||data.state==='expired'){
      if(statusCode!==200||!terminalErrors.has(data.errorCode))throw invalid();
      result.errorCode=data.errorCode;
    }else throw invalid();
    return result;
  }
  function pause(ms,signal){
    return new Promise((resolve,reject)=>{
      let timer;
      const stop=()=>{clearTimeout(timer);signal?.removeEventListener('abort',stop);reject(error('cancelled','Acompanhamento interrompido neste dispositivo.'));};
      if(signal?.aborted){stop();return;}
      timer=setTimeout(()=>{signal?.removeEventListener('abort',stop);resolve();},ms);
      signal?.addEventListener('abort',stop,{once:true});
    });
  }
  function newRequestId(){
    if(window.crypto?.randomUUID)return window.crypto.randomUUID();
    if(!window.crypto?.getRandomValues)throw error('unavailable','Não foi possível preparar um pedido seguro neste navegador. Abra a plataforma em um navegador atualizado.');
    const bytes=window.crypto.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
    const hex=[...bytes].map(b=>b.toString(16).padStart(2,'0')).join('');return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
  }
  async function workspace(action,{topicId,requestId,question,mode,history,signal,onProgress}={}){
    if(provider!=='workspace_agent')throw error('unavailable','Este tipo de acompanhamento não está disponível nesta versão.');
    const identity=capture(topicId),corpusHash=window.EXATAS_THEORY_MANIFEST.corpusHash;
    if(action!=='latest'&&(!requestId||!UUID.test(requestId)))throw error('request','Não foi possível identificar o pedido a acompanhar.');
    const notify=value=>{guard(identity,signal);if(typeof onProgress==='function')onProgress(value);};
    const fetchRun=async(nextAction,id)=>{
      guard(identity,signal);
      const body={action:nextAction,topicId,corpusHash,...(id?{requestId:id}:{})};
      if(nextAction==='ask')Object.assign(body,{question,mode,history});
      const {data,statusCode}=await request('/functions/v1/'+cfg.functionName,{token:identity.token,signal,body,withStatus:true});
      guard(identity,signal);return validateRun(data,topicId,id,statusCode,nextAction==='latest');
    };
    if(action==='ask')notify({kind:'agent_run',requestId,topicId,corpusHash,state:'dispatching',canRetry:false,local:true,localDeadline:Date.now()+1800000});
    let run=await fetchRun(action,requestId);notify(run);
    const started=Date.now();let delay=run.pollAfterMs||2000;
    for(let attempt=0;pendingStates.has(run.state)&&attempt<12&&Date.now()-started<120000;attempt++){
      // An uncertain dispatch or suspended run needs a deliberate user choice, never another trigger.
      if(run.canRetry||run.state==='dispatch_unknown'||run.state==='suspended')break;
      await pause(Math.min(delay,Math.max(1,120000-(Date.now()-started))),signal);
      guard(identity,signal);
      if(Date.now()-started>=120000)break;
      run=await fetchRun('status',run.requestId);notify(run);
      delay=Math.min(15000,Math.max(run.pollAfterMs||1000,Math.ceil(delay*1.5)));
    }
    if(pendingStates.has(run.state)){run={...run,trackingPaused:true};notify(run);}
    return run;
  }
  async function ask({topicId,question,mode='explicar',history=[],questionContext=null,signal,onProgress}){
    const identity=capture(topicId),q=String(question||'').trim();
    if(q.length<4||q.length>1600)throw error('question','Escreva uma dúvida entre 4 e 1.600 caracteres.');
    const cleanHistory=history.slice(-4).map(m=>({role:m.role,content:String(m.content).slice(0,1600)}));
    if(provider==='workspace_agent')return workspace('ask',{topicId,question:q,mode,history:cleanHistory,requestId:newRequestId(),signal,onProgress});
    const data=await request('/functions/v1/'+cfg.functionName,{token:identity.token,signal,body:{topicId,question:q,mode,history:cleanHistory,corpusHash:window.EXATAS_THEORY_MANIFEST.corpusHash,...(questionContext&&typeof questionContext==='object'?{questionContext}:{})}});
    guard(identity,signal);return validateAnswer(data,topicId);
  }
  const latest=options=>workspace('latest',options);
  const resume=options=>workspace('status',options);
  // Only the explicit retry control invokes this method; polling and reopening use status/latest.
  const retry=options=>options?.canRetry===true?workspace('retry',options):Promise.reject(error('retry','Consulte o andamento deste pedido antes de tentar o envio novamente.'));
  window.ExatasTutorClient={status,subscribe,initialize,sendCode,verifyCode,signOut,ask,latest,resume,retry};
  initialize();
})();
