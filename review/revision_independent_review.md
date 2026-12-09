# Verificação adicional da integração — Roteiro, Simulados e atividade

**Resultado: 10 de 10 sondagens aprovadas, sem erro de console e sem bloqueador confirmado nos fluxos examinados.**

HTML verificado: `Exatas_Labs_Questoes_Integradas.html`.

SHA-256 da revisão original: `92e048281bc64f9c03f415ee70f389b8f67ccac7474d2f19f7cf840987f0a36f`.

Após o ajuste exclusivamente de CSS no menu Foco e nos controles dos Labs, as mesmas dez sondagens foram reexecutadas e aprovadas no HTML de SHA-256 `6cf05d2fc82fdcd3c73d8edb39ff4be0812e94a2b78d0578532c1851bb4bea21`. O resultado atual está em `revision_independent_validation.json`; a comparação que confirma os quatro scripts e a marcação funcional inalterados está em `native_controls_validation.json`. Essa reexecução não constitui homologação visual.

O teste executou os scripts efetivamente incorporados ao arquivo, em Node.js VM com o DOM determinístico do projeto. As ações usaram os controles e seus listeners registrados; o auxiliar de testes também interpreta atributos de evento quando presentes no HTML. A data do teste foi fixada em 07/12/2026 para tornar a verificação reproduzível.

A mesma suíte foi reexecutada após a adaptação visual ao EnemWiki, com 10/10 resultados aprovados no SHA-256 `6e9e32fc37ec2dbca8229db3936a3ac8145dc1c41c11ebfe8078c6fc7af71142`. A nova navegação e a página inicial também receberam teste dirigido separado, registrado em `reference_design_validation.json`.

## Fluxos exercitados

| Fluxo | Resultado observado |
| --- | --- |
| Primeiro acesso e abertura do Roteiro | Objetivo neutro, todos os 321 assuntos não iniciados e oito sugestões iniciais. As quatro primeiras contemplam as quatro disciplinas. Abrir o Roteiro não grava progresso ou adesão a uma trilha. |
| Filtros do Roteiro e navegação | Disciplina e recorte persistem após recarga; limpar restaura a seleção ampla. Os botões levam ao Lab, às questões do assunto e à trilha correta. Os dados de progresso dos tópicos não mudam nessa navegação. |
| Recomendação após erro e correção | A resposta errada faz o assunto aparecer como reforço. O botão abre a questão efetivamente errada. Corrigir a resposta remove o motivo de erro, preservando o resultado inicial e um único crédito curricular. |
| Revisão vencida | Um registro datado com revisão vencida passa à frente das sugestões iniciais e abre o exercício correspondente. Abrir essa revisão não cria uma nova tentativa. |
| Simulados e registros anteriores | A aba não contém formulário de data nem cadastro de resultados externos. Explica que não há simulado interno publicado. Dois registros antigos, um objetivo escolhido e um assunto já dominado permanecem intactos. Nomes antigos são escapados como texto. |
| Atalhos para prática | Os quatro atalhos conduzem aos bancos corretos: Matemática 383, Física 299, Química 179 e Biologia 186. O botão geral mostra as 1.047 questões. |
| Reconhecimento de questões no painel | Uma questão respondida sem cronômetro aparece no histórico e produz um dia de atividade. As horas permanecem em zero. A prescrição universal de 30%/70% não aparece no painel. |
| Treino em andamento e rascunho | Após passar pelo Roteiro e por Simulados, o treino retoma sua própria resposta e mantém o rascunho. Não há tentativa adicional nem crédito duplicado. |
| Progressão após prática suficiente | Três questões distintas corretas por cada um dos oito assuntos iniciais fazem a interface recomendar oito assuntos seguintes. Duas questões distintas, mesmo com uma repetição adicional, mantêm a recomendação de continuidade. Nenhum assunto é marcado como dominado e não há horas criadas. |
| Incorporação de estilos | O HTML contém a camada de estilos da revisão e declarações de foco. Esta verificação é estrutural e não atesta a aparência renderizada. |

## Prova independente de progressão

O critério implementado em `src/study_route_core.js` requer ao menos três questões distintas com resultados atuais, datas válidas, revisão futura, acerto na meta configurada e ausência de erros ou revisões pendentes. A prontidão para explorar outro assunto não modifica o status de domínio.

A sondagem nova respondeu às questões pelos controles reais da interface, sem inserir registros artificiais no estado. Primeiro respondeu corretamente duas questões distintas de cada um dos oito assuntos inicialmente recomendados, repetindo uma delas mais uma vez. A lista ainda apresentava os mesmos assuntos como continuação: repetir a mesma questão não substituiu a terceira questão distinta.

Depois da terceira questão distinta correta de cada assunto, com a meta configurada em 80% e as revisões futuras, a sequência passou de `t_1, t_122, t_207, t_260, t_2, t_123, t_208, t_261` para `t_3, t_124, t_209, t_262, t_4, t_125, t_210, t_263`. Esse resultado persistiu após recarregar o estado salvo.

Foram registradas 24 questões distintas corretas em 25 tentativas, contando a repetição. Cada assunto praticado permaneceu em `Estudando`, com três exercícios, três acertos e zero horas. Os demais assuntos continuaram não iniciados e sem exercícios ou horas. Abrir o Roteiro depois das respostas não produziu uma nova gravação de progresso. A evidência JSON contém essas listas e os valores de cada assunto.

## Evidência e reprodução

Executar a partir da pasta do projeto:

```bash
node review/revision_independent_checks.js
```

O comando grava `review/revision_independent_validation.json` com o hash do HTML lido, as dez sondagens, os valores observados e quaisquer erros. O script cria armazenamento em memória isolado e não altera o histórico de uma sessão de aluno.

O auxiliar de atividade acrescentado nesta revisão possui ainda 14 grupos próprios em `tests/check_activity_insights.js`, com evidência em `review/activity_insights_validation.json`. Eles verificam a combinação de sessões e questões, revisão em dias posteriores, duplicação de crédito inicial/histórico, meia-noite, registros antigos sem timestamp, importação complementar e ausência de mutações.

## Limites da conclusão

Não foi usado navegador nem feita captura de tela. Portanto, esta verificação não certifica remoção visual da faixa branca, contraste renderizado, layout em dispositivos, gestos ou leitores de tela. A análise de CSS e seus limites estão no relatório específico de design.

A suíte não repete as verificações científicas dos 321 modelos; examina as transições e a preservação de dados das áreas alteradas. O histórico de questões retém as últimas 20 tentativas por questão: dias antigos sem evento retido ou log de estudo não são inventados para aumentar a constância.

O inventário `review/coherence_findings.md` registra os problemas encontrados antes da implementação. Os resultados acima se referem à versão corrigida identificada pelo hash deste documento.
