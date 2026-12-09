# Regras para agentes de IA neste repositório

Este arquivo é lido automaticamente por Codex, Gemini CLI, Qwen Code e outros agentes.

## Papéis da equipe

| Quem | Faz |
|---|---|
| **Codex (ChatGPT)** | Somente as cenas 3D dos Labs: lotes 04 a 43 (seção abaixo). |
| **Gemini e outros agentes** | Somente as integrações de projetos do GitHub escolhidos pelo dono, uma tarefa por vez, com instruções do revisor. Não mexem nas cenas 3D. |
| **Claude** | Coordena, define as tarefas, revisa e aprova tudo antes de entrar na plataforma. |

Faça só o que é do seu papel. Se a tarefa pedida não for do seu papel, pare e avise.

## Regras

1. Leia antes de tudo `INSTRUCOES_PARA_OUTRA_IA.md` (regras gerais do projeto: onde pode e onde não pode mexer).
2. Tarefa atual (cenas 3D dos Labs): siga `design/labs3d/INSTRUCOES_AGENTES.md` e `design/labs3d/CONTRATO_3D.md`.
3. Valide sempre antes de entregar: `node design/labs3d/validar_cenas.mjs --lotes NN --detalhes` (só entregue com "✓ aprovado").
4. Não faça commit nem crie branch: o revisor (Claude) faz o commit depois de aprovar.
4.1. Integrações do GitHub: use só repositórios aprovados pelo revisor; não rode scripts de instalação de terceiros sem autorização do dono.
5. PROIBIDO escrever no Supabase ou em qualquer banco de dados.
6. PROIBIDO colocar chaves, tokens ou segredos em código, commit, log ou PR.
7. Não instale dependências, não altere o motor (`src/lab_scene_engine.js`), os kits (`src/lab_scene_kits3d.js`) nem o HTML gerado.
8. Na dúvida, pare e pergunte ao usuário. Todo trabalho é revisado pelo Claude antes de entrar na plataforma.
