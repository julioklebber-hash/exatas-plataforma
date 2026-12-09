/* A self-contained reading workspace, with explicit reading marks and notes. */
(() => {
  'use strict';
  const core=window.ExatasTheory;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let session=null;
  const bullets=a=>'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
  const section=(id,title,body)=>`<section class="th-section" id="th-section-${esc(id)}" tabindex="-1" data-theory-section="${esc(id)}"><header><h3>${esc(title)}</h3><button type="button" class="th-read" data-theory-read="${esc(id)}" aria-pressed="false">Marcar como lido</button></header>${body}</section>`;
  const tocOf=l=>[{id:'introducao',title:'Comece pela ideia'},...l.sections.map(s=>({id:s.id,title:s.title})),{id:'relacoes',title:'Conceitos e relações'},{id:'exemplo',title:'Exemplo comentado'},{id:'sintese',title:'Síntese'},{id:'fontes',title:'Fontes e cobertura'}];
  function markup(topicId){
    const l=core.get(topicId);if(!l)return '<p>A teoria deste assunto não foi encontrada.</p>';
    const toc=tocOf(l);
    const e=l.workedExample;
    return `<div id="theoryRoot" class="th-workspace" data-topic-id="${esc(topicId)}">
      <header class="th-heading"><p class="th-eyebrow">BIBLIOTECA TEÓRICA · ${esc(l.subject)}</p><h2>${esc(l.title)}</h2><p>Estude o conceito, acompanhe o raciocínio e volte às partes que precisar.</p><div class="th-meta"><span>${l.readingMinutes} min de leitura · estimativa</span><span id="thProgress" role="status">Nenhuma seção marcada</span></div></header>
      <div class="th-layout"><aside class="th-sidebar"><nav aria-label="Índice da teoria"><button type="button" class="th-toc-toggle" id="thTocToggle" aria-expanded="true" aria-controls="thTocList"><strong>Nesta aula</strong><span aria-hidden="true">▾</span></button><div id="thTocList" class="th-toc-list">${toc.map((s,i)=>`<button type="button" data-theory-jump="${esc(s.id)}"><span>${String(i+1).padStart(2,'0')}</span>${esc(s.title)}</button>`).join('')}</div></nav><div class="th-sidebar-tip"><span aria-hidden="true">✦</span><p>Uma dúvida no caminho?</p><button type="button" id="thOpenTutor">Consultar o material e o tutor →</button></div></aside>
      <div class="th-article">
      ${section('introducao','Comece pela ideia',`<p class="th-lead">${esc(l.lead)}</p><div class="th-objectives"><strong>Ao estudar esta aula</strong>${bullets(l.objectives)}</div>${l.prerequisites.length?`<div class="th-related"><strong>Antes, vale conhecer</strong>${l.prerequisites.map(id=>`<button type="button" data-theory-topic="${esc(id)}">${esc(core.topic(id)?.topico||id)} ↗</button>`).join('')}</div>`:''}`)}
      ${l.sections.map(s=>section(s.id,s.title,s.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join(''))).join('')}
      ${section('relacoes','Conceitos e relações',`<dl class="th-glossary">${l.glossary.map(g=>`<div><dt>${esc(g.term)}</dt><dd>${esc(g.definition)}</dd></div>`).join('')}</dl>${l.relations.map(r=>`<article class="th-relation"><div class="th-expression">${esc(r.expression)}</div><p>${esc(r.meaning)}</p><p class="th-condition"><strong>Quando vale:</strong> ${esc(r.conditions)}</p></article>`).join('')}`)}
      ${section('exemplo',e.title,`<p class="th-example-statement">${esc(e.statement)}</p><ol class="th-example-steps">${e.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol><div class="th-conclusion"><strong>Interpretação</strong><p>${esc(e.conclusion)}</p></div>`)}
      ${section('sintese','O que levar desta aula',bullets(l.summary)+`<aside class="th-pitfall"><strong>${esc(l.pitfall.title)}</strong><p>${esc(l.pitfall.text)}</p></aside>${l.connections.length?`<div class="th-related"><strong>Conecte com outro assunto</strong>${l.connections.map(c=>`<button type="button" data-theory-topic="${esc(c.topicId)}">${esc(core.topic(c.topicId)?.topico||c.topicId)} ↗<small>${esc(c.reason)}</small></button>`).join('')}</div>`:''}`)}
      <section id="th-section-fontes" class="th-section th-sources" tabindex="-1"><h3>Fontes e cobertura</h3><p>Esta aula é uma síntese autoral. As referências indicam a base utilizada e os limites de cobertura de cada material.</p>${l.sources.map(s=>`<article><div><strong>${esc(s.title)}</strong><span class="th-coverage">${esc(s.coverage)}</span></div>${s.pages?`<p class="th-source-pages">${esc(s.pages)}</p>`:''}<p>${esc(s.note)}</p></article>`).join('')}</section>
      <section class="th-notes"><label for="thNote">Explique com suas palavras</label><p>Suas anotações ficam junto ao progresso deste Lab e entram no backup da plataforma.</p><textarea id="thNote" rows="4" maxlength="8000" placeholder="Qual ideia ficou mais clara? O que você quer revisar?"></textarea><div><button type="button" id="thSaveNote" class="q-button">Salvar anotação</button><span id="thNoteStatus" role="status"></span></div></section>
      <div class="th-next"><div><strong>Faça a teoria ganhar forma.</strong><p>Experimente uma condição ou aplique a ideia em questões.</p></div><button type="button" id="thExperiment" class="q-button q-secondary">Experimentar</button><button type="button" id="thQuestions" class="q-button q-primary">Resolver questões →</button></div>
      </div></div>
      <section class="th-search"><header><h3>Encontre uma explicação</h3><p>Pesquise dentro da biblioteca, mesmo sem conexão.</p></header><form id="thSearchForm"><label for="thSearchInput">Palavra ou dúvida</label><div><input id="thSearchInput" type="search" maxlength="1200" placeholder="Ex.: por que a divisão por zero não é definida?"><select id="thSearchScope" aria-label="Onde pesquisar"><option value="topic">Neste assunto</option><option value="all">Nos 321 assuntos</option></select><button type="submit" class="q-button q-primary">Buscar</button></div></form><div id="thSearchResults" role="status"></div></section>
    </div>`;
  }
  function flush(){
    if(!session)return;
    const el=session.root.querySelector('#thNote');
    if(el&&el.value!==session.record.note){session.record.note=el.value.slice(0,8000);save();}
  }
  function save(){if(session)session.bridge.saveRecord(session.topicId,{theory:core.normalizeRecord(session.record,session.topicId)});}
  function detach(){flush();session=null;}
  // internal: índice ou Anterior/Próximo. Um salto externo (citação do tutor, busca) pode oferecer "voltar".
  function jump(id,internal){
    if(!session)return;
    const el=session.root.querySelector('#th-section-'+id);if(!el)return;
    session.record.sectionId=id;save();
    if(typeof window.__epTheoryJump==='function')window.__epTheoryJump(session.topicId,id,!!internal);
    el.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});el.focus({preventScroll:true});sync();
  }
  function sync(){
    if(!session)return;
    const {root,record}=session,buttons=[...root.querySelectorAll('[data-theory-read]')];
    buttons.forEach(b=>{const read=record.readSections.includes(b.dataset.theoryRead);b.textContent=read?'✓ Lido · desfazer':'Marcar como lido';b.setAttribute('aria-pressed',String(read));});
    root.querySelectorAll('[data-theory-jump]').forEach(b=>{b.setAttribute('aria-current',b.dataset.theoryJump===record.sectionId?'location':'false');});
    root.querySelector('#thProgress').textContent=`${buttons.filter(b=>record.readSections.includes(b.dataset.theoryRead)).length} de ${buttons.length} seções marcadas por você`;
  }
  function resultsMarkup(hits){
    if(!hits.length)return '<p class="th-empty">Não encontramos uma correspondência. Tente um termo do assunto ou amplie a busca para todos os assuntos.</p>';
    return `<p class="th-result-count">${hits.length} trechos encontrados no material da plataforma</p>`+hits.map(h=>`<article class="th-search-result"><span>${esc(h.subject)} · ${esc(h.topicTitle)}</span><h4>${esc(h.heading)}</h4><p>${esc(h.excerpt)}</p><button type="button" data-result-topic="${esc(h.topicId)}" data-result-section="${esc(h.sectionId)}">Ler a explicação completa →</button></article>`).join('');
  }
  function bindResults(container){container.querySelectorAll('[data-result-topic]').forEach(b=>b.onclick=()=>{const id=b.dataset.resultTopic,s=b.dataset.resultSection;window.__openTheory(id,s);});}
  function mount(root,topicId,bridge){
    detach();if(!root||!core.get(topicId))return;
    session={root,topicId,bridge,record:core.normalizeRecord(bridge.getRecords()[topicId]?.theory,topicId)};
    root.querySelector('#thNote').value=session.record.note;
    root.querySelector('#thSaveNote').onclick=()=>{flush();root.querySelector('#thNoteStatus').textContent=bridge.storageAvailable()?'Anotação salva neste navegador.':'Sem armazenamento disponível. Exporte seu backup para guardar a anotação.';};
    root.querySelector('#thNote').onblur=flush;
    root.querySelectorAll('[data-theory-jump]').forEach(b=>b.onclick=()=>jump(b.dataset.theoryJump,true));
    // Anterior/Próximo ao fim de cada seção, com o título do destino.
    const toc=tocOf(core.get(topicId));
    toc.forEach((s,i)=>{const el=root.querySelector('#th-section-'+s.id),prev=toc[i-1],next=toc[i+1];if(!el||el.querySelector('.th-pager'))return;
      el.insertAdjacentHTML('beforeend',`<nav class="th-pager" aria-label="Navegar entre as seções">${prev?`<button type="button" class="th-prev" data-theory-step="${esc(prev.id)}"><small>← Anterior</small><span>${esc(prev.title)}</span></button>`:'<span></span>'}${next?`<button type="button" class="th-next" data-theory-step="${esc(next.id)}"><small>Próxima →</small><span>${esc(next.title)}</span></button>`:''}</nav>`);});
    root.querySelectorAll('[data-theory-step]').forEach(b=>b.onclick=()=>jump(b.dataset.theoryStep,true));
    const toggle=root.querySelector('#thTocToggle');
    if(toggle)toggle.onclick=()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));root.querySelector('#thTocList').hidden=!open;};
    root.querySelectorAll('[data-theory-read]').forEach(b=>b.onclick=()=>{const id=b.dataset.theoryRead,r=session.record;r.readSections=r.readSections.includes(id)?r.readSections.filter(x=>x!==id):[...r.readSections,id];save();sync();});
    root.querySelectorAll('[data-theory-topic]').forEach(b=>b.onclick=()=>window.__openTheory(b.dataset.theoryTopic));
    root.querySelector('#thExperiment').onclick=()=>window.Labs30.changeTab('experiment');
    root.querySelector('#thQuestions').onclick=()=>window.__openQuestions(topicId);
    root.querySelector('#thOpenTutor').onclick=()=>window.Labs30.changeTab('tutor');
    root.querySelector('#thSearchForm').onsubmit=e=>{e.preventDefault();const query=root.querySelector('#thSearchInput').value,hits=core.search(query,{topicId:root.querySelector('#thSearchScope').value==='topic'?topicId:''}),box=root.querySelector('#thSearchResults');box.innerHTML=core.tokens(query).length?resultsMarkup(hits):'<p>Digite um conceito para pesquisar.</p>';bindResults(box);};
    sync();
  }
  window.ExatasTheoryUI={markup,mount,detach,flush,jump,resultsMarkup,bindResults};
  window.addEventListener('pagehide',flush);
})();
