    // ---------- Estudo+ (ideias dos estudos de LearnHouse, Frappe, Aula, flashcards, Canvas e Moodle; código próprio) ----------
    // 1 Retomar de onde parou · 2 Revisão de conceitos · 5 Labs: prever, progresso e tutor com valores
    // 6 Teoria: "voltar" após citação · 7 Roteiro em grupos · 8 Plano que cabe no tempo · 9 Tutor com contexto
    // Tudo fica em state.estudoPlus, normalizado na leitura. Nada vai para o banco de dados.
    const EP_KINDS = ['lab', 'theory', 'question', 'training'];
    const EP_GRADES = [['again', 'Errei'], ['hard', 'Difícil'], ['good', 'Bom'], ['easy', 'Fácil']];
    const EP_VTAB = {experiment: 'o experimento', tutor: 'o tutor', lesson: 'a aula', worked: 'o exemplo', practice: 'a prática', theory: 'a teoria'};
    const epUI = {reviewing: false, reveal: false, list: false, subject: '', fit: 0, prevView: null, decorating: false};
    const epDay = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? s : '';
    const epText = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
    const epSel = v => window.CSS?.escape ? CSS.escape(String(v)) : String(v).replace(/["\\]/g, '\\$&');
    const epDate = s => s ? s.split('-').reverse().slice(0, 2).join('/') : '';

    function epState() {
      const raw = state.estudoPlus && typeof state.estudoPlus === 'object' && !Array.isArray(state.estudoPlus) ? state.estudoPlus : {};
      const ok = id => !!getTopicById(id), today = getTodayStr(), whole = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));
      const cards = {}, routeDone = {}, predictions = {};
      for (const [id, c] of Object.entries(raw.cards && typeof raw.cards === 'object' ? raw.cards : {}))
        if (ok(id) && c && typeof c === 'object') cards[id] = {added: epDay(c.added) || today, due: epDay(c.due) || today, interval: whole(c.interval, 365), reps: whole(c.reps, 9999), lapses: whole(c.lapses, 9999), last: epDay(c.last)};
      for (const [key, d] of Object.entries(raw.routeDone && typeof raw.routeDone === 'object' ? raw.routeDone : {}))
        if (ok(key.split(':')[0]) && epDay(d)) routeDone[key.slice(0, 80)] = d;
      for (const [id, p] of Object.entries(raw.predictions && typeof raw.predictions === 'object' ? raw.predictions : {}))
        if (ok(id) && typeof p === 'string' && p.trim()) predictions[id] = p.slice(0, 600);
      const l = raw.last;
      const last = l && typeof l === 'object' && EP_KINDS.includes(l.kind) && ok(l.topicId)
        ? {kind: l.kind, topicId: l.topicId, section: epText(l.section, 80), questionId: epText(l.questionId, 100), tab: epText(l.tab, 20), at: typeof l.at === 'string' ? l.at.slice(0, 30) : ''} : null;
      state.estudoPlus = {version: 1, cards, last, routeDone, predictions};
      return state.estudoPlus;
    }
    function epMark(place) {
      if (!place || !EP_KINDS.includes(place.kind) || !getTopicById(place.topicId)) return;
      const st = epState(), cur = st.last;
      const same = cur && cur.kind === place.kind && cur.topicId === place.topicId && (cur.section || '') === (place.section || '') && (cur.questionId || '') === (place.questionId || '') && (cur.tab || '') === (place.tab || '');
      st.last = {kind: place.kind, topicId: place.topicId, section: place.section || '', questionId: place.questionId || '', tab: place.tab || '', at: new Date().toISOString()};
      if (same && cur.at && Date.now() - Date.parse(cur.at) <= 60000) st.last.at = cur.at; else epDirty = true;
    }
    // O lugar de retomada fica no state, mas só vai para o disco na próxima gravação (da plataforma ou do Estudo+)
    // ou ao sair da página: só abrir uma tela não grava nada.
    let epDirty = false;
    function epLast() {return epState().last;}
    function epSave() {epDirty = false; saveState();}
    const epFlush = () => {if (epDirty) epSave();};
    window.addEventListener('pagehide', epFlush);
    document.addEventListener('visibilitychange', () => {if (document.visibilityState === 'hidden') epFlush();});
    window.__epPlace = epMark;

    // ---------- 1. Retomar de onde parou ----------
    function epAgo(at) {
      const t = Date.parse(at); if (!Number.isFinite(t)) return '';
      const min = Math.round((Date.now() - t) / 60000);
      if (min < 2) return 'agora há pouco'; if (min < 60) return `há ${min} min`;
      const h = Math.round(min / 60); if (h < 24) return `há ${h} h`;
      const d = Math.round(h / 24); return d === 1 ? 'ontem' : `há ${d} dias`;
    }
    function epSectionTitle(topicId, section) {
      const fixed = {introducao: 'Comece pela ideia', relacoes: 'Conceitos e relações', exemplo: 'Exemplo comentado', sintese: 'Síntese', fontes: 'Fontes e cobertura'};
      return fixed[section] || window.ExatasTheory?.get(topicId)?.sections?.find(s => s.id === section)?.title || '';
    }
    function epResumeCard(pack) {
      const st = epState(), l = epLast(), active = state.questions?.active;
      const next = pack?.tasks?.find(t => !t.done);
      let body;
      if (l) {
        const t = getTopicById(l.topicId), sec = l.kind === 'theory' ? epSectionTitle(l.topicId, l.section) : '';
        const what = {lab: `Laboratório${l.tab && l.tab !== 'experiment' && EP_VTAB[l.tab] ? ' · ' + EP_VTAB[l.tab].replace(/^[oa] /, '') : ''}`, theory: 'Teoria', question: 'Questão', training: 'Treino de questões'}[l.kind];
        const label = l.kind === 'training' && !active ? 'Abrir as questões' : {lab: 'Continuar no Lab', theory: 'Continuar a leitura', question: 'Voltar à questão', training: 'Retomar o treino'}[l.kind];
        body = `<p class="ep-kicker">${escapeHtml(what)} · ${escapeHtml(t.materia)}${l.at ? ' · ' + escapeHtml(epAgo(l.at)) : ''}</p>
          <h3>${escapeHtml(t.topico)}</h3>${sec ? `<p class="ep-sub">Seção: ${escapeHtml(sec)}</p>` : ''}
          <div class="ep-actions"><button type="button" class="np-btn small" data-ep-resume="1">${label} →</button>
          ${active && l.kind !== 'training' ? `<button type="button" class="np-btn small quiet" data-ep-resume-training="1">Retomar treino (${Object.keys(active.responses).length} de ${active.ids.length})</button>` : ''}</div>`;
      } else if (next) {
        body = `<p class="ep-sub">Ainda não há um ponto salvo. Comece pelo próximo passo do plano:</p><h3>${escapeHtml(next.title)}</h3>
          <div class="ep-actions"><button type="button" class="np-btn small" data-np-open="${escapeHtml(next.key)}">Começar →</button></div>`;
      } else return '';
      return `<section class="np-card ep-card ep-resume ex-resume-featured" aria-labelledby="epResumeTitle"><h2 class="np-card-title" id="epResumeTitle">Continue de onde parou</h2>${body}</section>`;
    }
    // Sem plano ainda: mostra retomada e revisão só se já houver algo para retomar ou revisar.
    function epEarlyRow() {
      const st = epState();
      return epLast() || Object.keys(st.cards).length ? `<div class="np-row ep-row">${epResumeCard(null)}${epReviewCard()}</div>` : '';
    }
    function epResume(training) {
      const l = epLast(), active = state.questions?.active;
      if (training || (l && l.kind === 'training')) {
        window.__openQuestions(l?.topicId || '');
        if (active) document.getElementById('qResume')?.click();
        return;
      }
      if (!l) return;
      if (l.kind === 'theory') window.__openTheory(l.topicId, l.section || '');
      else if (l.kind === 'question' && l.questionId) window.__openQuestion(l.questionId);
      else {window.__openLab(l.topicId); if (l.tab && l.tab !== 'experiment') window.Labs30?.changeTab(l.tab);}
    }

    // ---------- 2. Revisão de conceitos (intervalos locais simples) ----------
    function epSchedule(card, grade) {
      const i = card.interval || 0;
      const next = grade === 'again' ? 1 : grade === 'hard' ? Math.max(2, Math.round(i * 1.2)) : grade === 'good' ? (i ? Math.round(i * 2.5) : 3) : (i ? Math.round(i * 3.5) : 5);
      return Math.min(180, Math.max(1, next));
    }
    window.__epAddConcept = topicId => {
      const t = getTopicById(topicId); if (!t) return 'Assunto não encontrado.';
      const st = epState(), tomorrow = addDays(getTodayStr(), 1), card = st.cards[topicId];
      if (card) {if (card.due > tomorrow) card.due = tomorrow;}
      else st.cards[topicId] = {added: getTodayStr(), due: tomorrow, interval: 0, reps: 0, lapses: 0, last: ''};
      epSave();
      return `“${t.topico}” entrou na sua revisão de conceitos: aparece amanhã, no Painel.`;
    };
    function epDue(st, subject) {
      const today = getTodayStr();
      return Object.entries(st.cards).filter(([id, c]) => c.due <= today && (!subject || getTopicById(id)?.materia === subject)).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([id]) => id);
    }
    function epReviewCard() {
      const st = epState(), all = Object.keys(st.cards), subjects = [...new Set(all.map(id => getTopicById(id)?.materia).filter(Boolean))];
      if (epUI.subject && !subjects.includes(epUI.subject)) epUI.subject = '';
      const due = epDue(st, epUI.subject), dueAll = epDue(st, '');
      const chips = subjects.length > 1 ? `<div class="ep-chips" role="group" aria-label="Filtrar por disciplina">${[['', 'Todas'], ...subjects.map(s => [s, s])].map(([v, l]) => `<button type="button" class="ep-chip" data-ep-subject="${escapeHtml(v)}" aria-pressed="${epUI.subject === v}">${escapeHtml(l)}</button>`).join('')}</div>` : '';
      let body;
      if (!all.length) body = '<p class="ep-sub">Nenhum conceito na fila. Quando errar uma questão, use “Revisar este conceito depois”: ele volta aqui no dia certo.</p>';
      else if (epUI.list) {
        body = `<ul class="ep-list">${all.sort((a, b) => st.cards[a].due.localeCompare(st.cards[b].due)).filter(id => !epUI.subject || getTopicById(id).materia === epUI.subject).map(id => {
          const t = getTopicById(id), c = st.cards[id];
          return `<li><span><b>${escapeHtml(t.topico)}</b><small>${escapeHtml(t.materia)} · ${c.due <= getTodayStr() ? 'para hoje' : 'próxima em ' + epDate(c.due)}</small></span><button type="button" class="np-btn small quiet" data-ep-remove="${id}" aria-label="Tirar da revisão: ${escapeHtml(t.topico)}">Tirar</button></li>`;
        }).join('')}</ul><button type="button" class="np-link" data-ep-list="0">Fechar a lista</button>`;
      } else if (epUI.reviewing && due.length) {
        const id = due[0], t = getTopicById(id), ext = window.TOPIC_EXTENSIONS?.[id], c = st.cards[id];
        const back = `<div class="ep-back-face">${ext?.overview ? `<p>${escapeHtml(ext.overview)}</p>` : ''}${ext?.pitfall ? `<p class="ep-pitfall"><b>${escapeHtml(ext.pitfall.title)}.</b> ${escapeHtml(ext.pitfall.text)}</p>` : ''}
          <button type="button" class="np-link" data-ep-theory="${id}">Abrir a aula deste assunto</button></div>`;
        body = `<div class="ep-flash" aria-live="polite"><p class="ep-kicker">${escapeHtml(t.materia)} · ${due.length === 1 ? 'último de hoje' : due.length + ' para hoje'}</p><h3>${escapeHtml(t.topico)}</h3>
          <p class="ep-prompt">Explique com suas palavras a ideia central deste assunto${ext?.pitfall ? ` e por que “${escapeHtml(ext.pitfall.title.toLowerCase())}”` : ''}. Depois confira.</p>
          ${epUI.reveal ? back + `<p class="ep-sub">Como foi lembrar?</p><div class="ep-grades" role="group" aria-label="Como foi lembrar">${EP_GRADES.map(([g, l]) => `<button type="button" class="np-btn small ${g === 'again' ? 'quiet' : ''}" data-ep-grade="${g}" data-ep-id="${id}">${l}<small>${epSchedule(c, g) === 1 ? 'amanhã' : epSchedule(c, g) + ' dias'}</small></button>`).join('')}</div>`
            : '<div class="ep-actions"><button type="button" class="np-btn small" data-ep-reveal="1">Mostrar a resposta</button><button type="button" class="np-btn small quiet" data-ep-stop="1">Parar por hoje</button></div>'}</div>`;
      } else if (due.length) {
        body = `<p class="ep-sub">${due.length === 1 ? '1 conceito espera' : due.length + ' conceitos esperam'} por você hoje. Leva poucos minutos.</p><div class="ep-actions"><button type="button" class="np-btn small" data-ep-start="1">Revisar agora</button></div>`;
      } else {
        const nextDue = all.map(id => st.cards[id].due).filter(d => d > getTodayStr()).sort()[0];
        body = `<p class="ep-sub">${epUI.subject && dueAll.length ? `Nada de ${escapeHtml(epUI.subject)} para hoje.` : 'Nada para revisar hoje.'}${nextDue ? ` Próxima revisão em ${epDate(nextDue)}.` : ''}</p>`;
      }
      const count = all.length ? `<button type="button" class="np-link ep-count-btn" data-ep-list="${epUI.list ? 0 : 1}" aria-expanded="${epUI.list}">${dueAll.length} para hoje · ${all.length} na fila</button>` : '';
      return `<section class="np-card ep-card ep-review" aria-labelledby="epReviewTitle"><h2 class="np-card-title" id="epReviewTitle">Revisão de conceitos ${count}</h2>${chips}${body}</section>`;
    }
    function epGrade(id, grade) {
      const st = epState(), c = st.cards[id]; if (!c) return;
      c.interval = epSchedule(c, grade); c.reps++; if (grade === 'again') c.lapses++;
      c.last = getTodayStr(); c.due = addDays(getTodayStr(), c.interval);
      epUI.reveal = false; epSave();
    }

    // ---------- 8. Plano que cabe no tempo ----------
    function epFitBar(pack) {
      const open = (pack?.tasks || []).filter(t => !t.done); if (!open.length) return '';
      const left = open.reduce((a, t) => a + (Number(t.minutes) || 0), 0);
      let fit = '';
      if (epUI.fit) {
        const t = open.find(x => x.minutes <= epUI.fit), small = Math.min(...open.map(x => x.minutes));
        fit = t ? `<p class="ep-fit-answer" role="status">Cabe em ${epUI.fit} min: <button type="button" class="np-link" data-np-open="${escapeHtml(t.key)}">${escapeHtml(t.title)}</button> (${t.minutes} min).</p>`
          : `<p class="ep-fit-answer" role="status">Nada cabe em ${epUI.fit} min: a menor tarefa pendente leva ${small} min. Que tal uma revisão de conceitos?</p>`;
      }
      return `<div class="ep-fit"><p>Faltam <b>${left} min</b> para fechar o plano de hoje (${open.length === 1 ? '1 tarefa' : open.length + ' tarefas'}). Quanto tempo você tem agora?</p>
        <div class="ep-chips" role="group" aria-label="Tempo disponível agora">${[15, 25, 45, 60].map(m => `<button type="button" class="ep-chip" data-ep-fit="${m}" aria-pressed="${epUI.fit === m}">${m} min</button>`).join('')}</div>${fit}</div>`;
    }

    // ---------- 5. Labs ----------
    function epLabTopic() {
      if (activeTab !== 'Labs') return '';
      return document.querySelector('#labsRoot #theoryRoot')?.getAttribute('data-topic-id') || '';
    }
    function epLabValues() {
      const panel = document.querySelector('#labsRoot [data-vpanel="experiment"]'); if (!panel) return '';
      return [...panel.querySelectorAll('input[type="range"], input[type="number"], select')].filter(el => el.id !== 'vSpeed').slice(0, 8).map(el => {
        const lab = (el.id && panel.querySelector(`label[for="${el.id}"]`)?.textContent) || el.getAttribute('aria-label') || '';
        return lab.trim() ? `${epText(lab, 40)} = ${epText(el.value, 20)}` : '';
      }).filter(Boolean).join('; ');
    }
    function epLabProgress(topicId) {
      const t = getTopicById(topicId); if (!t) return '';
      const labs = window.EXATAS_TOPICS.filter(x => x.materia === t.materia && window.EXATAS_LABS?.[x.id]);
      const rec = id => state.labs?.records?.[id] || {}, done = labs.filter(x => rec(x.id).completed).length;
      const here = labs.findIndex(x => x.id === topicId), next = [...labs.slice(here + 1), ...labs.slice(0, Math.max(0, here))].find(x => !rec(x.id).completed);
      const thisDone = rec(topicId).completed, explored = rec(topicId).explored;
      const step = thisDone ? 'Este experimento está concluído.' : explored ? 'Para concluir este: responda às questões do Lab.' : 'Para concluir este: explore a cena e responda às questões do Lab.';
      return `<div class="ep-lab-progress" role="note"><span><b>${done} de ${labs.length}</b> experimentos de ${escapeHtml(t.materia)} concluídos. ${step}</span>${next ? `<button type="button" class="ep-mini" data-ep-lab="${next.id}">Próximo: ${escapeHtml(next.topico)} →</button>` : ''}</div>`;
    }
    function epDecorateLab() {
      const id = epLabTopic(); if (!id) return;
      const root = document.getElementById('labsRoot'), st = epState();
      const tab = root.querySelector('[data-vtab][aria-selected="true"]')?.getAttribute('data-vtab') || 'experiment';
      const lp = epLast();
      if (!lp || lp.topicId !== id || !['lab', 'theory'].includes(lp.kind)) epMark(tab === 'theory' ? {kind: 'theory', topicId: id, section: ''} : {kind: 'lab', topicId: id, tab});
      const panel = root.querySelector('[data-vpanel="experiment"]');
      if (panel && panel.getAttribute('data-ep-topic') !== id) {
        panel.querySelector('.ep-lab-progress')?.remove();
        panel.insertAdjacentHTML('afterbegin', epLabProgress(id)); panel.setAttribute('data-ep-topic', id);
      }
      const inv = root.querySelector('.v-investigation');
      if (inv && inv.getAttribute('data-ep-topic') !== id) {
        inv.querySelector('.ep-predict')?.remove();
        const saved = st.predictions[id] || '';
        const html = `<div class="ep-predict"><label for="epPrediction">Minha previsão</label><textarea id="epPrediction" rows="2" maxlength="600" placeholder="Eu acho que… porque…">${escapeHtml(saved)}</textarea>
          <div class="ep-actions"><button type="button" class="ep-mini" data-ep-predict="${id}">Registrar previsão</button><button type="button" class="ep-mini quiet" data-ep-ask-lab="${id}">Perguntar ao tutor sobre este experimento</button><span class="ep-status" role="status">${saved ? 'Previsão registrada. Experimente e compare.' : ''}</span></div></div>`;
        const details = inv.querySelector('details');
        inv.insertAdjacentHTML('beforeend', html); if (details) inv.appendChild(details);
        if (saved && details) details.insertAdjacentHTML('beforeend', `<p class="ep-compare"><strong>Compare.</strong> Você previu: “${escapeHtml(saved)}”. O resultado confirmou ou contrariou sua ideia?</p>`);
        inv.setAttribute('data-ep-topic', id);
      }
      const tutorPanel = root.querySelector('[data-vpanel="tutor"]');
      if (tutorPanel && !tutorPanel.querySelector('.ep-where')) tutorPanel.insertAdjacentHTML('afterbegin', `<p class="ep-where" role="note">${epWhereText()}</p>`);
    }
    function epAskLab(id) {
      const t = getTopicById(id); if (!t) return;
      const values = epLabValues(), pred = epState().predictions[id];
      const question = `No laboratório de ${t.topico}${values ? `, com ${values}` : ''}: o que acontece e por quê?${pred ? ` Minha previsão era: ${pred}` : ''}`.slice(0, 900);
      window.ExatasTutorUI?.prefill?.(id, {question, mode: 'explicar', origin: 'do laboratório', label: 'Lab: ' + t.topico});
      window.Labs30?.changeTab('tutor');
      epMark({kind: 'lab', topicId: id, tab: 'tutor'});
    }

    // ---------- 6. Teoria: voltar depois de um salto externo ----------
    let epBefore = null;
    document.addEventListener('click', e => {
      const inLabs = e.target.closest?.('#labsRoot');
      const sel = inLabs ? document.querySelector('#labsRoot [data-vtab][aria-selected="true"]')?.getAttribute('data-vtab') : '';
      epBefore = inLabs ? {kind: 'vtab', tab: sel || 'experiment'} : {kind: 'app', tab: activeTab};
      const vt = e.target.closest?.('#labsRoot [data-vtab]'), id = epLabTopic();
      if (vt && id) {const tab = vt.getAttribute('data-vtab'); epMark(tab === 'theory' ? {kind: 'theory', topicId: id, section: ''} : {kind: 'lab', topicId: id, tab});}
    }, true);
    window.__epTheoryJump = (topicId, section, internal) => {
      epMark({kind: 'theory', topicId, section});
      const root = document.getElementById('theoryRoot'); if (!root) return;
      // Navegar dentro da aula mantém o caminho de volta; um novo salto externo o substitui.
      const from = epBefore; if (internal || !from) return;
      root.querySelector('.ep-back')?.remove();
      const label = from.kind === 'vtab' ? (from.tab !== 'theory' && EP_VTAB[from.tab]) : (from.tab && from.tab !== 'Labs' ? from.tab : '');
      if (!label) return;
      epUI.prevView = from;
      root.insertAdjacentHTML('afterbegin', `<div class="ep-back" role="note"><button type="button" class="ep-mini" data-ep-back="1">← Voltar para ${escapeHtml(label)}</button><span>Você veio de ${escapeHtml(label)} para esta seção.</span></div>`);
    };
    function epGoBack() {
      const from = epUI.prevView; epUI.prevView = null;
      document.querySelector('#theoryRoot .ep-back')?.remove();
      if (!from) return;
      if (from.kind === 'vtab') window.Labs30?.changeTab(from.tab); else window.__goTab(from.tab);
    }

    // ---------- 9. Tutor com contexto ----------
    function epWhereText() {
      const l = epLast();
      if (!l) return 'Você está no tutor. Escolha o assunto e conte o que já tentou.';
      const t = getTopicById(l.topicId), sec = l.kind === 'theory' ? epSectionTitle(l.topicId, l.section) : '';
      const where = {lab: 'no laboratório', theory: 'na teoria', question: 'numa questão', training: 'num treino de questões'}[l.kind];
      const values = l.kind === 'lab' && epLabTopic() === l.topicId ? epLabValues() : '';
      return `Você está ${where} de <b>${escapeHtml(t.topico)}</b> (${escapeHtml(t.materia)})${sec ? `, seção “${escapeHtml(sec)}”` : ''}${values ? `. Valores atuais: ${escapeHtml(values)}` : ''}.`;
    }
    function epDecorateTutor() {
      const dock = document.getElementById('npDock');
      if (dock) {
        let bar = dock.querySelector('.ep-where');
        if (!bar) {document.getElementById('npDockBody')?.insertAdjacentHTML('afterbegin', '<p class="ep-where" role="note"></p>'); bar = dock.querySelector('.ep-where');}
        if (bar) {const html = epWhereText(); if (bar.getAttribute('data-ep-html') !== html) {bar.setAttribute('data-ep-html', html); bar.innerHTML = html;}}
      }
      const home = document.getElementById('tutorChatRoot');
      if (home && !home.querySelector('.ep-where')) home.insertAdjacentHTML('afterbegin', `<p class="ep-where" role="note">${epWhereText()}</p>`);
      document.querySelectorAll('.tu-message').forEach(m => {
        if (m.querySelector('.ep-more-context') || !/precisa de mais contexto/.test(m.querySelector('strong')?.textContent || '')) return;
        m.insertAdjacentHTML('beforeend', '<p class="ep-more-context" role="note"><b>O material deste assunto não bastou para responder com segurança.</b> Ajude o tutor: diga os valores do enunciado, o que você já tentou e em que passo travou. Se preferir, abra a teoria do assunto e volte com a dúvida.</p>');
      });
    }

    // ---------- 7. Roteiro em grupos, com conclusão que pode ser desfeita ----------
    function epDecorateRoute() {
      const grid = document.getElementById('srRecommendations');
      if (!grid || grid.getAttribute('data-ep-grouped') === '1') return;
      const cards = [...grid.querySelectorAll('.sr-card')]; if (!cards.length) return;
      const st = epState(), today = getTodayStr(), groups = new Map();
      for (const c of cards) {
        const key = c.getAttribute('data-route-kind') || 'outro';
        if (!groups.has(key)) groups.set(key, {label: c.querySelector('.sr-kind')?.textContent || 'Sugestões', cards: []});
        groups.get(key).cards.push(c);
        const topic = c.getAttribute('data-route-topic'), doneKey = topic + ':' + key, done = st.routeDone[doneKey] === today;
        const title = c.querySelector('h2')?.textContent || 'esta atividade';
        if (done) c.setAttribute('data-ep-done', '1');
        c.querySelector('.sr-card-actions')?.insertAdjacentHTML('beforeend', `<button type="button" class="lx-button lx-secondary ep-route-done" data-ep-route="${escapeHtml(doneKey)}" aria-pressed="${done}" aria-label="${done ? 'Desfazer conclusão de' : 'Marcar como feita'}: ${escapeHtml(title)}">${done ? '✓ Feita hoje · desfazer' : 'Marcar como feita'}</button>`);
      }
      grid.innerHTML = '';
      grid.setAttribute('data-ep-grouped', '1');
      grid.className = 'ep-groups';
      let i = 0;
      for (const [key, g] of groups) {
        const pending = g.cards.filter(c => c.getAttribute('data-ep-done') !== '1').length;
        grid.insertAdjacentHTML('beforeend', `<details class="ep-group" data-ep-group="${escapeHtml(key)}"${i === 0 ? ' open' : ''}><summary><span>${escapeHtml(g.label)}</span><span class="ep-count">${pending === g.cards.length ? g.cards.length : pending + ' de ' + g.cards.length} ${g.cards.length === 1 ? 'sugestão' : 'sugestões'}</span></summary><div class="sr-grid"></div></details>`);
        const box = grid.querySelector(`[data-ep-group="${epSel(key)}"] .sr-grid`);
        g.cards.forEach(c => box.appendChild(c));
        i++;
      }
    }

    // ---------- eventos e decoração depois de cada desenho ----------
    function epAct(e) {
      const b = e.target.closest?.('[data-ep-resume],[data-ep-resume-training],[data-ep-start],[data-ep-reveal],[data-ep-stop],[data-ep-grade],[data-ep-list],[data-ep-remove],[data-ep-subject],[data-ep-theory],[data-ep-fit],[data-ep-lab],[data-ep-predict],[data-ep-ask-lab],[data-ep-back],[data-ep-route]');
      if (!b) return;
      const d = b.dataset, redraw = sel => {renderApp(); if (sel) document.querySelector(sel)?.focus({preventScroll: true});};
      if (d.epResume) epResume(false);
      else if (d.epResumeTraining) epResume(true);
      else if (d.epStart) {epUI.reviewing = true; epUI.reveal = false; epUI.list = false; redraw('#epReviewTitle');}
      else if (d.epReveal) {epUI.reveal = true; redraw('[data-ep-grade="good"]');}
      else if (d.epStop) {epUI.reviewing = false; epUI.reveal = false; redraw('#epReviewTitle');}
      else if (d.epGrade) {epGrade(d.epId, d.epGrade); redraw('[data-ep-reveal],[data-ep-start],#epReviewTitle');}
      else if (b.getAttribute('data-ep-list') !== null) {epUI.list = d.epList === '1'; redraw('#epReviewTitle');}
      else if (d.epRemove) {delete epState().cards[d.epRemove]; epSave(); redraw('#epReviewTitle');}
      else if (b.getAttribute('data-ep-subject') !== null) {epUI.subject = d.epSubject || ''; redraw(`[data-ep-subject="${epSel(d.epSubject || '')}"]`);}
      else if (d.epTheory) window.__openTheory(d.epTheory);
      else if (d.epFit) {epUI.fit = epUI.fit === Number(d.epFit) ? 0 : Number(d.epFit); redraw(`[data-ep-fit="${d.epFit}"]`);}
      else if (d.epLab) window.__openLab(d.epLab);
      else if (d.epPredict) {
        const text = epText(document.getElementById('epPrediction')?.value, 600), st = epState(), status = b.parentElement?.querySelector('.ep-status');
        if (text) st.predictions[d.epPredict] = text; else delete st.predictions[d.epPredict];
        epSave(); if (status) status.textContent = text ? 'Previsão registrada. Agora experimente e compare com o roteiro.' : 'Escreva sua previsão antes de registrar.';
        const inv = document.querySelector('#labsRoot .v-investigation'); if (inv && text) {inv.querySelector('.ep-compare')?.remove(); inv.querySelector('details')?.insertAdjacentHTML('beforeend', `<p class="ep-compare"><strong>Compare.</strong> Você previu: “${escapeHtml(text)}”. O resultado confirmou ou contrariou sua ideia?</p>`);}
      }
      else if (d.epAskLab) epAskLab(d.epAskLab);
      else if (d.epBack) epGoBack();
      else if (d.epRoute) {
        const st = epState(), on = b.getAttribute('aria-pressed') !== 'true';
        if (on) st.routeDone[d.epRoute] = getTodayStr(); else delete st.routeDone[d.epRoute];
        epSave(); redraw(`[data-ep-route="${epSel(d.epRoute)}"]`);
      }
    }
    document.addEventListener('click', epAct);
    function epDecorate() {
      if (epUI.decorating) return;
      epUI.decorating = true;
      // Uma falha de decoração nunca pode impedir a tela de funcionar.
      for (const part of [epDecorateLab, epDecorateRoute, epDecorateTutor]) {try {part();} catch (err) {console.warn('Estudo+:', err);}}
      epUI.decorating = false;
    }
    let epObserver = null, epPending = false;
    let epWired = false;
    function bindEstudoPlus() {
      // Abrir a teoria sem seção também conta como lugar de retomada.
      if (!epWired && typeof window.__openTheory === 'function') {
        epWired = true; const open = window.__openTheory;
        window.__openTheory = (id, section) => {const r = open(id, section); if (!section) epMark({kind: 'theory', topicId: id, section: ''}); return r;};
      }
      epDecorate();
      if (!epObserver && typeof MutationObserver === 'function') {
        epObserver = new MutationObserver(() => {if (epPending || epUI.decorating) return; epPending = true; setTimeout(() => {epPending = false; epDecorate();}, 0);});
        epObserver.observe(document.body, {childList: true, subtree: true});
      }
    }
