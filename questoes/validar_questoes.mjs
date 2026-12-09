// Valida arquivos de questões de vestibular (formato em questoes/FORMATO.md).
// Uso: node questoes/validar_questoes.mjs questoes/enem/enem_2023.json [mais arquivos...]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const topicsRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/topics.json'), 'utf8'));
const topics = new Map((Array.isArray(topicsRaw) ? topicsRaw : topicsRaw.topics).map(t => [t.id, t]));
const existingIds = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'Banco_Questoes_Exatas.json'), 'utf8')).questions.map(q => q.id));
// ENEM usa as áreas; vestibulares tradicionais usam a matéria da questão.
const AREAS = {Natureza: ['Física', 'Química', 'Biologia'], 'Matemática': ['Matemática'], 'Física': ['Física'], 'Química': ['Química'], 'Biologia': ['Biologia']};
const LETRAS = 'ABCDE';
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
const txt = (v, min = 1) => typeof v === 'string' && v.trim().length >= min;

let falhou = false;
const seen = new Set();
const arquivos = process.argv.slice(2);
if (!arquivos.length) {console.error('Uso: node questoes/validar_questoes.mjs <arquivo.json> [...]'); process.exit(2);}

for (const arq of arquivos) {
  const erros = [], avisos = [];
  const err = (q, m) => erros.push(`${q ? q.id || '#' + q.numero : 'prova'}: ${m}`);
  const warn = (q, m) => avisos.push(`${q ? q.id || '#' + q.numero : 'prova'}: ${m}`);
  let prova;
  try {prova = JSON.parse(fs.readFileSync(arq, 'utf8'));} catch (e) {console.log(`✗ ${arq}: JSON inválido (${e.message})`); falhou = true; continue;}

  for (const k of ['banca', 'orgao', 'caderno', 'fonte']) if (!txt(prova[k])) err(null, `campo "${k}" ausente`);
  if (!Number.isInteger(prova.ano) || prova.ano < 1990 || prova.ano > 2100) err(null, 'ano inválido');
  if (prova.alternativas !== undefined && ![4, 5].includes(prova.alternativas)) err(null, 'alternativas deve ser 4 ou 5');
  if (!txt(prova.fase)) err(null, 'campo "fase" ausente (ex.: "1ª fase" ou "regular")');
  if (!Array.isArray(prova.questoes) || !prova.questoes.length) err(null, 'sem questões');
  const banca = norm(prova.banca).replace(/\s/g, '');
  const gabPath = path.join(ROOT, 'questoes', banca, 'gabaritos', `${prova.ano}.json`);
  let gab = null;
  if (fs.existsSync(gabPath)) {
    gab = JSON.parse(fs.readFileSync(gabPath, 'utf8'));
    if (gab.caderno && prova.caderno && norm(gab.caderno) !== norm(prova.caderno)) err(null, `caderno da prova (${prova.caderno}) difere do gabarito (${gab.caderno})`);
  } else err(null, `gabarito não encontrado: ${path.relative(ROOT, gabPath)}`);

  const omitidas = new Set((prova.omitidas || []).map(o => o.numero));
  const outras = new Set(Array.isArray(prova.outrasMaterias) ? prova.outrasMaterias : []);
  for (const o of prova.omitidas || []) if (!txt(o.motivo, 3)) err(null, `omitida ${o.numero} sem motivo`);

  for (const q of prova.questoes || []) {
    const id = `${banca}_${prova.ano}_q${q.numero}`;
    if (q.id !== id) err(q, `id deve ser "${id}"`);
    if (seen.has(q.id) || existingIds.has(q.id)) err(q, 'id repetido');
    seen.add(q.id);
    if (omitidas.has(q.numero)) err(q, 'está nas omitidas e nas questões');
    if (outras.has(q.numero)) err(q, 'está em outrasMaterias e nas questões');
    if (!Number.isInteger(q.numero)) err(q, 'numero inválido');
    if (banca === 'enem' && Number.isInteger(q.numero)) {
      const area = q.numero >= 136 ? 'Matemática' : q.numero >= 91 ? 'Natureza' : null;
      if (area && q.area !== area) err(q, `área deve ser "${area}" para a questão ${q.numero}`);
    }
    if (!AREAS[q.area]) err(q, 'area deve ser Natureza, Matemática, Física, Química ou Biologia');
    if (banca !== 'enem' && q.area === 'Natureza') err(q, 'fora do ENEM, use a matéria (Física, Química ou Biologia) em area');
    const t = topics.get(q.topicId);
    if (!t) err(q, `topicId inexistente: ${q.topicId}`);
    else if (AREAS[q.area] && !AREAS[q.area].includes(t.materia)) err(q, `assunto ${q.topicId} é de ${t.materia}, não combina com ${q.area}`);
    if (q.kind !== 'choice') err(q, 'kind deve ser "choice"');
    if (!txt(q.stem, 10)) err(q, 'stem vazio ou curto');
    if (typeof q.context !== 'string') err(q, 'context deve ser texto (pode ser vazio)');
    const nOpt = Number.isInteger(prova.alternativas) ? prova.alternativas : 5;
    if (!Array.isArray(q.options) || q.options.length !== nOpt || q.options.some(o => !txt(o))) err(q, `precisa de ${nOpt} alternativas preenchidas`);
    else {
      if (new Set(q.options.map(norm)).size !== nOpt) err(q, 'alternativas repetidas');
      if (q.options.some(o => /^\s*\(?[A-E][).:-]\s/.test(o))) warn(q, 'alternativa começa com a letra; tire "A)" etc.');
    }
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= nOpt) err(q, `answer deve ser 0–${nOpt - 1}`);
    const oficial = gab?.respostas?.[String(q.numero)];
    if (gab && !oficial) err(q, 'número ausente no gabarito');
    else if (gab && /^[A-E]$/.test(oficial) && LETRAS[q.answer] !== oficial) err(q, `resposta ${LETRAS[q.answer]} diverge do gabarito oficial (${oficial})`);
    else if (gab && oficial && !/^[A-E]$/.test(oficial)) err(q, `gabarito marca "${oficial}" (anulada?): mova para omitidas`);
    if (q.difficulty !== 'Vestibular') err(q, 'difficulty deve ser "Vestibular"');
    for (const k of ['skill', 'hint', 'explanation']) if (!txt(q[k], 15)) err(q, `${k} vazio ou curto`);
    if (!Array.isArray(q.steps) || q.steps.length < 2 || q.steps.length > 6 || q.steps.some(s => !txt(s, 8))) err(q, 'steps: 2 a 6 passos');
    if (!Array.isArray(q.feedback) || q.feedback.length !== nOpt || q.feedback.some(f => !txt(f, 8))) err(q, `feedback: ${nOpt} frases, uma por alternativa`);
    if (txt(q.hint) && Array.isArray(q.options) && Number.isInteger(q.answer) && q.options[q.answer] && norm(q.hint).includes(norm(q.options[q.answer])) && norm(q.options[q.answer]).length > 3) warn(q, 'a pista parece conter a resposta');
    if (txt(q.explanation) && norm(q.explanation) === norm(q.stem)) err(q, 'explicação igual ao enunciado');
    if (typeof q.thirdParty !== 'boolean') err(q, 'thirdParty deve ser true ou false');
    if (q.thirdParty && !txt(q.thirdPartyNote, 5)) err(q, 'thirdParty sem thirdPartyNote');
    if (!txt(q.origin) || !q.origin.includes(String(prova.ano))) err(q, 'origin deve citar banca, ano e número');
    if (!Array.isArray(q.figures)) err(q, 'figures deve ser lista (pode ser vazia)');
    for (const f of q.figures || []) {
      const p = path.join(ROOT, f.file || '');
      if (!f.file || !fs.existsSync(p)) {err(q, `figura não encontrada: ${f.file}`); continue;}
      if (!/\.png$/i.test(f.file)) err(q, 'figura deve ser PNG');
      if (!path.basename(f.file).startsWith(q.id + '_')) warn(q, `nome da figura deve começar com ${q.id}_`);
      const kb = fs.statSync(p).size / 1024; if (kb > 300) err(q, `figura com ${kb.toFixed(0)} KB (máx. 300)`);
      if (!txt(f.alt, 10)) err(q, 'figura sem descrição (alt)');
      if (!/^(context|stem|option:[0-4])$/.test(f.where || '') || (/^option:/.test(f.where) && Number(f.where.slice(7)) >= nOpt)) err(q, 'figure.where inválido');
    }
    if (/\b(figura|gráfico|imagem|tabela|esquema|ilustra)/i.test((q.context || '') + q.stem) && !(q.figures || []).length) warn(q, 'o texto cita figura/gráfico/tabela, mas não há figura');
  }
  if (gab) {
    const nums = new Set((prova.questoes || []).map(q => q.numero));
    const faltando = Object.keys(gab.respostas || {}).map(Number).filter(n => !nums.has(n) && !omitidas.has(n) && !outras.has(n)
      && (banca !== 'enem' || n >= 91));
    if (faltando.length) warn(null, `${faltando.length} questão(ões) do gabarito sem extração nem omissão: ${faltando.slice(0, 12).join(', ')}${faltando.length > 12 ? '…' : ''}`);
  }
  const n = (prova.questoes || []).length;
  const status = erros.length ? '✗ reprovado' : avisos.length ? '✓ aprovado com avisos' : '✓ aprovado';
  console.log(`${path.relative(ROOT, path.resolve(arq))}: ${status} · ${n} questões · ${erros.length} erros · ${avisos.length} avisos`);
  for (const e of erros.slice(0, 60)) console.log('  ERRO  ' + e);
  for (const a of avisos.slice(0, 40)) console.log('  aviso ' + a);
  if (erros.length) falhou = true;
}
process.exit(falhou ? 1 : 0);
