# Revisão do Roteiro, Simulados e apresentação dos Labs

Versão verificada para revisão da equipe · 07/12/2026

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
| Política do roteiro | 21 grupos aprovados |
| Resumo de atividade | 14 grupos aprovados |
| Integração das telas alteradas | 13 grupos aprovados |
| Revisão independente dos novos fluxos | 10 sondagens aprovadas |
| Núcleo de questões anterior | 17 grupos aprovados |
| Fluxos de questões anteriores | 21 grupos aprovados |
| Labs exercitados na regressão | 321 |

As evidências estão em `review/`. `python3 validar.py` recompila e executa o conjunto de testes. `node review/revision_independent_checks.js` repete as sondagens independentes sobre o HTML entregue.

Os testes usam Node.js e DOM determinístico com os scripts reais. O acesso de navegador para captura e inspeção visual permaneceu bloqueado. Assim, aparência renderizada, contraste efetivo e interação em dispositivos continuam como homologação da equipe. Nenhum serviço externo foi publicado para contornar esse bloqueio.

## Fontes da revisão e ferramentas

O HTML entregue anteriormente e seus módulos foram a base técnica. A rastreabilidade usa o modelo público de handoff do Codelit. A revisão segue divisão de trabalho, evidências e checagem independente; não é apresentada como execução do runtime SDLC, que não está configurado neste projeto. O fluxo de captura do Product Design não pôde ser concluído, e nenhum projeto Canva foi criado ou alterado para representar o HTML.

SHA-256 da versão anterior: `d4e451fc442d4e7bcdc63483d213ec22b8f8e03448d58bda9abbab7086a1545b`.

SHA-256 da versão revisada: `3102cc4604e93cdddcd858ef8478c6b537550f46f158f112c2153f2c379e3697`.
