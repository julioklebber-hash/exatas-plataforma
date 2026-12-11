# Especificação visual fiel (medida no app da Astra em 11/12/2026) — **a régua de todas as tarefas de design**

**Prints do app (só locais):** `design/agentes/astra/prints_referencia/` — 19 telas do computador e 10 do celular; o
`LEIA.md` de lá diz qual print usar em cada tarefa. **Compare sua tela com o print lado a lado, na mesma largura**, antes
de entregar, e inclua os dois no relatório. 

Decisão do dono (11/12): o design deve ficar **o mais idêntico possível** ao app da Astra. Valores abaixo foram medidos
na tela (estilo calculado), em 1366 × 860 e 375 × 812. Reproduza **layout, medidas, cores, tipografia, espaçamentos e
comportamento** com fidelidade. Continuam **nossos** (não copie): nome e logo, textos e frases, ícones e ilustrações
(usamos Lucide e ilustrações próprias), fonte "pixel" deles (usamos uma OFL parecida), código CSS/JS deles (não abra o
código do site para copiar). Continuam fora por decisão do dono: placar/ranking entre alunos, mascote, foto do aluno.

## 1. Tokens (tema escuro, padrão)
| Token | Valor | Uso |
|---|---|---|
| `--lx-bg` | `#0d0d0d` | fundo do app e do painel de conteúdo |
| `--lx-rail` | `#141414` | trilho lateral (computador) |
| `--lx-panel` | `#141414` | seções grandes, cartões de lista, barra do tutor |
| `--lx-raised` | `#1f1f1f` | cartões internos, campos, botões secundários |
| `--lx-chip` | `#181818` | pílula de navegação (celular), "+", botões redondos do topo |
| `--lx-ring` | `inset 0 0 0 1px #2b2b2b` | contorno sutil (barra do tutor, cartões em destaque) |
| `--lx-ink` / `-2` / `-3` / `-4` | `#ffffff` / `#d9d9d9` / `#999999` / `#595959` | texto principal, saudação, apoio, terciário |
| `--lx-accent-grad` | `radial-gradient(55% 90% at 100% 50%, rgba(255,255,255,.12), transparent 70%), linear-gradient(90deg, #3e4de8, #4b5af4)` | **só** botão principal, orbe, botão do tutor |
| `--lx-accent-2` | `#707dff` | rótulos de destaque ("novo", "mais populares"), progresso |
| `--lx-accent-wash` | `#1b1d35` + brilho `radial-gradient(120% 90% at 100% 0%, rgba(112,125,255,.38), transparent)` | cartão em destaque |
| `--c-gold` | `#fdb300` | número da ofensiva |
| `--btn-claro` | fundo `#ffffff`, texto `#000000` | botão de destaque em cartão promocional |
| Raios | pílula `9999px` · `32px` (painel, seções, cartões-herói) · `24px` (cartões, campos) · `16px` · `6px` | |
| Sombras | quase nenhuma; profundidade por cor de superfície + `--lx-ring` | |

Disciplinas (nossas): manter as 4 cores, ajustadas para o fundo `#0d0d0d`, usadas só em pontos/ícones/etiquetas.

## 2. Tipografia
- **Figtree** (OFL, `@fontsource-variable/figtree`) em tudo; **JetBrains Mono** (OFL, `@fontsource-variable/jetbrains-mono`)
  em rótulos e números; **fonte pixel OFL** (ex.: Pixelify Sans ou Silkscreen — confirme a licença) só na saudação e na
  palavra de destaque dos títulos-herói. Embutir como woff2 (subconjunto latino).
- Escala: título da página **40/600, -0,02em** (celular 29) · título-herói 36/600 -0,02em · título de cartão 28/600
  -0,02em · seção 18/600 -0,02em · item de lista 15/600 +0,01em · corpo 14/400 `#999` (altura 1,4) · botão 13–16/600 ·
  legenda 12/400 `#999` · rótulo da navegação 11/600 +0,01em · **rótulo mono 12/500 MAIÚSCULAS +0,1em** (`#999` ou
  `#707dff`) · número mono 15/500 · saudação pixel 30/600 +0,03em `#d9d9d9` · destaque pixel ~42/600 +0,03em.

## 3. Estrutura
**Computador (≥ 1024 px):** trilho à esquerda de **80 px** (`--lx-rail`): logo no topo; itens de 72 × 58 com ícone em cima
e rótulo 11/600 embaixo (ativo branco, inativos `#999`), na ordem Início, Provas, Aplicativos, Eu, e o "+" redondo com o
rótulo "Começar"; no pé do trilho, indicadores compactos (estrelas/XP, ofensiva com número mono dourado, meta). Painel de
conteúdo começa em x = 80 e y = 12, fundo `#0d0d0d`, **raio de 32 px no canto superior esquerdo**. Coluna de conteúdo
centralizada com **largura máxima 1064 px**; título da página no topo (y ≈ 60) e botões redondos de 40 px (`#181818`) à
direita (buscar, criar). **Barra do tutor** fixa embaixo, centralizada: caixa 340 × 60, `#141414`, raio 32, `--lx-ring`,
preenchimento 6, com botão redondo de 40 px em degradê, campo em pílula `#1f1f1f` de 48 px de altura (texto 15 px) e
microfone.
**Celular (< 1024 px):** margens laterais de 16 px; título 29/600 no topo à esquerda e botão redondo à direita. Embaixo,
de baixo para cima: **pílula de navegação** 291 × 52 (`#181818`, raio pílula, 12 px da borda) com 4 ícones — o ativo
dentro de uma pílula interna mais clara — e o **"+" redondo de 52 px** ao lado; acima, a **barra do tutor** em pílula de
351 × 52. O conteúdo tem espaço inferior para não ficar atrás delas.

## 4. Telas (composição)
- **Início:** tela vazia e escura, saudação pixel centralizada (~y 260) e o **orbe**: halo radial de 340 px
  (`rgba(112,125,255,.2)` → transparente em 62%), aro de 132 px `#141414` com sombra interna, botão de 104 px em degradê
  com ícone branco, rótulo mono pequeno embaixo. Nada de cartões acima da dobra.
- **Provas:** título 40 px; cartão-herói `#141414` raio 32 (preenchimento 40/24/32) com ilustração 3D própria centralizada,
  título 36 px com a palavra final em fonte pixel, apoio 14 `#999`, dois botões em pílula de 44 px (secundário `#1f1f1f`,
  principal em degradê); "Comece por" (18/600) e grade 2 × 2 de cartões `#1f1f1f` raio 32 (96 px de altura, ícone à direita).
  Detalhe de prova numa folha: rótulo mono da área, título, etiqueta, instituição, dois blocos de número (tópicos,
  questões), lista numerada (número mono `#595959`), lista do que inclui, botão principal de largura total.
- **Aplicativos:** título 40 px + botões redondos; linha com **dois cartões-herói de 526 × 288, raio 32**: o da esquerda
  `--lx-accent-wash` (rótulo "Hoje 0/10" em pílula, título 28 px, apoio, botão em degradê, imagem à direita), o da direita
  com imagem de fundo do Lab mais usado, rótulo mono, título 36 px e botão redondo de play; "Desafios de hoje" em grade de
  3 colunas (miniatura, nome 15/600, botão "Jogar" em pílula `#1f1f1f`); depois destaques, novos, contadores por tipo e
  por matéria, e lista "Mais populares".
- **Lab aberto:** cena à esquerda ocupando a altura; barra de cima (voltar, ícone e título, "Matéria · Simulação",
  "Perguntar ao tutor", "Avaliar" vira "Favoritar", "⋯"); rótulo flutuante em pílula na parte em foco; régua de escala no
  canto inferior esquerdo; painel à direita com seletor de modo, instrução e área da atividade; rodapé com "Redefinir
  visualização", ação principal larga em degradê e "Opções".
- **Eu:** título; avatar redondo de 112 px com a inicial; nome 23/600; linha mono 10 px; cartão de convite `#141414` raio
  24; abas mono (ATIVIDADE / HORÁRIO); meta diária em minutos com a semana em letras 11 px; números grandes com rótulos
  mono; gráfico de barras de 3 meses; "Todas as estatísticas".
- **Folha do "+":** fundo `#141414` raio 32 sobre véu escuro; grupo de 4 atalhos redondos com rótulo (câmera, fotos,
  arquivos, questão); cartão "Criar preparação" com etiqueta mono "RECOMENDADO" em `#707dff`; listas agrupadas com ícone,
  título 15/600 e apoio 13 `#999`; ponto azul de "novo" no ícone.

## 5. Comportamento
Transições de 150–250 ms com desaceleração; folhas sobem de baixo (celular) ou abrem centralizadas (computador) com véu;
Esc e clique fora fecham; foco visível em anel `#707dff`; orbe com pulso lento do halo (parado em `prefers-reduced-motion`);
botões pressionados reduzem para 0,97.
