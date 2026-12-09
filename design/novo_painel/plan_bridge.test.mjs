// node --test design/novo_painel/plan_bridge.test.mjs
// Usa o planejador real (src/tutor_plan_core.js) e o catálogo do protótipo (data.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const B = createRequire(import.meta.url)('./plan_bridge.js');
const sandbox = {window: {}};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src', 'tutor_plan_core.js'), 'utf8'), sandbox);
vm.runInNewContext(fs.readFileSync(path.join(HERE, 'data.js'), 'utf8'), sandbox);
const core = sandbox.window.ExatasTutorPlan, TOPICS = sandbox.window.NP_TOPICS;
const byId = new Map(TOPICS.map(t => [t.id, t]));
const MONDAY = '2026-12-07';
const profile = (over = {}) => ({goal: 'ENEM', minutes: 60, days: 'Segunda a sexta', subject: 'Matemática', ...over});

test('as respostas da conversa inicial viram preferências válidas do planejador', () => {
  const p = B.profileToPrefs(profile({goal: 'ENEM e vestibulares', days: 'Só fins de semana', subject: 'Todas, alternando', minutes: 90}));
  assert.equal(p.goal, 'ENEM + Vestibulares');
  assert.deepEqual(p.days, [0, 6]);
  assert.deepEqual(p.subjects, []);
  assert.equal(p.minutes, 90);
  // O planejador aceita sem trocar nada.
  assert.equal(JSON.stringify(core.normalizePrefs(p)), JSON.stringify(p));   // objetos de outro contexto do vm
});

test('o catálogo do protótipo cobre os 321 tópicos com os níveis certos', () => {
  const cat = B.catalogFromTopics(TOPICS);
  assert.equal(cat.length, 321);
  assert.equal(cat.filter(t => t.levelRank === 0).length, 36);
  assert.equal(cat.filter(t => t.levelRank === 3).length, 65);
  assert.ok(cat.every(t => /^t_[1-9]\d{0,2}$/.test(t.id) && t.title && ['Matemática', 'Física', 'Química', 'Biologia'].includes(t.subject)));
});

test('aluno novo: diagnóstico primeiro e o dia cabe no tempo escolhido', () => {
  for (const minutes of [30, 45, 60, 90, 120]) {
    const plan = B.buildPlan({core, topics: TOPICS, profile: profile({minutes}), today: MONDAY});
    assert.equal(plan.needsDiagnosis, true);
    const tasks = B.tasksForDay(plan.today, {diagnosis: true, subject: 'Matemática', minutes});
    assert.equal(tasks[0].kind, 'diag');
    assert.ok(tasks.reduce((s, t) => s + t.minutes, 0) <= minutes, `cabe em ${minutes} min`);
    for (const t of tasks.slice(1)) {
      assert.match(t.topicId, /^t_[1-9]\d{0,2}$/);
      assert.equal(byId.get(t.topicId).s, 'Matemática');
      assert.ok(t.xp > 0 && t.title.includes(byId.get(t.topicId).t));
    }
  }
});

test('ENEM em Matemática começa pela base do fundamental (ciclo Nivelamento) e nunca traz ITA/IME', () => {
  const plan = B.buildPlan({core, topics: TOPICS, profile: profile({minutes: 120}), today: MONDAY});
  const week = plan.days.flatMap(d => d.blocks);
  assert.equal(byId.get(week[0].topicId).c, 'nivelamento');
  assert.ok(week.every(b => byId.get(b.topicId).n !== 'Avançado (ITA/IME)'));
});

test('"Todas, alternando" põe mais de uma matéria na semana', () => {
  const plan = B.buildPlan({core, topics: TOPICS, profile: profile({subject: 'Todas, alternando', minutes: 120}), today: MONDAY});
  const subjects = new Set(plan.days.flatMap(d => d.blocks).map(b => byId.get(b.topicId).s));
  assert.ok(subjects.size >= 2, [...subjects].join(', '));
});

test('dias de estudo respeitam a resposta (só fins de semana)', () => {
  const plan = B.buildPlan({core, topics: TOPICS, profile: profile({days: 'Só fins de semana'}), today: MONDAY});
  for (const d of plan.days) assert.equal(d.blocks.length > 0, ['Sábado', 'Domingo'].includes(d.weekday), d.date);
});

test('tarefas feitas não voltam no dia seguinte e o diagnóstico sai do plano', () => {
  const p = profile();
  const day1 = B.buildPlan({core, topics: TOPICS, profile: p, today: MONDAY});
  const tasks = B.tasksForDay(day1.today, {diagnosis: true, subject: 'Matemática', minutes: 60}).map(t => ({...t, done: true}));
  const day2 = B.buildPlan({core, topics: TOPICS, profile: p, today: '2026-12-08', tasks});
  assert.equal(day2.needsDiagnosis, false);
  const doneKeys = new Set(tasks.filter(t => t.kind !== 'diag').map(t => t.id));
  for (const b of day2.today.blocks) assert.ok(!doneKeys.has(b.key) || b.kind === 'recall', b.key);
});

test('"Difícil" vira reforço no próximo dia e sai depois que a revisão é feita', () => {
  const p = profile();
  const day1 = B.buildPlan({core, topics: TOPICS, profile: p, today: MONDAY});
  const tasks = B.tasksForDay(day1.today, {minutes: 60}).map(t => ({...t, done: true}));
  const hard = tasks.find(t => t.kind === 'theory');
  const feedback = [{date: MONDAY, topicId: hard.topicId, feeling: 'Difícil'}];
  const day2 = B.buildPlan({core, topics: TOPICS, profile: p, today: '2026-12-08', tasks, feedback});
  const first = day2.today.blocks[0];
  assert.equal(first.kind, 'review');
  assert.equal(first.topicId, hard.topicId);
  assert.match(first.reason, /Reforço/);
  // Revisão feita: o reforço não se repete.
  const after = [...tasks, ...B.tasksForDay(day2.today, {minutes: 60}).filter(t => t.kind === 'review').map(t => ({...t, done: true}))];
  const day3 = B.buildPlan({core, topics: TOPICS, profile: p, today: '2026-12-09', tasks: after, feedback});
  assert.ok(!day3.today.blocks.some(b => b.kind === 'review' && b.topicId === hard.topicId && /Reforço/.test(b.reason)));
});

test('"Fácil" e "No ponto" não criam reforço; ids inválidos são ignorados', () => {
  const items = B.feedbackToRouteItems([
    {topicId: 't_5', feeling: 'Fácil'}, {topicId: 't_6', feeling: 'No ponto'}, {topicId: 'x', feeling: 'Difícil'},
    {topicId: 't_7', feeling: 'dificil'}, {topicId: 't_7', feeling: 'Difícil'}]);
  assert.deepEqual(items, [{kind: 'errors', topicId: 't_7'}]);
});

test('pedidos fixos da conversa reorganizam o dia sem passar do tempo', () => {
  const plan = B.buildPlan({core, topics: TOPICS, profile: profile({minutes: 60}), today: MONDAY});
  const tasks = B.tasksForDay(plan.today, {minutes: 60});
  const more = B.reshapeToday(tasks, 'Mais questões', 60);
  assert.equal(more.find(t => !t.done).kind, 'questions');
  assert.ok(more.reduce((s, t) => s + t.minutes, 0) <= 60);
  assert.ok(B.reshapeToday(tasks, 'Só revisão hoje', 60).every(t => t.kind === 'review' || t.kind === 'diag' || t.done));
  assert.deepEqual(B.reshapeToday(tasks, 'outra coisa', 60), tasks);
});
