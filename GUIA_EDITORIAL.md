# Ampliar o banco de questões e os Labs

## Importar novas questões pela própria plataforma

1. Abra a área **Questões** e selecione **Ferramentas da equipe**.
2. Use o modelo JSON disponível na interface ou o arquivo `Modelo_Questoes_Equipe.json` deste pacote. O arquivo do pacote demonstra uma questão de alternativas e uma numérica.
3. Substitua os exemplos por exercícios originais revisados. Confira o ID de assunto em `src/topics.json`.
4. Selecione o arquivo JSON. A interface mostra as primeiras questões, quantas serão acrescentadas e os erros encontrados.
5. Clique em **Adicionar questões** somente após conferir a prévia. Um lote com erro não é parcialmente importado.
6. Exporte o backup da plataforma para transportar as questões importadas e o progresso para outro navegador.

O banco incorporado já faz parte do HTML. Sua exportação completa é um arquivo de referência e de desenvolvimento; ela não deve ser reimportada como se fosse um lote novo da equipe. A importação complementar exige IDs iniciados por `equipe_`. Para distribuir um lote permanentemente a todos os alunos, a equipe deve incluí-lo no processo de construção ou em sua futura API de conteúdo.

## Identidade e histórico

Cada questão tem um ID estável. Enunciados idênticos em dois locais da interface usam o mesmo ID, de modo que o aluno não recebe dois créditos pelo mesmo exercício. O primeiro acerto ou erro é preservado na trilha; novas tentativas atualizam o histórico e a próxima revisão.

Uma correção editorial que muda o significado ou o gabarito exige um novo ID ou uma migração explícita. A interface rejeita um ID já existente com conteúdo diferente. A reimportação de um registro idêntico é reconhecida e ignorada.

## Campos obrigatórios e convenções

| Campo | Como preencher |
| --- | --- |
| `id` | Identificador único iniciado por `equipe_`; letras, números, hífen e sublinhado. |
| `topicId` | ID real do catálogo, como `t_122`; não usar apenas o nome da matéria. |
| `kind` | `choice` para alternativas ou `numeric` para valor numérico. |
| `stem` | Enunciado completo, com dados, condições e o que deve ser encontrado. |
| `context` | Campo opcional com dados do cenário necessários antes da resposta; não colocar o gabarito aqui. |
| `difficulty` | Nível relativo ao assunto. Sugestões: Fundamentos, Aplicação, Desafio. |
| `skill` | Habilidade concreta que o exercício permite observar. |
| `hint` | Pista que ajuda a iniciar o raciocínio sem substituir a resolução. |
| `steps` | Lista com pelo menos dois passos explicativos. |
| `explanation` | Resolução e interpretação do resultado, incluindo hipóteses relevantes. |
| `sources` | Título, páginas e nota sobre a cobertura da fonte; distinguir fonte herdada de consulta nova. |
| `version` | Inteiro de controle editorial. Não substitui o uso de IDs estáveis. |

Nas questões de alternativas, fornecer `options` com duas a oito respostas distintas, `answer` com o índice iniciado em zero e `feedback` com uma explicação para cada alternativa. O segundo item de uma lista tem índice `1`.

Nas numéricas, fornecer `answer` como número, `unit`, `toleranceAbs` e `toleranceRel`. A resposta é aceita quando a diferença absoluta é menor ou igual ao maior entre a tolerância absoluta e a tolerância relativa multiplicada pelo módulo do gabarito. Definir a tolerância pela precisão pedida; não ampliá-la apenas para esconder erros.

O aluno pode usar vírgula ou ponto decimal, fração simples e notação como `1,2e3`. A unidade fica explícita no campo e não deve ser digitada. Separadores de milhar e expressões executáveis não são aceitos como tais; `1.000` é interpretado como o decimal 1,000, não como mil.

## Critérios para uma boa questão

O exercício deve permitir uma única resposta no domínio declarado. Verifique se todas as alternativas usam a mesma grandeza e unidade. Os distratores devem corresponder a erros de raciocínio identificáveis; o feedback precisa explicar a diferença. Resolva o problema por uma segunda via ou com cálculo independente antes da aprovação editorial.

Não atribua uma questão autoral a uma editora como se tivesse sido transcrita. A referência indica os fundamentos utilizados. Registre página física do PDF e página impressa quando diferirem. Cobertura parcial de um livro não autoriza atribuir todos os detalhes de um algoritmo ao material.

## Ampliar um Lab no código

Os modelos científicos originais permanecem em `src/platform_observatorio_original.html`. A estrutura comum e os complementos estão em `src/labs_expansion.js` e nos três arquivos `src/content_*.json`. A construção combina tudo em um único HTML.

Cada extensão contém explicação, investigação, dificuldade comum, duas questões autorais, fontes e, para os 291 desafios legados, resolução ampliada. Consulte `src/CONTENT_CONTRACT.md` e o compilador para conferir o formato. Na investigação, escreva exatamente o que o aluno pode fazer nos controles disponíveis. Não instrua arrastar um componente quando a interface oferece apenas um seletor.

As primeiras 30 bancadas conservam seus desenhos e interações específicos. As demais passam pela estrutura de quatro etapas e reutilizam seus cálculos e desenhos originais, com cartões de resultados ou comparações de grandezas quando não havia desenho próprio. Um gráfico de sensibilidade deve variar uma grandeza por vez, manter as demais fixas e explicitar o domínio amostrado.

## Automação e suas regras

- O Roteiro apresenta sugestões explicadas, calculadas a partir da atividade real. Abrir a página não seleciona uma trilha nem grava progresso. Os filtros são opcionais e persistidos por ação do aluno.
- Sem histórico, o Roteiro propõe fundamentos das quatro áreas. Revisões e erros recebem prioridade; prática suficiente permite sugerir novos assuntos sem declarar domínio automaticamente. O núcleo usa os níveis e a ordem do catálogo, não um grafo científico de pré-requisitos.
- O painel reconhece questões como atividade e deduplica o log do primeiro crédito e o histórico da questão. Responder ou revisar não acrescenta horas fictícias. A ausência de data em um registro legado não autoriza atribuir a ele o dia atual.
- A área Simulados fica sem cadastro externo ou marcação de datas enquanto não houver provas internas publicadas. Os registros antigos permanecem no histórico e no backup. Os treinos em Questões continuam disponíveis como prática com feedback.
- A fila de treino prioriza revisões vencidas, últimas respostas erradas e questões inéditas, respeitando os filtros escolhidos. Dentro de cada prioridade, alterna as matérias disponíveis.
- A sequência de revisão após acertos em dias diferentes é 1, 3, 7, 14, 30, 60 e 90 dias. Repetir o acerto no mesmo dia não aumenta esse intervalo. Erro ou uso de pista reinicia a sequência e reduz a próxima espera a um dia. É uma regra didática simples de agendamento.
- O percentual principal é o de acerto na primeira resposta. O uso de pista fica registrado no histórico, mas não transforma essa medida em avaliação sem apoio.
- Resolver uma questão não acrescenta tempo fictício de estudo nem torna o assunto automaticamente dominado. O cronômetro e as regras já existentes do plano continuam responsáveis por seus respectivos registros.
- Erros de questões geram entradas identificadas no caderno do assunto. Um acerto posterior marca a entrada como revisada e preserva sua ligação com a questão.
- O rascunho, os favoritos, a sessão em andamento e os lotes importados são locais ao navegador e acompanham o backup. Não há sincronização entre contas ou dispositivos nesta entrega em HTML.

## Construir e verificar uma nova versão

Na pasta do pacote, execute:

```bash
python3 validar.py
```

O comando constrói a versão final e executa os testes de correção, estado, fluxo da aplicação e Labs. Requer Python 3 e Node.js, sem dependências de terceiros para construção e testes. A validação nesta entrega foi executada com Node.js 24 e Python 3.12. As evidências ficam em `review/`.

Durante a autoria de lotes incompletos, `python3 validar.py --draft` permite uma compilação provisória. O nome do arquivo identifica essa condição. Não distribua esse rascunho como versão completa.

Antes de publicar no ambiente da plataforma, a equipe deve fazer a revisão editorial das questões e a homologação visual em seus navegadores e dispositivos. Os testes deste pacote usam Node.js e um DOM determinístico; verificam lógica e eventos, não substituem inspeção de layout, leitores de tela e integração com autenticação ou servidor.
