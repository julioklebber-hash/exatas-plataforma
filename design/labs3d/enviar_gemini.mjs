#!/usr/bin/env node
// Envia os lotes de design/labs3d/lotes/ ao Gemini e salva as respostas em respostas/.
//
// A chave NUNCA é gravada em disco nem impressa. Ela é lida assim:
//   1) da variável GEMINI_API_KEY, se já existir na sessão do terminal; ou
//   2) digitada no terminal, sem aparecer na tela.
//
// Uso (na pasta pkg_homolog):
//   node design/labs3d/enviar_gemini.mjs --lotes 1        (teste com um lote)
//   node design/labs3d/enviar_gemini.mjs                  (todos os que faltam)
//   node design/labs3d/enviar_gemini.mjs --lotes 2-10,15
//   node design/labs3d/enviar_gemini.mjs --refazer --lotes 7
//   node design/labs3d/enviar_gemini.mjs --listar-modelos
//   node design/labs3d/enviar_gemini.mjs --modelo gemini-2.5-pro
//
// O script não executa o código recebido: só o compila para checar a sintaxe.
// A validação completa (rodar as cenas) é feita depois, por outro script.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PASTA_RESP = path.join(AQUI, 'respostas');
const PASTA_BRUTAS = path.join(PASTA_RESP, 'brutas');
const RELATORIO = path.join(PASTA_RESP, 'relatorio_envio.json');
const API = (process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com').replace(/\/$/, '') + '/v1beta';

// ---------- argumentos ----------
function lerArgs(argv) {
  const a = {lotes: null, modelo: null, refazer: false, listar: false, pausa: 5, temperatura: 0.4, timeoutMin: 15};
  for (let i = 0; i < argv.length; i++) {
    const v = argv[i];
    if (v === '--lotes') a.lotes = argv[++i];
    else if (v === '--modelo') a.modelo = argv[++i];
    else if (v === '--refazer') a.refazer = true;
    else if (v === '--listar-modelos') a.listar = true;
    else if (v === '--pausa') a.pausa = Number(argv[++i]);
    else if (v === '--temperatura') a.temperatura = Number(argv[++i]);
    else if (v === '--timeout-min') a.timeoutMin = Number(argv[++i]);
    else if (v === '--ajuda' || v === '-h' || v === '--help') { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 17).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(0); }
    else { console.error(`Argumento desconhecido: ${v} (use --ajuda)`); process.exit(2); }
  }
  return a;
}

function faixaLotes(spec) {
  if (!spec) return null;
  const set = new Set();
  for (const parte of String(spec).split(',').map(s => s.trim()).filter(Boolean)) {
    const m = parte.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) { console.error(`--lotes inválido: "${parte}"`); process.exit(2); }
    const ini = Number(m[1]), fim = Number(m[2] || m[1]);
    for (let n = Math.min(ini, fim); n <= Math.max(ini, fim); n++) set.add(String(n).padStart(2, '0'));
  }
  return set;
}

// ---------- chave (oculta) ----------
function lerChaveOculta(pergunta) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    if (!stdin.isTTY) { reject(new Error('Rode o script num terminal (PowerShell) para digitar a chave.')); return; }
    process.stdout.write(pergunta);
    let valor = '';
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    const fim = (erro) => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener('data', aoDigitar);
      process.stdout.write('\n');
      if (erro) reject(erro); else resolve(valor.trim());
    };
    const aoDigitar = (texto) => {
      texto = texto.replace(/\u001b\[20[01]~/g, ''); // marcas de "colar" de alguns terminais
      for (const ch of texto) {
        if (ch === '\r' || ch === '\n') return fim();
        if (ch === '\u0003') return fim(new Error('Cancelado.'));
        if (ch === '\u0008' || ch === '\u007f') { valor = valor.slice(0, -1); continue; }
        if (ch >= ' ') valor += ch;
      }
    };
    stdin.on('data', aoDigitar);
  });
}

// ---------- API ----------
let CHAVE = '';
const esconder = (s) => (CHAVE ? String(s).split(CHAVE).join('[chave]') : String(s));
const dormir = (ms) => new Promise(r => setTimeout(r, ms));

async function chamar(metodo, rota, corpo, timeoutMs) {
  const resp = await fetch(`${API}/${rota}`, {
    method: metodo,
    headers: {'x-goog-api-key': CHAVE, 'content-type': 'application/json'},
    body: corpo ? JSON.stringify(corpo) : undefined,
    signal: AbortSignal.timeout(timeoutMs || 60000),
  });
  const texto = await resp.text();
  let json = null;
  try { json = JSON.parse(texto); } catch {}
  return {status: resp.status, json, texto: esconder(texto).slice(0, 2000)};
}

async function listarModelos() {
  const todos = [];
  let token = '';
  do {
    const r = await chamar('GET', `models?pageSize=1000${token ? `&pageToken=${encodeURIComponent(token)}` : ''}`);
    if (r.status === 400 || r.status === 401 || r.status === 403) throw new Error(`Chave recusada pelo Gemini (HTTP ${r.status}). Confira a chave e tente de novo.`);
    if (r.status !== 200) throw new Error(`Falha ao listar modelos (HTTP ${r.status}): ${r.texto}`);
    todos.push(...(r.json.models || []));
    token = r.json.nextPageToken || '';
  } while (token);
  return todos
    .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => ({id: m.name.replace(/^models\//, ''), saida: m.outputTokenLimit || 8192, nome: m.displayName || ''}));
}

function escolherModelo(modelos) {
  const ruim = /(tts|image|embed|live|audio|vision|robotics|computer|learnlm|aqa|lite|nano|-exp)/i;
  const cand = modelos
    .map(m => ({...m, v: Number((m.id.match(/^gemini-(\d+(?:\.\d+)?)/) || [])[1] || 0)}))
    .filter(m => m.v > 0 && /-pro\b/.test(m.id) && !ruim.test(m.id));
  cand.sort((a, b) => (b.v - a.v) || (/preview/.test(a.id) - /preview/.test(b.id)) || (a.id.length - b.id.length));
  return cand[0] || null;
}

function textoDaResposta(json) {
  const c = (json && json.candidates && json.candidates[0]) || {};
  const partes = (c.content && c.content.parts) || [];
  return {
    texto: partes.filter(p => !p.thought && typeof p.text === 'string').map(p => p.text).join(''),
    fim: c.finishReason || (json && json.promptFeedback && json.promptFeedback.blockReason) || 'DESCONHECIDO',
    uso: (json && json.usageMetadata) || {},
  };
}

async function gerar(modelo, prompt, args) {
  const corpo = {
    contents: [{role: 'user', parts: [{text: prompt}]}],
    generationConfig: {temperature: args.temperatura, maxOutputTokens: Math.min(65536, modelo.saida)},
  };
  const esperas = [20, 45, 90, 180, 300];
  for (let tentativa = 0; ; tentativa++) {
    let r;
    try {
      r = await chamar('POST', `models/${modelo.id}:generateContent`, corpo, args.timeoutMin * 60000);
    } catch (e) {
      r = {status: 0, texto: esconder(e.message || e)};
    }
    if (r.status === 200) return textoDaResposta(r.json);
    if (r.status === 401 || r.status === 403) { const e = new Error(`Chave recusada (HTTP ${r.status}): ${r.texto}`); e.fatal = true; throw e; }
    const repetivel = r.status === 0 || r.status === 408 || r.status === 429 || r.status >= 500;
    if (!repetivel || tentativa >= esperas.length) throw new Error(`HTTP ${r.status}: ${r.texto}`);
    let espera = esperas[tentativa];
    const info = ((r.json && r.json.error && r.json.error.details) || []).find(d => d.retryDelay);
    if (info) espera = Math.max(espera, parseFloat(info.retryDelay) + 2);
    console.log(`    ↻ HTTP ${r.status || 'rede'}; nova tentativa em ${Math.round(espera)} s…`);
    await dormir(espera * 1000);
  }
}

// ---------- extração e checagem rápida ----------
function extrair(texto) {
  const js = texto.match(/```(?:js|javascript)[^\n]*\n([\s\S]*?)\n```/i);
  const depois = js ? texto.slice(js.index + js[0].length) : texto;
  const json = depois.match(/```json[^\n]*\n([\s\S]*?)\n```/i) || texto.match(/```json[^\n]*\n([\s\S]*?)\n```/i);
  return {js: js ? js[1] : null, json: json ? json[1] : null};
}

function checar(js, jsonTexto, ids) {
  const problemas = [];
  let itens = [];
  if (js == null) problemas.push('sem bloco ```js');
  else {
    try { new vm.Script(js, {filename: 'cenas.js'}); } catch (e) { problemas.push(`erro de sintaxe no JS: ${e.message}`); }
    if (!/EXATAS_SCENES3D/.test(js)) problemas.push('JS não registra em EXATAS_SCENES3D');
  }
  if (jsonTexto == null) problemas.push('sem bloco ```json');
  else {
    try {
      const dado = JSON.parse(jsonTexto);
      itens = Array.isArray(dado) ? dado : [dado];
    } catch (e) { problemas.push(`JSON inválido: ${e.message}`); }
  }
  const faltaJs = js == null ? ids : ids.filter(id => !new RegExp(`['"\`\\[]${id}['"\`\\]]`).test(js));
  const idsJson = new Set(itens.map(x => x && x.id));
  const faltaJson = ids.filter(id => !idsJson.has(id));
  return {problemas, faltaJs, faltaJson, itens};
}

function promptSoUm(loteMd, id) {
  return `ATENÇÃO: nesta resposta, entregue SOMENTE o assunto ${id}. Ignore os outros assuntos do lote abaixo. ` +
    `Os dois blocos (\`\`\`js e \`\`\`json) devem conter apenas o assunto ${id}, completo e denso.\n\n` + loteMd;
}

// ---------- relatório ----------
function lerRelatorio() {
  try { return JSON.parse(fs.readFileSync(RELATORIO, 'utf8')); } catch { return {lotes: {}}; }
}
function salvarRelatorio(rel) {
  fs.writeFileSync(RELATORIO, JSON.stringify(rel, null, 1));
}

// ---------- principal ----------
async function principal() {
  const args = lerArgs(process.argv.slice(2));
  const indice = JSON.parse(fs.readFileSync(path.join(AQUI, 'indice_lotes.json'), 'utf8'));
  const filtro = faixaLotes(args.lotes);
  fs.mkdirSync(PASTA_BRUTAS, {recursive: true});

  CHAVE = (process.env.GEMINI_API_KEY || '').trim();
  if (CHAVE) console.log('Usando a chave da variável GEMINI_API_KEY desta sessão do terminal.');
  else CHAVE = await lerChaveOculta('Cole ou digite a chave do Gemini (não aparece na tela) e tecle Enter: ');
  if (!CHAVE) throw new Error('Nenhuma chave informada.');

  const modelos = await listarModelos();
  if (args.listar) {
    for (const m of modelos.filter(m => /^gemini/.test(m.id))) console.log(`${m.id.padEnd(40)} saída máx. ${m.saida}`);
    return;
  }
  let modelo;
  if (args.modelo) {
    modelo = modelos.find(m => m.id === args.modelo.replace(/^models\//, ''));
    if (!modelo) throw new Error(`Modelo "${args.modelo}" não disponível para esta chave. Use --listar-modelos.`);
  } else {
    modelo = escolherModelo(modelos);
    if (!modelo) throw new Error('Nenhum modelo "pro" encontrado. Use --listar-modelos e depois --modelo <id>.');
  }
  console.log(`Modelo: ${modelo.id} (saída máx. ${Math.min(65536, modelo.saida)} tokens)\n`);

  const rel = lerRelatorio();
  const fila = indice.filter(l => !filtro || filtro.has(l.lote));
  const totais = {entrada: 0, saida: 0, pensamento: 0};
  let ok = 0, comFalha = 0, pulados = 0;

  for (const lote of fila) {
    const base = `lote_${lote.lote}`;
    const destJs = path.join(PASTA_RESP, base + '.js');
    const destJson = path.join(PASTA_RESP, base + '.json');
    if (!args.refazer && fs.existsSync(destJs) && fs.existsSync(destJson) && rel.lotes[lote.lote] && rel.lotes[lote.lote].status === 'ok') {
      pulados++;
      continue;
    }
    const loteMd = fs.readFileSync(path.join(AQUI, lote.arquivo), 'utf8');
    const ids = lote.assuntos;
    console.log(`Lote ${lote.lote}: ${lote.materia} / ${lote.modulo} (${ids.length} assuntos)`);
    const registro = {status: 'falhou', modelo: modelo.id, assuntos: ids, quando: new Date().toISOString(), tentativas: []};
    const somarUso = (u) => { totais.entrada += u.promptTokenCount || 0; totais.saida += u.candidatesTokenCount || 0; totais.pensamento += u.thoughtsTokenCount || 0; };

    try {
      // 1) lote inteiro
      const t0 = Date.now();
      const r = await gerar(modelo, loteMd, args);
      somarUso(r.uso);
      fs.writeFileSync(path.join(PASTA_BRUTAS, base + '.txt'), r.texto);
      const ex = extrair(r.texto);
      const ch = checar(ex.js, ex.json, ids);
      registro.tentativas.push({modo: 'lote', fim: r.fim, segundos: Math.round((Date.now() - t0) / 1000), uso: r.uso, problemas: ch.problemas, faltaJs: ch.faltaJs, faltaJson: ch.faltaJson});

      let partesJs = ex.js ? [ex.js] : [];
      let itens = ch.itens;
      let faltando = [...new Set([...ch.faltaJs, ...ch.faltaJson])];
      const loteRuim = ch.problemas.length > 0;
      if (loteRuim) { partesJs = []; itens = []; faltando = ids.slice(); }

      // 2) assuntos que faltaram (resposta cortada ou incompleta): um por vez
      if (faltando.length) {
        console.log(`    resposta ${r.fim === 'MAX_TOKENS' ? 'cortada por tamanho' : 'incompleta'}; pedindo ${faltando.length} assunto(s) um a um…`);
        if (!loteRuim) {
          // remove do lote os itens parciais dos assuntos faltantes
          itens = itens.filter(x => x && !faltando.includes(x.id));
        }
        for (const id of faltando) {
          await dormir(args.pausa * 1000);
          const t1 = Date.now();
          const r1 = await gerar(modelo, promptSoUm(loteMd, id), args);
          somarUso(r1.uso);
          fs.writeFileSync(path.join(PASTA_BRUTAS, `${base}__${id}.txt`), r1.texto);
          const ex1 = extrair(r1.texto);
          const ch1 = checar(ex1.js, ex1.json, [id]);
          registro.tentativas.push({modo: id, fim: r1.fim, segundos: Math.round((Date.now() - t1) / 1000), uso: r1.uso, problemas: ch1.problemas, faltaJs: ch1.faltaJs, faltaJson: ch1.faltaJson});
          if (ex1.js && !ch1.problemas.some(p => /sintaxe|EXATAS/.test(p))) partesJs.push(`// ---- ${id} (pedido individual) ----\n` + ex1.js);
          itens.push(...ch1.itens.filter(x => x && x.id === id));
          console.log(`    ${id}: ${ch1.problemas.length || ch1.faltaJs.length || ch1.faltaJson.length ? 'com problemas' : 'ok'}`);
        }
      }

      const js = partesJs.join('\n\n');
      if (js) fs.writeFileSync(destJs, js);
      if (itens.length) fs.writeFileSync(destJson, JSON.stringify(itens, null, 1));
      const final = checar(js || null, itens.length ? JSON.stringify(itens) : null, ids);
      registro.faltaJs = final.faltaJs;
      registro.faltaJson = final.faltaJson;
      registro.problemas = final.problemas;
      registro.status = (!final.problemas.length && !final.faltaJs.length && !final.faltaJson.length) ? 'ok' : 'incompleto';
    } catch (e) {
      registro.erro = esconder(e.message || e);
      console.log(`    ✗ ${registro.erro}`);
      if (e.fatal) { rel.lotes[lote.lote] = registro; salvarRelatorio(rel); throw e; }
    }

    rel.lotes[lote.lote] = registro;
    rel.atualizado = new Date().toISOString();
    salvarRelatorio(rel);
    if (registro.status === 'ok') { ok++; console.log('    ✓ salvo'); } else { comFalha++; console.log(`    ! ${registro.status}: ${[...(registro.problemas || []), ...(registro.faltaJs || []).map(i => `${i} sem cena`), ...(registro.faltaJson || []).map(i => `${i} sem conteúdo`)].join('; ') || registro.erro}`); }
    if (lote !== fila[fila.length - 1]) await dormir(args.pausa * 1000);
  }

  console.log(`\nConcluído: ${ok} ok, ${comFalha} com falha, ${pulados} já prontos (pulados).`);
  console.log(`Tokens nesta execução: entrada ${totais.entrada}, saída ${totais.saida}, raciocínio ${totais.pensamento}.`);
  console.log(`Relatório: ${path.relative(process.cwd(), RELATORIO)}`);
  if (comFalha) console.log('Para tentar de novo só os que falharam, rode o mesmo comando outra vez (os prontos são pulados).');
}

principal().catch(e => { console.error(`\nErro: ${esconder(e.message || e)}`); process.exit(1); });
