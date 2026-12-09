# Auditoria de Química e Biologia — ampliação dos Labs e área Questões

## Resultado principal

Há **115 assuntos existentes: 53 de Química e 62 de Biologia**. É possível ampliar as explicações, investigações guiadas e questões usando os modelos já implementados, suas condições e casos autorais. Isso não equivale a anunciar cobertura integral dos títulos nem uma base bibliográfica nova para todas as áreas. **Não foi fornecido livro de Biologia.** A Biologia tem referências OpenStax declaradas no legado e algumas seções registradas, que precisam ser identificadas como base existente.

O código contém 58 modelos e 57 exploradores comparativos A/B, 60 funções de desenho próprio e 8 de gráfico; um assunto possui ambos. Os exploradores usam majoritariamente o mesmo desenho de cartões, embora suas tabelas e explicações sejam específicas. Os 115 registros têm uma questão legada. Química t_207–t_216 também possui uma versão visual ampliada, com aulas, missões e três questões por assunto. Esses números descrevem arquivos consultados, não uma soma de itens necessariamente exibidos ao mesmo tempo no novo HTML.

## Como esta auditoria foi realizada

Foram inspecionados os 115 registros de `chem_bio.js`, seus controles, fórmulas, hipóteses, exemplos, metadados de cobertura e resultados padrão. Foram lidos `chem_bio_sources.md` e `enhanced_chemistry_sources.md`. As URLs OpenStax são registros de uma consulta anterior descrita nesses arquivos: **não foram reabertas nem revalidadas nesta etapa**. Uma referência à obra inteira não prova que uma seção específica sustenta um algoritmo ou uma afirmação.

Os dois PDFs locais de Química são Poliedro PV 2021 (392 páginas) e Poliedro MED 2025 (383 páginas). A paginação usada é a física do PDF, iniciando em 1. Foram retomadas as leituras documentadas da primeira implementação e lidos agora os recortes PV 96–100, 212–216, 246–250, 275–280, 322–323, 327–329 e 354. Não se afirma leitura integral. Nenhuma página ou exercício do livro foi reproduzido no produto.

O mapa JSON separa quatro situações: **PDF local com apoio direto**, **PDF local com apoio parcial**, **seção web registrada no legado** e **obra web genérica declarada**. Apoio direto refere-se ao fundamento identificado, não certificação do software inteiro.

| Rastreabilidade mais específica encontrada | Assuntos |
| --- | ---: |
| Obra web genérica declarada | 72 |
| PDF local com apoio direto | 15 |
| PDF local com apoio parcial | 4 |
| Seção web registrada no legado | 24 |

## Prioridades concretas

1. **Aprofundar a experiência de estudo.** Muitos registros legados têm teoria curta e um desafio. A nova camada deve acrescentar raciocínio, comparação controlada, dica e resolução; usar o estado do modelo para perguntas concretas, sem transformar títulos em frases genéricas.
2. **Usar o suporte local adicional de Química.** Os PDFs sustentam mol, estequiometria, gases, Hess, hibridização e uma introdução a Gibbs, além dos primeiros dez assuntos. Não são um livro completo de toda Química Orgânica ou de todos os equilíbrios avançados.
3. **Identificar a base de Biologia com honestidade.** Fontes gerais já registradas permitem reconhecer a origem editorial anterior, mas não são novo livro enviado ou consulta recente. As novas questões devem ser autorais e relacionadas ao recorte existente.
4. **Corrigir expectativas de títulos compostos.** t_287 trata diversidade de quatro espécies, não simula causalmente impactos/sustentabilidade; t_306 modela alavanca, não sistemas sensoriais; t_311 não simula floema; t_318 não infere árvore filogenética; t_259 não executa síntese nem produz espectros instrumentais.
5. **Preservar a diferença entre hipótese e medição.** Fluxos relativos (t_262/t_311), eficiência de saneamento (t_315), perfil de energia (t_257), onda neural (t_320) e coeficientes de competição (t_321) são modelos ou exemplos. A expansão não deve apresentá-los como dados experimentais.

## Lacunas bibliográficas que não podem ser ocultadas

- **Funções inorgânicas (t_215):** fundamentos de ligação aparecem nos PDFs, mas não foi localizado capítulo dedicado às quatro funções. A referência local é parcial.
- **Biomas brasileiros (t_285):** o legado não localiza fonte específica para sua caracterização; uma obra geral de Biologia não deve ser apresentada como levantamento de biomas brasileiros.
- **Michaelis–Menten (t_316):** há seção de enzimas registrada, mas a origem específica da equação e da parametrização não está documentada.
- **Jukes–Cantor (t_318):** o registro de evolução de populações não documenta especificamente esse modelo de distância.
- **Lotka–Volterra/RK4 (t_321):** a referência de dinâmica é relacionada, mas o registro não demonstra a equação de competição nem valida o integrador.
- **Saúde e parasitoses (t_313–t_315):** os casos escolares atuais podem ser explicados e comparados; novas taxas, protocolos ou eficácia real exigiriam fonte específica. Nenhum desses dados novos foi presumido nesta auditoria.

## Mapa de ampliação por assunto

Os detalhes de controles, fórmulas, hipóteses, páginas e seções estão no JSON. As tabelas abaixo destacam a ampliação possível e a lacuna de cobertura de cada registro.

### Química

| Assunto | Ampliação apoiada no recorte existente | Lacuna ou limite que deve continuar explícito |
| --- | --- | --- |
| t_207 — Matéria, propriedades e transformações | Comparar amostras de massas diferentes e localizar começo, metade e fim dos patamares. | O recorte representa água pura; não mede densidade, condutividade ou transformações químicas. |
| t_208 — Misturas e métodos de separação | Relacionar cada método à propriedade explorada e acompanhar o destino de cada componente. | A versão visual usa quatro misturas; a comparação legada inclui etanol/água, sem uma coluna quantitativa de destilação. |
| t_209 — Modelos atômicos | Relacionar evidência, previsão e limite de cada modelo e interpretar transições de energia. | Bohr quantitativo é hidrogênio; a descrição quântica não é um solver de orbitais. |
| t_210 — Distribuição eletrônica e números quânticos básicos | Associar contagem de elétrons, subníveis, caixas e íons formais. | Z fica em 1–20; as cargas disponíveis não afirmam estabilidade de todos os íons. |
| t_211 — Tabela periódica e propriedades periódicas | Comparar mesmo grupo e período, distinguindo tendência de dado tabelado. | A tabela visual cobre 20 elementos e não calcula energia de ionização, afinidade ou todos os raios. |
| t_212 — Ligações iônica, covalente e metálica | Mostrar portadores móveis de carga e contrastar sólido, fundido e estrutura metálica. | Não inclui bandas eletrônicas; a versão visual não apresenta o exemplo de diamante do legado. |
| t_213 — Geometria molecular e polaridade | Investigar cancelamento de dipolos com geometria e pares livres. | Dipolos relativos de AB2 não são valores experimentais em debye; projeções não substituem estrutura 3D. |
| t_214 — Forças intermoleculares e propriedades físicas | Comparar duas substâncias na mesma temperatura e identificar atrações sem romper moléculas. | Pontos de transição são aproximados a 1 atm; não calcula pressão, fração de fase ou energia intermolecular. |
| t_215 — Funções inorgânicas: ácidos, bases, sais e óxidos | Contrastar ionização, dissociação, hidrólise e comportamento de óxidos em água. | Não há capítulo dedicado a funções inorgânicas nos PDFs consultados; pH e força não são deduzidos da classe. |
| t_216 — Reações inorgânicas e balanceamento | Contar átomos e distinguir equação balanceada de menores coeficientes inteiros. | Quatro reações na versão visual; não prediz produtos arbitrários ou espontaneidade. |
| t_217 — Número de oxidação e reações redox | Acompanhar simultaneamente extensão, NOX, elétrons e reagente limitante no par Zn/Cu. | Apenas um par redox; não ensina ainda regras gerais de NOX ou balanceamento em meio ácido/básico. |
| t_218 — Mol, massa molar e constante de Avogadro | Trocar entidade contada entre moléculas, átomos e quantidade de matéria, mantendo unidades claras. | Três substâncias com massas molares fixas; não calcula massa molar a partir de fórmula digitada. |
| t_219 — Estequiometria: pureza, rendimento e reagente limitante | Separar correção de pureza, mínimo estequiométrico e rendimento em três etapas visuais. | Uma reação; pureza é fração nominal e impureza inerte, não uma análise química medida. |
| t_220 — Gases: leis e equação de Clapeyron | Fixar duas variáveis e comparar razões em leis de Boyle, Charles e Clapeyron. | Sem gases reais ou processos de expansão com energia; temperatura deve permanecer absoluta. |
| t_221 — Soluções: concentrações e diluição | Mostrar que diluição conserva soluto e distinguir concentração molar de concentração em massa. | Um soluto, volumes prescritos e sem precipitação; não cobre todos os tipos de concentração. |
| t_222 — Propriedades coligativas | Comparar fator de partículas e reconhecer aproximações de molalidade e molaridade. | A osmose usa c≈b numericamente; não há cálculo de atividade ou dissociação real. |
| t_223 — Misturas de soluções e titulação | Separar mistura sem reação de neutralização por mols e localizar equivalência. | Apenas NaCl e HCl/NaOH; equivalência não é regra universal de pH 7. |
| t_224 — Termoquímica: entalpia e Lei de Hess | Somar etapas, inverter equações e escalar entalpia com quantidade. | Somente duas etapas fixas; não há montagem livre de um ciclo de Hess. |
| t_225 — Cinética química: velocidade e fatores | Comparar razão de velocidades ao variar concentração e temperatura uma de cada vez. | Catálise por fator cinco é hipótese ilustrativa, não dado cinético de substância. |
| t_226 — Equilíbrio químico e Le Chatelier | Usar Q/K e balanço total para prever sentido líquido e composição final. | Sistema A⇌B 1:1 a volume fixo; não demonstra pressão, equilíbrio heterogêneo ou todos os casos de Le Chatelier. |
| t_227 — Equilíbrio iônico: pH, pOH e indicadores | Ler diferenças de pH como razões e identificar intervalo de viragem. | Cores são simplificadas e pH idealizado; não há calibração experimental nem atividades. |
| t_228 — Hidrólise salina e solução-tampão | Acompanhar consumo da base conjugada e distinguir tampão de sal isolado. | Controle de ácido/HA não atua no modo sal; Henderson–Hasselbalch deixa de valer após esgotamento. |
| t_229 — Eletroquímica: pilhas | Identificar ânodo, cátodo e sentido de elétrons pela diferença de potenciais. | Somente potenciais padrão; não inclui resistência interna, corrente ou consumo temporal. |
| t_230 — Eletroquímica: eletrólise e Faraday | Converter minuto em segundo, carga em elétrons e elétrons em metal. | Eficiência é parâmetro; não prevê produtos concorrentes ou tensão mínima de eletrólise. |
| t_231 — Radioatividade | Comparar reduções multiplicativas em sucessivas meias-vidas. | Modelo de valor esperado, não sorteio de decaimentos nem dose de radiação; capítulo local específico não localizado. |
| t_232 — Cadeias carbônicas e hidrocarbonetos | Conferir fórmulas de cadeias abertas, anel e uma ligação múltipla. | Cadeias C3–C10 simples; ausência de ramificações e combinações de insaturações. |
| t_233 — Funções orgânicas oxigenadas | Destacar a conectividade do oxigênio em estruturas e comparar funções. | Explorador de exemplos; não constrói estruturas livres nem mapeia todos os compostos oxigenados. |
| t_234 — Funções orgânicas nitrogenadas e halogenadas | Distinguir amina, amida, nitrila e haleto pela posição das ligações. | Exemplos selecionados; nomenclatura e reatividade completas ficam fora do recorte. |
| t_235 — Nomenclatura IUPAC | Numerar a cadeia pelas duas extremidades e justificar o menor localizador. | Apenas hidrocarbonetos lineares C3–C8; não cobre prioridade funcional, ramificações ou CIP. |
| t_236 — Isomeria plana | Comparar mesma fórmula e ligações diferentes com cartões estruturais originais. | Quatro pares; faltam construção livre e busca de todos os isômeros. |
| t_237 — Isomeria espacial (geométrica e óptica) | Testar requisitos de E/Z e superposição de imagens, incluindo simetria interna. | Comparação textual não é manipulação tridimensional nem algoritmo CIP completo. |
| t_238 — Propriedades físicas de compostos orgânicos | Contrastar grupo polar e tamanho de cadeia sem transformar tendência em certeza universal. | Não existem curvas experimentais de solubilidade nem temperaturas controladas. |
| t_239 — Reações de substituição, adição e eliminação | Marcar ligação rompida/formada em substituição, adição e eliminação. | Casos fixos não predizem seletividade de substratos ou condições arbitrárias. |
| t_240 — Reações de oxirredução e esterificação | Acompanhar grupo funcional antes/depois e reversibilidade de esterificação. | Não há cálculo de equilíbrio de éster nem rendimento de um protocolo experimental. |
| t_241 — Polímeros | Relacionar unidade repetitiva e massa da cadeia, explicitando grupos terminais ignorados. | Não prevê resistência, biodegradação ou distribuição de massa molar. |
| t_242 — Bioquímica: carboidratos, lipídios, proteínas | Distinguir monômeros, ligações e função entre biomoléculas selecionadas. | Não há livro de Bio fornecido; referência geral de Química não documenta cada detalhe bioquímico. |
| t_243 — Química ambiental e sustentabilidade | Mostrar carga, remoção e diluição separadamente, conservando massa. | Rio inicialmente limpo e poluente conservativo; não é eficiência real de tratamento ou avaliação ambiental. |
| t_244 — Hibridização e teoria da ligação de valência | Relacionar híbridos e orbitais p remanescentes às ligações sigma/pi. | Modelo de ligação de valência, não hibridização observada como etapa física isolada. |
| t_245 — Teoria do orbital molecular (noções) | Exibir ocupações ligantes/antiligantes e elétrons desemparelhados. | Não há capítulo local de TOM localizado; diagramas e ordens de orbitais exigem fonte específica ao ampliar. |
| t_246 — Termodinâmica química: entropia e energia livre de Gibbs | Comparar sinal de ΔH e ΔS e localizar mudança de sinal de ΔG. | Constantes hipotéticas; tornar explícitas condições de temperatura/pressão e que espontaneidade não significa rapidez. |
| t_247 — Cristais e sólidos iônicos | Construir vizinhanças e distinguir coordenação de fórmula química. | Fundamento local de rede iônica não documenta todas as estruturas CsCl/CaF2/ZnS. |
| t_248 — Compostos de coordenação | Contar cargas de ligantes e átomos doadores em exemplos de complexos. | Capítulo local específico não localizado; não inclui isomeria, campo cristalino ou propriedades magnéticas. |
| t_249 — Produto de solubilidade (Kps) | Contrastar Q com Kps e efeito do íon comum em AgCl. | Sal 1:1 sem complexação; não extrapolar a estequiometrias diferentes usando a mesma expressão. |
| t_250 — Equilíbrios simultâneos e curvas de titulação | Interpretar antes, metade e equivalência na curva de ácido fraco. | Um ácido monoprótico e base forte; as seções do legado não documentam o algoritmo numérico por completo. |
| t_251 — Cinética: ordem de reação e Arrhenius | Comparar razões de velocidades e unidades de k entre ordens. | Ordens e constantes são hipóteses didáticas, não ajuste de dados cinéticos observados. |
| t_252 — Mecanismos de reação e catálise | Comparar barreiras e ΔH em perfis da mesma reação. | Perfil ilustrativo; o eixo de reação não é tempo e não há mecanismo molecular resolvido. |
| t_253 — Equação de Nernst e eletroquímica avançada | Variar Q em escala logarítmica e relacionar E a ΔG da reação escrita. | Concentrações substituem atividades; E padrão é tratado constante com T. |
| t_254 — Eletrólise quantitativa e células de concentração | Separar célula de concentração e eletrólise por fonte externa. | A corrente imposta não é consequência calculada da tensão da célula. |
| t_255 — Mecanismos de reação: SN1, SN2, E1 e E2 | Comparar etapas, lei de velocidade e estereoquímica sem regras absolutas. | Seletores comparam mecanismos; não há previsão quantitativa de competição ou produto majoritário. |
| t_256 — Aromaticidade e substituição eletrofílica | Checar ciclo, planaridade, conjugação e elétrons antes de classificar. | O título menciona substituição eletrofílica, mas o foco atual é aromaticidade; mecanismo e orientação não foram desenvolvidos. |
| t_257 — Estereoquímica e análise conformacional | Relacionar rotação ao perfil anti/gauche/eclipsado e manter conectividade. | Energia interpolada ilustrativa, não experimental; classificação de conformação precisa ser revista em todos os ângulos. |
| t_258 — Química de carbonila: aldeídos, cetonas e ácidos | Comparar polarização de carbonila e destino em redução/hidrólise/esterificação. | Sem mecanismos completos de adição e substituição acílica ou condições quantitativas. |
| t_259 — Síntese orgânica e análise espectroscópica (noções) | Cruzar evidências independentes e explicitar ambiguidades de estrutura. | Não apresenta espectros traçados ou rotas de síntese; o título é mais amplo que o explorador atual. |

### Biologia

| Assunto | Ampliação apoiada no recorte existente | Lacuna ou limite que deve continuar explícito |
| --- | --- | --- |
| t_260 — Origem da vida e níveis de organização | Ordenar escalas de organização e distinguir síntese de moléculas de formação de vida. | Origem da vida aparece em poucos exemplos; nenhum novo livro de Bio fundamentou a ampliação. |
| t_261 — Composição química da célula | Relacionar propriedade química de cada classe à função celular. | Comparação não representa composição quantitativa universal de células. |
| t_262 — Membrana plasmática e transporte | Inverter gradientes e fechar permeabilidade para testar sentido e intensidade relativa. | Sem transporte ativo dinâmico, balanço de volume ou pressão osmótica quantitativa. |
| t_263 — Organelas celulares | Construir o trajeto de uma proteína secretada e comparar organelas. | Cartões A/B não mostram ainda célula espacial nem tráfego de vesículas. |
| t_264 — Núcleo, cromossomos e ciclo celular | Contar centrômeros, cromátides e DNA por célula ou polo em cada etapa. | Não modela regulação do ciclo, cromatina ou alterações cromossômicas. |
| t_265 — Mitose e meiose | Conferir número de produtos, ploidia e cromátides ao final de cada divisão. | Produtos simétricos; crossing-over e separação espacial não estão animados. |
| t_266 — Metabolismo energético: respiração e fermentação | Comparar produtos e rendimento por glicose e acompanhar regeneração de NAD+. | Rendimentos fixos e simplificados; não há cadeia respiratória ou acoplamento dinâmico. |
| t_267 — Fotossíntese e quimiossíntese | Distinguir fonte de energia, fonte de carbono e doador de elétrons. | Apenas balanço global de fotossíntese e exemplo nitrificante; sem etapas fotoquímicas ou ciclo de Calvin. |
| t_268 — Primeira e segunda leis de Mendel | Representar gametas e quadros de Punnett e comparar expectativa com amostra. | Segundo gene está fixado em Bb×Bb; não inclui ligação nem dominância incompleta. |
| t_269 — Heredograma e probabilidade em genética | Evidenciar o condicionamento a filho não afetado e a incerteza compartilhada dos genitores. | Modelo recessivo ideal; probabilidades de vários filhos não podem ser tratadas como independentes após marginalização dos pais. |
| t_270 — Interações gênicas e herança quantitativa | Mapear genótipos nas classes fenotípicas antes de somar frequências. | Dois loci e efeitos iguais; não prevê caracteres humanos reais nem efeito ambiental. |
| t_271 — Sistema ABO, Rh e herança ligada ao sexo | Desenhar gametas e distinguir probabilidade por sexo de probabilidade conjunta. | Cruzamentos predefinidos e Rh simplificado; não é compatibilidade clínica. |
| t_272 — Linkage e mapeamento genético | Distinguir parentais/recombinantes e recuperar frequência de um testcross. | Sem duplo crossing-over, interferência ou mapa de três genes. |
| t_273 — DNA, RNA, replicação e síntese de proteínas | Alinhar fitas antiparalelas, códons e aminoácidos nas três sequências. | Fragmentos fixos, sem splicing ou códon universal completo exibido. |
| t_274 — Mutações e doenças genéticas | Comparar sequência antes/depois e seguir o novo quadro de leitura. | Não prevê doença, penetrância ou gravidade a partir da sequência curta. |
| t_275 — Biotecnologia: engenharia genética, clonagem, transgênicos, CRISPR | Associar técnica, alvo e produto e diferenciar edição de amplificação. | Quadro comparativo; não simula especificidade, rendimento ou protocolos laboratoriais. |
| t_276 — Teorias evolutivas: Lamarck e Darwin | Contrastar explicações históricas usando variação prévia e reprodução diferencial. | Não quantifica processos evolutivos; o modelo de seleção está em outro assunto. |
| t_277 — Teoria sintética e seleção natural | Comparar ausência/presença de seleção e rastrear frequência por geração. | População determinística com aptidões fixas; deriva, mutação e ambiente variável ausentes. |
| t_278 — Especiação e isolamento reprodutivo | Classificar barreiras pré/pós-zigóticas sem equiparar distância a especiação garantida. | Sem modelo temporal de divergência ou medição de fluxo gênico. |
| t_279 — Genética de populações (Hardy-Weinberg) | Reconstruir frequências alélicas e genotípicas e interpretar heterozigose. | Expectativas do equilíbrio ideal; diferenças não identificam sozinhas a força evolutiva. |
| t_280 — Evidências da evolução e origem do ser humano | Cruzar homologia, fósseis e sequências em hipóteses de ancestralidade. | Evolução humana é conceitual, sem cronologia ou árvore calibrada por evidências próprias. |
| t_281 — Conceitos: população, comunidade e ecossistema | Classificar observações pela escala e pela presença de componentes abióticos. | Sem experimento quantitativo; evitar inventar um índice de complexidade. |
| t_282 — Cadeias e teias alimentares; pirâmides | Comparar eficiência e energia por nível, mantendo fluxos distintos de estoques. | A cadeia é linear; teias, pirâmides de biomassa e de números não estão modeladas. |
| t_283 — Ciclos biogeoquímicos | Conectar reservatórios a processos com setas e rastrear um elemento. | Sem taxas, estoques ou balanço temporal calibrado. |
| t_284 — Relações ecológicas | Usar pares de efeitos e avaliar mudança de contexto nas relações. | Benefício/prejuízo é categoria qualitativa; não há medida universal de impacto. |
| t_285 — Sucessão ecológica e biomas brasileiros | Separar sucessão de comparação de biomas e comparar condições iniciais. | Somente Cerrado, Caatinga e Amazônia; fonte geral OpenStax não é comprovação específica da caracterização dos biomas brasileiros. |
| t_286 — Dinâmica de populações | Comparar trajetórias com mesmo N0 e efeito de se aproximar de K. | r e K fixos, sem dados observados, eventos estocásticos ou ambiente variável. |
| t_287 — Impactos ambientais e sustentabilidade | Comparar riqueza constante com distribuição de abundância e diversidade. | Título amplo de impactos/sustentabilidade; o modelo calcula Shannon de quatro espécies e não demonstra impacto ambiental causal. |
| t_288 — Taxonomia e sistemática filogenética | Ler ancestralidade por nós e testar monofilia em árvore restrita. | Árvore esquemática de quatro grupos, sem matriz de caracteres ou inferência filogenética computada. |
| t_289 — Vírus | Contrastar tipos de genoma e dependência de células na replicação. | Sem incidência, prognóstico ou protocolos de prevenção individual. |
| t_290 — Bactérias e arqueias | Distinguir organização procariótica de parentesco e comparar metabolismo. | Poucos exemplos; arqueias não podem ser tratadas apenas como extremófilas. |
| t_291 — Protistas e protozoários | Comparar caracteres celulares preservando a diversidade filogenética. | Agrupamentos didáticos não equivalem a clados; ciclo parasitário detalhado não está neste Lab. |
| t_292 — Fungos | Acompanhar digestão externa e absorção e distinguir corpo vegetativo/reprodutivo. | Sem ciclo sexual completo ou taxas de decomposição. |
| t_293 — Algas e plantas: briófitas e pteridófitas | Relacionar fase dominante, vasos e dependência de água na fecundação. | Não há ciclo completo desenhado; algas não formam uma etapa única de uma escada evolutiva. |
| t_294 — Gimnospermas e angiospermas | Distinguir pólen, óvulo, semente, flor e fruto em exemplos. | Sem desenvolvimento temporal ou exceções detalhadas entre linhagens. |
| t_295 — Poríferos, cnidários e platelmintos | Comparar tecidos e digestão com exceções explícitas entre representantes. | Não cobre toda diversidade dos três filos nem todos os ciclos parasitários. |
| t_296 — Nematódeos, anelídeos e moluscos | Comparar cavidade corporal e circulação sem escada de complexidade. | Exemplos não representam todas as classes e exceções de moluscos. |
| t_297 — Artrópodes | Contar apêndices/tagmas e inferir grupo pela combinação de caracteres. | Não inclui metamorfose, ciclos ou anatomia detalhada de cada ordem. |
| t_298 — Equinodermos e cordados | Rastrear caracteres de cordados em fases da vida. | Árvore e desenvolvimento são conceituais; caracteres nem sempre permanecem no adulto. |
| t_299 — Digestão e nutrição | Associar substrato, local, enzima e produto da digestão. | Sem balanço nutricional ou recomendação individual; celulose requer distinção da microbiota. |
| t_300 — Sistema respiratório | Manter ventilação minuto e comparar ventilação alveolar com padrões distintos. | Espaço morto fixo; ventilação não mede diretamente oxigenação ou saúde. |
| t_301 — Sistema circulatório e sangue | Separar produto frequência×volume e transporte de oxigênio. | Parâmetros independentes ilustrativos; não descreve toda regulação cardiovascular. |
| t_302 — Sistema excretor e homeostase | Quantificar grande filtração e pequena fração excretada em 24 h. | Não calcula depuração de solutos, secreção tubular ou mecanismos hormonais completos. |
| t_303 — Sistema nervoso | Combinar excitação e inibição e comparar limiar com amplitude de estímulo. | Soma estática não representa integração temporal, espacial ou canais. |
| t_304 — Sistema endócrino | Montar ciclos de feedback de exemplos hormonais. | Não há concentrações, tempos ou parâmetros de regulação calibrados. |
| t_305 — Sistema imunológico: vacinas e soros | Comparar origem dos anticorpos, memória e duração conceitual de respostas. | Não estima eficácia de vacinas, títulos de anticorpos ou conduta clínica. |
| t_306 — Sistema locomotor e sensorial | Investigar torque e custo de força de uma alavanca. | A parte sensorial do título só é citada; visão, audição e transdução não estão modeladas. |
| t_307 — Reprodução humana e métodos contraceptivos | Localizar a etapa reprodutiva afetada pelo mecanismo contraceptivo. | Não apresenta eficácia individual, calendário ou indicação de método. |
| t_308 — Embriologia e anexos embrionários | Relacionar fases do desenvolvimento e funções dos anexos. | Cartões sem sequência espacial completa; placenta não é modelo quantitativo de troca. |
| t_309 — Histologia animal | Identificar relações entre células, matriz e função tecidual. | Não há lâminas histológicas ou distinção de todos os subtipos. |
| t_310 — Histologia vegetal e morfologia | Conectar tecidos a raiz, caule e folha em desenhos autorais. | Morfologia dos órgãos é resumida; não há corte anatômico específico por espécie. |
| t_311 — Fisiologia vegetal: transporte de seiva e hormônios | Testar sentido do gradiente hídrico e efeito de condutância reduzida. | ABA por fator 1/2 é hipótese; floema e muitos hormônios não estão simulados. |
| t_312 — Reprodução das angiospermas: flor, fruto e semente | Acompanhar dupla fecundação e destino de estruturas florais. | Faltam sequência de ploidia e ciclo completo; não generalizar todos os tecidos dos frutos como ovário. |
| t_313 — Doenças causadas por vírus e bactérias | Associar agente e via de transmissão usando somente exemplos escolares. | Não há livro fornecido de Bio nem fonte pública específica rastreada para cada doença; protocolos atuais não devem ser acrescentados sem verificação. |
| t_314 — Parasitoses: protozoários e verminoses | Conectar hospedeiro/forma infectante/porta de entrada e distinguir teníase de cisticercose. | Ciclos resumidos; não é diagnóstico ou tratamento, e referências específicas de parasitologia não estão localizadas. |
| t_315 — Saúde pública e saneamento básico | Distinguir redução na origem de redução condicional das exposições restantes. | Percentuais hipotéticos não são eficácia medida de saneamento ou incidência de doenças. |
| t_316 — Bioquímica: enzimas e cinética enzimática | Comparar saturação e inibição competitiva com mesmo Vmax. | Seção de enzimas é registrada, mas fonte da parametrização Michaelis–Menten/Ki não está explicitada no legado. |
| t_317 — Regulação gênica e epigenética | Diferenciar sequência, estado de cromatina e expressão por contexto. | Não há algoritmo regulatório quantitativo; metilação não deve ser tratada como desligamento universal. |
| t_318 — Genética de populações avançada e filogenia molecular | Separar mistura alélica, endogamia e correção de distância molecular. | A seção registrada de evolução de populações não documenta especificamente Jukes–Cantor; não há árvore inferida ou relógio molecular. |
| t_319 — Fisiologia comparada e adaptação | Comparar compromissos entre água, excreção e ambiente. | Espécimes exemplares não são previsão geral de adaptação ou superioridade. |
| t_320 — Neurofisiologia: potencial de ação e sinapse | Distinguir estímulo sub/supralimiar e transmissão no terminal. | Onda ilustrativa por trechos, sem Hodgkin–Huxley ou cálculo de condutâncias. |
| t_321 — Ecologia avançada: nichos e modelos populacionais | Comparar coeficientes de competição e trajetórias com mesmas condições iniciais. | A referência geral de dinâmica não documenta a equação e RK4 em detalhe; não converter coeficiente em medida empírica de nicho. |

## Entregáveis e limites da revisão

`chemistry_biology_source_map.json` contém exatamente um registro por assunto, com controles existentes e evidências separadas por proveniência. `_chem_bio_inventory.json` é a captura local usada na análise. Esta auditoria é de conteúdo e rastreabilidade; não é uma revisão independente integral de todas as fontes, nem certifica todos os cálculos por uma nova bateria de testes. Não houve alteração de HTML, engine ou modelos compartilhados.

As novas questões devem conservar quatro alternativas distintas, resposta única, explicação, passos e feedback específico. Casos numéricos podem usar os modelos explícitos, mas o gabarito precisa ser conferido independentemente da função usada pela interface.
