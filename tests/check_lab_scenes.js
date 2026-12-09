// Exercise every registered 2D/3D-fallback drawing over control extremes in the built page.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(ROOT,'Exatas_Labs_Questoes_Integradas.html'),'utf8');
const scripts=[...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const ctx={window:{},console:{log(){},error(){},warn(){}},Intl,Math,JSON,Object,Array,Number,String,Set,Map,Symbol,Date,RegExp,Error,isFinite,parseFloat,parseInt,document:{createElement:()=>({getContext:()=>null})}};
ctx.window.window=ctx.window;ctx.window.document=ctx.document;vm.createContext(ctx);
for(const s of scripts){if(!/EXATAS_LABS|ExatasScenes|EXATAS_SCENES/.test(s))continue;try{vm.runInContext(s,ctx,{timeout:20000});}catch(e){if(process.argv.includes('--debug'))console.log('script error:',e.message);}}
const W=ctx.window,R=W.EXATAS_LABS,S2=W.EXATAS_SCENES2D||{},orig=new Set(W.ORIGINAL_VISUAL_IDS||[]);
const problems=[];let checked=0,states=0;
for(const [id,draw] of Object.entries(S2)){
  const b=R[id];if(!b){problems.push(id+': sem lab');continue;}
  if(b.draw!==draw&&!orig.has(id))problems.push(id+': desenho não conectado');
  const d=Object.fromEntries(b.controls.map(c=>[c.key,c.value])),list=[d];
  for(const c of b.controls)for(const v of c.type==='select'?c.options.map(o=>o.value):[c.min,c.max,(c.min+c.max)/2])list.push({...d,[c.key]:v});
  for(const p of list){let r;try{r=b.compute(p);}catch{continue;}states++;
    try{const s=draw(JSON.parse(JSON.stringify(p)),r);if(!s.startsWith('<svg'))throw Error('sem svg');const bad=s.match(/NaN|undefined|Infinity|\[object/);if(bad)throw Error('contém '+bad[0]);}
    catch(e){problems.push(id+' '+JSON.stringify(p)+': '+e.message);}
  }checked++;
}
const generic=W.EXATAS_TOPICS.filter(t=>R[t.id]&&!orig.has(t.id)&&!R[t.id].draw).map(t=>t.id);
console.log(JSON.stringify({drawings:checked,states,problems:problems.length,stillGeneric:generic.length,scenes3d:Object.keys(W.EXATAS_SCENES3D||{}).length},null,0));
problems.slice(0,40).forEach(x=>console.log(' -',x.slice(0,260)));
if(process.argv.includes('--list'))console.log('genéricos:',generic.join(' '));
if(problems.length)process.exitCode=1;
