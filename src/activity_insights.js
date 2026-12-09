/* Read-only activity summaries. A question is activity, never invented study time. */
window.ExatasActivity = (() => {
  'use strict';
  const topics = new Map((window.EXATAS_TOPICS || []).map(t => [t.id, t]));
  const incorporated = window.EXATAS_QUESTIONS || [];
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const positive = value => { const n = Number(value); return Number.isFinite(n) && n > 0 ? n : 0; };
  const whole = value => Math.min(1000000, Math.floor(positive(value)));
  const instant = value => typeof value === 'string' && value.trim() && Number.isFinite(Date.parse(value)) ? Date.parse(value) : null;
  function dateOK(day) {
    if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
    const timestamp = Date.parse(day + 'T12:00:00Z');
    return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === day;
  }
  function localDay(at) {
    const timestamp = instant(at);
    if (timestamp === null) return '';
    const d = new Date(timestamp);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }
  function previousDay(day) {
    const d = new Date(day + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  }
  function summarize(input = {}) {
    const {studyLog = [], questions = {}, today} = object(input) ? input : {};
    if (!dateOK(today)) return {streak: 0, recent: [], activeDays: []};
    const state = object(questions) ? questions : {};
    const bank = new Map(incorporated.map(q => [q.id, q]));
    for (const q of Array.isArray(state.custom) ? state.custom : []) {
      if (object(q) && typeof q.id === 'string' && topics.has(q.topicId) && !bank.has(q.id)) bank.set(q.id, q);
    }
    const groups = new Map(), seenLogs = new Set();
    function group(topicId, day, at) {
      if (!topics.has(topicId) || !dateOK(day) || day > today) return null;
      const key = topicId + '|' + day;
      let g = groups.get(key);
      if (!g) {
        g = {topicId, subject: topics.get(topicId).materia, day, hours: 0, ids: new Set(), manualQuestions: 0, latest: null};
        groups.set(key, g);
      }
      const timestamp = instant(at);
      if (timestamp !== null && (g.latest === null || timestamp > g.latest)) g.latest = timestamp;
      return g;
    }
    function questionIdentity(log) {
      if (typeof log.questionId === 'string' && log.questionId) return log.questionId;
      if (typeof log.id !== 'string') return '';
      if (log.id.startsWith('question_bank_')) return log.id.slice('question_bank_'.length);
      const old = /^question_(t_\d+):(challenge|visual_[0-2])$/.exec(log.id);
      if (old) {
        const id = 'lab_' + old[1] + '_' + old[2];
        if (bank.get(id)?.topicId === log.topicId) return id;
      }
      return '';
    }
    for (const log of Array.isArray(studyLog) ? studyLog : []) {
      if (!object(log)) continue;
      const hours = positive(log.hours), count = whole(log.exercicios);
      if (!hours && !count) continue;
      const g = group(log.topicId, log.date, log.endedAt || log.recordedAt || log.at || log.startedAt);
      if (!g) continue;
      const key = typeof log.id === 'string' && log.id ? log.id + '|' + log.topicId + '|' + log.date : '';
      if (key && seenLogs.has(key)) continue;
      if (key) seenLogs.add(key);
      const sum = g.hours + hours;
      if (Number.isFinite(sum)) g.hours = sum;
      if (count) {
        const id = questionIdentity(log);
        if (id) g.ids.add(id);
        else g.manualQuestions += count;
      }
    }
    for (const [id, record] of Object.entries(object(state.records) ? state.records : {})) {
      const q = bank.get(id);
      if (!q || !topics.has(q.topicId) || !object(record) || !whole(record.attempts)) continue;
      const latestAt = instant(record.lastAt), latestDay = dateOK(record.lastDay) ? record.lastDay : localDay(record.lastAt);
      const history = Array.isArray(record.history) ? record.history.slice(-Math.min(20, whole(record.attempts))) : [];
      for (const entry of history) {
        if (!object(entry) || typeof entry.correct !== 'boolean' || instant(entry.at) === null) continue;
        // The saved local day is authoritative for the latest answer, including midnight/zone boundaries.
        const day = latestAt !== null && instant(entry.at) === latestAt && latestDay ? latestDay : localDay(entry.at);
        const g = group(q.topicId, day, entry.at);
        if (g) g.ids.add(id);
      }
      // A migrated record without an actual timestamp may have an inferred lastDay: do not invent activity today.
      const datedAttempt = latestAt !== null || (record.lastOrigin !== 'legado' && dateOK(record.lastDay));
      if (datedAttempt && typeof record.lastCorrect === 'boolean') {
        const g = group(q.topicId, latestDay, record.lastAt);
        if (g) g.ids.add(id);
      }
    }
    const rows = [...groups.values()].filter(g => g.hours > 0 || g.ids.size || g.manualQuestions);
    const activeDays = [...new Set(rows.map(g => g.day))].sort((a, b) => b.localeCompare(a));
    const active = new Set(activeDays);
    let day = active.has(today) ? today : previousDay(today), streak = 0;
    while (active.has(day)) { streak++; day = previousDay(day); }
    const recent = rows.sort((a, b) => b.day.localeCompare(a.day) || (b.latest ?? -Infinity) - (a.latest ?? -Infinity) || a.topicId.localeCompare(b.topicId, undefined, {numeric: true})).slice(0, 4).map(g => {
      const count = g.ids.size + g.manualQuestions;
      return {topicId: g.topicId, subject: g.subject, day: g.day, hours: g.hours, questions: count, kind: g.hours > 0 ? (count ? 'mixed' : 'time') : 'questions'};
    });
    return {streak, recent, activeDays};
  }
  return Object.freeze({summarize});
})();
