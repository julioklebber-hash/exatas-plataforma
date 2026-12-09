# Ativação do Tutor IA — Google Gemini

A integração preparada nesta entrega é **Google Gemini** (`gemini`). Modelo configurado: `gemini-3.5-flash-lite`.

O padrão de `deployment_config.mjs` é `workspace_agent`. O caminho Gemini exige cadastrar juntos `GEMINI_API_KEY` e `LABS_TUTOR_PROVIDER=gemini` nos segredos do servidor. O provedor registrado no servidor hospedado é `gemini`.

A versão de homologação usa uma única conta autorizada da equipe, com link de acesso padrão do Supabase e sem SMTP próprio. O servidor está restrito à conta confirmada; falta validar o login e uma conversa reais no site privado.

A função labs-tutor está ACTIVE, versão 8, com JWT obrigatório, verificação real no Supabase Auth e restrição à conta confirmada da equipe antes de consultas, cotas ou IA. Os seis arquivos publicados foram relidos e conferidos. LABS_ACCESS_MODE=single_account e LABS_TEAM_EMAIL foram salvos no painel; a credencial Gemini e a seleção do provedor permanecem configuradas. A interface usa magic link e enabled:true para a homologação exclusiva do proprietário. Não foi adicionado SMTP. Ainda não houve teste real de login ou conversa com essa conta; o acesso de alunos permanece desabilitado.

Publicação: [https://exatas-labs-estudo.workspace-de-5911.chatgpt.site](https://exatas-labs-estudo.workspace-de-5911.chatgpt.site), acesso exclusivo do proprietário.

## 1. Conferir o estado observado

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

Ainda faltam confirmar: o recebimento e uso do link de acesso no Auth hospedado; a validação da sessão no Auth hospedado; o fluxo completo da conta autorizada da equipe.

O projeto existente é **exatas-labs-tutor** (`ttgldhjpivfpbqwyugkp`). Preserve suas migrações e a carga das **321 aulas e 2.247 trechos**. A aplicação mantém **1.047 questões**. Use o registro de ativação para saber qual código está publicado; a validação de uma chave fora do Supabase não instala a credencial no servidor.

## 2. Publicar o suporte e cadastrar as duas configurações

Confirme primeiro a publicação de `labs-tutor` com `gemini.mjs`, preservando o padrão de provedor em `deployment_config.mjs`. Essa publicação prepara o suporte ao Gemini e deve ser registrada em `geminiFunctionDeployed`. A seleção efetiva depende das configurações do servidor.

Abra [Edge Function Secrets do projeto](https://supabase.com/dashboard/project/ttgldhjpivfpbqwyugkp/functions/secrets), entre com a conta autorizada e cadastre **juntos** `GEMINI_API_KEY` e `LABS_TUTOR_PROVIDER=gemini`. Adicione as duas entradas antes de salvar. A [documentação do Supabase](https://supabase.com/docs/guides/functions/secrets) descreve essa configuração. A chave Google deve ser usada conforme a [orientação oficial de autenticação](https://aistudio.google.com/docs/api-key).

| Nome | Configuração |
| --- | --- |
| `GEMINI_API_KEY` | Obrigatória. Credencial Google privada; cadastrar junto com a seleção do provedor. |
| `LABS_TUTOR_PROVIDER` | Obrigatória para esta ativação: `gemini`. Cadastrar junto com `GEMINI_API_KEY`; o padrão de implantação continua sendo o provedor anterior. |
| `GEMINI_MODEL` | Modelo a usar; seleção atual: `gemini-3.5-flash-lite`. Se omitido, o código utiliza o padrão de `deployment_config.mjs`. |
| `ALLOWED_ORIGINS` | Substituição opcional da lista explícita de origens HTTPS de `deployment_config.mjs`. |
| `LABS_ACCESS_MODE` | Nesta entrega de uma conta da equipe: `single_account`. A autenticação do Supabase continua obrigatória. |
| `LABS_TEAM_EMAIL` | E-mail exato da única conta autorizada no modo `single_account`; a conta precisa ter esse e-mail confirmado pelo Auth. Configuração exclusiva do servidor. |
| `LABS_TEAM_USER_ID` | Restrição opcional ao UUID da conta no Auth. Quando presente, deve coincidir junto com o e-mail; não substitui a verificação do e-mail. |
| `LABS_SUPABASE_PUBLISHABLE_KEY` / `LABS_SUPABASE_SECRET_KEY` | Substituições opcionais das chaves fornecidas pelo runtime Supabase; somente a primeira é pública. |

Nenhum valor privado deve entrar no HTML, nos documentos, em capturas, no repositório ou nos relatórios. `supabase/.env.example` registra apenas os nomes. A chave não precisa ser adicionada ao ChatGPT nem disponibilizada ao aluno. O Gemini usa sua própria credencial; token Workspace Agent, configuração MCP e chaves OpenAI pertencem aos provedores alternativos.

Depois de salvar as duas entradas, confirme a seleção efetiva `gemini` no servidor e atualize `geminiSecretConfigured`, `geminiProviderConfigured` e `deployedProvider` conforme a evidência observada. Alterar um segredo não publica código novo. Configure também a identidade única antes de habilitar o acesso restrito da equipe. Mantenha a validação de identidade e a origem autorizada em todas as etapas.

## 3. Acesso de uma única pessoa da equipe

Estado observado: SMTP próprio desabilitado na inspeção do painel; o projeto ainda depende do envio padrão do Supabase. O modo de uma conta da equipe usa o link padrão e não exige configurar SMTP próprio. A configuração de SMTP foi adiada por decisão registrada do responsável. O modelo observado envia um link de acesso, compatível com o modo magic_link desta interface. Não é necessário converter os modelos para código numérico; a entrega e o login reais são verificados separadamente. A edição dos modelos está indisponível no painel; este fluxo usa o modelo padrão sem alterá-lo.

Site URL registrada: `https://exatas-labs-estudo.workspace-de-5911.chatgpt.site`. Retornos autorizados registrados: `https://exatas-labs-estudo.workspace-de-5911.chatgpt.site`. Inspeção registrada em `2026-12-08T02:52:02.076833+00:00`.

O escopo desta entrega é uma única pessoa da equipe, autenticada com o link padrão. A configuração de SMTP próprio e a abertura para alunos permanecem fora desta etapa.

1. No servidor, mantenha `LABS_ACCESS_MODE=single_account` e configure `LABS_TEAM_EMAIL` com o e-mail exato da conta autorizada. O Auth deve confirmar esse e-mail antes do acesso. Se a equipe também definir `LABS_TEAM_USER_ID`, o servidor exigirá a coincidência do UUID **e** do e-mail, sem substituir uma verificação pela outra. Ausência ou valor inválido da configuração impede a liberação.
2. Preserve o Site com acesso exclusivo do proprietário, a origem HTTPS explícita e os retornos autorizados do Auth. O sinalizador da interface não autoriza uma conta; a função continua com `verify_jwt=true` e confirma a identidade pelo Supabase Auth.
3. Na plataforma publicada, use **Receber link de acesso** com a conta autorizada. Abra o link recebido no navegador em que usará o tutor. Os [modelos padrão do Supabase](https://supabase.com/docs/guides/auth/auth-email-passwordless) já enviam esse link, inclusive no primeiro acesso; não é necessário personalizá-los para códigos numéricos.
4. A interface captura o retorno de autenticação, remove esses dados da URL e valida a sessão antes de apresentar o acesso conectado. O pedido `POST` com `action: "session"` confere Auth e autorização de conta sem consultar o modelo ou consumir a cota do tutor. Códigos, tokens e URLs de autenticação não devem entrar em relatórios ou backups.

O [envio padrão do Supabase](https://supabase.com/docs/guides/auth/auth-smtp) é restrito aos endereços da equipe da organização e possui limites de envio. Este modo utiliza a conta proprietária já pertencente à organização. A autorização do tutor permanece limitada à única conta configurada, mesmo que outros endereços venham a integrar a organização.

SMTP próprio, edição de modelos numéricos e abertura do tutor para alunos não são requisitos desta etapa. Acesso aos alunos desabilitado no registro de ativação; não integra esta entrega. Uma futura abertura para alunos exige revisão explícita do público, do fluxo de acesso e das permissões.

Abrir o HTML como arquivo local mantém o estudo offline; chamadas do tutor exigem a origem HTTPS autorizada.

## 4. Homologar o acesso restrito

Após confirmar a chave Gemini, a seleção do provedor, a função publicada e a identidade única no servidor, a versão de homologação pode usar `provider: "gemini"`, `accessMode: "single_account"`, `authMode: "magic_link"` e `enabled: true` em `src/tutor_config.json`. Mantenha o Site exclusivo do proprietário. Habilitar essa interface permite executar o teste real; não constitui evidência de login ou resposta já testados.

Use o login normal da única conta autorizada. Verifique a chegada do link, o retorno à plataforma, o reconhecimento da sessão, o envio de uma dúvida e a resposta Gemini com referências abertas na aula. Confirme também que outra identidade é recusada antes da consulta ao conteúdo e da geração, e que saída, expiração e retorno pelo histórico não conservam uma conversa de outra sessão. As verificações locais de recusa não devem ser descritas como um segundo login hospedado quando esse login não ocorreu.

Registre separadamente `teamAccountConfigured`, `hostedEmailAuthTested`, `hostedAuthTested` e `teamEndToEndTested`. Marque o último somente após observar o fluxo completo da conta autorizada no Site publicado. Mantenha `studentAccessEnabled: false`; testes locais, consulta de modelos e geração direta na Google não comprovam esse fluxo hospedado. O campo histórico `studentEndToEndTested` não é um requisito nem uma alegação de liberação para alunos neste modo.

Depois da homologação, atualize as evidências, reconstrua e valide a entrega correspondente, e confirme o hash e o público da publicação. O uso continua reservado à conta da equipe; abrir acesso para alunos é uma mudança posterior de escopo.

## Manutenção

Os relatórios em `review/` devem corresponder ao HTML e às fontes empacotados. As verificações locais e a homologação hospedada têm escopos distintos. Não repita migrações já aplicadas nem reinicie o banco para trocar de provedor. Configure cotas e acompanhe o consumo no projeto Google; as cotas da aplicação não são um teto de custo.

Os caminhos `workspace_agent` e `responses` continuam disponíveis para uma escolha explícita e configurada no servidor e no cliente. Seus contratos e credenciais são próprios. Nenhuma falha Gemini ativa essas alternativas silenciosamente.

Leia `Integracao_Gemini_Labs.md` para fluxo, dados e limites. `review/tutor_activation_status.json` e `review/site_publication_status.json` registram a ativação e a publicação observadas.
