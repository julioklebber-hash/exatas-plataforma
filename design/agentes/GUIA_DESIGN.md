# Guia de design da Exatas + Labs — leitura obrigatória para qualquer agente que mexa em telas

Este guia diz **como** desenhar a plataforma. As tarefas (`TAREFA_DESIGN_NN_*.md`) dizem **o quê**. Quando houver
conflito: **dono > este guia > tarefa > sugestões de skill**. O validador (Claude) devolve entregas que não seguirem o guia.

---

## 1. Para quem e com que cara
- **Público:** estudantes de 15 a 20 anos se preparando para ENEM e vestibulares de Exatas. Não é app infantil nem
  painel corporativo: é um **app de estudos gamificado, sério e caprichado**.
- **Sensação:** escuro "espacial", organizado, motivador. O aluno abre e sabe em 3 segundos o que fazer hoje.
- **Referência (desde 10/12/2026): app da Astra AI, com fidelidade máxima (dono, 11/12).** A régua é
  `astra/ESPEC_VISUAL_ASTRA.md` (medidas, cores, fontes, composição e comportamento medidos no app): reproduza o mais
  idêntico possível. São nossos e nunca copiados: nome, logo, textos, ícones, ilustrações, a fonte pixel deles e o código.

## 2. Decisões fixas do dono (não discuta, aplique)
| Tema | Decisão |
|---|---|
| Tema | **Escuro "espacial" é o padrão** (fundo quase preto com estrelas discretas, brilho azul-violeta); claro como opção |
| Navegação | Computador: **trilho lateral de 80 px**; celular: **pílula embaixo** + **"+"**; nos dois, barra **"Pergunte ao tutor"** fixa embaixo (Início, Provas, Aplicativos, Eu) |
| Fonte | **Figtree** em tudo, **JetBrains Mono** em rótulos/números, fonte pixel OFL só em destaques (todas OFL, embutidas) |
| Disciplinas | Matemática **azul**, Física **laranja**, Química **roxo**, Biologia **verde** — sempre as mesmas |
| Proibido | mascote, foto do aluno (avatar com a inicial pode), ranking/placar entre alunos, videoaulas, emojis como ícone, setas de texto nos botões, números inventados |
| Material do aluno | **Permitido (10/12):** o aluno envia PDF, fotos, anotações e provas antigas; a plataforma lê e monta o plano |
| Dados | Tudo local no `state`; nada de banco sem aprovação do dono |

## 3. Tokens — nunca use cor, tamanho ou raio "solto"
Fonte única: `src/tema_exatas.css`. Use as variáveis; um `#hex` ou `px` solto em componente é motivo de devolução.
- **Superfícies e texto:** `--lx-bg` (fundo), `--lx-panel` (cartão), `--lx-raised` (campo/aninhado), `--lx-line` (borda),
  `--lx-text`, `--lx-muted` (apoio, ≥ 4,5:1), `--lx-faint` (só detalhe ≥ 14 px).
- **Ação:** `--lx-accent` / `--lx-accent-ink`. **Tutor IA:** `--c-tutor*` (só em coisas do Tutor).
- **Disciplinas:** `--c-mat`, `--c-fis`, `--c-qui`, `--c-bio` + `-wash` (fundo pastel) + `-ink` (texto sobre o pastel).
  Use a cor da disciplina só no que **identifica** a disciplina (chip, cartão de módulo, barra de progresso dela, cabeçalho
  da página dela). Botões de ação continuam em `--lx-accent`.
- **Estados:** `--c-ok` (acerto), `--c-err` (erro), `--c-warn` (atenção/revisão), `--c-gold` (medalha/XP), cada um com `-wash`.
- **Tipografia:** `--fs-xs` 12 · `--fs-sm` 13,5 · `--fs-base` 15 (corpo, altura de linha 1,55) · `--fs-md` 18 (título de
  cartão) · `--fs-lg` 24 (seção) · `--fs-xl` 26–34 (`h1`). Hierarquia por **tamanho e peso** (400/500/600/700), não por cor.
- **Espaço:** `--sp-1…6` = 4, 8, 12, 16, 24, 32 px. Cartão: padding 20 (16 no celular). Entre seções: 24–32.
- **Raio:** `--r-sm` 8 (chip, campo) · `--r-md` 12 (botão, item) · `--r-lg` 18 (cartão) · `--r-pill` (só selo/alternador).
- **Sombra:** `--sh-card` (cartão) e `--sh-float` (flutuante: Tutor, popover, cronômetro). Nada além disso.

## 4. Layout — páginas conectadas, não "jogadas de um lado"
- **Contêiner único** centralizado, largura máx. ~1280 px, grade de **12 colunas**, gutter 24 (16 no celular).
- **Computador:** conteúdo principal (8 col.) + coluna de contexto (4 col.: progresso, próximo passo, atalhos).
  Grades de cartões em 2–4 colunas. **Nunca** uma coluna estreita à esquerda com a direita vazia.
- **Celular (≤ 768 px):** uma coluna, mesma ordem de leitura, nada cortado, sem rolagem horizontal.
- **Cabeçalho de página** igual em todas as telas: caminho ("Física › Termologia"), `h1`, subtítulo de 1 linha, até 2 ações.
  Sem banner gigante. **O primeiro conteúdo útil aparece na primeira tela em 1280×800.**
- **Ligação entre telas:** todo fim de tela tem **"Próximo passo"** (assunto → Lab → questões → revisão → próximo assunto).
  Ao entrar numa matéria, a cor dela acompanha cabeçalho, chips e barras até o aluno sair dela.
- **Alinhamento:** tudo na grade; cartões lado a lado com a mesma altura; ritmo vertical pelos `--sp-*`.

## 5. Componentes (use os existentes; não crie variações)
- **Botões:** primário (preenchido `--lx-accent`), secundário (contorno), fantasma (só texto), perigo. Altura 40 px
  (44 no celular), raio `--r-md`, rótulo com **verbo** ("Começar", "Ver questões"). Sem setas de texto; ícone SVG só quando a
  direção importa. Desabilitado: contraste ≥ 3:1 e motivo visível ("Escolha uma alternativa").
- **Chips/filtros:** raio `--r-sm`, altura ≥ 36 (40 no celular), estado selecionado claro (fundo + borda + ✓ em SVG).
- **Cartão:** `--lx-panel`, borda `--lx-line`, `--r-lg`, `--sh-card`, título `--fs-md` 600.
- **Indicador (KPI):** número grande (`--fs-xl`, 700, `tabular-nums`, cor da disciplina ou `--lx-text`) + rótulo embaixo
  (`--fs-sm`, `--lx-muted`). Mesmo padrão em todas as telas.
- **Progresso:** barra (8 px, raio pill) e anel; sempre com o número escrito ("8 de 21"), nunca só a cor.
- **Abas/segmentado:** um único estilo (Hoje/Semana/Trilha é o modelo).
- **Estados obrigatórios** em toda tela/lista: carregando (esqueleto, não spinner infinito), **vazio honesto** (o que é,
  por que está vazio, 1 ação), erro (o que houve + como resolver), sucesso.

## 6. Gamificação (sem truque)
- Faixa de status: nível + barra de XP, ofensiva com recorde, últimas conquistas. Sem foto, sem ranking.
- XP e conquistas vêm **só** de `src/gamificacao.js`, a partir de atividade real. Nunca mostre número inventado.
- Recompensa visível e curta: "+10 XP" subindo, barra enchendo, medalha aparecendo (≤ 600 ms). Sem confete em tela cheia.
- Missões com meta clara ("3 de 5 questões") e o XP que valem.

## 7. Movimento
- Durações: **150 ms** (hover/press), **250 ms** (abrir painel, trocar aba), **400 ms** (entrada de tela, recompensa).
  Curva `cubic-bezier(.2,.8,.2,1)` para entrar, `ease-in` curto para sair.
- Só `transform` e `opacity` (nada que mexa no layout). Troca de tela com **View Transitions API** + fade de reserva.
- `prefers-reduced-motion: reduce` → estado final direto, sem animação. 60 fps no celular.

## 8. Ícones
- Um **único conjunto SVG** (traço 1,75, 20 px na interface, 24 px na navegação), cor `currentColor`.
- Decorativo: `aria-hidden="true"`. Botão só com ícone: `aria-label` com o verbo. Nada de emoji como ícone.

## 9. Texto (microcopy)
- Português do Brasil, direto, frases curtas. Títulos dizem o que é a tela ("Questões", "Plano da semana").
- **Sem frases de efeito** ("Seu tempo abre novas descobertas"), sem etiquetas em MAIÚSCULAS em cima de cada bloco.
- Primeira letra maiúscula só no início ("Revisar conceitos", não "Revisar Conceitos").
- Números e datas no formato brasileiro (1.047 questões, 9 de dezembro, 2,5 h).

## 10. Acessibilidade (o validador testa)
- Contraste: texto ≥ 4,5:1; texto grande e ícones ≥ 3:1 — nos dois temas.
- Foco visível em tudo que é clicável (`:focus-visible`, contorno 2 px `--lx-accent`, afastamento 3 px).
- Teclado: tudo alcançável e na ordem visual; `Esc` fecha painéis; nada preso.
- Alvos de toque ≥ 40 px (44 no celular). Informação nunca só por cor (acerto = cor + ✓ + texto).
- Um `h1` por tela, títulos em ordem; mudanças dinâmicas importantes com `aria-live="polite"`.

## 11. Tema escuro
Mesmas regras e componentes; só os tokens mudam. Fundo `--lx-bg` escuro, cartões um tom acima, cores de disciplina na
versão clara (já definidas no tema). Texto sobre amarelo/dourado é sempre escuro.

## 12. Labs (palco 3D/2D)
O palco segue o tema (fundo claro no tema claro). Rótulos sempre legíveis sobre a cena, cores dos objetos coerentes com
a disciplina, controles do Lab com os mesmos componentes do resto (≥ 40 px). O motor é dos agentes "Motor·…".

## 13. Checklist anti "cara de IA" (todas as respostas têm de ser "sim")
- [ ] Degradê só no botão principal, no orbe do Início e no brilho de fundo; nada de degradê espalhado em cartões.
- [ ] Nenhum emoji como ícone; um só conjunto de ícones SVG.
- [ ] Títulos diretos; nenhuma frase de efeito; MAIÚSCULAS só em rótulos pequenos e espaçados sobre números/contadores.
- [ ] Sem vidro/blur, sem brilho exagerado, no máximo 2 sombras.
- [ ] Tudo alinhado na grade; nenhum lado vazio; cartões lado a lado com a mesma altura.
- [ ] Dados reais ou estado vazio honesto; nenhum número de enfeite.
- [ ] Figtree em tudo; JetBrains Mono só em rótulos e números; pixel só na saudação e no destaque do título-herói.

## 14. Como usar a skill `ui-ux-pro-max` (instalada em `.agents/skills/`)
Rode no PowerShell, na raiz `pkg_homolog` (no Windows é `py`, não `python3`):
- Regra de UX/acessibilidade: `py .agents/skills/ui-ux-pro-max/scripts/search.py "focus not obscured" --domain ux`
- Gráfico certo para um dado: `py .agents/skills/ui-ux-pro-max/scripts/search.py "progress over time" --domain chart`
- Animação: `py .agents/skills/ui-ux-pro-max/scripts/search.py "list stagger reduced motion" --domain gsap`
- Ícone acessível: `py .agents/skills/ui-ux-pro-max/scripts/search.py "icon button accessible label" --domain icons`

**Aproveite** as regras de UX, acessibilidade, gráficos e o checklist de entrega. **Recuse** o que conflita com a seção 2:
a sugestão automática de "design system" da skill para "educação" propõe fontes infantis (Baloo/Comic Neue),
claymorphism e roxo como cor principal — **não use**; nosso público não é infantil. Não importe fontes/CSS de CDN (a
plataforma é offline: tudo embutido). GSAP não está instalado: prefira CSS/Web Animations.

## 15. Antes de entregar (o validador confere)
1. Build + **todos** os testes passando; testes adaptados em `design/agentes/design/TESTES_ADAPTADOS.md`.
2. Prints claro, escuro e celular (390×844) de cada tela mexida, em `design/agentes/design/prints/vN/`.
3. Checklist da seção 13 e da seção 10 respondidos no fim da conversa, com o que ficou faltando.
