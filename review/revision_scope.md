# Revisão de experiência — Labs, Roteiro e Simulados

Pedido: retirar a faixa branca remanescente dos Labs, substituir o roteiro predefinido por sugestões da plataforma, retirar marcação de datas de simulados externos e revisar coerência do produto. Base: HTML integrado entregue, SHA-256 `d4e451fc442d4e7bcdc63483d213ec22b8f8e03448d58bda9abbab7086a1545b`.

## Escopo e critérios de aceitação

| Requisito | Implementação | Critério observável |
| --- | --- | --- |
| Retirar superfícies brancas decorativas dos Labs | `experience_polish.css` | Faixas do catálogo e das etapas transparentes; controles, foco, eixos e diagramas preservados. Alvo visual exato depende de captura do usuário. |
| Roteiro baseado no aluno | `study_route_core.js`, `study_experience.js` | Recomendações com razões; visualização não muda status, horas ou créditos; sem fases/durações fixas; estado inicial sem objetivo imposto. |
| Simulados dentro da plataforma | `study_experience.js` | Estado vazio honesto; sem formulário ou seletor de datas, sem cadastro de prova externa; CTA funcional para Questões; histórico legado preservado. |
| Coerência do painel | `study_experience.js` e integração | Distribuição de tempo descritiva, sem regra universal 70%/30%; atividade de questões reconhecida sem inventar horas. |
| Progresso e conteúdo preservados | construção e testes | Catálogo de 321 assuntos, banco de 1.047 questões, importação e backup compatíveis. |

## Decisões

- Esta etapa não publica simulados fictícios nem atribui uma data de lançamento. Os treinos existentes ficam acessíveis como prática, com feedback durante a resolução.
- Preferências novas do roteiro só são salvas por ação explícita nos filtros. Sugestões não significam inscrição, escolha automática ou diagnóstico de domínio.
- Registros de usuários anteriores são preservados. A neutralização de objetivo e status padrão vale para novas instalações e restauração ao estado inicial.
- Nenhum serviço externo será usado para publicar a plataforma ou contornar o bloqueio da prévia local.

## Método e limites

Rastreabilidade organizada a partir do modelo público de handoff do Codelit. O pacote HTML não possui configuração de runtime SDLC; não será apresentado como uma execução gerenciada desse runtime. Há divisão de trabalho, revisão independente e testes locais com evidências reais.

O fluxo de auditoria visual do Product Design requer capturas atuais de navegador. Esse acesso foi bloqueado neste ambiente; a presente revisão se limita ao código, aos estados e aos eventos testáveis. Canva não possui um projeto de design vinculado a este HTML; o conector não é usado para reescrever o aplicativo nem para criar uma peça gráfica não solicitada.
