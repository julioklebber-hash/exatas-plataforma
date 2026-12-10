# Regras para agentes de IA neste repositório

Este arquivo é lido automaticamente pelos agentes do Google Antigravity, pelo OpenCode, pelo Codex e por outros.

## Papéis da equipe

| Quem | Faz |
|---|---|
| **Antigravity · agente "Labs 3D"** | Cenas 3D dos Labs, lotes 13 a 43. Só mexe em `design/labs3d/respostas/`. Tarefa atual: `design/agentes/TAREFA_LABS3D_lote13.md`. |
| **Antigravity · agentes "Motor·…"** | Motor 3D novo em ondas, uma microtarefa por agente: `design/agentes/motor/README.md` (Visual, Desempenho, Integração, Kits, QA). Cada um só mexe no **arquivo dono** da sua tarefa; nele o dono autorizou mexer no motor/kits. |
| **Antigravity · agente "Design"** | Design e telas da plataforma, uma tarefa por vez (`design/agentes/TAREFA_DESIGN_NN_*.md`). Só mexe nos arquivos que a tarefa citar. Plano geral: `design/agentes/PLANO_FASE2.md`. |
| **Antigravity · agente "Questões"** | Importa questões de vestibular dos PDFs oficiais (`questoes/FORMATO.md`). Só mexe em `questoes/<banca>/`. **Aguardando:** começa só na Etapa C do `design/agentes/PLANO_FASE2.md`. |
| **OpenCode** | Reserva: assume qualquer tarefa acima se o Antigravity estiver sem cota. |
| **ChatGPT (chat)** | Consultor de design: opina sobre prints e resumos; não edita arquivos. |
| **Claude** | Supervisor: escreve as tarefas, revisa, roda os testes, faz os commits e envia ao GitHub. |

Dois agentes nunca trabalham nos mesmos arquivos ao mesmo tempo. No Antigravity, peça confirmação do usuário antes de
rodar comandos no terminal; o navegador embutido serve só para abrir o HTML gerado e conferir a tela (sem login, sem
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
2. Para cenas 3D, leia `design/labs3d/INSTRUCOES_AGENTES.md` e `design/labs3d/CONTRATO_3D.md`.
3. Confirme com o usuário que nenhuma outra IA/sessão edita a pasta ao mesmo tempo.
4. Rode build e testes antes de mudar, para ter o ponto de partida. Tarefas 3D atuais: `design/agentes/TAREFA_LABS3D_lote13.md` e as do motor em `design/agentes/motor/`.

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

## Nunca

1. Commitar, fazer merge, criar branch ou enviar ao GitHub: os agentes deixam os arquivos prontos na pasta; o Claude revisa e commita.
2. Escrever no Supabase/banco, rodar migração/deploy ou mexer em segredo sem aprovação explícita do dono. Use só repositórios aprovados e não rode instaladores de terceiros.
3. Colocar chave/token/segredo em código, commit, log, PR ou prompt.
4. Instalar dependências, alterar o HTML gerado ou alterar o motor (`src/lab_scene_engine.js`) e os kits (`src/lab_scene_kits3d.js`) fora das microtarefas do motor que os tenham como arquivo dono.
5. Afrouxar testes para fazê-los passar. Adaptar uma asserção a uma mudança **intencional** pedida na tarefa é permitido, com registro em `design/agentes/design/TESTES_ADAPTADOS.md`.
6. Em cenas 3D, mexer fora de `design/labs3d/respostas/` (o validador atualiza `respostas/validacao.json`, isso é normal); defeito em kit/motor: descreva, não corrija.

Na dúvida, pare e pergunte ao usuário. Todo trabalho é revisado pelo Claude antes de entrar na plataforma.
