'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const topics = JSON.parse(fs.readFileSync(path.join(root, 'src/topics.json'), 'utf8'));
const bank = JSON.parse(fs.readFileSync(path.join(root, 'Banco_Questoes_Exatas.json'), 'utf8')).questions;
const ctx = {window: {EXATAS_TOPICS: topics, EXATAS_QUESTIONS: bank}};
vm.createContext(ctx);
for (const name of ['questions_core.js', 'activity_insights.js']) vm.runInContext(fs.readFileSync(path.join(root, 'src', name), 'utf8'), ctx);
const C = ctx.window.ExatasQuestionCore, A = ctx.window.ExatasActivity;
const checks = [], today = '2026-12-07', q = bank.find(q => q.id === 'autor_t_260_conceito');
const plain = value => JSON.parse(JSON.stringify(value));
const check = (name, run) => { run(); checks.push(name); };
const attempt = (state, question = q, day = today, at = day + 'T15:00:00.000Z', answer = question.answer) => C.recordAttempt(state, question.id, answer, {day, at});
const credit = (question = q, date = today) => ({id: 'question_bank_' + question.id, topicId: question.topicId, materia: C.topicMap.get(question.topicId).materia, date, hours: 0, exercicios: 1, questionId: question.id, recordedAt: date + 'T15:00:00.000Z'});

check('Empty or invalid inputs produce no activity and never read an implicit current day', () => {
  for (const input of [undefined, null, [], '', {}, {today: '2026-02-30'}, {today, studyLog: null, questions: null}]) assert.deepEqual(plain(A.summarize(input)), {streak: 0, recent: [], activeDays: []});
});
check('Notes, favorites, a view and a pending session are not attempts', () => {
  const s = C.normalizeState(); C.ensure(s, q.id).notes = 'Um raciocínio'; s.records[q.id].favorite = true; s.records[q.id].lastDay = today;
  s.active = {ids: [q.id], responses: {}, startedAt: today + 'T12:00:00.000Z'};
  assert.equal(A.summarize({questions: s, today}).streak, 0);
  s.records[q.id].history = [{at: today + 'T12:00:00.000Z', correct: true}];
  assert.equal(A.summarize({questions: s, today}).recent.length, 0);
});
check('A question is real activity with zero hours, deduplicated against its first-credit log', () => {
  const s = C.normalizeState(); attempt(s);
  const a = A.summarize({studyLog: [credit()], questions: s, today});
  assert.equal(a.streak, 1); assert.deepEqual(plain(a.activeDays), [today]);
  assert.deepEqual(plain(a.recent), [{topicId: q.topicId, subject: 'Biologia', day: today, hours: 0, questions: 1, kind: 'questions'}]);
});
check('Retries do not inflate distinct questions; a later review counts on its own day', () => {
  const s = C.normalizeState(); const bad = (q.answer + 1) % q.options.length;
  attempt(s, q, '2026-12-06', '2026-12-06T15:00:00.000Z', bad);
  attempt(s, q, '2026-12-06', '2026-12-06T15:02:00.000Z');
  attempt(s, q, today);
  const a = A.summarize({studyLog: [credit(q, '2026-12-06')], questions: s, today});
  assert.equal(a.streak, 2); assert.equal(a.recent.length, 2);
  assert.ok(a.recent.every(x => x.hours === 0 && x.questions === 1));
  assert.equal(s.records[q.id].firstCorrect, false); assert.equal(s.records[q.id].attempts, 3);
});
check('Actual time and different questions are grouped by topic and day without inventing time', () => {
  const s = C.normalizeState(), other = bank.find(x => x.topicId === q.topicId && x.id !== q.id);
  attempt(s); attempt(s, other, today, today + 'T16:00:00.000Z');
  const log = [{id: 'time_a', topicId: q.topicId, date: today, hours: 0.5, exercicios: 0}, {id: 'time_b', topicId: q.topicId, date: today, hours: 1, exercicios: 0}, credit()];
  const a = A.summarize({studyLog: log, questions: s, today});
  assert.equal(a.recent.length, 1); assert.equal(a.recent[0].hours, 1.5); assert.equal(a.recent[0].questions, 2); assert.equal(a.recent[0].kind, 'mixed');
});
check('The saved local day of the latest answer wins over a UTC midnight boundary', () => {
  const s = C.normalizeState(); attempt(s, q, today, '2026-12-08T01:00:00.000Z');
  const a = A.summarize({questions: s, today});
  assert.equal(a.streak, 1); assert.deepEqual(plain(a.activeDays), [today]);
});
check('Legacy records without an actual timestamp do not fabricate a current-day streak', () => {
  const s = C.normalizeState(); const r = C.ensure(s, q.id);
  Object.assign(r, {attempts: 1, lastCorrect: true, lastOrigin: 'legado', lastDay: today, lastAt: ''});
  assert.equal(A.summarize({questions: s, today}).recent.length, 0);
  r.lastAt = today + 'T15:00:00.000Z'; assert.equal(A.summarize({questions: s, today}).streak, 1);
});
check('Legacy Lab first-credit IDs and migrated question records identify the same question', () => {
  const old = bank.find(x => x.id === 'lab_t_1_visual_0'), s = C.normalizeState();
  attempt(s, old);
  const a = A.summarize({studyLog: [{id: 'question_t_1:visual_0', topicId: 't_1', date: today, hours: 0, exercicios: 1, source: 'lab'}], questions: s, today});
  assert.equal(a.recent[0].questions, 1);
});
check('Team questions use their canonical subject, and unknown records do not become activity', () => {
  const s = C.normalizeState(), custom = {...q, id: 'equipe_atividade_001'};
  const batch = C.importQuestions(s, [custom]); assert.equal(batch.valid, true); s.custom.push(...batch.accepted);
  attempt(s, batch.accepted[0]);
  s.records.unknown = {attempts: 100, lastCorrect: true, lastDay: today};
  const a = A.summarize({questions: s, today}); assert.equal(a.recent.length, 1); assert.equal(a.recent[0].subject, 'Biologia'); assert.equal(a.recent[0].questions, 1);
});
check('Dated manual history is preserved, and repeated identified log entries are counted once', () => {
  const log = {id: 'old_manual', topicId: 't_1', date: today, hours: 0.25, exercicios: 3};
  const a = A.summarize({studyLog: [log, {...log}], today});
  assert.equal(a.recent[0].hours, 0.25); assert.equal(a.recent[0].questions, 3); assert.equal(a.streak, 1);
});
check('Invalid, negative, unknown-topic and future entries cannot create activity', () => {
  const logs = [null, {topicId: 't_1', date: '2026-02-30', hours: 2}, {topicId: 'unknown', date: today, hours: 2}, {topicId: 't_1', date: '2026-12-08', hours: 2}, {topicId: 't_1', date: today, hours: -2, exercicios: -1}, {topicId: 't_1', date: today, hours: Infinity}];
  assert.equal(A.summarize({studyLog: logs, today}).recent.length, 0);
});
check('Consecutive activity can end yesterday; gaps and calendar boundaries are respected', () => {
  const log = days => days.map((date, i) => ({id: 'calendar_' + i, topicId: 't_1', date, hours: 1}));
  assert.equal(A.summarize({studyLog: log(['2026-12-06', '2026-12-05']), today}).streak, 2);
  assert.equal(A.summarize({studyLog: log(['2026-12-07', '2026-12-05']), today}).streak, 1);
  assert.equal(A.summarize({studyLog: log(['2026-12-05']), today}).streak, 0);
  assert.equal(A.summarize({studyLog: log(['2028-03-01', '2028-02-29', '2028-02-28']), today: '2028-03-01'}).streak, 3);
});
check('Recent activity is limited to four topic/day groups and follows known event times', () => {
  const logs = ['t_1', 't_2', 't_3', 't_4', 't_5'].map((topicId, i) => ({id: 'recent_' + i, topicId, date: today, hours: 1, endedAt: today + 'T' + (10 + i) + ':00:00.000Z'}));
  const a = A.summarize({studyLog: logs, today});
  assert.deepEqual(plain(a.recent.map(r => r.topicId)), ['t_5', 't_4', 't_3', 't_2']);
  assert.equal(a.activeDays.length, 1);
});
check('Summarizing does not mutate any question, log, curriculum record or input order', () => {
  const s = C.normalizeState(); attempt(s);
  const input = {questions: s, studyLog: [credit()], today}, before = JSON.stringify(input), bankBefore = JSON.stringify(bank), topicsBefore = JSON.stringify(topics);
  A.summarize(input); A.summarize(input);
  assert.equal(JSON.stringify(input), before); assert.equal(JSON.stringify(bank), bankBefore); assert.equal(JSON.stringify(topics), topicsBefore);
});

const report = {status: 'passed', environment: 'Node.js VM; pure read-only activity summaries tested with the actual question core and incorporated bank.', passed: checks.length, checks, errors: [], limits: ['Question history retains the latest 20 attempts per question; older review days without a retained event or study log are not reconstructed.', 'Dates in studyLog and latest lastDay are authoritative. Earlier question-history timestamps use the browser local day, as in the question core.', 'No browser layout assertions.']};
fs.writeFileSync(path.join(root, 'review/activity_insights_validation.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
