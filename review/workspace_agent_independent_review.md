# Revisão independente — entrega MCP e RPCs do agente

Data: 07/12/2026. Escopo: leitura da migração, fronteira do handler de entrega e duas reproduções locais dirigidas. **Os dois achados foram corrigidos e têm regressões aprovadas.** Esta revisão não envolve publicação, trigger real ou conexão MCP ao ChatGPT.

## 1. Pedido completo ultrapassava o limite de leitura do RPC

O SQL permite até 262.144 bytes em cada uma das colunas `chunks` e `result`, além de 18.000 em `input`. O handler aplicava 262.144 bytes à resposta inteira do RPC, que contém esses campos e metadados.

Reprodução inicial com handler e SQL reais em PGlite: lookup de 251.618 bytes; após a gravação, pedido de 277.640 bytes. O banco ficou em `completed`, mas o MCP devolveu `DELIVERY_UNAVAILABLE` na primeira chamada e na repetição.

**Correção:** somente `MAX_RPC_BYTES` foi aumentado para 1.048.576 bytes. A chamada MCP continua limitada a 65.536 bytes, o resultado pedagógico a 32.768 bytes e o recibo HTTP a 16.384 bytes.

**Regressão:** `Real SQL delivery remains readable and idempotent when the stored row grows beyond 256 KiB`, em `tests/workspace_agent_output.test.mjs`, executa as migrações e os RPCs reais. Na execução registrada, o pedido cresceu de 251.628 para 277.754 bytes e retornou `alreadySaved:false` seguido de `alreadySaved:true`, preservando o resultado. Evidência: `review/workspace_agent_output_validation.json`, **25/25 testes aprovados**, incluindo limites e hashes dos arquivos.

## 2. Relógio da transação permitia finalizar após a expiração

`now()` conserva o instante inicial da transação. A reprodução iniciou a transação antes do prazo e atrasou a finalização: o banco aceitou `completed` quando `clock_timestamp()>expires_at` já era verdadeiro.

**Correção coordenada pelo responsável pelo backend:** a migração `20261207224500_labs_workspace_agent.sql` usa o relógio corrente para expiração e reconfere o prazo depois do bloqueio de linha na finalização. Claim e atualização também reconferem o prazo.

**Regressão:** `A transaction opened before the deadline cannot deliver after wall-clock expiry`, em `tests/check_workspace_agent_database.mjs`, abre a transação antes do prazo de 300 ms, aguarda 350 ms, comprova a divergência entre os relógios e exige `DELIVERY_NOT_AUTHORIZED`. Evidência: `review/workspace_agent_database_validation.json`, **14/14 verificações aprovadas**. Código, resultado e hashes foram conferidos nesta revisão.

## Fronteiras verificadas e alcance da evidência

As assinaturas RPC e o retorno `already_saved` correspondem ao handler. A tabela tem RLS forçado; papéis de navegador não recebem acesso à tabela nem execução dos sete RPCs. As funções são `SECURITY INVOKER` e o serviço usa o hash do token. A finalização preserva o primeiro resultado, compara hash e JSONB e não deixa uma atualização tardia do provedor sobrescrever uma resposta concluída.

PGlite executa numa conexão local. As regressões demonstram os limites e o comportamento do relógio; **não comprovam concorrência real entre conexões PostgreSQL**. A revisão de bloqueios é estática, complementada por chamadas sobrepostas em fixtures. Autenticação/conexão MCP real e resposta do agente externo continuam pendentes de homologação.
