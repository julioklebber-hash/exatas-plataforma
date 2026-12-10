Você é o agente das cenas 3D da plataforma Exatas. O revisor é o Claude.
Leia primeiro AGENTS.md, depois design/labs3d/INSTRUCOES_AGENTES.md e design/labs3d/CONTRATO_3D.md (seção 2.1: kits em api.kit; seção 5: o JSON).

TAREFA (não pergunte, execute): fazer o lote 14 completo.
- Dados dos assuntos: design/labs3d/lotes/lote_14_fisica_magnetismo.md
  Ignore as frases desse arquivo sobre "responder com blocos de código": você grava os arquivos direto.
- Assuntos:
  - `t_177`: Campo magnético e ímãs
  - `t_178`: Força magnética sobre cargas e fios (já tem cena 3D: refaça mais densa)
  - `t_179`: Campo de fio, espira e solenoide (já tem cena 3D: refaça mais densa)
  - `t_180`: Indução eletromagnética: Faraday e Lenz
  - `t_181`: Transformadores
- Crie design/labs3d/respostas/lote_14.js (as cenas 3D).
- Crie design/labs3d/respostas/lote_14.json (o texto didático).
- Use os kits (api.kit) sempre que existir a peça.
- Modelos de formato e qualidade: design/labs3d/respostas/lote_05.js e lote_05.json.
- Texto original em português do Brasil, correto, nível ensino médio/vestibular. Não copie livros nem sites.

LIÇÕES DAS REVISÕES ANTERIORES:
- Enquadramento: a cena deve ocupar a maior parte do quadro (ajuste distance/pitch; nada de cena pequena no meio do fundo vazio).
- Os números citados em "observe" dos experimentos devem bater com o compute do lab do assunto (o revisor confere um a um).
- Cada controle do lab deve mudar a cena de forma visível (corrija os avisos do validador).
- Rótulos não podem se sobrepor nem cobrir as setas principais.
- Setas de força ficam APLICADAS no corpo (acompanham o corpo quando ele se move), com tamanho bem visível; rótulos ficam junto do objeto que descrevem, não soltos no ar.
- Gráficos: os eixos cobrem toda a faixa dos dados (inclusive valores negativos) com folga; trechos importantes (patamares, mudanças de inclinação) ficam bem visíveis, nunca colados na borda.
- Grandeza geométrica controlada pelo lab (volume, comprimento, altura, raio) muda o tamanho do objeto na proporção certa: 15 L tem que parecer maior que 10 L.
- Hierarquia visual dos rótulos (CONTRATO 2.1, kit.rotulo o.tipo): títulos nas partes da cena e dos gráficos, valores com número em destaque, notas para o secundário, e marque com tipo "destaque" o resultado principal do lab (1 ou 2 por cena). Poucos rótulos, bem posicionados, legíveis no celular.
- Confira a cena de verdade: abra a vitrine (design/labs3d/vitrine.html?lote=NN, servidor local) ou, se não puder, descreva no resumo como verificou o enquadramento.

REGRAS:
- Crie ou altere SOMENTE design/labs3d/respostas/lote_14.js e lote_14.json (o validador também atualiza respostas/validacao.json; isso é normal).
- Não crie branch, não faça commit, não instale nada, não acesse rede nem banco de dados. Não altere src/, o motor, os kits nem o HTML.
- Rode: node design/labs3d/validar_cenas.mjs --lotes 14 --detalhes
  e corrija até aparecer "aprovado" sem erros nem avisos.

No fim, responda em português: arquivos criados, assuntos cobertos, a saída final do validador e qualquer dúvida.
