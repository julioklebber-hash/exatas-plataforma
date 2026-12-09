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

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const [numArg, arqTexto] = process.argv.slice(2);
if (!numArg || !arqTexto) { console.log('Uso: node design/labs3d/salvar_resposta.mjs <lote> <arquivo>'); process.exit(2); }
const n = String(Number(numArg)).padStart(2, '0');
const indice = JSON.parse(fs.readFileSync(path.join(AQUI, 'indice_lotes.json'), 'utf8'));
const lote = indice.find(l => l.lote === n);
if (!lote) { console.log(`Lote ${n} não existe (vão de 01 a 43).`); process.exit(1); }
const base = `lote_${n}`;
const pasta = path.join(AQUI, 'respostas');
fs.mkdirSync(path.join(pasta, 'brutas'), {recursive: true});

const texto = fs.readFileSync(arqTexto, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
if (!texto.trim()) { console.log('A área de transferência está vazia. Copie a resposta do Gemini e rode de novo.'); process.exit(1); }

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
fs.writeFileSync(path.join(pasta, 'brutas', `lote_${n}__manual_${carimbo}.txt`), texto);

const ids = lote.assuntos;
const destJs = path.join(pasta, base + '.js');
const destJson = path.join(pasta, base + '.json');

function checarJs(codigo) {
  const p = [];
  try { new vm.Script(codigo, {filename: base + '.js'}); } catch (e) { p.push(`o JS tem erro de sintaxe (${e.message}); talvez a resposta tenha vindo cortada`); }
  const falta = ids.filter(id => !new RegExp(`['"\`\[]${id}['"\`\]]`).test(codigo));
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
if (js) salvar(destJs, js, checarJs, 'Cenas (JS)');
if (json) salvar(destJson, json, checarJson, 'Conteúdo (JSON)');

// Situação final do lote, olhando os dois arquivos salvos.
const temJs = fs.existsSync(destJs), temJson = fs.existsSync(destJson);
const avisos = [...(temJs ? checarJs(fs.readFileSync(destJs, 'utf8')) : []), ...(temJson ? checarJson(fs.readFileSync(destJson, 'utf8')) : [])];
for (const a of avisos) console.log(`! Atenção: ${a}.`);
if (!temJs) console.log('Falta ainda o bloco ```js (as cenas). Copie esse bloco e rode de novo.');
if (!temJson) console.log('Falta ainda o bloco ```json (o conteúdo). Copie esse bloco e rode de novo.');
if (temJs && temJson && !avisos.length) console.log(`Lote ${n} completo. Pode seguir para o lote ${String(Number(n) + 1).padStart(2, '0')}.`);
if (avisos.length) console.log('Dica: peça ao Gemini "continue de onde parou" ou "envie os assuntos que faltaram" e copie a nova resposta.');
process.exit(temJs && temJson && !avisos.length ? 0 : 3);
