# Novo painel: estado para retomar (08/12/2026)

> **Congelado em 08/12.** O usuário aprovou a v2 ("Aprovo, integre") e a sessão original está integrando em `src/` a partir de `app.js`, `art.js`, `styles.css` e `plan_bridge.js`. Não mudar esses arquivos sem avisar a sessão original antes.

## Pedido do usuário
Redesenhar a plataforma tendo como base 3 imagens de referência de outra plataforma de estudos. Usar só o padrão de layout, sem marca, nome, frases ou arte de terceiros. Integrar o tutor de IA para acompanhar a rotina de aprendizado desde o zero.

Elementos da referência:
- Painel: metas por nível, XP da semana em anel, sequência de dias, comparativo, recorde, modo foco e tarefas diárias.
- Menu lateral.
- Grade de cursos por matéria.
- Trilha em 5 ciclos.

## Decisões tomadas
- **Marca e cores:** mantidas as da Exatas + Labs (roxo `#6d28d9` e as cores das matérias de LX_SCIENCE).
- **Comparativo:** compara o aluno com ele mesmo na semana anterior. A plataforma tem um só usuário, então não se inventa ranking com outros alunos.
- **5 ciclos sobre os níveis atuais** (gerado por `build_data.py`):

  | Ciclo | Conteúdo |
  |---|---|
  | Nivelamento | diagnóstico do tutor + Base (6º–9º): 36 de Matemática |
  | Básico I | 1ª metade do Básico (EM) de cada matéria: 100 |
  | Básico II | 2ª metade do Básico (EM): 99 |
  | Construção | Intermediário (21 de Matemática); nas outras matérias, prática e revisão espaçada do Básico, sem conteúdo novo |
  | Ataque | Avançado (ITA/IME): 65 + treino estilo prova |

- **Papel do tutor:**
  1. Integração inicial em conversa: objetivo, tempo, dias e matérias.
  2. Diagnóstico de nivelamento, que define o ciclo de cada matéria.
  3. Card "Plano de hoje" no topo do painel, com tarefas e XP (tipos de `tutor_plan_core.js`: revisão, aula, lab, questões).
  4. Modo foco por tarefa.
  5. Revisão semanal.
  6. Painel lateral do tutor disponível em todas as telas.
  7. Nota do tutor em cada ciclo dizendo o que falta para avançar.
- **Cenários do protótipo:** "Aluno novo (dia 0)" e "Semana 3 (dados de exemplo)". Os números de exemplo aparecem marcados como exemplo.

## Arquivos (pasta nova; nada em src/ foi alterado)
- `build_data.py`: gera `data.js` a partir de `src/topics.json`. **Feito.**
- `index.html`: estrutura com menu lateral, área principal, painel do tutor, botão flutuante e modo foco. **Feito.**
- `styles.css`: visual completo, responsivo. **Feito.**
- `app.js`: **Feito** (sessão de 08/12, depois do reinício). Inclui:
  - rotas `#painel`, `#trilha`, `#materias`, `#tutor`, `#questoes` e `#labs`;
  - os dois cenários;
  - conversa inicial com o tutor, que gera o primeiro plano dentro do tempo escolhido;
  - marcar tarefas, com XP, sequência e marca-texto;
  - pergunta do tutor depois de cada tarefa ("fácil", "no ponto", "difícil");
  - modo foco com cronômetro do tamanho da tarefa;
  - grade de módulos por matéria;
  - painel lateral do tutor.

## Versão 2 (08/12, ajustes pedidos pelo usuário)
- **Escuro é o tema padrão.** O tema claro continua disponível pelo botão no fim do menu, e a escolha fica salva na chave `exatas-novo-painel-tema`.
- **Visual mais próximo das fotos:**
  - azul primário `#3d7bfd`, violeta do tutor `#a78bfa`, marca-texto `#ffd84d`;
  - faixa da semana com XP por dia e 4 indicadores (anel de XP, sequência, comparativo, recorde);
  - card dos 5 ciclos ao lado do plano;
  - ilustrações isométricas originais em `art.js` (`window.NP_ART`), sem arte de terceiros.
- **Revisão da semana** (aba "Semana" do painel), calculada no aparelho a partir de `log`, `weekDays` e `dayXp`:
  - antes do último dia planejado, mostra a semana em andamento e a previsão no ritmo atual;
  - no fim da semana, propõe a nova meta: +10% se bateu, −10% (mínimo 200) se ficou abaixo de 60%, senão mantém;
  - lista "Para rever" (marcados como difícil, com "Incluir amanhã") e "O que ficou fácil";
  - mostra o XP por tipo de tarefa.
- **Conversa livre no formato real do labs-tutor:**
  - `buildRequest()` monta `{topicId, question, mode, corpusHash, history}` dentro das regras do contrato; o pedido aparece em "Pedido que seria enviado ao labs-tutor";
  - os modos explicar / pista / passo a passo estão no chat da página e no painel lateral;
  - citação da plataforma é botão (na integração chama `__openTheory`); citação de livro (`sectionId 'livro'`) é só texto;
  - `needsMoreContext` oferece a aula sugerida (`relatedTopic`);
  - erros 400/401/403/429/504 aparecem com mensagem amigável e a pergunta volta para o campo ("simular falha de conexão" na página do tutor);
  - as respostas são de exemplo e estão marcadas assim. Na integração, `fakeTutor()` é trocado pela chamada real.
- **Chave de armazenamento:** `exatas-novo-painel-prototipo-v2`. Cada registro de `log` tem `{day, topicId, topic, subject, kind, feeling, xp}`.
- **Verificado no navegador (v2):** escuro e claro, painel nos dois cenários, revisão da semana, os 3 fluxos do chat, trilha, matérias, celular 375×812, sem erros no console.

## Direção visual da v1 (substituída pela v2)
- **Tema:** caderno quadriculado, tinta `#15233f`, violeta do tutor `#6d28d9`, marca-texto `#ffe24d` para o que foi feito.
- **Tipografia:** Bahnschrift para títulos e números (estilo DIN, já vem no Windows); Segoe UI para o texto.
- **Elemento principal:** a folha "Plano de hoje". Os números ficam em mostradores sóbrios e a trilha aparece como régua de 5 trechos.
- **Primeira versão descartada:** o styles.css inicial (cartões iguais, sombra cinza, degradê roxo) foi trocado porque parecia "kit SaaS".

## Verificado no navegador
- Desktop (1366×860) e celular (375×812), sem rolagem horizontal e sem erros no console.
- Conversa inicial: 4 respostas geram diagnóstico, aula e lab em 50 minutos.
- Modo foco: concluir a tarefa soma +50 XP e abre o tutor com a pergunta de como foi.
- Cenário "Semana 3", trilha, matérias (Física: 15 módulos) e o pedido "trocar o plano" na conversa.

## Para ver
Configuração `novo-painel` em `.claude/launch.json` da pasta raiz da sessão (porta 8767, serve só esta pasta): http://localhost:8767/

## Formato de dados (enviado à Fork 1 e à sessão original)
Fica só no localStorage, na chave `exatas-novo-painel-prototipo-v1`:
- `profile`;
- `tasks`: kind `diag|review|theory|lab|questions`, com XP fixo por tipo;
- `xpWeek`, `xpLastWeek`, `xpGoal`, `streak`, `record`, `weekDays`;
- `cycles`, `now`, `chat`, `feedbackFor`.

Nenhuma migração.

## Avaliação da Fork 1 (backend e tutor), 08/12
Dá para fazer sem migração e sem deploy, com estes ajustes:
1. **Cada tarefa leva `topicId` (`t_N`).** Já aplicado no protótipo; o diagnóstico fica sem tópico. O labs-tutor recusa ids fora de `^t_[1-9]\d{0,2}$`.
2. **Conversa livre → labs-tutor:**
   - Enviar `question` (4–1600 caracteres), `mode`, `corpusHash` e `history` com as últimas 4 mensagens. `who: 'tutor'/'me'` vira `assistant`/`user`.
   - Tratar citações de livro (`sectionId 'livro'`) só mostrando o texto.
   - Se vier `needsMoreContext` com `relatedTopic`, oferecer a aula sugerida.
   - Erros 4xx/5xx/504 aparecem com mensagem amigável.
3. **Conversa inicial e feedback sem IA, no próprio aparelho:**
   - As respostas alimentam o `tutor_plan_core`.
   - "Difícil" vira um item de revisão do tipo `errors`, que o tutor_plan_core já transforma em "Reforço" no dia seguinte.
   - O tipo `diag` não existe em `src/tutor_plan_core.js`. Incluí-lo é com a sessão original.
4. **"Exemplo resolvido antes das questões":** os livros já têm trechos do tipo `exercicio_resolvido`, mas a busca não filtra por tipo. Filtrar pede mudança em `books.mjs` e `lab_search_books`, com migração e deploy, e fica para depois da aprovação.
5. **XP, sequência e ciclos no localStorage:** a versão web e o app (`app://exatas`) não sincronizam entre si, como já acontece hoje.
6. **Revisão da semana:** pode ser calculada localmente a partir de `tasks` e `weekDays`.

## Ajustes para a fase de integração (revisão da sessão original, 08/12)
A sessão original leu o protótipo e disse que dá para integrar com estes ajustes:
1. **Scripts.** O protótipo carrega 3 arquivos (`data.js`, `art.js`, `app.js`), mas o build exige exatamente 5 `<script>`.
   - Na integração, `app.js` e `art.js` viram módulos injetados no script que já existe.
   - `data.js` sai: os dados vêm de `window.EXATAS_TOPICS`, do `study_route_core` e do `ExatasTutorPlan`, que já estão na página.
2. **Estado.** O protótipo grava numa chave própria (`exatas-novo-painel-prototipo-v2`). No app, metas, XP, sequência, tarefas e o `log` de "como foi" precisam vir do state da plataforma (progresso, `state.tutorPlan`, cronômetro), para entrar no backup JSON/CSV e não duplicar o que o Plano e o Tutor já guardam. Campo novo entra no state com migração no `legacy_upgrade`.
3. **Tema.** O `styles.css` não define as variáveis `--v-*`.
   - Para os desenhos dos labs e as cenas 3D seguirem a paleta nova, o tema mapeia `--v-accent`, `ink`, `muted`, `line`, `surface`, `soft`, `paper`, `orange` e `green` para as cores do protótipo.
   - A v2 já tem as duas variantes: escuro (padrão) e claro. O accent passou a ser o azul `#3d7bfd`; o roxo fica para o tutor.
4. **Fontes.** Bahnschrift é do Windows, mas a pilha tem alternativas e nenhuma URL externa, então funciona offline e no Electron.
5. **Classes.** O prefixo `np-` evita colisão com as classes da plataforma.

Nada disso bloqueia a aprovação do visual pelo usuário.

### Ponte para o planejador real (Fork 1, 08/12)
`plan_bridge.js` (`window.NPPlanBridge`) troca o `planFirstDay` escrito à mão pelo `src/tutor_plan_core.js` real. Os testes estão em `plan_bridge.test.mjs`: `node --test design/novo_painel/plan_bridge.test.mjs` a partir de `pkg_homolog`, 10 de 10 passando (conferido pela Fork 2).
- **Funções:**
  - `buildPlan({core, topics, profile, today, tasks, feedback})`;
  - `tasksForDay(plan.today, {diagnosis, subject, minutes})`: cada tarefa sai com id `kind:t_N` e com `reason`, o "por quê" do planejador;
  - `reshapeToday(tasks, pedido, minutos)`.
- **Para os dias seguintes**, o estado precisa guardar:
  - `history`: as tarefas feitas, com `date` no formato AAAA-MM-DD;
  - `feedback`: `[{date, topicId, feeling}]`.
  O `log` atual guarda só o índice do dia da semana, sem a data.
- **Revisão da Fork 1 sobre o chat da v2, já aplicada no protótipo:**
  1. **Erros do labs-tutor.**
     - O servidor manda o código em `{error: 'CODIGO'}`.
     - O protótipo agora traduz pelo código (`ERROR_CODES`) e, se não houver, pelo status. Status cobertos: 404 `TOPIC_UNAVAILABLE`, 409 `CORPUS_MISMATCH`, 413 `BODY_TOO_LARGE`, 502 (`INVALID_MODEL_OUTPUT`, `MISSING_CITATIONS`, `ANSWER_LEAK`, `INVALID_UPSTREAM`) e 503 (`MODEL_UNAVAILABLE`, `TUTOR_NOT_CONFIGURED`, `BUDGET_UNAVAILABLE`, `CONTENT_UNAVAILABLE`).
     - Sem código nem status conhecido, a mensagem é a de tempo esgotado.
  2. **Integração: não chamar `fetch` direto.** Usar o `src/tutor_client.js`, que já cuida de:
     - token, origem e `corpusHash` (`window.EXATAS_THEORY_MANIFEST`);
     - `questionContext`;
     - modo assíncrono: com `LABS_TUTOR_PROVIDER = 'workspace_agent'`, a resposta vem como `{kind: 'agent_run', state, requestId}` e precisa de status, nova tentativa e última resposta. O simulador do protótipo não cobre esse modo.
  3. **`log` com data.** Cada registro guarda `date` no formato AAAA-MM-DD (data local), e não mais o índice do dia da semana. A revisão da semana só conta registros a partir do domingo desta semana, então semanas não se misturam na virada. É o mesmo formato de que o `plan_bridge` precisa para os feitos e o reforço.
- **Ainda não ligada no `app.js` do protótipo:** o servidor de prévia serve só esta pasta e não alcança `src/`. Fica para a integração, que já carrega o `ExatasTutorPlan`.

## Ainda não feito
- Trocar `fakeTutor()` pela chamada real ao labs-tutor (na integração; o formato já está pronto).
- Calcular o % de cada ciclo a partir do `study_route_core`.
- Integração em `src/`, feita pela sessão original depois da aprovação do usuário.

## Coordenação entre sessões
- **Sessão original (parte D):** design e Electron. Faz a integração em `src/` depois que o usuário aprovar o protótipo. Estava fazendo os labs 2D de Física.
- **Fork 1:** tutor, conteúdo e livros. Estava limpando os títulos dos trechos: `books/chunk.py` alterado e trechos regerados localmente. **Falta reimportar os 17 livros**, o que exige o usuário colar a chave no terminal.
- **Fork 2 (esta):** coordena o redesign e faz o protótipo.
- **Fork 3:** sem tarefa aberta. Corrigiu uma mensagem anterior: os livros e `books/**` são da Fork 1, não dela. Não edita `books/**` nem labs-tutor.

### Status de cada sessão na pausa
- **Sessão original (parte D):** pausada.
  - Labs 2D de Matemática (76) e Física (53) prontos e testados.
  - Química: `src/lab_scenes_2d_chem.js` escrito, ainda sem verificação nem build.
  - Faltam Biologia (26), o rebuild até não sobrar lab genérico, os testes de regressão e o instalador Electron.
  - Arquivos dela: `src/` inteiro, `src/build.py`, `tests/`, `vendor/three_entry.js`, `package.json` e `desktop/`.
- **Fork 1 (livros):**
  - Limpeza de títulos pronta e verificada, com mudanças em `books/chunk.py` e `books/manifest.json` (campo `footer_names`). São 25.451 trechos, sem dados pessoais.
  - **Reimportação concluída:** os 17 livros estão no banco com os títulos limpos, 25.451 trechos, conferidos pela Fork 1. Só dados mudaram.
  - O estado completo e o comando exato estão em `books/ESTADO_LIVROS.md`.
  - Arquivos dela: `books/**`, `labs-tutor/books.mjs`, a migração e o backup da biblioteca, e os testes de livros.
  - Compartilhados (avisar antes de mexer): `handler.mjs`, onde ela tem 2 linhas; `gemini_backend.test.mjs`; `Base_Conhecimento_Tutor.json` e `Banco_Questoes_Exatas.json` (parte B).

### O que o redesign não pode quebrar
- **Build (`build.py`):** aplica remendos sobre o texto exato de `platform_observatorio_original.html`. Qualquer mudança de markup ali quebra o build, e o build exige exatamente 5 tags `<script>`.
- **Funções globais:** `window.__goTab`, `__openLab`, `__openTheory`, `__openQuestion`, `__openQuestions`.
- **Aba e elementos:** aba `Tutor` (rótulo "Tutor IA") e os IDs `#tutorChatRoot`, `#tpFormHost`, `#labsRoot`, `#vScene`.
- **Cores:** variáveis CSS `--v-*` (accent, orange, green, ink, muted, line, surface, soft, paper). Os desenhos SVG e as cenas 3D dependem delas, então o tema novo precisa manter essas variáveis.
- **Estado salvo:** `state.tutorPlan` no localStorage.
- **Barra de % por ciclo:** calcular com os mesmos dados de progresso do `study_route_core`, sem contador novo. O `tutor_plan_core` não depende dos nomes de nível, então o mapeamento dos ciclos não o quebra.
- **Contrato do tutor (labs-tutor):**
  - Resposta: `{answer, steps[], checkQuestion, needsMoreContext, citations[], relatedTopic?, corpusHash}`.
  - Citação: `{id, topicId, sectionId, heading, sources:[{title, pages, coverage, note}]}`.
  - Citação de livro: `sectionId: 'livro'`. O cliente não pode tentar abrir uma seção com esse nome; precisa só mostrar `heading` e `sources`.
  - O cliente envia `topicId`, `question` e `corpusHash`.
- **Origens permitidas:** o site web e `app://exatas`.
- **IDs de tópico `t_N`:** não podem ser renumerados. A biblioteca de livros e a busca `lab_search_books` dependem deles.
- **Mudanças no servidor:** qualquer redeploy do labs-tutor ou dado novo no servidor (XP, sequência, metas) precisa de migração com aprovação e backup, combinada com a Fork 1. O protótipo começa usando só armazenamento local. Quando o protótipo estiver pronto, enviar à Fork 1 o formato de dados que ele espera (XP, sequência de dias, metas, ciclo da trilha e plano do dia do tutor).

O combinado com todas: nenhuma mudança grande de layout em `src/` antes de o usuário aprovar o plano.
