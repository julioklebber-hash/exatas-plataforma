# Química — dez Labs visuais t_207–t_216

## Escopo entregue

`enhanced_chemistry.js` registra dez especificações independentes em `window.LABS30`, seguindo `ENHANCED_CONTRACT.md`. Cada atividade contém cena SVG com manipulação direta, controles com explicação, pelo menos três configurações guiadas, resultados e raciocínio dinâmicos, aula interna com mais de 200 palavras, exemplo original resolvido, três missões e três questões com feedback por alternativa. O conteúdo de Biologia e os módulos originais não foram modificados por esta implementação.

Os textos, exemplos, diagramas e atividades foram escritos para a plataforma. As obras abaixo orientaram conceitos e sequência didática; páginas ou exercícios não foram reproduzidos. Não há dependência de rede, importação de biblioteca ou navegação externa para executar estes dez Labs.

## Obras efetivamente consultadas

1. **Poliedro — Química, Coleção PV**, edição identificada no arquivo como 2021. Arquivo fornecido: `Poliedro Química (Editora Poliedro) (z-library.sk, 1lib.sk, z-lib.sk).pdf`, **392 páginas**.
2. **Poliedro MED 2025 — Química**. Arquivo fornecido: `Apostila de Química - Pré-Vestibular POLIEDRO MED 2025 (Sistema de Ensino POLIEDRO) (z-library.sk, 1lib.sk, z-lib.sk).pdf`, **383 páginas**.

Os números abaixo são **páginas físicas do PDF, contando a primeira como 1**, e não a paginação impressa. O texto foi extraído com PyMuPDF para localizar os temas; as páginas relevantes foram lidas por recorte. A inspeção visual das páginas PDF 20, 101 e 169 da obra PV conferiu, respectivamente, diagramas de preenchimento eletrônico, discussão de geometria e esquemas de separação. A extração para busca não equivale à leitura integral dos dois livros.

| Lab | Base consultada | Uso na atividade |
| --- | --- | --- |
| t_207 — Matéria, propriedades e transformações | PV, PDF 160–162; MED, PDF 138–139 | Conexão entre observação macroscópica e representação das partículas. A curva de aquecimento acrescenta um modelo escolar explícito de calor sensível e latente. |
| t_208 — Misturas e métodos de separação | PV, PDF 168–171; MED, PDF 139 | Escolha do processo pela propriedade física relevante; distinção entre recuperar soluto e recuperar solvente. |
| t_209 — Modelos atômicos | MED, PDF 2–8; PV, PDF 13 | Modelos como respostas a evidências; emissão e absorção na representação de Bohr para hidrogênio. |
| t_210 — Distribuição eletrônica e números quânticos | PV, PDF 19–21; MED, PDF 15–16 | Subníveis, capacidades, preenchimento e configuração de íons; caixas de orbitais e convenções de representação do spin. |
| t_211 — Tabela periódica e propriedades | PV, PDF 61–64 | Período, grupo, tendências de raio e eletronegatividade. O conjunto interativo foi limitado aos primeiros 20 elementos. |
| t_212 — Ligações químicas | PV, PDF 90–96 | Transferência e compartilhamento de elétrons, unidades de fórmula e estrutura metálica; vínculo entre portador móvel de carga e condução. |
| t_213 — Geometria e polaridade | PV, PDF 101–105 | Pares livres, geometria, direção de dipolos e cancelamento vetorial. |
| t_214 — Forças intermoleculares | PV, PDF 108–109 | Distinção entre ligações intramoleculares e atrações entre moléculas; coexistência de diferentes contribuições. |
| t_215 — Funções inorgânicas | PV, PDF 90–96, apenas fundamentos de composição iônica e covalente | **Não foi encontrado capítulo dedicado a funções inorgânicas nos dois PDFs fornecidos.** A classificação dos nove exemplos, as equações aquosas e as ressalvas sobre hidrólise e anfoteria foram redigidas para a atividade. Estas páginas não são atribuídas como fonte de um capítulo que não contêm. |
| t_216 — Reações e balanceamento | PV, PDF 210–212 | Relações estequiométricas e conservação. As quatro equações e o contador interativo são exemplos originais desta implementação. |

As fontes aparecem também dentro das especificações, com essa mesma distinção entre fundamento consultado e recorte desenvolvido. Nenhum arquivo PDF, cópia integral extraída ou imagem de página deve compor o pacote do aluno.

## Modelos, algoritmos e limites

| Lab | Algoritmo e domínio | Limite didático explícito |
| --- | --- | --- |
| t_207 | Água pura a 1 atm, inicialmente gelo a −20 °C. A energia específica `q` atravessa fronteiras de 42, 376, 794 e 3050 kJ/kg. Fora dos patamares, `ΔT = q_sensível / c`; nos patamares, calcula fração transformada. `Q = m·q`, com massa convertida para kg. | Calores específicos aproximados constantes: gelo 2,1; água 4,18; vapor 2,0 kJ/(kg·°C). Calores latentes 334 e 2256 kJ/kg. Não calcula perdas, expansão ou pressão variável. A densidade de pontos é esquemática. |
| t_208 | Matriz explícita entre quatro misturas e cinco processos; cada processo apresenta etapas 0–3 e resultados qualitativos. Filtração não separa sal dissolvido; destilação pode recuperar água, evaporação aberta não a recolhe. | Não inventa rendimento, velocidade ou pureza numérica. Os equipamentos são esquemas conceituais e a etapa é estado da explicação, não tempo de reação. |
| t_209 | Seleção entre Dalton, Thomson, Rutherford e Bohr, com evidências compatíveis. Para H no recorte de Bohr: `E_n = −13,6/n² eV`; `ΔE = E_final − E_inicial`; `λ = 1239,841984/abs(ΔE)` nm quando há transição. | Níveis 1–6 são limite da interface, não limite da teoria. O modelo quantitativo só é aplicado ao hidrogênio. Mesmos níveis não produzem um fóton; não há divisão por zero. |
| t_210 | `N_e = Z − carga`, com Z 1–20 e carga formal −1 a +2. Preenchimento dos subníveis na ordem do recorte, com regra de Hund nas caixas e capacidades de 2, 6 e 10. | Carga formal não afirma existência ou estabilidade de todos os íons. Contagem negativa é rejeitada. A ordem de caixas com `m_l` e a orientação inicial do spin são convenções; orbitais não são trajetórias. |
| t_211 | Metadados dos primeiros 20 elementos; comparação de eletronegatividade de Pauling quando tabelada. Raio é comparado qualitativamente apenas para mesmo grupo ou período compatível. | Valores ausentes de eletronegatividade para gases nobres não viram zero. Não há raios numéricos fabricados nem comparação categórica entre posições incomparáveis. |
| t_212 | Quatro casos: NaCl, MgO, H₂ e Cu. A cena avança de componentes para elétrons e estrutura. Condutividade é associada à mobilidade de íons ou elétrons. | H₂ não recebe um controle de fase irrelevante. NaCl e MgO são tratados como redes iônicas, não moléculas isoladas; estrutura é fora de escala. |
| t_213 | Geometrias escolares de CO₂, H₂O, NH₃, CH₄ e BF₃, mais AB₂ ideal. Para dois dipolos iguais em unidades relativas, a resultante vale `2cos(θ/2)`, com cancelamento exatamente zero em 180°. | Não apresenta dipolo em debye nem valor experimental fictício. CH₄ e NH₃ são projeções 2D explicitamente esquemáticas. Alterar o ângulo só é permitido no modelo AB₂ genérico. |
| t_214 | Compara a temperatura comum com pontos aproximados de fusão/ebulição a 1 atm: H₂O 0/100; NH₃ −78/−33; CH₄ −183/−162; HCl −114/−85 °C. Fronteiras informam coexistência possível. | Temperatura sozinha não determina fração vaporizada. Todas as amostras mantêm as moléculas intactas. Ligações de hidrogênio não constituem classificação universal de pontos de ebulição. Traços intermoleculares conectam H a O/N de outra molécula nos casos adequados. |
| t_215 | Consulta de nove exemplos com fórmula, classe, processo em água e espécies representadas. Separa ionização, dissociação, hidrólise e reação com água. | Sem cálculo de pH, concentrações ou laboratório de manipulação real. Ca(OH)₂ refere-se à fração dissolvida; CO₂/H₂CO₃ usa equilíbrio; Al₂O₃ requer condições apropriadas para anfoteria. |
| t_216 | Fórmulas fixas são decompostas em elementos e índices. Coeficientes inteiros 1–12 multiplicam as contagens em cada lado. Igualdade de todos os elementos verifica o balanceamento; MDC verifica a forma mínima. | Não altera índices para balancear, não prevê espontaneidade ou velocidade e não interpreta fórmulas arbitrárias digitadas. Apenas as quatro reações selecionadas estão no domínio do parser. |

## Verificação executada

Reprodução:

```sh
node src/enhanced_chemistry_checks.js
```

Resultado da última execução:

- **10 Labs** registrados, sem IDs adicionais.
- **1.098 configurações** calculadas, incluindo opções, extremos, pontos intermediários e presets.
- **1.098 SVGs** produzidos e verificados estruturalmente.
- **30 missões** com soluções legais e alcançáveis; o estado de preparação de cada missão não a resolve automaticamente.
- **33 verificações de resultado conhecido**, independentes da captura visual: patamares da água, emissão H 3→2, ocupação eletrônica, ausência de condução iônica no sólido ideal, cancelamento de dipolos, limites de fase, comportamento de carbonato e balanços de átomos, entre outros.
- **Zero erros** nesse conjunto.

Também foram verificados tamanho mínimo das aulas, exemplos com três passos, três perguntas por Lab e feedback específico para todas as alternativas. Todas as ações `data-set-key` presentes nas cenas apontam a chaves e valores legais. Os resultados e SVGs não contêm números não finitos, `undefined` ou handlers inline.

As dez cenas padrão foram rasterizadas com PyMuPDF, com resolução 1140 × 630, e inspecionadas visualmente. Essa revisão verificou legibilidade e composição das cenas estáticas. **Não é um teste de navegador, de leitor de tela ou de gesto real no dispositivo.** O mecanismo de eventos, a responsividade, a persistência e a navegação pertencem ao integrador e devem passar pela validação integrada da plataforma.

`enhanced_chemistry_cases.json` contém alvos das três missões de cada Lab para testes de interação do integrador. É arquivo de teste, não conteúdo de runtime. `review/enhanced_chemistry_validation.json` registra os resultados da VM. A amostragem de configurações não representa prova exaustiva de todo o espaço contínuo dos controles.
