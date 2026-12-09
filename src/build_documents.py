"""Produce release documentation from the verified build and authored content."""
from pathlib import Path
from collections import Counter
from datetime import datetime
import csv
import io
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((ROOT / name).read_text(encoding='utf-8'))

manifest = read('review/build_manifest.json')
theory = read('review/theory_content_validation.json')
activation = read('review/tutor_activation_status.json')
site = read('review/site_publication_status.json') if (ROOT / 'review/site_publication_status.json').exists() else {}
site_published = site.get('status') == 'succeeded'
site_url = next((site[k] for k in ['url', 'publicationUrl', 'publishedUrl', 'expectedUrl'] if site.get(k)), '') if site_published else ''
if site_published and not site_url.startswith('https://'):
    raise SystemExit('A publicação concluída precisa registrar uma URL HTTPS válida.')
site_summary = (
    f'A plataforma foi publicada em [{site_url}]({site_url}), inicialmente com acesso exclusivo do proprietário. '
    'Não foram enviados convites; esse acesso não significa disponibilização pública aos alunos. '
    'A origem está na lista explícita do backend; ALLOWED_ORIGINS é uma substituição opcional.'
) if site_published else (
    'O site foi registrado e sua publicação HTTPS está em andamento. O link só será apresentado após confirmação em review/site_publication_status.json; o acesso previsto é exclusivo do proprietário, sem convites enviados.'
)
origin_followup = '' if site_published else ' Concluir também a publicação HTTPS registrada e confirmar a origem no backend.'
if activation.get('provider') == 'gemini':
    from build_gemini_documents import gemini_state
    gemini = gemini_state(ROOT, activation)
    provider_document_rows = ('- `Integracao_Gemini_Labs.md`: fluxo Google Gemini, evidências de ativação e limites.\n'
        '- `Integracao_Agente_Labs.md`: alternativa anterior de Workspace Agent, com fluxo assíncrono e evidências históricas.\n'
        '- `Instrucoes_Agente_Tutor.md`: configuração opcional para a alternativa Workspace Agent.')
    provider_review = (f'A integração preparada usa Google Gemini. {gemini["provider_default"]} {gemini["server_provider"]} '
        f'{gemini["access_scope"]} {gemini["student_access"]} '
        f'{gemini["pending"]}{origin_followup} '
        f'Estado do cliente: {gemini["client"]} Consulte `Integracao_Gemini_Labs.md` para distinguir '
        'validação da chave, geração, publicação e homologação da conta autorizada. O registro de ativação descreve o estado observado.')
else:
    provider_document_rows = ('- `Integracao_Agente_Labs.md`: canal do agente, fluxo assíncrono, estados e evidências desta integração.\n'
        '- `Instrucoes_Agente_Tutor.md`: instruções prontas para configurar a entrega das respostas pelo agente.')
    provider_review = ('O canal do Workspace Agent indicado pelo usuário está configurado no código do servidor; '
        'faltam o token de acesso do agente, a conexão de sua ferramenta de entrega, SMTP e modelos OTP/Auth hospedados '
        f'e homologação integrada.{origin_followup} O cliente continua desabilitado para IA até essa conclusão. '
        'Consulte `Integracao_Agente_Labs.md` para distinguir programação, publicação e ativação.')
if manifest['draft']:
    raise SystemExit('Documentação de entrega exige uma construção final validada.')
summary = read('review/validation_summary.json')
if summary['build_manifest']['sha256'] != manifest['sha256']:
    raise SystemExit('A validação não corresponde ao HTML atual.')
topics = read('src/topics.json')
questions = read('Banco_Questoes_Exatas.json')['questions']
extensions = {x['topicId']: x for x in read('Catalogo_Ampliacoes_Labs.json')}
subject_counts = Counter(t['materia'] for t in topics)
# Release date supplied in the project conversation (America/Fortaleza).
date = datetime.strptime('2026-12-07', '%Y-%m-%d').strftime('%d/%m/%Y')
math = read('review/content_math_validation.json')
physics = read('review/content_physics_validation.json')
chemistry_biology = read('review/content_chem_bio_validation.json')
for name, value in [('Matemática', math), ('Física', physics), ('Química/Biologia', chemistry_biology)]:
    if value.get('status') not in ['passed', 'ok'] and value.get('passed') is not True:
        raise SystemExit('Conferir validação editorial: ' + name)
labs = summary['expanded_labs_validation']
core = summary['question_core_validation']
app = summary['application_validation']
route_checks = summary['study_route_core_validation']
activity_checks = summary['activity_insights_validation']
experience_checks = summary['study_experience_validation']
independent_revision = read('review/revision_independent_validation.json')
if independent_revision['sha256'] != manifest['sha256'] or independent_revision['status'] != 'passed':
    raise SystemExit('A revisão independente precisa corresponder ao HTML final.')
reference_checks = read('review/reference_design_validation.json')
if reference_checks['sha256'] != manifest['sha256'] or reference_checks['status'] != 'passed':
    raise SystemExit('A verificação do novo visual precisa corresponder ao HTML final.')
old_count = sum(q['id'].startswith('lab_') for q in questions)
new_choice = sum(q['id'].startswith('autor_') for q in questions)
numeric = sum(q['kind'] == 'numeric' for q in questions)

if activation.get('accessMode') == 'single_account' and activation.get('authMode') == 'magic_link':
    tutor_next_step = (
        'Manter o tutor restrito à única conta autorizada da equipe e o Site exclusivo do proprietário, '
        'preservando as evidências da conversa autenticada já homologada.'
        if activation.get('teamEndToEndTested') is True else
        'Concluir a homologação da única conta autorizada da equipe: confirmar o acesso legítimo por link do Supabase '
        'e receber uma resposta do tutor com referências no Site privado. O acesso ao Site pelo ChatGPT e a configuração '
        'do servidor não comprovam esse login nem a conversa completa. Manter o Site exclusivo do proprietário durante o teste.'
    )
    tutor_next_step += (' O modo da equipe usa o link padrão, sem configurar SMTP próprio ou modelos de código numérico; '
                        'o acesso de alunos permanece fora desta etapa.' + origin_followup)
else:
    tutor_next_step = ('Concluir a configuração do tutor no projeto Supabase **exatas-labs-tutor**, já criado, com migração '
                       'aplicada e função publicada: chave e modelo de IA, SMTP e modelos OTP/Auth hospedados. '
                       'Manter `enabled: false` até homologação.' + origin_followup)

table = '\n'.join(f'| {s} | {subject_counts[s]} | {manifest["bySubject"][s]} |' for s in subject_counts)
report = f'''# Exatas + Labs — Teoria, questões e tutor

Entrega para revisão da equipe · {date}

## Biblioteca teórica e tutor nesta versão

As **321 aulas teóricas** foram incorporadas ao HTML, com **{theory['sections']} seções principais**, glossário, relações, exemplos comentados, anotações, fontes e busca interna. A aula pode ser aberta diretamente no catálogo ou pela aba Teoria de cada Lab. A camada de teoria preserva as **1.047 questões** e os cálculos dos simuladores. As marcações de leitura não geram horas, acertos ou domínio.

O tutor foi programado com autenticação por e-mail, consulta ao corpus do Supabase, respostas vinculadas a trechos verificáveis e limites de uso. **{activation['summary']}** Os detalhes de conteúdo, verificação e ativação estão em **Teoria_e_Tutor_IA_Entrega.md** e **Guia_Ativacao_Tutor_Supabase.md**. A consulta local ao material funciona desde já, independentemente da ativação da IA.

{site_summary}

## Direção visual preservada

A referência pública https://www.enemwiki.com.br/ e sua área de questões foram inspecionadas no navegador. A plataforma adota navegação horizontal arredondada, superfícies claras, títulos maiores, cartões com cantos de 24 px, acentos roxos e fundos suaves em azul e lilás. A marca Exatas + Labs foi mantida. Anúncios, ofertas, urgência comercial e chamadas de cadastro da referência não foram incorporados.

A página inicial apresenta uma recomendação do Roteiro e contagens reais de questões e revisões. As ações levam diretamente às atividades existentes. O tema claro é usado quando não há preferência anterior; a escolha clara ou escura já salva permanece válida. O núcleo das questões, os algoritmos de recomendação e os cálculos científicos foram preservados. A errata de Pitot corrige explicações anteriores do assunto t_114 sem mudar resultados numéricos ou gabaritos, conforme descrito adiante. Os detalhes visuais e seus limites estão em **Revisao_Visual_Referencia.md**.

## Revisões anteriores preservadas

O ajuste anterior tratou o menu aberto **Foco**, os campos numéricos e as barras de ajuste dos Labs. Opções e campos seguem as cores do tema, e os trilhos das barras recebem aparência explícita para WebKit e Firefox. Naquela revisão, os quatro blocos JavaScript e a marcação funcional permaneceram idênticos ao anexo. Os controles numéricos conservam seus botões nativos, limites e passos. A confirmação visual do HTML gerado no navegador continua pendente.

O Roteiro passou a apresentar sugestões calculadas a partir de atividade, respostas e revisões. Foram retiradas as cinco fases fixas, suas durações e a prescrição universal de 70% de questões e 30% de teoria. Novas instalações começam com os 321 assuntos não iniciados e sem uma prova-alvo escolhida. Configurações e registros anteriores permanecem preservados.

A área Simulados apresenta um estado vazio para futuros simulados internos e acessos à prática já disponível. Foram retirados o cadastro de provas externas, o campo de data e os filtros de período. Registros antigos continuam no histórico e no backup; não foram inventadas provas ou datas de publicação.

Nos Labs, a faixa do catálogo e o trilho das etapas receberam fundo transparente, sem o painel branco contínuo. Foram harmonizadas as superfícies da bancada, o foco e a composição das abas em telas pequenas. A confirmação de que esses seletores correspondem exatamente à linha apontada pelo usuário depende de captura visual; esta etapa não obteve acesso de navegador.

O painel reconhece questões respondidas como atividade e as apresenta no histórico, sem converter respostas em horas. O documento **Revisao_Roteiro_Simulados_Design.md** registra as regras, os arquivos e os testes desta rodada.

## Resultado

A versão entregue mantém a identidade Exatas + Labs e integra uma área **Questões** ao painel, às trilhas por matéria e aos laboratórios. O HTML reúne **{manifest['expandedTopics']} assuntos ampliados** e **{len(questions):,} questões**. O conteúdo e o código necessários à execução estão no próprio arquivo; não há dependência de um serviço externo para resolver uma atividade ou ler sua explicação.

| Disciplina | Assuntos / Labs | Questões no banco |
| --- | ---: | ---: |
{table}
| **Total** | **{len(topics)}** | **{len(questions)}** |

O banco combina **{old_count} questões já presentes nos Labs**, **{new_choice} questões novas de alternativas** e **{numeric} questões novas de resposta numérica**. Isso representa {new_choice + numeric} atividades autorais acrescentadas. A mesma questão exibida no Lab e no banco possui um único ID; não é contada duas vezes nessa soma.

O arquivo de entrada continha 30 bancadas já aprofundadas. Portanto, a expansão restante é de **291**, pois 321 − 30 = 291. A referência a 281 na conversa não correspondia ao inventário efetivo do HTML. As quatro áreas são Matemática, Física, Química e Biologia; Humanas e Redação não fazem parte do catálogo.

## Experiência de estudo

A área Questões oferece busca por conceito ou enunciado, filtro por disciplina, assunto, nível e situação, favoritos e marcação para estudar. O aluno pode montar um treino de 5, 10, 20 ou 30 questões a partir da seleção, interrompê-lo e retomar de onde parou.

Cada atividade apresenta o problema, uma pista opcional, resposta por alternativas ou campo numérico, feedback e resolução em etapas. O rascunho permanece associado à questão. Os botões de acesso ao Lab e à trilha do assunto permitem testar uma ideia e continuar o estudo no mesmo ambiente. As referências continuam disponíveis como apoio; a explicação da atividade está dentro da plataforma.

Foram conferidos os enunciados antigos para uso fora do laboratório. **{manifest['questionsWithContext']} questões recebem um bloco de dados do cenário antes da resposta**, quando o texto original dependia do contexto visual ou de uma função definida no Lab. Os IDs, alternativas e gabaritos são preservados.

O design usa a paleta, a navegação e a tipografia do Observatório, com cores de disciplina, hierarquia entre enunciado e resolução, estados textuais de resposta, foco por teclado e composição adaptável a telas menores. A página inicial e os assuntos ganham entradas diretas para prática.

## Ampliação dos Labs

Os {len(topics)} assuntos compartilham seis etapas: **Teoria**, **Experimente**, **Sobre o modelo**, **Exemplo resolvido**, **Pratique** e **Tutor IA**. A aula autossuficiente e a consulta do tutor se integram à ampliação anterior, que acrescentou investigação com previsão, ação, observação e conclusão; explicação específica; dificuldade comum; fontes e questões autorais. As 291 perguntas legadas dos Labs que ainda não tinham a estrutura aprofundada recebem resolução completa.

As 30 bancadas iniciais conservam suas interações e representações próprias. As outras 291 reutilizam seus modelos científicos e desenhos existentes na nova estrutura. Quando não havia desenho próprio, a interface representa os resultados por cartões ou barras de grandezas comparáveis; quando há uma variável numérica adequada, pode oferecer amostragem de sensibilidade. Isso não significa que tenham sido desenhadas 321 simulações físicas independentes: modelos numéricos e exploradores qualitativos continuam explicitamente diferenciados pelas suas hipóteses e limites.

A comparação entre cenários, os controles, as missões e os atalhos de manipulação usam o mesmo estado do modelo. As missões guiadas indicam condições alcançáveis nos controles; não verificam uma explicação livre escrita pelo aluno. Os exemplos resolvidos e as perguntas trabalham dados próprios, que podem diferir da configuração atual da bancada.

## Automação do progresso

Uma primeira resposta incrementa os exercícios do assunto uma única vez e preserva seu acerto ou erro inicial. Uma revisão atualiza o histórico e a próxima data; não substitui a primeira resposta da trilha. Responder no Lab e depois no banco segue essa mesma regra. Uma tentativa errada cria uma entrada vinculada no caderno de erros; um acerto posterior a marca como revisada.

A fila de treino prioriza revisões vencidas, últimas respostas erradas e questões novas, mantendo os filtros. Dentro de cada prioridade, alterna as disciplinas disponíveis. Acertos em dias diferentes percorrem intervalos de 1, 3, 7, 14, 30, 60 e 90 dias. Repetir um acerto no mesmo dia não aumenta o intervalo. Erro ou uso de pista reinicia a sequência com revisão no dia seguinte. Essa é uma regra didática de agendamento, não um diagnóstico de domínio.

Questões não acrescentam horas fictícias. O cronômetro, o plano e os registros anteriores continuam com suas funções próprias. O banco, as notas, os favoritos e a sessão em andamento acompanham o backup da plataforma. A atualização reconhece os registros antigos dos Labs sem criar créditos extras.

## Materiais e rastreabilidade

Na expansão de questões, foram analisados individualmente dois volumes de Matemática, a apostila de Física 2 e a lista de conversão de unidades, além dos registros e recortes dos cinco PDFs usados nas primeiras bancadas. A etapa teórica acrescenta leitura dirigida de **Tópicos de Álgebra Elementar** e **Poliedro Biologia — Livro 2, 2021**, ambos com 400 páginas. Sumários, capítulos e páginas selecionadas foram examinados; isso não equivale a leitura integral dos livros extensos. O documento **Analise_dos_Livros_e_Cobertura.md** reúne os onze materiais, as páginas efetivamente examinadas, a aplicação didática e os limites de cada fonte, distinguindo os registros de cada etapa.

Nos registros da expansão de questões, os dois volumes de Matemática apoiam diretamente 65 assuntos, parcialmente 30 e não oferecem suporte específico localizado a 26. A apostila de Física 2 tem apoio direto para 16 assuntos, parcial para 25 e ausência de cobertura específica para 44. Essas contagens pertencem àquela análise de materiais; não descrevem a cobertura total da biblioteca teórica atual nem uma ausência automática de conteúdo no catálogo.

Em Química e Biologia, os mapas distinguem apoio de PDF local, seções registradas anteriormente e referência geral herdada. O novo **Poliedro Biologia — Livro 2, 2021** oferece cobertura direta para **12**, parcial para **37** e ausente para **13** dos 62 assuntos de Biologia. Todos os 62 têm aula autoral; assuntos fora do recorte do volume mantêm essa limitação explícita. Foram corrigidas no texto autoral inconsistências da fonte, como a atribuição da terminação da tradução a um tRNA de parada e a apresentação de mesossomos como organelas naturais. Os relatórios registram as fontes acadêmicas de conferência e o alcance das consultas. Os PDFs e imagens de páginas não foram copiados para o pacote da plataforma.

A análise encontrou problemas específicos em fontes, incluindo gabarito/conta de lentes na apostila de Física, divergência de dados na lista de conversões e uma definição restritiva de fração em Matemática Básica. As respostas novas foram conferidas independentemente; as inconsistências não foram usadas como gabarito da plataforma.

## Correções editoriais e revisões independentes desta etapa

A errata de **Pitot**, no assunto `t_114`, alinha as superfícies antigas à aula: para quadriláteros convexos não degenerados com lados consecutivos positivos a, b, c, d, a existência de circunferência inscrita equivale a a + c = b + d. A igualdade não determina uma forma única. A correção é textual; cálculos, IDs, alternativas e gabaritos continuam preservados. `review/theory_pitot_review.md` registra a comparação e a referência ao resumo público do artigo de A. F. Beardon, DOI 10.1017/mag.2021.7, sem alegar leitura do artigo integral.

As revisões independentes corrigiram **cinco achados**, com regressões locais aprovadas: três de backend (pergunta sem suporte mantida na abstenção, resposta 401 antiga invalidando uma nova sessão e mensagem incorreta para OTP inválido) e dois de frontend (retorno pelo histórico com painel inconsistente e rascunho preservado após sair da conta). As evidências estão em `review/theory_backend_independent_review.md` e `review/theory_frontend_independent_review.md`. O relatório **Teoria_e_Tutor_IA_Entrega.md** detalha cada correção, as verificações locais e hospedadas e seus limites. Não foi feita chamada ao modelo nem homologação integrada de Auth/SMTP, e não houve teste em navegador nesta etapa.

## Verificação executada

| Verificação | Resultado |
| --- | --- |
| Construção final | {manifest['expandedTopics']} extensões; {len(questions)} questões; sem avisos de lote incompleto |
| Correção, validação e estado das questões | {core['passed']} grupos de testes aprovados |
| Fluxos reais dos manipuladores da aplicação | {app['passed']} grupos aprovados, incluindo as 24 respostas numéricas |
| Política do roteiro adaptativo | {route_checks['passed']} grupos aprovados |
| Atividade real, deduplicação e dias de estudo | {activity_checks['passed']} grupos aprovados |
| Integração de Roteiro, Simulados e painel | {experience_checks['passed']} grupos aprovados |
| Sondagens independentes dos novos fluxos | {independent_revision['passed']} aprovadas |
| Atualização a partir do HTML anterior | Créditos, primeira resposta, horas e notas preservados nos casos de migração |
| Labs montados e exercitados | {labs['labs_passed']} |
| Estados científicos comparados com o modelo original | {labs['preserved_scientific_states']} |
| Missões guiadas da expansão com alvo atingível testado | {labs['reachable_guided_missions']} |
| Questões compartilhadas conferidas dentro dos Labs | {labs['shared_questions_checked']} |
| Gráficos conferidos estruturalmente | {labs['plots_checked']} |

Os relatórios editoriais registram ainda cálculos independentes, conferências simbólicas e validação de IDs, alternativas, resoluções, fontes e alinhamento entre roteiros e controles. Em Matemática há {math['numericChecks']['count']} verificações numéricas de questões novas e {math['symbolicAndBoundaryChecks']['count']} verificações simbólicas/de fronteira. Em Física há {physics['independentCalculationChecks']['newQuestions']} cálculos de questões novas e {physics['independentCalculationChecks']['numericWorkshop']} da oficina. Os registros de Química e Biologia estão individualizados nos respectivos relatórios.

Os testes de aplicação usam Node.js com um DOM determinístico e os scripts efetivamente gerados. **Não foi realizada homologação visual da página em navegador nesta etapa**; o ambiente de visualização bloqueou esse acesso. Esses testes não certificam layout, gesto real em dispositivo ou comportamento de leitores de tela. A equipe deve fazer essa homologação no ambiente em que distribuirá a plataforma.

## Próximos passos concretos da equipe

1. Abrir o HTML em um navegador e percorrer o fluxo Questões → resposta → resolução → Lab → trilha, em computador e celular.
2. Usar a matriz de 321 assuntos para distribuir a revisão editorial por disciplina, começando pelos tópicos com fonte parcial ou geral.
3. Revisar especialmente as hipóteses dos modelos avançados e os assuntos cujo título é mais amplo que o recorte implementado. Em Biologia, começar pelos 37 assuntos com cobertura parcial e pelos 13 fora do recorte do novo Livro 2, complementando as fontes quando necessário.
4. Usar o modelo JSON para acrescentar novas questões. Para conteúdos permanentes distribuídos a todos os alunos, incorporar o lote no projeto ou em uma futura API, mantendo IDs e política de versionamento.
5. {tutor_next_step} O progresso de estudo continua no navegador com backup manual; o banco hospedado do tutor não acrescenta sincronização automática de progresso entre dispositivos.

## Arquivos e integridade

O pacote inclui HTML final, fonte original preservada, módulos de implementação, conteúdo por disciplina, banco completo, modelo de importação, guia editorial, matriz de cobertura, testes e relatórios. `python3 validar.py` recompila e verifica a versão com Python e Node.js, sem bibliotecas externas para esse processo.

SHA-256 do HTML de entrada: `{manifest['source_sha256']}`.

SHA-256 do HTML entregue: `{manifest['sha256']}`.
'''
(ROOT / 'Relatorio_de_Entrega.md').write_text(newline='\n',data=report.replace(f'{len(questions):,}', f'{len(questions):,}'.replace(',', '.')), encoding='utf-8')

overview = '''# Análise dos livros e cobertura didática

## Como ler este documento

Este relatório reúne onze materiais fornecidos ao longo do projeto: cinco PDFs usados na base anterior, quatro materiais da expansão de questões e dois novos livros na etapa teórica (Álgebra Elementar e Biologia 2). A análise é individual e dirigida aos assuntos, controles e necessidades de estudo da plataforma. Extração integral de texto para localizar capítulos não equivale a leitura integral. A lista de conversões, com 15 páginas, foi lida por completo; os livros extensos foram examinados por estrutura e trechos identificados nas seções abaixo. Os registros da etapa teórica ao final distinguem novas leituras dirigidas, reexames e referências herdadas.

As referências de páginas usam a posição física do PDF, começando em 1, salvo indicação expressa de página impressa. Nenhum PDF ou scan faz parte do pacote do aluno. Os exercícios e as explicações acrescentados são autorais.

| Material | Páginas do PDF | Papel na plataforma |
| --- | ---: | --- |
| Matemática Básica, 2ª edição — Victor Lins | 481 | Fundamentos, algoritmos numéricos, frações e representação |
| TQM Ensino Fundamental — Roberto Ávila | 370 | Progressão da base, proporcionalidade e relações entre representações |
| Os Fundamentos da Física 1 — Ramalho, Nicolau e Toledo | 541 | Medidas, cinemática, gráficos e referenciais das primeiras bancadas |
| Poliedro Química — Coleção PV, arquivo identificado como 2021 | 392 | Estrutura, propriedades, transformações e recortes adicionais de cálculo químico |
| Poliedro MED 2025 — Química | 383 | Fundamentos de modelos atômicos, distribuição e matéria |
| Poliedro MED 2025 — Matemática | 456 | Conjuntos, funções, base algébrica, proporções e geometria plana |
| Poliedro MED 2025 — Matemática 2 | 407 | Logaritmos, módulo, sequências, álgebra linear e geometria analítica |
| Poliedro MED 2025 — Física 2 | 382 | Cinemática vetorial, dinâmica, circuitos e óptica |
| Lista de Exercícios — Conversão de Unidades | 15 | Estruturas quantitativas para a oficina autoral de 24 questões |
| Tópicos de Álgebra Elementar — Bruno Pedra, Ivan Monteiro e Alex Ricardo | 400 | Leitura dirigida para a nova biblioteca teórica de Matemática |
| Poliedro Biologia — Livro 2, 2021 | 400 | Leitura dirigida para a biblioteca teórica: 12 assuntos com cobertura direta, 37 parcial e 13 fora do recorte |

## Decisões editoriais comuns

A sequência usada na ampliação é previsão → alteração controlada → observação → explicação → aplicação. A resolução mostra as etapas que ligam os dados ao resultado, e os distratores identificam erros de raciocínio. Uma referência genérica a uma obra não é tratada como prova de que toda uma fórmula, dado experimental ou implementação numérica foi consultada nela.

Os volumes não cobrem todos os títulos do catálogo. Isso está documentado por assunto nos mapas JSON e nas matrizes CSV. A biblioteca teórica agora inclui o novo volume de Biologia; sua cobertura parcial ou ausente é distinguida das referências herdadas, que não são apresentadas como novas consultas. Os casos clínicos ou ambientais do currículo permanecem atividades escolares com hipóteses próprias.

Os quatro primeiros relatórios abaixo preservam os registros da expansão anterior de questões. Suas referências à indisponibilidade de um livro de Biologia descrevem somente aquela etapa; a situação atual é documentada no relatório teórico de Química e Biologia ao final. Esse histórico evita atribuir retroativamente ao novo volume leituras ou exercícios produzidos antes de sua chegada.

As seções seguintes preservam o detalhe das análises, incluindo capítulos, páginas examinadas e limites de cobertura.

---

'''
parts = ['analise_base_anterior.md', 'analise_matematica_livros.md', 'analise_fisica_livros.md', 'analise_quimica_biologia.md', 'theory_math_sources.md', 'theory_physics_sources.md', 'theory_chem_bio_sources.md']
(ROOT / 'Analise_dos_Livros_e_Cobertura.md').write_text(newline='\n',data=overview + '\n\n---\n\n'.join((ROOT / 'review' / name).read_text(encoding='utf-8') for name in parts), encoding='utf-8')

stream = io.StringIO(newline='')
writer = csv.writer(stream, delimiter=';')
writer.writerow(['ID', 'Disciplina', 'Assunto', 'Modulo', 'Nivel', 'Questoes_no_banco', 'Questoes_novas_alternativas', 'Questoes_numericas', 'Investigacao', 'Dificuldade_comum', 'Fontes_e_limites', 'Revisao_editorial'])
for t in topics:
    qs = [q for q in questions if q['topicId'] == t['id']]
    ext = extensions[t['id']]
    sources = ' | '.join(f'{s["title"]} — {s.get("pages", "")} [{s.get("coverage", "")}]. {s.get("note", "")}' for s in ext['sources'])
    row = [t['id'], t['materia'], t['topico'], t['modulo'], t['nivel'], len(qs), sum(q['id'].startswith('autor_') for q in qs), sum(q['kind']=='numeric' for q in qs), ext['investigation']['prediction'], ext['pitfall']['text'], sources, 'Revisão da equipe pendente']
    writer.writerow([("'"+v if isinstance(v,str) and v.startswith(('=', '+', '-', '@')) else v) for v in row])
(ROOT / 'Matriz_321_Assuntos.csv').write_text(newline='\n',data='\ufeff' + stream.getvalue(), encoding='utf-8')

readme = f'''# Exatas + Labs — Teoria, Questões e Tutor

Biblioteca teórica dos 321 assuntos · {date}

## Abrir a plataforma

{site_summary}

Baixe e abra `Exatas_Labs_Questoes_Integradas.html` em um navegador moderno. Não é necessário instalar um servidor para experimentar esta versão. O arquivo contém interface, imagens, modelos, explicações e {len(questions)} questões. Um visualizador de documentos pode não executar JavaScript; use o arquivo no navegador para interagir.

A área **Questões** aparece na navegação, no painel e nos assuntos. Cada Lab apresenta seis áreas: **Teoria**, **Experimente**, **Sobre o modelo**, **Exemplo resolvido**, **Pratique** e **Tutor IA**. O botão Teoria do catálogo abre diretamente a aula. A leitura, os exemplos, as anotações e a busca de trechos funcionam sem conexão.

**{activation['summary']}** A implantação e os requisitos restantes estão em `Guia_Ativacao_Tutor_Supabase.md`. A consulta local ao material permanece disponível e é identificada como sem IA.

O visual atual usa navegação horizontal, cartões arredondados e cores inspiradas na referência EnemWiki, sem blocos comerciais. O painel traz uma recomendação real do Roteiro. As correções dos menus e dos controles numéricos continuam incorporadas. Preferências de tema já salvas são respeitadas; novos acessos começam em tema claro.

Nesta revisão, **Roteiro de estudos** reúne sugestões adaptativas com motivos e acessos diretos às atividades. Novos alunos começam sem fases fixas, prova-alvo imposta ou assuntos marcados como estudados. A área **Simulados** informa que os simulados internos ainda não foram publicados; oferece acesso aos treinos em Questões e preserva registros antigos, sem cadastrar datas ou resultados externos.

## Dados do aluno

O progresso fica no armazenamento local do navegador, sob a mesma chave usada pelo HTML de entrada. Para transferir dados entre arquivos, navegadores ou dispositivos, exporte o backup JSON na versão anterior e importe-o na nova. O navegador pode associar arquivos locais a origens diferentes; não dependa apenas do nome do arquivo para transportar o progresso.

O backup inclui progresso do plano, Labs, marcações e anotações de leitura, questões, rascunhos, favoritos, lotes da equipe e treino em andamento. As respostas antigas dos Labs são reconhecidas sem duplicar os exercícios do assunto. A conversa do tutor e os tokens de acesso não entram no backup.

## Conteúdo

| Disciplina | Assuntos / Labs | Questões |
| --- | ---: | ---: |
{table}
| Total | {len(topics)} | {len(questions)} |

São {old_count} questões anteriores, {new_choice} novas questões de alternativas e {numeric} novas questões numéricas. Os 291 Labs restantes recebem a estrutura aprofundada; as 30 bancadas iniciais conservam suas interações próprias.

## Arquivos principais

- `Exatas_Labs_Questoes_Integradas.html`: aplicação completa.
- `Banco_Questoes_Exatas.json`: conteúdo canônico do banco incorporado.
- `Catalogo_Ampliacoes_Labs.json`: explicações, investigações, exemplos e referências por assunto.
- `Modelo_Questoes_Equipe.json`: exemplos válidos para importar questões complementares.
- `GUIA_EDITORIAL.md`: formato dos dados, regras de progresso e procedimento de ampliação.
- `Matriz_321_Assuntos.csv`: distribuição de revisão por assunto e fontes.
- `Analise_dos_Livros_e_Cobertura.md`: análise individual dos onze materiais, com limites e páginas consultadas.
- `Biblioteca_Teorica_321.json`: 321 aulas autorais, com fontes, relações e exemplos.
- `Base_Conhecimento_Tutor.json`: trechos usados na consulta e no tutor.
- `Teoria_e_Tutor_IA_Entrega.md`: conteúdo, verificação e estado real de ativação.
- `Guia_Ativacao_Tutor_Supabase.md`: implantação e configuração do tutor.
{provider_document_rows}
- `Matriz_Teoria_321.csv`: revisão editorial das aulas por assunto.
- `supabase/`: função, esquema SQL, carga e modelo de e-mail.
- `Relatorio_de_Entrega.md`: escopo implementado, validação e limites.
- `Revisao_Roteiro_Simulados_Design.md`: regras e evidências específicas da revisão de experiência.
- `Revisao_Visual_Referencia.md`: direção visual aplicada, preservação e testes da nova navegação.
- `src/`: fonte original preservada, módulos, dados e construção.
- `tests/` e `review/`: testes reproduzíveis e evidências.

## Construir e validar

Requisitos usados na verificação: Python 3.12 e Node.js 24. A construção do HTML e os testes da interface não dependem de bibliotecas de terceiros. O teste de SQL usa PGlite 0.6.2; a CLI Supabase foi fixada em 3.5.0. O pacote inclui lockfile. O HTML do aluno não precisa instalar essas dependências.

```bash
npm ci
python3 validar.py --database
node tests/check_reference_design.js
node review/revision_independent_checks.js
python3 tests/check_theory_preservation.py
python3 src/build_documents.py
python3 src/package_release.py
```

A sequência gera o HTML e verifica o estado, os fluxos da aplicação, a migração e os Labs; depois confere a nova navegação e os fluxos independentes. Os dois últimos comandos atualizam os documentos teóricos e gerais e criam o pacote com manifestos de integridade. Antes de gerar os documentos, confira os registros de ativação e publicação para retratar o estado hospedado real. A opção `--draft` em `validar.py` é apenas para lotes de conteúdo incompletos durante a edição.

As conferências editoriais adicionais ficam em `review/validate_math_content.py`, `review/validate_content_physics.py` e `review/validate_content_chem_bio.py`. A primeira usa SymPy; as outras usam a biblioteca padrão do Python. Os registros de leitura e os relatórios dessas conferências acompanham o pacote.

O arquivo `review/legacy_question_contexts.json` é um insumo da construção: preserva os dados de cenário acrescentados a 54 enunciados antigos. O manifesto de integridade do pacote registra tamanho e SHA-256 de cada arquivo distribuído.

O HTML de entrada foi preservado em `src/platform_observatorio_original.html`. Edite os módulos e os dados da nova camada e reconstrua a aplicação; evite manter alterações manuais apenas no HTML gerado.

## Revisão da equipe

O pacote inclui testes de lógica e eventos em Node.js com DOM determinístico. A homologação visual em navegador e a revisão pedagógica final devem ser feitas no ambiente da equipe. O projeto Supabase já existe. {provider_review} As hipóteses dos modelos e as lacunas de fontes estão documentadas. A leitura dirigida do novo Poliedro Biologia — Livro 2 apoia 12 assuntos diretamente e 37 parcialmente; 13 ficam fora de seu recorte, sem impedir as 62 aulas autorais existentes.
'''
(ROOT / 'README.md').write_text(newline='\n',data=readme, encoding='utf-8')
revision = f'''# Revisão do Roteiro, Simulados e apresentação dos Labs

Versão verificada para revisão da equipe · {date}

## Resultado

A plataforma conserva os 321 assuntos, os 321 Labs e as 1.047 questões. A revisão modifica a experiência e a política de recomendações; não altera o conteúdo científico do banco nem os algoritmos dos modelos dos Labs.

### Roteiro de estudos

O núcleo puro `study_route_core.js` calcula sugestões a partir de registros de questões e assuntos. A página não grava um plano nem muda status, horas ou respostas ao ser aberta. Os filtros são persistidos apenas quando o aluno os altera, e podem ser limpos sem modificar sua configuração geral.

Na ausência de histórico, a plataforma apresenta pontos de partida nas quatro disciplinas. Em seguida, considera revisões pendentes, respostas erradas, dificuldades registradas e estudo em andamento. Uma sugestão por disciplina em cada rodada evita que uma área com muitos registros esconda as demais. Cada cartão explica seu motivo e abre a atividade correspondente.

A progressão usa os níveis e a ordem do catálogo. O critério de prática suficiente exige pelo menos três questões distintas com últimas respostas conhecidas, acerto na meta configurada, datas de resposta válidas e próximas revisões ainda futuras, sem erros ou revisões pendentes no assunto. Esse critério permite novas sugestões sem marcar domínio; uma revisão vencida ou um novo erro volta a ter prioridade. Os casos de fronteira estão no núcleo e nos testes. É uma política de recomendação, não um diagnóstico de domínio ou um grafo científico de pré-requisitos.

Foram retiradas as fases com prazos fixos e a meta universal de 30% de teoria/70% de questões. O painel passa a mostrar a distribuição efetivamente registrada. Novos estados começam sem prova-alvo imposta e sem os quatro status demonstrativos “Estudando”; dados de alunos existentes são conservados.

### Simulados

Não há simulados internos publicados neste pacote. A página comunica essa situação, sem produzir um calendário ou prometer data de lançamento. O formulário de resultados externos foi retirado. Os botões conduzem ao banco geral, às disciplinas e ao Roteiro.

Os registros anteriores permanecem acessíveis em uma seção de histórico e continuam no backup, incluindo os dados originais. A interface atual não pede nem marca datas desses registros. Treinos em Questões continuam identificados como prática com feedback durante a resolução.

### Labs e apresentação

O complemento anterior definiu fundo e texto das opções do seletor **Foco** (`#headerProvaAlvo`), dos seletores do cronômetro e dos Labs. Os campos numéricos das duas famílias de Labs recebem as superfícies do tema e preservam os controles nativos de incremento. Os sliders mantêm seus eventos e recebem trilhos e indicadores próprios para WebKit e Firefox; em modo de cores forçadas, essa personalização é desativada. Naquela etapa não foram alterados JavaScript, marcação funcional ou conteúdo. A comparação histórica está em `review/native_controls_validation.json`. A camada visual mais recente e seu novo painel estão documentados em `Revisao_Visual_Referencia.md`.

`experience_polish.css` retira fundo e borda das faixas decorativas `.lab-visual-strip` e `.v-tabs`, preserva seus rótulos e ações e harmoniza as variáveis de superfície com o tema Observatório. Naquela revisão, as quatro abas passavam a duas colunas em telas pequenas; a camada teórica atual amplia a navegação para seis abas responsivas. O arquivo também estabelece foco visível, alvos de interação e tratamento de títulos compridos.

Nenhum eixo, curva, vetor ou desenho científico foi removido. Sem uma captura atual, esses dois seletores são alvos identificados no código; não foi confirmado visualmente que correspondem à linha exata citada pelo usuário.

### Painel e dados

`activity_insights.js` reúne tempo realmente registrado e questões praticadas. O mesmo exercício no log de crédito e no histórico da questão é contado uma vez por dia. Uma revisão em outro dia pode contar como atividade sem gerar um novo crédito curricular. Horas continuam vindo apenas dos registros de tempo.

As últimas vinte tentativas de cada questão são mantidas pelo núcleo existente. Dias antigos ausentes desse histórico e dos logs não são reconstruídos artificialmente. A última tentativa respeita o dia local salvo; registros legados sem timestamp não ganham uma data inventada.

## Validação

| Verificação | Resultado |
| --- | ---: |
| Política do roteiro | {route_checks['passed']} grupos aprovados |
| Resumo de atividade | {activity_checks['passed']} grupos aprovados |
| Integração das telas alteradas | {experience_checks['passed']} grupos aprovados |
| Revisão independente dos novos fluxos | {independent_revision['passed']} sondagens aprovadas |
| Núcleo de questões anterior | {core['passed']} grupos aprovados |
| Fluxos de questões anteriores | {app['passed']} grupos aprovados |
| Labs exercitados na regressão | {labs['labs_passed']} |

As evidências estão em `review/`. `python3 validar.py` recompila e executa o conjunto de testes. `node review/revision_independent_checks.js` repete as sondagens independentes sobre o HTML entregue.

Os testes usam Node.js e DOM determinístico com os scripts reais. O acesso de navegador para captura e inspeção visual permaneceu bloqueado. Assim, aparência renderizada, contraste efetivo e interação em dispositivos continuam como homologação da equipe. Nenhum serviço externo foi publicado para contornar esse bloqueio.

## Fontes da revisão e ferramentas

O HTML entregue anteriormente e seus módulos foram a base técnica. A rastreabilidade usa o modelo público de handoff do Codelit. A revisão segue divisão de trabalho, evidências e checagem independente; não é apresentada como execução do runtime SDLC, que não está configurado neste projeto. O fluxo de captura do Product Design não pôde ser concluído, e nenhum projeto Canva foi criado ou alterado para representar o HTML.

SHA-256 da versão anterior: `d4e451fc442d4e7bcdc63483d213ec22b8f8e03448d58bda9abbab7086a1545b`.

SHA-256 da versão revisada: `{manifest['sha256']}`.
'''
(ROOT / 'Revisao_Roteiro_Simulados_Design.md').write_text(newline='\n',data=revision, encoding='utf-8')
visual_revision = f'''# Revisão visual — Exatas + Labs

Versão para a equipe · {date}

## Direção aplicada

A referência fornecida foi [EnemWiki](https://www.enemwiki.com.br/), incluindo sua [área de questões](https://www.enemwiki.com.br/questoes). Essas duas páginas públicas foram abertas no navegador. O anúncio da página inicial foi fechado para inspecionar o conteúdo. Foram observados navegação horizontal em cápsula, superfícies claras, títulos grandes, cartões arredondados e fundos suaves em azul e lilás. Os tokens e a origem dessa inspeção estão em `review/reference_design_source.json`.

A adaptação mantém o nome Exatas + Labs e as funções da plataforma. Não incorpora marca, fotografias, ilustrações, publicidade, ofertas ou chamadas de cadastro da referência. Os recursos visuais das disciplinas já pertencentes ao projeto foram mantidos.

| Área | Alteração |
| --- | --- |
| Navegação | As onze áreas passam para uma barra horizontal arredondada, com rolagem em telas estreitas. |
| Cabeçalho | Marca, busca, Foco, cronômetro, tema e backup continuam disponíveis. |
| Página inicial | Apresentação clara, recomendação calculada pelo Roteiro, contagens reais e ações para estudar. |
| Questões | Filtros em cartão, enunciados com mais espaço, alternativas arredondadas e resolução legível. |
| Labs | Catálogo e bancadas harmonizados, mantendo desenhos, modelos, parâmetros e controles. |
| Matérias, Roteiro e Plano | Cabeçalhos, módulos e cartões seguem a mesma linguagem. |
| Simulados | Estado vazio dos simulados internos preservado, sem calendário comercial ou oferta fictícia. |

## Cores e temas

O tema claro usa fundo `#f5f7fb`, texto `#131820`, campos `#edf1f6`, bordas `#dde3eb` e ação roxa `#6d28d9`. Cartões usam cantos de 24 px, com ajustes para telas pequenas. O tema escuro tem cores equivalentes. A preferência já salva é respeitada; somente um acesso sem preferência começa em tema claro.

Os menus e os campos numéricos conservam as correções anteriores. Barras, botões, teclado, foco visível, redução de movimento e modo de cores forçadas foram considerados no CSS. Isso não equivale a uma certificação de acessibilidade.

## Comportamento e conteúdo

Os **321 assuntos e 1.047 questões** foram conservados. Na etapa visual, três dos quatro blocos JavaScript foram preservados e o quarto recebeu a nova página inicial. A versão atual acrescenta a biblioteca teórica, o tutor, as novas abas e o suporte de leitura no backup; portanto, não se afirma identidade dos quatro blocos nesta entrega. O registro científico original, o banco canônico de questões e os arquivos anteriores de conteúdo permanecem idênticos à base. A comparação atual está em `review/reference_preservation_validation.json`.

A recomendação inicial usa a mesma política já aplicada no Roteiro. O aluno pode seguir a sugestão ou escolher outro caminho. Abrir a página não cria uma tentativa, horas ou domínio. As contagens vêm do banco real, incluindo questões da equipe importadas pelo mecanismo existente.

## Verificação

O teste dirigido aprovou **{reference_checks['passed']} grupos**: navegação real pelas onze áreas, ações da página inicial, atualização após responder questão, busca, tema salvo, Foco, cronômetro através da navegação e backup. Os testes anteriores de integração e a regressão dos **{labs['labs_passed']} Labs** também passaram. As evidências e os comandos reproduzíveis estão no pacote.

**Limite visual:** foi possível inspecionar a referência pública, mas o HTML local continua sujeito ao bloqueio de renderização já identificado nesta sessão. A aparência final, a rolagem e os popups do sistema precisam ser homologados no navegador da equipe. Nenhum contorno desse bloqueio foi usado. Os testes executam os scripts reais em um DOM determinístico; não produzem capturas da aplicação.

## Arquivos de implementação

- `src/reference_shell.css`: paleta, cabeçalho, navegação e superfícies compartilhadas.
- `src/reference_learning.css`: páginas e componentes de estudo.
- `src/reference_home.css` e `src/reference_home.js`: página inicial e recomendação.
- `tests/check_reference_design.js`: verificações dirigidas dos controles reais.

SHA-256 do HTML entregue: `{manifest['sha256']}`.
'''
(ROOT / 'Revisao_Visual_Referencia.md').write_text(newline='\n',data=visual_revision, encoding='utf-8')
print(json.dumps({'documents':['Relatorio_de_Entrega.md','Revisao_Roteiro_Simulados_Design.md','Revisao_Visual_Referencia.md','Analise_dos_Livros_e_Cobertura.md','Matriz_321_Assuntos.csv','README.md'],'topics':len(topics),'questions':len(questions)}, ensure_ascii=False))
subprocess.run([sys.executable,str(ROOT/'src/build_theory_documents.py')],check=True)
