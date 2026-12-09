/* Gamificação local da plataforma Exatas + Labs (Fase 2).
   Calcula XP, nível, ofensiva, recorde, missões (Hoje / Semana) e conquistas
   a partir dos registros reais do estado local, sem inventar atividade e sem banco. */
window.ExatasGamificacao = (() => {
  'use strict';

  const XP = Object.freeze({
    questaoCerta: 10,
    questaoFeita: 3,
    labConcluido: 30,
    revisaoConceito: 5,
    missaoCompleta: 20
  });
  const XP_POR_NIVEL = 250;
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  const CONQUISTAS = Object.freeze([
    {id: 'primeira_questao', nome: 'Primeira questão', desc: 'Respondeu a primeira questão no banco.'},
    {id: 'sete_dias', nome: '7 dias seguidos', desc: 'Manteve 7 dias consecutivos de estudo.'},
    {id: 'dez_labs', nome: '10 Labs', desc: 'Concluiu 10 laboratórios interativos.'},
    {id: 'cem_questoes', nome: '100 questões', desc: 'Respondeu 100 questões na plataforma.'},
    {id: 'primeiro_simulado', nome: 'Primeiro simulado', desc: 'Concluiu o primeiro simulado no modo prova.'}
  ]);
  const CONQUISTA_IDS = new Set(CONQUISTAS.map(c => c.id));

  const whole = (v, min, max, fallback = 0) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  };
  // Dia no fuso do aluno: carimbos completos (ex.: "2026-12-09T23:30:00Z") viram a data local; datas puras ficam como estão.
  const localYmd = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const isoDay = s => {
    if (typeof s !== 'string' || !DATE_RE.test(s.slice(0, 10))) return '';
    if (s.length > 10) { const dt = new Date(s); if (Number.isFinite(dt.getTime())) return localYmd(dt); }
    return s.slice(0, 10);
  };
  const shiftDay = (ymd, delta) => {
    if (!DATE_RE.test(ymd)) return '';
    const [y, m, d] = ymd.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + delta));
    return dt.toISOString().slice(0, 10);
  };
  const mondayOf = ymd => {
    if (!DATE_RE.test(ymd)) return '';
    const [y, m, d] = ymd.split('-').map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    return shiftDay(ymd, dow === 0 ? -6 : 1 - dow);
  };

  function levelOf(xp) {
    return 1 + Math.floor(Math.max(0, whole(xp, 0, 1e9, 0)) / XP_POR_NIVEL);
  }

  function levelProgress(xp) {
    const total = whole(xp, 0, 1e9, 0);
    const nivel = levelOf(total);
    const noNivel = total % XP_POR_NIVEL;
    return {
      xp: total,
      nivel,
      noNivel,
      paraProximo: XP_POR_NIVEL,
      faltam: XP_POR_NIVEL - noNivel,
      pct: Math.round((noNivel / XP_POR_NIVEL) * 100)
    };
  }

  function normalize(raw) {
    const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const xp = whole(src.xp, 0, 1e9, 0);
    const ofensiva = whole(src.ofensiva, 0, 3650, 0);
    const recorde = Math.max(ofensiva, whole(src.recorde, 0, 3650, 0));
    const ultimoDia = isoDay(src.ultimoDia);
    const conquistas = [...new Set((Array.isArray(src.conquistas) ? src.conquistas : []).filter(id => CONQUISTA_IDS.has(id)))];
    return {
      version: 1,
      xp,
      nivel: levelOf(xp),
      ofensiva,
      recorde,
      ultimoDia,
      conquistas
    };
  }

  function collectStats(state, opts = {}) {
    const today = isoDay(opts.today) || localYmd(new Date());
    const monday = isoDay(opts.monday) || mondayOf(today);
    const prev = normalize(state && state.gamificacao);

    const qRecs = Object.values((state && state.questions && state.questions.records) || {}).filter(r => r && typeof r === 'object');
    let questoesFeitas = 0, questoesCertas = 0, questoesHoje = 0, questoesSemana = 0;
    const activeDays = new Set();

    for (const r of qRecs) {
      const att = whole(r.attempts, 0, 9999, 0);
      if (!att) continue;
      questoesFeitas++;
      if (r.correct === true || r.firstCorrect === true) questoesCertas++;
      const d = isoDay(r.lastAnsweredAt || r.firstAnsweredAt || r.answeredAt);
      if (d) {
        if (d <= today) activeDays.add(d);
        if (d === today) questoesHoje++;
        if (d >= monday && d <= today) questoesSemana++;
      }
    }

    const labRecs = Object.values((state && state.labs && state.labs.records) || {}).filter(r => r && typeof r === 'object');
    let labsConcluidos = 0, labsHoje = 0, labsSemana = 0;
    for (const r of labRecs) {
      if (r.completed === true) {
        labsConcluidos++;
        const d = isoDay(r.completedAt || r.firstExploredAt);
        if (d) {
          if (d <= today) activeDays.add(d);
          if (d === today) labsHoje++;
          if (d >= monday && d <= today) labsSemana++;
        }
      }
    }

    const epCards = Object.values((state && state.estudoPlus && state.estudoPlus.cards) || {}).filter(c => c && typeof c === 'object');
    let revisoesTotal = 0, revisoesHoje = 0, revisoesSemana = 0, revisoesPendentes = 0;
    for (const c of epCards) {
      revisoesTotal += whole(c.reps, 0, 9999, 0);
      const due = isoDay(c.due);
      if (due && due <= today) revisoesPendentes++;
      const last = isoDay(c.last);
      if (last) {
        if (last <= today) activeDays.add(last);
        if (last === today) revisoesHoje++;
        if (last >= monday && last <= today) revisoesSemana++;
      }
    }

    let minutosHoje = 0, minutosSemana = 0;
    for (const log of (state && Array.isArray(state.studyLog) ? state.studyLog : [])) {
      if (!log || typeof log !== 'object') continue;
      const d = isoDay(log.date);
      const h = Number(log.hours) || 0;
      const min = h > 0 ? Math.round(h * 60) : 0;
      if (d && (min > 0 || Number(log.exercicios) > 0)) {
        if (d <= today) activeDays.add(d);
        if (d === today) minutosHoje += min;
        if (d >= monday && d <= today) minutosSemana += min;
      }
    }

    const doneMap = (state && state.tutorPlan && state.tutorPlan.done && typeof state.tutorPlan.done === 'object') ? state.tutorPlan.done : {};
    let tarefasHojeFeitas = 0, tarefasLabHoje = 0, tarefasRevHoje = 0, tarefasQuestHoje = 0;
    for (const [d, keys] of Object.entries(doneMap)) {
      if (!DATE_RE.test(d) || !Array.isArray(keys) || !keys.length) continue;
      if (d <= today) activeDays.add(d);
      if (d === today) {
        tarefasHojeFeitas += keys.length;
        for (const k of keys) {
          const kind = String(k).split(':')[0];
          if (kind === 'lab') tarefasLabHoje++;
          if (kind === 'review') tarefasRevHoje++;
          if (kind === 'questions' || kind === 'diag') tarefasQuestHoje++;
        }
      }
    }
    const diagDay = isoDay(state && state.novoPainel && state.novoPainel.diag);
    if (diagDay && diagDay <= today) {
      activeDays.add(diagDay);
      if (diagDay === today) { tarefasHojeFeitas++; tarefasQuestHoje++; }
    }

    const examSessions = (state && state.questions && Array.isArray(state.questions.sessions) ? state.questions.sessions : [])
      .filter(s => s && s.exam === true && (s.finishedAt || Object.keys(s.responses || {}).length > 0)).length;
    const legacySims = Array.isArray(state && state.simulados) ? state.simulados.length : 0;
    const simuladosFeitos = examSessions + legacySims;

    // Ofensiva e recorde
    const sorted = [...activeDays].sort();
    const ultimoDia = sorted.length ? sorted[sorted.length - 1] : prev.ultimoDia;
    let ofensiva = 0;
    for (let d = activeDays.has(today) ? today : shiftDay(today, -1); d && activeDays.has(d); d = shiftDay(d, -1)) ofensiva++;
    let longest = 0, run = 0, ant = '';
    for (const d of sorted) {
      run = ant && shiftDay(ant, 1) === d ? run + 1 : 1;
      if (run > longest) longest = run;
      ant = d;
    }
    const npRec = whole(state && state.novoPainel && state.novoPainel.record, 0, 3650, 0);
    const recorde = Math.max(prev.recorde, npRec, longest, ofensiva);

    // Missões (Hoje e Semana) — alimentadas pelo plano do tutor e pelo Estudo+
    const planTasks = Array.isArray(opts.todayTasks) ? opts.todayTasks : [];
    const metaMinHoje = planTasks.length
      ? Math.max(15, planTasks.reduce((s, t) => s + (Number(t.minutes) || 0), 0))
      : Math.max(25, whole(state && state.tutorPlan && state.tutorPlan.prefs && state.tutorPlan.prefs.minutes, 15, 240, 25));
    const metaQuestHoje = Math.max(3, planTasks.filter(t => t.kind === 'questions' || t.kind === 'diag').length * 3 || 5);
    const metaLabHoje = Math.max(1, planTasks.filter(t => t.kind === 'lab').length || 1);
    const metaRevHoje = Math.max(1, revisoesPendentes + revisoesHoje);

    const progQuestHoje = Math.max(questoesHoje, tarefasQuestHoje * 3);
    const progLabHoje = Math.max(labsHoje, tarefasLabHoje);
    const progRevHoje = Math.max(revisoesHoje, tarefasRevHoje);
    const progMinHoje = minutosHoje + tarefasHojeFeitas * 15;

    const missoesHoje = [
      {id: 'm_q_hoje', titulo: 'Resolver questões', tipo: 'questoes', atual: Math.min(progQuestHoje, metaQuestHoje), meta: metaQuestHoje, unidade: 'questões', xp: XP.missaoCompleta, feita: progQuestHoje >= metaQuestHoje},
      {id: 'm_lab_hoje', titulo: 'Explorar ou concluir um Lab', tipo: 'labs', atual: Math.min(progLabHoje, metaLabHoje), meta: metaLabHoje, unidade: metaLabHoje === 1 ? 'Lab' : 'Labs', xp: XP.missaoCompleta, feita: progLabHoje >= metaLabHoje},
      {id: 'm_foco_hoje', titulo: 'Tempo de foco', tipo: 'foco', atual: Math.min(progMinHoje, metaMinHoje), meta: metaMinHoje, unidade: 'min', xp: XP.missaoCompleta, feita: progMinHoje >= metaMinHoje},
      {id: 'm_rev_hoje', titulo: 'Revisar conceitos', tipo: 'revisao', atual: Math.min(progRevHoje, metaRevHoje), meta: metaRevHoje, unidade: metaRevHoje === 1 ? 'conceito' : 'conceitos', xp: XP.missaoCompleta, feita: progRevHoje >= metaRevHoje}
    ];

    const horasMetaSem = whole(state && state.config && state.config.horasSemana, 1, 100, 10);
    const metaMinSem = Math.min(horasMetaSem * 60, 600);
    const missoesSemana = [
      {id: 'm_q_sem', titulo: 'Questões da semana', tipo: 'questoes', atual: Math.min(questoesSemana, 25), meta: 25, unidade: 'questões', xp: XP.missaoCompleta, feita: questoesSemana >= 25},
      {id: 'm_lab_sem', titulo: 'Laboratórios na semana', tipo: 'labs', atual: Math.min(labsSemana, 3), meta: 3, unidade: 'Labs', xp: XP.missaoCompleta, feita: labsSemana >= 3},
      {id: 'm_foco_sem', titulo: 'Tempo de estudo', tipo: 'foco', atual: Math.min(minutosSemana, metaMinSem), meta: metaMinSem, unidade: 'min', xp: XP.missaoCompleta, feita: minutosSemana >= metaMinSem},
      {id: 'm_rev_sem', titulo: 'Revisões de conceitos', tipo: 'revisao', atual: Math.min(revisoesSemana, 5), meta: 5, unidade: 'revisões', xp: XP.missaoCompleta, feita: revisoesSemana >= 5}
    ];

    const missoesDiaFeitas = missoesHoje.filter(m => m.feita).length;
    const questoesErradas = Math.max(0, questoesFeitas - questoesCertas);
    const xpCalculado =
      questoesCertas * XP.questaoCerta +
      questoesErradas * XP.questaoFeita +
      labsConcluidos * XP.labConcluido +
      revisoesTotal * XP.revisaoConceito +
      missoesDiaFeitas * XP.missaoCompleta;

    const xp = Math.max(prev.xp, xpCalculado);
    const nivel = levelOf(xp);

    const unlocked = new Set(prev.conquistas);
    if (questoesFeitas >= 1) unlocked.add('primeira_questao');
    if (ofensiva >= 7 || recorde >= 7) unlocked.add('sete_dias');
    if (labsConcluidos >= 10) unlocked.add('dez_labs');
    if (questoesFeitas >= 100) unlocked.add('cem_questoes');
    if (simuladosFeitos >= 1) unlocked.add('primeiro_simulado');

    const gamificacao = {
      version: 1,
      xp,
      nivel,
      ofensiva,
      recorde,
      ultimoDia,
      conquistas: CONQUISTAS.map(c => c.id).filter(id => unlocked.has(id))
    };

    const taxaAcerto = questoesFeitas ? Math.round((questoesCertas / questoesFeitas) * 100) : null;
    return {
      gamificacao,
      progresso: levelProgress(xp),
      metricas: {
        taxaAcerto,
        questoesFeitas,
        questoesCertas,
        labsConcluidos,
        revisoesTotal,
        revisoesPendentes,
        simuladosFeitos
      },
      missoes: {hoje: missoesHoje, semana: missoesSemana}
    };
  }

  function sync(state, opts = {}) {
    const res = collectStats(state, opts);
    if (state && typeof state === 'object') state.gamificacao = res.gamificacao;
    return res;
  }

  return Object.freeze({
    XP,
    XP_POR_NIVEL,
    CONQUISTAS,
    levelOf,
    levelProgress,
    normalize,
    collectStats,
    sync
  });
})();
