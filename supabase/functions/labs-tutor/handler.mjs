/* Authenticated teaching endpoint. Provider and agent are server-selected. */
import {validateInput,validateOutput,POLICY,POLICY_V3,schema,fail,leaksAnswer,mayRevealKey,relatedTopics} from '../_shared/tutor_contract.mjs';
import {validateWorkspaceInput,handleWorkspaceAgent} from './workspace_agent.mjs';
import {isGeminiConfigured,generateGeminiAnswer} from './gemini.mjs';
import {fetchBookExcerpts} from './books.mjs';
const MAX_BYTES=18000;
// The Windows app serves its page from this fixed custom-scheme origin. It is
// accepted only when listed explicitly in ALLOWED_ORIGINS.
export const DESKTOP_ORIGIN='app://exatas';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const normalizedEmail=value=>typeof value==='string'&&value.trim().length<=254&&/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(value.trim())?value.trim().toLowerCase():'';
const namedKey=(env,name)=>{try{const data=JSON.parse(env(name)||'{}');return typeof data.default==='string'?data.default:'';}catch{return '';}};
const response=(status,data,origin='')=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin',...(origin?{'Access-Control-Allow-Origin':origin}:{}),'Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'}});

async function readBody(request){
  if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw fail(415,'JSON_REQUIRED');
  if(Number(request.headers.get('content-length'))>MAX_BYTES)throw fail(413,'BODY_TOO_LARGE');
  const reader=request.body?.getReader();if(!reader)throw fail(400,'INVALID_BODY');
  let size=0;const pieces=[];
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES){await reader.cancel();throw fail(413,'BODY_TOO_LARGE');}pieces.push(value);}}
  finally{reader.releaseLock();}
  const bytes=new Uint8Array(size);let offset=0;for(const part of pieces){bytes.set(part,offset);offset+=part.length;}
  try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{throw fail(400,'INVALID_JSON');}
}
export function createTutorHandler({env,fetchImpl=fetch}){
  return async request=>{
    const origin=request.headers.get('Origin')||'';
    const allowed=new Set(env('ALLOWED_ORIGINS').split(',').map(s=>s.trim()).filter(s=>/^https:\/\/[^/]+$/.test(s)||/^http:\/\/localhost(?::\d+)?$/.test(s)||s===DESKTOP_ORIGIN));
    if(!origin||!allowed.has(origin))return response(403,{error:'ORIGIN_NOT_ALLOWED'});
    if(request.method==='OPTIONS')return response(200,{ok:true},origin);
    if(request.method!=='POST')return response(405,{error:'METHOD_NOT_ALLOWED'},origin);
    const authorization=request.headers.get('Authorization')||'';
    if(!/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(authorization))return response(401,{error:'AUTH_REQUIRED'},origin);
    const base=env('SUPABASE_URL').replace(/\/$/,'');
    const publicKey=env('LABS_SUPABASE_PUBLISHABLE_KEY')||namedKey(env,'SUPABASE_PUBLISHABLE_KEYS');
    const serviceKey=env('LABS_SUPABASE_SECRET_KEY')||namedKey(env,'SUPABASE_SECRET_KEYS');
    // An omitted access setting must never silently open the tutor to every account.
    const accessMode=env('LABS_ACCESS_MODE')||'single_account';
    const teamEmail=normalizedEmail(env('LABS_TEAM_EMAIL'));
    const teamUserId=env('LABS_TEAM_USER_ID').trim().toLowerCase();
    if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)||!publicKey.startsWith('sb_publishable_')||!['single_account','authenticated'].includes(accessMode)||(accessMode==='single_account'&&(!teamEmail||(teamUserId&&!UUID.test(teamUserId)))))return response(503,{error:'TUTOR_NOT_CONFIGURED'},origin);
    const provider=env('LABS_TUTOR_PROVIDER')||'responses';
    const providerKey=env('OPENAI_API_KEY'),model=env('OPENAI_MODEL');
    const geminiKey=env('GEMINI_API_KEY'),geminiModel=env('GEMINI_MODEL');
    const providerConfigured=serviceKey.startsWith('sb_secret_')&&['responses','workspace_agent','gemini'].includes(provider)&&!(provider==='responses'&&(!providerKey||!model))&&!(provider==='gemini'&&!isGeminiConfigured(geminiKey,geminiModel));
    const controller=new AbortController(),onAbort=()=>controller.abort();
    request.signal?.addEventListener('abort',onAbort,{once:true});
    if(request.signal?.aborted)onAbort();
    const timer=setTimeout(onAbort,40000);
    async function jsonFetch(url,options={}){
      const res=await fetchImpl(url,{...options,signal:controller.signal});let data;
      try{data=await res.json();}catch{throw fail(502,'INVALID_UPSTREAM');}
      return {res,data};
    }
    const headers={'apikey':publicKey,'Authorization':authorization,'Content-Type':'application/json'};
    try{
      const raw=await readBody(request);
      const sessionRequest=raw?.action==='session';
      if(sessionRequest&&(typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).length!==1))throw fail(400,'INVALID_BODY');
      if(!sessionRequest&&!providerConfigured)throw fail(503,'TUTOR_NOT_CONFIGURED');
      const input=sessionRequest?null:provider==='workspace_agent'?validateWorkspaceInput(raw):validateInput(raw);
      // getUser hits Auth; merely decoding a JWT never authenticates a learner.
      const auth=await jsonFetch(base+'/auth/v1/user',{headers});
      if(!auth.res.ok||typeof auth.data?.id!=='string'||!UUID.test(auth.data.id)||auth.data.is_anonymous===true)throw fail(401,'AUTH_REQUIRED');
      const email=normalizedEmail(auth.data.email);
      if(accessMode==='single_account'&&(!email||email!==teamEmail||typeof auth.data.email_confirmed_at!=='string'||!Number.isFinite(Date.parse(auth.data.email_confirmed_at))||(teamUserId&&auth.data.id.toLowerCase()!==teamUserId)))throw fail(403,'TEAM_ACCESS_DENIED');
      if(sessionRequest)return response(200,{kind:'tutor_session',accessMode,userId:auth.data.id,email},origin);
      const topic=await jsonFetch(base+'/rest/v1/lab_theory_topics?topic_id=eq.'+encodeURIComponent(input.topicId)+'&select=topic_id,title,corpus_hash,connections:body->connections,prerequisites:body->prerequisites&limit=1',{headers});
      if(!topic.res.ok)throw fail(503,'CONTENT_UNAVAILABLE');
      if(!Array.isArray(topic.data)||!topic.data.length)throw fail(404,'TOPIC_UNAVAILABLE');
      if(topic.data[0].corpus_hash!==input.corpusHash)throw fail(409,'CORPUS_MISMATCH');
      if(provider==='workspace_agent'){
        const result=await handleWorkspaceAgent({input,userId:auth.data.id,base,serviceKey,headers,jsonFetch,fetchImpl,signal:controller.signal,env});
        return response(result.status,result.body,origin);
      }
      const retrieval=await jsonFetch(base+'/rest/v1/rpc/lab_search_theory',{method:'POST',headers,body:JSON.stringify({p_topic_id:input.topicId,p_query:input.question,p_limit:7})});
      if(!retrieval.res.ok||!Array.isArray(retrieval.data))throw fail(503,'CONTENT_UNAVAILABLE');
      let remainingChars=18000;
      // Citation authorization follows the transmitted text, including truncation.
      // A retrieved passage beyond the budget must not authorize an unseen source.
      const chunks=retrieval.data.filter(c=>c&&c.topic_id===input.topicId&&typeof c.body==='string'&&typeof c.chunk_id==='string').slice(0,7).flatMap(c=>{
        const body=c.body.slice(0,Math.min(3000,remainingChars));remainingChars-=body.length;
        return body.trim()?[{...c,body}]:[];
      });
      if(!chunks.length)return response(200,{answer:'Ainda não há trechos publicados suficientes para este assunto.',steps:[],checkQuestion:'Qual conceito você deseja estudar?',citations:[],needsMoreContext:true},origin);
      const usage=await jsonFetch(base+'/rest/v1/rpc/lab_reserve_tutor_request',{method:'POST',headers:{'apikey':serviceKey,'Content-Type':'application/json'},body:JSON.stringify({p_user_id:auth.data.id})});
      if(!usage.res.ok){if(usage.data?.message==='TUTOR_RATE_LIMIT')throw fail(429,'RATE_LIMIT');throw fail(503,'BUDGET_UNAVAILABLE');}
      // The owner's personal books add excerpts on the same topic within the
      // remaining budget; they become citable chunks like the theory passages.
      chunks.push(...await fetchBookExcerpts({base,serviceKey,userId:auth.data.id,topicId:input.topicId,question:input.question,maxChars:Math.min(5400,remainingChars),jsonFetch}));
      const material=chunks.map(c=>({id:c.chunk_id,title:c.heading,text:c.body}));
      const sources=[...new Map(chunks.flatMap(c=>Array.isArray(c.sources)?c.sources:[]).map(s=>[s.title+'|'+s.pages,s])).values()].slice(0,12).map(s=>({title:String(s.title||'').slice(0,240),pages:String(s.pages||'').slice(0,100),coverage:String(s.coverage||'').slice(0,40),note:String(s.note||'').slice(0,300)}));
      if(provider==='gemini'){
        const related=relatedTopics(input.topicId,topic.data[0].connections,topic.data[0].prerequisites);
        const qc=input.questionContext;
        const context={topic:topic.data[0].title,mode:input.mode,material,sources,history:input.history,question:input.question};
        if(qc)context.questao={enunciado:qc.stem,dados:qc.context,alternativas:qc.options,respostaDoAluno:qc.chosen,comentarioDaAlternativa:qc.chosenFeedback,gabarito:qc.answer,tentativas:qc.attempts,acertou:qc.correct,podeRevelarGabarito:mayRevealKey(qc,input.mode)};
        if(related.length)context.relacionados=related;
        const ask=extra=>generateGeminiAnswer({apiKey:geminiKey,model:geminiModel,context:extra?{...context,lembrete:extra}:context,chunks,fetchImpl,signal:controller.signal,policy:POLICY_V3,related});
        let result=await ask();
        // The key must not reach the learner before it is allowed; one corrective retry, then refuse.
        if(leaksAnswer(result,qc,input.mode)){
          result=await ask('A resposta anterior revelou o gabarito, o que não é permitido agora. Reescreva só com diagnóstico e pista, sem o resultado, sem a alternativa correta e sem a letra dela.');
          if(leaksAnswer(result,qc,input.mode))throw fail(502,'ANSWER_LEAK');
        }
        return response(200,{...result,corpusHash:input.corpusHash},origin);
      }
      const payload={model,store:false,max_output_tokens:2200,instructions:POLICY,input:[{role:'user',content:JSON.stringify({topic:topic.data[0].title,mode:input.mode,material,sources,history:input.history,question:input.question})}],text:{format:{type:'json_schema',name:'labs_tutor_answer',strict:true,schema:schema(chunks.map(c=>c.chunk_id))}}};
      const generated=await jsonFetch('https://api.openai.com/v1/responses',{method:'POST',headers:{'Authorization':'Bearer '+providerKey,'Content-Type':'application/json'},body:JSON.stringify(payload)});
      if(!generated.res.ok||generated.data.status!=='completed')throw fail(503,'MODEL_UNAVAILABLE');
      const content=(generated.data.output||[]).flatMap(o=>o.type==='message'&&o.role==='assistant'?o.content||[]:[]);
      if(content.some(c=>c.type==='refusal'))return response(200,{answer:'Não consigo responder dessa forma. Podemos retomar os conceitos e exemplos desta aula.',steps:[],checkQuestion:'Qual parte da teoria você quer compreender?',citations:[],needsMoreContext:true},origin);
      const text=content.filter(c=>c.type==='output_text').map(c=>c.text).join('');
      if(text.length>20000)throw fail(502,'INVALID_MODEL_OUTPUT');
      let parsed;try{parsed=JSON.parse(text);}catch{throw fail(502,'INVALID_MODEL_OUTPUT');}
      const result=validateOutput(parsed,chunks);
      return response(200,{...result,corpusHash:input.corpusHash},origin);
    }catch(e){return response(e.name==='AbortError'?504:e.status||503,{error:e.name==='AbortError'?'TIMEOUT':e.code||'SERVICE_UNAVAILABLE'},origin);}
    finally{clearTimeout(timer);request.signal?.removeEventListener('abort',onAbort);}
  };
}

export const __test={validateInput,validateOutput,POLICY};
