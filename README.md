# Exatas + Labs — Teoria, Questões e Tutor

Biblioteca teórica dos 321 assuntos · 07/12/2026

## Abrir a plataforma

A plataforma foi publicada em [https://exatas-labs-estudo.workspace-de-5911.chatgpt.site](https://exatas-labs-estudo.workspace-de-5911.chatgpt.site), inicialmente com acesso exclusivo do proprietário. Não foram enviados convites; esse acesso não significa disponibilização pública aos alunos. A origem está na lista explícita do backend; ALLOWED_ORIGINS é uma substituição opcional.

Baixe e abra `Exatas_Labs_Questoes_Integradas.html` em um navegador moderno. Não é necessário instalar um servidor para experimentar esta versão. O arquivo contém interface, imagens, modelos, explicações e 1047 questões. Um visualizador de documentos pode não executar JavaScript; use o arquivo no navegador para interagir.

A área **Questões** aparece na navegação, no painel e nos assuntos. Cada Lab apresenta seis áreas: **Teoria**, **Experimente**, **Sobre o modelo**, **Exemplo resolvido**, **Pratique** e **Tutor IA**. O botão Teoria do catálogo abre diretamente a aula. A leitura, os exemplos, as anotações e a busca de trechos funcionam sem conexão.

**A versão de homologação usa uma única conta autorizada da equipe, com link de acesso padrão do Supabase e sem SMTP próprio. O servidor está restrito à conta confirmada; falta validar o login e uma conversa reais no site privado.** A implantação e os requisitos restantes estão em `Guia_Ativacao_Tutor_Supabase.md`. A consulta local ao material permanece disponível e é identificada como sem IA.

O visual atual usa navegação horizontal, cartões arredondados e cores inspiradas na referência EnemWiki, sem blocos comerciais. O painel traz uma recomendação real do Roteiro. As correções dos menus e dos controles numéricos continuam incorporadas. Preferências de tema já salvas são respeitadas; novos acessos começam em tema claro.

Nesta revisão, **Roteiro de estudos** reúne sugestões adaptativas com motivos e acessos diretos às atividades. Novos alunos começam sem fases fixas, prova-alvo imposta ou assuntos marcados como estudados. A área **Simulados** informa que os simulados internos ainda não foram publicados; oferece acesso aos treinos em Questões e preserva registros antigos, sem cadastrar datas ou resultados externos.

## Dados do aluno

O progresso fica no armazenamento local do navegador, sob a mesma chave usada pelo HTML de entrada. Para transferir dados entre arquivos, navegadores ou dispositivos, exporte o backup JSON na versão anterior e importe-o na nova. O navegador pode associar arquivos locais a origens diferentes; não dependa apenas do nome do arquivo para transportar o progresso.

O backup inclui progresso do plano, Labs, marcações e anotações de leitura, questões, rascunhos, favoritos, lotes da equipe e treino em andamento. As respostas antigas dos Labs são reconhecidas sem duplicar os exercícios do assunto. A conversa do tutor e os tokens de acesso não entram no backup.

## Conteúdo

| Disciplina | Assuntos / Labs | Questões |
| --- | ---: | ---: |
| Matemática | 121 | 383 |
| Física | 85 | 299 |
| Química | 53 | 179 |
| Biologia | 62 | 186 |
| Total | 321 | 1047 |

São 381 questões anteriores, 642 novas questões de alternativas e 24 novas questões numéricas. Os 291 Labs restantes recebem a estrutura aprofundada; as 30 bancadas iniciais conservam suas interações próprias.

## Arquivos principais

- `Exatas_Labs_Questoes_Integradas.html`: aplicação completa.
- `Banco_Questoes_Exatas.json`: conteúdo canônico do banco incorporado.
- `Catalogo_Ampliacoes_Labs.json`: explicações, investigações, exemplos e referências por assunto.
- `Modelo_Questoes_Equipe.json`: exemplos válidos para importar questões complementares.
- `GUIA_EDITORIAL.md`: formato dos dados, regras de progresso e procedimento de ampliação.
- `Matriz_321_Assuntos.csv`: distribuição de revisão por assunto e fontes.
- `Analise_dos_Livros_e_Cobertura.md`: análise individual dos onze materiais, com limites e páginas consultadas.
- `Biblioteca_Teorica_321.json`: 321 aulas autorais, com fontes, relações e exemplos.
- `Base_Conhecimento_Tutor.json`: trechos usados na consulta e no tutor.
- `Teoria_e_Tutor_IA_Entrega.md`: conteúdo, verificação e estado real de ativação.
- `Guia_Ativacao_Tutor_Supabase.md`: implantação e configuração do tutor.
- `Integracao_Gemini_Labs.md`: fluxo Google Gemini, evidências de ativação e limites.
- `Integracao_Agente_Labs.md`: alternativa anterior de Workspace Agent, com fluxo assíncrono e evidências históricas.
- `Instrucoes_Agente_Tutor.md`: configuração opcional para a alternativa Workspace Agent.
- `Matriz_Teoria_321.csv`: revisão editorial das aulas por assunto.
- `supabase/`: função, esquema SQL, carga e modelo de e-mail.
- `Relatorio_de_Entrega.md`: escopo implementado, validação e limites.
- `Revisao_Roteiro_Simulados_Design.md`: regras e evidências específicas da revisão de experiência.
- `Revisao_Visual_Referencia.md`: direção visual aplicada, preservação e testes da nova navegação.
- `src/`: fonte original preservada, módulos, dados e construção.
- `tests/` e `review/`: testes reproduzíveis e evidências.

## Construir e validar

Requisitos usados na verificação: Python 3.12 e Node.js 24. A construção do HTML e os testes da interface não dependem de bibliotecas de terceiros. O teste de SQL usa PGlite 0.6.2; a CLI Supabase foi fixada em 3.5.0. O pacote inclui lockfile. O HTML do aluno não precisa instalar essas dependências.

```bash
npm ci
python3 validar.py --database
node tests/check_reference_design.js
node review/revision_independent_checks.js
python3 tests/check_theory_preservation.py
python3 src/build_documents.py
python3 src/package_release.py
```

A sequência gera o HTML e verifica o estado, os fluxos da aplicação, a migração e os Labs; depois confere a nova navegação e os fluxos independentes. Os dois últimos comandos atualizam os documentos teóricos e gerais e criam o pacote com manifestos de integridade. Antes de gerar os documentos, confira os registros de ativação e publicação para retratar o estado hospedado real. A opção `--draft` em `validar.py` é apenas para lotes de conteúdo incompletos durante a edição.

As conferências editoriais adicionais ficam em `review/validate_math_content.py`, `review/validate_content_physics.py` e `review/validate_content_chem_bio.py`. A primeira usa SymPy; as outras usam a biblioteca padrão do Python. Os registros de leitura e os relatórios dessas conferências acompanham o pacote.

O arquivo `review/legacy_question_contexts.json` é um insumo da construção: preserva os dados de cenário acrescentados a 54 enunciados antigos. O manifesto de integridade do pacote registra tamanho e SHA-256 de cada arquivo distribuído.

O HTML de entrada foi preservado em `src/platform_observatorio_original.html`. Edite os módulos e os dados da nova camada e reconstrua a aplicação; evite manter alterações manuais apenas no HTML gerado.

## Revisão da equipe

O pacote inclui testes de lógica e eventos em Node.js com DOM determinístico. A homologação visual em navegador e a revisão pedagógica final devem ser feitas no ambiente da equipe. O projeto Supabase já existe. A integração preparada usa Google Gemini. O padrão de `deployment_config.mjs` é `workspace_agent`. O caminho Gemini exige cadastrar juntos `GEMINI_API_KEY` e `LABS_TUTOR_PROVIDER=gemini` nos segredos do servidor. O provedor registrado no servidor hospedado é `gemini`. Uma única conta autorizada da equipe, com login por link e restrição aplicada no servidor. Acesso aos alunos desabilitado no registro de ativação; não integra esta entrega. Ainda faltam confirmar: o recebimento e uso do link de acesso no Auth hospedado; a validação da sessão no Auth hospedado; o fluxo completo da conta autorizada da equipe. Estado do cliente: `enabled: true` para o acesso restrito da equipe; isso, isoladamente, não comprova a conversa hospedada. Consulte `Integracao_Gemini_Labs.md` para distinguir validação da chave, geração, publicação e homologação da conta autorizada. O registro de ativação descreve o estado observado. As hipóteses dos modelos e as lacunas de fontes estão documentadas. A leitura dirigida do novo Poliedro Biologia — Livro 2 apoia 12 assuntos diretamente e 37 parcialmente; 13 ficam fora de seu recorte, sem impedir as 62 aulas autorais existentes.
