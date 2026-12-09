'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { makeContext } = require('./dom_harness');
const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const sha = text => crypto.createHash('sha256').update(text).digest('hex');
const plain = x => JSON.parse(JSON.stringify(x));
const original = read('src/platform_observatorio_original.html');
const correction = read('src/editorial_corrections.js');
const h = makeContext(original), w = h.ctx, d = h.document;
vm.createContext(w);
for (const script of original.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
  vm.runInContext(script[1], w, { timeout: 30000 });
}
vm.runInContext(read('src/compiled_content.js'), w);
const base = w.EXATAS_LABS.t_114;
const oldCompute = base.compute;
const controlsBefore = plain(base.controls);
const challengeBefore = plain(base.challenge);
const questionsBefore = JSON.stringify(w.EXATAS_QUESTIONS);
const extensionQuestionsBefore = JSON.stringify(w.TOPIC_EXTENSIONS.t_114.questions);
const storageBefore = JSON.stringify([...h.map.entries()]);
const mappingBefore = plain(w.LAB_QUESTION_IDS.t_114);
const unrelatedBefore = Object.fromEntries(Object.entries(w.EXATAS_LABS).filter(([id]) => id !== 't_114').map(([id, s]) => [id, { theory: s.theory, formula: s.formula, assumptions: s.assumptions, compute: s.compute }]));

vm.runInContext(correction, w);
const checks = [], check = (name, fn) => { fn(); checks.push({ name, passed: true }); };
let valid = 0, zero = 0, negative = 0;
const states = [];
check('490_control_combinations_keep_every_numerical_output', () => {
  for (let a = 2; a <= 8; a++) for (let c = 2; c <= 8; c++) for (let b = 1; b <= 10; b++) {
    const params = { A: 70, a, b, c }, expected = plain(oldCompute(params)), got = plain(base.compute(params));
    const expectedWithoutExplanation = { ...expected }, gotWithoutExplanation = { ...got };
    delete expectedWithoutExplanation.explanation;
    delete gotWithoutExplanation.explanation;
    assert.deepEqual(gotWithoutExplanation, expectedWithoutExplanation);
    const sideD = a + c - b;
    if (sideD > 0) {
      valid++;
      assert.match(got.explanation, /recíproca de Pitot/);
      assert.match(got.explanation, /realização convexa não degenerada/);
      assert.ok([a, b, c, sideD].every(v => v < 2 * (a + c) - v));
    } else {
      sideD === 0 ? zero++ : negative++;
      assert.match(got.explanation, /não há quadrilátero não degenerado/);
      assert.equal(got.metrics[1].value, 'Não positivo: candidato inválido');
    }
    states.push(params);
  }
  assert.equal(states.length, 490);
  assert.deepEqual({ valid, zero, negative }, { valid: 406, zero: 28, negative: 56 });
});
check('cyclic_angle_range_preserved', () => {
  for (let A = 30; A <= 150; A += 5) {
    const params = { A, a: 4, c: 6, b: 5 };
    assert.deepEqual(plain(base.compute(params).metrics), plain(oldCompute(params).metrics));
    assert.equal(base.compute(params).metrics[0].value, 180 - A);
  }
});
check('question_ids_answers_and_entire_bank_preserved', () => {
  assert.equal(JSON.stringify(w.EXATAS_QUESTIONS), questionsBefore);
  assert.equal(JSON.stringify(w.TOPIC_EXTENSIONS.t_114.questions), extensionQuestionsBefore);
  assert.deepEqual(plain(w.LAB_QUESTION_IDS.t_114), mappingBefore);
  assert.deepEqual(plain(base.challenge), challengeBefore);
  const expected = [['lab_t_114_challenge', 0, '180°.'], ['autor_t_114_conceito', 2, '68°'], ['autor_t_114_aplicacao', 0, '5']];
  assert.deepEqual(mappingBefore, expected.map(x => x[0]));
  for (const [id, answer, option] of expected) {
    const q = w.EXATAS_QUESTIONS.find(q => q.id === id);
    assert.equal(q.answer, answer);
    assert.equal(q.options[q.answer], option);
    assert.equal(q.version, 1);
  }
});
check('controls_storage_and_other_models_unchanged', () => {
  assert.deepEqual(plain(base.controls), controlsBefore);
  assert.equal(JSON.stringify([...h.map.entries()]), storageBefore);
  for (const [id, expected] of Object.entries(unrelatedBefore)) {
    const actual = w.EXATAS_LABS[id];
    for (const key of ['theory', 'formula', 'assumptions', 'compute']) assert.equal(actual[key], expected[key]);
  }
});
check('editorial_source_does_not_mutate_question_sources', () => {
  assert.ok(w.TOPIC_EXTENSIONS.t_114.sources.some(s => s.note.includes('10.1017/mag.2021.7')));
  assert.equal(JSON.stringify(w.EXATAS_QUESTIONS), questionsBefore);
});
check('overlay_is_idempotent', () => {
  const computeOnce = base.compute;
  const sourcesOnce = JSON.stringify(w.TOPIC_EXTENSIONS.t_114.sources);
  vm.runInContext(correction, w);
  assert.equal(base.compute, computeOnce);
  assert.equal(JSON.stringify(w.TOPIC_EXTENSIONS.t_114.sources), sourcesOnce);
  assert.equal(w.EXATAS_EDITORIAL_CORRECTIONS.t_114.questionsChanged, false);
});

assert.equal(w.LABS30.t_114, undefined, 'Original has no specialized t_114');
vm.runInContext(read('src/labs_expansion.js'), w, { timeout: 30000 });
const expanded = w.LABS30.t_114;
check('expanded_lesson_and_feedback_use_corrected_text', () => {
  assert.match(expanded.lesson[0].text, /necessária e suficiente/);
  assert.match(expanded.lesson[1].text, /Pitot e sua recíproca/);
  assert.match(expanded.lesson[2].text, /convexos não degenerados/);
  assert.equal(expanded.pitfall.title, 'Verifique as hipóteses de Pitot');
  assert.match(expanded.assumptions, /painéis são independentes/);
  assert.equal(expanded.questions.length, 3);
  assert.deepEqual(plain(expanded.questions.map(q => q.answer)), [0, 2, 0]);
  for (const params of states) {
    const output = expanded.compute(params);
    assert.deepEqual(plain(output.metrics), plain(oldCompute(params).metrics));
    assert.equal(output.explanation, base.compute(params).explanation);
    assert.equal(output.steps[1].text, base.theory);
    assert.equal(output.steps[1].formula, base.formula);
    assert.equal(output.steps[2].text, output.explanation);
  }
});
check('actual_legacy_reader_renders_revised_surfaces', () => {
  w.__openLab('t_114');
  d.getElementById('vTab_lesson').click();
  const lesson = d.getElementById('vPanel_lesson').textContent;
  assert.match(lesson, /necessária e suficiente/);
  assert.match(lesson, /Pitot e sua recíproca/);
  assert.match(lesson, /Verifique as hipóteses de Pitot/);
  assert.doesNotMatch(lesson, /exige outras compatibilidades/);
  d.getElementById('vTab_experiment').click();
  assert.match(d.getElementById('labsRoot').textContent, /recíproca de Pitot/);
  w.ExatasLabs.stop();
});

const baseline = JSON.parse(read('review/baseline_before_theory.json'));
const preservedFiles = ['src/platform_observatorio_original.html', 'src/content_math.json', 'Banco_Questoes_Exatas.json'];
check('archived_source_content_and_question_file_preserved', () => {
  for (const file of preservedFiles) assert.equal(sha(read(file)), baseline.files[file]);
});
const report = {
  status: 'passed',
  environment: 'Node.js VM with the original platform DOM harness, compiled content, editorial overlay and actual Labs expansion/reader; no browser layout assertion.',
  checks: checks.length,
  results: checks,
  numericalCombinations: states.length,
  branchCounts: { positive: valid, zero, negative },
  cyclicAngleCases: 25,
  canonicalQuestionsPreserved: 3,
  entireQuestionBankPreserved: true,
  noStoredProgressMutatedByOverlay: true,
  sourceSha256: sha(original),
  correctionSha256: sha(correction),
  archivedFiles: Object.fromEntries(preservedFiles.map(file => [file, sha(read(file))]))
};
fs.writeFileSync(path.join(ROOT, 'review/editorial_corrections_validation.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
