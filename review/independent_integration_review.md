# Revisão independente da integração — Questões e Labs

**Estado após o reteste: os dois achados foram corrigidos e a resolução foi verificada de forma independente. Não permanece bloqueador confirmado no escopo desta revisão.**

**Resultado da revisão inicial:** foram reproduzidos dois problemas. O primeiro permite substituir dados válidos por um backup estruturalmente incompleto; o segundo recupera a última resposta global no lugar da resposta que integra o resultado do treino em andamento. A contribuição curricular única e a sincronização de uma questão nova com o Lab passaram pelos testes independentes.

Esta revisão não alterou arquivos de produção. As reproduções foram executadas em Node.js VM com o `tests/dom_harness.js`, usando os scripts reais do HTML provisório. Não houve teste em navegador real, de layout ou de tecnologia assistiva.

## Escopo e evidência

Arquivos lidos individualmente:

- `src/questions_core.js`: validação, normalização, tentativa, crédito único, revisão, migração e importação editorial.
- `src/questions_ui.js`: resposta, retomada, repetição, resultado, ferramentas editoriais e exportação.
- `src/platform_questions_bridge.js`: sincronização com a trilha, os Labs, o caderno de erros e a persistência.
- Fluxo de importação de backup no HTML original, transformações de `src/build.py` e os testes existentes, para compreender os pontos de integração.

Artefato exercitado: `Exatas_Labs_Questoes_Rascunho.html`.

SHA-256 do snapshot da revisão inicial: `905c4b57d23f052be6407d4f5c2b434a082b34ad44336b9ecefd37582f2420d4`.

SHA-256 do snapshot corrigido e retestado: `fa014512cfdde781d79f18834210d38b446821725d8e083c70bf42ef28492f7e`.

Reprodução automatizada a partir da pasta do pacote:

```bash
node review/independent_integration_checks.js Exatas_Labs_Questoes_Integradas.html
```

Os valores observados estão em `review/independent_integration_probes.json`. O relatório preserva os snapshots da revisão independente. O comando acima repete as mesmas sondagens sobre o HTML final e atualiza esse JSON de evidências. O script cria ambientes isolados em memória; não altera o armazenamento de uma sessão real nem o código da aplicação.

## 1. Backup incompleto sobrescreve progresso válido

**Achado original: prioridade alta — preservação de dados. Resolução verificada no reteste.**

### Reprodução

1. Abra uma questão nova, responda e escreva um rascunho.
2. Pelo importador de backup da plataforma, carregue um arquivo com o conteúdo abaixo:

```json
{"config": {}, "topics": []}
```

3. Verifique o estado salvo e recarregue a aplicação.

### Resultado observado

| Dado | Antes | Depois da importação |
|---|---:|---:|
| Assuntos no estado persistido | 321 | 0 |
| Registro da questão respondida | 1 tentativa | Ausente |
| Rascunho da questão após recarregar | Texto existente | Vazio |
| Erros registrados no console pelo fluxo | 0 | 0 |

O importador só exige um objeto `config` e um array `topics`. O array vazio passa, `state` é substituído e salvo. A normalização das questões converte a ausência de `questions` em um estado vazio; portanto não protege os dados anteriores nesse caminho. Ao recarregar, o carregador original não aceita o catálogo vazio e volta ao estado inicial, sem recuperar as respostas que acabaram de ser substituídas.

### Local e causa

O ponto de entrada é o handler de `inputImportJSON`, herdado de `src/platform_observatorio_original.html` e mantido por `src/build.py`. A ponte chama `initializeQuestionState()` depois da atribuição de `state`, mas não valida se o catálogo importado está completo e coerente. Não é um defeito de `recordAttempt`; é uma validação insuficiente antes de uma substituição destrutiva do estado.

### Correção recomendada

Validar o backup inteiro em uma variável temporária antes de substituir `state`. Para o formato completo atual, verificar o conjunto de IDs canônicos, unicidade, estrutura mínima dos assuntos e se o catálogo não está vazio. Caso existam formatos antigos suportados, migrá-los explicitamente antes dessa verificação. Uma rejeição deve manter o estado anterior em memória e no armazenamento. A substituição e o salvamento devem ocorrer apenas após a validação completa.

### Resolução verificada

O mesmo arquivo incompleto foi importado após a correção. O importador o recusou sem substituir o estado. As asserções independentes confirmaram igualdade integral dos arrays de assuntos, registros de questões e histórico de estudos antes e depois da tentativa. O catálogo permaneceu com 321 assuntos, a questão conservou sua tentativa e o rascunho foi preservado também após recarregar.

O fluxo agora valida os 321 IDs canônicos únicos e suas matérias antes da troca de estado. A reprodução original foi encerrada com resultado `resolved-verified`.

## 2. Retomada mostra uma resposta diferente da contabilizada no treino

**Achado original: prioridade média — consistência da retomada. Resolução verificada no reteste.**

### Reprodução

1. Inicie um treino de cinco questões.
2. Responda incorretamente à primeira questão.
3. Volte ao banco, abra a mesma questão de forma avulsa e responda corretamente.
4. Volte ao banco e clique em **Retomar treino**.

### Resultado observado

No caso reproduzido, a questão foi `lab_t_1_visual_0`:

- A primeira resposta do treino foi a alternativa de índice 2, incorreta.
- `active.responses[id].correct` permaneceu `false`, corretamente preservando a primeira resposta da sessão.
- O registro global passou a `lastCorrect=true` após a tentativa avulsa.
- A retomada exibiu a alternativa de índice 1 e feedback **correto**, recuperados do registro global.
- O crédito da trilha continuou igual a 1. Não houve duplicação da contribuição curricular.

Assim, o aluno vê uma resposta correta ao retomar uma questão que ainda conta como incorreta no resultado daquela sessão. O histórico global está certo; falta distinguir a resposta da sessão da tentativa posterior feita fora dela.

### Local e causa

`submit()` armazena em `active.responses` apenas `correct` e `assisted`. A restauração em `renderQuestion()` usa `r.lastAnswer` e `r.lastCorrect`, que pertencem ao registro global e podem ter sido alterados por outro treino, tentativa avulsa ou Lab. A informação necessária para reconstruir a resposta original da sessão não foi guardada nesse objeto.

### Correção recomendada

Guardar também a resposta da primeira tentativa da sessão — e, se necessário, seu instante — em `active.responses`. A normalização e a restauração devem preservar e usar esse snapshot. O painel pode apresentar a tentativa mais recente como informação separada, mas deve deixar claro qual resposta compõe o resultado do treino. É preciso manter compatibilidade com backups antigos cujas respostas ativas possuem apenas `correct` e `assisted`.

### Resolução verificada

Após a correção, a mesma sequência — erro no treino, acerto avulso e retomada — recuperou a alternativa de índice 2 e feedback de erro próprios do treino. A última tentativa global continuou correta, sem contaminar a resposta restaurada da sessão.

Também foi recarregado o HTML com o estado persistido antes de retomar: a alternativa e o feedback da sessão permaneceram iguais, sem criar nova tentativa. A pontuação inicial do treino continuou incorreta e o crédito da trilha permaneceu em 1.

A implementação guarda o primeiro resultado para a pontuação e a última resposta feita no próprio treino para sua retomada. A reprodução original foi encerrada com resultado `resolved-verified`.

## Verificações independentes sem falha reproduzida

### Questão nova, Lab ampliado e crédito único

A questão `autor_t_132_conceito` foi respondida corretamente no banco e depois conferida no respectivo Lab ampliado, na posição 1. O resultado foi:

- 1 exercício e 1 acerto na trilha, apesar das duas tentativas;
- 2 tentativas no histórico da questão;
- alternativa sincronizada em `labs.records.t_132.visual30.answers[1]`;
- um clique repetido no mesmo botão de conferência do Lab não acrescentou tentativa.

Isso confirmou o mapeamento das questões novas dos Labs ampliados e a ausência de crédito curricular duplicado nesse percurso.

### Restauração normal do estado de questões

Um ciclo de serialização e normalização preservou rascunho, favorito, primeira resposta correta, questão importada da equipe e treino ativo. A importação editorial válida continuou sendo validada antes da mutação; a questão aceita manteve seu ID próprio.

### Contexto de enunciados

Também foi sondada a preservação de um campo `context` na validação e na importação editorial. No snapshot efetivamente testado, o campo foi mantido e o renderizador central já o utilizava. **Não há achado aberto nesse ponto.**

## Limites da conclusão

Esta revisão acrescenta casos de transição que não estavam cobertos pelos cenários usuais. Ela não afirma ausência de todos os defeitos nem substitui os testes existentes. Não foram encontrados problemas adicionais confirmados de contagem duplicada ou do ciclo normal de backup de questões. As duas ocorrências foram comunicadas ao responsável pela integração, corrigidas por ele e retestadas aqui. Este documento preserva a descrição original e acrescenta a resolução verificada. O reteste permaneceu restrito aos caminhos afetados, incluindo a persistência dos novos campos da sessão; não foi aberta uma auditoria adicional sem risco concreto.
