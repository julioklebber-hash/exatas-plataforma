# Revisão independente — interface de teoria e tutor

## Escopo

Inspeção de `theory_ui.js`, `theory_core.js`, `tutor_ui.js`, `tutor_client.js`, `theory.css` e dos pontos de integração em `build.py`, em 07/12/2026. A revisão se concentrou em preservação de progresso, notas, isolamento das conversas, referências e navegação acessível. Não foram usados navegador, servidor local ou serviços externos. Os três achados anteriores de backend/autenticação pertencem a um relatório separado e não são repetidos aqui.

## Achados de ciclo de vida e privacidade

### Retorno pelo cache de navegação

**Prioridade inicial: média.** O manipulador original de `pagehide` descartava a sessão interna e o histórico em memória, mas mantinha o conteúdo da conversa no DOM e não remontava o tutor em `pageshow`. Ao retornar pelo cache de navegação, a conversa anterior continuava visível e selecionar outro modo produzia erro ao acessar `session.mode` sobre sessão nula. O formulário também deixava de enviar.

A reprodução usa os eventos `pagehide` e `pageshow` com `persisted:true` no DOM determinístico. A correção agora limpa efetivamente os campos e o conteúdo apresentado, aborta solicitações em andamento e remonta o tutor no retorno somente quando o elemento guardado ainda pertence ao documento atual. Isso preserva o acesso às aulas sem recuperar uma conversa descartada.

**Reteste: aprovado.** O HTML reconstruído elimina a conversa e o rascunho anteriores, permite selecionar outro modo sem erro e mantém o envio disponível para a sessão autenticada existente.

### Rascunho de dúvida após sair da conta

**Prioridade inicial: média.** Sair da conta removia a conversa, mas deixava no campo de pergunta um rascunho ainda não enviado. Em um dispositivo compartilhado, esse texto poderia ficar visível à pessoa seguinte ou ser enviado por ela. A reprodução digita uma dúvida distinta, efetua logout e verifica o valor do campo. A correção remove imediatamente pergunta, material, e-mail e código ao sair; a inspeção confirma também a limpeza desses campos quando a identidade autenticada muda.

**Reteste: aprovado.** Após o logout, o rascunho e a conversa ficam vazios e a sessão informa que o usuário saiu. O teste exercita o logout diretamente; a cobertura adicional de expiração e troca de identidade foi inspecionada no código, sem alegação de teste remoto desses fluxos.

## Preservação e apresentação conferidas

As marcas de leitura são registradas apenas por ação explícita. A gravação de notas e seções lidas usa o registro do Lab e não atribui horas, acertos ou domínio acadêmico. Os pontos de integração descarregam notas antes de navegação, exportação e substituição do estado por backup. A normalização limita o tamanho das notas, filtra seções desconhecidas e conserva os IDs canônicos. Esses comportamentos também aparecem nos testes funcionais existentes da entrega, sem necessidade de repetir uma varredura de todos os 321 assuntos nesta revisão.

Texto de notas, conteúdo autoral, respostas do tutor e rótulos de fontes são escapados antes de entrarem em HTML. As fontes exibem título, páginas, nível de cobertura e ressalvas; a interface não apresenta uma referência parcial como leitura integral do livro. Citações do tutor apontam para seções locais verificadas. Conversas e credenciais permanecem fora do backup da plataforma.

Os controles possuem texto ou rótulos associados; as marcas de leitura e modos do tutor comunicam estado com `aria-pressed`. O índice direciona foco para seções identificadas, existe indicação de foco por teclado e a navegação entre abas usa o conjunto completo de seis etapas. O CSS reaproveita as cores dos temas e possui regras para telas estreitas e movimento reduzido. Essa inspeção não equivale a verificar layout renderizado, contraste em todos os estados ou uma árvore de acessibilidade de navegador.

## Evidência final

`theory_frontend_repro.js` executa somente as regressões específicas identificadas nesta revisão. As duas regressões passaram em 07/12/2026, com saída de processo zero. O resultado final e os hashes do HTML e dos módulos examinados ficam em `theory_frontend_independent_validation.json`. Não restaram achados concretos abertos dentro do escopo examinado. Não foram alterados módulos de implementação pelo revisor.

| Artefato | SHA-256 verificado |
| --- | --- |
| `Exatas_Labs_Questoes_Integradas.html` | `635f12eb623d80ce19681e18511bdbd9d93227e5499a9d49d90050d7c1d1765f` |
| `src/tutor_ui.js` | `a99c185a614bec0af253c96b3d6b81ace9183862f3f9274823977774df1880c8` |

A validação cobre o comportamento dos módulos no DOM determinístico e a inspeção das regras de integração. Não substitui uma futura conferência visual em navegador ou uma validação real do serviço de IA quando suas credenciais e origem HTTPS estiverem configuradas.
