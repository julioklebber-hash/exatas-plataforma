# Teoria de Química e Biologia — fontes e revisão editorial

## O que foi implementado

Foram escritas **115 aulas teóricas**, correspondentes aos **53 assuntos de Química** e **62 de Biologia**, sem alterar os IDs canônicos, o banco de questões ou os algoritmos dos simuladores. As três seções de desenvolvimento somam **25,562 palavras autorais**; a menor aula tem 210 palavras nessas seções. Cada registro também contém apresentação, dois objetivos, glossário, exemplo comentado, dificuldade comum, síntese e uma conexão real com outro assunto.

As aulas são independentes dos controles dos simuladores. Relações simbólicas explicitam variáveis e hipóteses; temas descritivos não receberam equações artificiais. Exemplos reaproveitam problemas e passos autorais já validados na etapa anterior, sem criar novas questões ou créditos de progresso.

## Livros tratados separadamente

| Obra | Procedimento nesta ampliação | Limite de atribuição |
| --- | --- | --- |
| Poliedro — Química, Coleção PV, 2021 (392 páginas no registro anterior) | Reutilização das referências e páginas registradas em `chemistry_biology_source_map.json` e no conteúdo existente. | Não foi alegada nova leitura integral. Os tópicos avançados continuam identificados como base existente quando o PDF não oferece cobertura demonstrada. |
| Poliedro MED 2025 — Química (383 páginas no registro anterior) | Mesmo tratamento de proveniência: explicações e fontes anteriores preservadas, com desenvolvimento autoral adicional. | Uma referência herdada não foi convertida em nova consulta. |
| Poliedro — Biologia, Livro 2, Coleção PV, 2021 | Nova análise do sumário, metadados e recortes de capítulos, com inspeção visual de quatro páginas. | Cobertura do volume: 12 assuntos diretos, 37 parciais e 13 sem cobertura direta identificada. Isso não significa que apenas 49 aulas existam: todos os 62 assuntos têm aula, com as lacunas da fonte declaradas. |

### Identificação do novo volume

O expediente identifica autoria de **Elias Avancini de Brito**, edição **2021**, ISBN **978-65-5613-102-3**. O PDF possui **400 páginas**, texto extraível e sumário navegável. Não foi necessário OCR integral. O livro contém três frentes: bioquímica/célula; ambiente e diversidade de microrganismos/plantas; fisiologia comparada, verminoses, cordados e sistemas digestório, respiratório e circulatório.

A leitura foi **dirigida**, com recortes para verificar conceitos e cobertura. Não se afirma leitura completa das 400 páginas. A paginação indicada nas fontes é a página física do PDF, começando em 1. Nas quatro páginas renderizadas, o número impresso coincidiu; essa coincidência não foi presumida para os demais livros.

**Páginas com recortes textuais consultados:** 1, 2, 3, 4, 7, 8, 9, 10, 11, 12, 20, 21, 22, 24, 25, 26, 44, 46, 47, 48, 49, 50, 76, 90, 91, 92, 94, 108, 117, 119, 123, 128, 158, 160, 176, 177, 196, 197, 198, 199, 214, 215, 222, 223, 224, 234, 235, 244, 245, 247, 248, 249, 250, 269, 286, 326, 327, 329, 331, 348, 349, 350, 360, 361, 362, 365.

**Páginas inspecionadas visualmente:** 48 (metabolismo e quimiossíntese), 108 (envoltórios e membrana), 215 (alternância de gerações) e 348 (trocas gasosas e vias respiratórias).

## Correções e escolhas editoriais

Os livros foram usados como referência editorial, sem tratar cada frase como dado validado. Os seguintes pontos foram identificados nos recortes:

| Página do PDF | Achado | Tratamento na aula |
| --- | --- | --- |
| 26 | Terminação da tradução atribuída a um RNAt de parada. | A aula t_273 explica fatores de liberação, com verificação em pesquisa estrutural original. |
| 47 e 158 | Mesossomos apresentados como estruturas respiratórias naturais. | Aulas t_266 e t_290 não reproduzem essa descrição; usam membranas e registram a evidência de artefato de preparação. |
| 46 | Contagem de CO₂ contraditória entre trechos sobre duas voltas do ciclo. | Não foi reutilizada a contagem conflitante; a aula explica o processo sem incorporar esse erro. |
| 48 | Trecho atribui metabolismo metanogênico a bactérias. | t_290 distingue arqueias metanogênicas e produção incidental de metano por outros processos. |
| 108 | Ausência de colesterol fora de animais afirmada de modo absoluto. | Generalização não reproduzida; pesquisa sobre biossíntese vegetal foi consultada. |
| 222 | Sobrevivência de briófitas em condições secas tratada como impossibilidade absoluta. | t_293 reconhece diversidade e tolerância à dessecação em determinados grupos. |

Verificações pontuais externas: [Ebersold e colaboradores, 1981](https://pubmed.ncbi.nlm.nih.gov/6796029/), [Brown e colaboradores, 2015](https://pubmed.ncbi.nlm.nih.gov/26245381/), [Garcia e colaboradores, 2022](https://pubmed.ncbi.nlm.nih.gov/35759872/) e [biossíntese de colesterol em plantas](https://pubmed.ncbi.nlm.nih.gov/28005066/). Foram consultados resumos/registros acadêmicos, sem alegar leitura integral desses artigos. O artigo de Garcia é revisão; os demais registros citados são pesquisas originais.

## Mapa por assunto do novo volume de Biologia

Direta significa que o tema central aparece no recorte consultado; não significa cobertura integral de cada detalhe da aula. Parcial indica apoio limitado, e Ausente indica que não foi identificada cobertura direta suficiente. As explicações autorais continuam disponíveis em todos os casos.

| ID | Assunto | Cobertura | Páginas PDF consultadas | Limite |
| --- | --- | --- | --- | --- |
| t_260 | Origem da vida e níveis de organização | Parcial | 76 | Origem e hipóteses; os níveis de organização foram desenvolvidos autoralmente a partir da base anterior. |
| t_261 | Composição química da célula | Parcial | 7, 8, 9, 10, 20 | Proteínas e ácidos nucleicos; não é uma cobertura integral de todos os componentes celulares. |
| t_262 | Membrana plasmática e transporte | Parcial | 108 | Estrutura de envoltórios e membrana; transporte, tonicidade e gradientes foram ampliados a partir da base conceitual anterior. |
| t_263 | Organelas celulares | Direta | 90, 91, 92, 94 | Compartimentos, endomembranas, citoesqueleto e endossimbiose; síntese própria com limites das representações. |
| t_264 | Núcleo, cromossomos e ciclo celular | Parcial | 20, 22, 94 | Material genético, replicação e participação de microtúbulos; ciclo e pontos de controle não são tratados integralmente nesse recorte. |
| t_265 | Mitose e meiose | Parcial | 214, 215 | Comparação entre divisões e ciclos reprodutivos; as etapas celulares foram desenvolvidas com a base autoral anterior. |
| t_266 | Metabolismo energético: respiração e fermentação | Direta | 44, 46, 47, 48 | Bioenergética e metabolismo; as referências históricas a mesossomos e uma contagem contraditória de CO₂ não foram reproduzidas. |
| t_267 | Fotossíntese e quimiossíntese | Direta | 48, 49, 50 | Fotossíntese, fixação de carbono, quimiossíntese e fatores limitantes; explicação autoral distingue grupos e hipóteses. |
| t_268 | Primeira e segunda leis de Mendel | Ausente | — | O sumário deste volume não contém o tratamento de genética mendeliana necessário à aula; preservada a base autoral anterior. |
| t_269 | Heredograma e probabilidade em genética | Ausente | — | Heredogramas e probabilidades condicionais não foram encontrados no escopo dos capítulos selecionados; não se atribuem páginas do volume ao tema. |
| t_270 | Interações gênicas e herança quantitativa | Ausente | — | Interações gênicas e genética quantitativa não são cobertas diretamente pelo recorte do volume; conteúdo autoral de continuidade. |
| t_271 | Sistema ABO, Rh e herança ligada ao sexo | Ausente | — | ABO, Rh e herança ligada ao sexo não possuem cobertura direta identificada neste volume. |
| t_272 | Linkage e mapeamento genético | Ausente | — | Linkage e mapeamento genético não possuem capítulo pertinente no sumário deste volume. |
| t_273 | DNA, RNA, replicação e síntese de proteínas | Direta | 20, 21, 22, 24, 25, 26 | Ácidos nucleicos, replicação, código e tradução. A apresentação de RNAt de término no PDF26 foi rejeitada na síntese autoral. |
| t_274 | Mutações e doenças genéticas | Parcial | 9, 24 | Relação entre sequência, proteína e alteração de bases; não cobre toda classificação de mutações e doenças genéticas. |
| t_275 | Biotecnologia: engenharia genética, clonagem, transgênicos, CRISPR | Parcial | 24, 160 | Exemplo conceitual de expressão heteróloga; clonagem e CRISPR não têm cobertura suficiente no volume e usam a base autoral anterior. |
| t_276 | Teorias evolutivas: Lamarck e Darwin | Ausente | — | O capítulo sobre origem da vida não substitui um tratamento histórico de Lamarck e Darwin; não se atribuiu cobertura indevida. |
| t_277 | Teoria sintética e seleção natural | Ausente | — | Teoria sintética e mecanismos populacionais não são desenvolvidos no recorte deste volume. |
| t_278 | Especiação e isolamento reprodutivo | Ausente | — | Não foi identificado tratamento direto de especiação e barreiras reprodutivas nos capítulos do volume. |
| t_279 | Genética de populações (Hardy-Weinberg) | Ausente | — | Hardy–Weinberg e cálculo de frequências não constam do recorte temático deste volume. |
| t_280 | Evidências da evolução e origem do ser humano | Parcial | 90 | Endossimbiose fornece um exemplo de evidência evolutiva; evolução humana e conjunto de evidências usam a base anterior. |
| t_281 | Conceitos: população, comunidade e ecossistema | Parcial | 123, 128 | Comunidade aquática e recuperação de ecossistemas oferecem contexto; definições e escalas foram sistematizadas autoralmente. |
| t_282 | Cadeias e teias alimentares; pirâmides | Parcial | 123 | Produtores, consumidores e decompositores em comunidade aquática; pirâmides quantitativas não são cobertas integralmente. |
| t_283 | Ciclos biogeoquímicos | Parcial | 48, 160 | Metabolismos ligados a transformações do nitrogênio; não há cobertura integral dos ciclos de carbono e fósforo no recorte. |
| t_284 | Relações ecológicas | Parcial | 119, 198 | Competição em invasões, micorrizas e liquens; outras relações e dependência de contexto são ampliação autoral. |
| t_285 | Sucessão ecológica e biomas brasileiros | Parcial | 128 | Recuperação de ecossistemas; sucessão e conjunto de biomas brasileiros não são cobertos integralmente. |
| t_286 | Dinâmica de populações | Ausente | — | Menções qualitativas a crescimento não constituem cobertura dos modelos exponencial e logístico; base autoral anterior mantida. |
| t_287 | Impactos ambientais e sustentabilidade | Direta | 117, 119, 123, 128 | Desmatamento, fragmentação, espécies introduzidas, eutrofização e recuperação. Índices quantitativos de diversidade vêm da base anterior. |
| t_288 | Taxonomia e sistemática filogenética | Parcial | 196, 214, 286 | Comparações de grupos e observação sobre agrupamentos não naturais; cladogramas e critérios de leitura foram ampliados autoralmente. |
| t_289 | Vírus | Direta | 176, 177 | Estrutura, dependência celular e ciclos de bacteriófagos; não são reproduzidas listas clínicas ou afirmações universais do volume. |
| t_290 | Bactérias e arqueias | Direta | 158, 160 | Procariontes e funções ecológicas. A redação foi corrigida quanto a mesossomos e evita confundir arqueias com bactérias. |
| t_291 | Protistas e protozoários | Parcial | 196, 199 | Diversidade de protistas e algas; o próprio volume remete protozoários a outro livro, não fornecendo tratamento completo. |
| t_292 | Fungos | Direta | 196, 197, 198 | Organização, nutrição e papéis ecológicos dos fungos; redação própria com distinções entre grupos. |
| t_293 | Algas e plantas: briófitas e pteridófitas | Direta | 198, 199, 214, 215, 222, 223, 224 | Algas, ciclos, briófitas e plantas vasculares sem sementes; generalizações absolutas do texto foram evitadas. |
| t_294 | Gimnospermas e angiospermas | Parcial | 214, 215, 234, 235 | Gimnospermas e ciclo geral vegetal são diretos; angiospermas e dupla fecundação não recebem cobertura completa nesse volume. |
| t_295 | Poríferos, cnidários e platelmintos | Parcial | 244, 247 | Fisiologia de cnidários e comparação animal; poríferos e todos os caracteres dos platelmintos não são cobertos integralmente. |
| t_296 | Nematódeos, anelídeos e moluscos | Parcial | 248, 249, 250 | Comparação de nematódeos e anelídeos; a aula amplia a organização de moluscos a partir da base anterior. |
| t_297 | Artrópodes | Parcial | 244, 245 | Visão comparada de sistemas e exoesqueleto; classificação, ecdise e metamorfose não são integralmente tratadas nos recortes. |
| t_298 | Equinodermos e cordados | Parcial | 286, 362 | Características de cordados e circulação comparada; equinodermos e filogenia completa usam a base autoral anterior. |
| t_299 | Digestão e nutrição | Direta | 326, 327, 329, 331 | Órgãos, digestão, absorção e vitaminas; simplificações de mecanismos de absorção não foram copiadas literalmente. |
| t_300 | Sistema respiratório | Direta | 348, 349, 350 | Vias, alvéolos, ventilação e controle; a relação quantitativa de espaço morto já pertencia à base autoral. |
| t_301 | Sistema circulatório e sangue | Direta | 360, 361, 362 | Componentes, vasos e circulação comparada; o débito e suas hipóteses foram sistematizados na aula autoral. |
| t_302 | Sistema excretor e homeostase | Parcial | 244, 248, 250 | Excreção e comparação entre grupos; néfron humano, ADH e aldosterona não têm desenvolvimento integral no recorte. |
| t_303 | Sistema nervoso | Parcial | 245 | Controle nervoso e organização geral; circuitos, glia e integração foram ampliados com base no conteúdo anterior. |
| t_304 | Sistema endócrino | Parcial | 245 | Introdução ao controle endócrino; eixos, receptores e feedback não são cobertos integralmente. |
| t_305 | Sistema imunológico: vacinas e soros | Parcial | 9, 348, 360 | Proteínas de defesa, tecidos linfoides e células sanguíneas; vacinas, soros e resposta adaptativa não recebem cobertura completa. |
| t_306 | Sistema locomotor e sensorial | Parcial | 244, 245 | Suporte, músculos e coordenação geral; contração e sistemas sensoriais são ampliação autoral. |
| t_307 | Reprodução humana e métodos contraceptivos | Ausente | — | Não há cobertura direta suficiente de reprodução humana e contracepção nos capítulos deste volume. |
| t_308 | Embriologia e anexos embrionários | Parcial | 214, 215, 286 | Ciclos reprodutivos e organização de embriões cordados; anexos embrionários e desenvolvimento humano não são integrais no recorte. |
| t_309 | Histologia animal | Parcial | 329, 349, 360 | Exemplos de epitélio intestinal, respiratório e sangue; não substituem um capítulo completo de histologia. |
| t_310 | Histologia vegetal e morfologia | Parcial | 108, 222 | Parede celular e organização de órgãos vegetais; meristemas e histologia completa são ampliação autoral. |
| t_311 | Fisiologia vegetal: transporte de seiva e hormônios | Parcial | 222 | Contexto de condução em plantas vasculares; coesão–tensão, fonte–dreno e hormônios não têm tratamento completo no recorte. |
| t_312 | Reprodução das angiospermas: flor, fruto e semente | Parcial | 214, 215, 235 | Ciclo vegetal e heterosporia; flor, fruto e dupla fecundação das angiospermas não são integralmente cobertos. |
| t_313 | Doenças causadas por vírus e bactérias | Parcial | 160, 176, 177 | Agentes e exemplos de transmissão; não é revisão clínica nem atualização epidemiológica ou de prevenção. |
| t_314 | Parasitoses: protozoários e verminoses | Parcial | 269 | Teníase, cisticercose e esquistossomose; protozooses e todo o conjunto de verminoses não foram reconsultados integralmente. |
| t_315 | Saúde pública e saneamento básico | Parcial | 123, 128 | Esgoto, impactos e recuperação; indicadores de saúde pública e sistemas de saneamento foram ampliados autoralmente. |
| t_316 | Bioquímica: enzimas e cinética enzimática | Parcial | 10, 11 | Catálise, pH, temperatura e saturação; Michaelis–Menten e inibição competitiva quantitativa não estão integralmente desenvolvidos. |
| t_317 | Regulação gênica e epigenética | Parcial | 9, 24 | Relação DNA–RNA–proteína; regulação avançada e epigenética não têm cobertura suficiente no volume. |
| t_318 | Genética de populações avançada e filogenia molecular | Ausente | — | Tamanho efetivo, desequilíbrio de ligação e filogenia molecular avançada não são cobertos pelo volume. |
| t_319 | Fisiologia comparada e adaptação | Parcial | 244, 245, 247, 248, 249, 250, 362 | Fisiologia comparada e estratégias de transporte e excreção; termorregulação e compromissos foram ampliados autoralmente. |
| t_320 | Neurofisiologia: potencial de ação e sinapse | Parcial | 245 | Neurônios e sinais em visão geral; canais, potenciais e integração sináptica não são desenvolvidos no recorte. |
| t_321 | Ecologia avançada: nichos e modelos populacionais | Ausente | — | Menções a competição ambiental não constituem cobertura dos modelos quantitativos de nicho e competição; base anterior preservada. |

## Validação e arquivos

- `src/theory_chem_bio.json`: 115 registros completos, IDs t_207 a t_321.
- `review/theory_chem_bio_author.py`: redação estruturada e exportação reproduzível, sem dependência dos PDFs para gerar as aulas.
- `review/theory_chem_bio_validation.json`: contagens, mínimos de texto, integridade de IDs, exemplos e hash do conteúdo.
- `review/theory_chem_bio_source_evidence.json`: metadados, páginas consultadas, mapa de cobertura e achados editoriais.

A validação confirmou a cobertura de todos os 115 IDs, três seções por aula, pelo menos dois objetivos e dois termos, três sínteses e exemplos com pelo menos dois passos. Pré-requisitos e conexões apontam a IDs existentes, sem autorreferência. As três seções iniciais são distintas entre os assuntos; não há preenchimento por um mesmo parágrafo renomeado.

Esta é uma demonstração editorial extensa, sujeita à revisão final da equipe. A validação estrutural e a leitura dirigida não equivalem a uma avaliação independente completa de todas as afirmações. Nenhum PDF, imagem de página ou transcrição extensa integra a biblioteca de aulas. Para o tutor, a base recomendada é o conteúdo autoral com suas fontes e limites, em vez de texto bruto dos livros sem revisão.

**Materiais temporários de inspeção:** `theory_chem_bio_book_pages.txt`, `theory_chem_bio_page_*.png` e metadados locais de extração não devem ser incluídos no pacote distribuído da plataforma.
