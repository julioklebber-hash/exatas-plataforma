/* Offline study and retrieval share the same authored source as the tutor. */
(() => {
  'use strict';
  const lessons=window.EXATAS_THEORY||{}, topics=new Map((window.EXATAS_TOPICS||[]).map(t=>[t.id,t]));
  const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const stop=new Set('a o as os e ou de da do das dos em no na nos nas um uma uns umas com por para que qual quais como quando onde porque me explique explicar quero saber sobre este esta esse essa isso isto eu voce ele ela se ao aos sao ser uma tem ter mais menos muito'.split(' '));
  const tokens=s=>[...new Set((fold(s).match(/[\p{L}\p{N}]+/gu)||[]).filter(x=>(x.length>1||/[^\x00-\x7f]/.test(x))&&!stop.has(x)))].slice(0,24);
  let index=null;
  function passages(lesson){
    if(!lesson)return [];
    const out=[{sectionId:'introducao',heading:lesson.title,body:lesson.lead+'\n\n'+lesson.objectives.join('\n')}];
    for(const s of lesson.sections)out.push({sectionId:s.id,heading:s.title,body:s.paragraphs.join('\n\n')});
    out.push({sectionId:'relacoes',heading:'Conceitos e relações',body:lesson.glossary.map(g=>g.term+': '+g.definition).join('\n\n')+'\n\n'+lesson.relations.map(r=>r.expression+'\n'+r.meaning+'\nCondições: '+r.conditions).join('\n\n')});
    const e=lesson.workedExample;
    out.push({sectionId:'exemplo',heading:e.title,body:e.statement+'\n\n'+e.steps.join('\n')+'\n\n'+e.conclusion});
    out.push({sectionId:'sintese',heading:'Síntese e erro comum',body:lesson.summary.join('\n')+'\n\n'+lesson.pitfall.title+': '+lesson.pitfall.text});
    return out.map(p=>({...p,id:lesson.topicId+':'+p.sectionId,topicId:lesson.topicId,topicTitle:lesson.topicTitle,subject:lesson.subject,sources:lesson.sources}));
  }
  function search(query,{topicId='',subject='',limit=6}={}){
    const terms=tokens(String(query).slice(0,1200));
    if(!terms.length)return [];
    if(!index)index=Object.values(lessons).flatMap(passages).map(p=>({...p,_body:fold(p.body),_title:fold(p.heading+' '+p.topicTitle)}));
    return index.filter(p=>(!topicId||p.topicId===topicId)&&(!subject||p.subject===subject)).map(p=>{
      const matched=terms.filter(t=>p._body.includes(t)||p._title.includes(t));
      const score=matched.reduce((s,t)=>s+(p._title.includes(t)?5:0)+(p._body.includes(t)?2:0),0)+matched.length/terms.length;
      return {p,score,matched};
    }).filter(r=>r.matched.length).sort((a,b)=>b.score-a.score||a.p.id.localeCompare(b.p.id,undefined,{numeric:true})).slice(0,Math.min(12,Math.max(1,limit))).map(({p,score})=>{
      const {_body,_title,...clean}=p;const start=Math.max(0,Math.min(...terms.map(t=>_body.indexOf(t)).filter(x=>x>=0))-100);
      const offset=Number.isFinite(start)?start:0;
      return {...clean,score,excerpt:(offset?'…':'')+p.body.slice(offset,offset+520)+(offset+520<p.body.length?'…':'')};
    });
  }
  function normalizeRecord(value,topicId){
    const l=lessons[topicId],ids=l?['introducao',...l.sections.map(s=>s.id),'relacoes','exemplo','sintese','fontes']:[];
    return {version:1,sectionId:ids.includes(value?.sectionId)?value.sectionId:'introducao',readSections:[...new Set(Array.isArray(value?.readSections)?value.readSections:[])].filter(id=>ids.includes(id)),note:typeof value?.note==='string'?value.note.slice(0,8000):''};
  }
  window.ExatasTheory={get:id=>lessons[id]||null,all:()=>Object.values(lessons),topic:id=>topics.get(id),passages,search,tokens,normalizeRecord};
})();
