# Integração do agente ao Exatas + Labs

> Caminho anterior preservado. A integração preparada nesta entrega é Gemini; o plano de ativação está em `Guia_Ativacao_Tutor_Supabase.md` e `Integracao_Gemini_Labs.md`. O provedor registrado no servidor hospedado é `gemini`. As instruções de token e MCP abaixo se aplicam ao caminho Workspace Agent, não à ativação Gemini.

Revisão de 07/12/2026. Canal fornecido pela equipe: `agtch_6b173537ba108191a079e62bcff547af`.

## Resultado e estado real

Este documento descreve o caminho opcional `workspace_agent` e suas evidências anteriores. Ele não registra a ativação do Gemini. Consulte `review/tutor_activation_status.json` para o estado atual.

Publicação: [https://exatas-labs-estudo.workspace-de-5911.chatgpt.site](https://exatas-labs-estudo.workspace-de-5911.chatgpt.site), acesso exclusivo do proprietário.

O suporte a Gemini foi preparado para ativação explícita por configuração do servidor. O provedor registrado no servidor hospedado é `gemini`. O caminho assíncrono descrito neste documento permanece preservado. O estado do cliente e da homologação Gemini está em `Integracao_Gemini_Labs.md`. As 321 aulas, 321 Labs, 1.047 questões, anotações e consulta local continuam disponíveis. O conteúdo científico, os IDs do currículo e o corpus não foram alterados nesta integração.

## Por que há duas funções

A [API oficial de Workspace Agents](https://developers.openai.com/workspace-agents/trigger-runs) aceita o disparo e permite consultar estados de execução em beta. Ela não oferece o texto final da resposta. O retorno HTTP 202 confirma que o evento foi aceito, não que uma explicação já está disponível.

O código utiliza `labs-tutor` para autenticar o aluno, recuperar os trechos do assunto, criar um pedido e disparar o agente. A função `labs-agent-output` expõe uma ferramenta MCP própria para o agente devolver a explicação. Esse caminho de entrega é parte deste projeto; não é um callback nativo da API. A ferramenta precisa ser conectada ao agente e usada por ele.

| Componente | Contrato |
| --- | --- |
| Canal do agente | `https://api.chatgpt.com/v1/workspace_agents/agtch_6b173537ba108191a079e62bcff547af/trigger` |
| Token de acesso | Segredo de servidor `WORKSPACE_AGENT_ACCESS_TOKEN`, com escopo Workspace Agents. |
| Aluno → servidor | `labs-tutor`, JWT do aluno obrigatório e origem HTTPS autorizada. |
| Agente → plataforma | `https://ttgldhjpivfpbqwyugkp.supabase.co/functions/v1/labs-agent-output`, ferramenta `deliver_tutor_answer`. |
| Autorização da entrega | Token temporário de uso restrito ao pedido; apenas seu hash fica no banco. |
| Banco privado | `private.lab_agent_requests`, sem acesso dos papéis de navegador. |

## Experiência do aluno

O aluno permanece na aba Tutor IA. Escolhe conceito, pista ou passo a passo e envia a dúvida. O painel mostra o andamento e apresenta a explicação, etapas, pergunta de compreensão e fontes internas quando a entrega validada chega. A referência abre a seção da aula, sem mandar o aluno para a conversa privada do workspace.

A interface permite parar de acompanhar e consultar novamente o pedido. Isso interrompe apenas a espera local; não cancela a execução do agente. Depois de entrar novamente ou reabrir o assunto, o painel pode recuperar o pedido mais recente da mesma conta. Uma falha incerta de envio pode ser retomada explicitamente com o mesmo identificador e o mesmo conteúdo, sem criar outro evento nem reservar nova cota.

O estado `completed` informado pelo provedor é tratado como espera pela entrega até existir uma resposta validada no banco. `suspended` informa espera por ação externa, sem afirmar que o aluno precisa fornecer uma credencial. Falhas de autenticação do agente não encerram a sessão Supabase do aluno. Conteúdo sem fontes válidas não é exibido como explicação aprovada.

## Isolamento e persistência

Cada pedido pertence ao UUID confirmado no Auth. As operações de consulta, retomada e histórico recente verificam essa identidade. O banco rejeita colisões de UUID entre contas ou conteúdos diferentes. Reserva de cota, aquisição temporária do disparo e gravação da resposta são protegidas por transações. A resposta entregue uma vez não pode ser substituída por outra; uma repetição idêntica recebe confirmação de que já foi salva.

O navegador não recebe o token do Workspace Agent, a chave secreta do Supabase, o token de entrega, o ID externo da execução ou a URL da conversa privada. Sessões, pedidos e conversas ficam fora do backup de estudo. A UI limpa dados da conta anterior e interrompe o acompanhamento ao sair.

A tabela de pedidos armazena temporariamente pergunta, histórico limitado, snapshot dos trechos e resultado. A janela de entrega é de 30 minutos. Pedidos com mais de 24 horas são removidos nas operações da aplicação; não há purga automática por relógio nesta versão. Os contadores de uso não contêm texto de perguntas. As execuções também existem no workspace do agente; a retenção desse provedor precisa ser administrada pela equipe e não foi verificada aqui.

## Verificações desta versão

| Camada | Resultado registrado |
| --- | --- |
| Backend assíncrono | passed; 23 verificações locais. |
| Entrega MCP | passed; 25 verificações locais. |
| Interface assíncrona | passed; 20 verificações em DOM determinístico. |
| SQL de pedidos | passed; 14 verificações em PostgreSQL/WASM. |
| Supabase hospedado | Verificação remota registrada como aprovada. |
| Execução real do agente | Não realizada; token e conexão da ferramenta ainda não foram configurados. |
| Auth e SMTP reais | Não homologados. |
| Aparência em navegador | Não homologada nesta etapa. |

Os testes locais usam serviços simulados para reproduzir estados, timeout, idempotência, troca de conta, referências inválidas e falhas. Eles não confirmam a disponibilidade do agente, suas permissões, a qualidade das respostas nem a conexão real do cliente MCP. O servidor implementa as revisões MCP 2025 declaradas em seu relatório; compatibilidade com a revisão 2026 não é presumida.

## Continuidade da equipe

A ativação Gemini está em `Guia_Ativacao_Tutor_Supabase.md` e `Integracao_Gemini_Labs.md`. Para operar pelo caminho Workspace Agent, revise seu contrato, suas credenciais, a conexão MCP e `Instrucoes_Agente_Tutor.md`, mantendo a configuração do servidor e do cliente coerente. Nenhuma chave privada deve ser enviada no chat ou colocada no HTML.

Os módulos estão em `supabase/functions/labs-tutor/`, `supabase/functions/labs-agent-output/` e `supabase/functions/_shared/`. O contrato completo está em `src/WORKSPACE_AGENT_CONTRACT.md`. O cliente está em `src/tutor_client.js` e `src/tutor_ui.js`. O pacote inclui testes, migração, fontes e evidências com hashes.

HTML: `3102cc4604e93cdddcd858ef8478c6b537550f46f158f112c2153f2c379e3697`. Corpus preservado: `0c3347bf40d12a4c2cff6769d74839692c9b4c9951789740c805490c48a8d0c7`.

## Referências técnicas

- [OpenAI: disparo, idempotência e consulta de estado](https://developers.openai.com/workspace-agents/trigger-runs).
- [OpenAI: Workspace Agent access tokens](https://learn.chatgpt.com/workspace-agents/authentication).
- [OpenAI: conectar servidor MCP personalizado](https://developers.openai.com/api/docs/guides/custom-mcp-server).
- [Supabase: segredos de Edge Functions](https://supabase.com/docs/guides/functions/secrets).
- [Supabase: controle de acesso por linha](https://supabase.com/docs/guides/database/postgres/row-level-security).

Os detalhes de tempo de retenção, cotas, política de entrega, tokens por pedido e estados internos são decisões desta implementação, não garantias do serviço de agentes.
