# Tarefa Design 02 — Fundação visual + Painel novo

Agente: **Antigravity · "Design"**. Leia antes `AGENTS.md`, `design/agentes/PLANO_FASE2.md` e a sua
`design/agentes/design/AUDITORIA_01.md` (os prints estão em `design/agentes/design/prints/`).

Faça a **Parte A** inteira, rode build + testes, depois a **Parte B**. Entregue as duas juntas.

## Direção visual (decidida pelo dono — vale mais que a proposta da auditoria onde houver conflito)
- **Tema claro é o padrão** (fundo claro e limpo, cartões brancos). O tema escuro continua disponível pelo botão do topo,
  com as mesmas regras e o mesmo contraste.
- Visual de app de estudos gamificado: faixa de status escura no Painel, cartões com fundo pastel da cor da disciplina e
  número grande colorido, gráficos simples, destaque do "continuar estudando".
- **Cores fixas por disciplina** (as mesmas em toda a plataforma): Matemática azul, Física laranja, Química roxo,
  Biologia verde. Defina como variáveis (`--c-mat`, `--c-fis`, `--c-qui`, `--c-bio`, cada uma com versão `-wash` pastel).
- Sem frases de efeito nos títulos, sem etiquetas pequenas em MAIÚSCULAS em cima de tudo, sem mascote, sem foto do aluno,
  sem ranking. Nada copiado de outros sites (imagens, ícones, textos).

## Parte A — Fundação (as 5 mudanças da auditoria + menu no topo)
1. **Uma fonte única de verdade:** crie `src/tema_exatas.css` com a paleta (claro e escuro), as cores de disciplina e as
   escalas da auditoria (6 tamanhos de fonte `--fs-*`, espaçamentos `--sp-*`, raios `--r-sm/md/lg/pill`, sombras
   `--sh-card/float`). Inclua-o no `src/build.py` **depois** dos outros CSS. Nos outros arquivos, troque as redefinições
   de `--lx-*`, `--np-*`, `--ref-*`, `--th-*`, `--lab-*`, `--auto-*` por pontes simples para essas variáveis (sem mudar nomes de
   classes nem a estrutura do HTML).
2. **Contraste:** texto escuro `#1a1405` no botão amarelo Modo foco nos dois temas; `.x3d-hint` legível no tema claro
   (`src/lab_scenes.css`); `Limpar seleção` do Roteiro; `Conferir resposta` desabilitado; nenhum texto abaixo de 12 px.
3. **Celular:** o botão do Tutor fica **acima** da barra inferior (`bottom: calc(var(--app-bottom) + 12px)`); a barra inferior
   mostra 5 destinos (Hoje, Matérias, Labs, Questões, Mais) sem texto cortado; alvos de toque com **mínimo 40 px**
   (Foco, chips de horas, `+`/`−`, controles do Lab, checkboxes).
4. **Cabeçalho de página compacto e único** (título + subtítulo curto + até 2 ações): troque os heros grandes/duplicados de
   Física, Questões, Plano semanal, Laboratórios, Roteiro e Simulados; Preferências ganha `<h1>`.
   O primeiro conteúdo útil (tarefas, assuntos, questões) tem de aparecer na primeira tela em 1280×800.
5. **Componentes únicos:** botões (primário, secundário, fantasma, desabilitado: altura 40 px, raio 12 px), chips (raio 8 px),
   cartões (raio 18 px) e cartões de indicador (número grande + rótulo embaixo, mesmo padrão em todas as telas).
6. **Menu superior horizontal (decidido pelo dono, sem etapa de aprovação):** no computador, o menu lateral vira uma barra
   no topo com ícone + nome (Visão geral, Plano, Tutor IA, Matemática, Física, Química, Biologia, Labs, Questões, Simulados,
   Roteiro); Preferências, tema, cronômetro e Modo foco ficam à direita, com o seletor Foco. Itens que não couberem vão para
   um menu "Mais". A aba ativa fica sublinhada na cor de destaque. O conteúdo passa a usar a largura toda.
   No celular continua a barra inferior com 5 destinos (item 3).
   **Mantenha os mesmos botões, ids, `data-*` e a mesma ordem de navegação** (os testes usam isso): mude a disposição pelo CSS
   e, se precisar de marcação nova, só pelo `src/build.py` com `once(...)`. Se um teste antigo depender do menu lateral, pare
   e descreva no fim da conversa.

## Parte B — Painel novo (aba Visão geral › Hoje)
- **Faixa de status** escura no topo: **Nível** com barra de XP · **Ofensiva** (dias seguidos, com recorde) · **Conquistas**
  (últimas medalhas). Sem foto e sem ranking.
- **Continuar estudando** (cartão de destaque com degradê) usando o "Continue de onde parou" do Estudo+.
- **Missões** com abas Hoje / Semana: questões, Labs, tempo de foco e revisão de conceitos, cada uma com meta e XP.
  Vêm do plano do tutor (`src/novo_painel.js`) e do Estudo+ (`src/estudo_plus.js`).
- **Cartões de indicador** (taxa de acerto, questões feitas, Labs concluídos, revisões) e **anel de acertos**.
- **Mapa de progresso**: cartões coloridos por disciplina/ciclo com o avanço.
- Estado em `state.gamificacao` (`xp`, `nivel`, `ofensiva`, `recorde`, `ultimoDia`, `conquistas`), normalizado na leitura,
  só local (nada de banco). XP: questão certa 10 · questão feita 3 · Lab concluído 30 · revisão de conceito 5 · missão do dia
  completa 20. Nível = 1 + piso(xp / 250). Ofensiva = dias seguidos com pelo menos 1 atividade.
  Conquistas iniciais: primeira questão, 7 dias seguidos, 10 Labs, 100 questões, primeiro simulado.

## Pode mexer em
`src/*.css`, o novo `src/tema_exatas.css`, `src/novo_painel.js`, o novo `src/gamificacao.js`, `src/estudo_plus.js` (só a parte
visual dos cartões), `src/build.py` (só para incluir os arquivos novos e o `<h1>` de Preferências via `once`) e testes
**novos** ou checks **acrescentados** em `tests/check_novo_painel.js`. **Autorizado pelo dono:** adaptar testes existentes que quebrarem
por mudança **intencional** de texto, título, classe CSS ou disposição do redesenho. Regras: atualize a asserção para o
novo texto/estrutura (não apague o check; se o elemento sumiu, teste o que o substituiu); **nunca** afrouxe checks de
comportamento (salvar/carregar estado, respostas, plano, XP, navegação, acessibilidade, contagem de `<script>`); liste no
`design/agentes/design/TESTES_ADAPTADOS.md` cada asserção alterada: arquivo:linha, antes → depois e o motivo.

## Antes de entregar
1. Build + todos os testes + plano (`AGENTS.md`, seção Comandos). Tudo passando.
2. Prints novos em `design/agentes/design/prints/v2/` das mesmas telas da auditoria (claro, escuro e celular).
3. No fim da conversa: arquivos alterados, o que foi feito de cada item (A1–A5, B) e o resultado dos testes.
