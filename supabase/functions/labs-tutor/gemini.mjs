/* Server-only Gemini REST adapter. The learner never selects a destination or model. */
import {fail,POLICY,schema,validateOutput} from '../_shared/tutor_contract.mjs';

const API='https://generativelanguage.googleapis.com/v1beta/models/';
const MAX_RESPONSE_BYTES=65536;
const MAX_OUTPUT_CHARS=20000;
const MAX_RETRIES=2;
const RETRY_DELAYS_MS=[700,1800];
const BLOCK_REASONS=new Set(['SAFETY','OTHER','BLOCKLIST','PROHIBITED_CONTENT']);
const REFUSAL_REASONS=new Set(['SAFETY','RECITATION','BLOCKLIST','PROHIBITED_CONTENT','SPII','IMAGE_SAFETY','IMAGE_PROHIBITED_CONTENT','IMAGE_RECITATION','ESCALATION']);
const isObject=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
const invalid=()=>fail(502,'INVALID_MODEL_OUTPUT');
const aborted=()=>new DOMException('Provider request aborted','AbortError');
const cancel=body=>{try{Promise.resolve(body?.cancel()).catch(()=>{});}catch{/* Cancellation must not disclose an upstream exception. */}};

export function isGeminiConfigured(apiKey,model){
  return typeof apiKey==='string'&&apiKey.length>0&&apiKey.length<=4096&&!/\s/.test(apiKey)&&
    typeof model==='string'&&model.length<=128&&/^gemini-[a-z0-9]+(?:[._-][a-z0-9]+)*$/.test(model);
}

async function readBoundedJson(response,signal){
  if(signal?.aborted){cancel(response.body);throw aborted();}
  if(!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')||'')||Number(response.headers.get('content-length'))>MAX_RESPONSE_BYTES){
    cancel(response.body);throw invalid();
  }
  const reader=response.body?.getReader();if(!reader)throw invalid();
  let size=0,rejectAbort;const pieces=[];
  const interruption=new Promise((_,reject)=>{rejectAbort=reject;});
  const abort=()=>{rejectAbort(aborted());cancel(reader);};
  signal?.addEventListener('abort',abort,{once:true});
  if(signal?.aborted)abort();
  try{
    for(;;){
      const {done,value}=await Promise.race([reader.read(),interruption]);
      if(done)break;
      if(!(value instanceof Uint8Array))throw invalid();
      size+=value.byteLength;
      if(size>MAX_RESPONSE_BYTES){cancel(reader);throw invalid();}
      pieces.push(value);
    }
    if(signal?.aborted)throw aborted();
    const bytes=new Uint8Array(size);let offset=0;
    for(const part of pieces){bytes.set(part,offset);offset+=part.byteLength;}
    const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if(!isObject(data))throw invalid();
    return data;
  }catch(error){
    cancel(reader);
    if(signal?.aborted||error?.name==='AbortError')throw aborted();
    throw invalid();
  }finally{
    signal?.removeEventListener('abort',abort);
    try{reader.releaseLock();}catch{/* An interrupted read must not replace the abort. */}
  }
}

function refusedAnswer(){
  return {answer:'Não consigo responder dessa forma. Podemos retomar os conceitos e exemplos desta aula.',steps:[],checkQuestion:'Qual parte da teoria você quer compreender?',citations:[],needsMoreContext:true};
}

function blockedRatings(ratings){
  if(ratings===undefined)return false;
  if(!Array.isArray(ratings)||ratings.some(r=>!isObject(r)||(r.blocked!==undefined&&typeof r.blocked!=='boolean')))throw invalid();
  return ratings.some(r=>r.blocked===true);
}

function extractAnswer(data,chunks,apiKey,related=[]){
  if(data.error!==undefined)throw invalid();
  if(data.promptFeedback!==undefined){
    if(!isObject(data.promptFeedback))throw invalid();
    const feedback=data.promptFeedback,reason=feedback.blockReason;
    if(reason!==undefined&&reason!=='BLOCK_REASON_UNSPECIFIED'){
      if(!BLOCK_REASONS.has(reason))throw invalid();
      return refusedAnswer();
    }
    if(blockedRatings(feedback.safetyRatings))return refusedAnswer();
  }
  if(!Array.isArray(data.candidates)||data.candidates.length!==1||!isObject(data.candidates[0]))throw invalid();
  const candidate=data.candidates[0];
  if(REFUSAL_REASONS.has(candidate.finishReason)||blockedRatings(candidate.safetyRatings))return refusedAnswer();
  // Even syntactically valid JSON is not a complete answer after token exhaustion.
  if(candidate.finishReason!=='STOP'||!isObject(candidate.content)||
      (candidate.content.role!==undefined&&candidate.content.role!=='model')||
      !Array.isArray(candidate.content.parts)||!candidate.content.parts.length||candidate.content.parts.length>32)throw invalid();
  const texts=[];
  for(const part of candidate.content.parts){
    if(!isObject(part)||typeof part.text!=='string'||(part.thought!==undefined&&typeof part.thought!=='boolean')||
        Object.keys(part).some(key=>!['text','thought','thoughtSignature','partMetadata'].includes(key)))throw invalid();
    // Thought parts and signatures are never returned or added to learner history.
    if(part.thought!==true)texts.push(part.text);
  }
  const text=texts.join('');
  if(!text.trim()||text.length>MAX_OUTPUT_CHARS||text.includes(apiKey))throw invalid();
  let parsed;try{parsed=JSON.parse(text);}catch{throw invalid();}
  if(!isObject(parsed)||typeof parsed.answer!=='string'||!parsed.answer.trim())throw invalid();
  const result=validateOutput(parsed,chunks,{related});
  // JSON escapes can hide a key from the wire-text check; inspect decoded output.
  if([result.answer,result.checkQuestion,...result.steps].some(value=>value.includes(apiKey)))throw invalid();
  return result;
}

export async function generateGeminiAnswer({apiKey,model,context,chunks,fetchImpl=fetch,signal,policy=POLICY,related=[]}){
  if(!isGeminiConfigured(apiKey,model))throw fail(503,'TUTOR_NOT_CONFIGURED');
  if(signal?.aborted)throw aborted();
  // REST fields verified against Google's GenerateContent/structured-output docs.
  // No tools, grounding, cached content, or user-selected generation options are sent.
  // The policy is server-selected (never from the request); the evaluator passes candidates.
  const body={systemInstruction:{parts:[{text:typeof policy==='string'&&policy.length>200?policy:POLICY},{text:'Informe os IDs das fontes exclusivamente no campo citationIds. A interface já exibe as referências. Nos campos answer, steps e checkQuestion, escreva apenas a explicação para o aluno, sem códigos internos dos trechos.'}]},contents:[{role:'user',parts:[{text:JSON.stringify(context)}]}],
    generationConfig:{candidateCount:1,maxOutputTokens:2200,responseMimeType:'application/json',responseJsonSchema:schema(chunks.map(c=>c.chunk_id),related.map(r=>r.topicId))}};
  let response;
  // Transient overload (500/503) is common on Gemini; measured at ~1 in 3 calls on 2026-12-08.
  // Retry it briefly. A 429 is never retried here: it reflects quota and is surfaced as such.
  for(let attempt=0;;attempt++){
    try{
      response=await fetchImpl(API+model+':generateContent',{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',signal,
        headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},body:JSON.stringify(body)});
    }catch(error){
      if(signal?.aborted||error?.name==='AbortError')throw aborted();
      throw fail(503,'MODEL_UNAVAILABLE');
    }
    if(signal?.aborted){cancel(response.body);throw aborted();}
    if(!(response.status===503||response.status===500)||attempt>=MAX_RETRIES)break;
    cancel(response.body);
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{signal?.removeEventListener('abort',stop);resolve();},RETRY_DELAYS_MS[attempt]);
      const stop=()=>{clearTimeout(timer);reject(aborted());};
      signal?.addEventListener('abort',stop,{once:true});
    });
  }
  if(response.status!==200||response.redirected){
    cancel(response.body);
    throw fail(response.status===429?429:503,response.status===429?'MODEL_RATE_LIMIT':'MODEL_UNAVAILABLE');
  }
  const data=await readBoundedJson(response,signal);
  return extractAnswer(data,chunks,apiKey,related);
}

// Tests shorten RETRY_DELAYS_MS in place; production never mutates it.
export const __test={MAX_RESPONSE_BYTES,readBoundedJson,RETRY_DELAYS_MS,MAX_RETRIES};
