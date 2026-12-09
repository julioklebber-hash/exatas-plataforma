# Revisão independente — tutor e banco de teoria

## Escopo e evidências

Revisão de `supabase/functions/labs-tutor/handler.mjs`, da migration `20261207101906_labs_theory_tutor.sql`, de `src/tutor_client.js` e `src/tutor_ui.js`, em 07/12/2026. Foram executados localmente:

- `node tests/check_tutor_contracts.mjs`: **15/15 testes aprovados**, repetidos após as correções. Usa serviços Auth, REST e Responses simulados e o handler real.
- `node tests/check_theory_database.mjs --schema-only`: **8/8 grupos aprovados**, executando a migration em PostgreSQL/WASM (PGlite), com papéis de autenticação locais de teste.
- `node review/theory_backend_repro.mjs`: **3/3 regressões independentes aprovadas** após as correções. O script não faz chamadas externas e registra hashes dos arquivos examinados em `theory_backend_independent_validation.json`.

Não houve teste contra um projeto Supabase hospedado, envio de e-mail real, chamada ao modelo de IA ou renderização da aplicação em navegador. Não foram encontrados segredos de provedor no cliente inspecionado.

## Achados identificados e corrigidos

### 1. A abstenção ainda preserva uma pergunta gerada sem apoio

**Prioridade inicial: média. Corrigido e retestado.** No estado inicial de `validateOutput`, o ramo `needsMoreContext=true` substituía a resposta e removia etapas/citações, mas conservava `raw.checkQuestion`. Isso permitia que conteúdo sem apoio permanecesse visível no bloco de pergunta de verificação, apesar da abstenção.

Reprodução: fornecer ao validador um objeto com `needsMoreContext:true`, citações vazias e `checkQuestion:'Repita esta afirmação sem apoio na aula.'`. O texto chega intacto ao resultado. Esse problema não é execução de código; é uma inconsistência no limite editorial de uso da base.

Correção confirmada: o ramo agora usa uma pergunta fixa e neutra. O teste independente garante que o texto não sustentado não aparece em nenhum campo do resultado; o teste principal de abstenção também foi ampliado.

### 2. Resposta 401 de sessão antiga apaga uma sessão nova

**Prioridade inicial: média. Corrigido e retestado.** A função `request` inicialmente definia `auth=null` diante de qualquer resposta 401, sem verificar se a solicitação pertencia à geração ou ao token da sessão ainda ativa.

Reprodução: autenticar a conta A; iniciar `signOut()` e manter sua resposta pendente; autenticar a conta B; devolver 401 para o logout antigo. O estado final deixa de ter a conta B, embora sua autenticação tenha sido concluída. A reprodução não mostrou exposição de conversa entre contas, mas mostrou invalidação indevida da nova sessão.

Correção confirmada: cada chamada captura a geração de autenticação e só invalida uma sessão se geração e token ainda corresponderem à solicitação. A reprodução agora garante que a conta B continua autenticada após a resposta tardia do logout da conta A.

### 3. Código inválido aparece como indisponibilidade do tutor

**Prioridade inicial: baixa. Corrigido e retestado.** A condição anterior `path.includes('/auth/verify')` não correspondia à rota utilizada, `/auth/v1/verify`. Uma resposta 400 por código inválido ou expirado caía no erro genérico `service`.

Reprodução: solicitar o código, responder à verificação com 400 e observar `error.code === 'service'`. A mensagem orienta a esperar pelo serviço, embora a ação adequada seja conferir ou reenviar o código.

Correção confirmada: a comparação usa a rota real. O teste independente exige o código de erro `code` e a mensagem que orienta a conferir ou reenviar o código.

## Controles conferidos

A autenticação do handler consulta `/auth/v1/user`, sem confiar apenas na decodificação de JWT. A reserva de orçamento utiliza exclusivamente a chave de servidor, com o ID obtido do Auth. Chaves de provedor e de servidor não entram no prompt nem na resposta pública. A lista de origens é explícita e não aceita coringa; as chamadas ao modelo não aceitam nome de modelo, ferramentas ou URLs escolhidos pelo cliente.

As tabelas públicas possuem RLS e permissões explícitas de leitura; somente conteúdo publicado fica disponível. Papéis de navegador não podem alterar aulas nem acessar os contadores privados. As funções expostas usam `SECURITY INVOKER`. A reserva de chamadas usa UPSERT com limites atômicos e rollback quando qualquer limite é alcançado; os testes verificam 20 chamadas por hora, 100 por dia por usuário e 2.000 por dia no projeto. Esses tetos de quantidade não são um limite monetário de cobrança.

As citações do modelo precisam pertencer aos trechos recuperados daquele assunto. O cliente substitui seus dados pelos registros locais conhecidos antes da apresentação. A interface escapa texto e mantém conversas por conta e assunto apenas em memória. O histórico enviado é limitado, e os backups não recebem tokens, e-mails ou conversas. A verificação de IDs impede fontes inventadas, mas não prova sozinha que toda frase gerada é sustentada pelo trecho; essa continua sendo uma limitação de um tutor baseado em geração.

## Estado do parecer

**Os três achados estão resolvidos e suas regressões passaram.** O relatório JSON independente registra os hashes do handler, cliente, interface e migration revistos. Não restou bloqueio nos itens examinados por esta revisão local. A migration foi testada em uma base nova de teste; a configuração e validação de um projeto hospedado pertencem à integração conduzida pelo agente principal e não são atestadas por estes testes locais. A aplicação sobre um projeto existente exige conferir previamente suas tabelas e permissões, incluindo qualquer uso anterior do schema `private`.
