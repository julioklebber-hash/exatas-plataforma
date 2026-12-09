"""Document the Gemini path from recorded evidence, without inferring activation."""
import json
import re


PROJECT = 'ttgldhjpivfpbqwyugkp'


def gemini_state(root, activation):
    """Keep configuration, the authorized audience and real use distinct."""
    team_only = activation.get('accessMode') == 'single_account'
    magic_link = activation.get('authMode') == 'magic_link'
    actor = 'a conta autorizada da equipe' if team_only else 'o aluno'
    config = root / 'supabase/functions/labs-tutor/deployment_config.mjs'
    config_text = config.read_text() if config.exists() else ''
    model = activation.get('geminiModel', '')
    if not model:
        match = re.search(r"geminiModel\s*:\s*['\"]([^'\"]+)['\"]", config_text)
        model = match.group(1) if match else ''
    model_label = f'`{model}`' if re.fullmatch(r'gemini-[a-z0-9]+(?:[._-][a-z0-9]+)*', model) else 'a definir em `GEMINI_MODEL`'
    default_match = re.search(r"\bprovider\s*:\s*['\"]([^'\"]+)['\"]", config_text)
    default_provider = default_match.group(1) if default_match else 'não informado'
    server_provider = (
        f"O provedor registrado no servidor hospedado é `{activation['deployedProvider']}`."
        if activation.get('deployedProvider') in {'gemini', 'workspace_agent', 'responses'}
        else 'O provedor efetivo no servidor hospedado ainda precisa ser confirmado no registro de ativação.'
    )
    provider_default = (f'O padrão de `deployment_config.mjs` é `{default_provider}`. '
        'O caminho Gemini exige cadastrar juntos `GEMINI_API_KEY` e `LABS_TUTOR_PROVIDER=gemini` nos segredos do servidor.')
    credential_ok = activation.get('geminiCredentialValidated') is True and activation.get('geminiCredentialHttpStatus') == 200
    stages = [
        ('geminiSecretConfigured', 'o cadastro de GEMINI_API_KEY no servidor'),
        ('geminiProviderConfigured', 'a seleção explícita LABS_TUTOR_PROVIDER=gemini no servidor'),
        ('geminiFunctionDeployed', 'a implantação da função com o adaptador Gemini'),
        ('geminiGenerationTested', 'uma geração real com o modelo selecionado'),
        ('hostedEmailAuthTested', 'o recebimento e uso do link de acesso no Auth hospedado' if team_only else 'o acesso por e-mail no Auth hospedado'),
        ('hostedAuthTested', 'a validação da sessão no Auth hospedado'),
        ('teamEndToEndTested' if team_only else 'studentEndToEndTested',
         'o fluxo completo da conta autorizada da equipe' if team_only else 'o fluxo completo com aluno autenticado'),
    ]
    if team_only:
        stages.append(('teamAccountConfigured', 'a configuração da única conta autorizada no servidor'))
    pending = [description for field, description in stages if activation.get(field) is not True]
    credential = (
        'A chave foi aceita pela API oficial na consulta de modelos (GET /v1beta/models, HTTP 200). '
        'Essa consulta não gera uma resposta e não testa o tutor.'
    ) if credential_ok else 'A aceitação da chave em uma consulta de modelos ainda não está confirmada no relatório de ativação.'
    generation = activation.get('geminiGenerationSummary') or (
        'Há geração real registrada com Gemini. O escopo desse teste é separado da autenticação da conta e do fluxo hospedado.'
        if activation.get('geminiGenerationTested') is True else 'Geração real de uma resposta com Gemini ainda não registrada como concluída.'
    )
    deployment = (
        f"Publicação do código com suporte ao Gemini registrada na função labs-tutor, versão {activation.get('functionVersion', 'não informada')}. A seleção efetiva do provedor é uma etapa separada."
    ) if activation.get('geminiFunctionDeployed') is True else (
        'A publicação hospedada do código com suporte ao Gemini ainda não foi confirmada. '
        'Uma versão anterior de labs-tutor publicada não comprova a publicação deste adaptador.'
    )
    secret = 'Cadastro de GEMINI_API_KEY no servidor confirmado no relatório.' if activation.get('geminiSecretConfigured') is True else 'Cadastro de GEMINI_API_KEY no servidor ainda sem confirmação.'
    provider_setting = 'Cadastro de LABS_TUTOR_PROVIDER=gemini no servidor confirmado no relatório.' if activation.get('geminiProviderConfigured') is True else 'Cadastro de LABS_TUTOR_PROVIDER=gemini no servidor ainda sem confirmação; a mudança de provedor não foi presumida.'
    hosted = activation.get('hostedAuthConfiguration')
    hosted = hosted if isinstance(hosted, dict) else {}
    if hosted.get('customSmtpEnabled') is True:
        smtp = 'SMTP próprio registrado como habilitado. A configuração, sozinha, não comprova entrega de e-mail ou login.'
    elif hosted.get('customSmtpEnabled') is False:
        smtp = 'SMTP próprio desabilitado na inspeção do painel; o projeto ainda depende do envio padrão do Supabase.'
        if team_only:
            smtp += ' O modo de uma conta da equipe usa o link padrão e não exige configurar SMTP próprio.'
        else:
            pending.append('a configuração de SMTP próprio para o acesso dos alunos')
    else:
        smtp = 'Configuração de SMTP no Auth hospedado ainda sem inspeção registrada.'
    smtp_deferred = hosted.get('smtpDeferredByUser') is True
    if smtp_deferred:
        smtp += ' A configuração de SMTP foi adiada por decisão registrada do responsável.'
    auth_plan = ('O escopo desta entrega é uma única pessoa da equipe, autenticada com o link padrão. '
                 'A configuração de SMTP próprio e a abertura para alunos permanecem fora desta etapa.') if team_only else (
        ('A configuração de SMTP foi adiada por decisão do responsável. Os passos abaixo ficam documentados para uma retomada futura; '
         'o acesso por código e a ativação final continuam pendentes.') if smtp_deferred else '')
    if team_only and magic_link and hosted.get('templateMode') == 'magic_link':
        templates = ('O modelo observado envia um link de acesso, compatível com o modo magic_link desta interface. '
                     'Não é necessário converter os modelos para código numérico; a entrega e o login reais são verificados separadamente.')
    elif team_only:
        templates = 'O modo de uma conta da equipe exige authMode=magic_link e confirmação do modelo padrão de link no Auth hospedado.'
        pending.append('a compatibilidade entre o modo magic_link e o modelo de e-mail hospedado')
    elif hosted.get('numericOtpTemplatesConfigured') is True:
        templates = 'Modelos de código numérico registrados como configurados. O recebimento e a verificação reais continuam sendo evidências separadas.'
    elif hosted.get('templateMode') == 'magic_link' and hosted.get('numericOtpTemplatesConfigured') is False:
        templates = ('O modelo observado envia um link de acesso. O cliente atual aceita somente código numérico e não processa o retorno desse link; '
                     'os modelos de OTP ainda não estão configurados.')
        pending.append('os modelos de código numérico para confirmação de cadastro e acesso')
    else:
        templates = 'Modelos hospedados de código numérico ainda sem confirmação no registro.'
    if hosted.get('emailTemplatesEditable') is False:
        templates += (' A edição dos modelos está indisponível no painel; este fluxo usa o modelo padrão sem alterá-lo.' if team_only else
                      ' O painel indicou que a edição dos modelos depende da configuração de SMTP próprio.')
    auth_site = hosted.get('siteUrl', '')
    redirect_urls = hosted.get('redirectUrls', [])
    valid_url = lambda value: isinstance(value, str) and re.fullmatch(r'https://[^\s`|<>]+', value)
    valid_redirects = [value for value in redirect_urls if valid_url(value)] if isinstance(redirect_urls, list) else []
    auth_urls = f'Site URL registrada: `{auth_site}`.' if valid_url(auth_site) else 'Site URL do Auth ainda sem confirmação no registro.'
    auth_urls += (' Retornos autorizados registrados: ' + ', '.join(f'`{value}`' for value in valid_redirects) + '.') if valid_redirects else ' Lista de retornos autorizados ainda sem confirmação no registro.'
    inspection = hosted.get('inspectedAt')
    if isinstance(inspection, str) and inspection.strip():
        auth_urls += f' Inspeção registrada em `{inspection}`.'
    auth = ('Acesso por link de e-mail da conta autorizada registrado como testado.' if team_only else 'Acesso por e-mail no Auth hospedado registrado como testado.') if activation.get('hostedEmailAuthTested') is True else (
        'Recebimento do link e conclusão do login da conta autorizada ainda não homologados.' if team_only else
        'Recebimento e verificação do código por e-mail no Auth hospedado ainda não homologados.')
    end_to_end_field = 'teamEndToEndTested' if team_only else 'studentEndToEndTested'
    end_to_end = (f'Fluxo hospedado com {actor} autenticada e resposta Gemini registrado como homologado.' if team_only else
                  'Fluxo hospedado com aluno autenticado e resposta Gemini registrado como homologado.') if activation.get(end_to_end_field) is True else (
        'Fluxo completo da conta autorizada da equipe até a resposta no site ainda não homologado.' if team_only else
        'Fluxo completo de aluno autenticado até a resposta no site ainda não homologado.')
    client = ('`enabled: true` para o acesso restrito da equipe; isso, isoladamente, não comprova a conversa hospedada.' if team_only else
              '`enabled: true`, conforme o relatório de ativação.') if activation.get('clientEnabled') is True else (
        '`enabled: false`; a interface de IA permanece desabilitada nesta compilação.')
    access_scope = ('Uma única conta autorizada da equipe, com login por link e restrição aplicada no servidor.' if team_only else
                    'Fluxo de acesso autenticado para alunos, sujeito à ativação e ao público de publicação registrados.')
    account_restriction = ('Identidade única configurada no servidor, conforme o registro de ativação.' if activation.get('teamAccountConfigured') is True else
                           'Configuração da identidade única no servidor ainda sem confirmação.') if team_only else 'Restrição a uma conta não selecionada neste modo.'
    student_access = ('Acesso aos alunos desabilitado no registro de ativação; não integra esta entrega.' if activation.get('studentAccessEnabled') is False else
                      'A exclusão do acesso aos alunos ainda precisa ser confirmada no registro de ativação.') if team_only else 'Verifique o público da publicação e a ativação antes de distribuir o acesso.'
    auth_flow_intro = ('A pessoa autorizada da equipe entra pelo link enviado ao próprio e-mail pelo Supabase Auth. '
                       'O retorno de autenticação é retirado da URL e a sessão é validada antes de ser aceita; '
                       'o servidor também exige o e-mail confirmado configurado para a única conta. '
                       'Se houver LABS_TEAM_USER_ID, o UUID deve coincidir junto com o e-mail.') if team_only else (
        'O aluno entra com código por e-mail do Supabase Auth.')
    pending_text = ('Ainda faltam confirmar: ' + '; '.join(pending) + '.') if pending else (
        'As etapas de acesso da conta da equipe estão registradas como concluídas; mantenha o público restrito.' if team_only else
        'As etapas de ativação estão registradas como concluídas; confira as evidências e a versão publicada antes de distribuir o acesso.')
    return dict(model=model_label, credential=credential, generation=generation, deployment=deployment,
                secret=secret, provider_setting=provider_setting, server_provider=server_provider, provider_default=provider_default,
                smtp=smtp, templates=templates, auth_urls=auth_urls, auth_plan=auth_plan,
                auth=auth, end_to_end=end_to_end, client=client, pending=pending_text,
                team_only=team_only, actor=actor, access_scope=access_scope, account_restriction=account_restriction,
                student_access=student_access, auth_flow_intro=auth_flow_intro)


def build_gemini_documents(root, activation, site, build, book):
    state = gemini_state(root, activation)

    def report_summary(name):
        path = root / 'review' / (name + '.json')
        if not path.exists():
            return 'Pendente de relatório específico desta integração.'
        value = json.loads(path.read_text())
        count = value.get('passed', sum(c.get('status') == 'passed' for c in value.get('checks', []) if isinstance(c, dict)))
        return f"{value.get('status', 'pendente')}; {count} verificações locais registradas."

    url = site.get('url', '')
    published = site.get('status') == 'succeeded' and url.startswith('https://')
    audience = 'acesso exclusivo do proprietário' if site.get('audience') == 'owner_only' else 'alcance de acesso a confirmar no registro de publicação'
    site_status = f'[{url}]({url}), {audience}.' if published else 'Publicação HTTPS ainda sem confirmação no registro de publicação.'
    if published and site.get('applicationSha256') != build['sha256']:
        site_status += ' O hash publicado corresponde a uma compilação anterior; a atualização deste HTML ainda não está confirmada.'
    provider = activation.get('provider', 'não informado')
    selection = 'A integração preparada nesta entrega é **Google Gemini** (`gemini`).' if provider == 'gemini' else f'Este documento descreve o caminho Gemini. O relatório de ativação ainda registra o provedor pretendido `{provider}`.'
    actual = activation.get('summary', 'Estado de ativação ainda não registrado.') + '\n\n' + activation.get('detail', '')
    if state['team_only']:
        auth_notes = ('O modo desta entrega é `single_account`, com `authMode: "magic_link"`. A interface usa o link padrão do Supabase; '
            'não pede código numérico nem exige editar modelos de e-mail. A função confirma a sessão no Auth e autoriza somente o e-mail '
            'confirmado definido em `LABS_TEAM_EMAIL`; se `LABS_TEAM_USER_ID` estiver definido, exige também esse UUID. '
            'A restrição ocorre antes da consulta ao conteúdo, da reserva de cota e da chamada ao Gemini. '
            'Uma conta diferente recebe recusa de acesso. A privacidade do Site complementa essa autorização no servidor.')
        auth_setup = f'''## 3. Acesso de uma única pessoa da equipe

Estado observado: {state['smtp']} {state['templates']}

{state['auth_urls']}

{state['auth_plan']}

1. No servidor, mantenha `LABS_ACCESS_MODE=single_account` e configure `LABS_TEAM_EMAIL` com o e-mail exato da conta autorizada. O Auth deve confirmar esse e-mail antes do acesso. Se a equipe também definir `LABS_TEAM_USER_ID`, o servidor exigirá a coincidência do UUID **e** do e-mail, sem substituir uma verificação pela outra. Ausência ou valor inválido da configuração impede a liberação.
2. Preserve o Site com acesso exclusivo do proprietário, a origem HTTPS explícita e os retornos autorizados do Auth. O sinalizador da interface não autoriza uma conta; a função continua com `verify_jwt=true` e confirma a identidade pelo Supabase Auth.
3. Na plataforma publicada, use **Receber link de acesso** com a conta autorizada. Abra o link recebido no navegador em que usará o tutor. Os [modelos padrão do Supabase](https://supabase.com/docs/guides/auth/auth-email-passwordless) já enviam esse link, inclusive no primeiro acesso; não é necessário personalizá-los para códigos numéricos.
4. A interface captura o retorno de autenticação, remove esses dados da URL e valida a sessão antes de apresentar o acesso conectado. O pedido `POST` com `action: "session"` confere Auth e autorização de conta sem consultar o modelo ou consumir a cota do tutor. Códigos, tokens e URLs de autenticação não devem entrar em relatórios ou backups.

O [envio padrão do Supabase](https://supabase.com/docs/guides/auth/auth-smtp) é restrito aos endereços da equipe da organização e possui limites de envio. Este modo utiliza a conta proprietária já pertencente à organização. A autorização do tutor permanece limitada à única conta configurada, mesmo que outros endereços venham a integrar a organização.

SMTP próprio, edição de modelos numéricos e abertura do tutor para alunos não são requisitos desta etapa. {state['student_access']} Uma futura abertura para alunos exige revisão explícita do público, do fluxo de acesso e das permissões.

Abrir o HTML como arquivo local mantém o estudo offline; chamadas do tutor exigem a origem HTTPS autorizada.
'''
        homologation = '''## 4. Homologar o acesso restrito

Após confirmar a chave Gemini, a seleção do provedor, a função publicada e a identidade única no servidor, a versão de homologação pode usar `provider: "gemini"`, `accessMode: "single_account"`, `authMode: "magic_link"` e `enabled: true` em `src/tutor_config.json`. Mantenha o Site exclusivo do proprietário. Habilitar essa interface permite executar o teste real; não constitui evidência de login ou resposta já testados.

Use o login normal da única conta autorizada. Verifique a chegada do link, o retorno à plataforma, o reconhecimento da sessão, o envio de uma dúvida e a resposta Gemini com referências abertas na aula. Confirme também que outra identidade é recusada antes da consulta ao conteúdo e da geração, e que saída, expiração e retorno pelo histórico não conservam uma conversa de outra sessão. As verificações locais de recusa não devem ser descritas como um segundo login hospedado quando esse login não ocorreu.

Registre separadamente `teamAccountConfigured`, `hostedEmailAuthTested`, `hostedAuthTested` e `teamEndToEndTested`. Marque o último somente após observar o fluxo completo da conta autorizada no Site publicado. Mantenha `studentAccessEnabled: false`; testes locais, consulta de modelos e geração direta na Google não comprovam esse fluxo hospedado. O campo histórico `studentEndToEndTested` não é um requisito nem uma alegação de liberação para alunos neste modo.

Depois da homologação, atualize as evidências, reconstrua e valide a entrega correspondente, e confirme o hash e o público da publicação. O uso continua reservado à conta da equipe; abrir acesso para alunos é uma mudança posterior de escopo.
'''
    else:
        auth_notes = ('O cliente deste modo verifica um código numérico por e-mail. A configuração hospedada precisa incluir códigos '
            'nos modelos **Confirm sign up** e **Magic link or OTP**. A presença de um modelo local ou o cadastro da chave Gemini '
            'não configura esse acesso. Consulte a seção de autenticação do guia de ativação para as configurações observadas '
            'e o procedimento de homologação.')
        auth_setup = f'''## 3. Configurar o acesso do aluno

Estado observado: {state['smtp']} {state['templates']}

{state['auth_urls']}

{state['auth_plan']}

O cliente deste modo aceita código numérico e o verifica com tipo `email`. Um e-mail que contém somente o link de acesso não conclui esse fluxo de código.

A [documentação do SMTP do Supabase](https://supabase.com/docs/guides/auth/auth-smtp) informa que o envio padrão atende somente endereços dos membros da organização e possui limite baixo de envio; esse serviço não é a configuração de entrega para os alunos. A [mudança de 3 de junho de 2026](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier) também impede a edição dos modelos em projetos Free novos que usam o envio padrão. Configurar SMTP próprio permite essa edição.

1. Configure o SMTP autorizado da equipe em **Authentication → Emails → SMTP Settings**, usando servidor, porta, usuário, senha e remetente verificado pelo serviço escolhido. Insira a credencial no painel seguro; não a inclua no código ou nos relatórios.
2. Em **Emails → Templates**, aplique `supabase/templates/otp.html`, que usa `{{{{ .Token }}}}`, a **ambos** os modelos: **Confirm sign up** e **Magic link or OTP**. Usuários novos ou ainda não confirmados podem receber o primeiro modelo, e usuários já confirmados recebem o segundo. Um arquivo de modelo no pacote não comprova a configuração no serviço.
3. Em **URL Configuration**, confira a **Site URL** e os retornos autorizados contra a origem HTTPS publicada. Preserve a URL já registrada quando ela corresponder à plataforma e registre as configurações efetivamente salvas em `hostedAuthConfiguration`.

A função permanece com JWT obrigatório e confirma a sessão no Supabase Auth. O navegador precisa utilizar a origem HTTPS autorizada. Abrir o HTML por arquivo local mantém o estudo offline, mas a origem `null` não autoriza chamadas ao tutor.
'''
        homologation = '''## 4. Homologar o fluxo completo

Mantenha a versão distribuída com `enabled: false` até concluir a homologação. Após confirmar a chave e a seleção do provedor, a função com suporte Gemini, Auth e uma geração real validada, use uma compilação restrita de homologação com `provider: "gemini"` e `enabled: true`, pela origem permitida. Essa configuração contém somente valores públicos; o modelo e a chave Google ficam no servidor.

Use uma conta de teste autorizada pela equipe. Verifique a chegada do código, a conclusão do login, o envio da pergunta e a exibição da resposta na aba Tutor IA. Abra as fontes e confirme que correspondem aos trechos usados. Exercite saída e troca de conta, timeout, limite de chamadas e erro do provedor. A revisão pedagógica e visual complementa esses testes.

Registre separadamente a consulta de modelos, a geração direta, a chave no servidor, a seleção de provedor, o deploy, o Auth e o fluxo completo. O campo `studentEndToEndTested` só pode ser marcado após o teste real do aluno no Site. HTTP 200 na consulta de modelos ou geração direta na Google não basta para essa marcação.

Após a homologação, atualize o registro de ativação, reconstrua o HTML, valide o pacote e publique a versão habilitada. Confirme o hash e o público da publicação antes de liberar o acesso aos alunos.
'''
    evidence_table = f'''| Etapa | Evidência registrada |
| --- | --- |
| Chave Google | {state['credential']} |
| Geração Gemini | {state['generation']} |
| Segredo no Supabase | {state['secret']} |
| Seleção no Supabase | {state['provider_setting']} |
| Provedor hospedado | {state['server_provider']} |
| Escopo de acesso | {state['access_scope']} |
| Restrição da conta | {state['account_restriction']} |
| Função hospedada | {state['deployment']} |
| URLs do Auth | {state['auth_urls']} |
| SMTP hospedado | {state['smtp']} |
| Modelos de autenticação | {state['templates']} |
| Auth por e-mail | {state['auth']} |
| Fluxo completo autenticado | {state['end_to_end']} |
| Cliente distribuído | {state['client']} |'''

    integration = f'''# Integração Google Gemini — Exatas + Labs

{selection} Modelo configurado: {state['model']}, sujeito à configuração de servidor `GEMINI_MODEL`.

{state['provider_default']} {state['server_provider']}

## Estado real

{actual}

{evidence_table}

O arquivo `review/tutor_activation_status.json` é a fonte do estado acima. Um HTTP 200 ao listar modelos, um teste direto de geração e uma resposta recebida pela conta autenticada são evidências diferentes. Nenhuma delas é inferida da outra.

{state['student_access']}

Publicação: {site_status}

O conteúdo permanece em **321 aulas autorais, 2.247 trechos, 321 Labs e 1.047 questões**. A troca de provedor não modifica o corpus, as questões, os IDs nem os cálculos dos simuladores. Teoria e consulta local continuam disponíveis sem IA.

## Fluxo implementado para ativação

{state['auth_flow_intro']} A dúvida é enviada pela aba Tutor IA. A função `labs-tutor` valida a sessão e a origem, confere o hash do corpus, recupera até sete trechos do assunto e reserva a cota de uso. O servidor envia pergunta, modo didático, histórico curto, trechos autorais e metadados das fontes à Google.

A função chama o método oficial [`generateContent`](https://aistudio.google.com/api-reference/generate-content) e recebe a resposta na mesma requisição. A chave segue no cabeçalho `x-goog-api-key`, exclusivamente entre servidor e Google; o modelo é escolhido no servidor. O contrato pede JSON com explicação, etapas, pergunta de compreensão, IDs das fontes e indicação de contexto insuficiente.

A [saída estruturada da Google](https://aistudio.google.com/docs/structured-output) é combinada com validação local: tipos, limites de texto, resposta completa e referências presentes nos trechos recuperados. A interface só recebe o resultado aceito. Saídas inválidas, truncadas ou sem fontes necessárias não viram uma explicação aprovada. As fontes abrem a seção correspondente da aula. Validade estrutural e IDs corretos não substituem a revisão científica e pedagógica da resposta.

O caminho Gemini é síncrono. A conexão com Workspace Agent, o token daquele agente e a ferramenta MCP `deliver_tutor_answer` pertencem à alternativa anterior preservada; não são etapas de ativação do Gemini. Não há troca automática para outro provedor quando uma chamada falha.

{auth_notes}

## Dados e limites

`GEMINI_API_KEY` e as chaves secretas do Supabase ficam no servidor. O HTML contém somente configurações públicas, incluindo a chave `sb_publishable_`. O adaptador Gemini não envia ao modelo o token de Auth da pessoa nem as chaves do Supabase e não oferece ferramentas para acessar outros aplicativos ou executar comandos.

A implementação síncrona não grava o texto da conversa na tabela de pedidos assíncronos do Workspace Agent. Os contadores de uso armazenam contagens, e as conversas permanecem fora do backup de estudo. Sair da conta limpa a conversa local. A interrupção da espera não garante cancelamento de processamento ou cobrança já iniciados na Google. Não foi assumida retenção zero pelo provedor; a política aplicável depende do serviço e da conta usados pela equipe.

As cotas da aplicação são **20 pedidos por hora e 100 por dia por conta**, com **2.000 por dia por projeto**. São limites de chamadas, não um teto monetário. A disponibilidade e o custo também dependem das cotas e condições do projeto Google. O código limita a saída solicitada a 2.200 tokens e o tempo da operação no servidor; uma falha pode consumir uma reserva de cota.

## Verificações e continuidade

| Camada | Resultado registrado |
| --- | --- |
| Adaptador e backend Gemini | {report_summary('gemini_backend_validation')} |
| Cliente e interface Gemini | {report_summary('gemini_ui_validation')} |
| Conteúdo e banco | Relatórios de teoria e preservação existentes; 321 aulas, 2.247 trechos e 1.047 questões. |

Testes locais com respostas HTTP controladas verificam contratos e erros; não comprovam credenciais, cotas reais ou disponibilidade do modelo. A homologação final deve usar a origem HTTPS autorizada, Auth real e uma resposta Gemini com fontes abertas na aula.

{state['pending']} Siga `Guia_Ativacao_Tutor_Supabase.md`. Os arquivos de Workspace Agent e Responses permanecem como alternativas explícitas; `Integracao_Agente_Labs.md` e `src/WORKSPACE_AGENT_CONTRACT.md` descrevem o caminho assíncrono anterior.

Implementação: `supabase/functions/labs-tutor/gemini.mjs`, `handler.mjs`, `index.ts` e `deployment_config.mjs`; interface: `src/tutor_client.js`, `src/tutor_ui.js` e `src/tutor_config.json`. O retorno de magic link do modo da equipe é capturado antecipadamente em `src/tutor_auth_callback.js`.

HTML: `{build['sha256']}`. Corpus preservado: `{book['corpusHash']}`.

## Referências técnicas

- [Google: autenticação e proteção de chaves](https://aistudio.google.com/docs/api-key).
- [Google: GenerateContent](https://aistudio.google.com/api-reference/generate-content).
- [Google: saída estruturada](https://aistudio.google.com/docs/structured-output).
- [Supabase: segredos de Edge Functions](https://supabase.com/docs/guides/functions/secrets).
- [Supabase: SMTP próprio e limites do envio padrão](https://supabase.com/docs/guides/auth/auth-smtp).
- [Supabase: login por link ou código e os dois modelos de e-mail](https://supabase.com/docs/guides/auth/auth-email-passwordless).
- [Supabase: mudança de 3 de junho de 2026 na edição de modelos em projetos Free novos](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier).

As cotas, validações, tempos e regras de exibição descritos são decisões desta implementação; o registro de ativação documenta quais etapas foram efetivamente executadas.
'''
    (root / 'Integracao_Gemini_Labs.md').write_text(newline='\n',data=integration, encoding='utf-8')

    return f'''# Ativação do Tutor IA — Google Gemini

{selection} Modelo configurado: {state['model']}.

{state['provider_default']} {state['server_provider']}

{actual}

Publicação: {site_status}

## 1. Conferir o estado observado

{evidence_table}

{state['pending']}

O projeto existente é **exatas-labs-tutor** (`{PROJECT}`). Preserve suas migrações e a carga das **321 aulas e 2.247 trechos**. A aplicação mantém **1.047 questões**. Use o registro de ativação para saber qual código está publicado; a validação de uma chave fora do Supabase não instala a credencial no servidor.

## 2. Publicar o suporte e cadastrar as duas configurações

Confirme primeiro a publicação de `labs-tutor` com `gemini.mjs`, preservando o padrão de provedor em `deployment_config.mjs`. Essa publicação prepara o suporte ao Gemini e deve ser registrada em `geminiFunctionDeployed`. A seleção efetiva depende das configurações do servidor.

Abra [Edge Function Secrets do projeto](https://supabase.com/dashboard/project/{PROJECT}/functions/secrets), entre com a conta autorizada e cadastre **juntos** `GEMINI_API_KEY` e `LABS_TUTOR_PROVIDER=gemini`. Adicione as duas entradas antes de salvar. A [documentação do Supabase](https://supabase.com/docs/guides/functions/secrets) descreve essa configuração. A chave Google deve ser usada conforme a [orientação oficial de autenticação](https://aistudio.google.com/docs/api-key).

| Nome | Configuração |
| --- | --- |
| `GEMINI_API_KEY` | Obrigatória. Credencial Google privada; cadastrar junto com a seleção do provedor. |
| `LABS_TUTOR_PROVIDER` | Obrigatória para esta ativação: `gemini`. Cadastrar junto com `GEMINI_API_KEY`; o padrão de implantação continua sendo o provedor anterior. |
| `GEMINI_MODEL` | Modelo a usar; seleção atual: {state['model']}. Se omitido, o código utiliza o padrão de `deployment_config.mjs`. |
| `ALLOWED_ORIGINS` | Substituição opcional da lista explícita de origens HTTPS de `deployment_config.mjs`. |
| `LABS_ACCESS_MODE` | Nesta entrega de uma conta da equipe: `single_account`. A autenticação do Supabase continua obrigatória. |
| `LABS_TEAM_EMAIL` | E-mail exato da única conta autorizada no modo `single_account`; a conta precisa ter esse e-mail confirmado pelo Auth. Configuração exclusiva do servidor. |
| `LABS_TEAM_USER_ID` | Restrição opcional ao UUID da conta no Auth. Quando presente, deve coincidir junto com o e-mail; não substitui a verificação do e-mail. |
| `LABS_SUPABASE_PUBLISHABLE_KEY` / `LABS_SUPABASE_SECRET_KEY` | Substituições opcionais das chaves fornecidas pelo runtime Supabase; somente a primeira é pública. |

Nenhum valor privado deve entrar no HTML, nos documentos, em capturas, no repositório ou nos relatórios. `supabase/.env.example` registra apenas os nomes. A chave não precisa ser adicionada ao ChatGPT nem disponibilizada ao aluno. O Gemini usa sua própria credencial; token Workspace Agent, configuração MCP e chaves OpenAI pertencem aos provedores alternativos.

Depois de salvar as duas entradas, confirme a seleção efetiva `gemini` no servidor e atualize `geminiSecretConfigured`, `geminiProviderConfigured` e `deployedProvider` conforme a evidência observada. Alterar um segredo não publica código novo. Configure também a identidade única antes de habilitar o acesso restrito da equipe. Mantenha a validação de identidade e a origem autorizada em todas as etapas.

{auth_setup}
{homologation}
## Manutenção

Os relatórios em `review/` devem corresponder ao HTML e às fontes empacotados. As verificações locais e a homologação hospedada têm escopos distintos. Não repita migrações já aplicadas nem reinicie o banco para trocar de provedor. Configure cotas e acompanhe o consumo no projeto Google; as cotas da aplicação não são um teto de custo.

Os caminhos `workspace_agent` e `responses` continuam disponíveis para uma escolha explícita e configurada no servidor e no cliente. Seus contratos e credenciais são próprios. Nenhuma falha Gemini ativa essas alternativas silenciosamente.

Leia `Integracao_Gemini_Labs.md` para fluxo, dados e limites. `review/tutor_activation_status.json` e `review/site_publication_status.json` registram a ativação e a publicação observadas.
'''


if __name__ == '__main__':
    from pathlib import Path
    root = Path(__file__).resolve().parents[1]

    def read(name):
        return json.loads((root / name).read_text(encoding='utf-8'))

    build_gemini_documents(root, read('review/tutor_activation_status.json'),
                          read('review/site_publication_status.json'),
                          read('review/build_manifest.json'), read('Biblioteca_Teorica_321.json'))
    print(json.dumps({'documents': ['Integracao_Gemini_Labs.md']}, ensure_ascii=False))
