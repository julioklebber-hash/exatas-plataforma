# Tarefa Design 03 — Novo visual nas demais telas + funções da fase 2

Agente: **Antigravity · "Design"**. Leia antes `AGENTS.md`, `design/agentes/PLANO_FASE2.md`,
`design/agentes/TAREFA_DESIGN_02_painel.md` (o padrão aprovado) e a skill **`.agents/skills/ui-ux-pro-max/SKILL.md`**
(use as buscas dela para contraste, tipografia, gráficos e UX; a direção visual da Tarefa 02 vale mais em caso de conflito).

O Painel novo (Tarefa 02) foi aprovado e é o modelo. Agora o mesmo padrão vai para o resto da plataforma, sem "cara de IA":
sem degradês genéricos (só no destaque principal de cada tela), sem emojis como ícones (SVG de um conjunto único), títulos
diretos sem frases de efeito, sem etiquetas em MAIÚSCULAS em cima de tudo, sem blur/vidro, no máximo 2 níveis de sombra.
Sem foto do aluno, sem ranking, sem mascote, sem videoaulas, sem importar/exportar arquivos (nada de "Exportar PDF").

## Blocos (faça na ordem; build + todos os testes ao fim de cada bloco)
1. **Matérias em camadas (Ciclos)** — Matemática, Física, Química, Biologia: disciplina → módulo → assunto → itens do assunto
   (Teoria, Lab, Questões, Revisão), com caminho no topo ("Física › Termologia › Dilatação"), barra de progresso por módulo,
   "Marcar como concluído" no assunto e trilha com etapas. Cartões de módulo na cor da disciplina (`--c-*` / `--c-*-wash`).
2. **Banco de questões** — filtros em 3 painéis: *O que estudar* (disciplina, módulo, assunto), *Desafio* (dificuldade,
   não feitas, erradas, marcadas para revisão) e *Preferências* (quantidade, com/sem resolução). **Filtros salvos** (nomear,
   aplicar, apagar) e **pastas** de questões do aluno (criar, renomear, adicionar/remover questão). Deixe o filtro
   **Banca/Ano** pronto na interface, mostrando só "Exatas + Labs" por enquanto (as provas entram depois, na Etapa C).
3. **Vestibulares** — nova área com cartões por disciplina e por prova. Enquanto não houver provas importadas, estado vazio
   honesto ("As provas do ENEM e de vestibulares entram em breve") — nada de números inventados.
4. **Materiais** — listas de exercícios por disciplina/módulo **geradas do nosso banco** (abrir a lista = começar o treino).
5. **Desempenho** — simulados e prática: total, acertos, erros, taxa por disciplina com barras, evolução no tempo (linha) e
   anel de acertos. Sem ranking e sem comparação com outros alunos. Estado vazio honesto quando não houver dados.
6. **Demais telas no padrão** — Plano semanal, Tutor IA, Laboratórios (catálogo e Lab aberto, sem mexer no palco 3D),
   Roteiro, Simulados e Preferências: cabeçalho compacto, componentes únicos, indicadores no padrão do Painel, primeira
   tela útil em 1280×800 e alvos de toque ≥ 40 px no celular.

## Regras de dados
- Tudo **local**, no `state`, normalizado na leitura (ex.: `state.bancoQuestoes = {filtrosSalvos, pastas}`,
  o progresso dos assuntos reaproveitando `state.topics`). Nada de banco/Supabase.
- XP e conquistas continuam vindo de `src/gamificacao.js` (concluir assunto pode valer como atividade do dia).

## Pode mexer em
`src/*.css`, `src/*.js` de interface (não `lab_scene_engine.js`, `lab_scene_kits3d.js`, `lab_scenes_*.js`, arquivos gerados),
`src/build.py` (só via `once(...)` e lista de módulos), arquivos novos em `src/` e testes.

**Testes (autorizado pelo dono):** pode adaptar testes existentes que quebrarem por mudança **intencional** de texto,
classe ou disposição. Atualize a asserção (não apague o check; se o elemento sumiu, teste o que o substituiu); **nunca**
afrouxe checks de comportamento (estado, respostas, plano, XP, navegação, acessibilidade, 5 tags `<script>`). Se quebrar por
defeito de comportamento, corrija o código. Registre cada asserção alterada em `design/agentes/design/TESTES_ADAPTADOS.md`
(arquivo:linha, antes → depois, motivo). Funções novas ganham checks novos.

## Entrega
1. Build, `tests/check_*.js`, `node --test tests\*.test.mjs`, teste do plano e `tests/check_*_database.mjs`: tudo passando.
2. Prints em `design/agentes/design/prints/v3/` (claro, escuro e celular) de cada tela.
3. No fim da conversa: arquivos alterados, o que foi feito em cada bloco (1–6), testes adaptados e o resultado dos testes.
