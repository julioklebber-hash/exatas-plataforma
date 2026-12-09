# Auditoria Visual 01 — Plataforma Exatas + Labs

Auditoria realizada sobre `Exatas_Labs_Questoes_Integradas.html` em três situações: **tema escuro** (1280×800), **tema claro** (1280×800) e **celular** (390×844, ambos os temas). Nenhum erro de console ou rolagem horizontal de página (`scrollWidth > innerWidth`) foi observado; os problemas abaixo são visuais, de contraste, de consistência e de ergonomia em telas estreitas. Prints de referência salvos em `design/agentes/design/prints/`.

---

## 1. Achados por tela

### 1.1 Visão geral (`visao-geral_*`)
- **Hierarquia:** Quatro cores de destaque competem logo na abertura — azul primário (`#6b9bff`/`#1f5fe0`), roxo do Tutor (`#8b5cf6`/`#6d28d9`), amarelo do botão **Modo foco** (`#ffd84d`) e links sublinhados em roxo (`Ver trilha`, `Montar o plano`). O bloco `Vamos montar sua rotina` perde peso visual frente ao painel lateral `Seu estudo em 5 ciclos`.
- **Espaçamento e alinhamento:** No topo global, o seletor `Foco · Todos os conteúdos` quebra o texto em duas linhas dentro da pílula. Os cartões lado a lado (`Vamos montar sua rotina` e `Seu estudo em 5 ciclos`) têm alturas desiguais, deixando área vazia à esquerda. Na barra lateral esquerda, o texto `SEU RITMO, SUA JORNADA` fica cortado na borda inferior em 800 px de altura.
- **Contraste e legibilidade:** No tema escuro, o botão **Modo foco** (`#ffd84d`) renderiza texto/ícone **brancos** sobre fundo amarelo vivo (contraste crítico, ~1,4:1; no tema claro o texto `#1a1405` fica legível). Datas e rótulos em `--lx-faint` (`#8391b2` sobre `#131b2e`) ficam apagados em tamanho 12–13 px.
- **Componentes inconsistentes:** O seletor `Hoje / Semana / Trilha` usa retângulos arredondados (`8–10 px`), os chips `ENEM / ITA/IME` usam pílula cheia (`999 px`) e os links de navegação misturam sublinhado roxo com botões sem borda.
- **Celular (390 px):** O botão flutuante **T Tutor** fica sobreposto à barra de navegação inferior (`#mainTabs`), cobrindo `Matemática`/`Física` e interceptando toques. Quatro alvos ficam abaixo de 36 px de altura (`Foco` 24 px, `Continuar no Lab →` 32 px, `Montar o plano...` 24 px, `Ver trilha` 25 px).

### 1.2 Plano semanal (`plano-semanal_*`)
- **Hierarquia:** O banner hero (`Seu tempo abre novas descobertas.`) ocupa quase 40% da dobra sem trazer dados acionáveis, empurrando o `Roteiro da semana` (os 7 dias) para a borda inferior da tela.
- **Espaçamento e alinhamento:** O selo `OBJETIVO / TODOS OS CONTEÚDOS` à direita do hero flutua sem alinhamento com os botões `← Hoje →` abaixo. Na grade de 7 colunas da semana, o botão flutuante **T Tutor** cobre parte do cartão de `Domingo 13`.
- **Contraste e legibilidade:** Os subtextos de métricas (`Distribuídas a partir da sua meta`, `20 h para a meta`) em `--lx-faint` (`#8391b2` escuro / `#64708a` claro) têm tamanho reduzido e baixo destaque frente aos números grandes.
- **Componentes inconsistentes:** Os botões `←`, `Hoje` e `→` usam contêineres retangulares (`10–12 px`) diferentes do controle segmentado de `Visão geral`; os 7 cartões de dia aqui têm visual distinto da faixa de 7 dias (`np-days`) da `Visão geral`.
- **Celular (390 px):** A grade de métricas empilha bem em 2×2, mas o seletor `Foco` no cabeçalho mede apenas 24 px de altura e o FAB **T Tutor** volta a cobrir itens da barra inferior.

### 1.3 Tutor IA (`tutor-ia_*`)
- **Hierarquia:** Boa clareza de entrada (`O que você quer aprender?`), mas o banner superior (`Seu plano de estudos com o tutor.`) repete a função do título logo abaixo, consumindo espaço vertical nobre.
- **Espaçamento e alinhamento:** O selo `Plano salvo neste dispositivo` fica isolado no canto direito do hero; os chips de disciplinas (`Matemática`, `Física`, `Química`, `Biologia`) ficam encostados na dobra inferior em 1280×800.
- **Contraste e legibilidade:** Rótulos em caixa alta de 11–12 px (`QUERO APRENDER...`, `ASSUNTOS ESCOLHIDOS 0/12`) em `--lx-faint` (`#8391b2` sobre `#131b2e`) ficam apagados no tema escuro; o placeholder do campo de busca também perde contraste.
- **Componentes inconsistentes:** Usa cartões no estilo `reference_shell` (`24 px`) com chips redondos (`999 px`) de borda fina, diferentes dos chips `np-chip` (`6 px`) da trilha. Ponto positivo: o FAB **T Tutor** é ocultado nesta aba.
- **Celular (390 px):** Sem sobreposição do FAB, porém o seletor `Foco` segue em 24 px de altura e o placeholder longo do campo de entrada trunca no meio da palavra.

### 1.4 Física — Universo de estudo (`fisica_*`)
- **Hierarquia:** Dois banners hero grandes empilhados em sequência (`Física. O que existe além do que podemos ver?` e, logo após os 5 KPIs, o bloco degradê laranja `Módulos de Física`), gerando ruído e empurrando a lista de assuntos para muito abaixo da dobra.
- **Espaçamento e alinhamento:** Na faixa de 5 indicadores (`Tempo de estudo` até `Meta nesta semana`), a grade quebra em 3+2 no celular deixando um 6º espaço vazio no canto inferior direito. A legenda da imagem (`Representação artística...`) fica minúscula (`~9 px`) colada na borda inferior direita.
- **Contraste e legibilidade:** No tema escuro, o gradiente laranja de `Módulos de Física` (`--np-phys: #fbae5c` misturado ao painel) contrasta bem com o título branco, mas o subtítulo em `--np-muted` (`#9aa7c4`) perde nitidez sobre o fundo alaranjado; o botão **Modo foco** na sidebar segue ilegível (branco no amarelo).
- **Componentes inconsistentes:** Convivem lado a lado duas linguagens: botões pílula (`Iniciar uma sessão`, `radius: 999 px`) de `reference_shell.css` e o hero quadrado com fonte `Bahnschrift` (`novo_painel.css`).
- **Celular (390 px):** Seis alvos menores que 36 px (`Foco` 24 px, chips de filtro 33 px, checkbox 12×12 px, link `Expandir módulos` 14 px) e sobreposição do FAB **T Tutor** sobre `Química`/`Biologia` na barra inferior.

### 1.5 Laboratórios — Catálogo e Lab aberto com aba 3D (`labs-catalogo_*`, `labs-aberto-3d_*`)
- **Hierarquia:** No catálogo, há quatro faixas introdutórias (hero com imagem, subtítulo `321 assuntos`, contadores e 4 cards de disciplina) antes de surgir o primeiro cartão de laboratório. No Lab aberto (`t_210`), a cena 3D e a bancada lateral (`SUA BANCADA`) têm ótima proporção.
- **Espaçamento e alinhamento:** No catálogo, há um vão vertical excessivo entre `Abrir o banco de questões →` e a linha `0 concluídos`. No Lab aberto, ao rolar, o título `Preencha os orbitais...` corta sob o cabeçalho fixo; no seletor `Subnível em destaque`, a seta `▼` quebra para uma segunda linha abaixo de `2p`.
- **Contraste e legibilidade:** **Defeito crítico no tema claro (desktop e celular):** no palco 3D, a legenda `.x3d-hint` (`Arraste para girar`) permanece em branco translúcido (`rgba(255,255,255,.75)`) sobre fundo cinza-claro, ficando praticamente invisível. Os rótulos flutuantes `O`, `K: 2`, `L: 6` são legíveis em ambos os temas, mas ficam muito próximos no celular.
- **Componentes inconsistentes:** No catálogo, os botões secundários (`Abrir o banco de questões →`, `Como experimentar ↗`, `Explorar ao acaso`) são retangulares (`10–12 px`), diferindo dos botões pílula de `Física` e `Simulados`. No Lab aberto, `Reiniciar` é um bloco vertical quadrado (`ícone + texto empilhados`), enquanto `Ampliar` é horizontal.
- **Celular (390 px):** Oito alvos abaixo de 36 px no Lab aberto (`Foco` 24 px, alternador `3D/2D` 34 px, botões `+`/`−`/`⟲` 34×34 px, sliders 24 px) e seis no catálogo (títulos clicáveis de 32 px). A barra de abas internas (`Teoria` … `Tutor IA`) rola horizontalmente até 683 px sem indicador claro de continuação; ao sair pela barra inferior com `?lab=...` na URL, a navegação pode travar na tela do Lab.

### 1.6 Questões — Banco e questão respondida errada (`questoes-banco_*`, `questoes-errada_*`)
- **Hierarquia:** O banco empilha dois cabeçalhos (`Um problema. Uma descoberta.` + cartão hero `O próximo passo é colocar a ideia à prova.`), empurrando os filtros de matéria para o rodapé da dobra. Na questão respondida errada, a hierarquia é muito boa: alternativa `A` marcada em vermelho (`✗ Sua resposta`) e caixa `Ainda não. Vamos por partes.` logo abaixo.
- **Espaçamento e alinhamento:** No banco e na questão respondida, o FAB **T Tutor** invade o canto inferior direito (cobrindo parte do cartão `Biologia` no banco e do cartão `HISTÓRICO DA QUESTÃO` durante a resolução).
- **Contraste e legibilidade:** Na questão respondida, o botão desabilitado `Conferir resposta ✓` fica com contraste baixo nos dois temas (azul médio com texto escuro no tema escuro; azul claro `#89aef2` com texto branco no tema claro). O botão textual `Preciso de uma pista` em `--lx-muted` sem contorno quase some ao lado do botão principal.
- **Componentes inconsistentes:** O botão `Montar meu treino →` usa raio `10–12 px` (diferente da pílula `999 px` de `Simulados`), `Histórico` usa fundo branco/elevado com borda fina e os cartões de matéria aqui usam contadores em fonte monoespaçada (`1 / 383`), ausente nos outros módulos.
- **Celular (390 px):** Quatro alvos abaixo de 36 px no banco (`Foco` 24 px, checkbox 13×13 px, busca 24 px, link de questão 25 px). Na questão respondida, o cartão de feedback lê-se bem, mas o FAB **T Tutor** cobre `Simulados`/`Roteiro de estudos` na barra inferior.

### 1.7 Simulados (`simulados_*`)
- **Hierarquia:** Tela limpa e clara para estado vazio, mas o banner superior (`Sua prática, no mesmo lugar.`) somado ao cartão central faz o aviso `Nenhum simulado publicado` ocupar a tela inteira sem oferecer prévia de como os simulados funcionam.
- **Espaçamento e alinhamento:** Bom respiro no cartão vazio centralizado; no canto inferior direito o FAB **T Tutor** aparece próximo à borda do cartão sem interferir no conteúdo principal no desktop.
- **Contraste e legibilidade:** O selo `Nenhum simulado publicado` em `--lx-muted` dentro de borda sutil tem contraste apenas razoável no tema escuro (`#9aa7c4` sobre `#131b2e`). Texto do corpo e botões primário/secundário têm ótimo contraste nos dois temas.
- **Componentes inconsistentes:** Usa botões pílula (`999 px`: `Praticar em Questões →` e `Ver meu roteiro`), diferente dos botões de `10 px` de `Questões` e `Visão geral`.
- **Celular (390 px):** Empilhamento limpo; apenas o seletor `Foco` (24 px) fica pequeno. Na barra inferior, `Roteiro de estudos` aparece cortado (`Roteiro de estud`) sob o FAB **T Tutor**.

### 1.8 Roteiro de estudos (`roteiro_*`)
- **Hierarquia:** Os três blocos iniciais (hero `O que estudar agora.`, aviso `Um ponto de partida...`, faixa de 3 contadores `0 / 0 / 8` e linha de filtros) ocupam 100% da altura de 800 px — nenhuma das 8 sugestões de estudo aparece acima da dobra.
- **Espaçamento e alinhamento:** Na barra de filtros (`Disciplina`, `Recorte do roteiro`, `Limpar seleção`), `Limpar seleção` fica desalinhado em altura em relação aos rótulos dos selects. O texto explicativo logo abaixo dos filtros fica parcialmente cortado na dobra.
- **Contraste e legibilidade:** **Problema de contraste no tema escuro:** o botão `Limpar seleção` aparece em azul escuro apagado (`--lx-accent` escurecido/mudo sobre `#131b2e`), difícil de ler. Os contadores `0 / 0 / 8` têm ótimo contraste.
- **Componentes inconsistentes:** A faixa de 3 contadores usa número grande + texto na mesma linha (`0 assuntos com atividade`), diferindo do padrão empilhado de `Questões` e `Plano semanal`.
- **Celular (390 px):** Filtros empilham sem quebrar; seletor `Foco` segue em 24 px e a barra inferior exibe `Roteiro de estud` cortado atrás do FAB **T Tutor**.

### 1.9 Preferências (`preferencias_*`)
- **Hierarquia:** **Única tela sem `<h1>` de abertura** — começa diretamente nos cartões `Parâmetros Gerais` e `Distribuição Semanal por Matéria`, quebrando a consistência de cabeçalho de página da plataforma.
- **Espaçamento e alinhamento:** Em `Horas por semana`, os chips de atalho quebram deixando `40h` órfão numa segunda linha no desktop. Em `Revisão Espaçada`, o FAB **T Tutor** cobre diretamente o rótulo `dias` à direita do campo numérico.
- **Contraste e legibilidade:** A legenda `h por semana · 2,9h/dia` dentro do controle de horas é muito pequena (`~10 px`) e apagada nos dois temas; o texto auxiliar sob `Descontar horas estudadas...` também usa contraste baixo (`--lx-faint`).
- **Componentes inconsistentes:** Os campos numéricos usam setas nativas do navegador em fundos escuros distintos dos controles do Lab, e os chips `10h–40h` (`radius: 8 px`) diferem dos chips de filtro de `Física` e `Tutor IA`.
- **Celular (390 px):** **Pior tela em ergonomia móvel (11 alvos < 36 px):** `Foco` (24 px), botões `−`/`+` (28×28 px), todos os 6 chips `10h–40h` (35×30 px) e checkbox (13×13 px). O stepper `− 20 +` fica espremido à esquerda dentro de uma caixa larga vazia à direita, e o FAB **T Tutor** cobre a própria aba ativa `Preferências` na barra inferior.

---

## 2. Sistema de design atual (`src/*.css` e folha base)

Atualmente existem **12 arquivos CSS em `src/`** (`app_shell.css`, `estudo_plus.css`, `experience_polish.css`, `lab_scenes.css`, `novo_painel.css`, `questions.css`, `reference_home.css`, `reference_learning.css`, `reference_shell.css`, `study_experience.css`, `theory.css`, `tutor_home.css`) somados ao `<style>` de `platform_observatorio_original.html`.

### 2.1 Variáveis de cor (7 famílias sobrepostas)

| Família | Variáveis existentes | Valor efetivo final (Escuro / Claro) | Sobreposição / repetição |
|---|---|---|---|
| **Casca (`--lx-*`)** | `--lx-bg`, `--lx-nav`, `--lx-panel`, `--lx-raised`, `--lx-line`, `--lx-text`, `--lx-muted`, `--lx-faint`, `--lx-accent`, `--lx-accent-ink`, `--lx-hover`, `--lx-shadow` | Definidas **3 vezes** em cascata (`base.html` → `reference_shell.css` → `novo_painel.css`). Vence `novo_painel.css`: fundo `#0b1120`/`#f2f5fb`, painel `#131b2e`/`#ffffff`, destaque `#6b9bff`/`#1f5fe0`. | **Repetida 3×** em arquivos diferentes com valores antigos sobrescritos (ex.: `--lx-accent` já foi verde `#187e6e`, roxo `#6d28d9` e hoje é azul `#1f5fe0`). |
| **Novo painel (`--np-*`)** | `--np-bg`, `--np-surface`, `--np-surface-2`, `--np-line`, `--np-text`, `--np-muted`, `--np-faint`, `--np-shadow`, `--np-primary`, `--np-primary-ink`, `--np-tutor`, `--np-tutor-strong`, `--np-tutor-wash`, `--np-tutor-ink`, `--np-marker`, `--np-done`, `--np-done-wash`, `--np-hot`, `--np-late`, `--np-grid`, `--np-math`, `--np-phys`, `--np-chem`, `--np-bio` | Mapeia os neutros para `--lx-*`; define acentos próprios (azul primário, roxo tutor `#8b5cf6`/`#6d28d9`, amarelo foco `#ffd84d`, verde `#34d399`/`#0f8a5a`, laranja/âmbar `#fb923c`/`#fbbf24` e 4 cores de matéria). | **Duplicata direta** de `--lx-*` nos 10 primeiros tokens (`--np-bg = var(--lx-bg)`, `--np-primary = #6b9bff/#1f5fe0` igual a `--lx-accent`). |
| **Labs e Tutor (`--v-*`)** | `--v-accent`, `--v-accent2`, `--v-green`, `--v-orange`, `--v-ink`, `--v-muted`, `--v-line`, `--v-surface`, `--v-soft`, `--v-paper`, `--v-tint` | Remapeadas em `novo_painel.css`, `tutor_home.css`, `experience_polish.css`, `questions.css` e `base.html`. Biologia sobrescreve `--v-accent` para `#167f83` no claro; `questions.css` define `--v-accent: #167f83/#7acccc` e `--v-soft: #e4f5f4/#163438`. | **Quase iguais / conflitantes:** `--v-green` (`#0f8a5a`/`#5fdc9e`) repete `--np-done`/`--np-bio`; `--v-orange` (`#c2410c`/`#fbae5c`) repete `--np-phys`/`--np-hot`; `--v-paper` recebe valores diferentes em `experience_polish.css` (`--lx-raised`), `novo_painel.css` (`--lx-bg`) e `tutor_home.css` (`--lx-panel`). |
| **Referência (`--ref-*`)** | `--ref-blue`, `--ref-blue-wash`, `--ref-purple-wash`, `--ref-green` | `--ref-blue` (`#6b9bff`/`#1f5fe0`), `--ref-blue-wash` (`#14254a`/`#e6eeff`), `--ref-purple-wash` (`#2a2050`/`#efe8fd`), `--ref-green` (`#84e3b1`/`#0a7a34`). | **Duplicatas exatas:** `--ref-blue` = `--lx-accent` = `--np-primary`; `--ref-purple-wash` ≈ `--np-tutor-wash`; `--ref-green` ≈ `--np-done`. |
| **Teoria (`--th-*`)** | `--th-accent`, `--th-ink`, `--th-line`, `--th-muted`, `--th-paper` | Todos são aliases diretos de `--v-*` em `theory.css`. | **Alias redundante** em 3º nível (`--th-*` → `--v-*` → `--lx-*`). |
| **Legadas (`--lab-*`, `--auto-*`, sem prefixo)** | `--lab-bg`, `--lab-ink`, `--lab-line`, `--lab-muted`, `--lab-surface`, `--lab-soft`, `--lab-purple`, `--lab-green`, `--lab-green-bg`, `--lab-orange`, `--lab-slider-accent`; `--auto-*`; `--bg`, `--ink`, `--muted`, `--p`, `--p2`, `--soft`, `--grad-from/via/to`, `--ring-color` | Maioria remapeada para `--lx-*` em `base.html` ou `reference_shell.css`; `--soft` iguala `--lx-hover`/`--ref-blue-wash`. | **Resíduos históricos** sem unificação; `--lab-slider-accent` tem 3 definições distintas em `experience_polish.css`. |

### 2.2 Variáveis de fonte, espaçamento, raio e layout

- **Fonte:** Apenas **1 variável** existe (`--np-display: "Bahnschrift", "DIN Alternate", "Roboto Condensed", "Arial Narrow", sans-serif` em `novo_painel.css`). As outras famílias estão fixas em código (`Inter, "Segoe UI", Arial, sans-serif` em `reference_shell.css` e `Georgia, 'Times New Roman', serif` em `theory.css`). Foram encontrados **72 tamanhos de fonte distintos** nos `src/*.css` (de `8px` até `clamp(88px, 17vw, 150px)`), sem nenhuma escala tipográfica em variáveis.
- **Espaçamento e layout:** Apenas **3 variáveis estruturais** existem: `--app-sidebar: 256px` (e `228px` em breakpoint), `--app-bottom: 68px` e `--ref-header-height` (`68px` em `app_shell.css` vs `80px`/`140px` em `reference_shell.css` — valor conflitante). Não há variáveis para margens, paddings ou gaps.
- **Raios e sombras:** Apenas **1 variável de raio** (`--app-radius: 12px` em `app_shell.css`), enquanto os arquivos usam **35 valores diferentes de `border-radius`** (`4px` a `32px`, `99px`, `100px`, `999px`). Existem **2 variáveis de sombra** quase iguais: `--lx-shadow` (repetida 3×) e `--study-card-shadow` em `reference_learning.css`, além de sombras literais em `.np-fab`, `.np-dock` e `.np-focus-mini`.

---

## 3. Proposta de Sistema de Design (Resumo Executivo)

### 3.1 Paleta unificada (fonte única em `--lx-*`, mantendo aliases para `--v-*`)
| Papel | Tema escuro (padrão) | Tema claro | Uso |
|---|---|---|---|
| **Base (`bg`)** | `#0b1120` | `#f3f6fc` | Fundo geral da página |
| **Superfície 1 (`surface`)** | `#131b2e` | `#ffffff` | Cartões, sidebar e cabeçalho |
| **Superfície 2 (`raised`)** | `#1b2742` | `#ebf0f8` | Campos, itens aninhados e hover |
| **Borda (`line`)** | `#283759` | `#d8e0ed` | Contornos de cartões e divisores |
| **Texto principal / secundário** | `#edf2ff` / `#9fb0cf` | `#121a2c` / `#52607a` | Corpo (≥ 7:1) e apoio (≥ 4,5:1) |
| **Destaque primário (Ação)** | `#6b9bff` (tinta `#07101f`) | `#1f5fe0` (tinta `#ffffff`) | Botão principal, aba ativa, foco |
| **Destaque Tutor IA** | `#8b5cf6` (tinta `#ffffff`) | `#6d28d9` (tinta `#ffffff`) | Exclusivo do Tutor IA |
| **Sucesso / Erro / Alerta** | `#34d399` / `#f87171` / `#fbbf24` | `#0f8a5a` / `#dc2626` / `#b45309` | Feedback, acertos, erros e revisões |

*Regra de contraste:* sobre `--marker` (`#ffd84d` no Modo Foco), fixar sempre texto escuro `#1a1405` com especificidade garantida nos dois temas.

### 3.2 Escalas de tipografia, espaçamento, raio e sombra
- **Tipografia (6 degraus):** `--fs-xs: 12px` (legendas e rótulos — eliminar textos < 12 px), `--fs-sm: 13.5px` (metadados e chips), `--fs-base: 15px` (corpo padrão, `line-height: 1.55`), `--fs-md: 18px` (títulos de cartão), `--fs-lg: 24px` (seções), `--fs-xl: clamp(26px, 2.8vw, 34px)` (`h1` de página, sempre presente). Usar `Inter` para interface e `Bahnschrift` apenas em números de métricas (`tabular-nums`) e títulos display.
- **Espaçamento (base 4 px):** `4, 8, 12, 16, 24, 32 px` (`--sp-1` a `--sp-6`), com padding interno padrão de cartão em `20 px` (`16 px` no celular) e respiro entre seções em `24 px`.
- **Raios de borda (4 níveis):** `--r-sm: 8px` (inputs, chips e controles pequenos), `--r-md: 12px` (botões e itens de lista), `--r-lg: 18px` (cartões e painéis), `--r-pill: 999px` (apenas badges de status e alternadores).
- **Sombras (2 níveis):** `--sh-card` (elevação discreta para cartões no claro e borda luminosa interna no escuro) e `--sh-float` (elementos flutuantes: dock do Tutor, popover e cronômetro).

### 3.3 Os 3 componentes que mais precisam ser unificados
1. **Botões (`primário`, `secundário`, `fantasma` e `desabilitado`):** hoje misturam raio `999 px` (`Física`, `Simulados`), `10 px` (`Visão geral`, `Questões`) e caixas verticais (`Reiniciar` no Lab), com contraste fraco no estado desabilitado. Unificar em um único conjunto de classes com altura mínima de `40 px` (`44 px` no celular) e raio `12 px`.
2. **Cabeçalho de página (`Page Header`):** substituir os banners hero gigantes e duplicados (`Física`, `Questões`, `Roteiro`, `Laboratórios`) e corrigir a ausência de `h1` em `Preferências` por um cabeçalho compacto único (título + subtítulo + até 2 ações), trazendo o conteúdo real para acima da dobra.
3. **Navegação móvel + gatilho do Tutor:** hoje 11 itens se espremem numa barra rolável onde `Roteiro de estudos` corta e o FAB **T Tutor** cobre os itens da direita. Fixar 5 destinos principais na barra inferior (`Hoje`, `Matérias`, `Labs`, `Questões`, `Mais`) e mover o botão do Tutor para acima da barra (`bottom: calc(var(--app-bottom) + 12px)`) ou para um ícone no topo.

### 3.4 As 5 mudanças de maior impacto (em ordem de prioridade)
1. **Desobstruir a navegação no celular e corrigir alvos de toque (< 36 px):** elevar o FAB **T Tutor** acima de `#mainTabs` (ou integrá-lo ao cabeçalho no mobile), enxugar a barra inferior sem cortes de texto e garantir altura mínima de `40–44 px` no seletor `Foco`, chips de horas e controles de Lab.
2. **Corrigir falhas imediatas de contraste nos dois temas:** forçar texto escuro `#1a1405` no botão amarelo **Modo foco** no tema escuro, dar cor escura a `.x3d-hint` (`Arraste para girar`) no palco 3D em tema claro, melhorar o contraste de `Limpar seleção` (`Roteiro`) e do botão `Conferir resposta` desabilitado (`Questões`).
3. **Compactar cabeçalhos hero e adicionar `h1` em Preferências:** eliminar heros duplicados (`Física`, `Questões`) e reduzir a altura dos banners em `Plano semanal`, `Laboratórios` e `Roteiro`, para que o aluno veja tarefas, assuntos e questões logo na primeira dobra.
4. **Unificar botões, chips e cartões de métricas:** padronizar raio (`12 px` para botões, `18 px` para cartões), remover a mistura de pílulas com retângulos para a mesma função e alinhar o grid de 5 KPIs de `Física` e o stepper de `Preferências`.
5. **Consolidar as variáveis CSS em uma única fonte de verdade:** eliminar as redefinições em 3 camadas de `--lx-*`, remover tokens mortos (`--ref-*`, `--th-*`, `--lab-*`, `--auto-*`) ou mantê-los como pontes simples para a paleta central, e adotar a escala única de 6 tamanhos de fonte e 4 raios de borda.
