/* Novo painel — protótipo, versão 2. O tutor acompanha a rotina desde o
   primeiro dia. Estado só no localStorage deste protótipo (chave própria).
   A conversa livre monta o pedido no formato real do labs-tutor e mostra a
   resposta no formato real, mas quem responde aqui é um simulador local. */
(() => {
  'use strict';
  const KEY = 'exatas-novo-painel-prototipo-v2';
  const THEME_KEY = 'exatas-novo-painel-tema';
  const TOPICS = window.NP_TOPICS || [];
  const ART = window.NP_ART;
  const SUBJECTS = [
    {id: 'Matemática', tone: 'var(--math)'}, {id: 'Física', tone: 'var(--phys)'},
    {id: 'Química', tone: 'var(--chem)'}, {id: 'Biologia', tone: 'var(--bio)'}
  ];
  const toneOf = s => (SUBJECTS.find(x => x.id === s) || SUBJECTS[0]).tone;
  const CYCLES = [
    {id: 'nivelamento', name: 'Nivelamento', what: 'Diagnóstico com o tutor e revisão da base do fundamental.'},
    {id: 'basico1', name: 'Básico I', what: 'Primeira metade do conteúdo do ensino médio de cada matéria.'},
    {id: 'basico2', name: 'Básico II', what: 'Segunda metade do conteúdo do ensino médio.'},
    {id: 'construcao', name: 'Construção', what: 'Prática e revisão espaçada até dominar. Em Matemática, entram os tópicos intermediários.'},
    {id: 'ataque', name: 'Ataque', what: 'Tópicos avançados (ITA/IME) e treino no formato de prova.'}
  ];
  const KINDS = {
    diag: {label: 'Nivelamento', verb: 'Fazer o diagnóstico', minutes: 15, xp: 50},
    review: {label: 'Revisão', verb: 'Revisar', minutes: 15, xp: 20},
    theory: {label: 'Aula', verb: 'Estudar a aula', minutes: 20, xp: 30},
    lab: {label: 'Laboratório', verb: 'Experimentar no lab', minutes: 15, xp: 25},
    questions: {label: 'Questões', verb: 'Resolver questões', minutes: 15, xp: 40}
  };
  const MODES = [['explicar', 'Explicar'], ['pista', 'Dar uma pista'], ['passo_a_passo', 'Passo a passo']];
  const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const ONBOARD = [
    {key: 'goal', ask: 'Oi! Eu sou o seu tutor. Vou acompanhar seu estudo desde hoje e ajustar o plano conforme você avança. Para qual prova você está estudando?',
      options: ['ENEM', 'ENEM e vestibulares', 'ITA/IME']},
    {key: 'minutes', ask: 'Quanto tempo você consegue estudar por dia, de verdade?', options: ['30 min', '45 min', '1 h', '1 h 30', '2 h']},
    {key: 'days', ask: 'Em quais dias?', options: ['Segunda a sexta', 'Todos os dias', 'Só fins de semana']},
    {key: 'subject', ask: 'Por qual matéria você quer começar?', options: ['Matemática', 'Física', 'Química', 'Biologia', 'Todas, alternando']}
  ];
  const MINUTES = {'30 min': 30, '45 min': 45, '1 h': 60, '1 h 30': 90, '2 h': 120};
  const PLANNED_DAYS = {'Segunda a sexta': 5, 'Todos os dias': 7, 'Só fins de semana': 2};

  const $ = sel => document.querySelector(sel);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const fmtMin = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) : ''}`;
  const todayIdx = new Date().getDay();
  // Datas locais AAAA-MM-DD (não usar toISOString, que vira UTC e erra o dia à noite).
  const isoDate = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const weekStart = isoDate(-todayIdx);   // domingo desta semana
  const thisWeek = entries => entries.filter(l => !l.date || l.date >= weekStart);
  const topicById = id => TOPICS.find(t => t.id === id);

  // ---------- estado ----------
  function fresh(scenario) {
    if (scenario === 'semana3') return demoState();
    return {scenario: 'novo', tab: 'hoje', profile: null, answers: {}, tasks: [], xpWeek: 0, xpLastWeek: 0, xpGoal: 300,
      streak: 0, record: 0, weekDays: [0, 0, 0, 0, 0, 0, 0], dayXp: [0, 0, 0, 0, 0, 0, 0], cycles: {}, now: 'nivelamento', log: [],
      chat: [{who: 'tutor', text: ONBOARD[0].ask, onboard: 0}], feedbackFor: null, mode: 'explicar', lastRequest: null, simFail: false};
  }
  const firstTopic = (subject, cycle) => TOPICS.find(t => t.s === subject && t.c === cycle) || TOPICS.find(t => t.s === subject);
  function task(kind, topic, done) {
    const k = KINDS[kind];
    return {id: kind + ':' + (topic && topic.id ? topic.id : 'diag') + ':' + Math.random().toString(36).slice(2, 7), kind,
      topicId: topic && /^t_[1-9]\d{0,2}$/.test(topic.id || '') ? topic.id : '',
      title: kind === 'diag' ? `Diagnóstico de ${topic ? topic.s : 'todas as matérias'}` : `${k.verb}: ${topic ? topic.t : ''}`,
      topic: topic ? topic.t || '' : '', subject: topic ? topic.s : '', minutes: k.minutes, xp: k.xp, done: !!done};
  }
  function demoState() {
    const subject = 'Matemática';
    const basic = TOPICS.filter(t => t.s === subject && t.c === 'basico1');
    const past = basic[3], cur = basic[4] || basic[0], older = basic[2], phys = firstTopic('Física', 'basico1');
    // Coerente com o dia real: dias anteriores da semana com 90 XP, hoje com as 2 tarefas feitas (50 XP).
    const weekDays = [0, 1, 2, 3, 4, 5, 6].map(i => (i >= 1 && i < todayIdx) || i === todayIdx ? 1 : 0);
    const dayXp = weekDays.map((on, i) => !on ? 0 : i === todayIdx ? 50 : 90);
    const xpWeek = dayXp.reduce((a, b) => a + b, 0);
    // Cada registro leva a data; os registros são espalhados pelos dias já estudados nesta semana, em ordem.
    const studiedIdx = weekDays.map((on, i) => on ? i : -1).filter(i => i >= 0);
    const log = [
      {topicId: older.id, topic: older.t, subject, kind: 'questions', feeling: 'Fácil', xp: 40},
      {topicId: past.id, topic: past.t, subject, kind: 'theory', feeling: 'No ponto', xp: 30},
      {topicId: past.id, topic: past.t, subject, kind: 'questions', feeling: 'Difícil', xp: 40},
      {topicId: phys.id, topic: phys.t, subject: 'Física', kind: 'lab', feeling: 'Fácil', xp: 25},
      {topicId: cur.id, topic: cur.t, subject, kind: 'theory', feeling: 'No ponto', xp: 30},
      {topicId: older.id, topic: older.t, subject, kind: 'review', feeling: 'Fácil', xp: 20}
    ].map((l, k, all) => ({date: isoDate(studiedIdx[Math.floor(k * studiedIdx.length / all.length)] - todayIdx), ...l}));
    return {scenario: 'semana3', tab: 'hoje', answers: {}, profile: {goal: 'ENEM e vestibulares', minutes: 90, days: 'Segunda a sexta', subject},
      tasks: [task('review', past, true), task('theory', cur, true), task('lab', cur, false), task('questions', cur, false)],
      xpWeek, xpLastWeek: Math.round(xpWeek * .85 / 10) * 10 || 40, xpGoal: 500, streak: 12, record: 15, weekDays, dayXp, log,
      cycles: {nivelamento: 100, basico1: 38}, now: 'basico1',
      chat: [{who: 'tutor', text: `Bom te ver de novo. Ontem você marcou como difícil as questões de ${past.t}, então hoje começamos com uma revisão rápida antes da aula nova.`}],
      feedbackFor: null, mode: 'explicar', lastRequest: null, simFail: false};
  }
  function planFirstDay(profile) {
    const subject = SUBJECTS.some(s => s.id === profile.subject) ? profile.subject : 'Matemática';
    const topic = firstTopic(subject, subject === 'Matemática' ? 'nivelamento' : 'basico1');
    const diag = task('diag', {s: subject});
    if (profile.subject === 'Todas, alternando') diag.title = 'Diagnóstico das quatro matérias';
    const out = [];
    let left = profile.minutes;
    for (const t of [diag, task('theory', topic), task('lab', topic), task('questions', topic)]) {
      if (t.minutes <= left || !out.length) { out.push(t); left -= t.minutes; }
    }
    return out;
  }
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || fresh('novo'); } catch { S = fresh('novo'); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* sem armazenamento */ } };

  // ---------- partes comuns ----------
  const avatar = '<span class="np-avatar" aria-hidden="true">T</span>';
  const tickIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const demoTag = () => S.scenario === 'semana3' ? '<span class="np-demo">Números de exemplo</span>' : '';
  const bar = (pct, label) => `<div class="np-bar" role="progressbar" aria-label="${esc(label)}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>`;

  function ring(value, goal) {
    const r = 52, len = 2 * Math.PI * r, pct = goal ? Math.min(1, value / goal) : 0;
    return `<div class="np-ring"><svg viewBox="0 0 128 128" aria-hidden="true"><circle class="track" cx="64" cy="64" r="${r}" fill="none" stroke-width="12"/>
      <circle class="bar" cx="64" cy="64" r="${r}" fill="none" stroke-width="12" stroke-dasharray="${len.toFixed(1)}" stroke-dashoffset="${(len * (1 - pct)).toFixed(1)}"/></svg>
      <div class="np-ring-label"><b>${value}</b><small>XP</small></div></div>`;
  }

  // ---------- painel: hoje ----------
  function daysStrip() {
    return `<div class="np-days" aria-label="Sua semana">${DAY_NAMES.map((d, i) => {
      const cls = [S.weekDays[i] ? 'on' : '', i === todayIdx ? 'today' : '', i > todayIdx ? 'future' : ''].join(' ');
      const xp = S.dayXp[i] ? `+${S.dayXp[i]} XP` : i > todayIdx ? '' : '—';
      return `<div class="np-day ${cls}"><span class="np-day-name">${d}<small>${i === todayIdx ? 'hoje' : ''}</small></span><span class="np-day-xp">${xp || '&nbsp;'}</span></div>`;
    }).join('')}</div>`;
  }

  function metrics() {
    const delta = S.xpWeek - S.xpLastWeek, first = S.xpLastWeek === 0;
    const pctGoal = S.xpGoal ? Math.round(100 * S.xpWeek / S.xpGoal) : 0;
    const studiedToday = !!S.weekDays[todayIdx];
    const missing = S.xpGoal - S.xpWeek;
    return `<div class="np-metrics">
      <section class="np-card np-metric"><h2 class="np-card-title">XP da semana</h2>${ring(S.xpWeek, S.xpGoal)}
        <h3>${S.xpWeek === 0 ? 'Hora de começar!' : missing > 0 ? `Faltam ${missing} XP` : 'Meta batida!'}</h3>
        <p>Meta da semana: ${S.xpGoal} XP (${Math.min(100, pctGoal)}%)</p>
        <button type="button" class="np-btn small" data-action="focus">${S.tasks.some(t => !t.done) ? 'Fazer a próxima tarefa' : 'Estudo livre'}</button></section>
      <section class="np-card np-metric"><h2 class="np-card-title">Sequência</h2>${ART.flame(S.streak > 0)}
        <div class="np-metric-big disp">${S.streak}</div><h3>${S.streak === 1 ? 'dia seguido' : 'dias seguidos'}</h3>
        <p>${studiedToday ? 'Hoje já conta.' : S.streak ? 'Estude hoje para não perder a sequência.' : 'Conclua uma tarefa hoje para acender.'}</p>
        <div class="np-dots" aria-hidden="true">${DAY_NAMES.map((d, i) => `<span class="${S.weekDays[i] ? 'on' : ''}">${d[0]}</span>`).join('')}</div></section>
      <section class="np-card np-metric"><h2 class="np-card-title">Você contra você</h2>${ART.target()}
        <div class="np-metric-big disp ${first ? 'mute' : delta >= 0 ? 'ok' : 'warn'}">${first ? '—' : (delta >= 0 ? '+' : '') + Math.round(100 * delta / S.xpLastWeek) + '%'}</div>
        <p>${first ? 'Na primeira semana não há com o que comparar. A comparação começa na próxima.' : `de XP em relação à semana passada (${S.xpLastWeek} XP até este dia).`}</p></section>
      <section class="np-card np-metric"><h2 class="np-card-title">Recorde</h2>${ART.trophy()}
        <div class="np-metric-big disp" style="color:var(--marker)">${S.record}</div><h3>${S.record === 1 ? 'dia' : 'dias'} seguidos, seu recorde</h3>
        <p>${!S.record ? 'Seu primeiro dia de estudo abre a contagem.' : S.streak >= S.record ? 'Você está no seu recorde.' : `Faltam ${S.record - S.streak + 1} dias para bater.`}</p></section>
    </div>`;
  }

  function plan() {
    const date = new Date().toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'});
    if (!S.profile) return onboardPlan(date);
    const done = S.tasks.filter(t => t.done), total = S.tasks.reduce((a, t) => a + t.minutes, 0);
    const say = S.chat.filter(m => m.who === 'tutor' && m.text).slice(-1)[0];
    const steps = S.tasks.map(t => `<li class="np-step ${t.done ? 'is-done' : ''}">
        <span><span class="np-step-title">${esc(t.title)}</span><span class="np-step-meta">${esc(KINDS[t.kind].label)}${t.subject ? ', ' + esc(t.subject) : ''}, ${t.minutes} min</span></span>
        <span class="np-step-xp">+${t.xp} XP</span>
        <button type="button" class="np-tick" data-tick="${t.id}" aria-pressed="${t.done}" aria-label="${t.done ? 'Desmarcar' : 'Marcar como feita'}: ${esc(t.title)}">${tickIcon}</button></li>`).join('');
    const next = S.tasks.find(t => !t.done);
    return `<article class="np-card np-plan" aria-labelledby="planTitle">
      <h2 id="planTitle">Plano de hoje</h2><p class="np-plan-date">${esc(date)}</p>
      <div class="np-say">${avatar}<p>${esc(say ? say.text : '')}</p></div>
      <ol class="np-steps">${steps}</ol>
      <div class="np-plan-actions">
        ${next ? `<button type="button" class="np-btn" data-action="focus">Começar “${esc(KINDS[next.kind].label.toLowerCase())}” no modo foco</button>`
          : '<button type="button" class="np-btn tutor" data-action="dock-open">Contar ao tutor como foi o dia</button>'}
        <button type="button" class="np-btn quiet" data-action="dock-open">Pedir outro plano ao tutor</button>
        <span class="np-plan-total">${done.length} de ${S.tasks.length} feitas, ${fmtMin(total)} no total</span>
      </div></article>`;
  }
  const currentOnboard = () => Object.keys(S.answers || {}).length;
  function onboardPlan(date) {
    const parts = S.chat.filter(m => m.onboard !== undefined || m.who === 'me').map(m => m.who === 'tutor'
      ? `<div class="np-say">${avatar}<p>${esc(m.text)}</p></div>${m.onboard === currentOnboard() ? `<div class="np-choices">${ONBOARD[m.onboard].options.map(c => `<button type="button" class="np-choice" data-onboard="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}`
      : `<div><span class="np-answer">${esc(m.text)}</span></div>`).join('');
    return `<article class="np-card np-plan" aria-labelledby="planTitle"><h2 id="planTitle">Vamos montar sua rotina</h2>
      <p class="np-plan-date">${esc(date)}, primeiro dia</p>${parts}</article>`;
  }

  function cyclesCard() {
    const items = CYCLES.map(c => {
      const pct = S.cycles[c.id] || 0, now = c.id === S.now, n = TOPICS.filter(t => t.c === c.id).length;
      return `<li class="np-cyc ${pct >= 100 ? 'is-done' : ''} ${now ? 'is-now' : ''}">${ART.cycle(c.id)}
        <div><div class="np-cyc-top"><b>${c.name}</b><small>${n} assuntos</small><span class="np-cyc-pct">${pct}%</span></div>
        ${bar(pct, c.name)}${now ? '<span class="np-here">Você está aqui</span>' : ''}</div></li>`;
    }).join('');
    return `<section class="np-card"><h2 class="np-card-title">Seu estudo em 5 ciclos<button type="button" class="np-link" data-go="trilha">Ver trilha</button></h2>
      <ol class="np-cycles">${items}</ol></section>`;
  }

  // ---------- painel: semana (revisão do tutor) ----------
  function weekReview() {
    if (!S.profile) return `<div class="np-empty"><h2>A revisão da semana aparece depois do primeiro dia</h2>
      <p>Responda às perguntas do tutor na aba Hoje. A cada semana ele resume o que você fez e ajusta a meta.</p>
      <button type="button" class="np-btn small" data-tab="hoje">Ir para Hoje</button></div>`;
    const planned = PLANNED_DAYS[S.profile.days] || 5;
    const studied = S.weekDays.reduce((a, b) => a + b, 0);
    const week = thisWeek(S.log);   // só esta semana: o log guarda a data, então semanas anteriores não se misturam
    const byKind = Object.keys(KINDS).map(k => [k, week.filter(l => l.kind === k).length]);
    const maxKind = Math.max(1, ...byKind.map(([, n]) => n));
    const hard = uniqueTopics(week.filter(l => l.feeling === 'Difícil'));
    const easy = uniqueTopics(week.filter(l => l.feeling === 'Fácil')).filter(t => !hard.some(h => h.topicId === t.topicId));
    // A semana só "fecha" no último dia planejado; antes disso a revisão é parcial e projeta o ritmo.
    const lastPlanned = {'Segunda a sexta': 5, 'Todos os dias': 6, 'Só fins de semana': 6}[S.profile.days] ?? 5;
    const weekOver = todayIdx >= lastPlanned;
    const projected = studied ? Math.round(S.xpWeek / studied * planned / 10) * 10 : 0;
    const basis = weekOver ? S.xpWeek : projected;
    const hit = basis >= S.xpGoal, low = basis < .6 * S.xpGoal;
    const nextGoal = hit ? Math.round(S.xpGoal * 1.1 / 50) * 50 : low ? Math.max(200, Math.round(S.xpGoal * .9 / 50) * 50) : S.xpGoal;
    const hardTxt = hard.length ? `Ficou difícil em ${hard.length === 1 ? '1 assunto' : hard.length + ' assuntos'}: vou trazer de volta com revisão e exemplo resolvido. ` : 'Nada ficou marcado como difícil. ';
    const msg = weekOver
      ? `Semana fechada: você estudou ${studied} de ${planned} dias planejados e fez ${S.xpWeek} XP de ${S.xpGoal}. ${hardTxt}` +
        (hit ? 'Meta batida: proponho subir um pouco.' : low ? 'A meta ficou longe: proponho ajustar para caber na sua rotina.' : 'Você ficou perto da meta: mantenho para a próxima semana.')
      : `Semana em andamento: ${studied} ${studied === 1 ? 'dia estudado' : 'dias estudados'} até agora e ${S.xpWeek} XP. No ritmo atual você termina com cerca de ${projected} XP, para uma meta de ${S.xpGoal}. ${hardTxt}`;
    const list = (items, action) => items.length ? `<ul class="np-list">${items.map(t => `<li><span><b>${esc(t.topic)}</b><small>${esc(t.subject)}, ${t.count === 1 ? '1 vez' : t.count + ' vezes'}</small></span>
      ${action ? `<button type="button" class="np-btn small quiet" data-include="${t.topicId}">Incluir amanhã</button>` : ''}</li>`).join('')}</ul>` : '<p class="np-muted" style="color:var(--faint);margin:0">Nada por aqui nesta semana.</p>';
    return `<div class="np-review">
      <section class="np-card full"><div class="np-say" style="margin:0">${avatar}<p>${esc(msg)}</p></div></section>
      <section class="np-card"><h2 class="np-card-title">Dias de estudo</h2><div class="np-metric-big disp">${studied}<span style="font-size:22px;color:var(--faint)"> / ${planned}</span></div>
        <p style="color:var(--muted);margin:6px 0 0">dias planejados (${esc(S.profile.days.toLowerCase())})</p></section>
      <section class="np-card"><h2 class="np-card-title">XP da semana</h2><div class="np-metric-big disp">${S.xpWeek}</div>
        ${bar(Math.min(100, Math.round(100 * S.xpWeek / S.xpGoal)), 'Meta da semana')}<p style="color:var(--muted);margin:6px 0 0">meta: ${S.xpGoal} XP</p></section>
      <section class="np-card"><h2 class="np-card-title">${weekOver ? 'Meta da próxima semana' : 'Previsão da semana'}</h2>
        <div class="np-goal"><span class="np-metric-big disp">${weekOver ? nextGoal : projected}</span><span style="color:var(--muted)">XP</span></div>
        <div class="np-plan-actions" style="margin-top:10px">${!weekOver
          ? `<span style="color:var(--faint);font-size:13.5px">No ritmo atual. A nova meta é proposta no fim da semana (${DAY_NAMES[lastPlanned].toLowerCase()}).</span>`
          : nextGoal !== S.xpGoal ? `<button type="button" class="np-btn small" data-goal="${nextGoal}">Aceitar ${nextGoal} XP</button><button type="button" class="np-btn small quiet" data-goal="${S.xpGoal}">Manter ${S.xpGoal}</button>`
          : '<span style="color:var(--faint);font-size:13.5px">Meta mantida.</span>'}</div></section>
      <section class="np-card wide"><h2 class="np-card-title">Para rever</h2>${list(hard, true)}</section>
      <section class="np-card"><h2 class="np-card-title">O que ficou fácil</h2>${list(easy, false)}</section>
      <section class="np-card wide"><h2 class="np-card-title">O que você fez</h2>
        <ul class="np-kinds">${byKind.map(([k, n]) => `<li><span>${KINDS[k].label}</span>${bar(Math.round(100 * n / maxKind), KINDS[k].label)}<span>${n}</span></li>`).join('')}</ul></section>
    </div>`;
  }
  function uniqueTopics(entries) {
    const map = new Map();
    for (const e of entries) {
      const cur = map.get(e.topicId) || {topicId: e.topicId, topic: e.topic, subject: e.subject, count: 0};
      cur.count += 1; map.set(e.topicId, cur);
    }
    return [...map.values()].filter(t => t.topicId);
  }

  // ---------- páginas ----------
  function pagePainel() {
    const h = new Date().getHours(), hello = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const sub = !S.profile ? 'Primeiro dia. Responda às perguntas do tutor e ele monta o seu plano.'
      : S.xpWeek >= S.xpGoal ? 'Meta da semana batida. O que vier agora é bônus.' : `Faltam ${S.xpGoal - S.xpWeek} XP para a meta da semana.`;
    const tabs = `<div class="np-seg" role="group" aria-label="Período">${[['hoje', 'Hoje'], ['semana', 'Semana']].map(([id, l]) =>
      `<button type="button" data-tab="${id}" aria-pressed="${S.tab === id}">${l}</button>`).join('')}</div>`;
    // No primeiro dia a conversa com o tutor vem antes dos números (ainda zerados).
    const body = S.tab === 'semana' ? weekReview()
      : !S.profile ? `<div class="np-row" style="margin-bottom:16px">${plan()}${cyclesCard()}</div>${daysStrip()}${metrics()}`
      : `${daysStrip()}${metrics()}<div class="np-row">${plan()}${cyclesCard()}</div>`;
    return `<header class="np-head"><div><h1>${hello}.</h1><p>${esc(sub)}</p></div><div class="np-head-side">${demoTag()}${tabs}</div></header>${body}`;
  }

  function pageTrilha() {
    const items = CYCLES.map(c => {
      const list = TOPICS.filter(t => t.c === c.id), pct = S.cycles[c.id] || 0, now = c.id === S.now;
      const chips = SUBJECTS.map(s => [s, list.filter(t => t.s === s.id).length]).filter(([, n]) => n)
        .map(([s, n]) => `<span class="np-chip" style="--tone:${s.tone}"><i></i>${s.id}: ${n}</span>`).join('');
      const extra = c.id === 'construcao' ? '<span class="np-chip">Física, Química e Biologia: prática e revisão do Básico</span>' : '';
      return `<li class="np-card ${now ? 'is-now' : ''}">${ART.cycle(c.id)}
        <div><h3>${c.name}</h3><p>${esc(c.what)}</p><div class="np-chips">${chips}${extra}</div>
          ${now ? `<div class="np-say" style="margin:12px 0 0">${avatar}<p>${esc(cycleNote(c))}</p></div>` : ''}</div>
        <div>${bar(pct, c.name)}<div class="np-path-pct" style="${pct >= 100 ? 'color:var(--done)' : ''}">${pct >= 100 ? 'Concluído' : pct + '% concluído'}, ${list.length} assuntos</div></div></li>`;
    }).join('');
    return `<header class="np-head"><div><h1>Seu estudo organizado em 5 ciclos</h1>
      <p>Cada ciclo libera o próximo. O tutor decide com você quando avançar, olhando o seu acerto nas questões e não só o tempo de estudo.</p></div>
      <div class="np-head-side">${demoTag()}</div></header><ol class="np-path">${items}</ol>`;
  }
  function cycleNote(c) {
    if (!S.profile) return 'Comece pela conversa no painel. Depois do diagnóstico eu marco o que você já domina e pulo o que não precisa revisar.';
    if (c.id === 'nivelamento') return 'Faça o diagnóstico de hoje. Com ele eu sei de qual ciclo cada matéria parte.';
    const n = TOPICS.filter(t => t.c === c.id).length;
    return `Para avançar: concluir os ${n} assuntos deste ciclo com pelo menos 80% de acerto nas questões. Você está em ${S.cycles[c.id] || 0}%.`;
  }

  let subjectTab = 'Matemática';
  function pageMaterias() {
    const tone = toneOf(subjectTab), list = TOPICS.filter(t => t.s === subjectTab);
    const modules = [];
    for (const t of list) {
      let m = modules.find(x => x.name === t.m);
      if (!m) modules.push(m = {name: t.m, topics: [], cycle: t.c});
      m.topics.push(t);
    }
    const tabs = SUBJECTS.map(s => `<button type="button" class="np-tab" style="--tone:${s.tone}" data-subject="${s.id}" aria-pressed="${s.id === subjectTab}">${s.id}</button>`).join('');
    const cycleCount = new Set(list.map(t => t.c)).size;
    const cards = modules.map((m, i) => {
      const c = CYCLES.find(x => x.id === m.cycle), pct = demoModulePct(m);
      return `<button type="button" class="np-module" style="--tone:${tone}" data-module="${esc(m.name)}">
        <span class="np-module-art">${ART.module(subjectTab, i)}</span>
        <span class="np-module-cycle">${c ? c.name : ''}</span><h3>${esc(m.name)}</h3>
        <small>${m.topics.length} assuntos${pct ? `, ${pct}% feito` : ''}</small>${bar(pct, m.name)}</button>`;
    }).join('');
    return `<header class="np-head"><div><h1>Matérias</h1></div><div class="np-head-side">${demoTag()}</div></header>
      <div class="np-tabs" role="group" aria-label="Matéria">${tabs}</div>
      <section class="np-hero" style="--tone:${tone}"><div><h2>${subjectTab}</h2><p>Módulos na ordem do catálogo. A etiqueta mostra em que ciclo da trilha cada um entra.</p></div>
        <div class="np-stats"><div class="np-stat"><b>${list.length}</b><small>assuntos</small></div><div class="np-stat"><b>${modules.length}</b><small>módulos</small></div><div class="np-stat"><b>${cycleCount}</b><small>ciclos</small></div></div></section>
      <div class="np-modules">${cards}</div>`;
  }
  function demoModulePct(m) {
    if (S.scenario !== 'semana3') return 0;
    if (m.cycle === 'nivelamento') return 100;
    if (m.cycle === 'basico1' && m.topics[0].s === 'Matemática') return m.topics[0].o < 60 ? 60 : 0;
    return 0;
  }

  function pageTutor() {
    const stage = !S.profile ? 0 : (S.cycles.nivelamento || 0) >= 100 ? 2 : 1;
    const loop = [
      ['Conversa inicial', 'Prova, tempo por dia, dias da semana e por onde começar.'],
      ['Nivelamento', 'Um diagnóstico curto por matéria define de que ciclo você parte.'],
      ['Plano do dia', 'Revisão, aula, lab e questões, cabendo no tempo que você tem.'],
      ['Modo foco e registro', 'Cada tarefa concluída vale XP. Você diz se foi fácil ou difícil, e o plano seguinte muda.'],
      ['Revisão da semana', 'O tutor mostra o que melhorou, o que rever e ajusta a meta.']
    ].map(([b, s], i) => `<li ${i === stage ? 'aria-current="step"' : ''}><div><b>${b}${i === stage ? ' (agora)' : ''}</b><small>${s}</small></div></li>`).join('');
    return `<header class="np-head"><div><h1>Tutor IA</h1><p>Ele conhece o seu plano, o seu progresso, o material da plataforma e os seus livros. Pergunte sobre qualquer assunto ou conte como foi o estudo.</p></div></header>
      <div class="np-tutor-page">
        <section class="np-card" aria-label="Conversa"><ol class="np-chat" id="npPageChat">${chatItems()}</ol>
          ${modesBar()}
          <form class="np-chat-form" data-chat-form><label class="sr-only" for="npPageInput">Mensagem ao tutor</label>
            <input id="npPageInput" autocomplete="off" placeholder="Ex.: não entendi soma e produto das raízes"><button type="submit">Enviar</button></form>
          <p class="np-hint" data-hint aria-live="polite"></p>
          <details class="np-dev"><summary>Pedido que seria enviado ao labs-tutor (para a integração)</summary><pre>${esc(S.lastRequest ? JSON.stringify(S.lastRequest, null, 2) : 'Envie uma pergunta para ver o pedido.')}</pre></details></section>
        <aside class="np-card"><h2 class="np-card-title">Como eu acompanho você</h2><ol class="np-loop">${loop}</ol>
          <p style="margin:16px 0 0;font-size:13px;color:var(--faint)">Para revisar as mensagens de erro:
            <button type="button" class="np-link" data-action="sim-fail">${S.simFail ? 'voltar ao normal' : 'simular falha de conexão'}</button></p></aside>
      </div>`;
  }
  const modesBar = () => `<div class="np-modes" role="group" aria-label="Como o tutor responde">${MODES.map(([id, l]) =>
    `<button type="button" class="np-mode" data-mode="${id}" aria-pressed="${S.mode === id}">${l}</button>`).join('')}</div>`;

  function pageOutra(nome) {
    return `<div class="np-empty"><h2>${nome}</h2><p>Esta área continua sendo a de ${nome} da plataforma atual. Na integração, ela ganha o novo menu lateral e o tutor ao lado.</p>
      <button type="button" class="np-btn small quiet" data-go="painel">Voltar ao painel</button></div>`;
  }

  // ---------- conversa ----------
  function chatItems() {
    return S.chat.map((m, i) => {
      if (m.who === 'me') return `<li class="np-msg me">${esc(m.text)}</li>`;
      if (m.who === 'error') return `<li class="np-msg error">${esc(m.text)}</li>`;
      if (m.resp) return `<li class="np-msg tutor">${answerHtml(m.resp)}</li>`;
      const choices = m.choices && i === S.chat.length - 1
        ? `<div class="np-choices">${m.choices.map(c => `<button type="button" class="np-choice" data-reply="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : '';
      const related = m.related ? `<div class="np-choices"><button type="button" class="np-choice" data-open-topic="${m.related}">Abrir a aula de ${esc(topicById(m.related)?.t || m.related)}</button></div>` : '';
      return `<li class="np-msg tutor">${esc(m.text)}${choices}${related}</li>`;
    }).join('');
  }
  // Resposta no formato real do labs-tutor.
  function answerHtml(r) {
    if (r.needsMoreContext) {
      const rel = r.relatedTopic;
      return `<p>${esc(r.answer)}</p>${rel ? `<div class="np-choices"><button type="button" class="np-choice" data-open-topic="${esc(rel.topicId)}">Abrir a aula sugerida: ${esc(topicById(rel.topicId)?.t || rel.topicId)}</button></div>` : ''}`;
    }
    const steps = (r.steps || []).length ? `<ol>${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : '';
    const check = r.checkQuestion ? `<div class="np-check"><b>Teste rápido</b>${esc(r.checkQuestion)}</div>` : '';
    const cites = (r.citations || []).map(c => {
      const src = (c.sources || [])[0];
      if (c.sectionId === 'livro') return `<span class="np-cite book"><span>${esc(c.heading)}</span>${src ? `<small>${esc(src.coverage)}${src.note ? ', ' + esc(src.note) : ''}</small>` : ''}</span>`;
      return `<button type="button" class="np-cite" data-open-topic="${esc(c.topicId)}"><span>${esc(c.heading)}</span><small>Abrir na plataforma</small></button>`;
    }).join('');
    return `<p>${esc(r.answer)}</p>${steps}${check}${cites ? `<div class="np-cites">${cites}</div>` : ''}<span class="np-sample">Resposta de exemplo do protótipo</span>`;
  }
  function renderChats() {
    const html = chatItems();
    $('#npChat').innerHTML = html; $('#npChat').scrollTop = 1e6;
    const page = document.getElementById('npPageChat');
    if (page) page.innerHTML = html;
  }
  const tutorSays = (text, choices) => S.chat.push({who: 'tutor', text, choices});
  const userSays = text => S.chat.push({who: 'me', text});
  const hint = text => document.querySelectorAll('[data-hint]').forEach(el => { el.textContent = text; });

  function answerOnboard(value) {
    const step = ONBOARD[currentOnboard()];
    if (!step) return;
    S.answers[step.key] = value;
    userSays(value);
    const next = ONBOARD[currentOnboard()];
    if (next) S.chat.push({who: 'tutor', text: next.ask, onboard: currentOnboard()});
    else {
      S.profile = {goal: S.answers.goal, minutes: MINUTES[S.answers.minutes] || 60, days: S.answers.days, subject: S.answers.subject};
      S.tasks = planFirstDay(S.profile);
      const subj = S.profile.subject === 'Todas, alternando' ? 'das quatro matérias' : `de ${S.profile.subject}`;
      tutorSays(`Combinado: ${S.answers.minutes} por dia, ${S.answers.days.toLowerCase()}, mirando ${S.profile.goal}. Hoje começamos pelo nivelamento ${subj}: questões curtas para eu descobrir de onde você parte. Depois eu monto os próximos dias com base no resultado.`);
    }
    save(); render();
  }

  // Respostas fixas (sem IA): feedback depois da tarefa e troca de plano.
  function replyChoice(text) {
    userSays(text);
    if (S.feedbackFor) {
      const t = S.tasks.find(x => x.id === S.feedbackFor);
      S.feedbackFor = null;
      if (t) S.log.push({date: isoDate(), topicId: t.topicId, topic: t.topic || t.title, subject: t.subject, kind: t.kind, feeling: text, xp: t.xp});
      if (text === 'Difícil') tutorSays(`Anotei. Amanhã eu começo com um reforço de ${t && t.topic ? t.topic : 'este assunto'} e coloco um exemplo resolvido antes das questões.`);
      else if (text === 'Fácil') tutorSays('Ótimo. Vou encurtar a revisão desse assunto e avançar mais rápido no próximo.');
      else tutorSays('Certo, mantenho o ritmo. Seguimos para a próxima tarefa.');
    } else if (['Mais questões', 'Um lab', 'Só revisão hoje'].includes(text)) {
      tutorSays('Feito. No app eu refaço o plano de hoje com isso, mantendo o tempo que você tem.');
    } else if (text.startsWith('Sim, a partir')) {
      tutorSays('Combinado, entra no plano de amanhã.');
    } else tutorSays('Tudo bem.');
    save(); render();
  }

  // Conversa livre: pedido no formato do contrato (_shared/tutor_contract.mjs).
  function buildRequest(question) {
    const current = S.tasks.find(t => !t.done && t.topicId) || S.tasks.find(t => t.topicId);
    const topicId = current ? current.topicId : (firstTopic(S.profile?.subject || 'Matemática', S.now) || TOPICS[0]).id;
    const history = S.chat.filter(m => m.who === 'me' || (m.who === 'tutor' && (m.text || m.resp)))
      .slice(-4).map(m => ({role: m.who === 'me' ? 'user' : 'assistant', content: String(m.text || m.resp.answer).slice(0, 1600)}));
    // corpusHash real: SHA-256 do conteúdo compilado da plataforma; aqui um marcador de 64 zeros.
    return {topicId, question, mode: S.mode, corpusHash: '0'.repeat(64), history};
  }
  function fakeTutor(req) {
    return new Promise((resolve, reject) => setTimeout(() => {
      if (S.simFail) return reject({status: 504, code: 'TIMEOUT'});
      const topic = topicById(req.topicId);
      const q = req.question.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      const asked = [['Física', /fisica|forca|velocidade|newton/], ['Química', /quimic|atomo|molecula|reacao/],
        ['Biologia', /biolog|celula|dna|ecolog/], ['Matemática', /matemat|equacao|funcao/]].find(([, rx]) => rx.test(q));
      const subj = asked && topic && asked[0] !== topic.s ? asked[0] : '';
      if (subj) {
        const rel = firstTopic(subj, 'basico1');
        return resolve({answer: `Essa pergunta é de ${subj}, e o material de hoje é de ${topic?.s}. Abra a aula certa e me pergunte de novo de lá, para eu responder citando o conteúdo.`,
          steps: [], checkQuestion: '', needsMoreContext: true, citations: [], relatedTopic: {topicId: rel.id, reason: 'Assunto de outra matéria'}});
      }
      const t = topic ? topic.t : 'o assunto de hoje';
      const steps = req.mode === 'pista' ? [] : req.mode === 'passo_a_passo'
        ? [`Identifique no enunciado o que ${t} pede.`, 'Escreva a relação que liga os dados.', 'Substitua os valores e resolva.', 'Confira a unidade e o sinal do resultado.']
        : [`Comece pela ideia central de ${t}.`, 'Veja o exemplo resolvido da aula.', 'Teste com uma questão curta.'];
      resolve({
        answer: req.mode === 'pista' ? `Pista: volte à definição de ${t} na aula e veja qual dado do enunciado ela usa.` : `Aqui o tutor responde sobre ${t} usando a aula da plataforma e os seus livros.`,
        steps, checkQuestion: req.mode === 'pista' ? '' : `Com suas palavras: quando você usaria ${t}?`, needsMoreContext: false,
        citations: [
          {id: `${req.topicId}:teoria`, topicId: req.topicId, sectionId: 'teoria', heading: `Aula: ${t}`, sources: []},
          {id: `livro:exemplo:42:0`, topicId: req.topicId, sectionId: 'livro', heading: `Seu livro de ${topic?.s || 'Matemática'} (p. 42, exercicio_resolvido)`,
            sources: [{title: `Seu livro de ${topic?.s || 'Matemática'}`, pages: 'p. 42', coverage: 'livro pessoal', note: `exercicio_resolvido · ${t}`}]}
        ], corpusHash: req.corpusHash});
    }, 650));
  }
  const ERRORS = {
    400: 'A pergunta não pôde ser enviada desse jeito. Reescreva com um pouco mais de detalhe.',
    401: 'Entre na sua conta para conversar com o tutor.', 403: 'Entre na sua conta para conversar com o tutor.',
    429: 'Você chegou ao limite de perguntas por agora. Tente de novo mais tarde.',
    404: 'Este assunto ainda não tem material para o tutor.',
    409: 'A plataforma foi atualizada. Atualize a página e pergunte de novo.',
    413: 'A conversa ficou longa demais. Limpe o histórico do chat e pergunte de novo.',
    502: 'Não consegui uma resposta confiável. Tente reformular a pergunta.',
    503: 'O tutor está indisponível agora. Tente de novo mais tarde.'
  };
  // O labs-tutor devolve {error: 'CODIGO'} no corpo; o código é mais preciso que o status HTTP.
  const ERROR_CODES = {
    TOPIC_UNAVAILABLE: ERRORS[404], CORPUS_MISMATCH: ERRORS[409], BODY_TOO_LARGE: ERRORS[413],
    INVALID_MODEL_OUTPUT: ERRORS[502], MISSING_CITATIONS: ERRORS[502], ANSWER_LEAK: ERRORS[502], INVALID_UPSTREAM: ERRORS[502],
    MODEL_UNAVAILABLE: ERRORS[503], TUTOR_NOT_CONFIGURED: ERRORS[503], BUDGET_UNAVAILABLE: ERRORS[503], CONTENT_UNAVAILABLE: ERRORS[503]
  };
  async function ask(question, input) {
    if (question.length < 4) { hint('Escreva a pergunta com pelo menos 4 letras.'); return; }
    if (question.length > 1600) { hint('A pergunta passou de 1.600 caracteres. Resuma um pouco.'); return; }
    if (S.feedbackFor && ['fácil', 'facil', 'difícil', 'dificil', 'no ponto'].includes(question.toLowerCase())) { input.value = ''; replyChoice(question[0].toUpperCase() + question.slice(1).toLowerCase()); return; }
    hint('');
    const req = buildRequest(question);
    S.lastRequest = req;
    userSays(question); input.value = '';
    S.chat.push({who: 'tutor', text: 'Pensando…', pending: true});
    save(); render();
    try {
      const resp = await fakeTutor(req);
      S.chat = S.chat.filter(m => !m.pending);
      S.chat.push({who: 'tutor', resp});
    } catch (err) {
      S.chat = S.chat.filter(m => !m.pending);
      S.chat.pop();   // a pergunta volta para o campo
      S.chat.push({who: 'error', text: ERROR_CODES[err.code] || ERRORS[err.status] || 'O tutor não respondeu a tempo. Sua pergunta voltou para o campo; tente de novo em instantes.'});
      save(); render();
      const field = document.getElementById(input.id); if (field) { field.value = question; field.focus(); }
      return;
    }
    save(); render();
  }

  function toggleTask(id) {
    const t = S.tasks.find(x => x.id === id);
    if (!t) return;
    t.done = !t.done;
    const d = t.done ? t.xp : -t.xp;
    S.xpWeek = Math.max(0, S.xpWeek + d);
    S.dayXp[todayIdx] = Math.max(0, (S.dayXp[todayIdx] || 0) + d);
    if (t.done) {
      if (!S.weekDays[todayIdx]) { S.weekDays[todayIdx] = 1; S.streak += 1; S.record = Math.max(S.record, S.streak); }
      if (t.kind === 'diag') S.cycles.nivelamento = Math.max(S.cycles.nivelamento || 0, 20);
      tutorSays(`Boa! +${t.xp} XP. Como foi “${KINDS[t.kind].label.toLowerCase()}”?`, ['Fácil', 'No ponto', 'Difícil']);
      S.feedbackFor = t.id;
    }
    save(); render();
  }

  // ---------- modo foco ----------
  let timer = null, left = 0, running = false, focusTask = null;
  function openFocus() {
    focusTask = S.tasks.find(t => !t.done) || null;
    left = (focusTask ? focusTask.minutes : 25) * 60; running = true;
    $('#npFocus').innerHTML = `<div class="np-focus-inner">
      <p class="np-focus-task">${focusTask ? esc(KINDS[focusTask.kind].label) + ', ' + focusTask.minutes + ' min' : 'Sessão livre, 25 min'}</p>
      <h2 id="npFocusTitle">${esc(focusTask ? focusTask.title : 'Estudo livre')}</h2>
      <div class="np-clock" id="npClock"></div>
      <div class="np-focus-actions"><button type="button" class="np-btn quiet" data-action="focus-pause">Pausar</button>
        ${focusTask ? '<button type="button" class="np-btn" data-action="focus-done">Concluir tarefa</button>' : ''}
        <button type="button" class="np-btn quiet" data-action="focus-exit">Sair do foco</button></div>
      <p class="np-focus-note">O resto do painel fica escondido até você sair. Esc também sai.</p></div>`;
    paintClock(); $('#npFocus').hidden = false;
    clearInterval(timer);
    timer = setInterval(() => { if (!running) return; left = Math.max(0, left - 1); paintClock(); if (!left) running = false; }, 1000);
    $('#npFocus').querySelector('[data-action="focus-pause"]').focus();
  }
  function paintClock() { const el = document.getElementById('npClock'); if (el) el.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`; }
  function closeFocus() { clearInterval(timer); $('#npFocus').hidden = true; }

  // ---------- tema, rotas e eventos ----------
  function paintThemeBtn() { $('#npThemeBtn').textContent = document.documentElement.dataset.theme === 'light' ? 'Usar tema escuro' : 'Usar tema claro'; }
  const route = () => (location.hash || '#painel').slice(1);
  function render() {
    const r = route();
    const pages = {painel: pagePainel, trilha: pageTrilha, materias: pageMaterias, tutor: pageTutor, questoes: () => pageOutra('Questões'), labs: () => pageOutra('Labs')};
    $('#npMain').innerHTML = (pages[r] || pagePainel)();
    document.querySelectorAll('.np-nav a').forEach(a => { if (a.dataset.route === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.querySelectorAll('[data-scenario]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scenario === S.scenario)));
    if (!document.getElementById('npDockModes')) $('#npDock form').insertAdjacentHTML('beforebegin', '<div id="npDockModes"></div>');
    document.getElementById('npDockModes').innerHTML = modesBar();
    renderChats(); paintThemeBtn();
  }
  function openDock() { $('#npDock').hidden = false; document.body.classList.add('dock-open'); renderChats(); $('#npChatInput').focus(); }
  function closeDock() { $('#npDock').hidden = true; document.body.classList.remove('dock-open'); }

  document.addEventListener('click', e => {
    const b = e.target.closest('button, [data-go]');
    if (!b) return;
    const d = b.dataset;
    if (d.scenario) { S = fresh(d.scenario); save(); render(); }
    else if (d.onboard) answerOnboard(d.onboard);
    else if (d.reply) replyChoice(d.reply);
    else if (d.tick) toggleTask(d.tick);
    else if (d.tab) { S.tab = d.tab; save(); render(); }
    else if (d.go) location.hash = d.go;
    else if (d.mode) { S.mode = d.mode; save(); render(); }
    else if (d.goal) { S.xpGoal = Number(d.goal); tutorSays(`Meta da próxima semana: ${S.xpGoal} XP.`); save(); render(); }
    else if (d.include) { const t = topicById(d.include); tutorSays(`Combinado: ${t ? t.t : 'esse assunto'} entra amanhã como reforço, com exemplo resolvido antes das questões.`); save(); openDock(); render(); }
    else if (d.openTopic) { const t = topicById(d.openTopic); hint(`No app, este botão abre a aula de ${t ? t.t : d.openTopic} (window.__openTheory).`); }
    else if (d.subject) { subjectTab = d.subject; if (route() !== 'materias') location.hash = 'materias'; else render(); }
    else if (d.module) { openDock(); tutorSays(`Quer que eu inclua “${d.module}” no seu plano?`, ['Sim, a partir de amanhã', 'Agora não']); save(); renderChats(); }
    else if (d.action === 'dock-open') openDock();
    else if (d.action === 'dock-close') closeDock();
    else if (d.action === 'focus') openFocus();
    else if (d.action === 'focus-pause') { running = !running; b.textContent = running ? 'Pausar' : 'Continuar'; }
    else if (d.action === 'focus-exit') closeFocus();
    else if (d.action === 'focus-done') { const id = focusTask.id; closeFocus(); toggleTask(id); openDock(); }
    else if (d.action === 'sim-fail') { S.simFail = !S.simFail; save(); render(); }
    else if (d.action === 'theme') {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(THEME_KEY, next); } catch { /* sem armazenamento */ }
      paintThemeBtn();
    }
  });
  document.addEventListener('submit', e => {
    if (!e.target.hasAttribute('data-chat-form')) return;
    e.preventDefault();
    const input = e.target.querySelector('input');
    ask(input.value.trim(), input);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!$('#npFocus').hidden) closeFocus(); else if (!$('#npDock').hidden) closeDock();
  });
  window.addEventListener('hashchange', () => { render(); $('#npMain').focus({preventScroll: true}); });
  render();
})();
