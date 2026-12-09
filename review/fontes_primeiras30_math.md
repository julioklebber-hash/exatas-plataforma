# Matemática — documentação dos 10 Labs aprimorados

## Escopo e autoria

O arquivo `enhanced_math.js` registra os módulos `t_1` a `t_10` em `window.LABS30`, seguindo o contrato comum de integração. Ele não acessa a rede, não modifica o catálogo original e não depende de imagens externas. As explicações, situações de aprendizagem, perguntas, desenhos SVG e exemplos resolvidos foram redigidos e programados para este projeto. As páginas dos livros serviram para estudar definições, sequência conceitual e formas de representação; nenhum trecho extenso ou reprodução de página foi incorporado à aplicação.

Cada módulo inclui controles contextualizados, pelo menos três cenários iniciais, uma demonstração que responde aos parâmetros, cálculo explicado em etapas, três missões verificáveis, uma aula interna de mais de 200 palavras, um exemplo resolvido, três perguntas com retorno individual para cada alternativa, hipóteses do modelo e algoritmo documentado. A plataforma oferece o conteúdo necessário à atividade dentro do próprio Lab.

## Consulta efetiva aos arquivos fornecidos

Foram consultados os PDFs locais de **TQM Ensino Fundamental**, de Roberto Ávila, e **Matemática Básica, 2ª edição**, de Victor Lins, presentes em `references/`. Os números abaixo correspondem à **posição da página no arquivo PDF, contando a primeira como 1**, não à numeração impressa. Essa distinção é necessária sobretudo no arquivo de Victor Lins, que contém páginas preliminares.

O texto foi extraído com PyMuPDF para localizar e ler os trechos relevantes. Foram também renderizadas e inspecionadas visualmente as páginas PDF **10, 44 e 77 do TQM** e a página PDF **60 de Victor Lins**, com atenção ao quadro de ordens, às representações de frações, à organização de grandezas e ao alinhamento de casas decimais. Essas imagens de conferência ficam fora da aplicação, em `references/math_review/`.

| Lab | Representação e procedimento implementado | Páginas PDF consultadas |
| --- | --- | --- |
| `t_1` — Sistema decimal | Quadro de seis ordens, classes de três algarismos, fichas selecionáveis e botões que efetuam agrupamentos e desagrupamentos ao somar ou retirar uma unidade da ordem. Extração por divisão inteira e resto. | TQM 10–11; Lins 74 |
| `t_2` — Operações naturais | Coleções que se juntam, peças retiradas, arranjo retangular e grupos de divisão com sobra. Quociente inteiro e resto preservados separadamente. | TQM 15–16; Lins 57, 60, 65, 68 |
| `t_3` — Múltiplos e divisores | Quadro selecionável de 1 a 120, grupos completos e resto. Critério específico do divisor de 2 a 12 e enumeração dos divisores da quantidade. | TQM 27–28; Lins 87 |
| `t_4` — Primos, MMC e MDC | Fichas de fatores primos com multiplicidade, separadas entre exclusivos e compartilhados. MDC por Euclides e MMC pelo produto dividido pelo MDC. | TQM 22, 34, 39; Lins 94, 107, 110 |
| `t_5` — Frações | Faixas com unidade comum e numeradores selecionáveis. Comparação por produtos cruzados; operações com pares de inteiros e simplificação pelo MDC. | TQM 44–45; Lins 124, 127 |
| `t_6` — Decimais | Malhas de centésimos e quadro de posições. Entradas convertidas em centésimos inteiros; resultado exato armazenado como fração. | TQM 51–52; Lins 60, 65, 68 |
| `t_7` — Potências e raízes | Fatores repetidos, base ou radicando arrastável na reta, verificação inversa de raízes e indicação de condições de existência. | TQM 122–123, 200, 210; Lins 136, 139 |
| `t_8` — Inteiros e racionais | Três retas alinhadas na mesma escala, alças para numeradores, sinais, módulos e operações exatas entre frações. | TQM 122–123; Lins 57, 74, 124, 127 |
| `t_9` — Razão e proporção | Composição de uma receita antes e depois da ampliação. Barras normalizadas, quantidades absolutas identificadas e gráfico de crescimento dos ingredientes. | TQM 57–58 |
| `t_10` — Regra de três | Máquinas selecionáveis, comparação entre referência e cenário e gráfico das relações direta, inversa e composta. Modelo de taxa constante com unidades explícitas. | TQM 77–78 |

Os resultados matemáticos foram conferidos independentemente dos exemplos dos livros. As fontes não foram tratadas como especificações executáveis: o código aplica as definições e apresenta explicitamente o domínio de validade de cada regra.

## Decisões matemáticas que devem ser preservadas

- No sistema decimal, zeros internos conservam a posição dos demais algarismos. Zero tem uma ordem na escrita usual; zeros à esquerda no quadro são apenas posições disponíveis.
- A divisão do módulo de naturais é euclidiana: `a = b × q + r`, com `0 ≤ r < b`. O resto não é concatenado ao quociente como se fosse uma casa decimal. Subtrações que produzam negativos são identificadas como fora dos naturais.
- O MMC é o menor múltiplo comum **positivo**. As fichas do módulo de fatoração representam cópias de fatores, e não apenas valores distintos. O produto de uma região sem fichas é 1.
- Frações e resultados decimais usam numeradores e denominadores inteiros dentro dos limites dos controles. A simplificação não altera o valor. Um quociente cujo divisor é zero retorna um estado indefinido, sem gerar `Infinity` ou `NaN`.
- As operações decimais convertem as entradas em centésimos antes de calcular. Assim, por exemplo, a soma de 0,1 e 0,2 tem resultado exato 3/10. A apresentação decimal pode ser arredondada, e a fração exata continua visível.
- A raiz quadrada mostrada é a principal não negativa; a raiz cúbica real admite radicando negativo. O estudo se mantém nos reais. O caso `0⁰` é sinalizado como não definido neste recorte, sem afirmar que a mesma convenção se aplica a todas as áreas da matemática.
- As três retas de racionais usam a mesma escala. Ampliar a escala para acomodar um produto não altera a ordem dos pontos nem a proporção entre distâncias. A regra de sinais de produtos e quocientes não é aplicada indevidamente às somas.
- As barras de receitas representam composição, cada uma normalizada para 100% da própria receita. Os rótulos e a tabela mostram a mudança no volume absoluto. A razão entre duas partes não é confundida com a fração de uma parte no total.
- A produção do módulo de regra de três é um modelo ideal de máquinas idênticas, sem perdas, preparação ou gargalos. Cada máquina produz cinco peças por hora. Os dias do modo composto são jornadas com a duração escolhida; não há arredondamento escondido para dias inteiros.

## Interação e integração

Os diagramas usam os atributos de ação definidos no contrato (`data-set-key`, `data-step-key` e `data-drag-key`). O controlador central fornece clique, teclado e arraste; o módulo não registra manipuladores próprios. Os controles são a fonte dos parâmetros: o desenho, os resultados, as missões e os gráficos dependem do mesmo estado.

A paleta usa as variáveis CSS do engine. Os fundos discretos dos módulos `t_1` e `t_4` usam `var(--v-soft)`, para funcionar de forma consistente nos temas e na exportação. As malhas do módulo `t_6` foram espaçadas para separar o título de B da legenda de A. Os diagramas têm `viewBox="0 0 760 420"`, título, descrição e nomes acessíveis nas ações.

`enhanced_math_cases.json` contém as configurações completas que resolvem cada uma das 30 missões. É um artefato de validação, não um arquivo necessário ao runtime nem um gabarito incluído na interface do aluno.

## Validação realizada

Executar:

```sh
node src/enhanced_math_checks.js
```

O verificador carrega o módulo em uma VM JavaScript isolada. Examina limites, valores intermediários, opções de operação, cenários sugeridos e estados inválidos previstos pelo modelo. A última execução validou:

- **10 Labs** registrados;
- **2.928 configurações** calculadas;
- **223 desenhos SVG** gerados e conferidos estruturalmente;
- **46 chamadas de gráficos** com valores finitos;
- **30 missões** atingíveis com parâmetros legais, sem já estarem concluídas no estado inicial da missão;
- **43 grupos de verificações matemáticas**, incluindo valores de referência, todos os pares de inteiros de 2 a 60 para a identidade `MDC(a,b) × MMC(a,b) = a × b` e inversos aditivos racionais;
- **264 a 285 palavras por aula**, conforme a contagem do verificador;
- **zero erros**.

O relatório estruturado fica em `review/enhanced_math_validation.json`. A conferência de SVG inclui acessibilidade básica, ausência de eventos inline e valores de ação dentro dos limites e passos dos controles.

Os dez diagramas iniciais também foram rasterizados com PyMuPDF e inspecionados como imagens. Na rasterização, as variáveis de cor foram substituídas por uma paleta concreta; nenhum conteúdo do desenho foi alterado. Essa inspeção verifica composição estática, não substitui a validação do navegador, do toque ou de leitores de tela. A integração do controlador, a persistência, a navegação e a interface responsiva pertencem ao engine central e devem ser verificadas no pacote completo.
