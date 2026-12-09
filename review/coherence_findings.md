# Revisão de coerência da plataforma — Roteiro, Simulados e estados iniciais

Este documento registra os achados do HTML anterior à revisão. A verificação posterior dos fluxos corrigidos está em `revision_independent_review.md` e `revision_independent_validation.json`; não interpretar este inventário histórico como uma lista de defeitos ainda abertos na entrega atual.

## Escopo e evidência

Revisão independente somente de leitura do código entregue. Fonte principal: `Exatas_Labs_Questoes_Integradas.html`, SHA-256 `d4e451fc442d4e7bcdc63483d213ec22b8f8e03448d58bda9abbab7086a1545b`. Também foram lidos `src/platform_questions_bridge.js`, `src/questions_ui.js` e a extração anterior do script principal em `review/platform_current.js`.

As verificações de comportamento abaixo executaram os scripts reais do HTML com `tests/dom_harness.js` em uma VM Node.js, com armazenamento isolado em memória. Nenhum dado de aluno ou arquivo de produção foi alterado. Não houve navegador, captura de tela ou homologação visual. A identificação precisa da faixa branca não é uma conclusão desta revisão de coerência; o exame dos seletores está a cargo da revisão de CSS.

## Achados concretos e aceitação sugerida

### COH-01 — Objetivo de prova aparece como escolha já feita

**Prioridade: alta para o pedido atual.** `DEFAULT_CONFIG.provaAlvo` contém `ITA/IME`. Na inicialização sem armazenamento prévio, `lxHeaderGoal` mostra `ITA/IME`. O mesmo valor participa do planejamento, da identificação de assuntos fora da meta e das preferências.

**Evidência:** `DEFAULT_CONFIG`; `computeScenario`; `enhanceUI`; os controles `headerProvaAlvo`, `cfgProvaAlvo` e `simProvaAlvo`.

**Ajuste indicado:** novas instalações e reset devem distinguir objetivo ainda não escolhido de objetivo confirmado. O roteiro inicial pode recomendar fundamentos sem selecionar uma prova pelo aluno. Manter intacta uma preferência explicitamente salva em estados anteriores; um valor antigo sem histórico não permite afirmar retrospectivamente que foi escolhido pelo usuário.

**Aceitação:** em armazenamento vazio, o cabeçalho e o roteiro não afirmam uma escolha de ITA/IME. Selecionar um objetivo mantém o mesmo valor após navegação e recarga. Abrir páginas, por si só, não confirma preferência nem altera progresso. Se a meta semanal de 20 horas continuar como valor inicial de estimativa, sua apresentação deve identificá-la como sugestão ajustável.

### COH-02 — Quatro assuntos começam em andamento sem atividade

**Prioridade: alta para a recomendação adaptativa.** As linhas de `RAW_TOPICS` acrescentam `[Status:Estudando]` a `t_1`, `t_2`, `t_122` e `t_123`. `buildInitialTopics()` transforma essas marcações em estado do aluno, embora todos tenham zero horas, nenhuma questão e nenhuma revisão.

**Reprodução observada:** após responder apenas uma questão de Biologia, os quatro IDs acima continuavam com `status='Estudando'` e sem evidência de atividade. A resposta de Biologia foi registrada corretamente em seu próprio assunto.

**Ajuste indicado:** remover os marcadores do estado inicial das novas instalações/reset. Para dados antigos cuja origem é ambígua, não apagar atividade salva; o novo recomendador pode exigir horas, questões ou revisão para descrever um assunto como continuidade real.

**Aceitação:** o primeiro acesso apresenta 321 assuntos não iniciados. Uma resposta ou sessão muda apenas o assunto efetivamente utilizado. A leitura do roteiro não marca nenhum assunto como iniciado.

### COH-03 — A prescrição fixa 30/70 permanece fora da aba Roteiro

**Prioridade: alta para evitar contradição após a troca do roteiro.** Além das fases fixas de `renderRoteiro`, `renderTheoryPracticeBalance` mostra `Meta do Roteiro: 30% Teoria / 70% Questões`. O mesmo bloco declara `Equilibrado` para qualquer participação de questões a partir de 65%, inclusive 100%, e `Faça mais questões` abaixo desse valor. Ele é usado no painel Observatório por `lxScenarioPlanner`.

**Ajuste indicado:** manter a distribuição real de horas de teoria e questões, retirando a meta universal e o julgamento de equilíbrio não escolhido. O texto deve descrever os registros; recomendações de próxima atividade podem vir do algoritmo e explicar o motivo.

**Aceitação:** o painel e o roteiro não exibem uma proporção obrigatória sem preferência. Os valores reais de horas continuam somando corretamente. Uma sessão apenas de teoria não recebe automaticamente um diagnóstico negativo.

### COH-04 — Simulados é um formulário de registro externo com data preenchida

**Prioridade: alta; já faz parte da alteração principal.** A página atual pede data, nome de prova e acertos/totais por área. O campo de data nasce com o dia atual; o exemplo de nome menciona provas externas; os totais começam em 45/15/15/15. A interface vazia instrui o aluno a preencher esse formulário.

**Evidência observada:** no HTML entregue, `formAddSimulado` existe e o campo `input[type=date]` apresentou `2026-12-07` na execução isolada. A lista usa `state.simulados`, que contém registros anteriores, não definições de provas disponíveis para realizar.

**Ajuste indicado:** enquanto não houver simulados internos publicados, apresentar um estado vazio honesto com caminho para a prática já disponível. Retirar o formulário de data/resultados externos. Preservar registros anteriores no backup e, se exibidos, identificá-los como histórico anterior, separado da disponibilidade de simulados internos.

**Aceitação:** a aba não contém campo de agendamento/data nem formulário para digitar resultados externos. Não anuncia simulados inexistentes. Navegar pela nova aba não elimina `state.simulados` ou outras atividades salvas.

### COH-05 — Prática dentro da plataforma não aparece na constância ou no histórico recente

**Prioridade: média; comportamento reproduzido.** `applyQuestionAttempt` registra a questão no histórico com `hours:0` e `exercicios:1`, corretamente sem fabricar tempo. Porém, o cálculo de `analytics.streak` usa apenas `hoursByDate>0`, e `renderPainel` filtra o histórico recente com `Number(l.hours)>0`.

**Reprodução:** em estado inicial, responder corretamente `autor_t_260_conceito` e voltar ao painel. O registro persistido inclui a questão e o acerto, mas o painel apresenta `Constância 0 dias seguidos` e o estado vazio `Sua jornada começa aqui / Começar minha primeira sessão`.

**Ajuste indicado:** contar dias com atividade real de questões além das sessões, sem aumentar as horas. No histórico recente, mostrar a prática como quantidade de questões/respostas em vez de tempo. Se for mantida uma métrica exclusiva de cronômetro, o rótulo precisa dizer isso explicitamente.

**Aceitação:** responder uma questão sem cronômetro deixa as horas em zero, mas a interface reconhece a atividade. Repetir uma resposta não duplica o crédito curricular. Abrir uma questão sem responder não gera constância nem registro de estudo.

### COH-06 — Preferências ainda apresenta a plataforma como planilha

**Prioridade: baixa; ajuste de texto.** `renderConfiguracoes` usa `Restaurar Planilha Original` e descreve uma alternativa de cálculo como `regra original da planilha`. O roteiro antigo também menciona colunas de planilha, que deixarão de ser relevantes na nova interface.

**Ajuste indicado:** usar termos do produto, como `Reiniciar progresso` e uma descrição direta do efeito da preferência de carga horária. O aviso do reset deve enumerar também questões, rascunhos, favoritos, lotes importados e treino em andamento, pois essa informação faz diferença antes da decisão do aluno.

**Aceitação:** o texto de preferências corresponde ao aplicativo; reset continua exigindo a confirmação já existente e o backup permanece disponível. Não executar reset durante a revisão de design.

## Limites e pontos preservados

- Não foi confirmado um novo problema de perda de dados nos caminhos inspecionados; a nova implementação deve incluir o caso de preservação de histórico antigo ao retirar o formulário de Simulados.
- A revisão não recomenda mudar fórmulas, gabaritos, os 321 assuntos ou as 1.047 questões.
- A regra de crédito único das questões é correta para impedir duplicação e deve ser mantida.
- As horas zero de uma questão respondida são corretas; o problema de COH-05 está na apresentação e na definição de atividade, não na ausência de tempo inventado.
- Os resultados desta leitura e das sondagens lógicas não certificam aparência em dispositivos, contraste renderizado, foco real do navegador ou tecnologias assistivas.
