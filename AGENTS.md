# Regras para agentes de IA neste repositório

Este arquivo é lido automaticamente por OpenCode, Jules, Codex e outros agentes.

## Papéis da equipe

| Quem | Faz |
|---|---|
| **OpenCode** | Cenas 3D dos Labs: lotes 12 a 43 (`design/labs3d/INSTRUCOES_AGENTES.md`). Trabalha na pasta local. |
| **Jules** | Tarefas da plataforma (design, Estudo+, telas), uma por vez, descritas em `design/agentes/TAREFA_JULES_NN_*.md`. Entrega por pull request. |
| **Codex** | Supervisor: revisa os lotes 3D entregues pelo OpenCode. |
| **Claude** | Supervisor: define as tarefas, revisa design e plataforma, junta os PRs e faz os commits. |

Faça só o que é do seu papel. Se a tarefa pedida não for do seu papel, pare e avise.

## Regras

1. Leia antes de tudo `INSTRUCOES_PARA_OUTRA_IA.md` (regras gerais do projeto: onde pode e onde não pode mexer).
2. Cenas 3D dos Labs: siga `design/labs3d/INSTRUCOES_AGENTES.md` e `design/labs3d/CONTRATO_3D.md`.
3. Cenas 3D: valide sempre antes de entregar: `node design/labs3d/validar_cenas.mjs --lotes NN --detalhes` (só entregue com "✓ aprovado").
4. Não faça commit na `main` nem merge. Agentes locais (OpenCode) não criam branch: deixam os arquivos prontos e o revisor faz o commit. O Jules trabalha no branch e no pull request dele, no GitHub; o merge é só do revisor (Claude).
4.1. Integrações do GitHub: use só repositórios aprovados pelo revisor; não rode scripts de instalação de terceiros sem autorização do dono.
4.2. Antes de entregar, rode os testes: `PYTHONUTF8=1 python3 src/build.py` (ou `py`), todos os `tests/check_*.js` e `node --test design/novo_painel/plan_bridge.test.mjs`. Não altere testes para fazê-los passar.
5. PROIBIDO escrever no Supabase ou em qualquer banco de dados.
6. PROIBIDO colocar chaves, tokens ou segredos em código, commit, log ou PR.
7. Não instale dependências, não altere o motor (`src/lab_scene_engine.js`), os kits (`src/lab_scene_kits3d.js`) nem edite à mão o HTML gerado (ele só muda pelo `build.py`).
8. Na dúvida, pare e pergunte ao usuário. Todo trabalho é revisado pelo Claude antes de entrar na plataforma.
