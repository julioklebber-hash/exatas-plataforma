# Auditoria de Pitot em t_114 — diagnóstico e correção executada

**Escopo:** leitura dos dados anteriores e execução de seus objetos em Node/DOM determinístico, seguida da implementação de uma revisão editorial em `src/editorial_corrections.js`. Os arquivos originais, `content_math.json` e o banco de questões foram preservados; a correção muda os textos dos objetos usados pela aplicação após carregar o conteúdo compilado. Não houve inspeção visual de navegador. A nova biblioteca teórica também contém a formulação corrigida.

## Implementação e resultado

O módulo deve ser carregado **depois de `compiled_content.js` e antes de `labs_expansion.js`**. Ele revisa `TOPIC_EXTENSIONS.t_114.overview` e `pitfall`, revisa `EXATAS_LABS.t_114.theory`, `formula` e `assumptions`, e envolve `compute` para substituir somente `explanation`, conforme a positividade de d. Todos os demais campos retornados permanecem intactos. A aplicação é idempotente: carregar o módulo novamente não repete o wrapper nem duplica fontes.

A fonte primária de Beardon foi adicionada por substituição da lista de fontes **da aula**, sem mutar as fontes do banco canônico. A revisão fica registrada em `window.EXATAS_EDITORIAL_CORRECTIONS.t_114` como `2026-12-07-pitot-convex`.

**Validação executada:** `node tests/check_editorial_corrections.js`, com relatório em `review/editorial_corrections_validation.json`. Passaram **9 grupos de verificações**, incluindo todas as 490 combinações dos lados, os 25 ângulos permitidos, igualdade de todos os resultados numéricos, preservação dos três IDs e gabaritos, preservação do banco inteiro, ausência de alterações no armazenamento pelo overlay, idempotência e textos construídos por `labs_expansion.js`. Os próprios handlers do leitor legado foram exercitados no DOM determinístico para abrir Entenda e Experimente. Isso verifica estrutura e eventos, não layout visual em navegador.

## Conclusão científica

Para um **quadrilátero convexo não degenerado**, com lados consecutivos a, b, c, d, existe uma circunferência inscrita tangente aos quatro lados **se, e somente se, a+c=b+d**. A necessidade é Pitot; a suficiência é sua recíproca. A igualdade não determina uma única forma geométrica nem um único desenho a partir dos comprimentos, mas essa indeterminação não invalida o critério de existência.

Verificação pontual já realizada no resumo público da fonte primária: A. F. Beardon, *Pitot’s theorem, dynamic geometry and conics*, **The Mathematical Gazette 105(562), 2021**, pp. 52–60, DOI **10.1017/mag.2021.7**. O resumo afirma expressamente a equivalência para quadriláteros convexos. O artigo integral não foi consultado.

Fonte: https://www.cambridge.org/core/journals/mathematical-gazette/article/abs/pitots-theorem-dynamic-geometry-and-conics/3E40A70B857EEEAAC5A6FDBAB4BF419B

## Classificação das frases encontradas

| Superfície / campo | Trecho atual | Diagnóstico |
|---|---|---|
| `src/content_math.json`, t_114.overview | “A igualdade de somas é necessária para tangência” | **Verdadeira, incompleta.** Dizer necessária não afirma que não seja suficiente. Deve-se acrescentar a recíproca sob convexidade. |
| Mesmo campo | “mas não deve ser usada sozinha como certificado para qualquer configuração sem verificar as demais condições geométricas” | **Ressalva ambígua.** “Qualquer configuração” pode incluir casos não convexos ou degenerados, mas a frase não identifica a hipótese que falta e induz o aluno a negar a suficiência mesmo no caso convexo do assunto. Não é correto ensinar que convexidade e não degeneração ainda deixam outras condições para a existência do incírculo. |
| t_114.pitfall.title | “Tratar Pitot como certificado automático” | **Enquadramento didático inadequado.** No escopo convexo não degenerado, a igualdade de Pitot é, de fato, um critério. O alerta deve ser sobre as hipóteses e sobre não confundir existência com unicidade da forma. |
| t_114.pitfall.text | “Satisfazer a igualdade numérica das somas opostas não garante, isoladamente, que um quadrilátero arbitrário tenha a circunferência inscrita desejada.” | **Literalmente ampla, não necessariamente falsa**, porque diz arbitrário. **Falsa se interpretada para o quadrilátero convexo não degenerado já adotado no Lab.** Deve ser reescrita para nomear o escopo. |
| Mesmo campo | “Diferencie uma condição necessária de uma construção ou demonstração de existência.” | Distinção lógica **verdadeira em geral**, mas usada aqui de modo enganoso: a recíproca já é uma demonstração de suficiência sob a hipótese correta. |
| Original HTML, `EXATAS_LABS.t_114.theory` | “essa igualdade isolada não resolve toda construção” | **Não é falsa se significar que não determina uma forma única**, porém não diz isso. Trocar por uma declaração explícita de existência e indeterminação da forma. |
| Original HTML, `EXATAS_LABS.t_114.compute(...).explanation` | “A fórmula de Pitot é necessária; construção geométrica exige outras compatibilidades.” | **Problema mais forte da apresentação.** Dentro do ramo de lados positivos e quadriláteros convexos do modelo, não são exigidas outras condições para existência. A frase sugere uma restrição científica inexistente nesse escopo. Se a intenção era selecionar uma forma/desenho particular, precisa ser explicitada. |
| Original HTML, `.formula` | “Inscritível: A+C=180°; circunscritível: a+c=b+d” | Relações **corretas** no caso convexo, mas faltam indicação de lados/ângulos consecutivos e hipóteses. Pode ser esclarecida sem mudar números. |
| t_114.investigation.conclusion | “Os painéis representam propriedades distintas; uma não implica a outra em qualquer quadrilátero.” | **Correta.** Ser cíclico e ser tangencial são propriedades distintas; uma não implica a outra em geral. Pode ser mantida. |
| Questão de aplicação, `.skill` | “Usar condição necessária de Pitot” | **Correta para a tarefa pedida.** O enunciado já assume tangência e pede deduzir d. Não é necessário alterar a habilidade para corrigir o conteúdo teórico. |
| Fontes e mapa anterior | “condição necessária de Pitot” | **Correto como descrição parcial do trecho**, sem negar a recíproca. A referência nova pode ser adicionada apenas à explicação corrigida, sem reescrever a procedência anterior como se o livro tivesse sido relido. |

## Gabaritos e histórico

Não foi encontrado gabarito errado nas três questões vinculadas a t_114:

| ID canônico | Enunciado / resultado | Gabarito verificado |
|---|---|---|
| `lab_t_114_challenge` | Ângulos opostos de quadrilátero convexo cíclico | **180°**, índice 0 |
| `autor_t_114_conceito` | Oposto a 112° em quadrilátero convexo cíclico | **68°**, índice 2 |
| `autor_t_114_aplicacao` | Lados consecutivos 6, 5, 4, d em quadrilátero convexo tangencial | **d=5**, índice 0, pois 6+4=5+d |

Enunciados, alternativas, gabaritos, passos e versões dessas questões podem permanecer idênticos. Não há motivo para apagar tentativas, notas, revisões, rascunhos, domínio registrado ou progresso do Lab. Uma correção do texto explicativo deve ser registrada como revisão editorial, sem migrar o significado dos IDs de questão.

## Caminho real até as telas

- No original, `EXATAS_LABS.t_114` é criado pela chamada `add(114,...)`. Seu cálculo retorna C=180−A, d=a+c−b e a+c.
- **Não há `LABS30.t_114` especializado no HTML original.** O objeto é criado por `src/labs_expansion.js` durante a ampliação dos 291 modelos restantes.
- `LABS30.t_114.lesson[0].text` vem de `content_math.json` → `TOPIC_EXTENSIONS.t_114.overview`.
- `lesson[1].text` concatena `EXATAS_LABS.t_114.theory` com a observação da investigação.
- `LABS30.t_114.pitfall` vem do erro comum do conteúdo complementar.
- A interpretação dos resultados usa `base.compute(...).explanation`; corrigir só a aba Teoria deixa o texto problemático visível em Experimente/Entenda.
- O exemplo resolvido da ampliação vem da questão de aplicação e está correto.
- O banco central e a prática do Lab compartilham os três IDs acima. Nenhum depende da frase equivocada sobre suficiência.

## Verificação das faixas do modelo

Os controles permitem a,c inteiros de 2 a 8 e b inteiro de 1 a 10. O modelo define d=a+c−b e marca d≤0 como candidato inválido. Foram examinadas todas as **490 combinações** desses três controles: **406 com d>0**, **28 com d=0** e **56 com d<0**. Em todas as 406 válidas, cada lado é menor que a soma dos outros três.

Se d>0, os quatro lados são positivos e satisfazem Pitot. Colocando s=a+c=b+d, cada lado é estritamente menor que s, pois seu lado oposto é positivo. Logo, cada lado é menor que a soma dos outros três, e existe um quadrilátero convexo não degenerado com esses lados. Pela recíproca de Pitot, qualquer realização convexa com essa sequência de lados é tangencial. A variação independente do ângulo A pertence ao outro painel e não deve ser tratada como ângulo desse quadrilátero tangencial.

O cálculo de d e o bloqueio de d não positivo estão corretos. Não é necessário mudar a função numérica; basta apresentar a interpretação correta, distinguindo o ramo válido do inválido e informando que o modelo não escolhe uma forma geométrica única.

## Textos implementados

### Conteúdo complementar: `overview`

> Um quadrilátero convexo cíclico tem os quatro vértices numa circunferência e ângulos opostos suplementares. Um quadrilátero convexo tangencial tem uma circunferência inscrita tocando os quatro lados. Para lados consecutivos a, b, c, d de um quadrilátero convexo não degenerado, a igualdade a+c=b+d é necessária e suficiente para essa tangência. Os dois painéis estudam propriedades distintas: o ângulo A pertence ao painel cíclico; os lados pertencem ao painel tangencial. Os comprimentos não escolhem uma única forma geométrica.

### Conteúdo complementar: `pitfall`

**Título:** “Verifique as hipóteses de Pitot”

**Texto:**

> A recíproca de Pitot vale para quadriláteros convexos não degenerados. Confira a positividade e a ordem dos lados. Quando d=a+c−b é positivo, os lados deste painel permitem uma realização convexa tangencial; quando d≤0, não formam o candidato anunciado. A igualdade não determina um desenho único nem vincula o ângulo do outro painel.

### Objeto científico: `theory`

> Um quadrilátero convexo é cíclico se, e somente se, seus ângulos opostos são suplementares. Para um quadrilátero convexo não degenerado com lados consecutivos a, b, c, d, Pitot e sua recíproca dizem que existe circunferência inscrita se, e somente se, a+c=b+d. Essa igualdade caracteriza a tangência, mas não determina uma forma única a partir dos comprimentos.

### Objeto científico: `formula`

> Convexo cíclico: A+C=180°; convexo tangencial: a+c=b+d, com lados consecutivos positivos.

### Objeto científico: `assumptions`

> Os painéis são independentes e consideram quadriláteros convexos não degenerados. No painel de lados, a, b, c são positivos e d=a+c−b precisa ser positivo. As medidas são comprimentos na mesma unidade; o modelo mostra relações numéricas e não seleciona uma construção única. Aproximações da tela não substituem valores exatos.

### Resultado de `compute`: explicação para d>0

> São dois painéis independentes. No cíclico, o ângulo oposto é 180°−A. No tangencial, d=a+c−b é positivo, e os lados consecutivos satisfazem a+c=b+d. Eles admitem uma realização convexa não degenerada e, pela recíproca de Pitot, uma circunferência inscrita. Os comprimentos não determinam uma única forma.

### Resultado de `compute`: explicação para d≤0

> São dois painéis independentes. A relação C=180°−A continua válida no painel cíclico. No painel tangencial, d=a+c−b não é positivo; portanto, não há quadrilátero não degenerado com os comprimentos propostos. Ajuste a, b ou c para obter quatro lados positivos.

## Integração preservando histórico

1. Manter o arquivo HTML original como referência arquivada; aplicar a revisão no processo de construção ou num módulo editorial explícito, antes de `labs_expansion.js` formar `LABS30.t_114`.
2. Atualizar os textos do objeto base e do conteúdo complementar usados pelo aluno. Não é necessário manter a mesma versão de texto incorreto em nome de preservar o original; o original pode continuar arquivado, com a diferença registrada.
3. Preservar controles, valores, métricas, perguntas e seus IDs. Se houver um wrapper em `compute`, retornar as mesmas métricas e substituir apenas a interpretação, com distinção d>0/d≤0.
4. Fazer a mesma revisão alcançar `overview`, `pitfall`, `lesson`, resultado do modelo e documentos atuais. Os relatórios históricos podem permanecer identificados como anteriores, acompanhados desta errata.
5. Validar que as métricas continuam iguais nas 490 combinações e que as três questões continuam com os mesmos gabaritos. A validação deve aceitar a mudança intencional do texto de explicação, sem exigir preservação literal dessa frase defeituosa.

O banco de questões pode continuar byte a byte idêntico nesta correção, porque nenhum de seus enunciados ou gabaritos ensina a falsa negação da recíproca.
