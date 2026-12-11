# A1 — Tema escuro "espacial" como padrão + fonte nova · onda 1
Donos: `src/tema_exatas.css` e `src/fontes_exatas.css` (novo). **Não mexa no `src/build.py`** (é da A2: ela troca o tema
padrão para escuro e inclui o `fontes_exatas.css`). Leia `AGENTS.md`, `design/agentes/GUIA_DESIGN.md`, `design/agentes/PLANO_ASTRA.md` e `AUDITORIA_DESIGN_ASTRA.md`.
**Mantenha os nomes das variáveis** (`--lx-*`, `--c-*`, `--fs-*`, `--sp-*`, `--r-*`, `--sh-*`): mude só os valores (outros
agentes já usam esses nomes em paralelo). Pode criar variáveis novas. Ao mexer num bloco, tire os `!important` que não
forem necessários.

1. **Tema escuro passa a ser o padrão** (a troca da linha no `build.py` é feita pela A2): deixe as variáveis do escuro como
   a experiência principal; o claro continua no botão de tema.
2. **Paleta escura "espacial"** em `tema_exatas.css`: fundo quase preto (`--lx-bg` ~#07080c), cartões cinza-escuro
   (`--lx-panel` ~#15161c, `--lx-raised` ~#1d1f27), borda sutil, texto branco suave; ação **azul-violeta** (`--lx-accent`
   ~#5b5bf6, com leve degradê só no botão principal); cores das disciplinas ajustadas para brilhar no escuro mantendo
   contraste ≥ 4,5:1. Fundo com **campo de estrelas discreto** e um brilho azul-violeta suave no topo, em CSS puro
   (sem imagem externa, sem animação pesada; parado com `prefers-reduced-motion`).
3. **Formas:** cartões com raio maior (`--r-lg` 24 px), botões em pílula para a ação principal, sombras quase nulas no
   escuro (profundidade por cor de superfície e borda).
4. **Fonte Plus Jakarta Sans** (OFL, `@fontsource-variable/plus-jakarta-sans`, pode instalar) embutida em
   `src/fontes_exatas.css` como woff2 em base64 (só o subconjunto latino); números `tabular-nums`. Aposentar Bahnschrift e
   `--np-display`. Uma **fonte monoespaçada do sistema** (`ui-monospace`) só para rótulos pequenos em maiúsculas espaçadas
   sobre números/contadores e para destacar uma palavra em títulos grandes.
5. Tema claro: mesma estrutura, valores claros revisados (continua opção).

Testes: os checks do tema padrão vão quebrar de propósito (escuro volta a ser o padrão): adapte e registre em
`design/agentes/design/TESTES_ADAPTADOS.md`. Build + todos os testes passando. Prints (escuro, claro, celular) de Início,
uma matéria, Questões e um Lab em `design/agentes/design/prints/astra/A1/`.
