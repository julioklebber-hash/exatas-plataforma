# Regras para agentes de IA neste repositório

Este arquivo é lido automaticamente por Codex, Gemini CLI, Qwen Code e outros agentes.

1. Leia antes de tudo `INSTRUCOES_PARA_OUTRA_IA.md` (regras gerais do projeto: onde pode e onde não pode mexer).
2. Tarefa atual (cenas 3D dos Labs): siga `design/labs3d/INSTRUCOES_AGENTES.md` e `design/labs3d/CONTRATO_3D.md`.
3. Valide sempre antes de entregar: `node design/labs3d/validar_cenas.mjs --lotes NN --detalhes` (só entregue com "✓ aprovado").
4. Trabalhe num branch próprio e abra Pull Request. Nunca faça commit no `main`.
5. PROIBIDO escrever no Supabase ou em qualquer banco de dados.
6. PROIBIDO colocar chaves, tokens ou segredos em código, commit, log ou PR.
7. Não instale dependências, não altere o motor (`src/lab_scene_engine.js`), os kits (`src/lab_scene_kits3d.js`) nem o HTML gerado.
8. Na dúvida, pare e pergunte ao usuário. Todo trabalho é revisado pelo Claude antes de entrar na plataforma.
