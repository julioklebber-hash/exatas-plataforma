# Teoria e tutor IA — Exatas + Labs

Entrega de 07/12/2026 · demonstração autoral para revisão da equipe

## O que funciona nesta versão

A biblioteca teórica está incorporada ao HTML e funciona sem servidor, login ou internet. Todos os **321 assuntos** têm uma aula própria, com objetivos, três seções explicativas, glossário, relações com suas condições, exemplo comentado, síntese, erro comum, conexões e fontes. A biblioteca contém **963 seções principais** e **68.450 palavras nessas seções**, além dos outros componentes. Esse volume descreve uma demonstração estruturada, não um curso completo transcrito dos livros.

| Disciplina | Aulas |
| --- | ---: |
| Matemática | 121 |
| Física | 85 |
| Química | 53 |
| Biologia | 62 |

No catálogo, o botão **Teoria** abre diretamente a aula. Dentro de cada Lab, as etapas são **Teoria**, **Experimente**, **Sobre o modelo**, **Exemplo resolvido**, **Pratique** e **Tutor IA**. A teoria é autossuficiente; o painel Sobre o modelo continua dedicado à interpretação da bancada. O índice interno, os pré-requisitos e as conexões levam às seções ou assuntos correspondentes.

A busca local encontra trechos dos 321 assuntos, com filtro pelo tema atual. A consulta ao material no painel do tutor usa essa mesma busca e aparece explicitamente como **sem IA**. Não há respostas fictícias atribuídas a um modelo.

As marcações de leitura são ações explícitas do aluno. Anotações e marcações ficam no registro do Lab e no backup JSON. Abrir uma aula ou marcar uma seção não cria horas, questões respondidas, aprovação ou domínio. A contagem das questões permanece em **1.047**; os exemplos apresentados na teoria reaproveitam, quando adequado, resoluções autorais já existentes sem adicionar um novo exercício ao banco.

## Base editorial e livros

Os livros orientam explicações autorais e referências por assunto. As nove obras/listas já analisadas foram mantidas como base documentada. A etapa acrescenta leitura dirigida de **Tópicos de Álgebra Elementar** e de **Poliedro Biologia — Livro 2, 2021**, com sumários, capítulos e páginas selecionadas conferidos. Cada um desses novos PDFs tem 400 páginas; isso não significa leitura integral de ambos. Há também reexames dirigidos de fontes anteriores, descritos nos relatórios.

O pacote inclui os mapas de fontes e as limitações de cobertura. As aulas que vão além dos materiais fornecidos indicam base anterior ou cobertura parcial/ausente, conforme a fonte. A mera presença de uma referência bibliográfica não certifica que toda a extensão do assunto esteja naquele livro. As imagens de páginas e os PDFs originais não são redistribuídos; o banco de conhecimento contém as aulas autorais e seus metadados de referência.

- Matemática: `review/theory_math_sources.md`.
- Física: `review/theory_physics_sources.md`.
- Química e Biologia: `review/theory_chem_bio_sources.md`.
- Revisão por assunto: `Matriz_Teoria_321.csv`.

## Como o tutor foi implementado

O conteúdo é dividido em **2247 trechos identificados**. A mesma compilação gera o material do HTML, o JSON da biblioteca, o corpus de consulta e a carga SQL do Supabase. Um hash do corpus impede que uma versão antiga do HTML receba respostas baseadas silenciosamente em outra versão das aulas.

A pessoa autorizada da equipe entra pelo link enviado ao próprio e-mail pelo Supabase Auth. O retorno de autenticação é retirado da URL e a sessão é validada antes de ser aceita; o servidor também exige o e-mail confirmado configurado para a única conta. Se houver LABS_TEAM_USER_ID, o UUID deve coincidir junto com o e-mail. Uma única conta autorizada da equipe, com login por link e restrição aplicada no servidor. Acesso aos alunos desabilitado no registro de ativação; não integra esta entrega. A função `labs-tutor` valida o token no Supabase Auth, consulta os trechos publicados do assunto e solicita ao modelo uma explicação estruturada. Há três modos: conceito, pista e passo a passo. A resposta contém texto, etapas, uma pergunta de verificação e referências que abrem as seções reais da teoria. Se o conteúdo não sustenta a pergunta, o tutor deve pedir mais contexto; a implementação também rejeita IDs de fontes inexistentes e respostas de conteúdo sem referência.

A recuperação usa pesquisa textual em português e o assunto selecionado; não exige um serviço de embeddings. Ela não dá ao modelo acesso irrestrito aos PDFs, ao navegador, ao computador ou a comandos. A validação dos IDs de fonte não prova, por si só, que toda afirmação do modelo esteja correta: a qualidade pedagógica ainda exige avaliação real com o modelo escolhido.

A implementação prepara suporte a **Google Gemini**, com o modelo `gemini-3.5-flash-lite` definido no servidor. O padrão de `deployment_config.mjs` é `workspace_agent`. O caminho Gemini exige cadastrar juntos `GEMINI_API_KEY` e `LABS_TUTOR_PROVIDER=gemini` nos segredos do servidor. O provedor registrado no servidor hospedado é `gemini`. Com a seleção Gemini ativada, a função chama a API generateContent e retorna a resposta validada na mesma requisição autenticada. O JSON estruturado passa pela validação de formato, limites e referências antes de aparecer na plataforma. Workspace Agent e Responses permanecem como alternativas explícitas anteriores; o caminho Gemini não depende de token Workspace Agent nem da conexão de ferramenta MCP. O fluxo, as referências oficiais e a distinção entre teste de chave e teste completo estão em `Integracao_Gemini_Labs.md`.

A chave Gemini e as chaves secretas do Supabase ficam no servidor. O HTML aceita exclusivamente a chave pública `sb_publishable_`. Os limites são 20 pedidos por hora e 100 por dia por conta, com 2.000 por dia por projeto; são limites de chamadas, não um teto monetário. O caminho síncrono envia à Google a dúvida, histórico curto e os trechos autorais selecionados, sem o token de Auth da pessoa. Ele não grava a conversa na tabela privada de pedidos da alternativa assíncrona. A retenção do provedor não foi configurada nem presumida como zero. Conversas e tokens não entram no backup de estudos. A memória da interface é separada por usuário; sair limpa a tela. Interromper a espera local não garante cancelamento de processamento ou cobrança já iniciados no provedor.

## Estado real da ativação

**A versão de homologação usa uma única conta autorizada da equipe, com link de acesso padrão do Supabase e sem SMTP próprio. O servidor está restrito à conta confirmada; falta validar o login e uma conversa reais no site privado.**

A função labs-tutor está ACTIVE, versão 8, com JWT obrigatório, verificação real no Supabase Auth e restrição à conta confirmada da equipe antes de consultas, cotas ou IA. Os seis arquivos publicados foram relidos e conferidos. LABS_ACCESS_MODE=single_account e LABS_TEAM_EMAIL foram salvos no painel; a credencial Gemini e a seleção do provedor permanecem configuradas. A interface usa magic link e enabled:true para a homologação exclusiva do proprietário. Não foi adicionado SMTP. Ainda não houve teste real de login ou conversa com essa conta; o acesso de alunos permanece desabilitado.

O projeto existente é **exatas-labs-tutor** (`ttgldhjpivfpbqwyugkp`). Publicação do código com suporte ao Gemini registrada na função labs-tutor, versão 8. A seleção efetiva do provedor é uma etapa separada. O estado da carga das **321 aulas e 2247 trechos**, sua verificação remota e as etapas da troca de provedor constam de `review/tutor_activation_status.json`. A existência do projeto e de uma função anterior publicada não comprova a ativação Gemini. Preserve o projeto e as migrações já aplicadas.

O site foi publicado em [https://exatas-labs-estudo.workspace-de-5911.chatgpt.site](https://exatas-labs-estudo.workspace-de-5911.chatgpt.site), inicialmente com acesso exclusivo do proprietário. Não foram enviados convites; a publicação não está liberada ao público nem aos alunos. A origem HTTPS consta da lista explícita do backend em `deployment_config.mjs`; `ALLOWED_ORIGINS` é uma substituição opcional dessa lista.

Ainda faltam confirmar: o recebimento e uso do link de acesso no Auth hospedado; a validação da sessão no Auth hospedado; o fluxo completo da conta autorizada da equipe. Estado do cliente: `enabled: true` para o acesso restrito da equipe; isso, isoladamente, não comprova a conversa hospedada. A parte teórica, a consulta local ao material e os simuladores permanecem disponíveis. Os passos concretos estão em **Guia_Ativacao_Tutor_Supabase.md** e **Integracao_Gemini_Labs.md**.

## Verificação executada

| Camada | Evidência |
| --- | --- |
| Conteúdo | 321 IDs únicos, 963 seções, contratos, vínculos, fontes e conteúdo mínimo verificados. |
| Interface | 9 grupos de testes com os scripts entregues; inclui todas as aulas, abas, teclado, busca, anotações, backup, troca de conta e cancelamento. |
| Função do tutor | 18 testes de contrato e segurança com serviços HTTP substituídos por respostas controladas. |
| Banco local | 11 verificações executadas em PostgreSQL/WASM (PGlite), com migração e corpus reais; papéis de Auth preparados localmente. |
| Banco hospedado | Confirmados no banco hospedado: 321 aulas, 2.247 trechos, identidade dos corpos JSON e hashes; quatro tabelas com RLS forçado, leitura da teoria sem escrita pelos papéis de navegador e nenhuma permissão desses papéis na tabela ou nos sete RPCs de pedidos. |
| Verificadores do Supabase | Verificações de segurança, desempenho e saúde completas, sem warning/critical. Avisos INFO: duas tabelas privadas sem políticas para navegador (intencional), quatro índices sem uso observado e a chave estrangeira topic_id dos pedidos sem índice dedicado; decisões registradas no relatório cloud. |
| Revisões independentes | 3 regressões de backend e 2 de frontend aprovadas após correção dos cinco achados descritos abaixo. |
| Regressão | Os 321 Labs, seus controles e o banco de 1.047 questões passam novamente pela verificação do projeto. |

A chave foi aceita pela API oficial na consulta de modelos (GET /v1beta/models, HTTP 200). Essa consulta não gera uma resposta e não testa o tutor. O teste direto do adaptador final recebeu HTTP 200 do Gemini 3.5 Flash-Lite em 8955 ms, com 4 referências válidas da aula t_1, explicação, etapas e pergunta de verificação. Os segredos agora estão cadastrados no Supabase, mas esse teste direto não comprova a execução hospedada com aluno autenticado. Recebimento do link e conclusão do login da conta autorizada ainda não homologados. Fluxo completo da conta autorizada da equipe até a resposta no site ainda não homologado. Cada etapa é registrada separadamente. A consulta de modelos, os testes locais e a saúde do projeto não demonstram, por si sós, que a pessoa autorizada conclui o login, entra na plataforma e obtém uma resposta pedagogicamente adequada.

Os testes de interface usam DOM determinístico e não comprovam aparência, comportamento de popups nativos ou compatibilidade de um navegador real. Não houve teste em navegador nesta etapa; a renderização local permanece bloqueada neste ambiente, e a equipe deve homologar o HTML em desktop e celular. O CSS contempla os temas claro/escuro, seis abas responsivas, foco visível e movimento reduzido, preservando a direção visual aprovada.

## Cinco achados independentes corrigidos

| Revisão | Achado | Correção e limite da evidência |
| --- | --- | --- |
| Backend | A resposta de abstenção ainda podia conservar uma pergunta de verificação sem apoio nos trechos. | A pergunta foi substituída por uma solicitação neutra de contexto; a regressão verifica que o texto sem sustentação não sobrevive. |
| Backend | Uma resposta 401 atrasada da conta anterior podia invalidar uma sessão nova. | A invalidação exige a mesma geração de sessão e o mesmo token do pedido; o caso com duas contas foi reproduzido localmente. Não foi observado vazamento entre contas. |
| Backend | Um código de e-mail inválido aparecia como indisponibilidade genérica do serviço. | A rota real de verificação de OTP é reconhecida e a mensagem orienta conferir ou reenviar o código. O serviço Auth foi substituído por respostas controladas no teste. |
| Frontend | A volta de uma página preservada no histórico do navegador podia deixar o tutor sem sessão válida e conservar uma conversa na tela. | A saída limpa os campos e cancela pedidos; o retorno remonta o painel quando necessário. Os eventos pagehide/pageshow foram exercitados em DOM determinístico, sem comprovação em navegador real. |
| Frontend | Um rascunho de pergunta ainda não enviada podia permanecer depois de sair da conta. | A saída ou troca de identidade limpa pergunta, consulta ao material e campos de autenticação. A regressão local verifica a limpeza do rascunho e da conversa. |

As evidências e os escopos estão em `review/theory_backend_independent_review.md`, `review/theory_backend_independent_validation.json`, `review/theory_frontend_independent_review.md` e `review/theory_frontend_independent_validation.json`. São revisões locais dos achados reproduzidos; não equivalem a uma certificação de toda a plataforma ou dos serviços hospedados.

## Errata de Pitot nas explicações anteriores

O assunto `t_114` tinha superfícies antigas que apresentavam a igualdade de Pitot apenas como condição necessária ou acrescentavam uma ressalva indevida de existência. As explicações foram alinhadas à aula: **para um quadrilátero convexo não degenerado, com lados consecutivos positivos a, b, c, d, existe uma circunferência inscrita se, e somente se, a + c = b + d**. A igualdade não determina uma única forma geométrica. As hipóteses de convexidade e não degenerescência fazem parte da afirmação.

A correção atualiza o resumo, o erro comum, a teoria da bancada, a fórmula explicada e o comentário textual do resultado. Os cálculos numéricos, os IDs, as alternativas e os gabaritos das questões permanecem preservados; o HTML original também permanece intacto. A evidência e as comparações estão em `review/theory_pitot_review.md`.

A referência é A. F. Beardon, *Pitot’s theorem, dynamic geometry and conics*, The Mathematical Gazette 105 (562), 2021, 52–60, DOI [10.1017/mag.2021.7](https://www.cambridge.org/core/journals/mathematical-gazette/article/abs/pitots-theorem-dynamic-geometry-and-conics/3E40A70B857EEEAAC5A6FDBAB4BF419B). Foi conferido o resumo público da publicação, sem alegação de leitura do artigo integral.

## Arquivos para continuidade

- `Biblioteca_Teorica_321.json`: 321 aulas completas, com fontes e conexões.
- `Base_Conhecimento_Tutor.json`: corpus estruturado, IDs e hashes dos trechos.
- `src/theory_*.json`: arquivos autorais por disciplina.
- `src/theory_core.js`, `src/theory_ui.js` e `src/theory.css`: busca, leitura e apresentação.
- `src/tutor_client.js` e `src/tutor_ui.js`: acesso e conversa na interface.
- `supabase/migrations/`: esquema, permissões, pesquisa e orçamento de chamadas.
- `supabase/functions/labs-tutor/`: função com validação e integração do modelo.
- `supabase/seed.sql`: carga reproduzível do corpus autoral.
- `src/THEORY_CONTRACT.md`: contrato editorial da teoria.
- `review/tutor_activation_status.json`: estado da implantação, da verificação remota e das pendências.
- `review/site_publication_status.json`: estado da publicação HTTPS e seu alcance de acesso.
- `review/theory_*_independent_review.md`: achados corrigidos e limites das revisões independentes.

HTML: `3102cc4604e93cdddcd858ef8478c6b537550f46f158f112c2153f2c379e3697`. Corpus: `0c3347bf40d12a4c2cff6769d74839692c9b4c9951789740c805490c48a8d0c7`.
