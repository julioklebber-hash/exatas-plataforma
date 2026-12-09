'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),draft=process.argv.includes('--draft');
const html=fs.readFileSync(path.join(__dirname,'platform_observatorio_original.html'),'utf8');
const script=html.match(/<script id="labs-engine">([\s\S]*?)<\/script>/)[1];
const ctx={window:{addEventListener(){}},document:{addEventListener(){}},console};vm.createContext(ctx);vm.runInContext(script,ctx,{timeout:30000});
const topics=ctx.window.ExatasLabs.getCatalog(),registry=ctx.window.EXATAS_LABS,visual=ctx.window.LABS30,questions=[],extension={},mapping={},warnings=[];
const titleIndex={'openstax-precalculus':'OpenStax — Precalculus','openstax-calculus':'OpenStax — Calculus','openstax-physics1':'OpenStax — University Physics 1','openstax-physics2':'OpenStax — University Physics 2','openstax-physics3':'OpenStax — University Physics 3','openstax-chemistry':'OpenStax — Chemistry 2e','openstax-biology':'OpenStax — Biology 2e'};
function sources(list){return (list||[]).map(s=>typeof s==='string'?{title:titleIndex[s]||s,pages:'',coverage:'Base existente',note:'Referência declarada no laboratório anterior; não corresponde a nova consulta integral da obra.'}:{title:s.book||s.title||'',pages:s.pages||'',note:s.note||'',coverage:'Base existente'});}
for(const topic of topics){
 const s=visual[topic.id]||registry[topic.id],qs=s.questions||[s.challenge];mapping[topic.id]=[];
 for(let i=0;i<qs.length;i++){const q=qs[i],id='lab_'+topic.id+'_'+(visual[topic.id]?'visual_'+i:'challenge');mapping[topic.id].push(id);questions.push({id,topicId:topic.id,kind:'choice',stem:q.question,options:q.options,answer:q.answer,feedback:q.feedback||q.options.map(()=>q.explanation),difficulty:'Fundamentos',skill:s.objective,origin:'Plataforma · questão do Lab',hint:s.formula?'Retome a relação '+s.formula+'. Confira o significado de cada termo.':s.lesson?.[0]?.text||s.theory,explanation:(q.explanation+' '+(s.theory||'')).trim(),steps:[s.formula||s.lesson?.[0]?.formula||s.theory||s.objective,q.explanation],sources:sources(s.sources),version:1});}
}
for(const area of ['math','physics','chem_bio']){
 const f=path.join(__dirname,'content_'+area+'.json');if(!fs.existsSync(f)){if(!draft)throw Error('Conteúdo ausente: '+area);warnings.push('Área ainda sem extensão: '+area);continue;}
 const rows=JSON.parse(fs.readFileSync(f,'utf8'));
 for(const row of rows){if(!topics.some(t=>t.id===row.topicId))throw Error('Tópico desconhecido '+row.topicId);if(extension[row.topicId])throw Error('Extensão duplicada '+row.topicId);if(row.questions.length!==2)throw Error('São necessárias duas novas questões por assunto: '+row.topicId);extension[row.topicId]=row;
  for(const q of row.questions){const id='autor_'+row.topicId+'_'+q.key;questions.push({...q,id,topicId:row.topicId,kind:'choice',sources:row.sources,origin:'Autoria da plataforma',version:1});if(!visual[row.topicId])mapping[row.topicId].push(id);}
 }
}
const workshop=path.join(__dirname,'conversion_workshop.json');
if(fs.existsSync(workshop)){const data=JSON.parse(fs.readFileSync(workshop,'utf8'));for(const q of (Array.isArray(data)?data:data.questions)){questions.push({...q,id:q.id,kind:'numeric',difficulty:q.difficulty||'Aplicação',skill:'Conversão de unidades',sources:q.sources||(q.source?[q.source]:[]),origin:'Autoria da plataforma · oficina de unidades',version:1});}}
else if(!draft)throw Error('Oficina de conversão ausente.');
for(const t of topics.filter(t=>!visual[t.id])){
 const ext=extension[t.id],solution=ext?.legacySolution,q=questions.find(q=>q.id==='lab_'+t.id+'_challenge');
 if(!solution||!Array.isArray(solution.steps)||solution.steps.length<2||!solution.explanation){if(!draft)throw Error('Resolução legada ainda incompleta: '+t.id);continue;}
 q.steps=solution.steps;q.explanation=solution.explanation;q.sources=ext.sources;
 q.feedback=q.options.map((_,i)=>(i===q.answer?'Correto. ':'Reveja as condições e os passos. ')+solution.explanation);
}
if(!draft&&Object.keys(extension).length!==321)throw Error('Cobertura incompleta: '+Object.keys(extension).length);
if(!draft&&questions.filter(q=>q.kind==='numeric').length!==24)throw Error('A oficina precisa conter exatamente 24 questões numéricas.');
const contextFile=path.join(root,'review/legacy_question_contexts.json');
if(fs.existsSync(contextFile)){for(const[id,context]of Object.entries(JSON.parse(fs.readFileSync(contextFile,'utf8')))){const q=questions.find(q=>q.id===id);if(!q||!id.startsWith('lab_')||typeof context!=='string'||context.trim().length<12)throw Error('Contexto legado inválido: '+id);q.context=context;}}
else if(!draft)throw Error('A revisão de contexto dos enunciados legados ainda não foi incorporada.');
if(new Set(questions.map(q=>q.id)).size!==questions.length)throw Error('IDs de questões duplicados.');
ctx.window.EXATAS_TOPICS=topics;ctx.window.EXATAS_QUESTIONS=questions;
vm.runInContext(fs.readFileSync(path.join(__dirname,'questions_core.js'),'utf8'),ctx);
const core=ctx.window.ExatasQuestionCore,errors=[];
for(let i=0;i<questions.length;i++){const r=core.validateQuestion(questions[i]);if(r.errors.length)errors.push({id:questions[i].id,errors:r.errors});else questions[i]=r.question;}
if(errors.length){fs.writeFileSync(path.join(root,'review/content_errors.json'),JSON.stringify(errors,null,2));throw Error('Banco inválido: '+JSON.stringify(errors.slice(0,8)));}
fs.writeFileSync(path.join(root,'review/content_errors.json'),'[]\n');
const result={version:1,topics:topics.length,expandedTopics:Object.keys(extension).length,questions:questions.length,choice:questions.filter(q=>q.kind==='choice').length,numeric:questions.filter(q=>q.kind==='numeric').length,questionsWithContext:questions.filter(q=>q.context).length,bySubject:Object.fromEntries([...new Set(topics.map(t=>t.materia))].map(name=>[name,questions.filter(q=>topics.find(t=>t.id===q.topicId)?.materia===name).length])),draft,warnings};
const json=x=>JSON.stringify(x).replace(/<\//g,'<\\/');
fs.writeFileSync(path.join(__dirname,'compiled_content.js'),'window.EXATAS_QUESTIONS='+json(questions)+';\nwindow.TOPIC_EXTENSIONS='+json(extension)+';\nwindow.LAB_QUESTION_IDS='+json(mapping)+';\n');
fs.writeFileSync(path.join(root,'Banco_Questoes_Exatas.json'),JSON.stringify({version:1,questions},null,2));
fs.writeFileSync(path.join(root,'Catalogo_Ampliacoes_Labs.json'),JSON.stringify(Object.values(extension),null,2));
fs.writeFileSync(path.join(root,'review/content_build.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
