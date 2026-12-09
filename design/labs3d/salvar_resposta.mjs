#!/usr/bin/env node
// Salva em respostas/ o que o Gemini devolveu para um lote.
// Uso: node design/labs3d/salvar_resposta.mjs <numero-do-lote> <arquivo-com-o-texto>
// (o atalho salvar_resposta.ps1 faz isso direto da área de transferência)
//
// Aceita:
//  - a resposta inteira (com os blocos ```js e ```json): salva os dois arquivos;
//  - só um bloco copiado pelo botão "copiar" do código: descobre se é JS ou JSON
//    e salva só aquele arquivo.
// O código recebido NÃO é executado: só compilado para checar a sintaxe.
//
// Modo refino (resposta do ChatGPT a um pacote de design/labs3d/refino/):
//   node design/labs3d/salvar_resposta.mjs <lote> <arquivo> --refino
// Grava em respostas/refino/lote_NN.js/.json, NUNCA em cima do lote aprovado.
// Resposta parcial (uma "parte" do pacote): as cenas novas são acrescentadas depois das
// anteriores (a última definição de cada id vale) e o JSON é mesclado por id; a base é o
// refino já salvo ou, na primeira vez, uma cópia do lote aprovado.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const refino = args.includes('--refino');
const [numArg, arqTexto] = args.filter(x => x !== '--refino');
if (!numArg || !arqTexto) { console.log('Uso: node design/labs3d/salvar_resposta.mjs <lote> <arquivo> [--refino]'); process.exit(2); }
const n = String(Number(numArg)).padStart(2, '0');
const indice = JSON.parse(fs.readFileSync(path.join(AQUI, 'indice_lotes.json'), 'utf8'));
const lote = indice.find(l => l.lote === n);
if (!lote) { console.log(`Lote ${n} não existe (vão de 01 a 43).`); process.exit(1); }
const base = `lote_${n}`;
const aprovados = path.join(AQUI, 'respostas');
const pasta = refino ? path.join(aprovados, 'refino') : aprovados;
fs.mkdirSync(path.join(aprovados, 'brutas'), {recursive: true});
fs.mkdirSync(pasta, {recursive: true});

const texto = fs.readFileSync(arqTexto, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
if (!texto.trim()) { console.log('A área de transferência está vazia. Copie a resposta do Gemini e rode de novo.'); process.exit(1); }

if (/^\s*# Refino do lote \d+/.test(texto)) {
  console.log('Isso é o PACOTE de refino (o pedido que vai para o ChatGPT), não a resposta dele.');
  console.log('Copie a RESPOSTA do ChatGPT e rode de novo.');
  process.exit(1);
}
if (/^\s*# Lote \d+ de \d+/.test(texto) || /## Dados dos assuntos deste lote/.test(texto)) {
  console.log('Isso é o LOTE (o pedido que vai para o Gemini), não a resposta dele.');
  console.log('Copie a RESPOSTA do Gemini (botão de copiar embaixo da resposta, ou o de cada bloco de código) e rode de novo.');
  process.exit(1);
}

// 1) blocos com cercas ```
const blocoJs = texto.match(/```(?:js|javascript)[^\n]*\n([\s\S]*?)\n```/i);
const blocoJson = texto.match(/```json[^\n]*\n([\s\S]*?)\n```/i);
let js = blocoJs ? blocoJs[1] : null;
let json = blocoJson ? blocoJson[1] : null;

// 2) sem cercas: um bloco só, copiado pelo botão do código
if (!js && !json) {
  const t = texto.trim();
  try { JSON.parse(t); json = t; } catch {
    if (/EXATAS_SCENES3D/.test(t)) js = t;
  }
}

if (!js && !json) {
  if (/lote_\d+_|##\s*\d\.|EXATAS_LABS|Get-Content|node design/.test(texto)) {
    console.log('Isso parece ser o lote (o pedido) ou um comando, não a resposta do Gemini.');
  } else {
    console.log('Não achei as cenas (código com EXATAS_SCENES3D) nem o JSON do conteúdo.');
  }
  console.log('Copie a RESPOSTA do Gemini (botão de copiar embaixo da resposta, ou o botão de copiar de cada bloco de código) e rode de novo.');
  process.exit(1);
}

const carimbo = new Date().toISOString().replace(/[:.]/g, '-');
fs.writeFileSync(path.join(aprovados, 'brutas', `lote_${n}__${refino ? 'refino' : 'manual'}_${carimbo}.txt`), texto);

const ids = lote.assuntos;
const destJs = path.join(pasta, base + '.js');
const destJson = path.join(pasta, base + '.json');

// A cena pode ser registrada como S['t_1'] = ..., S["t_1"] = ... ou S.t_1 = ...
const temCena = (codigo, id) => new RegExp(`['"\`]${id}['"\`]|\\.${id}\\s*=`).test(codigo);
function checarJs(codigo) {
  const p = [];
  try { new vm.Script(codigo, {filename: base + '.js'}); } catch (e) { p.push(`o JS tem erro de sintaxe (${e.message}); talvez a resposta tenha vindo cortada`); }
  const falta = ids.filter(id => !temCena(codigo, id));
  if (falta.length) p.push(`cenas faltando no JS: ${falta.join(', ')}`);
  return p;
}
function checarJson(t) {
  let itens;
  try { const d = JSON.parse(t); itens = Array.isArray(d) ? d : [d]; } catch (e) { return [`o JSON está inválido (${e.message}); talvez a resposta tenha vindo cortada`]; }
  const tem = new Set(itens.map(x => x && x.id));
  const falta = ids.filter(id => !tem.has(id));
  return falta.length ? [`conteúdo faltando no JSON: ${falta.join(', ')}`] : [];
}
// Não troca um arquivo bom por um pior.
function salvar(dest, novo, checar, nome) {
  const pNovo = checar(novo);
  if (fs.existsSync(dest) && pNovo.length) {
    const pVelho = checar(fs.readFileSync(dest, 'utf8'));
    if (pVelho.length < pNovo.length) { console.log(`- ${nome}: o arquivo já salvo está melhor que este; mantive o anterior.`); return; }
  }
  fs.writeFileSync(dest, novo);
  console.log(`✓ ${nome} salvo: respostas/${path.basename(dest)}`);
}
const rel = d => path.relative(aprovados, d).split(path.sep).join('/');
if (refino) {
  // Nunca grava no lote aprovado; parte do refino já salvo ou de uma cópia do aprovado.
  const baseJs = fs.existsSync(destJs) ? destJs : path.join(aprovados, base + '.js');
  const baseJson = fs.existsSync(destJson) ? destJson : path.join(aprovados, base + '.json');
  if (js) {
    const sint = checarJs(js).filter(p => /sintaxe/.test(p));
    const veio = ids.filter(id => temCena(js, id));
    if (sint.length || !veio.length) console.log(`- Cenas (JS) não salvas: ${sint[0] || 'não achei nenhuma cena deste lote na resposta'}.`);
    else if (veio.length === ids.length || !fs.existsSync(baseJs)) { fs.writeFileSync(destJs, js); console.log(`✓ Cenas (JS) do refino salvas: respostas/${rel(destJs)} (${veio.join(', ')})`); }
    else {
      const anterior = fs.readFileSync(baseJs, 'utf8');
      fs.writeFileSync(destJs, `${anterior.trimEnd()}\n\n// ---- Refino ${carimbo}: ${veio.join(', ')} (substitui as definições acima destes ids) ----\n${js}\n`);
      console.log(`✓ Cenas (JS) do refino acrescentadas: respostas/${rel(destJs)} (${veio.join(', ')}; os demais assuntos continuam como estavam)`);
    }
  }
  if (json) {
    let novos;
    try { const d = JSON.parse(json); novos = Array.isArray(d) ? d : [d]; } catch (e) { novos = null; console.log(`- Conteúdo (JSON) não salvo: JSON inválido (${e.message}); talvez a resposta tenha vindo cortada.`); }
    if (novos) {
      const atuais = fs.existsSync(baseJson) ? JSON.parse(fs.readFileSync(baseJson, 'utf8')) : [];
      const porId = new Map(novos.filter(x => x && ids.includes(x.id)).map(x => [x.id, x]));
      const mesclado = ids.map(id => porId.get(id) || atuais.find(x => x.id === id)).filter(Boolean);
      fs.writeFileSync(destJson, JSON.stringify(mesclado, null, 2) + '\n');
      console.log(`✓ Conteúdo (JSON) do refino salvo: respostas/${rel(destJson)} (${[...porId.keys()].join(', ') || 'nenhum assunto deste lote'})`);
    }
  }
} else {
  if (js) salvar(destJs, js, checarJs, 'Cenas (JS)');
  if (json) salvar(destJson, json, checarJson, 'Conteúdo (JSON)');
}

// Situação final do lote, olhando os dois arquivos salvos.
const temJs = fs.existsSync(destJs), temJson = fs.existsSync(destJson);
const avisos = [...(temJs ? checarJs(fs.readFileSync(destJs, 'utf8')) : []), ...(temJson ? checarJson(fs.readFileSync(destJson, 'utf8')) : [])];
for (const a of avisos) console.log(`! Atenção: ${a}.`);
if (!temJs) console.log('Falta ainda o bloco ```js (as cenas). Copie esse bloco e rode de novo.');
if (!temJson) console.log('Falta ainda o bloco ```json (o conteúdo). Copie esse bloco e rode de novo.');
if (refino && temJs && temJson && !avisos.length) {
  console.log(`Refino do lote ${n} salvo em respostas/refino/ (o lote aprovado não foi tocado).`);
  console.log(`Para conferir: node design/labs3d/validar_cenas.mjs --arquivo design/labs3d/respostas/refino/${base}.js --json design/labs3d/respostas/refino/${base}.json`);
  console.log('Quando terminar os refinos, avise a sessão principal: ela valida, compara na vitrine e decide o que entra.');
} else if (temJs && temJson && !avisos.length) console.log(`Lote ${n} completo. Pode seguir para o lote ${String(Number(n) + 1).padStart(2, '0')}.`);
if (avisos.length) console.log(`Dica: peça ao ${refino ? 'ChatGPT' : 'Gemini'} "continue de onde parou" ou "envie os assuntos que faltaram" e copie a nova resposta.`);
process.exit(temJs && temJson && !avisos.length ? 0 : 3);
