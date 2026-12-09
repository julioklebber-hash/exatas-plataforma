/* Explainable study suggestions. Pure: no DOM, storage, clock, or progress writes. */
window.ExatasStudyRoute = (() => {
  'use strict';
  const SUBJECTS = ['Matemática', 'Física', 'Química', 'Biologia'];
  const GOALS = ['ENEM', 'ENEM + Vestibulares', 'ITA/IME'];
  const LEVELS = ['Base (6º–9º ano)', 'Básico (Ensino Médio)', 'Intermediário', 'Avançado (ITA/IME)'];
  const STATUSES = ['Não iniciado', 'Estudando', 'Revisar', 'Dominado'];
  const text = (v, max = 700) => typeof v === 'string' ? v.trim().slice(0, max) : '';
  const object = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const validId = v => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(v);
  const number = (v, fallback = 0, max = 1000000) => {
    if (v === '' || v === null || v === undefined || typeof v === 'boolean' || typeof v === 'object') return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : fallback;
  };
  const whole = (v, fallback = 0, max = 1000000) => Math.floor(number(v, fallback, max));
  const dateOK = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    Number.isFinite(Date.parse(v + 'T12:00:00Z')) && new Date(v + 'T12:00:00Z').toISOString().slice(0,10) === v;
  const day = v => dateOK(v) ? v : '';
  const addDays = (v, n) => {
    if (!dateOK(v)) return '';
    const d = new Date(v + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return day(d.toISOString().slice(0,10));
  };
  const percent = n => Math.round(n * 100) + '%';
  const earliest = values => values.filter(Boolean).sort()[0] || '';

  function normalizePreferences(value) {
    const p = object(value);
    return {
      subject: SUBJECTS.includes(p.subject) ? p.subject : '',
      goal: GOALS.includes(p.goal) ? p.goal : '',
      limit: Math.max(1, Math.min(24, whole(p.limit, 8, 24) || 8))
    };
  }

  function build(input = {}) {
    const source = object(input), cfg = object(source.config), prefs = normalizePreferences(source.preferences);
    const today = day(source.today), records = object(source.questionRecords);
    const minimum = Math.max(1, whole(cfg.minExercicios, 10, 1000));
    const weakThreshold = number(cfg.limiteBaixo, 0.6, 1);
    const target = Math.max(weakThreshold, number(cfg.metaAcerto, 0.8, 1));
    const reviewDays = object(cfg.revisaoDias), seen = new Set(), topics = [];
    for (const [index, raw] of (Array.isArray(source.topics) ? source.topics : []).entries()) {
      const t = object(raw);
      if (!validId(t.id) || seen.has(t.id) || !SUBJECTS.includes(t.materia) || !text(t.topico)) continue;
      seen.add(t.id);
      const exerciseCount = whole(t.exercicios);
      const correctCount = number(t.acertos, NaN, exerciseCount);
      const level = text(t.nivel, 100), levelIndex = LEVELS.indexOf(level);
      const errors = (Array.isArray(t.erros) ? t.erros : []).filter(e => e && typeof e === 'object' &&
        text(e.desc) && !e.resolvedAt && !e.resolved && !e.resolvido);
      topics.push({
        id: t.id, subject: t.materia, title: text(t.topico), module: text(t.modulo), level,
        levelRank: levelIndex >= 0 ? levelIndex : 1, focus: text(t.foco, 100),
        order: number(t.num, index + 1), index,
        status: STATUSES.includes(t.status) ? t.status : 'Não iniciado',
        studyHours: number(t.horasEstudadas, 0, 100000), exerciseCount,
        recordedAccuracy: exerciseCount && Number.isFinite(correctCount) ? correctCount / exerciseCount : null,
        lastReview: day(t.ultimaRevisao), suppliedNextReview: day(t.proximaRevisao),
        unresolvedErrors: errors.length, errorQuestionIds: errors.map(e => e.questionId).filter(validId),
        questions: [], answered: [], wrong: [], due: [], recentKnown: 0, recentCorrect: 0
      });
    }
    const byId = new Map(topics.map(t => [t.id, t])), questionIds = new Set();
    for (const [index, raw] of (Array.isArray(source.questionBank) ? source.questionBank : []).entries()) {
      const q = object(raw), topic = byId.get(q.topicId);
      if (!topic || !validId(q.id) || questionIds.has(q.id)) continue;
      questionIds.add(q.id);
      const r = object(records[q.id]), attempts = whole(r.attempts);
      const item = {id: q.id, index, attempts, nextReview: attempts ? day(r.nextReview) : '',
        lastDay: attempts ? day(r.lastDay) : '', lastCorrect: attempts && typeof r.lastCorrect === 'boolean' ? r.lastCorrect : null};
      topic.questions.push(item);
      if (!attempts) continue;
      topic.answered.push(item);
      if (item.lastCorrect !== null) {topic.recentKnown++; if (item.lastCorrect) topic.recentCorrect++;}
      if (item.lastCorrect === false) topic.wrong.push(item);
      if (today && item.nextReview && item.nextReview <= today) topic.due.push(item);
    }

    for (const t of topics) {
      t.recentAccuracy = t.recentKnown ? t.recentCorrect / t.recentKnown : null;
      // First-answer totals remain unchanged. Three current question results can
      // demonstrate improvement without rewriting that original performance.
      t.useRecent = t.recentKnown >= 3;
      t.assessmentAccuracy = t.useRecent ? t.recentAccuracy : t.recordedAccuracy;
      t.lowAccuracy = t.assessmentAccuracy !== null && t.assessmentAccuracy < weakThreshold &&
        (t.useRecent || t.exerciseCount >= minimum);
      t.declaredReview = t.status === 'Revisar' && (!t.useRecent || t.recentAccuracy < target);
      t.hasErrors = t.wrong.length > 0 || t.unresolvedErrors > 0 || t.lowAccuracy || t.declaredReview;
      t.activity = t.studyHours > 0 || t.exerciseCount > 0 || t.answered.length > 0 || !!t.lastReview || t.unresolvedErrors > 0;
      t.history = t.activity;
      const accuracy = t.assessmentAccuracy;
      const intervalKey = accuracy === null ? 'semExercicios' : accuracy < weakThreshold ? 'baixo' : accuracy < target ? 'intermediario' : 'meta';
      const defaults = {semExercicios: 7, baixo: 3, intermediario: 7, meta: 30};
      const interval = Math.max(1, whole(reviewDays[intervalKey], defaults[intervalKey], 3650));
      // A computed date alone is not evidence that the learner ever reviewed.
      t.nextReview = t.lastReview ? t.suppliedNextReview || addDays(t.lastReview, interval) : '';
      t.topicDue = !!(today && t.nextReview && t.nextReview <= today);
      t.dueDate = earliest(t.due.map(q => q.nextReview).concat(t.topicDue ? [t.nextReview] : []));
      t.isDue = t.topicDue || t.due.length > 0;
      t.isOverdue = !!(today && t.dueDate && t.dueDate < today);
      // Three DISTINCT, current question results can release the next
      // recommendation. This is exploration readiness, never a mastery write.
      // Requiring a valid future review prevents stale or undated imports from
      // silently opening the next level of the catalog.
      t.practiceEvidence = today ? t.answered.filter(q => q.lastCorrect !== null && q.lastDay && q.lastDay <= today && q.nextReview && q.nextReview > today) : [];
      t.practiceAccuracy = t.practiceEvidence.length ? t.practiceEvidence.filter(q => q.lastCorrect).length / t.practiceEvidence.length : null;
      t.practiceReady = t.practiceEvidence.length >= 3 && t.practiceAccuracy >= target && !t.hasErrors && !t.isDue;
      t.isContinuing = t.activity && t.status !== 'Dominado' && !t.practiceReady;
      t.covered = (t.status === 'Dominado' || t.practiceReady) && !t.hasErrors;
    }

    // No implicit goal is read from config.provaAlvo, matrizPrioridade,
    // prioridade, isOpcional or the four seeded 'Estudando' statuses.
    const scope = topics.filter(t => (!prefs.subject || t.subject === prefs.subject) &&
      (!prefs.goal || prefs.goal === 'ITA/IME' || (t.levelRank < 3 && t.focus !== 'ITA/IME')));
    const frontiers = new Map(), foundationGaps = new Map();
    for (const subject of SUBJECTS) {
      const current = scope.filter(t => t.subject === subject);
      const unfinished = current.filter(t => !t.covered);
      frontiers.set(subject, unfinished.length ? Math.min(...unfinished.map(t => t.levelRank)) : Infinity);
      foundationGaps.set(subject, current.filter(t => t.levelRank <= 1 && !t.covered).length);
    }
    let heldTopics = 0;
    const candidates = [];
    for (const t of scope) {
      const reasons = [];
      let kind, label, rank, action;
      if (t.isDue) {
        kind = t.isOverdue ? 'overdue' : 'due'; label = t.isOverdue ? 'Revisão pendente' : 'Revisão de hoje'; rank = t.isOverdue ? 0 : 1; action = 'question';
        if (t.due.length) reasons.push(t.isOverdue && t.due.some(q=>q.nextReview < today) ? 'Há questão deste assunto com revisão vencida.' : t.due.length === 1 ? 'Uma questão deste assunto chegou ao momento de revisão.' : t.due.length + ' questões deste assunto chegaram ao momento de revisão.');
        if (t.topicDue) reasons.push(t.isOverdue ? 'A revisão calculada a partir do seu último registro está vencida.' : 'A revisão calculada a partir do seu último registro está prevista para hoje.');
      } else if (t.hasErrors) {
        kind = 'errors'; label = 'Reforço recomendado'; rank = 2; action = 'question';
      } else if (t.practiceReady && t.status !== 'Dominado') {
        kind = 'maintenance'; label = 'Prática em dia'; rank = 5; action = 'questions';
        reasons.push('Suas últimas respostas em ' + t.practiceEvidence.length + ' questões distintas atingem a meta configurada e as revisões estão em dia. Isso permite sugerir o próximo assunto; o status de domínio continua sob seu controle.');
      } else if (t.isContinuing) {
        kind = 'continue'; label = 'Continuar de onde parou'; rank = 3; action = 'questions';
        reasons.push('Você já registrou estudo ou respostas neste assunto. A próxima prática pode ajudar a verificar o que aprendeu.');
      } else if (t.status !== 'Dominado') {
        if (t.levelRank > frontiers.get(t.subject)) {heldTopics++; continue;}
        kind = t.levelRank <= 1 ? 'foundation' : 'next'; label = kind === 'foundation' ? 'Base a explorar' : 'Próximo assunto sugerido'; rank = 4; action = 'lab';
        reasons.push(kind === 'foundation' ? 'Este assunto está entre os próximos fundamentos da disciplina na sequência do catálogo. Ainda falta verificar sua aprendizagem nele.' : 'Os níveis anteriores têm domínio marcado ou prática suficiente registrada para sugerir esta exploração. Isso não altera o status dos seus assuntos.');
      } else {
        kind = 'maintenance'; label = 'Prática opcional'; rank = 5; action = 'questions';
        reasons.push('Este assunto está marcado como dominado e sem revisão pendente. Uma prática opcional permite conferir a retenção.');
      }
      if (t.wrong.length) reasons.push(t.wrong.length === 1 ? 'A última resposta de uma questão deste assunto está incorreta.' : 'As últimas respostas de ' + t.wrong.length + ' questões deste assunto estão incorretas.');
      if (t.unresolvedErrors) reasons.push(t.unresolvedErrors === 1 ? 'Há uma anotação ainda não revisada no seu caderno de erros.' : 'Há ' + t.unresolvedErrors + ' anotações ainda não revisadas no seu caderno de erros.');
      if (t.lowAccuracy) reasons.push(t.useRecent ? 'O acerto nas últimas respostas conhecidas é ' + percent(t.recentAccuracy) + '; vale retomar a explicação e testar outro exemplo.' : 'O acerto registrado é ' + percent(t.recordedAccuracy) + ' em ' + t.exerciseCount + ' exercícios; vale retomar a explicação e testar outro exemplo.');
      if (t.declaredReview && !t.wrong.length && !t.unresolvedErrors && !t.lowAccuracy) reasons.push('Este assunto está marcado para revisão no seu progresso.');
      const dueQuestions = [...t.due].sort((a,b) => a.nextReview.localeCompare(b.nextReview) || a.index-b.index);
      const question = dueQuestions[0] || t.wrong[0] || t.questions.find(q => t.errorQuestionIds.includes(q.id)) || t.questions.find(q => !q.attempts) ||
        [...t.questions].sort((a,b) => a.lastDay.localeCompare(b.lastDay) || a.index-b.index)[0];
      candidates.push({
        topicId: t.id, subject: t.subject, title: t.title, module: t.module, level: t.level,
        kind, label, rank, action: question ? action : 'lab', questionId: action === 'question' && question ? question.id : null,
        reason: reasons[0], reasons,
        metrics: {questionCount: t.questions.length, answeredQuestions: t.answered.length, dueQuestions: t.due.length,
          lastWrongQuestions: t.wrong.length, unresolvedErrors: t.unresolvedErrors, exerciseCount: t.exerciseCount,
          recordedAccuracy: t.recordedAccuracy, recentAccuracy: t.recentAccuracy, assessmentAccuracy: t.assessmentAccuracy,
          practiceReady: t.practiceReady, practiceEvidenceQuestions: t.practiceEvidence.length, practiceAccuracy: t.practiceAccuracy,
          studyHours: t.studyHours, lastReview: t.lastReview, nextReview: t.nextReview,
          foundationTopicsToCheck: foundationGaps.get(t.subject)},
        _date: t.dueDate, _level: t.levelRank, _order: t.order, _index: t.index
      });
    }
    const compare = (a,b) => a.rank-b.rank || (a.rank <= 1 ? a._date.localeCompare(b._date) : 0) || a._level-b._level || a._order-b._order || a._index-b._index;
    const groups = SUBJECTS.map(subject => ({subject,items:candidates.filter(t => t.subject === subject).sort(compare)}));
    const selected = [];
    // Each round contains at most one topic per discipline. Urgency determines
    // the order within that round; a large single-subject backlog cannot hide
    // every other selected discipline from a broad recommendation.
    while (selected.length < prefs.limit && groups.some(g => g.items.length)) {
      const round = groups.filter(g => g.items.length).map(g => g.items.shift()).sort(compare);
      for (const item of round) {if (selected.length >= prefs.limit) break; selected.push(item);}
    }
    const items = selected.map(({_date,_level,_order,_index,rank,...item}) => item);
    const historyTopics = scope.filter(t => t.history).length;
    const allMaintained = scope.length > 0 && scope.every(t => t.covered && !t.isDue);
    const basis = !scope.length ? {kind:'empty',title:'Nenhum assunto disponível nesta seleção',text:'Ajuste a matéria ou o objetivo para consultar outra parte do catálogo.'} :
      allMaintained ? {kind:'maintenance',title:'Seu progresso registrado está em dia',text:'Não há revisão pendente nesta seleção. As opções abaixo são práticas de manutenção; você decide se quer realizá-las.'} :
      historyTopics ? {kind:'history',title:'Sugestões a partir do seu progresso',text:'As recomendações consideram respostas recentes, revisões, erros registrados e estudo em andamento. Elas são recalculadas quando seu progresso muda.'} :
      {kind:'initial',title:'Um ponto de partida para conhecer sua base',text:'Ainda não há atividade registrada nesta seleção. Estes fundamentos são sugestões iniciais; explore um Lab ou responda questões para personalizar os próximos passos.'};
    return {
      version:1, mode:'suggestion', basis, preferences:prefs, items,
      // Topics already covered (mastered, or practice-ready without errors): the new panel's cycle bars read this.
      covered:topics.filter(t=>t.covered).map(t=>t.id),
      selectionPolicy:'Uma sugestão por matéria em cada rodada; revisões e erros têm prioridade. Pelo menos três questões distintas com acerto na meta e revisões em dia permitem sugerir novos assuntos, sem marcar domínio.',
      summary:{totalTopics:topics.length,scopeTopics:scope.length,totalCandidates:candidates.length,historyTopics,
        answeredQuestions:scope.reduce((sum,t)=>sum+t.answered.length,0),dueTopics:scope.filter(t=>t.isDue).length,
        dueQuestions:scope.reduce((sum,t)=>sum+t.due.length,0),wrongTopics:scope.filter(t=>t.hasErrors).length,
        inProgressTopics:scope.filter(t=>t.isContinuing).length,practiceReadyTopics:scope.filter(t=>t.practiceReady).length,heldTopics,
        dominatedTopics:scope.filter(t=>t.status==='Dominado').length,recommendations:items.length,
        subjectsCovered:new Set(items.map(t=>t.subject)).size,dateAvailable:!!today}
    };
  }
  return Object.freeze({build,normalizePreferences,subjects:Object.freeze([...SUBJECTS]),goals:Object.freeze([...GOALS])});
})();
