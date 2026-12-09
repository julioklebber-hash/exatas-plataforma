/* Ponte entre o protótipo do novo painel e o planejador real da plataforma
   (src/tutor_plan_core.js, window.ExatasTutorPlan). Puro: sem DOM, sem
   armazenamento e sem relógio; a data de hoje vem de quem chama.

   No navegador: carregue tutor_plan_core.js antes e use window.NPPlanBridge.
   No node (testes): require('./plan_bridge.js') e passe o planejador em `core`.

   Fluxo típico:
     const prefs = NPPlanBridge.profileToPrefs(S.profile);
     const plan  = NPPlanBridge.buildPlan({core: window.ExatasTutorPlan, topics: window.NP_TOPICS,
                     profile: S.profile, today: '2026-12-08', done: S.done, feedback: S.feedback});
     S.tasks = NPPlanBridge.tasksForDay(plan.today, {diagnosis: plan.needsDiagnosis, subject: S.profile.subject});
*/
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NPPlanBridge = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // XP e verbos do protótipo (app.js, KINDS). 'recall' do planejador aparece como revisão.
  const KINDS = {
    diag: {label: 'Nivelamento', verb: 'Fazer o diagnóstico', minutes: 15, xp: 50},
    review: {label: 'Revisão', verb: 'Revisar', minutes: 15, xp: 20},
    recall: {label: 'Revisão rápida', verb: 'Revisar rápido', minutes: 10, xp: 20, as: 'review'},
    theory: {label: 'Aula', verb: 'Estudar a aula', minutes: 20, xp: 30},
    lab: {label: 'Laboratório', verb: 'Experimentar no lab', minutes: 15, xp: 25},
    questions: {label: 'Questões', verb: 'Resolver questões', minutes: 15, xp: 40}
  };
  const SUBJECTS = ['Matemática', 'Física', 'Química', 'Biologia'];
  const LEVELS = ['Base (6º–9º ano)', 'Básico (Ensino Médio)', 'Intermediário', 'Avançado (ITA/IME)'];
  const GOALS = {'ENEM': 'ENEM', 'ENEM e vestibulares': 'ENEM + Vestibulares', 'ENEM + Vestibulares': 'ENEM + Vestibulares', 'ITA/IME': 'ITA/IME'};
  const DAYS = {'Segunda a sexta': [1, 2, 3, 4, 5], 'Todos os dias': [0, 1, 2, 3, 4, 5, 6], 'Só fins de semana': [0, 6]};
  const TOPIC_ID = /^t_[1-9]\d{0,2}$/;
  const DATE = /^\d{4}-\d{2}-\d{2}$/;
  const DIFFICULT = new Set(['difícil', 'dificil']);
  const fold = v => String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

  /* Respostas da conversa inicial → preferências do planejador. */
  function profileToPrefs(profile) {
    const p = profile && typeof profile === 'object' ? profile : {};
    const subjects = SUBJECTS.includes(p.subject) ? [p.subject] : [];   // 'Todas, alternando' → todas
    return {
      version: 1, configured: true, subjects, topics: [],
      goal: GOALS[p.goal] || '',
      minutes: [30, 45, 60, 90, 120, 180].includes(Number(p.minutes)) ? Number(p.minutes) : 60,
      days: (DAYS[p.days] || DAYS['Segunda a sexta']).slice(),
      wish: ''
    };
  }

  /* Catálogo no formato do planejador. Aceita o data.js do protótipo
     ({id, s, t, m, n, o}) ou o src/topics.json ({id, materia, topico, ...}). */
  function catalogFromTopics(topics, extra) {
    const more = extra && typeof extra === 'object' ? extra : {};
    return (Array.isArray(topics) ? topics : []).filter(t => t && TOPIC_ID.test(t.id)).map((t, index) => {
      const level = t.n || t.nivel || '', rank = LEVELS.indexOf(level), info = more[t.id] || {};
      return {
        id: t.id, subject: t.s || t.materia, title: t.t || t.topico, module: t.m || t.modulo || '',
        level, levelRank: rank >= 0 ? rank : 1, order: Number(t.o ?? t.num) || index + 1,
        status: info.status || t.status || 'Não iniciado',
        hasLab: info.hasLab === false ? false : undefined,
        prerequisites: Array.isArray(info.prerequisites) ? info.prerequisites : []
      };
    });
  }

  /* Tarefas concluídas → mapa de feitos do planejador: {'AAAA-MM-DD': ['kind:t_N', ...]}.
     Cada tarefa precisa de `date` (o dia em que foi feita). Diagnóstico não entra. */
  function doneFromTasks(tasks, done) {
    const out = {};
    for (const [day, keys] of Object.entries(done && typeof done === 'object' ? done : {}))
      if (DATE.test(day) && Array.isArray(keys)) out[day] = keys.slice();
    for (const t of Array.isArray(tasks) ? tasks : []) {
      if (!t || !t.done || !DATE.test(t.date || '') || !TOPIC_ID.test(t.topicId || '')) continue;
      const kind = t.planKind || t.kind;
      if (!['review', 'recall', 'theory', 'lab', 'questions'].includes(kind)) continue;
      const key = kind + ':' + t.topicId, list = out[t.date] || (out[t.date] = []);
      if (!list.includes(key)) list.push(key);
    }
    return out;
  }

  /* Respostas "Difícil" depois de uma tarefa → itens de reforço do planejador.
     feedback: [{date, topicId, feeling}]. O planejador põe o reforço no próximo
     dia de estudo e não repete depois que a revisão do tópico for feita. */
  function feedbackToRouteItems(feedback) {
    const seen = new Set(), items = [];
    for (const f of (Array.isArray(feedback) ? feedback : []).slice().reverse()) {
      if (!f || !TOPIC_ID.test(f.topicId || '') || !DIFFICULT.has(fold(f.feeling)) || seen.has(f.topicId)) continue;
      seen.add(f.topicId);
      items.push({kind: 'errors', topicId: f.topicId});
    }
    return items;
  }

  /* Monta o plano da semana com o planejador real. `core` é o ExatasTutorPlan. */
  function buildPlan({core, topics, profile, today, done, tasks, feedback, routeItems, extra} = {}) {
    if (!core || typeof core.build !== 'function') throw new Error('Carregue src/tutor_plan_core.js antes (window.ExatasTutorPlan).');
    if (!DATE.test(today || '')) throw new Error('Informe today como AAAA-MM-DD.');
    const doneMap = doneFromTasks(tasks, done);
    const plan = core.build({
      today, prefs: profileToPrefs(profile), catalog: catalogFromTopics(topics, extra), done: doneMap,
      routeItems: [...feedbackToRouteItems(feedback), ...(Array.isArray(routeItems) ? routeItems : [])]
    });
    // Sem nenhuma tarefa feita ainda: o primeiro dia começa pelo nivelamento.
    plan.needsDiagnosis = !Object.keys(doneMap).length && !(Array.isArray(tasks) && tasks.some(t => t && t.kind === 'diag' && t.done));
    return plan;
  }

  /* Um dia do plano → tarefas no formato do protótipo.
     options.diagnosis: põe o diagnóstico na frente e corta o resto para caber no tempo do dia.
     options.minutes: tempo do dia (padrão: soma do plano). */
  function tasksForDay(day, options = {}) {
    const blocks = day && Array.isArray(day.blocks) ? day.blocks : [];
    const date = day && DATE.test(day.date || '') ? day.date : '';
    const out = [];
    let left = Number(options.minutes) || blocks.reduce((s, b) => s + (b.minutes || 0), 0);
    if (options.diagnosis) {
      const subject = SUBJECTS.includes(options.subject) ? options.subject : '';
      out.push({id: 'diag:' + (date || 'hoje'), kind: 'diag', planKind: 'diag', topicId: '', date,
        title: subject ? `Diagnóstico de ${subject}` : 'Diagnóstico das quatro matérias', topic: '', subject: subject || 'Todas',
        minutes: KINDS.diag.minutes, xp: KINDS.diag.xp, done: false,
        reason: 'Primeiro dia: questões curtas para o tutor saber de onde você parte.'});
      left -= KINDS.diag.minutes;
    }
    for (const b of blocks) {
      const k = KINDS[b.kind];
      if (!k || !TOPIC_ID.test(b.topicId || '')) continue;
      if (b.minutes > left && out.length) continue;       // não cabe hoje; o planejador o põe adiante
      left -= b.minutes;
      out.push({id: b.key, kind: k.as || b.kind, planKind: b.kind, topicId: b.topicId, date,
        title: `${k.verb}: ${b.title}`, topic: b.title, subject: b.subject, minutes: b.minutes, xp: k.xp,
        done: !!b.done, reason: b.reason || ''});
    }
    return out;
  }

  /* Pedidos fixos da conversa ("Mais questões", "Um lab", "Só revisão hoje")
     reordenam as tarefas de hoje sem passar do tempo do dia. */
  function reshapeToday(tasks, request, minutes) {
    const list = (Array.isArray(tasks) ? tasks : []).slice();
    const want = {'Mais questões': 'questions', 'Um lab': 'lab', 'Só revisão hoje': 'review'}[request];
    if (!want) return list;
    if (want === 'review') return list.filter(t => t.kind === 'review' || t.kind === 'diag' || t.done);
    const first = list.filter(t => t.kind === want), rest = list.filter(t => t.kind !== want);
    let left = Number(minutes) || list.reduce((s, t) => s + (t.minutes || 0), 0);
    return [...rest.filter(t => t.done), ...first, ...rest.filter(t => !t.done)].filter(t => {
      if (t.done) return true;
      if (t.minutes > left) return false;
      left -= t.minutes; return true;
    });
  }

  return Object.freeze({KINDS, profileToPrefs, catalogFromTopics, doneFromTasks, feedbackToRouteItems,
    buildPlan, tasksForDay, reshapeToday});
});
