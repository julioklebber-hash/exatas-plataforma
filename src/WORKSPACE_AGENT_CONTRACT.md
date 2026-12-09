# Integração do agente de workspace — contrato de implementação

## Evidência externa confirmada em 07/12/2026

- Canal indicado pelo usuário: `agtch_6b173537ba108191a079e62bcff547af`.
- POST `https://api.chatgpt.com/v1/workspace_agents/{id}/trigger` aceita `input` string e `conversation_key` opcional.
- Autenticação: Workspace Agent access token, em `Authorization: Bearer ...`. Não usar uma chave da OpenAI Platform.
- Enviar `Idempotency-Key` por evento e `OpenAI-Beta: workspace_agent_runs=v1`.
- HTTP 202 é aceite, com `agent_trigger_run_id` para acompanhamento e `conversation_url`, que pode ser nulo.
- GET `/v1/workspace_agents/{id}/runs/{run_id}` consulta queued/in_progress/suspended/completed/failed. Não recupera texto final.
- Fontes: https://developers.openai.com/workspace-agents/trigger-runs e https://learn.chatgpt.com/workspace-agents/authentication .

## Decisão da plataforma

Preservar o Supabase como intermediário autenticado. Implementar fluxo assíncrono e uma ferramenta MCP própria `deliver_tutor_answer` para o agente entregar a explicação ao pedido correto. Essa ferramenta é parte desta implementação, não um webhook nativo presumido da API. Exige conexão/configuração no agente. Não encaminhar o aluno para a conversa privada do workspace.

O HTML mantém `enabled:false` até a equipe cadastrar `WORKSPACE_AGENT_ACCESS_TOKEN`, configurar o acesso por e-mail e conectar a ferramenta de entrega ao agente. Não chamar o agente sem credencial nem declarar uma resposta real a partir de mocks.

## Contrato público de labs-tutor

A função mantém `verify_jwt:true`, valida o JWT no Auth e a origem HTTPS. O provedor é escolhido pelo servidor. Modo existente Responses API permanece disponível como alternativa explícita; a implantação seleciona `workspace_agent`.

- Criar: POST `{action:"ask",requestId:<UUID>,topicId,question,mode,history,corpusHash}`.
- Consultar: POST `{action:"status",requestId:<UUID>,topicId,corpusHash}`.
- Retomar um disparo incerto: POST `{action:"retry",requestId:<UUID>,topicId,corpusHash}`. Mesmo evento, corpo congelado e Idempotency-Key; não consumir outra cota.
- Recuperar o pedido mais recente da mesma conta/assunto: POST `{action:"latest",topicId,corpusHash}`.
- Resposta pendente: HTTP 202 `{kind:"agent_run",requestId,topicId,corpusHash,state,canRetry,expiresAt,pollAfterMs}`.
- Sem pedido recente: HTTP 200 `{kind:"agent_run",requestId:null,topicId,corpusHash,state:"none"}`.
- Resposta entregue: HTTP 200 `{kind:"agent_run",requestId,topicId,corpusHash,state:"completed",result:{answer,steps,checkQuestion,citations,needsMoreContext}}`.
- Estado terminal sem resposta: HTTP 200, mesmo envelope e `state:"failed"|"expired"`, `errorCode` enumerado.
- Nunca devolver token, prompt completo, ID externo de execução ou conversation_url ao navegador.
- Erros 401/403/404/409/429/503 usam códigos estáveis; CORPUS_MISMATCH continua distinguível de falhas do agente.
- Estados internos: created, dispatching, dispatch_unknown, queued, in_progress, suspended, awaiting_delivery, completed, failed, expired. `completed` externo vira `awaiting_delivery` até existir resposta validada.

## Persistência e funções de banco

Nova tabela `private.lab_agent_requests`; RLS forçado, sem grants/policies para anon/authenticated. Somente funções de servidor com papel service_role acessam os pedidos. Dono de cada pedido é o UUID confirmado pelo Auth.

O banco guarda pedido/histórico limitado, snapshot dos trechos enviados, fingerprint da solicitação, hash do token de entrega, IDs e estados externos, resultado validado e prazos. Expiração de execução: 30 minutos. Limpeza de registros com mais de 24 horas nas operações da aplicação; não afirmar purga por relógio sem agendador. Não armazenar credencial do agente ou do Supabase.

RPCs em public, todas SECURITY INVOKER e EXECUTE somente para service_role:

1. `lab_agent_begin_request(p_user_id uuid,p_request_id uuid,p_topic_id text,p_corpus_hash text,p_input_hash text,p_input jsonb,p_chunks jsonb,p_delivery_token_hash text,p_trigger_id text) returns jsonb`. Serializa UUID, rejeita colisão entre donos ou payloads; reserva cota via lab_reserve_tutor_request apenas na criação. Retorna `{created,request}`.
2. `lab_agent_get_request(p_user_id uuid,p_request_id uuid) returns jsonb`. Somente dono; aplica expiração/limpeza.
3. `lab_agent_latest_request(p_user_id uuid,p_topic_id text,p_corpus_hash text) returns jsonb`. Retorna pedido mais recente do dono ou null.
4. `lab_agent_claim_dispatch(p_user_id uuid,p_request_id uuid) returns jsonb`. Lease de 30 s para evitar POSTs concorrentes; retorno `{claimed,request}`. Apenas created/dispatch_unknown ou lease vencida em dispatching são elegíveis.
5. `lab_agent_update_request(p_user_id uuid,p_request_id uuid,p_state text,p_provider_run_id text default null,p_error_code text default null) returns jsonb`. Guarda estados confirmados, sem sobrescrever completed/failed/expired; estado concluído no provedor mapeado a awaiting_delivery.
6. `lab_agent_get_delivery(p_request_id uuid,p_delivery_token_hash text) returns jsonb`. Retorna somente o pedido autorizado para validação da entrega; hash inválido, expirado ou pedido inexistente produz erro genérico.
7. `lab_agent_complete_request(p_request_id uuid,p_delivery_token_hash text,p_result jsonb,p_result_hash text) returns jsonb`. Escrita atômica; mesma resposta pode ser reconhecida em repetição, resposta diferente nunca substitui uma concluída. Reconfere hash, prazo e estado dentro da transação.

Forma interna do pedido: snake_case correspondendo aos nomes das colunas: request_id,user_id,topic_id,corpus_hash,input_hash,input,chunks,delivery_token_hash,trigger_id,state,provider_run_id,error_code,result,result_hash,created_at,expires_at,purge_after,dispatch_lease_until. `input` é a requisição normalizada do aluno, sem credenciais. Todos os RPCs devolvem o mesmo formato interno.

## Token de entrega e resposta do agente

Token por pedido: HMAC-SHA256 derivado no servidor com a chave secreta Supabase, mensagem `labs-agent-delivery:v1:<request_id>:<user_id>:<topic_id>:<corpus_hash>`, codificação hexadecimal de 64 caracteres. Apenas SHA-256 desse token fica no banco. O token derivado é enviado ao agente junto ao ID do pedido e URL da ferramenta; não dá acesso à leitura do banco, apenas à entrega daquela resposta. Se a chave que deriva o token mudar durante um disparo incerto, não reconstruir outro payload sob a mesma chave de idempotência.

MCP: endpoint `https://ttgldhjpivfpbqwyugkp.supabase.co/functions/v1/labs-agent-output`, transporte Streamable HTTP stateless, ferramenta única `deliver_tutor_answer`. Argumentos `{requestId,deliveryToken,answer,steps,checkQuestion,citationIds,needsMoreContext}`. Validação didática compartilhada com o tutor original, contra o snapshot de chunks do pedido. Rejeitar conteúdo que reproduza o deliveryToken. Acesso público de descoberta não concede permissão de escrita: cada chamada exige o token específico e válido. verify_jwt=false apenas nesta função de entrega; nunca na função do aluno.

Ferramenta deve responder com recibo mínimo `{saved:true,requestId,alreadySaved}`; nunca devolver pergunta, trechos, resultado de outro pedido, tokens ou detalhes internos. Não alegar que a conexão MCP já existe no agente.

## Interface

Manter as seis abas, corpus, perguntas, notas e progresso. Estados de espera claros. Parar de acompanhar cancela polling local, sem prometer cancelamento remoto. Recuperar pedido recente após login/reabertura; retomar sem outro POST trigger quando já aceito. Resposta concluída segue validação de IDs de fontes e escape de HTML. Sessão, dados temporários e polling separados por usuário; nenhum token ou job entra no backup. Não converter HTTP 202 em explicação nem exibir completed do provedor como resposta recebida.

## Arquivos de responsabilidade

- Backend/SQL: `supabase/functions/labs-tutor/workspace_agent.mjs`, handler/index/config do tutor, `supabase/functions/_shared/tutor_contract.mjs`, nova migração, testes de agente e banco.
- Entrega MCP: `supabase/functions/labs-agent-output/index.ts`, `handler.mjs` e testes do protocolo/entrega. Importar o contrato didático de `../_shared/tutor_contract.mjs`.
- Frontend: `src/tutor_client.js`, `src/tutor_ui.js`, `src/theory.css` e testes novos. Public config pode ganhar `provider:"workspace_agent"`; demais segredos somente servidor.

## Revisão de arquitetura

O fluxo foi definido com as orientações de contrato e isolamento do Codelit; a execução e as evidências vêm deste projeto e dos serviços observados. [Modelos de arquitetura no Codelit](https://codelit.io/templates).
