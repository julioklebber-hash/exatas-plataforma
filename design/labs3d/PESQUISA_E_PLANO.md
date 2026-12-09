# Labs 3D: pesquisa e plano (08/12/2026)

Objetivo: cada assunto de Física, Química e Biologia com um laboratório 3D denso, ligado à
teoria da matéria. Depois, um banco de conteúdo robusto (de 1 GB) no lugar do HTML único de
156 MB.

**Restrição atual: nenhuma ação no banco de dados (Supabase) nesta etapa.**

---

## 1. O que já está pronto (passo 1: enviar ao Gemini)

| Arquivo | O que é |
|---|---|
| `CONTRATO_3D.md` | Contrato técnico e pedagógico que o Gemini deve seguir. Inclui a API do motor 3D, 9 regras obrigatórias, o que conta como "denso" e o esquema JSON do conteúdo de apoio. |
| `catalogo_labs3d.json` | Os 200 assuntos (85 de Física, 53 de Química e 62 de Biologia), cada um com o lab atual (controles, fórmula e resultado) e a teoria resumida. |
| `lotes/lote_NN_*.md` | 43 lotes de até 6 assuntos. Cada lote é autocontido: traz o contrato e os dados, e pode ser colado sozinho numa conversa nova do Gemini. |
| `indice_lotes.json` | Lista de lotes, com os assuntos e o tamanho de cada um. |
| `gerar_lotes.js` | Regenera tudo a partir do HTML construído: `node design/labs3d/gerar_lotes.js` |

Hoje, 26 dos 200 assuntos já têm cena 3D. O Gemini deve **refazer as 26 com mais
densidade** e criar as outras 174.

**Como devolver:** cada lote pede exatamente dois blocos de código. Eles são salvos como
`respostas/lote_NN.js` (as cenas) e `respostas/lote_NN.json` (o conteúdo de apoio).

**Colando à mão no Gemini:** `copiar_lote.ps1 <n>` copia o lote; depois rode
`salvar_resposta.ps1 <n>`, copie a resposta do Gemini e tecle Enter no terminal.

### Envio automático: `enviar_gemini.mjs`

Rode na pasta `pkg_homolog`, num terminal PowerShell:

```
node design/labs3d/enviar_gemini.mjs --lotes 1     # teste com um lote
node design/labs3d/enviar_gemini.mjs               # todos os que faltam
```

- **A chave** é digitada no terminal e não aparece na tela. Ela não é gravada em arquivo
  nem em log; o script troca a chave por `[chave]` em qualquer mensagem de erro. Se a
  variável `GEMINI_API_KEY` já existir naquela sessão do terminal, ela é usada.
- **O modelo** é escolhido automaticamente: o "pro" mais novo que a chave tiver. Para
  conferir, use `--listar-modelos`; para forçar outro, `--modelo <id>`.
- **Respostas cortadas** (limite de tamanho) ou incompletas: o script repete o pedido
  **um assunto por vez**, só para os que faltaram, e junta tudo.
- **Erros de cota ou servidor** (429, 5xx): o script espera e tenta de novo, até 5 vezes.
  Chave recusada interrompe tudo.
- **Retomável**: lotes já completos são pulados. Para refazer um lote, use
  `--refazer --lotes 7`.
- **Saída**:
  - `respostas/lote_NN.js` e `lote_NN.json`;
  - `respostas/brutas/` com o texto exato que o Gemini devolveu;
  - `respostas/relatorio_envio.json` com status, motivo de fim e tokens de cada lote.
- **Segurança**: o script não executa o código recebido. Ele só compila o JS para checar a
  sintaxe e confere se todos os assuntos vieram nos dois blocos.
- **Outras opções**: `--pausa <s>` (padrão 5), `--temperatura <n>` (padrão 0.4),
  `--timeout-min <n>` (padrão 15).

---

## 2. O que a pesquisa recomenda

### 2.1 Bibliotecas para as simulações (todas de licença permissiva)

| Ferramenta | Para quê | Licença | Recomendação |
|---|---|---|---|
| **three.js** (já em uso, r187) | Motor 3D | MIT | Manter. O contrato do Gemini usa só o núcleo, sem imports. |
| **3Dmol.js** | Moléculas reais (PDB, SDF), superfícies, ligações | BSD-3 | **Sim, para Química e Bioquímica.** É leve e cabe num lab "Molécula real". |
| **Mol\*** | Proteínas, DNA e ribossomos em escala grande | MIT | Sim, mas só numa etapa posterior (Biologia celular e molecular). É pesado; carregar sob demanda. |
| **Rapier** (WASM) | Física de corpos rígidos: colisões, plano inclinado, molas | Apache-2.0 | Sim, para Dinâmica. O manual do three.js o recomenda e diz que o cannon-es está parado. |
| **troika-three-text** | Texto nítido dentro da cena 3D | MIT | Opcional. Os rótulos HTML atuais já resolvem. |
| **myPhysicsLab** | Cerca de 50 simulações físicas de referência (pêndulos, molas, colisões) | Apache-2.0 | **Usar como referência de modelagem numérica** (integradores, energia). Pode ser adaptado com atribuição. |
| **PhET** (phetsims) | Referência pedagógica | **GPLv3** no código das simulações | **Não copiar código.** A GPL contaminaria a plataforma. Serve só como inspiração de design pedagógico. |

### 2.2 Dados científicos reais

- **PubChem (PUG REST)** tem coordenadas 3D de moléculas (SDF) via
  `rest/pug/compound/name/{nome}/SDF?record_type=3d`. A ideia é baixar uma vez, na
  construção, as cerca de 150 moléculas do currículo e embuti-las como dados, para que as
  cenas mostrem geometria real e não posições inventadas.
  Antes, confirmar a política de uso de dados do PubChem (é um recurso do governo dos EUA).
- **RCSB PDB** fornece estruturas de proteínas e DNA para o Mol\* e o 3Dmol (hemoglobina,
  DNA B, ATP sintase).

### 2.3 Conteúdo textual aberto, para aprofundar a teoria ("a plataforma está rasa")

| Fonte | Licença | Cuidado |
|---|---|---|
| OpenStax (Física, Química, Biologia) | Varia por livro: CC BY 4.0 em alguns, CC BY-NC-SA em outros | Conferir a página de licença **de cada livro**. Se for NC, uso comercial exige permissão. |
| LibreTexts | Varia **por página** (CC BY, CC BY-NC-SA, "Undeclared") | Ler a seção "Detailed Licensing" de cada página. |

Recomendação: usar essas fontes como **referência para o Gemini escrever texto original**
(o contrato já exige código e texto originais), registrando a obra e a seção em
`referencias`. Não colar trechos.

### 2.4 Banco de conteúdo de 1 GB (etapa futura; nada agora)

O HTML único de 156 MB não escala. A proposta é separar o **app** (leve) do **conteúdo**
(um banco):

| Opção | Onde roda | Prós | Contras |
|---|---|---|---|
| **SQLite + better-sqlite3** com FTS5 | Desktop (Electron) | Muito rápido, 1 GB é tranquilo, busca de texto integrada (FTS5), um arquivo só | Precisa de outra solução na web |
| **PGlite** (já está no `package.json`, 0.6.2) | Desktop e web | É Postgres de verdade, com o mesmo SQL do Supabase e suporte a pgvector (busca semântica para o tutor) | Ainda em fase alfa, uma conexão só, sem benchmark público em 1 GB |
| **Supabase Postgres** (nuvem) | Servidor | Fonte da verdade, atualização sem novo instalador, RLS | Depende de internet e tem custo de armazenamento |

**Recomendação (para decidir depois):**
- **Supabase** é a fonte da verdade do conteúdo (tabelas `materia`, `modulo`, `assunto`,
  `teoria_secao`, `lab`, `cena3d`, `questao`, `molecula`), com versão por assunto.
- O desktop baixa um **pacote SQLite** (FTS5) e o atualiza de forma incremental.
- O app carrega cada matéria e cada cena **sob demanda**, e não mais tudo no HTML.
- Busca semântica (pgvector) para o tutor citar trechos do próprio conteúdo.

### 2.5 Validação automática do que o Gemini entregar

Ferramentas a construir antes da inserção:
1. **Validador estático**:
   - procurar APIs proibidas (`import`, `fetch`, `document`, `setTimeout`, `eval`);
   - checar se o ID existe e se as chaves dos controles batem com o lab;
   - validar o JSON contra o esquema do contrato.
2. **Validador de execução**:
   - rodar cada cena no motor real, com cada controle em mín, máx, meio e padrão;
   - verificar que não há exceção nem `NaN` nas posições;
   - checar o limite de 400 objetos e 2.000 pontos.
3. **Teste visual**: usar Puppeteer com WebGL por software (SwiftShader ou llvmpipe) para
   tirar um print de cada cena e gerar uma galeria de revisão. O próprio three.js usa
   Puppeteer nos testes E2E.
4. **Revisão de conteúdo**:
   - checar se as perguntas têm 4 opções e uma resposta correta;
   - checar se as fórmulas batem com `compute()` do lab;
   - garantir pt-BR em tudo.

---

## 3. Plano em etapas

| Etapa | O quê | Quem | Banco? |
|---|---|---|---|
| **1** | Colar os 43 lotes no Gemini e salvar as respostas em `respostas/` | Usuário (ou script automático, ver abaixo) | Não |
| **2** | Validador estático, de execução e visual, mais um relatório por lote; pedir correção ao Gemini para o que falhar | Claude | Não |
| **3** | Integrar as cenas aprovadas ao lab e o conteúdo de apoio à página da matéria (seções "O que observar", "Experimentos", "Erros comuns" e "No mundo real") | Claude | Não |
| **4** | Moléculas reais (PubChem, 3Dmol.js) e física de colisões (Rapier) onde fizer sentido | Claude | Não |
| **5** | Modelo do banco de conteúdo, migração (**com backup antes e aprovação explícita**) e pacote SQLite do desktop | Claude, com aprovação do usuário | **Sim, só aqui** |

---

## Fontes

- 3Dmol.js: https://3dmol.csb.pitt.edu/doc/ e https://npmjs.com/package/3dmol
- Mol\*: https://molstar.org
- Física no three.js (Rapier e cannon-es): https://threejs.org/manual/en/physics
- Rapier: https://npmjs.com/package/@dimforge/rapier3d
- Licença do PhET: https://phet.colorado.edu/en/licensing/html
- myPhysicsLab (Apache-2.0): https://myphysicslab.com/develop/docs/Building.html e https://github.com/myphysicslab
- PGlite: https://pglite.dev/docs/about e https://github.com/electric-sql/pglite
- better-sqlite3: https://cdn.jsdelivr.net/gh/wiselibs/better-sqlite3@master/README.md
- PubChem, acesso programático: https://pubchem.ncbi.nlm.nih.gov/docs/programmatic-access
- Licenças do OpenStax: https://help.openstax.org/s/article/Licensing-information-of-OpenStax-textbooks
- Licenças do LibreTexts (exemplo): https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(LibreTexts)/zz%3A_Back_Matter/21%3A_Detailed_Licensing
- troika-three-text: https://www.npmjs.com/package/troika-three-text
- WebGL headless para testes: https://developer.chrome.com/blog/supercharge-web-ai-testing
