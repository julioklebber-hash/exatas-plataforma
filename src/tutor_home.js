    // Tutor tab: what the learner wants to learn becomes a daily and weekly plan.
    let tutorDraft = null;
    function tutorCatalog(data) {
      const levels = ['Base (6º–9º ano)', 'Básico (Ensino Médio)', 'Intermediário', 'Avançado (ITA/IME)'];
      return data.computedTopics.map((t, index) => {
        const lesson = window.ExatasTheory.get(t.id), rank = levels.indexOf(t.nivel);
        return {id: t.id, subject: t.materia, title: t.topico, module: t.modulo || '', level: t.nivel || '', levelRank: rank >= 0 ? rank : 1,
          status: t.status, order: Number(t.num) || index + 1, hasLab: !!window.EXATAS_LABS?.[t.id],
          prerequisites: Array.isArray(lesson?.prerequisites) ? lesson.prerequisites : []};
      });
    }
    function tutorPlanState() {
      const raw = state.tutorPlan && typeof state.tutorPlan === 'object' ? state.tutorPlan : {};
      const ids = new Set(window.EXATAS_TOPICS.map(t => t.id));
      return {prefs: window.ExatasTutorPlan.normalizePrefs(raw.prefs, ids), done: window.ExatasTutorPlan.normalizeDone(raw.done, getTodayStr()),
        chatTopic: typeof raw.chatTopic === 'string' && ids.has(raw.chatTopic) ? raw.chatTopic : ''};
    }
    function saveTutorPlan(next) {
      const current = tutorPlanState();
      state.tutorPlan = {version: 1, prefs: next.prefs || current.prefs, done: next.done || current.done, chatTopic: next.chatTopic ?? current.chatTopic};
      saveState();
    }
    function tutorTopicName(id) {
      const t = window.EXATAS_TOPICS.find(x => x.id === id);
      return t ? t.topico : id;
    }
    function tutorDateLabel(date) {
      const [y, m, d] = date.split('-');
      return `${d}/${m}`;
    }
    const TUTOR_ACTIONS = {
      theory: ['theory', 'Abrir aula'], recall: ['theory', 'Revisar aula'], lab: ['lab', 'Abrir laboratório'],
      questions: ['questions', 'Resolver questões'], review: ['review', 'Revisar questões']
    };

    function renderTutorForm(data) {
      const d = tutorDraft, P = window.ExatasTutorPlan;
      const chosen = d.topics.map(id => `<li><span>${escapeHtml(tutorTopicName(id))}</span><button type="button" data-tp-remove="${id}" aria-label="Remover ${escapeHtml(tutorTopicName(id))}">${lxIcon('close')}</button></li>`).join('');
      const subjectChips = SUBJECTS.map(s => `<button type="button" class="tp-chip" data-tp-subject="${s.id}" aria-pressed="${d.subjects.includes(s.id)}" style="--tp-subject:${LX_SCIENCE[s.id].color}">${lxIcon(LX_SCIENCE[s.id].slug)}${escapeHtml(s.label)}</button>`).join('');
      const minuteChips = P.minutes.map(m => `<button type="button" class="tp-chip" data-tp-minutes="${m}" aria-pressed="${d.minutes === m}">${m < 60 ? m + ' min' : (m / 60).toString().replace('.', ',') + ' h'}</button>`).join('');
      const dayChips = [1, 2, 3, 4, 5, 6, 0].map(n => `<button type="button" class="tp-chip tp-day" data-tp-day="${n}" aria-pressed="${d.days.includes(n)}" aria-label="${P.weekdays[n]}">${P.weekdays[n].slice(0, 3)}</button>`).join('');
      return `<form id="tpForm" class="tp-form" aria-labelledby="tpFormTitle" novalidate>
        <h2 id="tpFormTitle">${d.configured ? 'Ajuste o que você quer aprender' : 'O que você quer aprender?'}</h2>
        <p class="tp-help">Conte com suas palavras e escolha os assuntos sugeridos. O tutor coloca antes os pré-requisitos que ainda faltam e distribui tudo nos seus dias de estudo.</p>
        <div class="tp-field"><label for="tpWish">Quero aprender…</label><input id="tpWish" type="text" maxlength="300" autocomplete="off" placeholder="Ex.: funções do 1º grau, geometria espacial, ligações químicas" value="${escapeHtml(d.wish)}"><div id="tpSuggest" class="tp-suggest" aria-live="polite">${renderTutorSuggestions(data)}</div></div>
        <div class="tp-field"><span class="tp-label">Assuntos escolhidos <small>${d.topics.length}/${P.maxTopics}</small></span>${chosen ? `<ul class="tp-chosen">${chosen}</ul>` : '<p class="tp-muted">Nenhum assunto escolhido. Sem escolha, o plano segue o roteiro e a sequência das disciplinas marcadas.</p>'}</div>
        <div class="tp-field"><span class="tp-label">Disciplinas do plano</span><div class="tp-chips" role="group" aria-label="Disciplinas">${subjectChips}</div><small class="tp-muted">Nenhuma marcada = as quatro.</small></div>
        <div class="tp-row">
          <div class="tp-field"><label for="tpGoal">Objetivo</label><select id="tpGoal"><option value="">Todos os conteúdos</option>${P.goals.map(g => `<option value="${escapeHtml(g)}" ${d.goal === g ? 'selected' : ''}>${escapeHtml(g)}</option>`).join('')}</select></div>
          <div class="tp-field"><span class="tp-label">Tempo por dia</span><div class="tp-chips" role="group" aria-label="Tempo por dia">${minuteChips}</div></div>
        </div>
        <div class="tp-field"><span class="tp-label">Dias de estudo</span><div class="tp-chips" role="group" aria-label="Dias de estudo">${dayChips}</div></div>
        <div class="tp-form-actions"><button type="submit" class="lx-button lx-primary">${d.configured ? 'Atualizar cronograma' : 'Montar meu cronograma'} ${lxIcon('arrow')}</button>${tutorPlanState().prefs.configured ? '<button type="button" class="sr-text-button" data-tp-cancel>Cancelar</button>' : ''}</div>
        <p id="tpFormStatus" class="tp-muted" role="status"></p>
      </form>`;
    }
    function renderTutorSuggestions(data) {
      const d = tutorDraft;
      if (!d || !d.wish.trim()) return '';
      const found = window.ExatasTutorPlan.searchTopics(tutorCatalog(data), d.wish, {limit: 8}).filter(t => !d.topics.includes(t.id));
      if (!found.length) return '<p class="tp-muted">Nenhum assunto encontrado com essas palavras. Tente outro termo, como “fração”, “movimento” ou “célula”.</p>';
      return `<p class="tp-muted">Toque para adicionar:</p><div class="tp-suggest-list">${found.map(t => `<button type="button" data-tp-add="${t.id}" style="--tp-subject:${LX_SCIENCE[t.subject].color}">${lxIcon('up')}<span>${escapeHtml(t.title)}<small>${escapeHtml(t.subject)} · ${escapeHtml(t.module)}</small></span></button>`).join('')}</div>`;
    }

    function renderTutorBlock(b, today) {
      const art = LX_SCIENCE[b.subject], act = TUTOR_ACTIONS[b.kind];
      return `<li class="tp-block ${b.done ? 'is-done' : ''}" data-kind="${b.kind}" style="--tp-subject:${art?.color || 'var(--lx-accent)'}">
        ${today ? `<label class="tp-check"><input type="checkbox" data-tp-done="${b.key}" ${b.done ? 'checked' : ''}><span class="sr-only">Marcar como feito: ${escapeHtml(b.label)} de ${escapeHtml(b.title)}</span></label>` : ''}
        <div class="tp-block-body"><div class="tp-block-top"><span class="tp-kind">${escapeHtml(b.label)}</span><span class="tp-subject">${escapeHtml(b.subject)}</span><span class="tp-min">${b.minutes} min</span></div>
        <h3>${escapeHtml(b.title)}</h3><p>${escapeHtml(b.reason || '')}</p>
        ${today ? `<div class="tp-block-actions"><button type="button" class="lx-button lx-secondary" data-tp-open="${act[0]}" data-tp-id="${b.topicId}" ${b.questionId ? `data-tp-question="${b.questionId}"` : ''}>${act[1]} ${lxIcon('arrow')}</button><button type="button" class="sr-text-button" data-tp-ask="${b.topicId}">Perguntar ao tutor</button></div>` : ''}</div>
      </li>`;
    }

    function renderTutorHome(data) {
      const saved = tutorPlanState(), P = window.ExatasTutorPlan;
      if (!saved.prefs.configured && !tutorDraft) tutorDraft = {...saved.prefs};
      const head = `<header class="sr-heading"><div><p class="lx-eyebrow">TUTOR IA</p><h1 id="tpHeading" tabindex="-1">Seu plano de estudos com o tutor.</h1><p>Diga o que quer aprender. O tutor monta o cronograma de hoje e da semana, com aula, laboratório e questões, e responde suas dúvidas sobre cada assunto.</p></div><span class="sr-live">${lxIcon('calendar')} Plano salvo neste dispositivo</span></header>`;
      if (tutorDraft) return `<div class="tp-page" aria-labelledby="tpHeading">${head}<div id="tpFormHost">${renderTutorForm(data)}</div></div>`;
      const plan = P.build({catalog: tutorCatalog(data), routeItems: studyRouteModel(data).items, prefs: saved.prefs, today: getTodayStr(), done: saved.done});
      const day = plan.today, doneMin = day.blocks.filter(b => b.done).reduce((s, b) => s + b.minutes, 0);
      const pct = day.minutes ? Math.round(doneMin / day.minutes * 100) : 0;
      const nextStudy = plan.days.find(d => !d.isToday && d.blocks.length);
      const wants = saved.prefs.topics.length ? saved.prefs.topics.map(id => `<span>${escapeHtml(tutorTopicName(id))}</span>`).join('') : `<span>${saved.prefs.subjects.length ? escapeHtml(saved.prefs.subjects.join(', ')) : 'As quatro disciplinas'}</span>`;
      const todayHtml = day.blocks.length ? `<ol class="tp-blocks">${day.blocks.map(b => renderTutorBlock(b, true)).join('')}</ol>` :
        `<div class="tp-rest"><h3>${day.study ? 'Nada pendente para hoje.' : 'Hoje é dia de descanso no seu plano.'}</h3><p>${nextStudy ? `Próximo estudo: ${nextStudy.weekday.toLowerCase()}, ${tutorDateLabel(nextStudy.date)}.` : 'Ajuste seus dias ou assuntos para montar novos blocos.'}</p></div>`;
      const week = plan.days.map(d => `<section class="tp-day-col ${d.isToday ? 'is-today' : ''} ${d.study ? '' : 'is-rest'}" aria-label="${d.weekday}, ${tutorDateLabel(d.date)}"><header><b>${d.short}</b><span>${tutorDateLabel(d.date)}</span><small>${d.blocks.length ? d.minutes + ' min' : d.study ? '—' : 'descanso'}</small></header><ul>${d.blocks.map(b => `<li data-kind="${b.kind}" style="--tp-subject:${LX_SCIENCE[b.subject]?.color || 'var(--lx-accent)'}" class="${b.done ? 'is-done' : ''}"><span>${escapeHtml(b.label)}</span>${escapeHtml(b.title)}</li>`).join('')}</ul></section>`).join('');
      const chatOptions = [...new Set([...day.blocks.map(b => b.topicId), ...saved.prefs.topics, ...plan.days.flatMap(d => d.blocks.map(b => b.topicId))])].slice(0, 30);
      const chatTopic = saved.chatTopic || chatOptions[0] || window.EXATAS_TOPICS[0].id;
      if (!chatOptions.includes(chatTopic)) chatOptions.unshift(chatTopic);
      return `<div class="tp-page" aria-labelledby="tpHeading">${head}
        <section class="tp-summary" aria-label="O que você quer aprender"><div><span class="tp-label">Você quer aprender</span><div class="tp-wants">${wants}</div><p class="tp-muted">${escapeHtml(saved.prefs.goal || 'Todos os conteúdos')} · ${saved.prefs.minutes} min por dia · ${saved.prefs.days.length} ${saved.prefs.days.length === 1 ? 'dia' : 'dias'} por semana</p></div><button type="button" class="lx-button lx-secondary" data-tp-edit>${lxIcon('settings')} Ajustar o que quero aprender</button></section>
        <div class="tp-main">
          <section class="tp-today" aria-labelledby="tpTodayTitle"><header><div><p class="lx-eyebrow">HOJE · ${escapeHtml(day.weekday.toUpperCase())}, ${tutorDateLabel(day.date)}</p><h2 id="tpTodayTitle">Cronograma do dia</h2></div>${day.minutes ? `<div class="tp-progress" role="img" aria-label="${doneMin} de ${day.minutes} minutos concluídos"><b>${doneMin}/${day.minutes} min</b><div><i style="width:${pct}%"></i></div></div>` : ''}</header>${todayHtml}
            <p class="tp-muted tp-note">Marcar um bloco como feito organiza o cronograma; não altera o status de domínio dos assuntos.</p></section>
        </div>
        <section class="tp-week" aria-labelledby="tpWeekTitle"><header><div><p class="lx-eyebrow">PRÓXIMOS 7 DIAS</p><h2 id="tpWeekTitle">Cronograma semanal</h2></div><p class="tp-muted">${plan.week.blocks} blocos · ${plan.week.minutes} min · ${plan.week.topics} assuntos${plan.remaining ? ` · mais ${plan.remaining} na fila` : ''}</p></header><div class="tp-week-grid">${week}</div></section>
        <section class="tp-chat" aria-labelledby="tpChatTitle"><header><div><p class="lx-eyebrow">CONVERSE COM O TUTOR</p><h2 id="tpChatTitle">Dúvidas sobre o assunto</h2></div><label for="tpChatTopic">Assunto da conversa<select id="tpChatTopic">${chatOptions.map(id => `<option value="${id}" ${id === chatTopic ? 'selected' : ''}>${escapeHtml(tutorTopicName(id))}</option>`).join('')}</select></label></header><div id="tutorChatRoot" class="v-lab">${window.ExatasTutorUI.markup(chatTopic)}</div></section>
        <details class="sr-method"><summary>Como o tutor monta o cronograma ${lxIcon('chevron')}</summary><div><p>Primeiro entram as revisões que o seu histórico de questões pede. Depois vêm os assuntos que você escolheu, cada um precedido pelos pré-requisitos que ainda não estão marcados como dominados.</p><p>Cada assunto vira três blocos: aula teórica, laboratório e questões. Dois dias de estudo depois, ele volta numa revisão rápida. O restante do tempo segue o roteiro de estudos nas disciplinas escolhidas.</p><p>O plano é recalculado a cada dia a partir do seu progresso. Blocos marcados como feitos não voltam ao cronograma.</p></div></details>
      </div>`;
    }

    function refreshTutorForm(focusId) {
      const host = document.getElementById('tpFormHost');
      if (!host || !tutorDraft) return;
      host.innerHTML = renderTutorForm(computeAll());
      bindTutorForm();
      const el = focusId && document.querySelector(focusId);
      if (el) el.focus({preventScroll: true});
    }
    function bindTutorForm() {
      const form = document.getElementById('tpForm');
      if (!form) return;
      const wish = document.getElementById('tpWish');
      wish.addEventListener('input', () => {tutorDraft.wish = wish.value.slice(0, 300); document.getElementById('tpSuggest').innerHTML = renderTutorSuggestions(computeAll()); bindTutorSuggest();});
      bindTutorSuggest();
      form.querySelectorAll('[data-tp-remove]').forEach(b => b.addEventListener('click', () => {tutorDraft.topics = tutorDraft.topics.filter(id => id !== b.dataset.tpRemove); refreshTutorForm('#tpWish');}));
      form.querySelectorAll('[data-tp-subject]').forEach(b => b.addEventListener('click', () => {
        const s = b.dataset.tpSubject;
        tutorDraft.subjects = tutorDraft.subjects.includes(s) ? tutorDraft.subjects.filter(x => x !== s) : [...tutorDraft.subjects, s];
        refreshTutorForm(`[data-tp-subject="${s}"]`);
      }));
      form.querySelectorAll('[data-tp-minutes]').forEach(b => b.addEventListener('click', () => {tutorDraft.minutes = Number(b.dataset.tpMinutes); refreshTutorForm(`[data-tp-minutes="${b.dataset.tpMinutes}"]`);}));
      form.querySelectorAll('[data-tp-day]').forEach(b => b.addEventListener('click', () => {
        const n = Number(b.dataset.tpDay);
        tutorDraft.days = tutorDraft.days.includes(n) ? tutorDraft.days.filter(x => x !== n) : [...tutorDraft.days, n];
        refreshTutorForm(`[data-tp-day="${n}"]`);
      }));
      document.getElementById('tpGoal').addEventListener('change', e => {tutorDraft.goal = e.target.value;});
      form.querySelector('[data-tp-cancel]')?.addEventListener('click', () => {tutorDraft = null; renderApp(); document.getElementById('tpHeading')?.focus({preventScroll: true});});
      form.addEventListener('submit', e => {
        e.preventDefault();
        const status = document.getElementById('tpFormStatus');
        if (!tutorDraft.days.length) {status.textContent = 'Escolha pelo menos um dia de estudo.'; return;}
        if (!tutorDraft.topics.length && tutorDraft.wish.trim()) {
          const found = window.ExatasTutorPlan.searchTopics(tutorCatalog(computeAll()), tutorDraft.wish, {limit: 3});
          tutorDraft.topics = found.map(t => t.id);
        }
        saveTutorPlan({prefs: window.ExatasTutorPlan.normalizePrefs({...tutorDraft, configured: true}, new Set(window.EXATAS_TOPICS.map(t => t.id)))});
        tutorDraft = null; renderApp();
        document.getElementById('tpTodayTitle')?.focus?.({preventScroll: true});
        showToast('Cronograma montado. Bons estudos!');
      });
    }
    function bindTutorSuggest() {
      document.querySelectorAll('#tpSuggest [data-tp-add]').forEach(b => b.addEventListener('click', () => {
        if (tutorDraft.topics.length >= window.ExatasTutorPlan.maxTopics) {document.getElementById('tpFormStatus').textContent = 'Você já escolheu o máximo de assuntos. Remova um para adicionar outro.'; return;}
        tutorDraft.topics = [...new Set([...tutorDraft.topics, b.dataset.tpAdd])];
        refreshTutorForm('#tpWish');
      }));
    }
    function mountTutorChat(topicId) {
      const root = document.getElementById('tutorChatRoot');
      if (!root) return;
      window.ExatasTutorUI.detach();
      root.innerHTML = window.ExatasTutorUI.markup(topicId);
      const host = root.querySelector('#tutorRoot') || root.firstElementChild;
      if (host) window.ExatasTutorUI.mount(host, topicId);
    }
    function bindTutorHomeEvents() {
      if (activeTab !== 'Tutor') return;
      if (tutorDraft) {bindTutorForm(); return;}
      document.querySelector('[data-tp-edit]')?.addEventListener('click', () => {tutorDraft = {...tutorPlanState().prefs}; renderApp(); document.getElementById('tpWish')?.focus({preventScroll: true});});
      document.querySelectorAll('[data-tp-done]').forEach(box => box.addEventListener('change', () => {
        saveTutorPlan({done: window.ExatasTutorPlan.toggleDone(tutorPlanState().done, getTodayStr(), box.dataset.tpDone, box.checked)});
        const y = window.scrollY; renderApp(); window.scrollTo(0, y);
        document.querySelector(`[data-tp-done="${box.dataset.tpDone}"]`)?.focus({preventScroll: true});
      }));
      document.querySelectorAll('[data-tp-open]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.tpId, kind = b.dataset.tpOpen;
        if (kind === 'theory') window.__openTheory(id);
        else if (kind === 'lab') window.__openLab(id);
        else if (kind === 'review' && b.dataset.tpQuestion) window.__openQuestion(b.dataset.tpQuestion);
        else window.__openQuestions(id);
      }));
      document.querySelectorAll('[data-tp-ask]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.tpAsk, select = document.getElementById('tpChatTopic');
        if (select && ![...select.options].some(o => o.value === id)) select.add(new Option(tutorTopicName(id), id));
        if (select) select.value = id;
        saveTutorPlan({chatTopic: id}); mountTutorChat(id);
        document.querySelector('.tp-chat')?.scrollIntoView({behavior: 'smooth', block: 'start'});
        setTimeout(() => document.getElementById('tuQuestion')?.focus({preventScroll: true}), 350);
      }));
      document.getElementById('tpChatTopic')?.addEventListener('change', e => {saveTutorPlan({chatTopic: e.target.value}); mountTutorChat(e.target.value);});
      const chat = document.getElementById('tutorChatRoot');
      const host = chat?.querySelector('#tutorRoot') || chat?.firstElementChild;
      if (host) window.ExatasTutorUI.mount(host, document.getElementById('tpChatTopic').value);
    }
