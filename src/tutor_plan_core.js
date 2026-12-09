/* Daily and weekly study planner for the Tutor tab. Pure: no DOM, storage or clock. */
window.ExatasTutorPlan = (() => {
  'use strict';
  const SUBJECTS = ['Matemática', 'Física', 'Química', 'Biologia'];
  const GOALS = ['ENEM', 'ENEM + Vestibulares', 'ITA/IME'];
  const MINUTES = [30, 45, 60, 90, 120, 180];
  const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const KINDS = {
    review: {label: 'Revisão', minutes: 15},
    recall: {label: 'Revisão rápida', minutes: 10},
    theory: {label: 'Aula teórica', minutes: 20},
    lab: {label: 'Laboratório', minutes: 15},
    questions: {label: 'Questões', minutes: 15}
  };
  const MAX_TOPICS = 12;
  const STOP = new Set('a o as os de da do das dos e em no na nos nas um uma para por com sem que quero aprender estudar sobre como entender mais melhor meu minha'.split(' '));
  const object = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const text = (v, max) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';
  const validId = v => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(v);
  const dateOK = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v + 'T12:00:00Z')) &&
    new Date(v + 'T12:00:00Z').toISOString().slice(0, 10) === v;
  const addDays = (v, n) => {const d = new Date(v + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);};
  const weekday = v => new Date(v + 'T12:00:00Z').getUTCDay();
  const fold = v => String(v || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/\bprimeiro\b/g, '1o').replace(/\bsegundo\b/g, '2o').replace(/\bterceiro\b/g, '3o');
  // Light Portuguese plural folding: funções→funcao, átomos→atomo, iônicas→ionica.
  const stem = w => w.length <= 4 ? w : w.replace(/oes$|aes$/, 'ao').replace(/ais$/, 'al').replace(/eis$/, 'el').replace(/([^s])s$/, '$1');
  const tokens = v => fold(v).split(/[^a-z0-9]+/).filter(t => t.length >= 2 && !STOP.has(t)).map(stem);
  // Everyday names for catalog titles.
  const ALIASES = [
    [/func(ao|oes) (do |de )?1o grau|func(ao|oes) linear|reta no grafico/, /funcao afim/],
    [/func(ao|oes) (do |de )?2o grau|parabola/, /funcao quadratica/],
    [/ligac(ao|oes) quimica/, /ligac(ao|oes) ionica|covalente/],
    [/geometria espacial|solidos?|volumes?\b/, /prisma|piramide|cilindro|cone|esfera|poliedro|solido/],
    [/atomos?|modelos? atomicos?/, /atomo|atomic|modelo atomico/],
    [/celulas?\b/, /celula/],
    [/dna|genetica/, /dna|acido nucleico|genetic|mendel/]
  ];

  function normalizePrefs(value, validIds) {
    const p = object(value), known = validIds && typeof validIds.has === 'function' ? validIds : null;
    const subjects = [...new Set((Array.isArray(p.subjects) ? p.subjects : []).filter(s => SUBJECTS.includes(s)))];
    const topics = [...new Set((Array.isArray(p.topics) ? p.topics : []).filter(id => validId(id) && (!known || known.has(id))))].slice(0, MAX_TOPICS);
    const days = [...new Set((Array.isArray(p.days) ? p.days : []).map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
    const minutes = MINUTES.includes(Number(p.minutes)) ? Number(p.minutes) : 60;
    return {
      version: 1, configured: p.configured === true, subjects, topics,
      goal: GOALS.includes(p.goal) ? p.goal : '', minutes,
      days: days.length ? days : [1, 2, 3, 4, 5], wish: text(p.wish, 300)
    };
  }

  // done: {'YYYY-MM-DD': ['kind:topicId', ...]}; trims malformed and old entries.
  function normalizeDone(value, today, keepDays = 60) {
    const out = {}, d = object(value), oldest = dateOK(today) ? addDays(today, -keepDays) : '';
    for (const [day, list] of Object.entries(d)) {
      if (!dateOK(day) || (oldest && day < oldest) || !Array.isArray(list)) continue;
      const keys = [...new Set(list.filter(k => typeof k === 'string' && /^(review|recall|theory|lab|questions):[a-zA-Z0-9_-]{1,100}$/.test(k)))].slice(0, 60);
      if (keys.length) out[day] = keys;
    }
    return out;
  }

  // Free text such as "funções e geometria espacial" becomes topic suggestions.
  function searchTopics(catalog, query, options = {}) {
    const q = tokens(query), limit = Math.max(1, Math.min(20, Number(options.limit) || 8));
    const subjects = Array.isArray(options.subjects) && options.subjects.length ? new Set(options.subjects) : null;
    if (!q.length) return [];
    const folded = fold(query), aliases = ALIASES.filter(([re]) => re.test(folded)).map(([, title]) => title);
    const same = (x, w) => x === w || (w.length >= 4 && x.length >= 4 && (x.startsWith(w) || w.startsWith(x)));
    const scored = [];
    for (const t of Array.isArray(catalog) ? catalog : []) {
      if (!t || !validId(t.id) || (subjects && !subjects.has(t.subject))) continue;
      const title = tokens(t.title), module = tokens(t.module), plainTitle = fold(t.title);
      let score = 0;
      const inT = q.map(w => title.some(x => same(x, w))), inM = q.map(w => module.some(x => same(x, w)));
      q.forEach((w, i) => {score += inT[i] ? 3 : inM[i] ? 1 : 0;});
      // Adjacent query words found together ("geometria espacial", "1o grau").
      for (let i = 0; i + 1 < q.length; i++) {if (inT[i] && inT[i + 1]) score += 4; else if (inM[i] && inM[i + 1]) score += 3;}
      if (aliases.some(re => re.test(plainTitle))) score += 9;
      if (!score) continue;
      if (plainTitle.includes(folded.trim())) score += 3;
      scored.push({t, score});
    }
    return scored.sort((a, b) => b.score - a.score || (a.t.order || 0) - (b.t.order || 0)).slice(0, limit).map(x => x.t);
  }

  function build(input = {}) {
    const src = object(input), today = dateOK(src.today) ? src.today : '';
    const catalog = (Array.isArray(src.catalog) ? src.catalog : []).filter(t => t && validId(t.id) && SUBJECTS.includes(t.subject));
    const byId = new Map(catalog.map(t => [t.id, t]));
    const prefs = normalizePrefs(src.prefs, new Set(byId.keys()));
    const done = normalizeDone(src.done, today);
    if (!today) return {prefs, days: [], week: {minutes: 0, blocks: 0, topics: 0}, queueSize: 0};
    const doneBefore = new Set(), doneToday = new Set(done[today] || []);
    for (const [day, keys] of Object.entries(done)) if (day < today) keys.forEach(k => doneBefore.add(k));
    const subjectOK = t => !prefs.subjects.length || prefs.subjects.includes(t.subject) || prefs.topics.includes(t.id);
    const goalOK = t => !prefs.goal || prefs.goal === 'ITA/IME' || (t.levelRank ?? 1) < 3;
    const mastered = t => t.status === 'Dominado';

    // 1. Reviews owed by the learner's own history come first.
    const reviews = [];
    for (const item of Array.isArray(src.routeItems) ? src.routeItems : []) {
      const t = byId.get(item?.topicId);
      if (!t || !['overdue', 'due', 'errors'].includes(item.kind) || !subjectOK(t)) continue;
      if (doneBefore.has('review:' + t.id) && item.kind === 'errors') continue;
      reviews.push({kind: 'review', topic: t, questionId: validId(item.questionId) ? item.questionId : null,
        reason: item.kind === 'errors' ? 'Reforço: há respostas deste assunto para revisar.' : 'Revisão agendada pelo seu histórico de questões.'});
    }

    // 2. Chosen topics, each preceded by its unfinished direct prerequisites.
    const units = [], queued = new Set(reviews.map(r => r.topic.id));
    const addUnit = (t, reason) => {
      if (!t || queued.has(t.id) || mastered(t)) return;
      const pieces = ['theory', 'lab', 'questions'].filter(k => !doneBefore.has(k + ':' + t.id) && (k !== 'lab' || t.hasLab !== false));
      if (!pieces.length) return;
      queued.add(t.id); units.push({topic: t, reason, pieces});
    };
    const visit = (t, depth, chosenTitle, trail) => {
      if (!t || depth > 1 || trail.has(t.id)) return;
      trail.add(t.id);
      for (const pid of Array.isArray(t.prerequisites) ? t.prerequisites : []) {
        const p = byId.get(pid);
        if (p && !mastered(p)) visit(p, depth + 1, chosenTitle, trail);
      }
      addUnit(t, depth === 0 ? 'Você escolheu aprender este assunto.' : 'Base necessária para “' + chosenTitle + '”.');
    };
    for (const id of prefs.topics) visit(byId.get(id), 0, byId.get(id)?.title || '', new Set());

    // 3. Then the adaptive route and the catalog sequence in the chosen subjects.
    for (const item of Array.isArray(src.routeItems) ? src.routeItems : []) {
      const t = byId.get(item?.topicId);
      if (t && subjectOK(t) && goalOK(t) && ['continue', 'foundation', 'next'].includes(item.kind))
        addUnit(t, item.kind === 'continue' ? 'Continuação do que você já começou.' : 'Próximo passo sugerido pelo roteiro.');
    }
    const ordered = catalog.filter(t => subjectOK(t) && goalOK(t) && !mastered(t))
      .sort((a, b) => (a.levelRank ?? 1) - (b.levelRank ?? 1) || (a.order || 0) - (b.order || 0));
    const perSubject = new Map();
    for (const t of ordered) {
      const n = perSubject.get(t.subject) || 0;
      if (n >= 6 || units.length >= 40) continue;
      perSubject.set(t.subject, n + 1); addUnit(t, 'Sequência do catálogo nas disciplinas escolhidas.');
    }

    // 4. Distribute atomic blocks over the next seven days.
    const days = [], recalls = new Map();
    let reviewIndex = 0, unitIndex = 0, pieceIndex = 0;
    const mk = (date, kind, t, extra = {}) => {
      const key = kind + ':' + t.id;
      return {key, date, kind, label: KINDS[kind].label, minutes: KINDS[kind].minutes, topicId: t.id,
        title: t.title, subject: t.subject, module: t.module || '', done: date === today && doneToday.has(key), ...extra};
    };
    for (let i = 0; i < 7; i++) {
      const date = addDays(today, i), wd = weekday(date), study = prefs.days.includes(wd);
      const blocks = [];
      let left = study ? prefs.minutes : 0;
      if (study) {
        for (const r of recalls.get(date) || []) if (left >= KINDS.recall.minutes) {blocks.push(mk(date, 'recall', r, {reason: 'Revisão espaçada do que você estudou há dois dias.'})); left -= KINDS.recall.minutes;}
        let reviewBudget = Math.max(KINDS.review.minutes, Math.floor(prefs.minutes * 0.3));
        while (reviewIndex < reviews.length && left >= KINDS.review.minutes && reviewBudget >= KINDS.review.minutes) {
          const r = reviews[reviewIndex++];
          blocks.push(mk(date, 'review', r.topic, {reason: r.reason, questionId: r.questionId}));
          left -= KINDS.review.minutes; reviewBudget -= KINDS.review.minutes;
        }
        const learned = new Set();
        while (unitIndex < units.length) {
          const u = units[unitIndex], kind = u.pieces[pieceIndex], need = KINDS[kind].minutes;
          if (need > left) break;
          blocks.push(mk(date, kind, u.topic, {reason: u.reason}));
          left -= need; learned.add(u.topic);
          if (++pieceIndex >= u.pieces.length) {unitIndex++; pieceIndex = 0;}
        }
        // Anything learned today returns briefly two study days later.
        let target = date, steps = 0;
        while (learned.size && steps < 2) {target = addDays(target, 1); if (prefs.days.includes(weekday(target))) steps++; if (target > addDays(today, 13)) break;}
        if (learned.size && steps === 2) recalls.set(target, [...(recalls.get(target) || []), ...learned].slice(0, 2));
      }
      days.push({date, weekday: WEEKDAYS[wd], short: WEEKDAYS[wd].slice(0, 3), study, isToday: i === 0, blocks,
        minutes: blocks.reduce((s, b) => s + b.minutes, 0)});
    }
    const all = days.flatMap(d => d.blocks);
    return {
      prefs, days, today: days[0],
      week: {minutes: all.reduce((s, b) => s + b.minutes, 0), blocks: all.length, topics: new Set(all.map(b => b.topicId)).size},
      queueSize: reviews.length + units.length,
      remaining: Math.max(0, units.length - unitIndex) + Math.max(0, reviews.length - reviewIndex)
    };
  }

  function toggleDone(doneValue, today, key, value) {
    const done = normalizeDone(doneValue, today);
    if (!dateOK(today) || !/^(review|recall|theory|lab|questions):[a-zA-Z0-9_-]{1,100}$/.test(key)) return done;
    const list = new Set(done[today] || []);
    if (value) list.add(key); else list.delete(key);
    if (list.size) done[today] = [...list]; else delete done[today];
    return done;
  }

  return Object.freeze({normalizePrefs, normalizeDone, searchTopics, build, toggleDone,
    subjects: Object.freeze([...SUBJECTS]), goals: Object.freeze([...GOALS]), minutes: Object.freeze([...MINUTES]),
    weekdays: Object.freeze([...WEEKDAYS]), kinds: KINDS, maxTopics: MAX_TOPICS});
})();
