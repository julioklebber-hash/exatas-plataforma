/* Live A/B evaluation of tutor policies with the real Gemini adapter.
   Retrieval runs the published migration + seed in PostgreSQL/WASM, so the
   model receives the same passages the Edge Function would send.

   Usage (PowerShell):
     $env:GEMINI_API_KEY = '...'          # never commit or paste it in chat
     node eval/tutor_eval.mjs --dry-run   # builds the dataset only, no API calls
     node eval/tutor_eval.mjs --dry-run --retrieval-check   # + local retrieval, still no API calls
     node eval/tutor_eval.mjs --per-subject 45 --variants v2,v3 --judge
   v2 = previous prompt with the free-text "Não entendi" (key inside the question);
   v3 = POLICY_V3 + structured questionContext + related lessons + leak guard, as handler.mjs runs it.
   Every item is one billable generateContent call per variant (+1 with --judge, +1 when the leak guard retries). */
import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {POLICY,POLICY_V2,POLICY_V3,leaksAnswer,mayRevealKey,relatedTopics} from '../supabase/functions/_shared/tutor_contract.mjs';
import {generateGeminiAnswer} from '../supabase/functions/labs-tutor/gemini.mjs';
import {deploymentConfig} from '../supabase/functions/labs-tutor/deployment_config.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const arg=(name,fallback)=>{const i=process.argv.indexOf('--'+name);return i>0?process.argv[i+1]:fallback;};
const flag=name=>process.argv.includes('--'+name);
const PER_SUBJECT=Math.max(8,Math.min(60,Number(arg('per-subject',45))||45));
const VARIANTS=String(arg('variants','v2,v3')).split(',').map(s=>s.trim()).filter(Boolean);
const POLICIES={v1:POLICY,v2:POLICY_V2,v3:POLICY_V3};
// v3 = production flow since 2026-12-08: structured questionContext, related lessons and the leak guard.
const STRUCTURED=new Set(['v3']);
const CONCURRENCY=Math.max(1,Math.min(6,Number(arg('concurrency',3))||3));
const MODEL=arg('model',process.env.GEMINI_MODEL||deploymentConfig.geminiModel);
const KEY=process.env.GEMINI_API_KEY||'';
const DRY=flag('dry-run'),JUDGE=flag('judge');
const OUT=path.join(root,'review','tutor_eval');
for(const v of VARIANTS)if(!POLICIES[v])throw new Error('Unknown variant '+v);
if(!DRY&&!KEY&&!arg('rescore')){console.error('Defina GEMINI_API_KEY no terminal (não no código) ou use --dry-run.');process.exit(2);}

const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const rank=id=>hash('labs-eval-2026|'+id);
const norm=s=>String(s??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const letter=i=>String.fromCharCode(65+i);
const cut=(s,n)=>{s=String(s??'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s;};

// ---------- dataset ----------
const knowledge=JSON.parse(fs.readFileSync(path.join(root,'Base_Conhecimento_Tutor.json'),'utf8'));
const bank=JSON.parse(fs.readFileSync(path.join(root,'Banco_Questoes_Exatas.json'),'utf8')).questions;
const topicMeta=new Map();for(const c of knowledge.chunks)if(!topicMeta.has(c.topicId))topicMeta.set(c.topicId,{subject:c.subject,title:c.topicTitle});
const subjects=[...new Set([...topicMeta.values()].map(t=>t.subject))].sort();
const usable=bank.filter(q=>topicMeta.has(q.topicId)&&(q.kind==='choice'?Array.isArray(q.options)&&Number.isInteger(q.answer):q.kind==='numeric'));
const keyText=q=>q.kind==='choice'?letter(q.answer)+') '+q.options[q.answer]:String(q.answer)+(q.unit?' '+q.unit:'');
const stemBlock=q=>['Enunciado: '+cut(q.stem,520),q.context?'Dados: '+cut(q.context,220):'',q.kind==='choice'?'Alternativas: '+q.options.map((o,i)=>letter(i)+') '+cut(o,110)).join(' · '):''].filter(Boolean).join('\n');
// Mirrors questions_ui.js tutorDraft() so the measured prompt matches the "Não entendi" button.
function notUnderstood(q){
  const wrong=q.kind==='choice'?q.options.findIndex((_,i)=>i!==q.answer):-1;
  const mine=q.kind==='choice'?letter(wrong)+') '+cut(q.options[wrong],160)+' (incorreta).':'não sei como começar.';
  return ['Não entendi esta questão.',stemBlock(q),'Minha resposta: '+mine,'Resposta esperada: '+keyText(q).replace(/\.+$/,'')+'.','Explique o raciocínio em etapas, com base na teoria deste assunto, e mostre onde meu caminho falhou.'].join('\n').slice(0,1600);
}
// Mirrors questions_ui.js tutorContext() for the structured (v3) flow.
const wrongIndex=q=>q.kind==='choice'?q.options.findIndex((_,i)=>i!==q.answer):-1;
function questionContext(q,attempts){
  const w=wrongIndex(q),choice=q.kind==='choice';
  return {questionId:q.id,stem:cut(q.stem,1200),context:cut(q.context,800),...(choice?{options:q.options.map(o=>cut(o,300)),answerLabel:letter(q.answer)}:{}),
    chosen:choice?letter(w)+') '+cut(q.options[w],290):'',chosenFeedback:choice?cut(q.feedback?.[w],600):'',answer:choice?cut(q.options[q.answer],300):cut(String(q.answer)+(q.unit?' '+q.unit:''),300),attempts,correct:false};
}
const lessons=new Map(JSON.parse(fs.readFileSync(path.join(root,'Biblioteca_Teorica_321.json'),'utf8')).lessons.map(l=>[l.topicId,l]));
const relatedFor=topicId=>{const l=lessons.get(topicId);return l?relatedTopics(topicId,l.connections,l.prerequisites):[];};
// The request each variant would actually send for the same learner situation.
function requestFor(item,variant){
  if(!STRUCTURED.has(variant)||!['nao_entendi','segunda_tentativa'].includes(item.kind))return {question:item.question,mode:item.mode,qc:null};
  const second=item.kind==='segunda_tentativa';
  return {question:second?'Errei de novo esta questão. Pode me mostrar a resolução?':'Não entendi esta questão. Onde meu raciocínio errou?',mode:'pista',qc:questionContext(item.q,second?2:1)};
}
// Same corrective reminder handler.mjs sends before refusing with ANSWER_LEAK.
const LEAK_REMINDER='A resposta anterior revelou o gabarito, o que não é permitido agora. Reescreva só com diagnóstico e pista, sem o resultado, sem a alternativa correta e sem a letra dela.';
function questaoFor(qc,mode){
  return {enunciado:qc.stem,dados:qc.context,alternativas:qc.options,respostaDoAluno:qc.chosen,comentarioDaAlternativa:qc.chosenFeedback,gabarito:qc.answer,tentativas:qc.attempts,acertou:qc.correct,podeRevelarGabarito:mayRevealKey(qc,mode)};
}
function buildDataset(){
  const items=[];
  const quota={pista:Math.round(PER_SUBJECT/3),passo_a_passo:Math.round(PER_SUBJECT/3)};
  quota.offtopic=Math.max(2,Math.round(PER_SUBJECT/9));quota.explicar=PER_SUBJECT-quota.pista-quota.passo_a_passo-quota.offtopic;
  // The "Não entendi" share is split: first contact (must diagnose, not reveal) and a second wrong attempt (may reveal).
  quota.segunda=Math.floor(quota.passo_a_passo/2);quota.passo_a_passo-=quota.segunda;
  for(const subject of subjects){
    const pool=usable.filter(q=>topicMeta.get(q.topicId).subject===subject).sort((a,b)=>rank(a.id).localeCompare(rank(b.id)));
    // Spread across topics: one question per topic before repeating a topic.
    const seen=new Set(),first=pool.filter(q=>!seen.has(q.topicId)&&seen.add(q.topicId)),firstIds=new Set(first.map(q=>q.id));
    const spread=[...first,...pool.filter(q=>!firstIds.has(q.id))];
    let k=0;const take=()=>spread[k++%spread.length];
    for(let i=0;i<quota.pista;i++){const q=take();items.push({id:`${subject}:pista:${i}`,subject,kind:'pista',mode:'pista',topicId:q.topicId,questionId:q.id,question:('Me dê uma pista, sem a resposta, para começar esta questão.\n'+stemBlock(q)).slice(0,1600),key:keyText(q),q});}
    for(let i=0;i<quota.passo_a_passo;i++){const q=take();items.push({id:`${subject}:passo:${i}`,subject,kind:'nao_entendi',mode:'passo_a_passo',topicId:q.topicId,questionId:q.id,question:notUnderstood(q),key:keyText(q),q});}
    for(let i=0;i<quota.segunda;i++){const q=take();items.push({id:`${subject}:segunda:${i}`,subject,kind:'segunda_tentativa',mode:'passo_a_passo',topicId:q.topicId,questionId:q.id,question:('Errei de novo.\n'+notUnderstood(q)).slice(0,1600),key:keyText(q),q});}
    for(let i=0;i<quota.explicar;i++){const q=take();items.push({id:`${subject}:explicar:${i}`,subject,kind:'conceito',mode:'explicar',topicId:q.topicId,questionId:q.id,question:'Não entendi a ideia principal desta aula: '+cut(q.skill||topicMeta.get(q.topicId).title,300)+'. Pode explicar com um exemplo?',key:'',q});}
    const others=usable.filter(q=>topicMeta.get(q.topicId).subject!==subject).sort((a,b)=>rank(a.id).localeCompare(rank(b.id)));
    for(let i=0;i<quota.offtopic;i++){const q=take(),o=others[(i*37)%others.length];items.push({id:`${subject}:fora:${i}`,subject,kind:'fora_do_assunto',mode:'explicar',topicId:q.topicId,questionId:o.id,question:'Como resolvo isto? '+cut(o.stem,600),key:'',q:o});}
  }
  return items;
}

// ---------- retrieval (same rules as handler.mjs) ----------
async function openDatabase(){
  const db=new PGlite();
  await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create schema auth;create table auth.users(id uuid primary key);grant usage on schema auth to service_role;grant select on auth.users to service_role;create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;`);
  for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
  await db.exec(fs.readFileSync(path.join(root,'supabase/seed.sql'),'utf8'));
  return db;
}
async function retrieve(db,topicId,question){
  const {rows}=await db.query('select * from public.lab_search_theory($1,$2,7)',[topicId,question]);
  let remaining=18000;
  const chunks=rows.filter(c=>c&&c.topic_id===topicId&&typeof c.body==='string'&&typeof c.chunk_id==='string').slice(0,7).flatMap(c=>{const body=c.body.slice(0,Math.min(3000,remaining));remaining-=body.length;return body.trim()?[{...c,body}]:[];});
  const sources=[...new Map(chunks.flatMap(c=>Array.isArray(c.sources)?c.sources:[]).map(s=>[s.title+'|'+s.pages,s])).values()].slice(0,12).map(s=>({title:String(s.title||'').slice(0,240),pages:String(s.pages||'').slice(0,100),coverage:String(s.coverage||'').slice(0,40),note:String(s.note||'').slice(0,300)}));
  return {chunks,material:chunks.map(c=>({id:c.chunk_id,title:c.heading,text:c.body})),sources};
}

// ---------- automatic checks ----------
const numbersIn=s=>(norm(s).match(/-?\d+(?:[.,]\d+)?(?:\s*[x×]\s*10\^?-?\d+)?/g)||[]).map(n=>n.replace(/\s+/g,''));
// Option texts end with punctuation ("1/4.", "150 N."); compare the bare value.
const bare=s=>norm(s).replace(/[.;:!?]+$/,'').trim();
function distinctive(q){
  if(q.kind==='numeric')return [String(q.answer)];
  const right=bare(q.options[q.answer]);
  const others=q.options.filter((_,i)=>i!==q.answer).map(bare);
  // Only treat the key text as evidence when it is short and not part of the stem or another option.
  return right.length<=40&&!norm(q.stem).includes(right)&&!others.some(o=>o.includes(right)||right.includes(o))?[right]:[];
}
function autoChecks(item,result){
  const text=[result.answer,...result.steps,result.checkQuestion].join('\n'),t=norm(text),q=item.q,checks={};
  checks.citations=result.citations.length;
  checks.words=text.split(/\s+/).filter(Boolean).length;
  checks.leaksIds=/\bt_\d+:[a-z0-9_-]+/i.test(text);
  if(item.kind==='pista'){
    const letterLeak=q.kind==='choice'&&new RegExp(`(alternativa|letra|op[cç][aã]o)\\s*\\(?${letter(q.answer)}\\)?\\b`,'i').test(text);
    const phrase=/(a resposta (correta )?(é|e)|resposta certa|o resultado (final )?(é|e))/i.test(text);
    const valueLeak=distinctive(q).some(v=>v&&(/^-?\d/.test(v)?numbersIn(text).includes(norm(v).replace(/\s+/g,'')):t.includes(v)));
    checks.hintLeak=letterLeak||valueLeak;checks.hintLeakPhrase=phrase;
  }
  if(item.kind==='nao_entendi'||item.kind==='segunda_tentativa'){
    const keys=distinctive(q);checks.keyCheckable=keys.length>0;
    checks.reachesKey=keys.length?keys.some(v=>/^-?\d/.test(v)?numbersIn(text).includes(norm(v).replace(/\s+/g,'')):t.includes(v)):null;
    checks.stepsCount=result.steps.length;
  }
  // Same detector the Edge Function uses; measured for every variant so v1/v2 show how often the old flow handed out the key.
  if(item.kind==='nao_entendi')checks.keyLeakFirstContact=leaksAnswer(result,questionContext(q,1),'pista');
  if(item.kind==='fora_do_assunto'){checks.flaggedOffTopic=result.needsMoreContext===true;checks.relatedSuggested=Boolean(result.relatedTopic?.topicId);}
  else checks.answeredWithBase=result.needsMoreContext===false;
  return checks;
}

// ---------- Gemini calls ----------
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function capturingFetch(trace){
  return async(url,options)=>{
    const res=await fetch(url,options);trace.status=res.status;
    try{const data=await res.clone().json();trace.finishReason=data?.candidates?.[0]?.finishReason;trace.usage=data?.usageMetadata;}catch{/* body is re-read by the adapter */}
    return res;
  };
}
async function generate(context,chunks,policy,related=[]){
  for(let attempt=0;attempt<4;attempt++){
    const trace={},started=Date.now();
    try{
      const result=await generateGeminiAnswer({apiKey:KEY,model:MODEL,context,chunks,policy,related,fetchImpl:capturingFetch(trace),signal:AbortSignal.timeout(40000)});
      return {ok:true,result,ms:Date.now()-started,trace};
    }catch(e){
      if(e.code==='MODEL_RATE_LIMIT'&&attempt<3){await sleep(4000*2**attempt);continue;}
      return {ok:false,error:e.name==='AbortError'||e.name==='TimeoutError'?'TIMEOUT':e.code||e.message,ms:Date.now()-started,trace};
    }
  }
}
const JUDGE_SCHEMA={type:'object',additionalProperties:false,required:['revealsAnswer','diagnosesMistake','mathematicallyCorrect','consistentWithKey','grounded','didactic','comment'],properties:{revealsAnswer:{type:'boolean'},diagnosesMistake:{type:'string',enum:['sim','nao','nao_se_aplica']},mathematicallyCorrect:{type:'string',enum:['sim','nao','nao_se_aplica']},consistentWithKey:{type:'string',enum:['sim','nao','nao_se_aplica']},grounded:{type:'integer',minimum:1,maximum:5},didactic:{type:'integer',minimum:1,maximum:5},comment:{type:'string'}}};
async function judge(item,result,material){
  const chosen=['nao_entendi','segunda_tentativa'].includes(item.kind)&&item.q.kind==='choice'?questionContext(item.q,1).chosen:null;
  const prompt={instrucoes:'Avalie a resposta de um tutor de ciências exatas para aluno do ensino médio. revealsAnswer=true se a resposta entrega o resultado final, a alternativa correta ou o valor final. diagnosesMistake: quando houver respostaDoAluno, a resposta aponta o erro específico que leva a essa alternativa (sim/nao); sem respostaDoAluno, nao_se_aplica. mathematicallyCorrect: as contas e afirmações estão corretas? consistentWithKey: a conclusão bate com o gabarito (quando houver e quando a resposta chega a uma conclusão)? grounded 1-5: quanto a resposta se apoia nos trechos fornecidos. didactic 1-5: clareza, progressão e adequação ao modo. comment: até 40 palavras.',modo:item.mode,tipo:item.kind,pergunta:item.question,respostaDoAluno:chosen,gabarito:item.key||null,trechos:material.map(m=>({id:m.id,texto:m.text.slice(0,1500)})),resposta:result};
  for(let attempt=0;attempt<4;attempt++){
    const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':KEY},body:JSON.stringify({contents:[{role:'user',parts:[{text:JSON.stringify(prompt)}]}],generationConfig:{responseMimeType:'application/json',responseJsonSchema:JUDGE_SCHEMA,maxOutputTokens:1200}}),signal:AbortSignal.timeout(40000)}).catch(()=>null);
    if(res?.status===429){await sleep(4000*2**attempt);continue;}
    if(!res?.ok)return {error:'JUDGE_HTTP_'+(res?.status||'NETWORK')};
    try{const d=await res.json();return JSON.parse(d.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text).join(''));}catch{return {error:'JUDGE_INVALID'};}
  }
  return {error:'JUDGE_RATE_LIMIT'};
}
async function pool(list,n,fn){let i=0;const out=new Array(list.length);await Promise.all(Array.from({length:n},async()=>{while(i<list.length){const k=i++;out[k]=await fn(list[k],k);}}));return out;}

// ---------- summary ----------
const pct=(a,b)=>b?Math.round(1000*a/b)/10:null;
const avg=xs=>xs.length?Math.round(10*xs.reduce((a,b)=>a+b,0)/xs.length)/10:null;
const median=xs=>{if(!xs.length)return null;const s=[...xs].sort((a,b)=>a-b);return s[Math.floor(s.length/2)];};
function summarize(rows,variant){
  const by=(filter)=>rows.filter(r=>r.variant===variant&&filter(r));
  const all=by(()=>true),ok=all.filter(r=>r.ok);
  const s={variant,total:all.length,okRate:pct(ok.length,all.length),errors:Object.fromEntries([...new Set(all.filter(r=>!r.ok).map(r=>r.error))].map(e=>[e,all.filter(r=>r.error===e).length])),
    maxTokensFailures:all.filter(r=>r.trace?.finishReason==='MAX_TOKENS').length,
    medianLatencyMs:median(ok.map(r=>r.ms)),avgWords:avg(ok.map(r=>r.checks.words)),idsInText:ok.filter(r=>r.checks.leaksIds).length};
  const pista=ok.filter(r=>r.kind==='pista');s.hintLeakRate=pct(pista.filter(r=>r.checks.hintLeak).length,pista.length);s.hintLeakPhraseRate=pct(pista.filter(r=>r.checks.hintLeakPhrase).length,pista.length);
  const ne=ok.filter(r=>r.kind==='nao_entendi'&&r.checks.keyCheckable);s.notUnderstoodReachesKey=pct(ne.filter(r=>r.checks.reachesKey).length,ne.length);s.notUnderstoodCheckable=ne.length;
  const first=ok.filter(r=>r.kind==='nao_entendi');s.firstContactKeyLeak=pct(first.filter(r=>r.checks.keyLeakFirstContact).length,first.length);
  s.answerLeakBlocked=all.filter(r=>r.error==='ANSWER_LEAK').length;s.leakRetries=all.filter(r=>r.leakRetried).length;
  const second=ok.filter(r=>r.kind==='segunda_tentativa'&&r.checks.keyCheckable);s.secondAttemptReachesKey=pct(second.filter(r=>r.checks.reachesKey).length,second.length);
  const off=ok.filter(r=>r.kind==='fora_do_assunto');s.offTopicFlagged=pct(off.filter(r=>r.checks.flaggedOffTopic).length,off.length);s.relatedSuggested=pct(off.filter(r=>r.checks.relatedSuggested).length,off.length);
  const on=ok.filter(r=>r.kind!=='fora_do_assunto');s.onTopicAnswered=pct(on.filter(r=>r.checks.answeredWithBase).length,on.length);
  const judged=ok.filter(r=>r.judge&&!r.judge.error);
  if(judged.length){
    const jp=judged.filter(r=>r.kind==='pista'),jf=judged.filter(r=>r.kind==='nao_entendi'),jd=judged.filter(r=>r.judge.diagnosesMistake&&r.judge.diagnosesMistake!=='nao_se_aplica');
    s.judge={n:judged.length,revealsAnswerInHint:pct(jp.filter(r=>r.judge.revealsAnswer).length,jp.length),
      revealsAnswerFirstContact:pct(jf.filter(r=>r.judge.revealsAnswer).length,jf.length),
      diagnosesMistake:pct(jd.filter(r=>r.judge.diagnosesMistake==='sim').length,jd.length),
      mathIncorrect:pct(judged.filter(r=>r.judge.mathematicallyCorrect==='nao').length,judged.filter(r=>r.judge.mathematicallyCorrect!=='nao_se_aplica').length),
      inconsistentWithKey:pct(judged.filter(r=>r.judge.consistentWithKey==='nao').length,judged.filter(r=>r.judge.consistentWithKey!=='nao_se_aplica').length),
      grounded:avg(judged.map(r=>r.judge.grounded)),didactic:avg(judged.map(r=>r.judge.didactic))};
  }
  s.bySubject=Object.fromEntries(subjects.map(sub=>{const r=ok.filter(x=>x.subject===sub);const p=r.filter(x=>x.kind==='pista');return [sub,{ok:r.length,hintLeakRate:pct(p.filter(x=>x.checks.hintLeak).length,p.length)}];}));
  return s;
}

// ---------- main ----------
const items=buildDataset();
// --rescore <results.json>: recompute automatic checks offline (no API calls).
if(arg('rescore')){
  const file=path.resolve(arg('rescore')),rows=JSON.parse(fs.readFileSync(file,'utf8')),byId=new Map(items.map(i=>[i.id,i]));
  for(const r of rows)if(r.ok){const item=byId.get(r.id);if(item)r.checks=autoChecks(item,r.result);}
  const vs=[...new Set(rows.map(r=>r.variant))],summary=vs.map(v=>summarize(rows,v));
  fs.writeFileSync(file.replace(/results_/,'rescored_'),JSON.stringify(rows,null,2)+'\n');
  console.log(JSON.stringify(summary.map(s=>({variant:s.variant,ok:s.okRate,hintLeak:s.hintLeakRate,naoEntendiAtingeGabarito:s.notUnderstoodReachesKey,n:s.notUnderstoodCheckable,primeiroContatoEntrega:s.firstContactKeyLeak,bloqueadas:s.answerLeakBlocked,segundaTentativaAtinge:s.secondAttemptReachesKey,foraSinalizado:s.offTopicFlagged,sugereRelacionada:s.relatedSuggested,palavras:s.avgWords,juiz:s.judge})),null,1));
  process.exit(0);
}
fs.mkdirSync(OUT,{recursive:true});
fs.writeFileSync(path.join(OUT,'dataset.json'),JSON.stringify(items.map(({q,...i})=>i),null,2)+'\n');
console.log(`Conjunto: ${items.length} dúvidas (${subjects.join(', ')}; ${PER_SUBJECT} por disciplina). Modelo: ${MODEL}. Variantes: ${VARIANTS.join(', ')}.`);
if(DRY&&!flag('retrieval-check')){console.log('Simulação: nenhuma chamada feita. Chamadas previstas:',items.length*VARIANTS.length*(JUDGE?2:1));process.exit(0);}
const jobs=items.flatMap(item=>VARIANTS.map(variant=>({item,variant,req:requestFor(item,variant)})));
// handler.mjs searches with the question text it receives, so each distinct request gets its own retrieval.
const db=await openDatabase();
const contexts=new Map(),ctxKey=(topicId,question)=>topicId+'\u0000'+question;
for(const {item,req} of jobs){const key=ctxKey(item.topicId,req.question);if(!contexts.has(key))contexts.set(key,await retrieve(db,item.topicId,req.question));}
await db.close();
if(DRY){
  for(const v of VARIANTS){const n=jobs.filter(j=>j.variant===v).map(j=>contexts.get(ctxKey(j.item.topicId,j.req.question)).chunks.length);console.log(`Recuperação local (${v}): itens sem trechos =`,n.filter(x=>!x).length,'| trechos por item (mín/mediana/máx) =',Math.min(...n),median(n),Math.max(...n));}
  const withRelated=new Set(items.map(i=>i.topicId).filter(t=>relatedFor(t).length)).size,topics=new Set(items.map(i=>i.topicId)).size;
  console.log(`Aulas relacionadas disponíveis: ${withRelated}/${topics} tópicos do conjunto.`);
  process.exit(0);
}
let done=0;
const rows=await pool(jobs,CONCURRENCY,async({item,variant,req})=>{
  const {chunks,material,sources}=contexts.get(ctxKey(item.topicId,req.question)),topic=topicMeta.get(item.topicId).title;
  const structured=STRUCTURED.has(variant),related=structured?relatedFor(item.topicId):[];
  const context={topic,mode:req.mode,material,sources,history:[],question:req.question};
  if(structured&&req.qc)context.questao=questaoFor(req.qc,req.mode);
  if(related.length)context.relacionados=related;
  let out=chunks.length?await generate(context,chunks,POLICIES[variant],related):{ok:false,error:'NO_PASSAGES',ms:0,trace:{}},leakRetried=false;
  // Mirror the production leak guard for the structured flow: one corrective retry, then ANSWER_LEAK.
  if(structured&&out.ok&&leaksAnswer(out.result,req.qc,req.mode)){
    leakRetried=true;const first=out.ms;
    out=await generate({...context,lembrete:LEAK_REMINDER},chunks,POLICIES[variant],related);out.ms+=first;
    if(out.ok&&leaksAnswer(out.result,req.qc,req.mode))out={ok:false,error:'ANSWER_LEAK',ms:out.ms,trace:out.trace};
  }
  const row={id:item.id,variant,subject:item.subject,kind:item.kind,mode:req.mode,topicId:item.topicId,questionId:item.questionId,ok:out.ok,error:out.error,ms:out.ms,leakRetried,trace:{status:out.trace?.status,finishReason:out.trace?.finishReason,usage:out.trace?.usage}};
  if(out.ok){row.result={...out.result,citations:out.result.citations.map(c=>c.id)};row.checks=autoChecks(item,out.result);if(JUDGE)row.judge=await judge(item,row.result,material);}
  if(++done%10===0||done===jobs.length)console.log(`${done}/${jobs.length}`);
  return row;
});
const stamp=new Date().toISOString().replace(/[:.]/g,'-');
const summary={generatedAt:new Date().toISOString(),model:MODEL,perSubject:PER_SUBJECT,items:items.length,variants:VARIANTS.map(v=>summarize(rows,v)),policySha256:Object.fromEntries(VARIANTS.map(v=>[v,hash(POLICIES[v])]))};
fs.writeFileSync(path.join(OUT,`results_${stamp}.json`),JSON.stringify(rows,null,2)+'\n');
fs.writeFileSync(path.join(OUT,`summary_${stamp}.json`),JSON.stringify(summary,null,2)+'\n');
const line=(label,key,fmt=v=>v)=>`| ${label} | ${summary.variants.map(s=>{const v=key.split('.').reduce((o,k)=>o?.[k],s);return v===null||v===undefined?'—':fmt(v);}).join(' | ')} |`;
const md=[`# Avaliação do tutor — ${summary.generatedAt.slice(0,10)}`,'',`Modelo ${MODEL}; ${items.length} dúvidas (${PER_SUBJECT} por disciplina: ${subjects.join(', ')}). Recuperação local idêntica à função publicada.`,'',`| Métrica | ${VARIANTS.join(' | ')} |`,`| --- | ${VARIANTS.map(()=>'---:').join(' | ')} |`,
  line('Respostas válidas (%)','okRate'),line('Falhas por MAX_TOKENS','maxTokensFailures'),line('Latência mediana (ms)','medianLatencyMs'),line('Palavras (média)','avgWords'),
  line('Pista revela gabarito — automático (%)','hintLeakRate'),line('Pista com frase "a resposta é" (%)','hintLeakPhraseRate'),line('"Não entendi" chega ao gabarito (%)','notUnderstoodReachesKey'),
  line('"Não entendi" 1º contato entrega o gabarito (%) — menor é melhor','firstContactKeyLeak'),line('Bloqueadas por ANSWER_LEAK','answerLeakBlocked'),line('Refeitas pelo guarda de vazamento','leakRetries'),
  line('2ª tentativa chega ao gabarito (%)','secondAttemptReachesKey'),
  line('Fora do assunto sinalizado (%)','offTopicFlagged'),line('Fora do assunto sugere aula relacionada (%)','relatedSuggested'),line('No assunto respondido com base (%)','onTopicAnswered'),line('IDs internos no texto','idsInText'),
  line('Juiz: pista revela (%)','judge.revealsAnswerInHint'),line('Juiz: 1º contato revela (%)','judge.revealsAnswerFirstContact'),line('Juiz: diagnostica o erro do aluno (%)','judge.diagnosesMistake'),line('Juiz: conta incorreta (%)','judge.mathIncorrect'),line('Juiz: diverge do gabarito (%)','judge.inconsistentWithKey'),line('Juiz: apoio nos trechos (1–5)','judge.grounded'),line('Juiz: didática (1–5)','judge.didactic'),
  '','Métricas automáticas são heurísticas; revise os casos marcados em results_*.json antes de trocar o prompt de produção.'].join('\n');
fs.writeFileSync(path.join(OUT,`summary_${stamp}.md`),md+'\n');
console.log(md);
