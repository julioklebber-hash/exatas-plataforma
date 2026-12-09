    // Novo painel (protótipo v2 aprovado em 08/12/2026): Hoje, Semana e Trilha,
    // o tutor ao lado em todas as telas e o modo foco.
    // Nada é contado em dobro: os feitos do plano ficam em state.tutorPlan.done
    // (os mesmos da aba Tutor), o tempo vai para o studyLog pelo logStudySession
    // e os dias ativos somam o histórico real (horas e questões). state.novoPainel
    // guarda só a conversa inicial, a meta de XP, o recorde, o diagnóstico e o
    // "como foi" de cada tarefa.
    const NP_KIND = window.NPPlanBridge.KINDS;
    const NP_CYCLES = [
      {id: 'nivelamento', name: 'Nivelamento', what: 'Diagnóstico com o tutor e revisão da base do fundamental.'},
      {id: 'basico1', name: 'Básico I', what: 'Primeira metade do conteúdo do ensino médio de cada matéria.'},
      {id: 'basico2', name: 'Básico II', what: 'Segunda metade do conteúdo do ensino médio.'},
      {id: 'construcao', name: 'Construção', what: 'Prática e revisão espaçada até dominar. Em Matemática, entram os tópicos intermediários.'},
      {id: 'ataque', name: 'Ataque', what: 'Tópicos avançados (ITA/IME) e treino no formato de prova.'}
    ];
    const NP_ONBOARD = [
      {key: 'goal', ask: 'Oi! Eu sou o seu tutor. Vou acompanhar seu estudo desde hoje e ajustar o plano conforme você avança. Para qual prova você está estudando?', options: ['ENEM', 'ENEM e vestibulares', 'ITA/IME']},
      {key: 'minutes', ask: 'Quanto tempo você consegue estudar por dia, de verdade?', options: ['30 min', '45 min', '1 h', '1 h 30', '2 h']},
      {key: 'days', ask: 'Em quais dias?', options: ['Segunda a sexta', 'Todos os dias', 'Só fins de semana']},
      {key: 'subject', ask: 'Por qual matéria você quer começar?', options: ['Matemática', 'Física', 'Química', 'Biologia', 'Todas, alternando']}
    ];
    const NP_MINUTES = {'30 min': 30, '45 min': 45, '1 h': 60, '1 h 30': 90, '2 h': 120};
    const NP_WEEK = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    const NP_FEELINGS = ['Fácil', 'No ponto', 'Difícil'];
    const NP_DATE = /^\d{4}-\d{2}-\d{2}$/;
    const NP_TONE = {'Matemática': 'var(--np-math)', 'Física': 'var(--np-phys)', 'Química': 'var(--np-chem)', 'Biologia': 'var(--np-bio)'};
    const npTick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const npAvatar = '<span class="np-avatar" aria-hidden="true">T</span>';
    const npFmtMin = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) : ''}`;
    const npBar = (pct, label) => `<div class="np-bar" role="progressbar" aria-label="${escapeHtml(label)}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>`;

    // ---------- estado ----------
    function npState() {
      const raw = state.novoPainel && typeof state.novoPainel === 'object' ? state.novoPainel : {};
      const ids = new Set(window.EXATAS_TOPICS.map(t => t.id)), oldest = addDays(getTodayStr(), -120);
      const whole = (v, min, max, d) => {const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;};
      const answers = {};
      for (const s of NP_ONBOARD) if (raw.answers && s.options.includes(raw.answers[s.key])) answers[s.key] = raw.answers[s.key];
      const log = (Array.isArray(raw.log) ? raw.log : []).filter(l => l && NP_DATE.test(l.date) && l.date >= oldest && NP_FEELINGS.includes(l.feeling) && (!l.topicId || ids.has(l.topicId)))
        .slice(-300).map(l => ({date: l.date, topicId: l.topicId || '', kind: NP_KIND[l.kind] ? l.kind : 'theory', feeling: l.feeling, xp: whole(l.xp, 0, 100, 0)}));
      const text = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
      return {version: 1, tab: ['hoje', 'semana', 'trilha'].includes(raw.tab) ? raw.tab : 'hoje', xpGoal: whole(raw.xpGoal, 100, 3000, 300),
        record: whole(raw.record, 0, 3650, 0), diag: NP_DATE.test(raw.diag || '') ? raw.diag : '', answers, log,
        feedbackFor: text(raw.feedbackFor, 80), feedbackDate: NP_DATE.test(raw.feedbackDate || '') ? raw.feedbackDate : '',
        say: text(raw.say, 400), sayDate: NP_DATE.test(raw.sayDate || '') ? raw.sayDate : ''};
    }
    function npSave(patch) {state.novoPainel = {...npState(), ...patch}; saveState();}

    // ---------- XP, dias ativos, sequência ----------
    function npDoneMap() {
      const map = {}, np = npState();
      for (const [d, keys] of Object.entries(tutorPlanState().done)) map[d] = keys.slice();
      if (np.diag) (map[np.diag] || (map[np.diag] = [])).push('diag:' + np.diag);
      return map;
    }
    const npKeyXp = key => (NP_KIND[String(key).split(':')[0]] || {}).xp || 0;
    function npStats() {
      const today = getTodayStr(), monday = getCurrentMondayStr(), done = npDoneMap(), np = npState();
      const dayXp = d => (done[d] || []).reduce((s, k) => s + npKeyXp(k), 0);
      const act = window.ExatasActivity.summarize({studyLog: state.studyLog, questions: state.questions, today}).activeDays;
      const active = new Set([...act, ...Object.keys(done).filter(d => done[d].length && d <= today)]);
      const week = NP_WEEK.map((name, i) => {const date = addDays(monday, i); return {name, date, xp: dayXp(date), on: active.has(date), today: date === today, future: date > today};});
      const idx = week.findIndex(d => d.today);
      const xpWeek = week.reduce((s, d) => s + d.xp, 0);
      const xpLast = NP_WEEK.slice(0, idx + 1).reduce((s, _, i) => s + dayXp(addDays(monday, i - 7)), 0);
      const lastWeekAny = NP_WEEK.some((_, i) => dayXp(addDays(monday, i - 7)) > 0);
      let streak = 0;
      for (let d = active.has(today) ? today : addDays(today, -1); active.has(d); d = addDays(d, -1)) streak++;
      let longest = 0, run = 0, prev = '';
      for (const d of [...active].sort()) {run = prev && addDays(prev, 1) === d ? run + 1 : 1; longest = Math.max(longest, run); prev = d;}
      return {today, monday, week, idx, xpWeek, xpLast, lastWeekAny, streak, record: Math.max(np.record, longest, streak), studied: week.filter(d => d.on).length};
    }

    // ---------- plano do dia (planejador real) ----------
    function npTopic(id) {return window.EXATAS_TOPICS.find(t => t.id === id);}
    function npFirstTopic(subject) {
      const list = window.EXATAS_TOPICS.filter(t => t.materia === (subject || 'Matemática'));
      return list.find(t => /^Base/.test(t.nivel || '')) || list[0] || window.EXATAS_TOPICS[0];
    }
    function npPlan(data) {
      const saved = tutorPlanState(), np = npState(), today = getTodayStr();
      if (!saved.prefs.configured) return null;
      const B = window.NPPlanBridge, P = window.ExatasTutorPlan;
      const plan = P.build({catalog: tutorCatalog(data), routeItems: [...B.feedbackToRouteItems(np.log.filter(l => l.date < today)), ...studyRouteModel(data).items],   // o reforço entra a partir do próximo dia
       
        prefs: saved.prefs, today, done: saved.done});
      const subject = saved.prefs.subjects.length === 1 ? saved.prefs.subjects[0] : '';
      const diagnosis = np.diag === today || (!np.diag && !Object.keys(saved.done).length);
      const blocks = new Map(plan.today.blocks.map(b => [b.key, b]));
      const hard = new Map(np.log.filter(l => l.feeling === 'Difícil' && l.topicId).map(l => [l.topicId, l.date]));
      const tasks = B.tasksForDay(plan.today, {diagnosis, subject, minutes: saved.prefs.minutes}).map(t => {
        if (t.kind === 'diag') return {...t, key: 'diag', topicId: npFirstTopic(subject).id, done: np.diag === today};
        const b = blocks.get(t.id) || {};
        const reason = t.kind === 'review' && hard.has(t.topicId) ? `Reforço: você marcou como difícil em ${formatDateBR(hard.get(t.topicId)).slice(0, 5)}.` : t.reason;
        return {...t, key: t.id, questionId: b.questionId || null, reason};
      });
      return {plan, tasks, prefs: saved.prefs};
    }
    function npOpenTask(t) {
      if (!t) return;
      if (t.kind === 'theory' || (t.kind === 'review' && t.planKind === 'recall')) window.__openTheory(t.topicId);
      else if (t.kind === 'lab') window.__openLab(t.topicId);
      else if (t.kind === 'review' && t.questionId) window.__openQuestion(t.questionId);
      else window.__openQuestions(t.topicId);
    }
    function npToggle(key, value) {
      const today = getTodayStr();
      if (key === 'diag') npSave({diag: value ? today : ''});
      else saveTutorPlan({done: window.ExatasTutorPlan.toggleDone(tutorPlanState().done, today, key, value)});
      const np = npState();
      if (value) npSave({feedbackFor: key, feedbackDate: today, record: npStats().record});
      else if (np.feedbackFor === key) npSave({feedbackFor: ''});
    }
    function npFeel(feeling, data) {
      const np = npState(), today = getTodayStr(), pack = npPlan(data);
      const t = pack?.tasks.find(x => x.key === np.feedbackFor);
      const topic = t?.topic || (t?.kind === 'diag' ? 'o diagnóstico' : 'este assunto');
      const say = feeling === 'Difícil' ? (t?.kind === 'diag' ? 'Anotei. Vou começar pela base e com exemplos resolvidos antes das questões.' : `Anotei. No próximo dia de estudo eu coloco um reforço de ${topic} antes de seguir.`)
        : feeling === 'Fácil' ? 'Ótimo, anotei. Isso aparece na revisão da semana.' : 'Certo, mantenho o ritmo. Seguimos para a próxima tarefa.';
      npSave({log: [...np.log, {date: today, topicId: t?.kind === 'diag' ? '' : t?.topicId || '', kind: t?.kind || 'theory', feeling, xp: t?.xp || 0}],
        feedbackFor: '', say, sayDate: today});
    }
    function npAnswer(value) {
      const np = npState(), step = NP_ONBOARD[Object.keys(np.answers).length];
      if (!step || !step.options.includes(value)) return;
      const answers = {...np.answers, [step.key]: value};
      npSave({answers});
      if (Object.keys(answers).length < NP_ONBOARD.length) return;
      const prefs = window.NPPlanBridge.profileToPrefs({goal: answers.goal, minutes: NP_MINUTES[answers.minutes], days: answers.days, subject: answers.subject});
      saveTutorPlan({prefs: window.ExatasTutorPlan.normalizePrefs(prefs, new Set(window.EXATAS_TOPICS.map(t => t.id)))});
      const subj = answers.subject === 'Todas, alternando' ? 'das quatro matérias' : `de ${answers.subject}`;
      npSave({say: `Combinado: ${answers.minutes} por dia, ${answers.days.toLowerCase()}, mirando ${answers.goal}. Hoje começamos pelo nivelamento ${subj}: questões curtas para eu descobrir de onde você parte. Depois eu monto os próximos dias com base no resultado.`, sayDate: getTodayStr()});
    }

    // ---------- ciclos da trilha (progresso do study_route_core) ----------
    let npCycleOf = null;
    function npCovered(data) {
      return new Set(window.ExatasStudyRoute.build({topics: data.computedTopics, questionRecords: state.questions.records,
        questionBank: window.ExatasQuestionCore.bank(state.questions), config: state.config, today: getTodayStr()}).covered || []);
    }
    function npMapCycles() {
      if (!npCycleOf) {
        const half = new Set(), basic = {};
        for (const t of window.EXATAS_TOPICS) if (/^Básico/.test(t.nivel || '')) (basic[t.materia] ||= []).push(t);
        for (const list of Object.values(basic)) {list.sort((a, b) => Number(a.num) - Number(b.num)); list.slice(0, Math.ceil(list.length / 2)).forEach(t => half.add(t.id));}
        npCycleOf = new Map(window.EXATAS_TOPICS.map(t => {
          const n = t.nivel || '';
          return [t.id, /^Base/.test(n) ? 'nivelamento' : /^Básico/.test(n) ? (half.has(t.id) ? 'basico1' : 'basico2') : /^Intermedi/.test(n) ? 'construcao' : 'ataque'];
        }));
      }
      return npCycleOf;
    }
    function npCycles(data) {
      npMapCycles();
      const covered = npCovered(data);
      const out = NP_CYCLES.map(c => {
        const ids = window.EXATAS_TOPICS.filter(t => npCycleOf.get(t.id) === c.id);
        const done = ids.filter(t => covered.has(t.id)).length;
        const bySubject = SUBJECTS.map(s => [s.id, ids.filter(t => t.materia === s.id).length]).filter(([, n]) => n);
        return {...c, total: ids.length, done, pct: ids.length ? Math.floor(100 * done / ids.length) : 0, bySubject};
      });
      const now = out.find(c => c.pct < 100) || out[out.length - 1];
      out.forEach(c => {c.now = c === now;});
      return out;
    }

    // ---------- módulos de cada matéria (página da disciplina) ----------
    function renderNpModules(materia, data) {
      const cycleOf = npMapCycles(), covered = npCovered(data), f = subjectFilters[materia] || {};
      const topics = window.EXATAS_TOPICS.filter(t => t.materia === materia), modules = [];
      for (const t of topics) {let m = modules.find(x => x.name === t.modulo); if (!m) modules.push(m = {name: t.modulo, topics: []}); m.topics.push(t);}
      const cycles = new Set(topics.map(t => cycleOf.get(t.id)));
      const cards = modules.map((m, i) => {
        const c = NP_CYCLES.find(x => x.id === cycleOf.get(m.topics[0].id)), done = m.topics.filter(t => covered.has(t.id)).length;
        const pct = Math.floor(100 * done / m.topics.length), on = f.modulo === m.name;
        return `<button type="button" class="np-module" data-np-module="${escapeHtml(m.name)}" data-np-subject="${escapeHtml(materia)}" aria-pressed="${on}">
          <span class="np-module-art">${window.NP_ART.module(materia, i)}</span><span class="np-module-cycle">${c ? c.name : ''}</span>
          <h3>${escapeHtml(m.name)}</h3><small>${m.topics.length} assuntos${pct ? `, ${pct}% dominado` : ''}</small>${npBar(pct, m.name)}</button>`;
      }).join('');
      return `<section class="np-page np-subject-modules" style="--np-tone:${NP_TONE[materia]}" aria-labelledby="npModulesTitle">
        <div class="np-hero"><div><h2 id="npModulesTitle">Módulos de ${escapeHtml(materia)}</h2><p>Na ordem do catálogo. A etiqueta mostra em que ciclo da trilha cada módulo entra. Toque num módulo para ver só os assuntos dele na trilha abaixo.</p></div>
          <div class="np-stats"><div class="np-stat"><b>${topics.length}</b><small>assuntos</small></div><div class="np-stat"><b>${modules.length}</b><small>módulos</small></div><div class="np-stat"><b>${cycles.size}</b><small>ciclos</small></div></div></div>
        <div class="np-modules">${cards}</div></section>`;
    }

    // ---------- partes da tela ----------
    function npRing(value, goal) {
      const r = 52, len = 2 * Math.PI * r, pct = goal ? Math.min(1, value / goal) : 0;
      return `<div class="np-ring"><svg viewBox="0 0 128 128" aria-hidden="true"><circle class="track" cx="64" cy="64" r="${r}" fill="none" stroke-width="12"/><circle class="bar" cx="64" cy="64" r="${r}" fill="none" stroke-width="12" stroke-dasharray="${len.toFixed(1)}" stroke-dashoffset="${(len * (1 - pct)).toFixed(1)}"/></svg><div class="np-ring-label"><b>${value}</b><small>XP</small></div></div>`;
    }
    function npDays(st) {
      return `<div class="np-days" aria-label="Sua semana">${st.week.map(d => `<div class="np-day ${d.on ? 'on' : ''} ${d.today ? 'today' : ''} ${d.future ? 'future' : ''}"><span class="np-day-name">${d.name}<small>${d.today ? 'hoje' : d.date.slice(8)}</small></span><span class="np-day-xp">${d.xp ? `+${d.xp} XP` : d.future ? '&nbsp;' : d.on ? '✓' : '—'}</span></div>`).join('')}</div>`;
    }
    function npMetrics(st, np, pack) {
      const ART = window.NP_ART, missing = np.xpGoal - st.xpWeek, pctGoal = Math.round(100 * st.xpWeek / np.xpGoal);
      const delta = st.xpWeek - st.xpLast, first = !st.lastWeekAny, studiedToday = st.week[st.idx]?.on;
      const pending = pack && pack.tasks.some(t => !t.done);
      return `<div class="np-metrics">
        <section class="np-card np-metric"><h2 class="np-card-title">XP da semana</h2>${npRing(st.xpWeek, np.xpGoal)}
          <h3>${st.xpWeek === 0 ? 'Hora de começar!' : missing > 0 ? `Faltam ${missing} XP` : 'Meta batida!'}</h3><p>Meta da semana: ${np.xpGoal} XP (${Math.min(100, pctGoal)}%)</p>
          ${pending ? '<button type="button" class="np-btn small" data-np-action="focus">Fazer a próxima tarefa</button>' : ''}</section>
        <section class="np-card np-metric"><h2 class="np-card-title">Sequência</h2>${ART.flame(st.streak > 0)}
          <div class="np-metric-big disp">${st.streak}</div><h3>${st.streak === 1 ? 'dia seguido' : 'dias seguidos'}</h3>
          <p>${studiedToday ? 'Hoje já conta.' : st.streak ? 'Estude hoje para não perder a sequência.' : 'Conclua uma tarefa hoje para acender.'}</p>
          <div class="np-dots" aria-hidden="true">${st.week.map(d => `<span class="${d.on ? 'on' : ''}">${d.name[0]}</span>`).join('')}</div></section>
        <section class="np-card np-metric"><h2 class="np-card-title">Você contra você</h2>${ART.target()}
          <div class="np-metric-big disp ${first ? 'mute' : delta >= 0 ? 'ok' : 'warn'}">${first ? '—' : st.xpLast ? (delta >= 0 ? '+' : '') + Math.round(100 * delta / st.xpLast) + '%' : '+' + st.xpWeek}</div>
          <p>${first ? 'Na primeira semana não há com o que comparar. A comparação começa na próxima.' : st.xpLast ? `de XP em relação à semana passada (${st.xpLast} XP até este dia).` : 'XP a mais que a semana passada até este dia.'}</p></section>
        <section class="np-card np-metric"><h2 class="np-card-title">Recorde</h2>${ART.trophy()}
          <div class="np-metric-big disp np-gold">${st.record}</div><h3>${st.record === 1 ? 'dia seguido' : 'dias seguidos'}, seu recorde</h3>
          <p>${!st.record ? 'Seu primeiro dia de estudo abre a contagem.' : st.streak >= st.record ? 'Você está no seu recorde.' : `Faltam ${st.record - st.streak + 1} dias para bater.`}</p></section>
      </div>`;
    }
    function npSay(np, pack) {
      const today = getTodayStr();
      if (np.feedbackFor && np.feedbackDate === today) {
        const t = pack?.tasks.find(x => x.key === np.feedbackFor);
        if (t) return `<div class="np-say">${npAvatar}<p>Boa! +${t.xp} XP. Como foi “${escapeHtml(NP_KIND[t.planKind]?.label.toLowerCase() || 'a tarefa')}”?</p></div>
          <div class="np-choices">${NP_FEELINGS.map(f => `<button type="button" class="np-choice" data-np-feel="${f}">${f}</button>`).join('')}</div>`;
      }
      const next = pack?.tasks.find(t => !t.done);
      const text = np.say && np.sayDate === today ? np.say : next ? `${next.reason || 'Próximo passo do seu plano.'}` :
        pack?.tasks.length ? 'Plano de hoje concluído. O que vier agora é bônus.' : 'Hoje é dia de descanso no seu plano. Se quiser, pergunte qualquer coisa ao tutor.';
      return `<div class="np-say">${npAvatar}<p>${escapeHtml(text)}</p></div>`;
    }
    function npPlanCard(np, pack) {
      const date = new Date().toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'});
      if (!pack) {
        const n = Object.keys(np.answers).length, parts = [];
        NP_ONBOARD.forEach((s, i) => {
          if (i > n) return;
          parts.push(`<div class="np-say">${npAvatar}<p>${escapeHtml(s.ask)}</p></div>`);
          parts.push(i < n ? `<div><span class="np-answer">${escapeHtml(np.answers[s.key])}</span></div>` :
            `<div class="np-choices" role="group" aria-label="${escapeHtml(s.ask)}">${s.options.map(o => `<button type="button" class="np-choice" data-np-onboard="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join('')}</div>`);
        });
        return `<article class="np-card np-plan" aria-labelledby="npPlanTitle"><h2 id="npPlanTitle">Vamos montar sua rotina</h2><p class="np-plan-date">${escapeHtml(date)}, primeiro dia</p>${parts.join('')}
          <p class="np-plan-note">Prefere escolher assunto por assunto? <button type="button" class="np-link" data-np-action="tutor-form">Montar o plano na aba Tutor IA</button></p></article>`;
      }
      const tasks = pack.tasks, done = tasks.filter(t => t.done), total = tasks.reduce((a, t) => a + t.minutes, 0), next = tasks.find(t => !t.done);
      const steps = tasks.map(t => `<li class="np-step ${t.done ? 'is-done' : ''}" style="--np-tone:${NP_TONE[t.subject] || 'var(--np-primary)'}">
          <span><button type="button" class="np-step-title" data-np-open="${escapeHtml(t.key)}">${escapeHtml(t.title)}</button><span class="np-step-meta">${escapeHtml(NP_KIND[t.planKind]?.label || '')}${t.subject && t.subject !== 'Todas' ? ', ' + escapeHtml(t.subject) : ''}, ${t.minutes} min</span></span>
          <span class="np-step-xp">+${t.xp} XP</span>
          <button type="button" class="np-tick" data-np-tick="${escapeHtml(t.key)}" aria-pressed="${t.done}" aria-label="${t.done ? 'Desmarcar' : 'Marcar como feita'}: ${escapeHtml(t.title)}">${npTick}</button></li>`).join('');
      return `<article class="np-card np-plan" aria-labelledby="npPlanTitle">
        <h2 id="npPlanTitle" tabindex="-1">Plano de hoje</h2><p class="np-plan-date">${escapeHtml(date)}</p>
        ${npSay(np, pack)}
        ${tasks.length ? `<ol class="np-steps">${steps}</ol>` : ''}
        <div class="np-plan-actions">
          ${next ? `<button type="button" class="np-btn" data-np-action="focus">Começar “${escapeHtml((NP_KIND[next.planKind]?.label || 'tarefa').toLowerCase())}” no modo foco</button>`
            : '<button type="button" class="np-btn tutor" data-np-action="dock">Conversar com o tutor</button>'}
          <button type="button" class="np-btn quiet" data-np-action="tutor-form">Ajustar o plano</button>
          ${tasks.length ? `<span class="np-plan-total">${done.length} de ${tasks.length} feitas, ${npFmtMin(total)} no total</span>` : ''}
        </div></article>`;
    }
    function npCyclesCard(cycles) {
      return `<section class="np-card"><h2 class="np-card-title">Seu estudo em 5 ciclos<button type="button" class="np-link" data-np-tab="trilha">Ver trilha</button></h2>
        <ol class="np-cycles">${cycles.map(c => `<li class="np-cyc ${c.pct >= 100 ? 'is-done' : ''} ${c.now ? 'is-now' : ''}">${window.NP_ART.cycle(c.id)}
          <div><div class="np-cyc-top"><b>${c.name}</b><small>${c.total} assuntos</small><span class="np-cyc-pct">${c.pct}%</span></div>
          ${npBar(c.pct, c.name)}${c.now ? '<span class="np-here">Você está aqui</span>' : ''}</div></li>`).join('')}</ol></section>`;
    }
    function npUnique(entries) {
      const map = new Map();
      for (const e of entries) if (e.topicId) {const cur = map.get(e.topicId) || {topicId: e.topicId, count: 0}; cur.count++; map.set(e.topicId, cur);}
      return [...map.values()].map(t => ({...t, title: npTopic(t.topicId)?.topico || t.topicId, subject: npTopic(t.topicId)?.materia || ''}));
    }
    function npWeek(st, np, pack) {
      if (!pack) return `<div class="np-empty"><h2>A revisão da semana aparece depois do primeiro dia</h2><p>Responda às perguntas do tutor na aba Hoje. A cada semana ele resume o que você fez e ajusta a meta.</p><button type="button" class="np-btn small" data-np-tab="hoje">Ir para Hoje</button></div>`;
      const days = pack.prefs.days, planned = days.length || 5;
      const order = d => (d + 6) % 7;   // segunda = 0 … domingo = 6
      const lastPlanned = Math.max(...days.map(order));
      const weekOver = st.idx >= lastPlanned;
      const log = np.log.filter(l => l.date >= st.monday);
      const kinds = ['diag', 'review', 'theory', 'lab', 'questions'];
      const byKind = kinds.map(k => [k, log.filter(l => l.kind === k).length]), maxKind = Math.max(1, ...byKind.map(([, n]) => n));
      const hard = npUnique(log.filter(l => l.feeling === 'Difícil')), easy = npUnique(log.filter(l => l.feeling === 'Fácil')).filter(t => !hard.some(h => h.topicId === t.topicId));
      const projected = st.studied ? Math.round(st.xpWeek / st.studied * planned / 10) * 10 : 0;
      const basis = weekOver ? st.xpWeek : projected, hit = basis >= np.xpGoal, low = basis < .6 * np.xpGoal;
      const nextGoal = hit ? Math.round(np.xpGoal * 1.1 / 50) * 50 : low ? Math.max(200, Math.round(np.xpGoal * .9 / 50) * 50) : np.xpGoal;
      const hardTxt = hard.length ? `Ficou difícil em ${hard.length === 1 ? '1 assunto' : hard.length + ' assuntos'}: eles voltam como reforço no plano. ` : 'Nada ficou marcado como difícil. ';
      const msg = weekOver ? `Semana fechada: você estudou ${st.studied} de ${planned} dias planejados e fez ${st.xpWeek} XP de ${np.xpGoal}. ${hardTxt}` + (hit ? 'Meta batida: proponho subir um pouco.' : low ? 'A meta ficou longe: proponho ajustar para caber na sua rotina.' : 'Você ficou perto da meta: mantenho para a próxima semana.')
        : `Semana em andamento: ${st.studied} ${st.studied === 1 ? 'dia estudado' : 'dias estudados'} até agora e ${st.xpWeek} XP. No ritmo atual você termina com cerca de ${projected} XP, para uma meta de ${np.xpGoal}. ${hardTxt}`;
      const list = (items, action) => items.length ? `<ul class="np-list">${items.map(t => `<li><span><b>${escapeHtml(t.title)}</b><small>${escapeHtml(t.subject)}, ${t.count === 1 ? '1 vez' : t.count + ' vezes'}</small></span>${action ? `<button type="button" class="np-btn small quiet" data-np-theory="${t.topicId}">Rever a aula</button>` : ''}</li>`).join('')}</ul>` : '<p class="np-faint">Nada por aqui nesta semana.</p>';
      return `<div class="np-review">
        <section class="np-card full"><div class="np-say np-say-flat">${npAvatar}<p>${escapeHtml(msg)}</p></div></section>
        <section class="np-card"><h2 class="np-card-title">Dias de estudo</h2><div class="np-metric-big disp">${st.studied}<span class="np-of"> / ${planned}</span></div><p class="np-sub">dias planejados nesta semana</p></section>
        <section class="np-card"><h2 class="np-card-title">XP da semana</h2><div class="np-metric-big disp">${st.xpWeek}</div>${npBar(Math.min(100, Math.round(100 * st.xpWeek / np.xpGoal)), 'Meta da semana')}<p class="np-sub">meta: ${np.xpGoal} XP</p></section>
        <section class="np-card"><h2 class="np-card-title">${weekOver ? 'Meta da próxima semana' : 'Previsão da semana'}</h2><div class="np-goal"><span class="np-metric-big disp">${weekOver ? nextGoal : projected}</span><span class="np-sub">XP</span></div>
          <div class="np-plan-actions np-gap">${!weekOver ? `<span class="np-faint">No ritmo atual. A nova meta é proposta no fim da semana (${NP_WEEK[lastPlanned].toLowerCase()}).</span>`
            : nextGoal !== np.xpGoal ? `<button type="button" class="np-btn small" data-np-goal="${nextGoal}">Aceitar ${nextGoal} XP</button><button type="button" class="np-btn small quiet" data-np-goal="${np.xpGoal}">Manter ${np.xpGoal}</button>` : '<span class="np-faint">Meta mantida.</span>'}</div></section>
        <section class="np-card wide"><h2 class="np-card-title">Para rever</h2>${list(hard, true)}</section>
        <section class="np-card"><h2 class="np-card-title">O que ficou fácil</h2>${list(easy, false)}</section>
        <section class="np-card wide"><h2 class="np-card-title">O que você fez</h2><ul class="np-kinds">${byKind.map(([k, n]) => `<li><span>${NP_KIND[k].label}</span>${npBar(Math.round(100 * n / maxKind), NP_KIND[k].label)}<span>${n}</span></li>`).join('')}</ul></section>
      </div>`;
    }
    function npTrail(cycles, pack) {
      const note = c => !pack ? 'Comece pela conversa no painel. Depois do diagnóstico eu sei de onde cada matéria parte.'
        : `Para avançar: dominar os ${c.total} assuntos deste ciclo, marcando como dominado ou acertando pelo menos 3 questões de cada um na meta. Você está em ${c.pct}%.`;
      return `<ol class="np-path">${cycles.map(c => `<li class="np-card ${c.now ? 'is-now' : ''}">${window.NP_ART.cycle(c.id)}
        <div><h3>${c.name}</h3><p>${escapeHtml(c.what)}</p><div class="np-chips">${c.bySubject.map(([s, n]) => `<span class="np-chip" style="--np-tone:${NP_TONE[s]}"><i></i>${s}: ${n}</span>`).join('')}</div>
          ${c.now ? `<div class="np-say np-say-tight">${npAvatar}<p>${escapeHtml(note(c))}</p></div>` : ''}</div>
        <div>${npBar(c.pct, c.name)}<div class="np-path-pct ${c.pct >= 100 ? 'is-done' : ''}">${c.pct >= 100 ? 'Concluído' : c.pct + '% concluído'}, ${c.done} de ${c.total} assuntos</div></div></li>`).join('')}</ol>`;
    }

    function renderNovoPainel(data) {
      const np = npState(), pack = npPlan(data), st = npStats(), cycles = npCycles(data);
      const h = new Date().getHours(), hello = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
      const sub = !pack ? 'Primeiro dia. Responda às perguntas do tutor e ele monta o seu plano.'
        : np.tab === 'trilha' ? 'Cada ciclo libera o próximo. O avanço olha o seu acerto nas questões, não só o tempo de estudo.'
        : st.xpWeek >= np.xpGoal ? 'Meta da semana batida. O que vier agora é bônus.' : `Faltam ${np.xpGoal - st.xpWeek} XP para a meta da semana.`;
      const tabs = `<div class="np-seg" role="group" aria-label="Período">${[['hoje', 'Hoje'], ['semana', 'Semana'], ['trilha', 'Trilha']].map(([id, l]) => `<button type="button" data-np-tab="${id}" aria-pressed="${np.tab === id}">${l}</button>`).join('')}</div>`;
      const body = np.tab === 'semana' ? npWeek(st, np, pack) : np.tab === 'trilha' ? npTrail(cycles, pack)
        : !pack ? `<div class="np-row np-first">${npPlanCard(np, pack)}${npCyclesCard(cycles)}</div>${npDays(st)}${npMetrics(st, np, pack)}`
        : `${npDays(st)}${npMetrics(st, np, pack)}<div class="np-row">${npPlanCard(np, pack)}${npCyclesCard(cycles)}</div>`;
      return `<div class="np-page"><header class="np-head"><div><h1>${hello}.</h1><p>${escapeHtml(sub)}</p></div><div class="np-head-side">${tabs}</div></header>${body}
        <details class="np-more"><summary>Visão geral, histórico e ritmo de estudo ${lxIcon('chevron')}</summary>${renderPainel(data)}</details></div>`;
    }

    // ---------- tutor ao lado (cliente real: ExatasTutorUI / ExatasTutorClient) ----------
    let npDockTopic = '';
    function npChrome() {
      if (document.getElementById('npDock')) return;
      document.body.insertAdjacentHTML('beforeend', `<button type="button" class="np-fab" id="npFab" data-np-action="dock" aria-label="Abrir o tutor" aria-controls="npDock" aria-expanded="false">${npAvatar}<span>Tutor</span></button>
        <aside class="np-dock" id="npDock" aria-label="Tutor IA" hidden><header>${npAvatar}<div><strong>Tutor IA</strong><small>acompanha sua rotina</small></div>
          <button type="button" class="np-icon-btn" data-np-action="dock-close" aria-label="Fechar o tutor">×</button></header>
          <label class="np-dock-topic" for="npDockTopic">Assunto da conversa<select id="npDockTopic"></select></label><div id="npDockBody"></div></aside>
        <div class="np-focus" id="npFocus" hidden role="dialog" aria-modal="true" aria-labelledby="npFocusTitle"></div>`);
      document.getElementById('npDockTopic').addEventListener('change', e => {npDockTopic = e.target.value; npMountDock();});
    }
    function npDockOptions() {
      const data = computeAll(), pack = npPlan(data), ids = [];
      const add = id => {if (id && npTopic(id) && !ids.includes(id)) ids.push(id);};
      pack?.tasks.filter(t => !t.done).forEach(t => add(t.topicId));
      add(tutorPlanState().chatTopic);
      pack?.tasks.forEach(t => add(t.topicId));
      pack?.plan.days.forEach(d => d.blocks.forEach(b => add(b.topicId)));
      studyRouteModel(data).items.forEach(i => add(i.topicId));
      add(npFirstTopic('Matemática').id);
      return ids.slice(0, 30);
    }
    function npMountDock() {
      const body = document.getElementById('npDockBody');
      if (!body) return;
      window.ExatasTutorUI.detach();
      body.innerHTML = window.ExatasTutorUI.markup(npDockTopic);
      window.ExatasTutorUI.mount(body.querySelector('#tutorRoot') || body.firstElementChild, npDockTopic);
    }
    function npOpenDock(topicId) {
      npChrome();
      const ids = npDockOptions();
      npDockTopic = topicId && npTopic(topicId) ? topicId : ids.includes(npDockTopic) ? npDockTopic : ids[0];
      if (!ids.includes(npDockTopic)) ids.unshift(npDockTopic);
      document.getElementById('npDockTopic').innerHTML = ids.map(id => `<option value="${id}" ${id === npDockTopic ? 'selected' : ''}>${escapeHtml(npTopic(id).topico)} · ${escapeHtml(npTopic(id).materia)}</option>`).join('');
      document.getElementById('npDock').hidden = false;
      document.body.classList.add('np-dock-open');
      document.getElementById('npFab').setAttribute('aria-expanded', 'true');
      npMountDock();
      setTimeout(() => document.getElementById('tuQuestion')?.focus({preventScroll: true}), 60);
    }
    function npCloseDock() {
      const dock = document.getElementById('npDock');
      if (!dock || dock.hidden) return;
      window.ExatasTutorUI.detach();
      document.getElementById('npDockBody').innerHTML = '';
      dock.hidden = true;
      document.body.classList.remove('np-dock-open');
      document.getElementById('npFab')?.setAttribute('aria-expanded', 'false');
    }

    // ---------- modo foco ----------
    const npFocus = {timer: null, left: 0, elapsed: 0, running: false, task: null, mini: false, startedAt: ''};
    function npFocusHtml() {
      const t = npFocus.task, clock = `${String(Math.floor(npFocus.left / 60)).padStart(2, '0')}:${String(npFocus.left % 60).padStart(2, '0')}`;
      const pause = `<button type="button" class="np-btn quiet" data-np-action="focus-pause">${npFocus.running ? 'Pausar' : 'Continuar'}</button>`;
      const finish = t ? '<button type="button" class="np-btn" data-np-action="focus-done">Concluir tarefa</button>' : '';
      if (npFocus.mini) return `<div class="np-focus-mini"><span class="np-focus-mini-clock disp" id="npClock">${clock}</span><span class="np-focus-mini-title" id="npFocusTitle">${escapeHtml(t ? t.title : 'Estudo livre')}</span>
        ${pause}${finish}<button type="button" class="np-btn quiet" data-np-action="focus-expand" aria-label="Expandir o modo foco">Expandir</button><button type="button" class="np-btn quiet" data-np-action="focus-exit">Sair</button></div>`;
      return `<div class="np-focus-inner"><p class="np-focus-task">${t ? escapeHtml(NP_KIND[t.planKind]?.label || '') + ', ' + t.minutes + ' min' : 'Sessão livre, 25 min'}</p>
        <h2 id="npFocusTitle">${escapeHtml(t ? t.title : 'Estudo livre')}</h2><div class="np-clock" id="npClock">${clock}</div>
        <div class="np-focus-actions">${t ? '<button type="button" class="np-btn" data-np-action="focus-open">Abrir a atividade</button>' : ''}${pause}${finish}<button type="button" class="np-btn quiet" data-np-action="focus-exit">Sair do foco</button></div>
        <p class="np-focus-note">Abra a atividade para estudar com o relógio no canto. O tempo vai para o seu registro de estudo ao concluir. Esc sai.</p></div>`;
    }
    function npPaintFocus() {
      const box = document.getElementById('npFocus');
      if (!box) return;
      box.className = 'np-focus' + (npFocus.mini ? ' is-mini' : '');
      box.setAttribute('aria-modal', String(!npFocus.mini));
      box.setAttribute('role', npFocus.mini ? 'region' : 'dialog');
      box.innerHTML = npFocusHtml();
    }
    function npOpenFocus() {
      npChrome();
      const pack = npPlan(computeAll());
      npFocus.task = pack?.tasks.find(t => !t.done) || null;
      npFocus.left = (npFocus.task ? npFocus.task.minutes : 25) * 60;
      npFocus.elapsed = 0; npFocus.running = true; npFocus.mini = false; npFocus.startedAt = new Date().toISOString();
      document.getElementById('npFocus').hidden = false;
      npPaintFocus();
      clearInterval(npFocus.timer);
      npFocus.timer = setInterval(() => {
        if (!npFocus.running) return;
        npFocus.elapsed++; npFocus.left = Math.max(0, npFocus.left - 1);
        const el = document.getElementById('npClock');
        if (el) el.textContent = `${String(Math.floor(npFocus.left / 60)).padStart(2, '0')}:${String(npFocus.left % 60).padStart(2, '0')}`;
        if (!npFocus.left) {npFocus.running = false; npPaintFocus(); showToast('Tempo da tarefa concluído. Marque como feita quando terminar.');}
      }, 1000);
      document.querySelector('#npFocus [data-np-action]')?.focus();
    }
    function npCloseFocus() {clearInterval(npFocus.timer); npFocus.timer = null; const box = document.getElementById('npFocus'); if (box) box.hidden = true;}
    function npFinishFocus() {
      const t = npFocus.task;
      npCloseFocus();
      if (!t) return;
      if (npFocus.elapsed >= 60 && t.topicId) logStudySession({topicId: t.topicId, type: ['questions', 'diag'].includes(t.kind) || (t.kind === 'review' && t.questionId) ? 'Questões' : 'Teoria',
        durationSeconds: npFocus.elapsed, startedAt: npFocus.startedAt, endedAt: new Date().toISOString(), source: 'foco'});
      npToggle(t.key, true);
      activeTab = 'Painel'; npSave({tab: 'hoje'}); renderApp();
      document.getElementById('npPlanTitle')?.focus({preventScroll: true});
      document.querySelector('.np-plan')?.scrollIntoView({block: 'center'});
    }

    // ---------- eventos ----------
    function npAct(e) {
      const b = e.target.closest('[data-np-action],[data-np-tab],[data-np-tick],[data-np-open],[data-np-feel],[data-np-onboard],[data-np-goal],[data-np-theory],[data-np-module]');
      if (!b) return;
      const d = b.dataset, data = () => computeAll();
      const redraw = focus => {renderApp(); if (focus) document.querySelector(focus)?.focus({preventScroll: true});};
      if (d.npTab) {npSave({tab: d.npTab}); redraw(`[data-np-tab="${d.npTab}"]`);}
      else if (d.npOnboard) {npAnswer(d.npOnboard); redraw('#npPlanTitle');}
      else if (d.npTick) {npToggle(d.npTick, b.getAttribute('aria-pressed') !== 'true'); redraw(`[data-np-tick="${d.npTick}"]`);}
      else if (d.npFeel) {npFeel(d.npFeel, data()); redraw('#npPlanTitle');}
      else if (d.npOpen) npOpenTask(npPlan(data())?.tasks.find(t => t.key === d.npOpen));
      else if (d.npGoal) {npSave({xpGoal: Number(d.npGoal), say: `Meta da próxima semana: ${Number(d.npGoal)} XP.`, sayDate: getTodayStr()}); redraw();}
      else if (d.npTheory) window.__openTheory(d.npTheory);
      else if (d.npModule) {
        const f = subjectFilters[d.npSubject];
        if (!f) return;
        f.modulo = f.modulo === d.npModule ? '' : d.npModule;
        renderApp();
        document.querySelector('.lx-trail-title')?.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
      else if (d.npAction === 'dock') {const dock = document.getElementById('npDock'); if (dock && !dock.hidden) npCloseDock(); else npOpenDock();}
      else if (d.npAction === 'dock-close') {npCloseDock(); document.getElementById('npFab')?.focus();}
      else if (d.npAction === 'tutor-form') {tutorDraft = {...tutorPlanState().prefs}; lxGo('Tutor');}
      else if (d.npAction === 'focus') npOpenFocus();
      else if (d.npAction === 'focus-pause') {npFocus.running = !npFocus.running; npPaintFocus(); document.querySelector('#npFocus [data-np-action="focus-pause"]')?.focus();}
      else if (d.npAction === 'focus-open') {npFocus.mini = true; npPaintFocus(); npOpenTask(npFocus.task);}
      else if (d.npAction === 'focus-expand') {npFocus.mini = false; npPaintFocus(); document.querySelector('#npFocus [data-np-action]')?.focus();}
      else if (d.npAction === 'focus-exit') npCloseFocus();
      else if (d.npAction === 'focus-done') npFinishFocus();
    }
    document.addEventListener('click', npAct);
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      const focus = document.getElementById('npFocus'), dock = document.getElementById('npDock');
      if (focus && !focus.hidden && !npFocus.mini) npCloseFocus();
      else if (dock && !dock.hidden && dock.contains(document.activeElement)) {npCloseDock(); document.getElementById('npFab')?.focus();}
    });
    // Depois de cada renderApp: o tutor ao lado some onde a tela já tem o próprio tutor.
    function bindNovoPainel() {
      npChrome();
      const own = activeTab === 'Tutor' || activeTab === 'Labs';
      if (own) npCloseDock();
      document.getElementById('npFab').hidden = own;
      const foot = document.querySelector('#mainTabs .lx-side-footer');
      if (foot && !foot.querySelector('.np-focus-btn')) foot.insertAdjacentHTML('afterbegin', '<button type="button" class="np-focus-btn" data-np-action="focus"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="3"/></svg><span>Modo foco</span></button>');
    }
