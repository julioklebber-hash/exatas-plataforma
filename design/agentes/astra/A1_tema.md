# A1 — Tema escuro como padrão + fontes · onda 1 · fidelidade máxima à `design/agentes/astra/ESPEC_VISUAL_ASTRA.md`
> **Prints de referência:** `design/agentes/astra/prints_referencia/` (ver `LEIA.md` de lá). Entregue com print seu × print da referência lado a lado.
Donos: `src/tema_exatas.css` e `src/fontes_exatas.css` (novo). **Não mexa no `src/build.py`** (é da A2: ela troca o tema
padrão para escuro e inclui o `fontes_exatas.css`). Leia `AGENTS.md`, `design/agentes/GUIA_DESIGN.md`, `design/agentes/PLANO_ASTRA.md` e `AUDITORIA_DESIGN_ASTRA.md`.
**Mantenha os nomes das variáveis** (`--lx-*`, `--c-*`, `--fs-*`, `--sp-*`, `--r-*`, `--sh-*`): mude só os valores (outros
agentes já usam esses nomes em paralelo). Pode criar variáveis novas. Ao mexer num bloco, tire os `!important` que não
forem necessários.

1. **Tema escuro passa a ser o padrão** (a troca da linha no `build.py` é feita pela A2): deixe as variáveis do escuro como
   a experiência principal; o claro continua no botão de tema.
2. **Paleta = seção 1 da `design/agentes/astra/ESPEC_VISUAL_ASTRA.md`**, valor por valor (fundo `#0d0d0d`, superfícies `#141414` / `#1f1f1f` /
   `#181818`, contorno `#2b2b2b`, textos `#fff` / `#d9d9d9` / `#999` / `#595959`, degradê `#3e4de8 → #4b5af4` só no botão
   principal, `#707dff` nos destaques). **Sem campo de estrelas** no app (fundo liso, como na referência); o único brilho
   é o halo do orbe. Cores das disciplinas ajustadas ao fundo, com contraste ≥ 4,5:1.
3. **Formas:** raios `9999` / `32` / `24` / `16` / `6` da espec; sombras quase nulas (profundidade por superfície + contorno).
4. **Fontes (seção 2 da espec):** **Figtree** (`@fontsource-variable/figtree`) em tudo, **JetBrains Mono**
   (`@fontsource-variable/jetbrains-mono`) em rótulos e números, e uma **fonte pixel OFL** (Pixelify Sans ou Silkscreen;
   confirme a licença) só na saudação e na palavra de destaque. Embutir em `src/fontes_exatas.css` como woff2 em base64
   (subconjunto latino). Escala de tamanhos exatamente a da espec. Aposentar Bahnschrift, Inter e `--np-display`.
5. Tema claro: mesma estrutura, valores claros revisados (continua opção).

Testes: os checks do tema padrão vão quebrar de propósito (escuro volta a ser o padrão): adapte e registre em
`design/agentes/design/TESTES_ADAPTADOS.md`. Build + todos os testes passando. Prints (escuro, claro, celular) de Início,
uma matéria, Questões e um Lab em `design/agentes/design/prints/astra/A1/`.
