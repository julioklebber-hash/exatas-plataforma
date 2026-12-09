"""Document the implemented theory and the actual activation status separately."""
from pathlib import Path
from collections import Counter
import csv, io, json, hashlib

ROOT=Path(__file__).resolve().parents[1]
def read(name):return json.loads((ROOT/name).read_text())
book=read('Biblioteca_Teorica_321.json');lessons=book['lessons']
content=read('review/theory_content_validation.json');ui=read('review/theory_ui_validation.json')
section_word_count=f"{content['sectionWords']:,}".replace(',', '.')
backend=read('review/tutor_backend_validation.json');db=read('review/theory_database_validation.json')
build=read('review/build_manifest.json')
assert all(x['status']=='passed' for x in [content,ui,backend,db])
assert ui['sha256']==build['sha256'] and db['corpusHash']==book['corpusHash']
counts=Counter(l['subject'] for l in lessons)
table='\n'.join(f'| {name} | {n} |' for name,n in counts.items())
activation=read('review/tutor_activation_status.json')
site=read('review/site_publication_status.json') if (ROOT/'review/site_publication_status.json').exists() else {}
site_published=site.get('status')=='succeeded'
site_url=next((site[k] for k in ['url','publicationUrl','publishedUrl','expectedUrl'] if site.get(k)), '') if site_published else ''
if site_published and not site_url.startswith('https://'):
    raise SystemExit('A publicação concluída precisa registrar uma URL HTTPS válida.')
function_version=activation.get('functionVersion', 1)
site_summary=(f'O site foi publicado em [{site_url}]({site_url}), inicialmente com acesso exclusivo do proprietário. Não foram enviados convites; a publicação não está liberada ao público nem aos alunos. '
    'A origem HTTPS consta da lista explícita do backend em `deployment_config.mjs`; `ALLOWED_ORIGINS` é uma substituição opcional dessa lista.'
) if site_published else (
    'O site foi registrado e a publicação HTTPS está em andamento; o link só será apresentado depois de status=succeeded no registro de publicação. O acesso previsto é exclusivo do proprietário, sem convites enviados. A configuração da origem deve acompanhar a publicação confirmada.'
)
origin_status=(f'Confirmada na publicação: {site_url}. Lista explícita em `deployment_config.mjs`, com `ALLOWED_ORIGINS` opcional como substituição.'
    if site_published else 'Publicação em andamento; confirmar a URL HTTPS e a lista de origens do backend após a conclusão.')
origin_pending_row='' if site_published else '| Origem HTTPS da plataforma | Concluir a publicação registrada e confirmar a origem na lista explícita do backend. |\n'
independent_backend=read('review/theory_backend_independent_validation.json')
independent_frontend=read('review/theory_frontend_independent_validation.json')
assert all(x['status']=='passed' for x in [independent_backend,independent_frontend])
independent_backend_count=sum(c['status']=='passed' for c in independent_backend['checks'])
independent_frontend_count=sum(c['status']=='passed' for c in independent_frontend['checks'])
assert independent_backend_count==3 and independent_frontend_count==2
remote_database_summary=(activation.get('remoteValidationSummary') or
    'Contagens, hashes do corpus e controle de acesso por linha confirmados por consultas SQL na instância hospedada.'
) if activation.get('remoteDatabaseValidated') else (
    'A migração está aplicada. A confirmação final de contagens, hashes e controle de acesso na instância hospedada ainda não foi registrada no arquivo de estado; não é inferida dos testes locais.'
)
remote_issues_summary=(activation.get('remoteIssuesSummary') or
    'A revisão get_issues não encontrou avisos warning/critical. Restaram apenas INFO para RLS sem política no esquema privado de uso exclusivo do serviço e para índices novos ainda sem uso.'
) if activation.get('remoteIssuesChecked') else (
    'O resultado final dos verificadores get_issues ainda não foi registrado no arquivo de estado. Os testes locais não substituem essa consulta à instância.'
)
gemini_selected=activation.get('provider')=='gemini'
auth_flow_description='O navegador autentica o aluno com código por e-mail.'
if gemini_selected:
    from build_gemini_documents import gemini_state
    gemini=gemini_state(ROOT,activation)
    auth_flow_description=gemini['auth_flow_intro']+' '+gemini['access_scope']+' '+gemini['student_access']
    provider_description=(f'A implementação prepara suporte a **Google Gemini**, com o modelo {gemini["model"]} definido no servidor. '
        f'{gemini["provider_default"]} {gemini["server_provider"]} '
        'Com a seleção Gemini ativada, a função chama a API generateContent e retorna a resposta validada na mesma requisição autenticada. '
        'O JSON estruturado passa pela validação de formato, limites e referências antes de aparecer na plataforma. '
        'Workspace Agent e Responses permanecem como alternativas explícitas anteriores; o caminho Gemini não depende de token Workspace Agent nem da conexão de ferramenta MCP. '
        'O fluxo, as referências oficiais e a distinção entre teste de chave e teste completo estão em `Integracao_Gemini_Labs.md`.')
    privacy_description=('A chave Gemini e as chaves secretas do Supabase ficam no servidor. O HTML aceita exclusivamente a chave pública `sb_publishable_`. '
        'Os limites são 20 pedidos por hora e 100 por dia por conta, com 2.000 por dia por projeto; são limites de chamadas, não um teto monetário. '
        'O caminho síncrono envia à Google a dúvida, histórico curto e os trechos autorais selecionados, sem o token de Auth da pessoa. '
        'Ele não grava a conversa na tabela privada de pedidos da alternativa assíncrona. A retenção do provedor não foi configurada nem presumida como zero. '
        'Conversas e tokens não entram no backup de estudos. A memória da interface é separada por usuário; sair limpa a tela. '
        'Interromper a espera local não garante cancelamento de processamento ou cobrança já iniciados no provedor.')
    deployment_description=(f'O projeto existente é **exatas-labs-tutor** (`ttgldhjpivfpbqwyugkp`). {gemini["deployment"]} '
        f'O estado da carga das **321 aulas e {content["chunks"]} trechos**, sua verificação remota e as etapas da troca de provedor constam de '
        '`review/tutor_activation_status.json`. A existência do projeto e de uma função anterior publicada não comprova a ativação Gemini. '
        'Preserve o projeto e as migrações já aplicadas.')
    activation_followup=(f'{gemini["pending"]} Estado do cliente: {gemini["client"]} '
        'A parte teórica, a consulta local ao material e os simuladores permanecem disponíveis. '
        'Os passos concretos estão em **Guia_Ativacao_Tutor_Supabase.md** e **Integracao_Gemini_Labs.md**.')
    live_verification=(f'{gemini["credential"]} {gemini["generation"]} {gemini["auth"]} {gemini["end_to_end"]} '
        'Cada etapa é registrada separadamente. A consulta de modelos, os testes locais e a saúde do projeto não demonstram, por si sós, '
        'que a pessoa autorizada conclui o login, entra na plataforma e obtém uma resposta pedagogicamente adequada.')
else:
    provider_description=('O servidor está configurado para o **Workspace Agent indicado pela equipe**, com execução assíncrona. '
        'O endpoint `/trigger` inicia o trabalho, e a consulta de status informa seu andamento; essa API não disponibiliza o texto final. '
        'Para recebê-lo na plataforma, foi implementada a ferramenta MCP própria `deliver_tutor_answer`, que precisa ser conectada ao agente. '
        'O texto passa por validação de formato e referências antes de aparecer ao aluno. A alternativa anterior com Responses API permanece no código, '
        'selecionável explicitamente; `store: false` aplica-se somente àquela alternativa, não ao Workspace Agent. '
        'As referências oficiais e o contrato estão em `Integracao_Agente_Labs.md`.')
    privacy_description=('As credenciais do agente e as chaves secretas do Supabase ficam no servidor. O HTML aceita exclusivamente a chave pública `sb_publishable_`. '
        'Os limites são 20 pedidos por hora e 100 por dia por aluno, com 2.000 por dia por projeto; são limites de chamadas, não um teto monetário. '
        'A nova tabela privada guarda temporariamente a dúvida, histórico limitado, trechos enviados, estado e resposta. A entrega expira em 30 minutos; '
        'registros com mais de 24 horas são limpos nas operações da aplicação, sem agendador de purga nesta versão. As execuções também existem no workspace do agente, '
        'cuja retenção não foi verificada. Conversas, pedidos e tokens não entram no backup do aluno. A memória da interface é separada por usuário; '
        'sair limpa a tela e interrompe o acompanhamento local, sem prometer cancelar a execução remota.')
    deployment_description=(f'O projeto **exatas-labs-tutor** (`ttgldhjpivfpbqwyugkp`), na região **sa-east-1**, já foi criado e está **ACTIVE_HEALTHY**. '
        f'A migração foi aplicada e a função **labs-tutor** está publicada, **ACTIVE**, versão **{function_version}**, com **verify_jwt=true**. '
        f'O estado final da carga das **321 aulas e {content["chunks"]} trechos** e sua verificação remota são registrados em `review/tutor_activation_status.json` '
        'e discriminados abaixo. Não é necessário criar outro projeto nem repetir a implantação inicial.')
    activation_followup=('Faltam cadastrar **WORKSPACE_AGENT_ACCESS_TOKEN** no servidor, conectar **deliver_tutor_answer** ao agente e configurar '
        '**SMTP/modelos de código por e-mail no Auth hospedado**, além da homologação integrada. O cliente continua com **enabled: false** até essa homologação. '
        'A parte teórica, a consulta local ao material e os simuladores permanecem disponíveis. Os passos concretos estão em '
        '**Guia_Ativacao_Tutor_Supabase.md** e **Instrucoes_Agente_Tutor.md**.')
    live_verification=('Não foi feita chamada a um modelo pago nem homologação integrada de **Auth, envio SMTP e resposta da IA**. '
        'A implantação e as consultas ao banco hospedado são verificações distintas desse fluxo completo. O estado de saúde do projeto e a ausência de avisos '
        'nos verificadores não demonstram, por si sós, que códigos de e-mail chegam aos alunos ou que as respostas são pedagogicamente adequadas.')
text=f'''# Teoria e tutor IA — Exatas + Labs

Entrega de 07/12/2026 · demonstração autoral para revisão da equipe

## O que funciona nesta versão

A biblioteca teórica está incorporada ao HTML e funciona sem servidor, login ou internet. Todos os **321 assuntos** têm uma aula própria, com objetivos, três seções explicativas, glossário, relações com suas condições, exemplo comentado, síntese, erro comum, conexões e fontes. A biblioteca contém **{content['sections']} seções principais** e **{section_word_count} palavras nessas seções**, além dos outros componentes. Esse volume descreve uma demonstração estruturada, não um curso completo transcrito dos livros.

| Disciplina | Aulas |
| --- | ---: |
{table}

No catálogo, o botão **Teoria** abre diretamente a aula. Dentro de cada Lab, as etapas são **Teoria**, **Experimente**, **Sobre o modelo**, **Exemplo resolvido**, **Pratique** e **Tutor IA**. A teoria é autossuficiente; o painel Sobre o modelo continua dedicado à interpretação da bancada. O índice interno, os pré-requisitos e as conexões levam às seções ou assuntos correspondentes.

A busca local encontra trechos dos 321 assuntos, com filtro pelo tema atual. A consulta ao material no painel do tutor usa essa mesma busca e aparece explicitamente como **sem IA**. Não há respostas fictícias atribuídas a um modelo.

As marcações de leitura são ações explícitas do aluno. Anotações e marcações ficam no registro do Lab e no backup JSON. Abrir uma aula ou marcar uma seção não cria horas, questões respondidas, aprovação ou domínio. A contagem das questões permanece em **1.047**; os exemplos apresentados na teoria reaproveitam, quando adequado, resoluções autorais já existentes sem adicionar um novo exercício ao banco.

## Base editorial e livros

Os livros orientam explicações autorais e referências por assunto. As nove obras/listas já analisadas foram mantidas como base documentada. A etapa acrescenta leitura dirigida de **Tópicos de Álgebra Elementar** e de **Poliedro Biologia — Livro 2, 2021**, com sumários, capítulos e páginas selecionadas conferidos. Cada um desses novos PDFs tem 400 páginas; isso não significa leitura integral de ambos. Há também reexames dirigidos de fontes anteriores, descritos nos relatórios.

O pacote inclui os mapas de fontes e as limitações de cobertura. As aulas que vão além dos materiais fornecidos indicam base anterior ou cobertura parcial/ausente, conforme a fonte. A mera presença de uma referência bibliográfica não certifica que toda a extensão do assunto esteja naquele livro. As imagens de páginas e os PDFs originais não são redistribuídos; o banco de conhecimento contém as aulas autorais e seus metadados de referência.

- Matemática: `review/theory_math_sources.md`.
- Física: `review/theory_physics_sources.md`.
- Química e Biologia: `review/theory_chem_bio_sources.md`.
- Revisão por assunto: `Matriz_Teoria_321.csv`.

## Como o tutor foi implementado

O conteúdo é dividido em **{content['chunks']} trechos identificados**. A mesma compilação gera o material do HTML, o JSON da biblioteca, o corpus de consulta e a carga SQL do Supabase. Um hash do corpus impede que uma versão antiga do HTML receba respostas baseadas silenciosamente em outra versão das aulas.

{auth_flow_description} A função `labs-tutor` valida o token no Supabase Auth, consulta os trechos publicados do assunto e solicita ao modelo uma explicação estruturada. Há três modos: conceito, pista e passo a passo. A resposta contém texto, etapas, uma pergunta de verificação e referências que abrem as seções reais da teoria. Se o conteúdo não sustenta a pergunta, o tutor deve pedir mais contexto; a implementação também rejeita IDs de fontes inexistentes e respostas de conteúdo sem referência.

A recuperação usa pesquisa textual em português e o assunto selecionado; não exige um serviço de embeddings. Ela não dá ao modelo acesso irrestrito aos PDFs, ao navegador, ao computador ou a comandos. A validação dos IDs de fonte não prova, por si só, que toda afirmação do modelo esteja correta: a qualidade pedagógica ainda exige avaliação real com o modelo escolhido.

{provider_description}

{privacy_description}

## Estado real da ativação

**{activation['summary']}**

{activation['detail']}

{deployment_description}

{site_summary}

{activation_followup}

## Verificação executada

| Camada | Evidência |
| --- | --- |
| Conteúdo | 321 IDs únicos, {content['sections']} seções, contratos, vínculos, fontes e conteúdo mínimo verificados. |
| Interface | {ui['passed']} grupos de testes com os scripts entregues; inclui todas as aulas, abas, teclado, busca, anotações, backup, troca de conta e cancelamento. |
| Função do tutor | {backend['passed']} testes de contrato e segurança com serviços HTTP substituídos por respostas controladas. |
| Banco local | {db['passed']} verificações executadas em PostgreSQL/WASM (PGlite), com migração e corpus reais; papéis de Auth preparados localmente. |
| Banco hospedado | {remote_database_summary} |
| Verificadores do Supabase | {remote_issues_summary} |
| Revisões independentes | {independent_backend_count} regressões de backend e {independent_frontend_count} de frontend aprovadas após correção dos cinco achados descritos abaixo. |
| Regressão | Os 321 Labs, seus controles e o banco de 1.047 questões passam novamente pela verificação do projeto. |

{live_verification}

Os testes de interface usam DOM determinístico e não comprovam aparência, comportamento de popups nativos ou compatibilidade de um navegador real. Não houve teste em navegador nesta etapa; a renderização local permanece bloqueada neste ambiente, e a equipe deve homologar o HTML em desktop e celular. O CSS contempla os temas claro/escuro, seis abas responsivas, foco visível e movimento reduzido, preservando a direção visual aprovada.

## Cinco achados independentes corrigidos

| Revisão | Achado | Correção e limite da evidência |
| --- | --- | --- |
| Backend | A resposta de abstenção ainda podia conservar uma pergunta de verificação sem apoio nos trechos. | A pergunta foi substituída por uma solicitação neutra de contexto; a regressão verifica que o texto sem sustentação não sobrevive. |
| Backend | Uma resposta 401 atrasada da conta anterior podia invalidar uma sessão nova. | A invalidação exige a mesma geração de sessão e o mesmo token do pedido; o caso com duas contas foi reproduzido localmente. Não foi observado vazamento entre contas. |
| Backend | Um código de e-mail inválido aparecia como indisponibilidade genérica do serviço. | A rota real de verificação de OTP é reconhecida e a mensagem orienta conferir ou reenviar o código. O serviço Auth foi substituído por respostas controladas no teste. |
| Frontend | A volta de uma página preservada no histórico do navegador podia deixar o tutor sem sessão válida e conservar uma conversa na tela. | A saída limpa os campos e cancela pedidos; o retorno remonta o painel quando necessário. Os eventos pagehide/pageshow foram exercitados em DOM determinístico, sem comprovação em navegador real. |
| Frontend | Um rascunho de pergunta ainda não enviada podia permanecer depois de sair da conta. | A saída ou troca de identidade limpa pergunta, consulta ao material e campos de autenticação. A regressão local verifica a limpeza do rascunho e da conversa. |

As evidências e os escopos estão em `review/theory_backend_independent_review.md`, `review/theory_backend_independent_validation.json`, `review/theory_frontend_independent_review.md` e `review/theory_frontend_independent_validation.json`. São revisões locais dos achados reproduzidos; não equivalem a uma certificação de toda a plataforma ou dos serviços hospedados.

## Errata de Pitot nas explicações anteriores

O assunto `t_114` tinha superfícies antigas que apresentavam a igualdade de Pitot apenas como condição necessária ou acrescentavam uma ressalva indevida de existência. As explicações foram alinhadas à aula: **para um quadrilátero convexo não degenerado, com lados consecutivos positivos a, b, c, d, existe uma circunferência inscrita se, e somente se, a + c = b + d**. A igualdade não determina uma única forma geométrica. As hipóteses de convexidade e não degenerescência fazem parte da afirmação.

A correção atualiza o resumo, o erro comum, a teoria da bancada, a fórmula explicada e o comentário textual do resultado. Os cálculos numéricos, os IDs, as alternativas e os gabaritos das questões permanecem preservados; o HTML original também permanece intacto. A evidência e as comparações estão em `review/theory_pitot_review.md`.

A referência é A. F. Beardon, *Pitot’s theorem, dynamic geometry and conics*, The Mathematical Gazette 105 (562), 2021, 52–60, DOI [10.1017/mag.2021.7](https://www.cambridge.org/core/journals/mathematical-gazette/article/abs/pitots-theorem-dynamic-geometry-and-conics/3E40A70B857EEEAAC5A6FDBAB4BF419B). Foi conferido o resumo público da publicação, sem alegação de leitura do artigo integral.

## Arquivos para continuidade

- `Biblioteca_Teorica_321.json`: 321 aulas completas, com fontes e conexões.
- `Base_Conhecimento_Tutor.json`: corpus estruturado, IDs e hashes dos trechos.
- `src/theory_*.json`: arquivos autorais por disciplina.
- `src/theory_core.js`, `src/theory_ui.js` e `src/theory.css`: busca, leitura e apresentação.
- `src/tutor_client.js` e `src/tutor_ui.js`: acesso e conversa na interface.
- `supabase/migrations/`: esquema, permissões, pesquisa e orçamento de chamadas.
- `supabase/functions/labs-tutor/`: função com validação e integração do modelo.
- `supabase/seed.sql`: carga reproduzível do corpus autoral.
- `src/THEORY_CONTRACT.md`: contrato editorial da teoria.
- `review/tutor_activation_status.json`: estado da implantação, da verificação remota e das pendências.
- `review/site_publication_status.json`: estado da publicação HTTPS e seu alcance de acesso.
- `review/theory_*_independent_review.md`: achados corrigidos e limites das revisões independentes.

HTML: `{build['sha256']}`. Corpus: `{book['corpusHash']}`.
'''
(ROOT/'Teoria_e_Tutor_IA_Entrega.md').write_text(newline='\n',data=text)
from build_workspace_agent_documents import build_agent_documents
guide = build_agent_documents(ROOT, activation, site, build, book)
(ROOT/'Guia_Ativacao_Tutor_Supabase.md').write_text(newline='\n',data=guide)
stream=io.StringIO();writer=csv.writer(stream,delimiter=';')
writer.writerow(['ID','Disciplina','Assunto','Título da aula','Seções','Palavras nas seções','Pré-requisitos','Conexões','Fontes e cobertura','Revisão da equipe'])
metrics={m['topicId']:m for m in content['topicChecks']}
for l in lessons:
    writer.writerow([l['topicId'],l['subject'],l['topicTitle'],l['title'],len(l['sections']),metrics[l['topicId']]['sectionWords'],', '.join(l['prerequisites']),'; '.join(c['topicId']+': '+c['reason'] for c in l['connections']),'; '.join(s['title']+' | '+s['coverage']+' | '+s.get('pages','') for s in l['sources']),'Pendente de homologação editorial da equipe'])
(ROOT/'Matriz_Teoria_321.csv').write_text(newline='\n',data='\ufeff'+stream.getvalue())
print(json.dumps({'documents':['Teoria_e_Tutor_IA_Entrega.md','Guia_Ativacao_Tutor_Supabase.md','Matriz_Teoria_321.csv'],'lessons':len(lessons),'chunks':content['chunks']},ensure_ascii=False))
