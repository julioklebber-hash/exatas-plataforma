# Pesquisa: ideias de 4 projetos do GitHub para a plataforma Exatas + Labs

Você vai pesquisar 4 projetos abertos de ensino no GitHub e propor **ideias de design e de funcionalidades** para uma plataforma brasileira de estudos.
Todos os dados de que você precisa estão neste arquivo. Não peça mais informações: faça a pesquisa e entregue o relatório.
Use a navegação na web para ler os repositórios (README, documentação, pastas de interface, capturas de tela, issues e changelog).

## 1. Projetos a pesquisar

| # | Projeto | Licença | O que observar com mais atenção |
|---|---|---|---|
| 1 | https://github.com/learnhouse/learnhouse | AGPL-3.0 | Design moderno da interface, página de curso e de aula, editor de conteúdo em blocos, progresso do aluno |
| 2 | https://github.com/frappe/lms | AGPL-3.0 | Página de curso e aula, trilhas, quizzes, certificados/conquistas, simplicidade da navegação |
| 3 | https://github.com/luumlabs/aula | AGPL-3.0 | Tutor com IA para provas: como usa o material do aluno, cita fontes, guia sem entregar a resposta, plano de estudo |
| 4 | https://github.com/kirill-markin/flashcards-open-source-app | MIT | Revisão espaçada (algoritmo e agenda), rotina diária, estatísticas, flashcards gerados por IA, uso no celular |

## 2. Regras de licença (obrigatórias)

- Os projetos 1, 2 e 3 são **AGPL-3.0**. Copiar qualquer trecho de código, CSS, ícone, imagem ou texto deles obrigaria a plataforma inteira a virar código aberto. Por isso: **descreva as ideias com as suas palavras e nunca cole trechos deles.**
- O projeto 4 é **MIT**. Você pode apontar partes do código que valeria reaproveitar (por exemplo, o algoritmo de revisão espaçada), dizendo o arquivo e a função, mas **sem colar o código**. A decisão de reaproveitar é do dono e exige manter o aviso de licença MIT.
- Ideias, fluxos e padrões de interface podem ser aproveitados livremente: é isso que queremos.

## 3. Fora do escopo (não proponha nada disso)

- Faturamento, pagamentos, planos, assinaturas, cupons, loja, vendas de curso.
- Validação de professores, notas, boletim, correção pelo professor, matrícula, turmas, administração escolar.
- Importar ou exportar dados pela interface (decisão do dono).
- Recursos sociais abertos (fórum público, chat entre alunos, perfis públicos).
- Trocar a marca, as cores ou o nome para imitar outra plataforma.

## 4. A plataforma Exatas + Labs (especificações para a implementação)

### 4.1 O que é

- Plataforma de estudo de **Matemática, Física, Química e Biologia** para **ENEM, vestibulares e ITA/IME**, em português do Brasil.
- Uso individual: um aluno estudando sozinho, no computador e no celular.
- Conteúdo:
  - **321 assuntos** com teoria autoral, com IDs fixos `t_1` a `t_321`;
  - **um laboratório interativo por assunto**, com controles (sliders e seletores), cálculo, desenho 2D e cena 3D em three.js;
  - **cerca de 1.050 questões**;
  - simulados e um roteiro de estudo.
- **Tutor IA:** responde dúvidas citando só o material da plataforma e os livros particulares do aluno. Tem três modos: `explicar`, `pista` e `passo_a_passo`. Devolve passos, uma pergunta de checagem e as citações das fontes.

### 4.2 Abas do menu (fixas; não proponha abas novas, só melhorias dentro delas)

Painel · Plano da semana · Tutor · Matemática · Física · Química · Biologia · Labs · Questões · Simulados · Roteiro · Configurações.

- O **Painel** já tem quatro áreas: **Hoje**, **Semana**, **Trilha** e **modo foco**.
- O modo foco é um cronômetro de estudo.
- Há uma meta diária com pontos (XP).

### 4.3 Como a plataforma é feita (restrições técnicas)

- **Um único arquivo HTML** gerado por um script de build a partir de `src/`. Ele também é empacotado como app de Windows (Electron).
- **JavaScript puro**, sem React, Vue, Next ou bundler. Toda proposta precisa caber nesse modelo: um módulo JS e um CSS novos, ou extensão dos existentes.
- **Os dados do aluno ficam no navegador (localStorage):** plano, registro de estudo, questões, labs e preferências do painel.
  - Campos novos precisam de valor padrão e normalização na leitura, para que dados antigos nunca quebrem a página.
  - Horas de estudo só são contadas por uma função central, para não contar em dobro.
- **Servidor:** existe só para o Tutor IA, uma função no Supabase. **Não proponha banco de dados novo nem tabelas novas nesta pesquisa.** Tudo o que puder rodar no aparelho deve rodar no aparelho.
- **Bibliotecas externas:** só com licença permissiva (MIT, BSD, Apache), embutidas no arquivo e leves. Sem CDN e sem rastreamento.
- **Design:**
  - tema claro e escuro, ambos obrigatórios;
  - cores só por variáveis CSS: tinta, apagado, linha, destaque (verde-azulado `#167f83`), laranja, verde, superfície, papel e tom;
  - fonte de títulos condensada (família Bahnschrift/DIN), com números tabulares;
  - interface limpa, com cards, sem poluição.
- **Acessibilidade:** navegação por teclado, contraste suficiente e respeito a "reduzir movimento".
- **Celular:** o layout para celular está pausado. Ideias de celular são bem-vindas, mas marque-as como "celular".

### 4.4 O que já existe (não proponha como novidade; proponha como melhoria, se for o caso)

- Plano do dia gerado no aparelho, sem IA, a partir das preferências do aluno.
- Registro de horas por assunto e progresso por ciclo da trilha.
- Banco de questões com filtros, simulados cronometrados e teoria por assunto com seções.
- Labs 2D e 3D com experimentos guiados, "o que observar", erros comuns e perguntas.
- Tutor com citações que abrem a aula correspondente.

## 5. O que pesquisar em cada projeto

Para cada projeto, investigue:

1. **Experiência do aluno:** primeira tela, como retoma de onde parou, página de aula, navegação entre aulas, indicação de progresso.
2. **Padrões de design:** organização de cards, hierarquia visual, estados vazios, feedback de acerto e erro, microinterações, modo escuro.
3. **Atividades e questões:** tipos de questão, feedback imediato, explicação após o erro, revisão de erros.
4. **Memória e revisão:** revisão espaçada, lembretes, sequência de dias (streak), metas.
5. **IA no estudo** (principalmente o projeto 3): como evita alucinação, como mostra fontes, como faz perguntas socráticas, como gera exercícios ou flashcards a partir do conteúdo.
6. **Motivação:** conquistas, estatísticas pessoais, gamificação leve, sem competição pública.

## 6. Formato do relatório (responda exatamente assim, em português do Brasil, em Markdown)

### Parte A: um resumo por projeto

Para cada um dos 4 projetos:

- **Visão geral** em 3 a 5 linhas: o que é, para quem, tecnologia.
- **O que faz muito bem para o aluno**, em até 6 itens, cada um com o link do arquivo, da pasta ou da página onde você viu.
- **O que não serve para a Exatas** e por quê.

### Parte B: as 15 melhores ideias para a Exatas (o mais importante)

Uma tabela com as colunas:

| # | Ideia | Inspirada em | Aba da Exatas onde entra | Benefício para o aluno | Esforço (baixo/médio/alto) | Prioridade (1 = fazer já, 2, 3) |

Depois da tabela, para **cada uma das 5 ideias de prioridade mais alta**, escreva uma **especificação de implementação**:

1. **O que o aluno vê e faz**, passo a passo (tela, botões, estados vazios, erros).
2. **Onde entra**: aba e área, sem criar aba nova.
3. **Dados**: quais campos novos no localStorage, com o formato e o valor padrão. Não use banco de dados.
4. **Regras e cálculos**: por exemplo, o algoritmo de revisão espaçada com as fórmulas, descrito com as suas palavras.
5. **Design**: componentes, uso das variáveis de cor, tema claro e escuro, acessibilidade.
6. **Como testar**: 3 a 5 verificações objetivas.
7. **Riscos**: o que pode dar errado e como evitar.

### Parte C: código MIT reaproveitável (só do projeto 4)

Liste as partes do flashcards-open-source-app que valeria reaproveitar. Para cada uma, informe:
- o caminho do arquivo e o nome da função;
- o que ela faz;
- por que vale a pena.

**Não cole o código.**

### Parte D: fontes

Liste todos os links que você leu.

## 7. Lembretes finais

- Não invente funcionalidades: só cite o que você viu no repositório, com o link. Se não tiver certeza, escreva "não confirmado".
- Não cole código, CSS ou textos dos projetos AGPL.
- Pense no aluno brasileiro que estuda sozinho para o ENEM ou o vestibular: clareza, foco e constância valem mais do que muitos recursos.
