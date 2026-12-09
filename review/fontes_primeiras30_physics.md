# Física — dez oficinas visuais, fontes e validação

## Escopo implementado

Os registros **t_122 a t_131** correspondem aos dez primeiros assuntos de Física do catálogo original. O módulo não modifica o catálogo, os demais assuntos de Física nem Biologia. Ele registra especificações em `window.LABS30` para o motor integrado.

| ID | Oficina | Representação e interação principal |
|---|---|---|
| t_122 | Grandezas, unidades e análise dimensional | Régua manipulável, conversão para SI e cartões de operações com dimensões distintas. |
| t_123 | Notação científica e significativos | Mantissa arrastável, escolha de dígitos, mudança de escala e arredondamento normalizado. |
| t_124 | Vetores | Plano cartesiano de escala igual, componentes arrastáveis, soma/subtração e projeção no produto escalar. |
| t_125 | MU | Carrinho, marcas a cada segundo, origem ajustável, posição e percurso separados. |
| t_126 | MUV | Carrinho em pista com escala adaptada, marcas de tempo e painéis de velocidade/aceleração. |
| t_127 | Queda e lançamento vertical | Voo vertical, altura inicial arrastável, comparação de gravidade e encerramento no impacto. |
| t_128 | Gráficos do movimento | Quatro alças no gráfico de velocidade; áreas com sinal e integração exata por trechos para construir posição. |
| t_129 | Lançamentos horizontal e oblíquo | Trajetória com escalas iguais, componentes de velocidade, botões de ângulo e alça de altura. |
| t_130 | MCU | Raio arrastável, velocidade tangente, aceleração centrípeta e comparação de arco com deslocamento. |
| t_131 | Velocidade relativa | Travessia de rio, composição vetorial, direção manipulável e referenciais da margem/água. |

Cada oficina possui três missões verificáveis, três perguntas com feedback específico por alternativa, um exemplo resolvido original e uma aula interna com mais de 200 palavras. As aulas deste módulo têm entre **256 e 276 palavras**, sem contar exemplos, instruções e feedback.

## Livro efetivamente consultado

**Os Fundamentos da Física 1 — Ramalho, Nicolau e Toledo**, PDF fornecido pelo usuário, nome de arquivo iniciado por “Física 1 - Os Fundamentos da Física”. O arquivo local contém 541 páginas. As referências abaixo usam a **posição da página no PDF, começando em 1**; a numeração impressa é diferente em partes do arquivo devido às capas e divisões internas.

Leitura de texto e conferência de conceitos:

- PDF 4: organização didática com apresentação conceitual, exemplos resolvidos e prática.
- PDF 18–21: papel das grandezas, conversões de comprimento/tempo, significativos, notação científica e ordem de grandeza.
- PDF 44–45: função horária do movimento uniforme e interpretação dos sinais.
- PDF 58, 61, 64–66: aceleração, rapidez, sinais e equações do MUV.
- PDF 77–80: queda livre, lançamento vertical e convenção do eixo.
- PDF 89, 92, 94, 97–99: inclinações e áreas de gráficos cinemáticos.
- PDF 131–133 e 139: representação vetorial, soma e componentes.
- PDF 153–155: composição de movimentos e travessia de rio.
- PDF 163 e 167–169: lançamentos horizontal/oblíquo e hipóteses do alcance em níveis iguais.
- PDF 181–182, 184 e 186: radiano, velocidade angular, período/frequência e MCU.
- PDF 536–537: símbolos e fatores de unidades usados na oficina de conversão.

Páginas também inspecionadas visualmente após renderização: **21, 133, 153, 163 e 186**. Foram observadas a separação entre grandeza e unidade, decomposição de setas, componentes simultâneas e ligação entre equações e representação. O material da aplicação foi escrito e desenhado especificamente para este projeto; não contém scans, exercícios transcritos nem imagens do livro.

O tratamento de homogeneidade dimensional em L e T e a definição algébrica do produto escalar são extensões autorais dos fundamentos consultados. O apêndice de unidades não foi reproduzido como um catálogo completo ou uma descrição atualizada das definições do SI.

## Algoritmos e limites

Os modelos calculam o estado diretamente a partir dos parâmetros, sem integração temporal aproximada para MU, MUV, queda, projéteis ou MCU. A reprodução altera o tempo do modelo; não acumula erros de posição quadro a quadro.

- **Unidades:** fatores exatos usados no recorte são 1 km=1000 m, 1 cm=0,01 m e 1 min=60 s. O teste dimensional rejeita expressões incompatíveis, sem afirmar que compatibilidade prova uma lei. A apresentação usa notação científica para valores pequenos não nulos e para valores grandes; não arredonda silenciosamente uma velocidade ou aceleração positiva para zero.
- **Significativos:** arredondamento decimal com normalização da mantissa; casos de fronteira como 9,95 para dois dígitos e 9,99×10² para dois dígitos estão nos testes. O erro de arredondamento não é apresentado como incerteza experimental.
- **Vetores:** componentes em eixos ortogonais, módulos por norma euclidiana e ângulo apenas para vetores não nulos. Produto escalar zero com vetor nulo não é classificado como perpendicularidade.
- **MUV:** a distância é calculada em trechos separados quando há inversão dentro do intervalo. A aceleração permanece constante após v=0; não se presume um mecanismo de freio que mantém repouso.
- **Voo:** o evento do solo é resolvido por raiz não negativa; amostras após esse instante são limitadas ao evento. A velocidade final é o limite imediatamente anterior ao impacto, não velocidade de repouso após uma colisão.
- **Gráficos:** velocidade contínua, linear por trechos de dois segundos. A posição resulta de áreas exatas de trapézios; a distância separa eventuais cruzamentos de v=0.
- **Projéteis:** g=10 m/s², sem ar; fórmula geral do evento de queda para plataformas elevadas. θ=90° é tratado como lançamento vertical e θ=0° com altura zero como voo degenerado.
- **MCU:** frequência fixa durante a execução. As setas são de direção, com comprimento visual declarado como não proporcional ao módulo.
- **Rio:** composição galileana com corrente uniforme. Ao trocar para a água, tanto o barco quanto o marco da margem mudam coerentemente de coordenada. O diagrama de velocidades continua explicitamente no referencial da margem.

Os modelos com solo ou margem expõem `timeEnd(params)` para o player parar no evento físico. O cálculo continua tratando explicitamente tempos manuais posteriores, sem produzir posições abaixo do solo ou além da fase de travessia.

## Verificação reproduzível

Executar, a partir da raiz do pacote:

```bash
node src/enhanced_physics_checks.js
```

Resultado da execução final desta revisão:

- **10** especificações completas.
- **1.766** configurações legais amostradas, incluindo padrões, presets, extremos, seletores e combinações determinísticas.
- **1.766** diagramas SVG verificados contra valores não finitos, handlers inline e ausência de mecanismos de interação.
- **1.236** chamadas de gráficos verificados.
- **30** missões com alvo legal e alcançável, e configuração inicial que ainda não satisfaz o alvo.
- **30** questões com gabaritos e feedback de cada alternativa.
- **79** verificações de referência, incluindo resultados analíticos, conservação no impacto, derivada numérica da posição integrada, transformação entre referenciais e apresentação de valores pequenos/grandes nas explicações e etapas.
- **Zero erros** nessa suíte.

As soluções das missões estão em `enhanced_physics_cases.json`, para uso nos testes de integração. Elas não são incorporadas como respostas visíveis das missões no HTML.

## Inspeção visual de cenas

Os dez SVGs padrão foram rasterizados por MuPDF e inspecionados em uma folha de contato. Foram corrigidos a escala inicial muito ampla da pista MUV, os rótulos sobrepostos de tempo, o rodapé do mapa do rio e o enquadramento do diagrama vetorial em condições extremas. As duas cenas corrigidas e configurações extremas de rio/projétil foram novamente renderizadas e inspecionadas.

Isso verifica as representações SVG isoladas. **Não é uma homologação do layout HTML em navegador, de dispositivos de toque ou de tecnologia assistiva.** Essa distinção deve ser preservada no relatório da integração.
