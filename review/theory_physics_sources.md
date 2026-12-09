# Teoria de Física — leitura, autoria e limites

## Entrega editorial

Foram escritos **85 capítulos**, vinculados aos IDs canônicos **t_122–t_206**. Cada capítulo contém três seções de teoria autossuficiente, dois objetivos, glossário, relações com símbolos e condições de validade, exemplo comentado, erro frequente, síntese e conexões. As seções somam **19.157 palavras novas**, entre **212 e 236 palavras por capítulo**, além dos exemplos e demais campos. O conteúdo desenvolve os conceitos sem exigir que o estudante use controles do simulador.

Os **85 exemplos** foram preservados dos itens autorais de aplicação de `content_physics.json`, incluindo enunciados, passos e conclusões. Portanto, a entrega não acrescenta 85 questões nem modifica seus créditos. Os modelos científicos, o banco de questões e o catálogo original permanecem fora do escopo de edição deste lote.

## Livros fornecidos: o que foi examinado nesta etapa

### Os Fundamentos da Física 1 — Ramalho, Nicolau e Toledo

Foi realizada releitura textual dirigida das páginas físicas **PDF 18–19**, com inspeção visual da **PDF 19**. O trecho aborda o papel da linguagem matemática na Física, medidas de comprimento e tempo e conversões. Ele fundamenta a apresentação de unidades no capítulo t_122. As demais referências ao Ramalho foram preservadas da análise anterior; não representam nova leitura integral da obra.

O texto histórico da fonte sobre definições de unidades não foi reproduzido. A teoria nova apresenta o significado de medir, conversões e análise dimensional sem transformar relatos históricos em definições atuais do SI.

### Apostila de Física 2 — Pré-Vestibular POLIEDRO MED 2025

Foram relidas textualmente as páginas físicas **PDF 69, 213 e 319**. As páginas **213 e319** também foram inspecionadas visualmente. A primeira desenvolve massa, unidades e força resultante; a segunda apresenta nós, ramos, malhas e conservação de carga; a terceira mostra raios notáveis e formação de imagens por lentes. Nos dois últimos casos, os números impressos são, respectivamente, **217 e323**. Não é seguro generalizar esse deslocamento para todo o arquivo.

Na PDF 319, o exercício resolvido 11 explica que os três raios apresentados estão corretos, mas a linha final imprime alternativa D, enquanto a alternativa correspondente é C. Essa inconsistência, já identificada na revisão anterior, foi confirmada visualmente e **não foi incorporada** aos exemplos autorais. A nova teoria também evita a generalização de que toda lente biconvexa converge em qualquer meio.

A análise anterior, documentada em `analise_fisica_livros.md` e `physics_source_map.json`, registra 106 páginas de leitura dirigida e inspeções adicionais. Ela foi consultada como evidência herdada, sem afirmar que essas páginas foram relidas nesta etapa. Nesse arquivo específico de Física 2, a cobertura dos 85 assuntos é **direta em 16, parcial em 25 e ausente em 44**. A produção de teoria para todos os assuntos não modifica essa limitação do material recebido.

### Lista de Exercícios — Conversão de Unidades

As referências e a análise anteriores foram mantidas como apoio aos fundamentos de conversão. Não houve nova leitura integral da lista nesta etapa. Nenhum enunciado do PDF foi incorporado ao novo lote; os exemplos continuam sendo os itens autorais existentes na plataforma.

## Conferências técnicas complementares

Para relações avançadas cuja cobertura nos PDFs é limitada, foram consultadas seções públicas do livro universitário OpenStax. São conferências pontuais de equações e condições, identificadas como **fontes complementares parciais** nos registros correspondentes. Elas não são apresentadas como capítulos dos livros enviados pelo usuário.

- t_184: [University Physics 3, seção 5.3 — Time Dilation](https://openstax.org/books/university-physics-volume-3/pages/5-3-time-dilation), para a definição de tempo próprio e a relação entre intervalos.
- t_198: [University Physics 2, seção 6.2 — Explaining Gauss’s Law](https://openstax.org/books/university-physics-volume-2/pages/6-2-explaining-gausss-law), para fluxo, carga interna e necessidade de simetria ao determinar o campo.
- t_199: [University Physics 2, seção 10.5 — RC Circuits](https://openstax.org/books/university-physics-volume-2/pages/10-5-rc-circuits), para resposta exponencial RC; não se atribui a essa seção a extensão RL.
- t_205: [University Physics 3, seção 6.5 — De Broglie’s Matter Waves](https://openstax.org/books/university-physics-volume-3/pages/6-5-de-broglies-matter-waves) e [seção 7.2 — The Heisenberg Uncertainty Principle](https://openstax.org/books/university-physics-volume-3/pages/7-2-the-heisenberg-uncertainty-principle), para λ=h/p e a interpretação das dispersões de posição e momento.

Consulta complementar realizada em **07/12/2026**. Não foram usados GitHub ou pesquisa aprofundada, nem foi necessário acesso externo para o estudante ler as aulas.

## Validação e revisão da equipe

`theory_physics_validate.py` executa **446 verificações**, incluindo cobertura dos 85 IDs, extensão e singularidade dos 255 textos, conexões canônicas, preservação exata dos exemplos e **19 verificações independentes de identidades físicas**. As verificações simbólicas contemplam derivação das relações do MUV, energia de mola e órbitas, escape, equações diferenciais de RC/RL, limite clássico relativístico, fluxo de Gauss e trabalho magnético nulo. O resultado está em `theory_physics_validation.json`.

O mapa `theory_physics_source_map.json` mantém, por assunto, as fontes herdadas, as páginas reexaminadas nesta etapa e as conferências complementares. A validação automatizada não equivale à aprovação pedagógica final. A equipe deve revisar especialmente o nível de profundidade desejado para tópicos avançados e completar a bibliografia onde o material fornecido não possui cobertura direta.

Os PDFs, extrações integrais e imagens de páginas não fazem parte do conteúdo a distribuir na plataforma.
