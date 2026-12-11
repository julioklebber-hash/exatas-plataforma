# Tarefa Design 04 — SUBSTITUÍDA em 10/12/2026 pelo `PLANO_ASTRA.md` (não execute)

# (histórico) Fonte nova, sem setas, páginas conectadas e transições suaves

Para o **teamwork** do Antigravity. Leia antes `AGENTS.md` (seção "Liberdade dos agentes") e use a skill
`.agents/skills/ui-ux-pro-max` (busque fontes, layout de dashboard e animação). Começa **depois** que a Design 03 for
entregue (mesmos arquivos). Queixas do dono que esta tarefa resolve:
"odeio a fonte", "as setas" e "as páginas jogadas de um lado, pra baixo, como se não estivessem conectadas".

## Onda A (em paralelo, arquivos donos diferentes)
**D4.1 · Fonte** — dono: `src/tema_exatas.css` + `src/fontes_exatas.css` (novo).
- Trocar a fonte de toda a plataforma (hoje: Bahnschrift nos títulos/números + Segoe UI, porque a Inter nem é carregada).
- Usar **Plus Jakarta Sans** (licença OFL, pacote `@fontsource-variable/plus-jakarta-sans`), uma família só, peso variável,
  números `tabular-nums` nos indicadores. Embutir em `src/fontes_exatas.css` como `@font-face` com woff2 em base64
  (subconjunto latino, só o necessário) para funcionar offline. Aposentar `--np-display`/Bahnschrift.
- Teoria (hoje Georgia) pode manter uma serifa de leitura só no texto corrido das aulas, se ficar melhor no print.
- Escala `--fs-*` revisada para a fonte nova (nada abaixo de 12 px).

**D4.2 · Setas** — dono: os `src/*.js` de interface com rótulos de botões/links (não os conteúdos).
- Tirar as setas de texto (`→`, `←`, `↗`, `▼`, `›`) dos **rótulos de interface**: "Começar →" vira "Começar",
  "Voltar à questão →" vira "Voltar à questão". Onde a direção importa (voltar, abrir fora, expandir, paginação), usar
  **um** ícone SVG do conjunto único da plataforma.
- **Nunca** mexer em setas de conteúdo: equações químicas, vetores, funções, passos de resolução, teoria, questões
  (`src/compiled_*.js`, `Banco_Questoes_Exatas.json`, teoria). Na dúvida, não mexa e liste.

**D4.4 · Transições** — dono: `src/transicoes.js` + `src/transicoes.css` (novos).
- Troca de aba/tela com **View Transitions API** (com fade curto como plano B), 150–300 ms.
- Cartões: elevação suave no hover e "afundar" no toque; barras de progresso e anel de acertos enchendo ao aparecer;
  ganho de XP/medalha com animação curta na faixa de status; abrir/fechar painéis e filtros sem salto.
- Tudo desligado com `prefers-reduced-motion`. Só `transform`/`opacity` (nada que cause re-layout). 60 fps no celular.

## Onda B (depois da A)
**D4.3 · Páginas conectadas** — dono: `src/layout_exatas.css` (novo) + `src/build.py` (ligar os 4 arquivos novos via
`once`/lista de módulos).
- Um **contêiner de página** único, centralizado (largura máx. ~1280 px) com grade de 12 colunas: nada de tudo empilhado
  à esquerda com a direita vazia.
- Telas em **duas colunas** no computador (conteúdo principal + coluna lateral de contexto: progresso, próximos passos,
  atalhos), uma coluna no celular.
- **Ligação entre telas:** caminho no topo (ex.: "Física › Termologia › Dilatação"), cabeçalho de seção igual em todas as
  telas e um bloco "Próximo passo" no fim de cada tela levando à tela seguinte lógica (assunto → Lab → questões →
  revisão). Cores da disciplina acompanhando o aluno entre as telas da mesma matéria.
- Ritmo vertical consistente (`--sp-*`) e alinhamento pela grade em todas as telas.

## Entrega (cada agente, e o coordenador junta)
Build + **todos** os testes passando; testes adaptados registrados em `design/agentes/design/TESTES_ADAPTADOS.md`;
prints antes/depois (claro, escuro, celular) de Painel, Física, Questões, Labs e Desempenho em
`design/agentes/design/prints/v4/`; no fim: arquivos alterados, pacotes instalados (nome, versão, licença), o que foi
feito em cada item, o que ficou faltando e o resultado dos testes.
