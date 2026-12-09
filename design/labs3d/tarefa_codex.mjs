// Gera o texto da tarefa de um lote para o Codex (ou outro agente de terminal).
// Uso:  node design/labs3d/tarefa_codex.mjs 6 | codex exec -s workspace-write -
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const n = parseInt(process.argv[2], 10);
if (!(n >= 1 && n <= 43)) { console.error('Informe o número do lote (1 a 43).'); process.exit(2); }
const NN = String(n).padStart(2, '0');
const arq = fs.readdirSync(path.join(AQUI, 'lotes')).find(f => f.startsWith(`lote_${NN}_`));
if (!arq) { console.error(`Lote ${NN} não encontrado.`); process.exit(2); }
const assuntos = fs.readFileSync(path.join(AQUI, 'lotes', arq), 'utf8')
  .split('\n').filter(l => /^- `t_\d+`/.test(l)).map(l => '  ' + l.trim()).join('\n');
const jaTemJs = fs.existsSync(path.join(AQUI, 'respostas', `lote_${NN}.js`));

// Lições das revisões anteriores: acrescente aqui o que o revisor pedir.
const LICOES = [
  'Enquadramento: a cena deve ocupar a maior parte do quadro (ajuste distance/pitch; nada de cena pequena no meio do fundo vazio).',
  'Os números citados em "observe" dos experimentos devem bater com o compute do lab do assunto (o revisor confere um a um).',
  'Cada controle do lab deve mudar a cena de forma visível (corrija os avisos do validador).',
  'Rótulos não podem se sobrepor nem cobrir as setas principais.',
  'Setas de força ficam APLICADAS no corpo (acompanham o corpo quando ele se move), com tamanho bem visível; rótulos ficam junto do objeto que descrevem, não soltos no ar.',
  'Gráficos: os eixos cobrem toda a faixa dos dados (inclusive valores negativos) com folga; trechos importantes (patamares, mudanças de inclinação) ficam bem visíveis, nunca colados na borda.',
  'Grandeza geométrica controlada pelo lab (volume, comprimento, altura, raio) muda o tamanho do objeto na proporção certa: 15 L tem que parecer maior que 10 L.',
  'Hierarquia visual dos rótulos (CONTRATO 2.1, kit.rotulo o.tipo): títulos nas partes da cena e dos gráficos, valores com número em destaque, notas para o secundário, e marque com tipo "destaque" o resultado principal do lab (1 ou 2 por cena). Poucos rótulos, bem posicionados, legíveis no celular.',
  'Confira a cena de verdade: abra a vitrine (design/labs3d/vitrine.html?lote=NN, servidor local) ou, se não puder, descreva no resumo como verificou o enquadramento.',
];

process.stdout.write(`Você é o agente das cenas 3D da plataforma Exatas. O revisor é o Claude.
Leia primeiro AGENTS.md, depois design/labs3d/INSTRUCOES_AGENTES.md e design/labs3d/CONTRATO_3D.md (seção 2.1: kits em api.kit; seção 5: o JSON).

TAREFA (não pergunte, execute): fazer o lote ${NN} completo.
- Dados dos assuntos: design/labs3d/lotes/${arq}
  Ignore as frases desse arquivo sobre "responder com blocos de código": você grava os arquivos direto.
- Assuntos:
${assuntos}
- ${jaTemJs ? `Já existe respostas/lote_${NN}.js de uma tentativa anterior: revise e melhore, ou refaça se estiver fraco.` : `Crie design/labs3d/respostas/lote_${NN}.js (as cenas 3D).`}
- Crie design/labs3d/respostas/lote_${NN}.json (o texto didático).
- Use os kits (api.kit) sempre que existir a peça.
- Modelos de formato e qualidade: design/labs3d/respostas/lote_05.js e lote_05.json.
- Texto original em português do Brasil, correto, nível ensino médio/vestibular. Não copie livros nem sites.

LIÇÕES DAS REVISÕES ANTERIORES:
${LICOES.map(l => '- ' + l).join('\n')}

REGRAS:
- Crie ou altere SOMENTE design/labs3d/respostas/lote_${NN}.js e lote_${NN}.json (o validador também atualiza respostas/validacao.json; isso é normal).
- Não crie branch, não faça commit, não instale nada, não acesse rede nem banco de dados. Não altere src/, o motor, os kits nem o HTML.
- Rode: node design/labs3d/validar_cenas.mjs --lotes ${n} --detalhes
  e corrija até aparecer "aprovado" sem erros nem avisos.

No fim, responda em português: arquivos criados, assuntos cobertos, a saída final do validador e qualquer dúvida.
`);
