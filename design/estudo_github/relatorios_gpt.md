A Exatas pode usar o próprio experimento para explicar uma medida. No lab de movimento, o aluno vê 16 m na ida e 16 m na volta. Ao retornar à origem, ele compara os 32 m percorridos com o deslocamento de 0 m. Os seis projetos a seguir oferecem ideias para a apresentação dos labs, a retomada dos estudos e a revisão de erros.

[Seis relatórios em Markdown](library-file\:fde1_bGliZmlsZV9XRFVqYjBoN1p3RDI0SE5IZmg0ckR3_FileDrive_1d83e10f969881919d43ea9e9ddafde6)

# LearnHouse

Retomar uma trilha de estudo

## Visão geral

O LearnHouse organiza cursos em capítulos com atividades de leitura, prática e avaliação.\
Para quem estuda em sessões curtas, a tela de progresso reúne os cursos iniciados e o sumário situa a atividade dentro do capítulo.\
A interface web usa React e Next.js. O comportamento mais aplicável à Exatas é como o sistema encontra a próxima atividade disponível. [Apresentação](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/README.md) [Dependências web](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/apps/web/package.json)

## O que faz muito bem para o aluno

- **Encontrar o que fazer em seguida.** A função de retomada percorre as atividades na ordem do curso, descarta as já concluídas e as bloqueadas e devolve a primeira elegível. Essa regra responde a “o que falta?”. Para responder a “onde eu estava?”, a Exatas precisa também do ponto em que o aluno saiu. [Escolha da próxima atividade](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/apps/web/components/Pages/Trail/useNextActivity.ts)

- **Localizar-se num curso extenso.** Ao abrir o sumário, o capítulo em foco já está expandido. Cada cabeçalho reúne título e contagem de conclusão. Os controles indicam se estão expandidos, e os ícones de estado têm descrições. [Sumário por capítulo](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/apps/web/components/Pages/Courses/CourseOutlineList.tsx)

- **Avançar sem voltar ao índice.** O controle de navegação atravessa a fronteira entre capítulos e identifica o destino nos botões. As extremidades da sequência desabilitam o movimento indisponível. O registro da trilha também permite desfazer uma conclusão manual. [Navegação entre atividades](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/apps/web/components/Pages/Activity/ActivityNavigation.tsx) [Documentação da trilha](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/docs/content/platform/courses/trails.mdx)

## Padrões de design

A captura da página de progresso coloca a barra na base do cartão e o título do curso ao lado da medida. No sumário, a contagem volta a aparecer na escala do capítulo. A mudança de escala tem significado porque cada número tem um objeto identificável. [Captura do projeto](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/docs/public/img/pages/courses/progress-page.webp) [Sumário por capítulo](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/apps/web/components/Pages/Courses/CourseOutlineList.tsx)

Na Exatas, uma linha como **Cinemática · 2 de 3 etapas concluídas**, seguida de **Continuar o experimento de lançamento**, daria ao aluno uma medida e um destino. A barra poderia ser discreta nos dois temas. O título e o verbo ainda explicariam a ação para quem usa leitor de tela.

## Ideias para a Exatas

Prioridade 1 indica o que experimentar primeiro. O esforço estima o trabalho para um piloto nas telas existentes.

| Ideia | Onde entraria | Benefício para o aluno | Esforço | Prioridade |
| - | - | - | - | - |
| Guardar assunto, atividade e último experimento. Exibir “Retomar lançamento oblíquo” com o nome do experimento | Painel › Hoje e Labs | Reabre o ponto em que a sessão terminou, inclusive após uma consulta à teoria | Médio | 1 |
| Exibir a primeira etapa pendente do assunto quando não houver ponto de retomada válido | Painel › Trilha | Quem começa ou já terminou a atividade anterior recebe um próximo passo explicável | Médio | 2 |
| Abrir no Roteiro somente o grupo de assuntos em foco e escrever a contagem junto ao nome do grupo | Roteiro | Facilita localizar-se entre os 321 assuntos e consultar outro grupo pelo teclado | Baixo | 2 |
| Escrever o título do destino ao lado de “Anterior” e “Próximo” | Teoria das disciplinas | Permite decidir se vale avançar ou voltar antes de perder o contexto | Baixo | 2 |

**Como conferir a primeira ideia.** Abrir o segundo experimento de lançamento, sair para a teoria, fechar e reabrir a plataforma. O Painel deve levar ao mesmo experimento. Com um registro antigo sem esse campo, deve oferecer a primeira etapa disponível. Reabrir a atividade preserva o tempo de estudo já registrado.

## O que deixar de fora

O encerramento global que apaga o histórico tem um custo alto para quem revisa o mesmo assunto antes de várias provas. Também deixaria os pré-requisitos obrigatórios fora da navegação entre disciplinas. Um aluno pode precisar consultar vetores no meio de um lab de cinemática. [Documentação da trilha](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/docs/content/platform/courses/trails.mdx)

## Fontes

Leitura da revisão `6153e4dd7486` de learnhouse/learnhouse. A análise da Exatas usa os anexos e os lotes refinados. O HTML principal da plataforma não estava disponível para inspeção.

- Apresentação · [`README.md`](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/README.md)

- Sumário por capítulo · [`apps/web/components/Pages/Courses/CourseOutlineList.tsx`](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/apps/web/components/Pages/Courses/CourseOutlineList.tsx)

- Escolha da próxima atividade · [`apps/web/components/Pages/Trail/useNextActivity.ts`](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/apps/web/components/Pages/Trail/useNextActivity.ts)

- Navegação entre atividades · [`apps/web/components/Pages/Activity/ActivityNavigation.tsx`](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/apps/web/components/Pages/Activity/ActivityNavigation.tsx)

- Documentação da trilha · [`docs/content/platform/courses/trails.mdx`](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/docs/content/platform/courses/trails.mdx)

- Licença · [`LICENSE`](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/LICENSE)

- Dependências web · [`apps/web/package.json`](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/apps/web/package.json)

- Captura do projeto · [`docs/public/img/pages/courses/progress-page.webp`](https://github.com/learnhouse/learnhouse/blob/6153e4dd748678f9a3670beac8b350d277fc14a1/docs/public/img/pages/courses/progress-page.webp)

# Frappe Learning

Uma pergunta dentro da aula

## Visão geral

O Frappe Learning organiza um curso em capítulos, lições e quizzes.\
Para o aluno, a página da aula concentra a leitura, o acesso ao sumário e a passagem para a atividade seguinte.\
O projeto utiliza Frappe Framework e uma interface Vue. Os componentes de questão mostram como aproximar uma explicação da alternativa que motivou o erro. [Apresentação](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/README.md) [Página da lição](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/pages/Lesson.vue) [Alternativas e explicações](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/components/Quiz/QuestionAnswers.vue)

## O que faz muito bem para o aluno

- **Consultar o sumário sem perder a aula.** A página combina navegação entre lições com o índice de capítulos. Na tela compacta, o índice pode ser aberto sob demanda. Na tela de leitura há também um modo de foco. [Página da lição](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/pages/Lesson.vue) [Índice do curso](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/components/CourseOutline.vue)

- **Preparar feedback para uma escolha concreta.** O modelo de edição oferece uma explicação opcional por alternativa em perguntas de escolha única ou múltipla. Isso permite tratar uma confusão específica, como trocar a distância percorrida pelo deslocamento. A qualidade depende do texto preparado para cada alternativa. [Alternativas e explicações](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/components/Quiz/QuestionAnswers.vue)

- **Explicar o que ocorre antes do quiz.** O componente separa carregamento, tentativas disponíveis, esgotamento e falha ao recuperar o histórico. Quando a consulta falha, oferece tentar de novo. O editor também permite associar uma pergunta a um instante de um vídeo. [Estados do quiz](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/components/Quiz.vue) [Perguntas no vídeo](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/components/Modals/QuizInVideo.vue)

## Padrões de design

Na captura do quiz, o enunciado e as respostas ocupam a coluna central. O índice do curso fica em uma faixa lateral. As alternativas estão empilhadas, deixando espaço para explicações com mais de uma linha. Essa hierarquia se aplica a uma bancada de física com o fenômeno ao centro e uma previsão curta na lateral. [Captura do projeto](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/.github/quiz.png)

Um resultado poderia aparecer logo abaixo da escolha, com a grandeza por extenso. Por exemplo, **Distância percorrida · 32 m** e **Deslocamento · 0 m**, acompanhados dos dois trechos de 16 m na pista. A distinção continuaria legível em tema escuro e sem depender da cor das setas.

## Ideias para a Exatas

Prioridade 1 indica o que experimentar primeiro. O esforço estima o trabalho para um piloto nas telas existentes.

| Ideia | Onde entraria | Benefício para o aluno | Esforço | Prioridade |
| - | - | - | - | - |
| Pedir uma previsão antes de executar um experimento escolhido e revelar o resultado junto à pista | Labs › Movimento uniformemente variado | Dá ao aluno uma hipótese concreta para confrontar com o movimento | Médio | 1 |
| Associar uma explicação curta a cada alternativa que representa um erro comum | Questões e perguntas guiadas dos Labs | Mostra precisamente qual grandeza ou relação foi confundida | Baixo para um piloto | 1 |
| Abrir o sumário da aula num painel recolhível que devolve o foco ao botão de origem | Teoria das disciplinas · celular | Conserva espaço para fórmulas e amplia a área de leitura | Médio | 3 |
| Oferecer “Voltar ao experimento” junto ao feedback de uma questão ligada a um lab | Questões e Labs | Permite refazer a observação na mesma configuração | Médio | 2 |

**Piloto no lote 02.** Em MUV, escolher velocidade inicial de +8 m/s, aceleração de −2 m/s² e duração de 8 s. Perguntar qual é o deslocamento até o instante final. Se o aluno escolher 32 m, destacar a ida de 16 m e a volta de 16 m e pedir que compare as posições inicial e final. Aceite do piloto: o aluno consegue explicar por que a distância é 32 m e o deslocamento é 0 m, e testar outra previsão pelo teclado.

## O que deixar de fora

Bloquear o treino após um número fixo de tentativas desestimularia a repetição do experimento. Anexar uma pergunta a cada movimento do controle também quebraria a exploração livre. A previsão funciona melhor em poucos experimentos guiados, com uma saída para quem quer apenas observar. [Estados do quiz](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/components/Quiz.vue) [Perguntas no vídeo](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/components/Modals/QuizInVideo.vue)

## Fontes

Leitura da revisão `e4874899a446` de frappe/lms. A análise da Exatas usa os anexos e os lotes refinados. O HTML principal da plataforma não estava disponível para inspeção.

- Apresentação · [`README.md`](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/README.md)

- Página da lição · [`frontend/src/pages/Lesson.vue`](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/pages/Lesson.vue)

- Índice do curso · [`frontend/src/components/CourseOutline.vue`](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/components/CourseOutline.vue)

- Estados do quiz · [`frontend/src/components/Quiz.vue`](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/components/Quiz.vue)

- Licença · [`license.txt`](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/license.txt)

- Alternativas e explicações · [`frontend/src/components/Quiz/QuestionAnswers.vue`](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/components/Quiz/QuestionAnswers.vue)

- Perguntas no vídeo · [`frontend/src/components/Modals/QuizInVideo.vue`](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/frontend/src/components/Modals/QuizInVideo.vue)

- Captura do projeto · [`.github/quiz.png`](https://github.com/frappe/lms/blob/e4874899a4464bae76a8597e41f59374e8f598ea/.github/quiz.png)

# Aula

Um tutor que acompanha o raciocínio

## Visão geral

O Aula transforma materiais de estudo, como anotações e PDFs, em lições, exercícios e sessões de preparação para provas.\
Quem está resolvendo um problema pode consultar o tutor a partir do ponto em que parou.\
A versão de desktop analisada usa Electron e React. A relação entre a pergunta, o material consultado e a próxima tentativa interessa à Exatas. [Apresentação](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/README.md) [Dependências do aplicativo](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/package.json)

## O que faz muito bem para o aluno

- **Levar a dúvida ao tutor com contexto.** O painel recebe o contexto da sessão, identifica a etapa ou exercício em foco e envia esses dados junto à pergunta. Há tratamento de foco na volta para o exercício. Isso reduz o esforço de recontar o problema. [Contexto do tutor](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/src/renderer/src/screens/study/TutorPanel.tsx)

- **Permitir a conferência da fonte.** O sistema reconhece referências a materiais, extrai título e página quando disponíveis e tenta localizar o material. Ele privilegia o título exato e também admite aproximações por texto. Em títulos parecidos, uma correspondência aproximada merece confirmação. [Resolução das citações](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/src/engine/assistant/citations.ts)

- **Organizar um dia possível.** O plano combina tarefas como revisão, estudo de um tópico, prática e análise de erros. Indica a duração dos passos, identifica o primeiro ainda pendente e mostra estatísticas quando há dados disponíveis. [Plano diário](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/src/renderer/src/screens/study/plan/PlanMode.tsx)

## Padrões de design

A captura da aula põe a figura geométrica e uma tabela de relações angulares na mesma área de leitura. Para um lab da Exatas, a aplicação seria posicionar a medida ao lado do objeto correspondente e reservar a tabela inferior para comparar casos. Em velocidade relativa, o rótulo **Velocidade de A vista de B** resolve uma ambiguidade que a unidade m/s, sozinha, deixa aberta. [Captura do projeto](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/docs/media/landing/lesson-still.jpg)

Para o tutor, o equivalente é dar nome ao contexto. Acima da conversa, **Você está no experimento de velocidade relativa** situa a resposta. A referência pode mostrar o assunto e a seção. O mecanismo de confiança do Aula trata a origem dos dados e limita certas ações. Isso protege o fluxo, mas a correção de uma afirmação física ainda depende da evidência citada. [Contexto do tutor](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/src/renderer/src/screens/study/TutorPanel.tsx) [Origem das informações](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/src/engine/assistant/trust.ts)

## Ideias para a Exatas

Prioridade 1 indica o que experimentar primeiro. O esforço estima o trabalho para um piloto nas telas existentes.

| Ideia | Onde entraria | Benefício para o aluno | Esforço | Prioridade |
| - | - | - | - | - |
| Aprimorar a citação existente para abrir no trecho ou seção e oferecer volta à tentativa | Tutor e teoria das disciplinas | Permite conferir o passo que gerou a dúvida sem procurar na aula inteira | Médio | 1 |
| Iniciar o modo pista com o assunto, a pergunta ativa e os valores relevantes do experimento | Labs e Tutor | O aluno pode perguntar sobre o sinal de uma velocidade sem redigitar os dados | Médio | 1 |
| Mostrar o trecho usado junto à explicação e sinalizar quando o material disponível é insuficiente | Tutor | Ajuda a distinguir uma dedução sustentada de uma pergunta que precisa de mais contexto | Médio | 2 |
| Somar as durações previstas das atividades selecionadas e destacar a próxima dentro do tempo disponível | Painel › Hoje e Plano da semana | Ajuda a escolher o que cabe antes de encerrar o estudo | Baixo | 2 |

**Piloto no lote 03.** No experimento em que os dois carros se deslocam a +20 m/s em relação ao solo, pedir uma pista sobre o movimento de A visto de B. A primeira pista pode perguntar se a separação muda. A citação abre a seção sobre referenciais e a volta preserva os dois valores. Se dois trechos tiverem o mesmo título, mostrar a disciplina e o assunto para resolver a ambiguidade. Para material sem página, usar apenas a seção que puder ser localizada.

## O que deixar de fora

Ingerir coleções inteiras de documentos e executar modelos locais ampliaria bastante a instalação da Exatas. A prioridade é aproveitar as fontes já disponíveis ao tutor. Uma indicação de confiança baseada apenas na presença de uma citação também seria enganosa, pois encontrar um título não demonstra que o trecho sustenta a conclusão. [Resolução das citações](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/src/engine/assistant/citations.ts) [Apresentação](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/README.md)

## Fontes

Leitura da revisão `d50d4d8f12db` de luumlabs/aula. A análise da Exatas usa os anexos e os lotes refinados. O HTML principal da plataforma não estava disponível para inspeção.

- Apresentação · [`README.md`](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/README.md)

- Resolução das citações · [`src/engine/assistant/citations.ts`](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/src/engine/assistant/citations.ts)

- Contexto do tutor · [`src/renderer/src/screens/study/TutorPanel.tsx`](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/src/renderer/src/screens/study/TutorPanel.tsx)

- Plano diário · [`src/renderer/src/screens/study/plan/PlanMode.tsx`](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/src/renderer/src/screens/study/plan/PlanMode.tsx)

- Licença · [`LICENSE.md`](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/LICENSE.md)

- Origem das informações · [`src/engine/assistant/trust.ts`](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/src/engine/assistant/trust.ts)

- Dependências do aplicativo · [`package.json`](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/package.json)

- Captura do projeto · [`docs/media/landing/lesson-still.jpg`](https://github.com/luumlabs/aula/blob/d50d4d8f12db0a0f350e03ae3745be1b73ee02b9/docs/media/landing/lesson-still.jpg)

# Nibomo

Revisão espaçada com uma fila que termina

## Visão geral

O projeto flashcards-open-source-app se apresenta como Nibomo. Ele permite estudar cartões para provas e revisar conteúdos em várias plataformas.\
Quem estuda encontra a pergunta, tenta lembrar a resposta, revela o verso e avalia o esforço de recordação.\
A versão web usa componentes React em TypeScript. O projeto documenta o uso do agendador FSRS-6 e a consistência das datas entre o servidor e os aplicativos móveis. [Apresentação](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/README.md) [Regras do agendador](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/docs/fsrs-scheduling-logic.md) [Painel de revisão](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/screens/review/components/ReviewPane.tsx)

## O que faz muito bem para o aluno

- **Reservar um instante para recordar.** O painel oferece primeiro a revelação da resposta. Depois apresenta as ações de autoavaliação. Há atalhos de teclado para revelar e avaliar. Abrir o verso e registrar uma revisão são interações distintas. [Painel de revisão](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/screens/review/components/ReviewPane.tsx)

- **Explicar por que a sessão acabou.** A tela distingue coleção sem cartões, fila em dia e filtro sem resultados. Quando disponível, mostra a próxima data. Se há cartões em outro filtro, o aluno pode ampliar a seleção. [Estados da fila vazia](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/screens/review/components/ReviewEmptyPane.tsx)

- **Tornar a previsão de carga consultável.** Na agenda, os períodos são controles selecionáveis com nome acessível e estado de seleção. A pessoa pode investigar o grupo que gerou a contagem. A documentação separa a escolha do próximo cartão das regras que determinam sua data. [Agenda de revisões](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/screens/progress/reviewSchedule/ProgressReviewScheduleSection.tsx) [Regras do agendador](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/docs/fsrs-scheduling-logic.md)

## Padrões de design

Durante a revisão, o conteúdo da pergunta ocupa o primeiro plano. Metadados e etiquetas têm tratamento próprio. A agenda usa outra escala, a dos grupos de revisões por período. Na Exatas, um elemento como **Hoje · 3 conceitos para revisar** deveria abrir os três conceitos. O estado vazio também precisa de texto útil, como **Revisão em dia. Próxima sessão na quinta-feira.** [Estilos do cartão](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/styles/features/review/review-queue-card-content.css) [Estados da fila vazia](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/screens/review/components/ReviewEmptyPane.tsx) [Agenda de revisões](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/screens/progress/reviewSchedule/ProgressReviewScheduleSection.tsx)

O tempo entre revisões pode ficar fora da tela da pergunta. Após a autoavaliação, basta mostrar quando aquele conceito volta. Assim o aluno vê o efeito da decisão e pode continuar pelo teclado. [Regras do agendador](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/docs/fsrs-scheduling-logic.md) [Painel de revisão](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/screens/review/components/ReviewPane.tsx)

## Ideias para a Exatas

Prioridade 1 indica o que experimentar primeiro. O esforço estima o trabalho para um piloto nas telas existentes.

| Ideia | Onde entraria | Benefício para o aluno | Esforço | Prioridade |
| - | - | - | - | - |
| Oferecer “Revisar este conceito” após um erro, vinculando um cartão curto à questão e ao assunto | Questões e resultado dos Simulados | Transforma um erro real em uma oportunidade de recordação futura | Médio | 1 |
| Mostrar a pergunta antes do verso e perguntar quanto esforço a resposta exigiu | Painel › Hoje, durante a revisão | Incentiva recuperação ativa e permite ajustar a próxima revisão | Médio | 1 |
| Fazer a contagem do dia abrir a lista dos conceitos vencidos e mostrar a próxima data quando a lista terminar | Painel › Hoje e Semana | Explica a carga do dia e dá um fim à sessão | Baixo após existir a fila | 2 |
| Permitir filtrar por disciplina, com uma ação para ver as demais quando o filtro estiver vazio | Questões › Revisão | Evita que um filtro vazio seja confundido com ausência de revisões | Baixo após existir a fila | 3 |

**Piloto.** Usar um cartão autoral sobre a diferença entre distância e deslocamento. Ao marcar o mesmo conceito em duas tentativas, manter um único cartão agendado e preservar os dois registros de resposta. Revelar o verso e fechar a página mantém a revisão pendente. Autoavaliar uma vez atualiza a data uma única vez. Quem ainda não fez questões vê como criar o primeiro cartão. Começar com poucos intervalos locais e avaliar o retorno aos conceitos antes de considerar um agendador mais sofisticado.

## O que deixar de fora

Replicar de saída o agendador completo e a sincronização entre clientes aumentaria o trabalho antes de se saber se os cartões ajudam neste banco de questões. Um ranking público desviaria a atenção do que o aluno precisa recuperar. A licença MIT consta do repositório. As propostas acima são de fluxo e de conteúdo autoral. [Regras do agendador](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/docs/fsrs-scheduling-logic.md) [Licença](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/LICENSE)

## Fontes

Leitura da revisão `e926cc06c8ff` de kirill-markin/flashcards-open-source-app. A análise da Exatas usa os anexos e os lotes refinados. O HTML principal da plataforma não estava disponível para inspeção.

- Apresentação · [`README.md`](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/README.md)

- Regras do agendador · [`docs/fsrs-scheduling-logic.md`](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/docs/fsrs-scheduling-logic.md)

- Índice de documentação · [`docs/README.md`](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/docs/README.md)

- Estilos do cartão · [`apps/web/src/styles/features/review/review-queue-card-content.css`](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/styles/features/review/review-queue-card-content.css)

- Licença · [`LICENSE`](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/LICENSE)

- Painel de revisão · [`apps/web/src/screens/review/components/ReviewPane.tsx`](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/screens/review/components/ReviewPane.tsx)

- Estados da fila vazia · [`apps/web/src/screens/review/components/ReviewEmptyPane.tsx`](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/screens/review/components/ReviewEmptyPane.tsx)

- Agenda de revisões · [`apps/web/src/screens/progress/reviewSchedule/ProgressReviewScheduleSection.tsx`](https://github.com/kirill-markin/flashcards-open-source-app/blob/e926cc06c8ffea0d8c5b2192290a2400db0f2753/apps/web/src/screens/progress/reviewSchedule/ProgressReviewScheduleSection.tsx)

# Canvas LMS

Questões numéricas e progresso verificável

## Visão geral

O Canvas LMS organiza módulos, atividades e avaliações em cursos.\
Na experiência do aluno, a interface relaciona o andamento do módulo aos requisitos cumpridos e distingue estados de resposta durante a revisão.\
Os componentes examinados combinam React e TypeScript na interface de módulos e Ruby no mecanismo de questões. [Apresentação](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/README.md) [Progresso do módulo](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/ui/features/context_modules_v2/react/componentsStudents/ModuleProgressionStatusBar.tsx) [Resposta numérica](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/app/models/quizzes/quiz_question/numerical_question.rb)

## O que faz muito bem para o aluno

- **Dar um denominador ao progresso.** A barra calcula quanto dos requisitos do módulo foi atendido e fornece ao leitor de tela a contagem correspondente. Se faltam requisitos ou dados de progressão, o componente omite a barra. O aluno recebe uma medida com critério identificável. [Progresso do módulo](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/ui/features/context_modules_v2/react/componentsStudents/ModuleProgressionStatusBar.tsx)

- **Aplicar uma regra numérica adequada à pergunta.** O tipo numérico trata margem absoluta ou percentual, precisão e intervalo. O interpretador considera separadores de acordo com o idioma. Isso permite construir perguntas sobre medidas aproximadas, além das de resultado exato. [Resposta numérica](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/app/models/quizzes/quiz_question/numerical_question.rb)

- **Representar respostas intermediárias.** O mecanismo de múltiplas respostas identifica seleções corretas e incorretas. A visualização distingue, entre outros estados, resposta em branco e crédito parcial. A exibição do gabarito depende das condições de revisão. [Múltiplas respostas](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/app/models/quizzes/quiz_question/multiple_answers_question.rb) [Exibição da questão](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/app/views/quizzes/quizzes/_display_question.html.erb)

## Padrões de design

O módulo e a questão usam escalas diferentes. No módulo, a barra responde “quantas atividades requeridas concluí?”. Na questão, o texto ao lado da resposta explica seu estado. O componente de item usa rótulos textuais para concluído e pendência sinalizada. A Exatas pode reservar a cor para reforçar uma informação já escrita. [Progresso do módulo](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/ui/features/context_modules_v2/react/componentsStudents/ModuleProgressionStatusBar.tsx) [Estado de um item](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/ui/features/context_modules_v2/react/componentsStudents/ModuleItemStatusIcon.tsx) [Exibição da questão](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/app/views/quizzes/quizzes/_display_question.html.erb)

Em um lab, o progresso pode ser descrito como **2 de 3 etapas do experimento**. Abaixo, **Falta comparar os dois referenciais** indica o que fazer. Já a resposta numérica deve levar o nome da grandeza e sua unidade no campo. Isso separa a contagem de etapas da medição física sem exigir uma segunda legenda.

## Ideias para a Exatas

Prioridade 1 indica o que experimentar primeiro. O esforço estima o trabalho para um piloto nas telas existentes.

| Ideia | Onde entraria | Benefício para o aluno | Esforço | Prioridade |
| - | - | - | - | - |
| Criar um tipo de resposta numérica com unidade indicada, vírgula decimal e tolerância declarada por questão | Questões e perguntas dos Labs | Avalia o cálculo sem punir uma convenção decimal ou um arredondamento permitido | Médio | 1 |
| Completar a barra do assunto com a lista de etapas e a próxima ação em texto | Painel › Trilha e Labs | Explica o significado da fração e leva ao trabalho pendente | Médio | 1 |
| Dar feedback por afirmação em itens de múltipla seleção | Questões | Ajuda a localizar o conceito que precisa ser revisto | Médio | 2 |
| Separar itens em branco de respostas incorretas na revisão ao final da prova | Simulados › Resultado | Permite distinguir lacuna conceitual de falta de tempo | Baixo se o histórico já distinguir os estados | 2 |

**Piloto numérico.** Em uma questão autoral, um móvel percorre 5 m em 2 s e pede-se a rapidez média em m/s, com tolerância absoluta de 0,05 m/s. O campo informa a unidade e a tolerância antes do envio. Testar 2,5 como acerto, 2,45 e 2,55 como limites inclusivos e 2,56 como resposta fora da faixa. Entrada vazia e texto ilegível precisam de mensagens próprias. Em perguntas cujo resultado certo é zero, texto inválido jamais pode virar zero por conversão.

## O que deixar de fora

Transpor pontos parciais e regras de pontuação para todas as atividades criaria expectativas desnecessárias em um laboratório exploratório. Para a primeira versão, uma explicação para cada afirmação marcada seria mais informativa. Módulos sem etapas definidas também dispensam porcentagem. [Progresso do módulo](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/ui/features/context_modules_v2/react/componentsStudents/ModuleProgressionStatusBar.tsx) [Múltiplas respostas](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/app/models/quizzes/quiz_question/multiple_answers_question.rb)

## Fontes

Leitura da revisão `1c9f0bb8013e` de instructure/canvas-lms. A análise da Exatas usa os anexos e os lotes refinados. O HTML principal da plataforma não estava disponível para inspeção.

- Apresentação · [`README.md`](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/README.md)

- Progresso do módulo · [`ui/features/context_modules_v2/react/componentsStudents/ModuleProgressionStatusBar.tsx`](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/ui/features/context_modules_v2/react/componentsStudents/ModuleProgressionStatusBar.tsx)

- Estado de um item · [`ui/features/context_modules_v2/react/componentsStudents/ModuleItemStatusIcon.tsx`](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/ui/features/context_modules_v2/react/componentsStudents/ModuleItemStatusIcon.tsx)

- Resposta numérica · [`app/models/quizzes/quiz_question/numerical_question.rb`](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/app/models/quizzes/quiz_question/numerical_question.rb)

- Múltiplas respostas · [`app/models/quizzes/quiz_question/multiple_answers_question.rb`](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/app/models/quizzes/quiz_question/multiple_answers_question.rb)

- Exibição da questão · [`app/views/quizzes/quizzes/_display_question.html.erb`](https://github.com/instructure/canvas-lms/blob/1c9f0bb8013ed69c4f2efe11fd483025469b7e6c/app/views/quizzes/quizzes/_display_question.html.erb)

# Moodle

Aprender com uma segunda tentativa

## Visão geral

O Moodle oferece cursos com atividades e um banco de questões que admite comportamentos distintos para a mesma pergunta.\
Para o aluno, isso muda quando o resultado aparece, quando é possível tentar de novo e qual ajuda vem entre as tentativas.\
O mecanismo de questões examinado é escrito em PHP. Os componentes de conclusão usam templates Mustache com textos localizados. [Apresentação](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/README.md) [Tentativas com pistas](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/behaviour/interactive/behaviour.php) [Feedback imediato](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/behaviour/immediatefeedback/behaviour.php) [Conclusão manual](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/course/templates/completion_manual.mustache)

## O que faz muito bem para o aluno

- **Dar à tentativa seguinte um propósito.** No comportamento interativo, o Moodle associa as tentativas restantes às pistas disponíveis. A tela tem uma ação própria para tentar de novo. No comportamento de feedback imediato, o envio encerra a resposta daquele item. São decisões pedagógicas que podem variar com a atividade. [Tentativas com pistas](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/behaviour/interactive/behaviour.php) [Botão de nova tentativa](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/behaviour/interactive/renderer.php) [Feedback imediato](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/behaviour/immediatefeedback/behaviour.php)

- **Considerar o significado da unidade.** A questão numérica trata a leitura do número, a configuração de unidades e a tolerância. Quando a questão prevê conversão, a unidade reconhecida participa do cálculo. Isso dá base para mensagens distintas sobre valor, formato e unidade. [Valores e unidades](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/type/numerical/question.php)

- **Nomear a ação de conclusão.** O índice diferencia estados do item com descrições localizadas. No controle manual, o nome acessível inclui a atividade e o texto visível do botão. Esse cuidado é importante quando várias ações de conclusão aparecem na mesma lista. [Estado no índice](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/course/format/templates/local/courseindex/cmcompletion.mustache) [Conclusão manual](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/course/templates/completion_manual.mustache)

## Padrões de design

A pergunta, o botão de conferir, a pista e a nova tentativa pertencem à mesma sequência. Na Exatas, o foco do teclado pode passar ao feedback depois do envio e voltar ao campo ao tentar de novo. O aluno mantém à vista a primeira resposta e consegue dizer o que mudou no raciocínio. [Tentativas com pistas](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/behaviour/interactive/behaviour.php) [Botão de nova tentativa](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/behaviour/interactive/renderer.php)

A conclusão manual merece um verbo que diga o que foi feito. **Marcar leitura de gráficos como concluída** nomeia uma ação diferente de **Conferir resposta**. O rótulo completo também funciona fora do contexto visual, por exemplo, numa lista de botões lida em voz alta. [Conclusão manual](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/course/templates/completion_manual.mustache)

## Ideias para a Exatas

Prioridade 1 indica o que experimentar primeiro. O esforço estima o trabalho para um piloto nas telas existentes.

| Ideia | Onde entraria | Benefício para o aluno | Esforço | Prioridade |
| - | - | - | - | - |
| Oferecer pista curta após o primeiro erro e abrir uma segunda tentativa preservando a primeira | Questões em treino e perguntas dos Labs | Permite testar uma mudança de raciocínio e identificar o que a pista ajudou a resolver | Médio | 1 |
| Manter a devolutiva por item para o encerramento do simulado e oferecê-la a cada envio no treino | Simulados e Questões | Protege o ritmo da prova e acelera o aprendizado na prática livre | Médio | 1 |
| Informar separadamente se faltou unidade, se ela é incompatível ou se o valor ficou fora da tolerância | Questões numéricas | Evita que um erro de unidade seja interpretado como falha no cálculo | Médio | 2 |
| Incluir o título da atividade nos nomes acessíveis dos botões de conclusão e permitir desfazer | Roteiro e teoria das disciplinas | Facilita a navegação por teclado e leitor de tela e corrige marcações acidentais | Baixo | 2 |

**Piloto no lote 02.** No gráfico de velocidade do assunto t_128, configurar velocidade inicial de −4 m/s, aceleração de +2 m/s² e tempo final de 5 s. Se o aluno responder 13 m para o deslocamento, a primeira pista pede que identifique o trecho abaixo do eixo. Na nova tentativa, ele soma as áreas com sinal e encontra −4 m + 9 m = +5 m. A distância total é 13 m. Conferir se o histórico conserva o erro inicial e se o mesmo item no simulado só apresenta a explicação após o encerramento.

## O que deixar de fora

Penalizar cada pista desestimularia justamente o comportamento que o treino busca promover. Um catálogo irrestrito de unidades também aumentaria a ambiguidade. A primeira versão pode restringir cada questão às unidades autorais previstas, com fatores testados e mensagem explícita para grandezas incompatíveis. [Tentativas com pistas](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/behaviour/interactive/behaviour.php) [Valores e unidades](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/type/numerical/question.php)

## Fontes

Leitura da revisão `f9d73c4aefc3` de moodle/moodle. A análise da Exatas usa os anexos e os lotes refinados. O HTML principal da plataforma não estava disponível para inspeção.

- Apresentação · [`README.md`](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/README.md)

- Tentativas com pistas · [`public/question/behaviour/interactive/behaviour.php`](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/behaviour/interactive/behaviour.php)

- Feedback imediato · [`public/question/behaviour/immediatefeedback/behaviour.php`](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/behaviour/immediatefeedback/behaviour.php)

- Valores e unidades · [`public/question/type/numerical/question.php`](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/type/numerical/question.php)

- Estado no índice · [`public/course/format/templates/local/courseindex/cmcompletion.mustache`](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/course/format/templates/local/courseindex/cmcompletion.mustache)

- Conclusão manual · [`public/course/templates/completion_manual.mustache`](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/course/templates/completion_manual.mustache)

- Botão de nova tentativa · [`public/question/behaviour/interactive/renderer.php`](https://github.com/moodle/moodle/blob/f9d73c4aefc3c3b0b47f422a9148673476a76976/public/question/behaviour/interactive/renderer.php)
