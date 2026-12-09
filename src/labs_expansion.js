/* Extend the existing scientific models with authored lessons and shared questions. */
(() => {
  'use strict';
  const R=window.EXATAS_LABS,V=window.LABS30, E=window.TOPIC_EXTENSIONS||{}, Q=new Map((window.EXATAS_QUESTIONS||[]).map(q=>[q.id,q]));
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone=x=>JSON.parse(JSON.stringify(x));
  const fmt=x=>typeof x==='number'?new Intl.NumberFormat('pt-BR',{maximumSignificantDigits:6}).format(Object.is(x,-0)?0:x):String(x??'—');
  const defaults=s=>Object.fromEntries(s.controls.map(c=>[c.key,c.value]));
  const nice=(c,v)=>c.type==='select'?String(c.options.find(o=>o.value===v)?.label??v):fmt(v)+(c.unit?' '+c.unit:'');
  const describe=(s,p)=>s.controls.map(c=>c.label+' = '+nice(c,p[c.key])).join('; ');
  const signature=r=>JSON.stringify([r.metrics,r.table,r.explanation]);
  const wrap=(s,limit=42)=>{const words=String(s??'').split(/\s+/),lines=[''];for(const w of words){const i=lines.length-1;if((lines[i]+' '+w).trim().length>limit&&lines[i])lines.push(w);else lines[i]=(lines[i]+' '+w).trim();}return lines;};
  const textLines=(s,x,y,size=14,limit=42,max=3,color='var(--v-ink)')=>{const full=wrap(s,limit),rows=full.slice(0,max);if(full.length>max)rows[max-1]=rows[max-1].slice(0,-1)+'…';return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-family="system-ui,sans-serif">${rows.map((v,i)=>`<tspan x="${x}" dy="${i?size*1.45:0}">${esc(v)}</tspan>`).join('')}</text>`;};
  function diagram(base,p,r){
    if(base.draw)return base.draw(p,r);
    let body='';const bars=(r.bars||[]).filter(x=>typeof x.value==='number'&&Number.isFinite(x.value));
    if(bars.length>=2&&bars.length<=5&&new Set(bars.map(x=>x.unit||'')).size===1){
      const min=Math.min(0,...bars.map(x=>x.value)),max=Math.max(0,...bars.map(x=>x.value)),span=max-min||1,x0=230+(-min/span)*410;
      body+=textLines('Compare as grandezas na mesma unidade',30,38,15,65,1);
      bars.forEach((b,i)=>{const y=84+i*54,x=230+(b.value-min)/span*410;body+=textLines(b.label,30,y+8,13,25,2)+`<line x1="${x0}" y1="${y-18}" x2="${x0}" y2="${y+19}" stroke="var(--v-line)"/><rect x="${Math.min(x,x0)}" y="${y-10}" width="${Math.max(1,Math.abs(x-x0))}" height="20" rx="4" fill="${i%2?'var(--v-accent2)':'var(--v-accent)'}"/>`+textLines(fmt(b.value)+' '+(b.unit||''),660,y+5,12,12,2);});
      body+=textLines('A escala inclui zero e é comum às barras.',30,385,11,95,1,'var(--v-muted)');
    }else{
      body+=textLines('O cenário em números e relações',30,38,15,65,1);
      (r.metrics||[]).slice(0,4).forEach((m,i)=>{const x=30+(i%2)*355,y=66+Math.floor(i/2)*139;body+=`<rect x="${x}" y="${y}" width="340" height="124" rx="13" fill="var(--v-surface)" stroke="var(--v-line)"/>`+textLines(m.label,x+19,y+28,12,37,2,'var(--v-muted)')+textLines(fmt(m.value)+(m.unit?' '+m.unit:''),x+19,y+72,22,24,2);});
      body+=textLines('Cada resultado conserva sua unidade e seu significado.',30,385,11,95,1,'var(--v-muted)');
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 420" role="img"><title>${esc(base.objective)}</title><desc>Representação dos resultados calculados a partir dos controles. Valores completos e interpretação aparecem abaixo.</desc><rect width="760" height="420" fill="var(--v-paper)"/>${body}</svg>`;
  }
  function directButtons(s,p){
    const controls=s.controls.filter(c=>!c.enabled||c.enabled(p)).slice(0,2);
    return `<div class="v-direct-controls">${controls.map(c=>{const values=c.type==='select'?c.options.map(o=>o.value).slice(0,5):[c.min,Number((c.min+Math.round((c.max-c.min)/2/c.step)*c.step).toPrecision(12)),c.max];return `<div><span>${esc(c.label)}</span><div>${[...new Set(values)].map(v=>`<button type="button" data-set-key="${esc(c.key)}" data-set-value="${esc(v)}" aria-label="${esc(c.label+': '+nice(c,v))}" aria-pressed="${p[c.key]===v}">${esc(nice(c,v))}</button>`).join('')}</div></div>`;}).join('')}</div>`;
  }
  function candidateStates(s){
    const d=defaults(s),out=[d],seen=new Set([JSON.stringify(d)]);
    const add=p=>{const all={...d,...p};const key=JSON.stringify(all);if(!seen.has(key)){try{const r=s.compute(all);if(!r.metrics||r.metrics.some(m=>typeof m.value==='number'&&!Number.isFinite(m.value)))return;seen.add(key);out.push(all);}catch{}}};
    for(const preset of s.presets||[])add(preset.values);
    for(const c of s.controls){if(c.enabled&&!c.enabled(d))continue;for(const v of c.type==='select'?c.options.map(o=>o.value):[c.min,c.max])add({[c.key]:v});}
    return out;
  }
  function syntheticPlot(s){
    const d=defaults(s),axis=s.controls.find(c=>c.type!=='select'&&c.max>c.min&&(!c.enabled||c.enabled(d)));
    if(!axis)return null;const base=s.compute(d),metric=base.metrics.find(m=>typeof m.value==='number');if(!metric)return null;
    return p=>{const points=[];for(let i=0;i<41;i++){const x=Number((axis.min+Math.round((axis.max-axis.min)*i/40/axis.step)*axis.step).toPrecision(12));if(points.at(-1)?.[0]===x)continue;try{const r=s.compute({...p,[axis.key]:x}),m=r.metrics.find(m=>m.label===metric.label&&m.unit===metric.unit);if(m&&typeof m.value==='number'&&Number.isFinite(m.value))points.push([x,m.value]);}catch{}}
      return {xLabel:axis.label+(axis.unit?' ('+axis.unit+')':''),yLabel:metric.label+(metric.unit?' ('+metric.unit+')':''),series:[{name:metric.label,points,scatter:true,color:'#79cfc0'}],caption:'Variação de '+axis.label+' mantendo os demais controles no cenário atual. Pontos calculados em valores permitidos; a ausência de ligação entre pontos não pressupõe continuidade.'};};
  }
  window.ORIGINAL_VISUAL_IDS=Object.keys(V);
  for(const topic of window.EXATAS_TOPICS){
    const ext=E[topic.id],base=R[topic.id];if(!ext||!base)continue;
    if(V[topic.id]){V[topic.id].extension=ext;V[topic.id].questions=V[topic.id].questions.map((q,i)=>({...q,context:Q.get(window.LAB_QUESTION_IDS[topic.id][i])?.context||''}));continue;}
    const states=candidateStates(base),d=states[0],different=states.slice(1).filter(p=>signature(base.compute(p))!==signature(base.compute(d))), candidates=different.length?different:states.slice(1);
    const targets=[candidates[0]||d,candidates[1]||d,candidates[2]||d];
    const rows=window.LAB_QUESTION_IDS[topic.id].map(id=>Q.get(id));
    const mapped=rows.map(q=>({question:q.stem,context:q.context,options:q.options,answer:q.answer,feedback:q.feedback,explanation:q.explanation}));
    const work=ext.questions[1],inv=ext.investigation;
    const spec={
      objective:base.objective,headline:topic.topico,intro:inv.prediction,estimatedMinutes:15,
      controls:base.controls.map(c=>({...c,help:c.help||inv.action})),
      presets:[{label:'Ponto de partida',values:d,note:inv.prediction},{label:'Compare outra condição',values:targets[0],note:inv.observe},{label:'Investigue um contraste',values:targets[1],note:inv.conclusion}],
      compute(p){const r=base.compute(p);return {...r,steps:r.steps||[{title:'Identifique as condições',text:describe(base,p)},{title:'Relacione os conceitos',text:base.theory,formula:base.formula},{title:'Interprete o resultado',text:r.explanation}]};},
      draw(p,r){return diagram(base,p,r)+directButtons(base,p);},
      interactionNote:'Use os controles e os atalhos abaixo da representação para comparar condições. Os botões também funcionam com o teclado. Em telas pequenas, a cena pode ser deslizada para os lados.',
      missions:targets.map((target,i)=>{const setup=JSON.stringify(target)===JSON.stringify(d)?(candidates[0]||d):d;return {title:['Faça uma previsão','Compare a evidência','Teste os limites'][i],prompt:[inv.action,inv.observe,inv.conclusion][i]+' Configure: '+describe(base,target)+'.',setup,hint:'Ajuste os controles às condições indicadas e confira os resultados calculados.',success:[inv.observe,inv.conclusion,ext.pitfall.text][i],check:p=>base.controls.every(c=>p[c.key]===target[c.key])};}),
      lesson:[{title:'A ideia central',text:ext.overview,formula:base.formula},{title:'Leia a evidência',text:base.theory+' '+inv.observe},{title:'Conclusões e limites',text:inv.conclusion+' '+base.assumptions}],
      worked:{title:'Aplicação: '+topic.topico,given:work.stem,steps:work.steps.map((x,i)=>({title:'Etapa '+(i+1),text:x})),conclusion:work.explanation},
      questions:mapped,pitfall:ext.pitfall,assumptions:base.assumptions,algorithm:['Ler os controles e manter as unidades e hipóteses do modelo original.','Calcular os resultados pela função científica específica deste assunto.','Atualizar representação, comparação e amostra gráfica com o mesmo estado.'],sources:ext.sources.map(s=>({book:s.title,pages:s.pages||'Base conceitual existente',note:s.note})),extension:ext
    };
    const plot=base.plot?((p)=>base.plot(p)):syntheticPlot(base);if(plot)spec.plot=plot;
    V[topic.id]=spec;
  }
})();
