# Regras para agentes de IA neste repositório

Este arquivo é lido automaticamente pelos agentes do Google Antigravity, pelo OpenCode, pelo Codex e por outros.

## Papéis da equipe

| Quem | Faz |
|---|---|
| **Antigravity · agente "Labs 3D"** | Cenas 3D dos Labs, lotes 13 a 43. Só mexe em `design/labs3d/respostas/`. Lote 14 entregue (em validação). **Produção de lotes pausada** até o Lab-modelo ser aprovado (`design/agentes/astra/L_lab_modelo.md`). |
| **Antigravity · agentes "Motor·…"** | **Pausados (11/12):** foco total no design. Entregue o que estiver em andamento como está, para validação. Volta depois do design: `design/agentes/motor/README.md`. |
| **Antigravity · agentes "Design·…"** | **Foco total da equipe (11/12).** Plano: `design/agentes/PLANO_ASTRA.md`; análise: `design/agentes/AUDITORIA_DESIGN_ASTRA.md`. Onda 1 em paralelo: Design·Tema (`astra/A1_tema.md`), Design·Navegação (`astra/A2_navegacao.md`, única dona do `build.py`), Design·Lab (L1 de `astra/L_lab_modelo.md`). Onda 2: uma tela por agente (`astra/B_telas.md`). Só mexe nos arquivos donos. |
| **Antigravity · agente "Questões"** | Importa questões de vestibular dos PDFs oficiais (`questoes/FORMATO.md`). Só mexe em `questoes/<banca>/`. **Aguardando:** começa só na Etapa C do `design/agentes/PLANO_FASE2.md`. |
| **Codex (terminal)** | Executor de tarefas avulsas em arquivos que nenhum agente do Antigravity esteja usando. **Tarefa atual: `design/agentes/astra/A3_componentes.md`** (componentes, ícones e métricas de design); depois, QA e limpeza da onda 2 (`astra/B_telas.md`). |
| **OpenCode** | Reserva: assume qualquer tarefa acima se o Antigravity estiver sem cota. |
| **ChatGPT (chat)** | Consultor de design: opina sobre prints e resumos; não edita arquivos. |
| **Claude** | **Validador**: revisa o que os agentes entregam, roda todos os testes, aprova ou devolve, faz os commits e envia ao GitHub. |

Dois agentes nunca trabalham nos mesmos arquivos ao mesmo tempo. Pode rodar build, testes e `npm` no terminal sem pedir
confirmação; o navegador embutido serve só para abrir o HTML gerado e conferir a tela (sem login, sem
formulários, sem sites externos). Ao terminar, liste no fim da conversa: arquivos alterados, como testou e o resultado.

Faça só o que é do seu papel. Se a tarefa pedida não for do seu papel, pare e avise.

## Tarefas pequenas, sem simplificar

- **Uma conversa = uma tarefa pequena:** um arquivo dono e poucos itens. Tarefa com blocos (ex.: `TAREFA_DESIGN_03`):
  **um bloco por conversa**; ao terminar o bloco, pare e entregue.
- **Não simplifique para caber.** Faça cada item por inteiro, como está escrito. Se um item não couber ou você não souber
  fazê-lo bem, entregue os outros completos e diga claramente, no fim, o que ficou faltando e por quê. Nunca troque um
  requisito por uma versão "mais simples" sem avisar.
- **Trabalho em conjunto:** vários agentes podem rodar ao mesmo tempo **só** se os arquivos donos forem diferentes
  (veja a tabela da onda em `design/agentes/motor/README.md`). Precisa mudar um arquivo de outro agente? Pare e descreva.
- Ao terminar, a resposta final traz: arquivos alterados, o que foi feito em cada item, o que ficou faltando, testes e resultado.

## Antes de começar

1. Leia `INSTRUCOES_PARA_OUTRA_IA.md` inteiro (fonte canônica de onde pode/não pode mexer).
   **Mexeu em tela, CSS ou visual?** Leia antes `design/agentes/GUIA_DESIGN.md` (obrigatório; o validador devolve o que não seguir).
2. Para cenas 3D, leia `design/labs3d/INSTRUCOES_AGENTES.md` e `design/labs3d/CONTRATO_3D.md`.
3. Confirme com o usuário que nenhuma outra IA/sessão edita a pasta ao mesmo tempo.
4. Rode build e testes antes de mudar, para ter o ponto de partida. Labs: produção de lotes pausada até o Lab-modelo (`design/agentes/astra/L_lab_modelo.md`); tarefas do motor as do motor em `design/agentes/motor/`.

## Comandos (PowerShell, na raiz `pkg_homolog`)

- Build: `$env:PYTHONUTF8=1; py src/build.py`. Use `py` (o `python3` do PATH é o atalho da Store). `npm run build` roda também `src/build_theory_seed.py`.
- A maioria dos `tests/check_*.js` lê o HTML **gerado**; rode o build antes: `Get-ChildItem tests\check_*.js | ForEach-Object { node $_.FullName }`.
- Testes Node: `node --test tests\*.test.mjs`; plano: `node --test design\novo_painel\plan_bridge.test.mjs`.
- SQL: `node tests\check_*_database.mjs` roda em PGlite local (WASM), **sem** banco hospedado. Não deixe de rodar por achar que acessa servidor.
- Cenas 3D (obrigatório antes de entregar): `node design/labs3d/validar_cenas.mjs --lotes NN --detalhes`, só entregue com "✓ aprovado"; depois `node tests\check_lab_scenes.js` e `node tests\check_lab_kits3d.js`.

## Regras que quebram o build

- O HTML final precisa ter **exatamente 5 tags `<script>`**; `build.py` aborta se mudar.
- `build.py` usa `once(old,new)`: o trecho antigo precisa aparecer exatamente o número esperado, senão o build para com "Expected N, found M".
- São gerados; edite a fonte, nunca à mão: `Exatas_Labs_Questoes_Integradas.html`, `src/compiled_content.js`, `src/compiled_theory.js`, `src/vendor_three.js`.
- Código novo entra pela lista `modules` do `build.py` (ou pela emenda logo após `tutor_home.js`, se precisar de `state`/`renderApp`).
- `src/np_plan_bridge.js` é cópia idêntica de `design/novo_painel/plan_bridge.js`: mude os dois juntos e rode o teste do plano.

## Liberdade dos agentes (decisão do dono, 10/12/2026)

Para agilizar, os agentes podem fazer **todas as mudanças necessárias na plataforma**, inclusive no motor
(`src/lab_scene_engine.js`), nos kits (`src/lab_scene_kits3d.js`), no `src/build.py`, nos CSS/JS e nos testes, desde que:
- o arquivo seja o **arquivo dono** da sua tarefa naquele momento (o coordenador do teamwork divide os arquivos);
- testes adaptados a mudanças **intencionais** fiquem registrados em `design/agentes/design/TESTES_ADAPTADOS.md`, sem
  afrouxar checks de comportamento;
- **pacotes npm** podem ser instalados se tiverem licença MIT, BSD, Apache-2.0 ou ISC (ou fontes OFL), com versão fixa no
  `package.json`; liste cada um no fim da conversa. Tudo o que a página usa entra **dentro do HTML** (empacotado como
  `src/vendor_three.js` ou embutido no CSS): a plataforma funciona offline e continua com exatamente 5 `<script>`;
- exceção (dono, 11/12/2026): **modelos 3D prontos (GLB)** ficam fora do HTML e carregam ao abrir o Lab, só pelo L5 de
  `design/agentes/astra/L_lab_modelo.md` (licença CC0 ou CC-BY com crédito; gerados por IA só com aprovação do dono);
- build e **todos** os testes passem antes de entregar.

## Nunca

1. Commitar, fazer merge, criar branch ou enviar ao GitHub: o Claude valida e commita.
2. Escrever no Supabase/banco, rodar migração/deploy ou mexer em segredo sem aprovação explícita do dono.
3. Colocar chave/token/segredo em código, commit, log, PR ou prompt.
4. Copiar código, CSS, ícones ou textos de projetos GPL/AGPL ou de outros sites (só ideias); editar à mão arquivos gerados
   (`Exatas_Labs_Questoes_Integradas.html`, `src/compiled_*.js`, `src/vendor_three.js`).
5. Afrouxar testes para fazê-los passar, ou apagar dados/progresso do aluno.

Na dúvida, pare e pergunte ao usuário. Todo trabalho é revisado pelo Claude antes de entrar na plataforma.
