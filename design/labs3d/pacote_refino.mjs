#!/usr/bin/env node
// Gera o "pacote de refino" de um lote já aprovado, para o ChatGPT (no site) ler e melhorar.
// Uso (na pasta pkg_homolog):
//   node design/labs3d/pacote_refino.mjs 4            um lote
//   node design/labs3d/pacote_refino.mjs 1-6          vários lotes
// Saída: design/labs3d/refino/refino_lote_NN.md (anexe esse arquivo numa conversa NOVA do ChatGPT).
// Lotes grandes também ganham partes menores (refino_lote_NN_parte1.md, ...), para a resposta
// do ChatGPT não sair cortada. Use o arquivo inteiro OU as partes, nunca os dois.
// A resposta é salva com:  .\design\labs3d\salvar_resposta.ps1 N -Refino
// (grava em respostas/refino/, nunca em cima do lote aprovado).

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SAIDA = path.join(AQUI, 'refino');
// Resposta esperada (JS + JSON) acima disso tende a ser cortada no ChatGPT: divide em partes.
const LIMITE_RESPOSTA = 45000;

const arg = process.argv[2];
if (!arg) { console.log('Uso: node design/labs3d/pacote_refino.mjs <lote | ini-fim>'); process.exit(2); }
const [a, b] = arg.split('-').map(Number);
const numeros = [];
for (let i = a; i <= (b || a); i++) numeros.push(i);

const indice = JSON.parse(fs.readFileSync(path.join(AQUI, 'indice_lotes.json'), 'utf8'));

// Lições das revisões: as mesmas que o Codex recebe (array LICOES de tarefa_codex.mjs).
function lerLicoes() {
  const t = fs.readFileSync(path.join(AQUI, 'tarefa_codex.mjs'), 'utf8');
  const m = t.match(/const LICOES = (\[[\s\S]*?\n\]);/);
  return m ? vm.runInNewContext(m[1]) : [];
}
const LICOES = lerLicoes();

function instrucoes(nn, ids, titulos, parcial) {
  const lista = ids.map(id => `- \`${id}\`: ${titulos[id] || ''}`).join('\n');
  return `# Refino do lote ${nn}${parcial ? ` (${parcial})` : ''}: cenas 3D já aprovadas da plataforma Exatas

Você vai **refinar** simulações 3D (three.js) e o texto de apoio de uma plataforma de estudos para o ensino médio e o vestibular.
Elas já funcionam e foram aprovadas por um validador automático e por revisão humana. **Não refaça do zero: melhore.**
Todos os dados estão neste arquivo. Não peça mais informações: entregue o refino agora.

## Assuntos que você deve refinar

${lista}
${parcial ? `\nEste arquivo é uma PARTE do lote. Refine e devolva **só** os assuntos acima. Os outros assuntos do lote aparecem no código atual apenas como referência: não os inclua na resposta.\n` : ''}
## O que melhorar

1. **Enquadramento:** a cena deve ocupar a maior parte do quadro (ajuste \`distance\`, \`yaw\`, \`pitch\`). Nada de cena pequena no meio do fundo vazio.
2. **Densidade didática:** cada cena precisa ensinar o assunto. Acrescente o que falta (decomposição de vetores, marcas de escala, trajetórias, gráfico ao lado, comparação antes/depois), sem poluir.
3. **Setas e rótulos:** setas de força presas ao corpo (acompanham o corpo quando ele se move), com tamanho bem visível; cada rótulo junto do objeto que descreve, sem sobreposição e sem cobrir as setas principais.
4. **Animação:** fenômenos dinâmicos devem se mover (use \`kit.anima\` / \`api.tick\`), com velocidade legível e respeitando \`api.reduceMotion\`.
5. **Fidelidade científica:** números, sentidos, proporções e unidades corretos. Os números citados nos experimentos (\`observe\`) devem bater com o cálculo (\`compute\`) do lab, descrito nos dados de cada assunto.
6. **Texto de apoio (JSON):** português do Brasil, original, claro, nível vestibular. Corrija imprecisões, deixe os experimentos mais reveladores e as perguntas melhores. Não copie livros nem sites.

## O que NÃO mudar

- Os mesmos ids (\`t_xxx\`) e os mesmos controles do lab (\`p.chave\`): a cena precisa reagir a todos eles.
- Só a API do contrato (seção "Pedido" abaixo): \`api\`, \`api.kit\` e \`api.THREE\`. Nada de import, fetch, document, timers, eval ou bibliotecas novas.
- No máximo 400 objetos por cena; rótulos sem NaN, undefined ou null.
- O formato do JSON (seção 5 do contrato).

## Lições das revisões anteriores (obrigatório)

${LICOES.map(l => '- ' + l).join('\n')}

## Formato da resposta (obrigatório)

Responda com **exatamente dois blocos de código, completos**, nesta ordem, e nada mais:
1. \`\`\`js com o arquivo de cenas refinado${parcial ? ' (só os assuntos desta parte, num arquivo independente: inclua as funções auxiliares que usar)' : ''};
2. \`\`\`json com o conteúdo de apoio refinado (um array com um objeto por assunto${parcial ? ' desta parte' : ''}).

Não abrevie com "..." nem "resto igual": o código vai ser salvo exatamente como você enviar.
Se a resposta ficar longa demais, termine o bloco atual e escreva "CONTINUA"; quando eu pedir "continue", mande o resto.
`;
}

fs.mkdirSync(SAIDA, {recursive: true});
for (const num of numeros) {
  const nn = String(num).padStart(2, '0');
  const lote = indice.find(l => l.lote === nn);
  const arqJs = path.join(AQUI, 'respostas', `lote_${nn}.js`);
  const arqJson = path.join(AQUI, 'respostas', `lote_${nn}.json`);
  if (!lote || !fs.existsSync(arqJs) || !fs.existsSync(arqJson)) { console.log(`Lote ${nn}: ainda não tem cenas e texto aprovados; pulei.`); continue; }
  const pedido = fs.readFileSync(path.join(AQUI, lote.arquivo), 'utf8');
  const js = fs.readFileSync(arqJs, 'utf8');
  const apoio = JSON.parse(fs.readFileSync(arqJson, 'utf8'));
  const titulos = Object.fromEntries([...pedido.matchAll(/^- `(t_\d+)`: (.+)$/gm)].map(m => [m[1], m[2]]));
  // O pedido original começa pedindo "dois blocos" com outros nomes de arquivo: fica só como referência.
  const pedidoRef = pedido.replace(/^# Lote (\d+) de 43/m, '# Pedido original do lote $1 (referência: contrato técnico e dados dos assuntos)');

  function montar(ids, parcial) {
    const apoioParte = apoio.filter(x => ids.includes(x.id));
    return instrucoes(nn, ids, titulos, parcial) +
      `\n---\n\n## Código atual das cenas (lote_${nn}.js)\n\n\`\`\`js\n${js}\n\`\`\`\n` +
      `\n## Texto de apoio atual${parcial ? ' destes assuntos' : ''} (lote_${nn}.json)\n\n\`\`\`json\n${JSON.stringify(apoioParte, null, 2)}\n\`\`\`\n` +
      `\n---\n\n${pedidoRef}`;
  }

  const ids = lote.assuntos;
  const completo = montar(ids, null);
  const destino = path.join(SAIDA, `refino_lote_${nn}.md`);
  fs.writeFileSync(destino, completo);
  const resposta = js.length + JSON.stringify(apoio, null, 2).length;
  let partes = [];
  // Partes: 2 a 3 assuntos cada, quando a resposta esperada for grande.
  for (const f of fs.readdirSync(SAIDA)) if (f.startsWith(`refino_lote_${nn}_parte`)) fs.unlinkSync(path.join(SAIDA, f));
  if (resposta > LIMITE_RESPOSTA && ids.length > 1) {
    const qtd = Math.min(ids.length, Math.ceil(resposta / LIMITE_RESPOSTA) + (ids.length >= 4 ? 1 : 0));
    const tam = Math.ceil(ids.length / qtd);
    for (let i = 0; i < ids.length; i += tam) partes.push(ids.slice(i, i + tam));
    partes.forEach((p, k) => fs.writeFileSync(path.join(SAIDA, `refino_lote_${nn}_parte${k + 1}.md`),
      montar(p, `parte ${k + 1} de ${partes.length}: ${p.join(', ')}`)));
  }
  console.log(`Lote ${nn}: refino_lote_${nn}.md (${Math.round(completo.length / 1024)} KB; resposta esperada ~${Math.round(resposta / 1024)} KB)` +
    (partes.length ? ` + ${partes.length} partes (${partes.map(p => p.join(',')).join(' | ')})` : ''));
}
