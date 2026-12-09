/* Gera os pedidos ao Gemini para as cenas 3D de Física, Química e Biologia.
   Lê o HTML integrado (labs, teoria) e escreve:
     catalogo_labs3d.json   tudo o que cada cena precisa saber, por assunto
     lotes/lote_NN_*.md      um pedido completo por lote, pronto para colar
   Uso, a partir de pkg_homolog:  node design/labs3d/gerar_lotes.js */
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..', '..');
const {makeContext} = require(path.join(ROOT, 'tests', 'dom_harness'));
const OUT = __dirname, LOTES = path.join(OUT, 'lotes');
const SUBJECTS = ['Física', 'Química', 'Biologia'];
const MAX_POR_LOTE = 6;

const html = fs.readFileSync(path.join(ROOT, 'Exatas_Labs_Questoes_Integradas.html'), 'utf8');
const h = makeContext(html); vm.createContext(h.ctx); let i = 0;
for (const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) vm.runInContext(m[1], h.ctx, {timeout: 30000, filename: 's' + i++});
const W = h.ctx.window, topics = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'topics.json'), 'utf8'));
const clip = (s, n) => {s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s;};

const catalogo = [];
for (const t of topics.filter(t => SUBJECTS.includes(t.materia))) {
  const lab = W.EXATAS_LABS[t.id], th = W.ExatasTheory.get(t.id) || {};
  const defaults = {}; (lab?.controls || []).forEach(c => {defaults[c.key] = c.value;});
  let exemplo = null;
  try {exemplo = lab?.compute ? JSON.parse(JSON.stringify(lab.compute(defaults))) : null;} catch {exemplo = null;}
  catalogo.push({
    id: t.id, materia: t.materia, modulo: t.modulo, nivel: t.nivel, numero: t.num, titulo: t.topico,
    cena3dAtual: !!W.EXATAS_SCENES3D[t.id],
    lab: lab ? {objetivo: lab.objective, ideia: lab.theory, formula: lab.formula, hipoteses: lab.assumptions,
      controles: (lab.controls || []).map(c => c.type === 'select'
        ? {key: c.key, rotulo: c.label, tipo: 'select', opcoes: c.options.map(o => ({value: o.value, rotulo: o.label})), padrao: c.value}
        : {key: c.key, rotulo: c.label, min: c.min, max: c.max, passo: c.step, padrao: c.value, unidade: c.unit || ''}),
      resultadoComPadrao: exemplo, desafio: lab.challenge || null} : null,
    teoria: {abertura: clip(th.lead, 400), objetivos: th.objectives || [], prerequisitos: th.prerequisites || [],
      secoes: (th.sections || []).map(s => ({titulo: s.title, resumo: clip((s.paragraphs || []).join(' '), 420)})),
      relacoes: (th.relations || []).map(r => clip(typeof r === 'string' ? r : [r.label, r.formula, r.expression, r.text].filter(Boolean).join(': '), 160)),
      erroComum: clip(typeof th.pitfall === 'string' ? th.pitfall : th.pitfall?.text, 300)}
  });
}
fs.writeFileSync(path.join(OUT, 'catalogo_labs3d.json'), JSON.stringify(catalogo, null, 1) + '\n');

// Lotes: mesma matéria e mesmo módulo, no máximo MAX_POR_LOTE assuntos.
const lotes = [];
for (const s of SUBJECTS) {
  const mods = [...new Set(catalogo.filter(c => c.materia === s).map(c => c.modulo))];
  for (const m of mods) {
    const list = catalogo.filter(c => c.materia === s && c.modulo === m);
    for (let k = 0; k < list.length; k += MAX_POR_LOTE) lotes.push({materia: s, modulo: m, itens: list.slice(k, k + MAX_POR_LOTE)});
  }
}
const contrato = fs.readFileSync(path.join(OUT, 'CONTRATO_3D.md'), 'utf8');
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
fs.rmSync(LOTES, {recursive: true, force: true}); fs.mkdirSync(LOTES, {recursive: true});
const indice = [];
lotes.forEach((l, k) => {
  const n = String(k + 1).padStart(2, '0'), nome = `lote_${n}_${slug(l.materia)}_${slug(l.modulo)}`;
  const ids = l.itens.map(x => x.id).join(', ');
  const lista = l.itens.map(x => `- \`${x.id}\`: ${x.titulo}${x.cena3dAtual ? ' (já tem cena 3D: refaça mais densa)' : ''}`).join('\n');
  const md = `# Lote ${n} de ${lotes.length}: ${l.materia}, ${l.modulo}\n\n` +
    `Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. ` +
    `Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto ` +
    `(controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.\n\n` +
    `Assuntos deste lote (${l.itens.length}):\n${lista}\n\n` +
    `Responda com exatamente dois blocos de código, nesta ordem:\n1. \`\`\`js com o arquivo \`${nome}.js\` (as cenas 3D);\n2. \`\`\`json com o arquivo \`${nome}.json\` (o conteúdo de apoio).\n` +
    `Não escreva nada fora dos dois blocos.\n\n---\n\n${contrato}\n\n---\n\n## Dados dos assuntos deste lote\n\n` +
    'Os controles abaixo já existem na plataforma: a sua cena recebe exatamente essas chaves em `p` e o resultado do cálculo em `r`.\n\n' +
    '```json\n' + JSON.stringify(l.itens, null, 1) + '\n```\n';
  fs.writeFileSync(path.join(LOTES, nome + '.md'), md);
  indice.push({lote: n, arquivo: `lotes/${nome}.md`, materia: l.materia, modulo: l.modulo, assuntos: l.itens.map(x => x.id), kb: Math.round(Buffer.byteLength(md) / 1024)});
});
fs.writeFileSync(path.join(OUT, 'indice_lotes.json'), JSON.stringify(indice, null, 1) + '\n');
const by = s => catalogo.filter(c => c.materia === s).length;
console.log(JSON.stringify({assuntos: catalogo.length, fisica: by('Física'), quimica: by('Química'), biologia: by('Biologia'),
  comCena3dHoje: catalogo.filter(c => c.cena3dAtual).length, semLab: catalogo.filter(c => !c.lab).length, lotes: lotes.length,
  maiorLoteKb: Math.max(...indice.map(x => x.kb))}));
