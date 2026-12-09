# Integração Google Gemini — Exatas + Labs

A integração preparada nesta entrega é **Google Gemini** (`gemini`). Modelo configurado: `gemini-3.5-flash-lite`, sujeito à configuração de servidor `GEMINI_MODEL`.

O padrão de `deployment_config.mjs` é `workspace_agent`. O caminho Gemini exige cadastrar juntos `GEMINI_API_KEY` e `LABS_TUTOR_PROVIDER=gemini` nos segredos do servidor. O provedor registrado no servidor hospedado é `gemini`.

## Estado real

A versão de homologação usa uma única conta autorizada da equipe, com link de acesso padrão do Supabase e sem SMTP próprio. O servidor está restrito à conta confirmada; falta validar o login e uma conversa reais no site privado.

A função labs-tutor está ACTIVE, versão 8, com JWT obrigatório, verificação real no Supabase Auth e restrição à conta confirmada da equipe antes de consultas, cotas ou IA. Os seis arquivos publicados foram relidos e conferidos. LABS_ACCESS_MODE=single_account e LABS_TEAM_EMAIL foram salvos no painel; a credencial Gemini e a seleção do provedor permanecem configuradas. A interface usa magic link e enabled:true para a homologação exclusiva do proprietário. Não foi adicionado SMTP. Ainda não houve teste real de login ou conversa com essa conta; o acesso de alunos permanece desabilitado.

| Etapa | Evidência registrada |
| --- | --- |
| Chave Google | A chave foi aceita pela API oficial na consulta de modelos (GET /v1beta/models, HTTP 200). Essa consulta não gera uma resposta e não testa o tutor. |
| Geração Gemini | O teste direto do adaptador final recebeu HTTP 200 do Gemini 3.5 Flash-Lite em 8955 ms, com 4 referências válidas da aula t_1, explicação, etapas e pergunta de verificação. Os segredos agora estão cadastrados no Supabase, mas esse teste direto não comprova a execução hospedada com aluno autenticado. |
| Segredo no Supabase | Cadastro de GEMINI_API_KEY no servidor confirmado no relatório. |
| Seleção no Supabase | Cadastro de LABS_TUTOR_PROVIDER=gemini no servidor confirmado no relatório. |
| Provedor hospedado | O provedor registrado no servidor hospedado é `gemini`. |
| Escopo de acesso | Uma única conta autorizada da equipe, com login por link e restrição aplicada no servidor. |
| Restrição da conta | Identidade única configurada no servidor, conforme o registro de ativação. |
| Função hospedada | Publicação do código com suporte ao Gemini registrada na função labs-tutor, versão 8. A seleção efetiva do provedor é uma etapa separada. |
| URLs do Auth | Site URL registrada: `https://exatas-labs-estudo.workspace-de-5911.chatgpt.site`. Retornos autorizados registrados: `https://exatas-labs-estudo.workspace-de-5911.chatgpt.site`. Inspeção registrada em `2026-12-08T02:52:02.076833+00:00`. |
| SMTP hospedado | SMTP próprio desabilitado na inspeção do painel; o projeto ainda depende do envio padrão do Supabase. O modo de uma conta da equipe usa o link padrão e não exige configurar SMTP próprio. A configuração de SMTP foi adiada por decisão registrada do responsável. |
| Modelos de autenticação | O modelo observado envia um link de acesso, compatível com o modo magic_link desta interface. Não é necessário converter os modelos para código numérico; a entrega e o login reais são verificados separadamente. A edição dos modelos está indisponível no painel; este fluxo usa o modelo padrão sem alterá-lo. |
| Auth por e-mail | Recebimento do link e conclusão do login da conta autorizada ainda não homologados. |
| Fluxo completo autenticado | Fluxo completo da conta autorizada da equipe até a resposta no site ainda não homologado. |
| Cliente distribuído | `enabled: true` para o acesso restrito da equipe; isso, isoladamente, não comprova a conversa hospedada. |

O arquivo `review/tutor_activation_status.json` é a fonte do estado acima. Um HTTP 200 ao listar modelos, um teste direto de geração e uma resposta recebida pela conta autenticada são evidências diferentes. Nenhuma delas é inferida da outra.

Acesso aos alunos desabilitado no registro de ativação; não integra esta entrega.

Publicação: [https://exatas-labs-estudo.workspace-de-5911.chatgpt.site](https://exatas-labs-estudo.workspace-de-5911.chatgpt.site), acesso exclusivo do proprietário.

O conteúdo permanece em **321 aulas autorais, 2.247 trechos, 321 Labs e 1.047 questões**. A troca de provedor não modifica o corpus, as questões, os IDs nem os cálculos dos simuladores. Teoria e consulta local continuam disponíveis sem IA.

## Fluxo implementado para ativação

A pessoa autorizada da equipe entra pelo link enviado ao próprio e-mail pelo Supabase Auth. O retorno de autenticação é retirado da URL e a sessão é validada antes de ser aceita; o servidor também exige o e-mail confirmado configurado para a única conta. Se houver LABS_TEAM_USER_ID, o UUID deve coincidir junto com o e-mail. A dúvida é enviada pela aba Tutor IA. A função `labs-tutor` valida a sessão e a origem, confere o hash do corpus, recupera até sete trechos do assunto e reserva a cota de uso. O servidor envia pergunta, modo didático, histórico curto, trechos autorais e metadados das fontes à Google.

A função chama o método oficial [`generateContent`](https://aistudio.google.com/api-reference/generate-content) e recebe a resposta na mesma requisição. A chave segue no cabeçalho `x-goog-api-key`, exclusivamente entre servidor e Google; o modelo é escolhido no servidor. O contrato pede JSON com explicação, etapas, pergunta de compreensão, IDs das fontes e indicação de contexto insuficiente.

A [saída estruturada da Google](https://aistudio.google.com/docs/structured-output) é combinada com validação local: tipos, limites de texto, resposta completa e referências presentes nos trechos recuperados. A interface só recebe o resultado aceito. Saídas inválidas, truncadas ou sem fontes necessárias não viram uma explicação aprovada. As fontes abrem a seção correspondente da aula. Validade estrutural e IDs corretos não substituem a revisão científica e pedagógica da resposta.

O caminho Gemini é síncrono. A conexão com Workspace Agent, o token daquele agente e a ferramenta MCP `deliver_tutor_answer` pertencem à alternativa anterior preservada; não são etapas de ativação do Gemini. Não há troca automática para outro provedor quando uma chamada falha.

O modo desta entrega é `single_account`, com `authMode: "magic_link"`. A interface usa o link padrão do Supabase; não pede código numérico nem exige editar modelos de e-mail. A função confirma a sessão no Auth e autoriza somente o e-mail confirmado definido em `LABS_TEAM_EMAIL`; se `LABS_TEAM_USER_ID` estiver definido, exige também esse UUID. A restrição ocorre antes da consulta ao conteúdo, da reserva de cota e da chamada ao Gemini. Uma conta diferente recebe recusa de acesso. A privacidade do Site complementa essa autorização no servidor.

## Dados e limites

`GEMINI_API_KEY` e as chaves secretas do Supabase ficam no servidor. O HTML contém somente configurações públicas, incluindo a chave `sb_publishable_`. O adaptador Gemini não envia ao modelo o token de Auth da pessoa nem as chaves do Supabase e não oferece ferramentas para acessar outros aplicativos ou executar comandos.

A implementação síncrona não grava o texto da conversa na tabela de pedidos assíncronos do Workspace Agent. Os contadores de uso armazenam contagens, e as conversas permanecem fora do backup de estudo. Sair da conta limpa a conversa local. A interrupção da espera não garante cancelamento de processamento ou cobrança já iniciados na Google. Não foi assumida retenção zero pelo provedor; a política aplicável depende do serviço e da conta usados pela equipe.

As cotas da aplicação são **20 pedidos por hora e 100 por dia por conta**, com **2.000 por dia por projeto**. São limites de chamadas, não um teto monetário. A disponibilidade e o custo também dependem das cotas e condições do projeto Google. O código limita a saída solicitada a 2.200 tokens e o tempo da operação no servidor; uma falha pode consumir uma reserva de cota.

## Verificações e continuidade

| Camada | Resultado registrado |
| --- | --- |
| Adaptador e backend Gemini | passed; 31 verificações locais registradas. |
| Cliente e interface Gemini | passed; 11 verificações locais registradas. |
| Conteúdo e banco | Relatórios de teoria e preservação existentes; 321 aulas, 2.247 trechos e 1.047 questões. |

Testes locais com respostas HTTP controladas verificam contratos e erros; não comprovam credenciais, cotas reais ou disponibilidade do modelo. A homologação final deve usar a origem HTTPS autorizada, Auth real e uma resposta Gemini com fontes abertas na aula.

Ainda faltam confirmar: o recebimento e uso do link de acesso no Auth hospedado; a validação da sessão no Auth hospedado; o fluxo completo da conta autorizada da equipe. Siga `Guia_Ativacao_Tutor_Supabase.md`. Os arquivos de Workspace Agent e Responses permanecem como alternativas explícitas; `Integracao_Agente_Labs.md` e `src/WORKSPACE_AGENT_CONTRACT.md` descrevem o caminho assíncrono anterior.

Implementação: `supabase/functions/labs-tutor/gemini.mjs`, `handler.mjs`, `index.ts` e `deployment_config.mjs`; interface: `src/tutor_client.js`, `src/tutor_ui.js` e `src/tutor_config.json`. O retorno de magic link do modo da equipe é capturado antecipadamente em `src/tutor_auth_callback.js`.

HTML: `3102cc4604e93cdddcd858ef8478c6b537550f46f158f112c2153f2c379e3697`. Corpus preservado: `0c3347bf40d12a4c2cff6769d74839692c9b4c9951789740c805490c48a8d0c7`.

## Referências técnicas

- [Google: autenticação e proteção de chaves](https://aistudio.google.com/docs/api-key).
- [Google: GenerateContent](https://aistudio.google.com/api-reference/generate-content).
- [Google: saída estruturada](https://aistudio.google.com/docs/structured-output).
- [Supabase: segredos de Edge Functions](https://supabase.com/docs/guides/functions/secrets).
- [Supabase: SMTP próprio e limites do envio padrão](https://supabase.com/docs/guides/auth/auth-smtp).
- [Supabase: login por link ou código e os dois modelos de e-mail](https://supabase.com/docs/guides/auth/auth-email-passwordless).
- [Supabase: mudança de 3 de junho de 2026 na edição de modelos em projetos Free novos](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier).

As cotas, validações, tempos e regras de exibição descritos são decisões desta implementação; o registro de ativação documenta quais etapas foram efetivamente executadas.
