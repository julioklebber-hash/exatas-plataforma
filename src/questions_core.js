/* Question state and grading. Pure calculations, no network or DOM. */
window.ExatasQuestionCore = (() => {
  'use strict';
  const BANK=window.EXATAS_QUESTIONS||[], TOPICS=window.EXATAS_TOPICS||[];
  const topicMap=new Map(TOPICS.map(t=>[t.id,t])), built=new Map(BANK.map(q=>[q.id,q]));
  const clean=(x,max=16000)=>typeof x==='string'?x.slice(0,max):'';
  const whole=(x,max=1000000)=>Math.max(0,Math.min(max,Math.floor(Number(x)||0)));
  const dateOK=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T12:00:00'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
  const iso=s=>typeof s==='string'&&Number.isFinite(Date.parse(s))?s:'';
  const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
  const clone=x=>JSON.parse(JSON.stringify(x));
  function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
  function dayAt(at){if(!iso(at))return '';const d=new Date(at);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
  function addDays(s,n){if(!dateOK(s))throw Error('Data de revisão inválida.');const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
  function parseNumber(value){
    if(typeof value==='number')return Number.isFinite(value)?value:null;
    const text=String(value??'').trim().replace(/−/g,'-');
    const scalar=s=>/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d{1,3})?$/.test(s)?Number(s.replace(',','.')):NaN;
    const parts=text.split('/');let n;
    if(parts.length===1)n=scalar(parts[0]);
    else if(parts.length===2){const a=scalar(parts[0].trim()),b=scalar(parts[1].trim());n=b===0?NaN:a/b;}
    else return null;
    return Number.isFinite(n)?n:null;
  }
  function validateQuestion(raw,{custom=false}={}){
    const errors=[];if(!raw||typeof raw!=='object'||Array.isArray(raw))return {errors:['A questão precisa ser um objeto.']};
    const q={id:clean(raw.id,100),topicId:clean(raw.topicId,40),kind:raw.kind==='numeric'?'numeric':'choice',stem:clean(raw.stem,12000),context:clean(raw.context,8000),difficulty:clean(raw.difficulty||'Aplicação',50),skill:clean(raw.skill,200),hint:clean(raw.hint,4000),explanation:clean(raw.explanation,16000),steps:Array.isArray(raw.steps)?raw.steps.filter(x=>typeof x==='string').slice(0,20).map(x=>clean(x,4000)):[],sources:Array.isArray(raw.sources)?raw.sources.filter(x=>x&&typeof x==='object').slice(0,12).map(x=>({title:clean(x.title,300),pages:clean(x.pages,200),note:clean(x.note,1000),coverage:clean(x.coverage,60)})):[],origin:custom?'Equipe':clean(raw.origin||'Plataforma',80),version:whole(raw.version,10000)||1};
    if(!/^[a-zA-Z0-9_-]{3,100}$/.test(q.id))errors.push('ID inválido: use letras, números, hífen ou sublinhado.');
    if(custom&&!q.id.startsWith('equipe_'))errors.push('Questões da equipe precisam de ID iniciado por equipe_.');
    if(custom&&built.has(q.id))errors.push('O ID coincide com uma questão incorporada.');
    if(!topicMap.has(q.topicId))errors.push('O assunto não pertence ao catálogo canônico.');
    if(raw.kind!==undefined&&!['choice','numeric'].includes(raw.kind))errors.push('Tipo de questão inválido: use choice ou numeric.');
    if(q.stem.trim().length<12)errors.push('O enunciado precisa ser completo.');
    if(q.explanation.trim().length<12)errors.push('Inclua uma resolução comentada.');
    if(q.steps.length<2)errors.push('Inclua pelo menos dois passos da resolução.');
    if(q.kind==='choice'){
      q.options=Array.isArray(raw.options)?raw.options.slice(0,8).map(x=>clean(x,6000)):[];
      q.answer=raw.answer;
      // Letter case carries scientific meaning: Ab/aB differs from AB/ab; Co differs from CO.
      const optionKey=s=>s.normalize('NFC').trim().replace(/\s+/g,' ');
      if(q.options.length<2||raw.options.length>8||q.options.some(x=>!x.trim())||new Set(q.options.map(optionKey)).size!==q.options.length)errors.push('Forneça entre duas e oito alternativas distintas.');
      if(!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length)errors.push('Índice do gabarito inválido.');
      q.feedback=Array.isArray(raw.feedback)?q.options.map((_,i)=>clean(raw.feedback[i],5000)):q.options.map(()=>q.explanation);
      if(q.feedback.some(x=>!x.trim()))errors.push('Inclua feedback para cada alternativa.');
    }else{
      q.answer=typeof raw.answer==='number'?raw.answer:NaN;q.unit=clean(raw.unit,80);
      q.toleranceAbs=raw.toleranceAbs===undefined?1e-8:Number(raw.toleranceAbs);q.toleranceRel=raw.toleranceRel===undefined?1e-8:Number(raw.toleranceRel);
      if(!Number.isFinite(q.answer))errors.push('Gabarito numérico não finito.');
      if(!Number.isFinite(q.toleranceAbs)||q.toleranceAbs<0||!Number.isFinite(q.toleranceRel)||q.toleranceRel<0)errors.push('Tolerância numérica inválida.');
    }
    return {question:q,errors};
  }
  function bank(state){return BANK.concat(state?.custom||[]);}
  function get(state,id){return built.get(id)||(state?.custom||[]).find(q=>q.id===id)||null;}
  function normalizeState(value){
    const s=value&&typeof value==='object'?value:{}, custom=[],seen=new Set();
    for(const item of (Array.isArray(s.custom)?s.custom:[]).slice(0,5000)){const v=validateQuestion(item,{custom:true});if(!v.errors.length&&!seen.has(v.question.id)){custom.push(v.question);seen.add(v.question.id);}}
    const allowed=new Map(BANK.concat(custom).map(q=>[q.id,q])),records={};
    for(const [id,r]of Object.entries(s.records&&typeof s.records==='object'?s.records:{})){
      const q=allowed.get(id);if(!q||!r||typeof r!=='object')continue;
      const lastAnswer=q.kind==='choice'?(Number.isInteger(r.lastAnswer)&&r.lastAnswer>=0&&r.lastAnswer<q.options.length?r.lastAnswer:null):clean(typeof r.lastAnswer==='number'?String(r.lastAnswer):r.lastAnswer,100);
      const attempts=whole(r.attempts);
      records[id]={attempts,correctAttempts:Math.min(attempts,whole(r.correctAttempts)),firstCorrect:attempts&&typeof r.firstCorrect==='boolean'?r.firstCorrect:null,lastCorrect:attempts&&typeof r.lastCorrect==='boolean'?r.lastCorrect:null,lastAnswer,lastAt:iso(r.lastAt),lastDay:dateOK(r.lastDay)?r.lastDay:dayAt(r.lastAt),nextReview:attempts&&dateOK(r.nextReview)?r.nextReview:'',intervalDays:whole(r.intervalDays,90),streak:whole(r.streak,100),favorite:r.favorite===true,flagged:r.flagged===true,notes:clean(r.notes,12000),credited:attempts>0&&r.credited===true,solutionSeen:r.solutionSeen===true,lastOrigin:clean(r.lastOrigin,30),lastEvent:clean(r.lastEvent,150),history:(Array.isArray(r.history)?r.history:[]).filter(h=>h&&typeof h.correct==='boolean'&&iso(h.at)).slice(-20).map(h=>({at:iso(h.at),correct:h.correct,assisted:h.assisted===true,origin:clean(h.origin,30)}))};
    }
    const sessions=(Array.isArray(s.sessions)?s.sessions:[]).filter(x=>x&&typeof x.id==='string').slice(-100).map(x=>{const total=whole(x.total,100),answered=Math.min(total,whole(x.answered,100));return {id:clean(x.id,100),startedAt:iso(x.startedAt),finishedAt:iso(x.finishedAt),mode:clean(x.mode,40),total,answered,correct:Math.min(answered,whole(x.correct,100)),...(x.exam===true?{exam:true}:{})};});
    let active=null;
    if(s.active&&Array.isArray(s.active.ids)){
      const ids=[...new Set(s.active.ids.filter(id=>allowed.has(id)))].slice(0,100), responses={};
      for(const[id,r]of Object.entries(s.active.responses||{}))if(ids.includes(id)&&r&&typeof r.correct==='boolean'){
        const q=allowed.get(id),answerOf=value=>q.kind==='choice'?(Number.isInteger(value)&&value>=0&&value<q.options.length?value:null):(parseNumber(value)!==null?clean(String(value),100):null);
        const answer=answerOf(r.answer),lastAnswer=answerOf(r.lastAnswer??r.answer);
        responses[id]={correct:r.correct,assisted:r.assisted===true,answer,lastAnswer,lastCorrect:typeof r.lastCorrect==='boolean'?r.lastCorrect:r.correct,lastAssisted:r.lastAssisted===true};
      }
      if(ids.length)active={id:clean(s.active.id,100)||'restored',ids,index:Math.min(whole(s.active.index),ids.length-1),responses,startedAt:iso(s.active.startedAt),mode:clean(s.active.mode,40)||'Treino',...(s.active.exam===true?{exam:true}:{})};
    }
    return {version:1,records,custom,sessions,active};
  }
  function emptyRecord(){return {attempts:0,correctAttempts:0,firstCorrect:null,lastCorrect:null,lastAnswer:null,lastAt:'',lastDay:'',nextReview:'',intervalDays:0,streak:0,favorite:false,flagged:false,notes:'',credited:false,solutionSeen:false,lastOrigin:'',lastEvent:'',history:[]};}
  function ensure(state,id){if(!get(state,id))throw Error('Questão não encontrada.');return state.records[id]||(state.records[id]=emptyRecord());}
  function grade(q,answer){
    if(q.kind==='numeric'){
      const n=parseNumber(answer);if(n===null)return {valid:false,message:'Digite um número, decimal, fração ou notação como 1,2e3. Não use separador de milhar.'};
      const tolerance=Math.max(q.toleranceAbs||0,(q.toleranceRel||0)*Math.abs(q.answer));return {valid:true,correct:Math.abs(n-q.answer)<=tolerance,value:n};
    }
    if(!Number.isInteger(answer)||answer<0||answer>=q.options.length)return {valid:false,message:'Selecione uma alternativa antes de conferir.'};
    return {valid:true,correct:answer===q.answer,value:answer};
  }
  function recordAttempt(state,id,answer,{at=new Date().toISOString(),day=today(),origin='questoes',eventKey='',assisted=false,knownCorrect}={}){
    const q=get(state,id);if(!q)return {valid:false,message:'Questão não encontrada.'};
    const result=knownCorrect===undefined?grade(q,answer):{valid:true,correct:knownCorrect===true,value:answer};
    if(!result.valid)return result;
    if(!dateOK(day)||!iso(at))return {valid:false,message:'Data de tentativa inválida.'};
    const r=ensure(state,id);
    if(eventKey&&r.lastEvent===eventKey)return {...result,duplicate:true,record:r,credit:false};
    if(origin==='lab'&&r.lastOrigin==='lab'&&r.lastDay===day&&r.lastAnswer===answer&&r.lastCorrect===result.correct)return {...result,duplicate:true,record:r,credit:false};
    const credit=!r.credited; // Exactly one curriculum contribution per canonical question.
    if(credit){r.firstCorrect=result.correct;r.credited=true;}
    r.attempts++;if(result.correct)r.correctAttempts++;
    // Repeating a known answer on the same day does not lengthen the review interval.
    r.streak=!result.correct||assisted?0:(r.lastDay!==day||!r.lastCorrect||!r.streak?r.streak+1:r.streak);
    r.lastCorrect=result.correct;r.lastAnswer=answer;r.lastAt=at;r.lastDay=day;r.lastOrigin=origin;r.lastEvent=eventKey;
    const ladder=[1,3,7,14,30,60,90];r.intervalDays=result.correct&&r.streak?ladder[Math.min(r.streak-1,ladder.length-1)]:1;
    if(assisted)r.intervalDays=1;
    r.nextReview=addDays(day,r.intervalDays);
    r.history.push({at,correct:result.correct,assisted:!!assisted,origin});r.history=r.history.slice(-20);
    return {...result,record:r,credit,duplicate:false};
  }
  function migrateLabs(state,ledger,mappings){
    let n=0;
    for(const item of Object.values(ledger&&typeof ledger==='object'?ledger:{})){
      if(!item||!topicMap.has(item.topicId))continue;
      const ids=mappings?.[item.topicId]||[], index=item.questionId==='challenge'?0:Number(String(item.questionId||'').replace('visual_',''));
      const id=item.questionId==='challenge'?'lab_'+item.topicId+'_challenge':ids[index];if(!get(state,id))continue;
      const r=ensure(state,id);if(r.credited)continue;
      r.credited=true;r.firstCorrect=item.correct===true;r.lastCorrect=item.correct===true;r.attempts=Math.max(1,r.attempts);r.correctAttempts=item.correct===true?Math.max(1,r.correctAttempts):r.correctAttempts;r.lastAt=iso(item.at);r.lastOrigin='legado';r.streak=item.correct===true?1:0;r.intervalDays=1;
      const day=dayAt(r.lastAt)||today();r.lastDay=day;r.nextReview=addDays(day,1);n++;
    }return n;
  }
  function filter(state,{query='',subject='',topicId='',module='',difficulty='',status='all',day=today()}={}){
    const words=norm(query).trim().split(/\s+/).filter(Boolean);
    return bank(state).filter(q=>{const t=topicMap.get(q.topicId),r=state.records[q.id]||{};return (!subject||t.materia===subject)&&(!topicId||q.topicId===topicId)&&(!module||t.modulo===module)&&(!difficulty||q.difficulty===difficulty)&&words.every(w=>norm(q.stem+' '+t.topico+' '+t.modulo+' '+q.skill).includes(w))&&(status==='all'||status==='new'&&!r.attempts||status==='wrong'&&r.lastCorrect===false||status==='favorites'&&r.favorite||status==='flagged'&&r.flagged||status==='due'&&r.attempts&&r.nextReview&&r.nextReview<=day||status==='correct'&&r.lastCorrect===true);});
  }
  function queue(state,{count=10,day=today(),...filters}={}){
    const list=filter(state,{...filters,day}), ranked=list.map((q,i)=>{const r=state.records[q.id]||{};const due=r.attempts&&r.nextReview&&r.nextReview<=day;return {q,index:i,rank:due?0:r.lastCorrect===false?1:!r.attempts?2:r.flagged?3:4,date:r.nextReview||'',attempts:r.attempts||0};});
    ranked.sort((a,b)=>a.rank-b.rank||(a.rank===0?a.date.localeCompare(b.date):0)||a.attempts-b.attempts||a.index-b.index);
    // Round-robin subjects within each priority tier keeps broad sessions useful.
    const out=[];for(const rank of [0,1,2,3,4]){const groups=new Map();for(const x of ranked.filter(x=>x.rank===rank)){const sub=topicMap.get(x.q.topicId).materia;if(!groups.has(sub))groups.set(sub,[]);groups.get(sub).push(x.q);}while([...groups.values()].some(g=>g.length))for(const group of groups.values())if(group.length)out.push(group.shift());}
    return out.slice(0,Math.max(1,Math.min(100,whole(count,100))));
  }
  function stats(state,day=today()){
    const all=bank(state),rs=all.map(q=>state.records[q.id]).filter(Boolean),credited=rs.filter(r=>r.credited), answered=rs.filter(r=>r.attempts>0);
    return {total:all.length,topics:new Set(all.map(q=>q.topicId)).size,answered:answered.length,firstCorrect:credited.filter(r=>r.firstCorrect===true).length,credited:credited.length,accuracy:credited.length?credited.filter(r=>r.firstCorrect===true).length/credited.length:null,due:answered.filter(r=>r.nextReview&&r.nextReview<=day).length,wrong:answered.filter(r=>r.lastCorrect===false).length,favorites:rs.filter(r=>r.favorite).length,attempts:rs.reduce((a,r)=>a+r.attempts,0),bySubject:TOPICS.reduce((a,t)=>{if(!a[t.materia]){const qs=all.filter(q=>topicMap.get(q.topicId).materia===t.materia);a[t.materia]={total:qs.length,answered:qs.filter(q=>state.records[q.id]?.attempts).length};}return a;},{})};
  }
  function importQuestions(state,input){
    const raw=Array.isArray(input)?input:input?.questions;
    if(!Array.isArray(raw))return {valid:false,errors:['O arquivo precisa conter um array ou um objeto com questions.'],added:0};
    if(raw.length>5000)return {valid:false,errors:['O limite é de 5.000 questões por importação.'],added:0};
    const existing=new Map(bank(state).map(q=>[q.id,q])),accepted=[],errors=[];let skipped=0;
    raw.forEach((q,i)=>{const v=validateQuestion(q,{custom:true});if(v.errors.length){errors.push('Linha '+(i+1)+': '+v.errors.join(' '));return;}const old=existing.get(v.question.id);if(old){if(JSON.stringify(old)===JSON.stringify(v.question)){skipped++;return;}errors.push('Linha '+(i+1)+': ID já existente com conteúdo diferente; use um novo ID para manter o histórico.');return;}existing.set(v.question.id,v.question);accepted.push(v.question);});
    if(state.custom.length+accepted.length>5000)errors.push('O banco da equipe comporta até 5.000 questões.');
    return {valid:!errors.length,errors,accepted,added:accepted.length,skipped};
  }
  return Object.freeze({bank,get,topics:TOPICS,topicMap,normalizeState,emptyRecord,ensure,grade,recordAttempt,migrateLabs,filter,queue,stats,validateQuestion,importQuestions,parseNumber,today,addDays,norm,clone});
})();
