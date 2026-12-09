# Lote 33 de 43: Biologia, Genética e biologia molecular

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_268`: Primeira e segunda leis de Mendel
- `t_269`: Heredograma e probabilidade em genética
- `t_270`: Interações gênicas e herança quantitativa
- `t_271`: Sistema ABO, Rh e herança ligada ao sexo
- `t_272`: Linkage e mapeamento genético
- `t_273`: DNA, RNA, replicação e síntese de proteínas (já tem cena 3D: refaça mais densa)

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_33_biologia_genetica_e_biologia_molecular.js` (as cenas 3D);
2. ```json com o arquivo `lote_33_biologia_genetica_e_biologia_molecular.json` (o conteúdo de apoio).
Não escreva nada fora dos dois blocos.

---

# Pedido: cenas 3D densas e conteúdo de apoio para os labs do Exatas + Labs

Você vai criar simulações 3D em **Three.js** para uma plataforma brasileira de estudo (ensino médio e vestibulares, até ITA/IME), e o texto de apoio de cada uma. Cada assunto já tem na plataforma um laboratório com controles (sliders e seletores), um cálculo e uma aula. A sua cena 3D mostra esse mesmo modelo. Ela reage aos mesmos controles e torna visível o que a fórmula diz.

Qualidade esperada: uma cena que um professor usaria em aula. Ela deve ser fiel à ciência, rica em detalhes que ensinam e animada quando o fenômeno for dinâmico. Também precisa ser legível e leve.

## 1. Como a plataforma carrega a sua cena

A plataforma já carrega o Three.js (r187) e um motor próprio. Você **não importa nada**, não cria renderer, câmera, luzes nem laço de animação. Você só registra objetos em `window.EXATAS_SCENES3D`:

```js
/* lote NN: <matéria>, <módulo> */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D, CPK = window.ExatasScenes.CPK;
  // funções auxiliares compartilhadas pelo lote podem ficar aqui

  S.t_131 = {
    title: 'Velocidade relativa entre dois carros',   // aparece acima da cena
    distance: 12,          // distância inicial da câmera (unidades da cena)
    yaw: -0.55, pitch: 0.32, // opcional: ângulo inicial (radianos)
    spin: false,           // opcional: false desliga o giro automático lento
    build: api => ({
      update(p, r) {
        // chamado a cada mudança dos controles, sempre depois de api.clear() feito pelo motor
        // p: valores dos controles (números podem chegar como texto: use +p.vA)
        // r: resultado do cálculo do lab, por exemplo r.metrics = [{label, value, unit}]
        // ... monte a cena aqui ...
        api.caption('Frase de 1 ou 2 linhas dizendo o que se vê, com os números atuais.');
      }
    })
  };
})();
```

A cada mudança de controle o motor limpa a cena e chama `update(p, r)` de novo. Por isso monte tudo dentro de `update`. Fora dele, só constantes e funções puras.

## 2. Ferramentas disponíveis em `api`

Posições são arrays `[x, y, z]`, e cores são strings `'#rrggbb'`. A origem fica no centro da tela; use a escala de 1 a 6 unidades em torno dela.

| Função | O que faz |
|---|---|
| `api.ball(p, raio, cor, o)` | Esfera. `o.glow` (número hex) dá brilho, `o.opacity` transparência, `o.seg` resolução. |
| `api.stick(a, b, raio, cor, o)` | Cilindro de `a` até `b` (barras, fios, eixos). |
| `api.bond(a, b, ordem, raio, cor, o)` | Ligação química simples, dupla ou tripla. |
| `api.line(pontos, cor, o)` | Polilinha. `o.loop: true` fecha a curva; `o.dashed: true` deixa tracejada. |
| `api.circle(raio, cor, o)` | Círculo no plano XZ (órbitas, frentes de onda). `o.at:[x,y,z]` move; `o.rot:[rx,ry,rz]` gira; `o.n` controla a resolução. |
| `api.arrow(de, para, cor, o)` | Seta 3D (vetores, forças, campos, fluxos). |
| `api.solid(geometria, cor, o)` | Qualquer `THREE.*Geometry` com arestas. Aceita `o.opacity`, `o.edges:false`, `o.at:[x,y,z]` e `o.mat` (opções de material). |
| `api.group(pai)` | `THREE.Group` para mover ou girar partes juntas. Passe `{parent: grupo}` nas outras funções. |
| `api.label(texto, p, o)` | Rótulo HTML preso a um ponto 3D. `o.color`; `o.cls: 'x3d-small'` deixa o texto menor. |
| `api.caption(texto)` | Legenda abaixo da cena. |
| `api.mat(cor, o)` | Material padrão (já com cache), para usar com `new api.THREE.Mesh`. |
| `api.add(objeto, pai)` | Adiciona qualquer `Object3D` que você mesmo criou. |
| `api.frame(dist)` | Ajusta a distância da câmera quando a escala da cena muda muito. |
| `api.tick = (t, dt) => {...}` | Animação: `t` é o tempo em segundos. Defina dentro de `update`; o motor desliga ao limpar. |
| `api.reduceMotion` | Verdadeiro se o aluno pediu menos movimento. Nesse caso, mostre uma pose estática que conte a história. |
| `api.THREE` | O Three.js completo (só o núcleo, sem addons). |
| `CPK` | Cores de átomos: `CPK.H`, `CPK.C`, `CPK.O`, `CPK.N`, `CPK.Na`, `CPK.Cl`, `CPK.e` (elétron) e outros. |
| `api.kit` | **Kits por matéria**, com peças prontas e testadas (seção 2.1). Use-os sempre que existir peça para o que você precisa. |

## 2.1 Kits por matéria: `api.kit`

Os kits são peças científicas prontas, geradas por código e já testadas com valores extremos. **Prefira montar a cena com eles** e use as funções da seção 2 só para os detalhes. Assim a cena fica mais rica, mais leve e com o mesmo visual das outras.

Regras gerais dos kits:
- Todas as funções aceitam um último argumento `o` (opções).
- As opções comuns são:
  - `o.at: [x,y,z]` (posição);
  - `o.rot: [rx,ry,rz]` (rotação);
  - `o.escala` (tamanho da peça inteira);
  - `o.parent` (grupo pai);
  - `o.rotulos: false` (esconde os rótulos da peça).
- Números inválidos viram o valor padrão: a peça nunca quebra.
- Para animar várias coisas juntas use **`kit.anima((t, dt) => {...})`**. Ela soma as animações em vez de substituir `api.tick` e já desenha o quadro inicial. Se você usar uma peça animada de kit, não sobrescreva `api.tick`.
- Para repetir a mesma peça muitas vezes (partículas, íons, células), use `kit.instancias(geometria, cor, [{p, s, r, cor}])`. Ela conta como **1 objeto** só. Para muitos bastões ou segmentos, use `kit.bastoes([{a, b, r, cor}], cor)` e `kit.segmentos([[a, b], ...], cor)`.
- Utilidades disponíveis:
  - `kit.cores` (paleta: `azul`, `ciano`, `verde`, `amarelo`, `laranja`, `vermelho`, `rosa`, `roxo`, `cinza`, `positivo`, `negativo`, `agua`, `vidro`, `cobre`);
  - `kit.fmt(n, casas)` (número em pt-BR);
  - `kit.num(x, padrão)` e `kit.clamp(x, a, b)`;
  - `kit.v` (soma e operações de vetor em arrays);
  - `kit.aleatorio(semente)` (aleatório que repete igual a cada desenho);
  - `kit.rotulo(texto, p, o)`.
  - **Hierarquia visual dos rótulos** (a fonte cresce com o tamanho do palco): `o.tipo` = `'titulo'` (nome de uma parte da cena ou de um gráfico), `'valor'` (grandeza com número: “F = 20 N”), `'nota'` (informação secundária: unidade de eixo, marca de régua) ou `'destaque'` (o resultado principal do lab, no máximo 1 ou 2 por cena). Sem `o.tipo`: `grande: true` vira título, texto com número ou “=” vira valor e o resto vira nota. Com `api.label` direto, use `cls: 'x3d-titulo' | 'x3d-valor' | 'x3d-small' | 'x3d-valor x3d-destaque'`.

**`kit.geral`** (qualquer matéria)

| Peça | Para quê |
|---|---|
| `eixos(tam, o)` | Eixos x, y e z coloridos, com rótulos (`o.rotulos: ['x','y','z']`, `o.so: 'xy'`). |
| `grade(tam, div, o)`, `piso(raio, o)` | Chão de referência. |
| `seta(de, para, cor, {rotulo})` | Seta com rótulo na ponta. |
| `vetor(origem, comp, cor, {decompor, unidade, escala, rotulo})` | Vetor com módulo e, se pedido, as componentes x, y e z. |
| `medida(a, b, texto, o)` | Cota com tiques (λ, d, h, raio...). |
| `angulo(centro, dirA, dirB, raio, texto)` | Arco de ângulo com valor (texto padrão: graus calculados). |
| `barra(p, valor, max, cor, {rotulo, unidade, altura})` | Termômetro ou medidor vertical proporcional. |
| `grafico({series:[{pontos:[[x,y]], cor}], x:[x0,x1], y:[y0,y1], marcador:[x,y], rotX, rotY, titulo, largura, altura})` | Gráfico num painel dentro da cena, com ponto atual. |
| `trilha(pontos, cor, {marcas, tracejada})` | Rastro de trajetória com marcas de tempo. |
| `fluxo(pontos, {n, velocidade, cor})` | Partículas correndo num caminho (corrente, sangue, seiva, energia). |
| `legenda([{texto, cor}], p)` | Coluna de rótulos coloridos. |
| `girar(obj, eixo, vel)`, `pulsar(obj, amp, vel)`, `orbitar(obj, centro, raio, vel)`, `seguir(obj, pontos, duracao)` | Animações prontas. |

**`kit.fis`** (Física)

| Peça | Para quê |
|---|---|
| `bloco(p, tam, cor, {rot, rotulo})` | Bloco ou corpo. `tam` pode ser número ou `[x,y,z]`. |
| `rampa(angulo°, comp, o)` | Plano inclinado com ângulo marcado. Devolve `{ponto(s, afastamento), tangente, normal, rotacao, altura, base}`: `ponto(s, 0.5)` coloca um bloco de 1 unidade apoiado a `s` unidades da base, e `rotacao` alinha o bloco à rampa. |
| `mola(a, b, {espiras, raio})` | Mola helicoidal entre dois pontos (o comprimento vem dos pontos). |
| `pendulo(pivo, comp, angulo°, {animar:{amplitude, periodo}})` | Pêndulo com arco da amplitude. |
| `projetil({v0, angulo, g, h0, animar})` | Lançamento completo: trajetória, vetores vx e vy, alcance e altura máxima. Devolve `{alcance, hmax, tempo}`. |
| `campoCargas([{p, q}], {em3d, densidade})` | Cargas pontuais e suas linhas de campo calculadas. |
| `campoUniforme(dir, {em3d, rotulo})`, `placas({distancia})` | Campo uniforme e capacitor de placas paralelas. |
| `ima({comprimento, linhas})`, `bobina({espiras, raio, comprimento, corrente})`, `fio(pontos, {corrente})` | Magnetismo e circuitos, com cargas em movimento. |
| `onda({tipo:'transversal'/'longitudinal'/'estacionaria', amplitude, lambda, frequencia, comprimento})` | Ondas animadas com λ, A e nós marcados. |
| `raio(pontos, cor)`, `lente({tipo:'convergente'/'divergente', focal})`, `espelho({tipo:'plano'/'concavo'/'convexo', raioCurvatura})` | Óptica geométrica, com focos marcados. A luz chega pela esquerda (−x). |
| `gas({n, caixa:[l,a,p], temperatura})` | Gás ideal animado: a rapidez é proporcional a √T. |
| `planeta(p, raio, cor, {anel, rotulo})`, `orbita({a, e, inclinacao, periodo})` | Gravitação: a órbita respeita a 2ª lei de Kepler. |

**`kit.qui`** (Química)

| Peça | Para quê |
|---|---|
| `atomo(el, p, o)` | Átomo com cor CPK e tamanho pelo raio covalente. |
| `molecula(nome ou spec, {estilo:'bastao'/'esferas', rotulos, nome, escala})` | Geometria real (Å). Nomes prontos: H2, O2, N2, Cl2, HCl, H2O, CO2, NH3, CH4, BF3, C2H2, C2H4, C2H6, C6H6, NaCl, SF6, PCl5. A spec é `{atomos:[[el,x,y,z]], ligacoes:[[i,j,ordem]]}`. |
| `cadeia(nC, funcao, o)` | Cadeia orgânica em zigue-zague, de 1 a 10 C. Funções: alcano, alceno, alcool, aldeido, cetona, acido, amina, haleto. `cadeiaSpec(...)` devolve a spec para você editar. |
| `vsepr({central, ligantes (número ou lista), pares})` | Geometria molecular com pares livres, ângulo e nome. Devolve `{nome, angulo}`. |
| `orbital(tipo)` | s, px, py, pz, dxy, dxz, dyz, dx2-y2, dz2, sp, sp2, sp3. As fases aparecem em cores. |
| `camadas(Z, {neutrons})` | Átomo de Bohr com camadas K a Q, elétrons animados e a distribuição. `qui.distribuicao(Z)` devolve os subníveis. |
| `cristal('cubica'/'ccc'/'cfc'/'nacl'/'cscl', {celulas})` | Retículo cristalino com a célula unitária destacada. |
| `bequer({nivel, cor, particulas:[{n, cor, rotulo}]})` | Béquer com solução e partículas agitando. |
| `escalaPh(valor)`, `energiaReacao({reagentes, produtos, ativacao, catalisador, unidade})`, `ligacaoParcial(a, b, progresso)` | pH, diagrama de energia (Ea e ΔH) e ligação se formando. |

**`kit.bio`** (Biologia)

| Peça | Para quê |
|---|---|
| `celula({tipo:'animal'/'vegetal'/'bacteria', destaque})` | Célula com organelas no lugar certo. Destaques possíveis: nucleo, mitocondria, reticulo, golgi, ribossomo, lisossomo, centriolo, membrana, vacuolo, cloroplasto, parede, nucleoide, plasmideo, flagelo. |
| `mitocondria({atp})`, `cloroplasto({luz, granas})` | Organelas detalhadas (cristas, granum, estroma). |
| `dna({sequencia, abertura, girar})`, `rna({sequencia})` | Dupla hélice real (10,5 pb por volta) com pares A–T e C–G, forquilha de replicação, códons. |
| `membrana({transporte:'difusao'/'canal'/'bomba'})` | Bicamada fosfolipídica com proteína e transporte animado. |
| `divisao({tipo:'mitose'/'meiose1'/'meiose2', fase, pares})` | Fases: interfase, profase, prometafase, metafase, anafase, telofase, citocinese. Inclui fuso, placa equatorial e crossing-over. Devolve `{ploidia}`. |
| `cromossomo(p, {duplicado, comprimento, cor})` | Cromossomo em X ou cromátide única. |
| `neuronio({mielina, velocidade})` | Neurônio com impulso, contínuo ou saltatório. |
| `virus({tipo:'icosaedrico'/'bacteriofago', envelope})`, `helice()` | Vírus e α-hélice. |
| `enzima({encaixe, inibidor:'competitivo'/'nao-competitivo', desnaturada})` | Modelo chave-fechadura. |
| `piramide([{nome, valor}], {unidade})`, `punnett('AaBb', 'AaBb')` | Ecologia e genética. `punnett` devolve as proporções. |

Exemplo de cena montada com kits:

```js
S.t_135 = {title: 'Plano inclinado', distance: 12, build: api => ({update(p, r) {
  const k = api.kit, th = k.clamp(+p.theta, 0, 80), m = 2; // use as chaves reais do lab (aqui: theta)
  const rampa = k.fis.rampa(th, 6);
  const centro = rampa.ponto(3, 0.5);
  k.fis.bloco(centro, 1, k.cores.azul, {rot: rampa.rotacao, rotulo: `${k.fmt(m)} kg`});
  const P = m * 9.8, esc = 2.2 / Math.max(P, 1);
  k.geral.seta(centro, k.v.add(centro, [0, -P * esc, 0]), k.cores.vermelho, {rotulo: `P = ${k.fmt(P)} N`});
  k.geral.seta(centro, k.v.add(centro, k.v.mul(rampa.normal, P * Math.cos(th * Math.PI / 180) * esc)), k.cores.verde, {rotulo: 'N'});
  api.caption(`Com ${k.fmt(th)}°, a componente do peso ao longo da rampa vale ${k.fmt(P * Math.sin(th * Math.PI / 180))} N.`);
}})};
```

## 3. Regras obrigatórias

1. **Só o contrato acima.** Proibido usar `import`, `require`, `fetch`, URLs, imagens, texturas externas, fontes, `eval`, `new Function`, `document`, `window` (fora de `window.EXATAS_SCENES3D` e `window.ExatasScenes.CPK`), `localStorage` e `setTimeout`/`setInterval`. Para animar, use `api.tick`.
2. **Mesmas chaves.** Leia os controles pelas chaves `key` listadas nos dados do lote. Controles `select` chegam como texto e números podem chegar como texto, então converta com `+p.x`. A cena não pode quebrar com **nenhum** valor entre `min` e `max`, inclusive valores quebrados no meio da faixa (por exemplo 5,5 em um controle de passo 1). Arredonde contagens com `Math.round` e proteja divisões por zero.
3. **Fidelidade.** Proporções, sentidos e sinais precisam bater com a fórmula do lab. Se algo estiver fora de escala (tamanho de átomo, distância de planeta), diga na legenda: "fora de escala".
4. **Rótulos em português do Brasil**, com unidades do SI e vírgula decimal (`(3.5).toLocaleString('pt-BR')`). Use no máximo 12 rótulos por cena.
5. **Leveza.** No máximo 400 objetos por `update` e até 2.000 partículas em `THREE.Points`. Para repetir peças, use `kit.instancias`, que conta como 1 objeto. Reaproveite geometrias. Nada de sombras nem pós-processamento.
6. **Legibilidade nos dois temas** (fundo escuro ou claro). Use a paleta: azul `#3d7bfd`, roxo `#a78bfa`, laranja `#fbae5c`, ciano `#5cc8f0`, verde `#5fdc9e`, amarelo `#ffd84d`, vermelho `#ef5350`, cinza `#8fa3c7`. Para átomos, use `CPK`.
7. **Animação com propósito.** Anime quando o fenômeno for dinâmico (movimento, onda, circulação, reação, divisão celular, fluxo de energia) e de forma estável. A velocidade da animação deve seguir os valores dos controles, quando fizer sentido.
8. **Uma cena por assunto do lote.** Todos os IDs do lote precisam estar presentes, nem mais nem menos. Use `title` curto (até 60 caracteres).
9. **Código original**, escrito por você, sem copiar projetos de terceiros.

## 4. O que torna uma cena "densa"

- **Estrutura real.** Mostre a estrutura real do objeto de estudo, não um ícone: organelas na posição certa, geometria molecular com ângulos corretos, linhas de campo, frentes de onda, camadas e compartimentos.
- **Consequência dos controles.** Deixe visível o que o controle muda: o vetor cresce, o equilíbrio desloca, a população oscila, a imagem do espelho muda de lado.
- **Medidas na cena.** Coloque na cena as grandezas da fórmula, com seta, régua, eixo ou rótulo com o valor atual (use `r.metrics` quando ajudar).
- **Mais de um nível de leitura,** quando couber: macro e micro, por exemplo o copo com a solução e, ao lado, as partículas.
- **Legenda que ensina,** ligando o que se vê ao conceito, com os números atuais.

## 5. Conteúdo de apoio (o arquivo `.json`)

Um array, com um objeto por assunto, neste formato exato:

```json
[
 {
  "id": "t_131",
  "titulo3d": "Velocidade relativa entre dois carros",
  "oQueObservar": ["3 a 5 frases curtas: para onde olhar na cena e o que cada elemento representa"],
  "experimentos": [
   {"ajuste": {"vA": 30, "vB": 5}, "observe": "o que muda na cena", "porque": "explicação do conceito em 1 ou 2 frases"}
  ],
  "aprofundamento": [
   {"titulo": "Subtítulo", "texto": "Parágrafo original de 80 a 160 palavras que vá além da aula atual: casos-limite, conexões com outros assuntos, nível de vestibular."}
  ],
  "errosComuns": [{"erro": "concepção errada típica", "correcao": "como a cena mostra o certo"}],
  "noMundoReal": ["2 aplicações concretas"],
  "perguntas": [
   {"pergunta": "questão conceitual sobre a cena", "opcoes": ["A", "B", "C", "D"], "correta": 0, "explicacao": "por que a correta está certa"}
  ],
  "escala": "o que está fora de escala, ou \"em escala\"",
  "referencias": [{"obra": "OpenStax College Physics 2e", "secao": "3.5"}]
 }
]
```

Quantidades obrigatórias por assunto:
- `experimentos`: de 3 a 4, cada um usando só chaves e valores válidos dos controles;
- `aprofundamento`: de 2 a 4 itens;
- `errosComuns`: de 2 a 3;
- `noMundoReal`: 2;
- `perguntas`: 3, com 4 opções cada; `correta` é o índice da opção, de 0 a 3.

Todo o texto deve ser original, em português do Brasil, sem copiar trechos de livros. Em `referencias`, só indique obra e seção abertas (OpenStax, LibreTexts) para o aluno consultar.

## 6. Como a resposta será validada

A plataforma vai rodar cada cena automaticamente (`design/labs3d/validar_cenas.mjs`) com o valor mínimo, o máximo, o meio e o padrão de cada controle, com combinações entre eles e com 2 segundos de animação. A cena é **recusada** se:
- algum valor gerar erro;
- aparecer `NaN` ou `undefined` em posição ou rótulo;
- passar de 400 objetos;
- usar algo proibido da regra 1;
- faltar algum assunto do lote.

O JSON é recusado se:
- não seguir o formato da seção 5;
- usar uma chave de controle que não existe;
- tiver valor fora da faixa do controle;
- a resposta correta não estiver entre as opções.


---

## Dados dos assuntos deste lote

Os controles abaixo já existem na plataforma: a sua cena recebe exatamente essas chaves em `p` e o resultado do cálculo em `r`.

```json
[
 {
  "id": "t_268",
  "materia": "Biologia",
  "modulo": "Genética e biologia molecular",
  "nivel": "Básico (Ensino Médio)",
  "numero": 9,
  "titulo": "Primeira e segunda leis de Mendel",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Cruze genótipos e compare segregação de um e dois genes independentes.",
   "ideia": "A primeira lei descreve segregação dos alelos; a segunda descreve segregação independente de genes não ligados. O quadro de Punnett fornece probabilidades, não proporções obrigatórias em famílias pequenas.",
   "formula": "P(AA)=pq; P(Aa)=p(1−q)+(1−p)q; P(aa)=(1−p)(1−q)",
   "hipoteses": "Dominância completa de A; no modo dois genes, o segundo cruzamento é Bb×Bb, independente do primeiro.",
   "controles": [
    {
     "key": "p",
     "rotulo": "Genitor 1 no gene A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "1",
       "rotulo": "AA"
      },
      {
       "value": "0.5",
       "rotulo": "Aa"
      },
      {
       "value": "0",
       "rotulo": "aa"
      }
     ],
     "padrao": "0.5"
    },
    {
     "key": "q",
     "rotulo": "Genitor 2 no gene A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "1",
       "rotulo": "AA"
      },
      {
       "value": "0.5",
       "rotulo": "Aa"
      },
      {
       "value": "0",
       "rotulo": "aa"
      }
     ],
     "padrao": "0.5"
    },
    {
     "key": "genes",
     "rotulo": "Número de genes",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Um gene"
      },
      {
       "value": "1",
       "rotulo": "Dois genes independentes"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Fenótipo recessivo aa",
      "value": 25,
      "unit": "%"
     },
     {
      "label": "Heterozigoto Aa",
      "value": 50,
      "unit": "%"
     }
    ],
    "explanation": "Os gametas carregam um alelo de cada genitor. Probabilidades somam 100%.",
    "bars": [
     {
      "label": "AA",
      "value": 25,
      "unit": "%"
     },
     {
      "label": "Aa",
      "value": 50,
      "unit": "%"
     },
     {
      "label": "aa",
      "value": 25,
      "unit": "%"
     }
    ],
    "table": {
     "columns": [
      "Resultado",
      "Probabilidade"
     ],
     "rows": [
      [
       "AA",
       "25%"
      ],
      [
       "Aa",
       "50%"
      ],
      [
       "aa",
       "25%"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Em Aa×Aa, com dominância completa, qual probabilidade de aa?",
    "options": [
     "75%",
     "50%",
     "25%"
    ],
    "answer": 2,
    "explanation": "Cada genitor fornece a com probabilidade 1/2; produto 1/4."
   }
  },
  "teoria": {
   "abertura": "Na herança mendeliana de um locus diploide, os dois alelos de um indivíduo se separam na formação dos gametas, que recebem um deles.",
   "objetivos": [
    "Construir probabilidades de genótipos a partir dos gametas",
    "Identificar as hipóteses de independência e dominância"
   ],
   "prerequisitos": [
    "t_265",
    "t_61"
   ],
   "secoes": [
    {
     "titulo": "Alelos se segregam na formação de gametas",
     "resumo": "Na herança mendeliana de um locus diploide, os dois alelos de um indivíduo se separam na formação dos gametas, que recebem um deles. Um heterozigoto Aa produz, no modelo usual sem distorção de segregação, gametas A e a em proporções iguais. A fecundação combina alelos de dois gametas e determina o genótipo do descendente. Dominância descreve a relação entre genótipos e fenótipos; não altera a probabilidade de um ale…"
    },
    {
     "titulo": "Dois loci podem combinar probabilidades independentes",
     "resumo": "A segunda lei de Mendel descreve assortimento independente em condições apropriadas. Para genes que segregam independentemente, a probabilidade conjunta de características pode ser obtida pelo produto das probabilidades. Um cruzamento AaBb×AaBb com dominância completa em ambos os loci produz a proporção fenotípica clássica 9:3:3:1 sob hipóteses usuais. Ligação gênica, interação entre genes, letalidade e outras condi…"
    },
    {
     "titulo": "Proporções são expectativas estatísticas",
     "resumo": "Uma probabilidade de um quarto não exige que exatamente um entre quatro descendentes apresente o resultado. Amostras pequenas podem variar por acaso, e cada nascimento pode ser tratado como novo evento nas hipóteses do problema. Fenótipo dominante não revela necessariamente se o indivíduo é homozigoto ou heterozigoto. Para inferir genótipos, combine informações familiares, cruzamentos e condições de expressão. As le…"
    }
   ],
   "relacoes": [
    "P(A e B) = P(A)·P(B)"
   ],
   "erroComum": "Uma probabilidade de metade não obriga dois filhos a apresentarem um de cada resultado. As proporções mendelianas descrevem expectativas de muitos eventos; amostras pequenas podem se afastar delas sem invalidar a segregação."
  }
 },
 {
  "id": "t_269",
  "materia": "Biologia",
  "modulo": "Genética e biologia molecular",
  "nivel": "Básico (Ensino Médio)",
  "numero": 10,
  "titulo": "Heredograma e probabilidade em genética",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Aplique probabilidade condicional a um heredograma recessivo.",
   "ideia": "Em Aa×Aa, filhos não afetados podem ser AA ou Aa. Condicionar ao fenótipo normal exclui aa e muda a probabilidade de portador para 2/3. Risco mendeliano por nascimento não se esgota com filhos anteriores.",
   "formula": "P(aa)=P(ambos Aa)/4; P(≥1 aa em n)=P(ambos Aa)·[1−(3/4)^n]",
   "hipoteses": "Traço autossômico recessivo ideal, penetrância completa e sem mutação nova; exemplos educacionais, não aconselhamento genético.",
   "controles": [
    {
     "key": "parent",
     "rotulo": "Perfil do primeiro genitor",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Portador confirmado Aa"
      },
      {
       "value": "1",
       "rotulo": "Não afetado, filho de Aa×Aa"
      },
      {
       "value": "2",
       "rotulo": "AA confirmado"
      }
     ],
     "padrao": "1"
    },
    {
     "key": "partner",
     "rotulo": "Perfil do segundo genitor",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Portador confirmado Aa"
      },
      {
       "value": "1",
       "rotulo": "Não afetado, filho de Aa×Aa"
      },
      {
       "value": "2",
       "rotulo": "AA confirmado"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "n",
     "rotulo": "Número de filhos no heredograma",
     "min": 1,
     "max": 6,
     "passo": 1,
     "padrao": 2,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Risco de aa em um nascimento",
      "value": 16.666666666666664,
      "unit": "%"
     },
     {
      "label": "Ao menos um aa em n nascimentos",
      "value": 29.166666666666664,
      "unit": "%"
     },
     {
      "label": "Número esperado de aa",
      "value": 0.3333333333333333,
      "unit": ""
     }
    ],
    "explanation": "O cálculo mantém a mesma incerteza parental para todos os filhos: primeiro condiciona a ambos serem Aa, depois combina nascimentos. Valor esperado não prevê uma família específica.",
    "table": {
     "columns": [
      "Etapa",
      "Probabilidade"
     ],
     "rows": [
      [
       "Primeiro genitor portador",
       "0,66667"
      ],
      [
       "Segundo genitor portador",
       "1"
      ],
      [
       "aa se ambos Aa",
       "1/4"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Um filho não afetado de Aa×Aa tem probabilidade de ser portador igual a…",
    "options": [
     "2/3",
     "1/2",
     "1/4"
    ],
    "answer": 0,
    "explanation": "Entre AA, Aa e aA compatíveis com não afetado, dois dos três genótipos igualmente prováveis são portadores."
   }
  },
  "teoria": {
   "abertura": "Um heredograma representa indivíduos, parentescos e características observadas por convenções gráficas.",
   "objetivos": [
    "Inferir genótipos compatíveis com um heredograma",
    "Aplicar probabilidades condicionais em herança"
   ],
   "prerequisitos": [
    "t_268",
    "t_62"
   ],
   "secoes": [
    {
     "titulo": "Heredogramas organizam relações familiares",
     "resumo": "Um heredograma representa indivíduos, parentescos e características observadas por convenções gráficas. Ele permite testar hipóteses de herança ao relacionar fenótipos entre gerações. Contudo, um padrão visual sozinho pode admitir mais de uma explicação, especialmente em famílias pequenas. Antes de calcular riscos teóricos, é necessário definir o modelo: autossômico ou ligado ao sexo, dominante ou recessivo, com qua…"
    },
    {
     "titulo": "Genótipos possíveis produzem probabilidades condicionais",
     "resumo": "Em uma herança autossômica recessiva simples, pais não afetados que têm um descendente afetado podem ser inferidos como heterozigotos sob as hipóteses usuais. Entre seus descendentes não afetados, a probabilidade de heterozigose é dois terços, porque o genótipo recessivo já foi excluído pela informação. Esse cálculo é condicional e não corresponde a simplesmente manter a proporção inicial de um meio. Cada nova obser…"
    },
    {
     "titulo": "Combinar eventos exige distinguir e de ou",
     "resumo": "Probabilidades de eventos independentes simultâneos são multiplicadas, enquanto alternativas mutuamente exclusivas são somadas. Se os eventos não forem independentes, deve-se usar uma probabilidade condicional. Um heredograma não informa automaticamente a frequência de um alelo em toda a população nem determina o estado genético de qualquer pessoa real. A atividade é um modelo de raciocínio: registre as hipóteses, l…"
    }
   ],
   "relacoes": [],
   "erroComum": "Os genótipos parentais não são sorteados novamente em cada nascimento. Condicione primeiro ao cenário de ambos portadores; depois calcule os filhos e só ao final pondere pela probabilidade desse cenário compartilhado."
  }
 },
 {
  "id": "t_270",
  "materia": "Biologia",
  "modulo": "Genética e biologia molecular",
  "nivel": "Básico (Ensino Médio)",
  "numero": 11,
  "titulo": "Interações gênicas e herança quantitativa",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare dominância, epistasia e distribuição de efeito aditivo.",
   "ideia": "Interações gênicas modificam a relação genótipo–fenótipo sem necessariamente alterar a segregação. Herança quantitativa pode ser aproximada por soma de contribuições alélicas, com efeito ambiental omitido aqui.",
   "formula": "AaBb×AaBb: classes genotípicas → classes fenotípicas",
   "hipoteses": "Genes independentes; dominância e epistasia exemplares. Modelo aditivo usa dois loci com quatro alelos de igual efeito, sem ambiente.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Modelo fenotípico",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Dois genes sem epistasia (9:3:3:1)"
      },
      {
       "value": "1",
       "rotulo": "Epistasia recessiva (9:3:4)"
      },
      {
       "value": "2",
       "rotulo": "Efeito aditivo de dois loci (1:4:6:4:1)"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "n",
     "rotulo": "Descendentes esperados",
     "min": 16,
     "max": 160,
     "passo": 16,
     "padrao": 64,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Classes fenotípicas",
      "value": 4,
      "unit": ""
     },
     {
      "label": "Total esperado",
      "value": 64,
      "unit": ""
     }
    ],
    "explanation": "A segregação independente produz quatro combinações fenotípicas com dominância completa em ambos os loci.",
    "bars": [
     {
      "label": "A_B_",
      "value": 36,
      "unit": "indivíduos esperados"
     },
     {
      "label": "A_bb",
      "value": 12,
      "unit": "indivíduos esperados"
     },
     {
      "label": "aaB_",
      "value": 12,
      "unit": "indivíduos esperados"
     },
     {
      "label": "aabb",
      "value": 4,
      "unit": "indivíduos esperados"
     }
    ]
   },
   "desafio": {
    "question": "Na epistasia recessiva 9:3:4, a classe 4 combina…",
    "options": [
     "AA e Aa apenas.",
     "aaB_ e aabb.",
     "Todos os A_B_."
    ],
    "answer": 1,
    "explanation": "aa mascara a distinção entre B_ e bb."
   }
  },
  "teoria": {
   "abertura": "Interação gênica ocorre quando produtos de diferentes loci participam da determinação de um fenótipo.",
   "objetivos": [
    "Distinguir epistasia de dominância",
    "Explicar como contribuições genéticas e ambientais geram variação quantitativa"
   ],
   "prerequisitos": [
    "t_268"
   ],
   "secoes": [
    {
     "titulo": "Genes podem contribuir para a mesma característica",
     "resumo": "Interação gênica ocorre quando produtos de diferentes loci participam da determinação de um fenótipo. Uma via bioquímica pode exigir etapas sucessivas, de modo que a alteração de um gene impeça a manifestação de outro. Isso pode modificar proporções fenotípicas esperadas em cruzamentos sem alterar a segregação dos alelos em cada locus. Epistasia descreve uma relação de mascaramento entre loci e deve ser distinguida …"
    },
    {
     "titulo": "Efeitos aditivos podem produzir variação contínua",
     "resumo": "Na herança quantitativa, vários loci podem contribuir para uma característica, e fatores ambientais também influenciam o resultado. Um modelo aditivo simples soma contribuições alélicas e pode gerar várias classes fenotípicas. Quanto maior o número de contribuições e de fatores ambientais, mais contínua pode parecer a distribuição. Esse modelo ajuda a compreender padrões, mas não significa que cada alelo real tenha …"
    },
    {
     "titulo": "Proporções modificadas precisam de um mecanismo",
     "resumo": "Uma proporção como 9:3:4 pode resultar de um modelo de epistasia recessiva específico, mas observar números semelhantes em uma amostra não prova esse mecanismo. É preciso explicar quais combinações genotípicas foram reunidas em cada classe e verificar tamanho da amostra e hipóteses. Herdabilidade, quando usada em genética quantitativa, se refere à variação em uma população e ambiente definidos, não à fração de uma c…"
    }
   ],
   "relacoes": [],
   "erroComum": "Uma mudança na proporção fenotípica pode surgir da reunião de genótipos diferentes na mesma classe. Confira o mapeamento genótipo–fenótipo antes de concluir que a segregação dos alelos deixou de obedecer ao modelo."
  }
 },
 {
  "id": "t_271",
  "materia": "Biologia",
  "modulo": "Genética e biologia molecular",
  "nivel": "Básico (Ensino Médio)",
  "numero": 12,
  "titulo": "Sistema ABO, Rh e herança ligada ao sexo",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare cruzamentos dos sistemas ABO, Rh e herança ligada ao X.",
   "ideia": "ABO tem alelos múltiplos e codominância de Iᴬ/Iᴮ; no modelo Rh, D domina d. Um alelo recessivo ligado ao X se expressa em indivíduos XY com o alelo no único X.",
   "formula": "Probabilidades resultam da combinação dos gametas",
   "hipoteses": "Cruzamentos didáticos de penetrância completa; Rh simplificado a D/d. Não representa compatibilidade transfusional clínica nem aconselhamento familiar.",
   "controles": [
    {
     "key": "cross",
     "rotulo": "Cruzamento",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "ABO: Iᴬi × Iᴮi"
      },
      {
       "value": "1",
       "rotulo": "ABO: IᴬIᴮ × ii"
      },
      {
       "value": "2",
       "rotulo": "ABO: Iᴬi × ii"
      },
      {
       "value": "3",
       "rotulo": "Rh: Dd × Dd"
      },
      {
       "value": "4",
       "rotulo": "Ligada ao X: XᴬXᵃ × XᴬY"
      },
      {
       "value": "5",
       "rotulo": "Ligada ao X: XᴬXᵃ × XᵃY"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "n",
     "rotulo": "Descendentes na expectativa",
     "min": 4,
     "max": 100,
     "passo": 4,
     "padrao": 20,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Classes observadas",
      "value": 4,
      "unit": ""
     },
     {
      "label": "Expectativa total",
      "value": 20,
      "unit": ""
     }
    ],
    "explanation": "Os genótipos determinam antígenos ABO; fenótipo A pode ser IᴬIᴬ ou Iᴬi.",
    "table": {
     "columns": [
      "Fenótipo/classe",
      "Probabilidade",
      "Esperado"
     ],
     "rows": [
      [
       "A",
       "25%",
       5
      ],
      [
       "B",
       "25%",
       5
      ],
      [
       "AB",
       "25%",
       5
      ],
      [
       "O",
       "25%",
       5
      ]
     ]
    },
    "bars": [
     {
      "label": "A",
      "value": 25,
      "unit": "%"
     },
     {
      "label": "B",
      "value": 25,
      "unit": "%"
     },
     {
      "label": "AB",
      "value": 25,
      "unit": "%"
     },
     {
      "label": "O",
      "value": 25,
      "unit": "%"
     }
    ]
   },
   "desafio": {
    "question": "Iᴬi × Iᴮi pode gerar indivíduo do grupo O?",
    "options": [
     "Não, apenas AB.",
     "Só se houver mutação.",
     "Sim, ii tem probabilidade de 25%."
    ],
    "answer": 2,
    "explanation": "Cada genitor pode fornecer i com probabilidade 1/2."
   }
  },
  "teoria": {
   "abertura": "No modelo clássico do sistema ABO, um locus apresenta alelos Iᴬ, Iᴮ e i.",
   "objetivos": [
    "Construir cruzamentos ABO e modelos simplificados de Rh",
    "Acompanhar a transmissão de alelos ligados ao X"
   ],
   "prerequisitos": [
    "t_268",
    "t_269"
   ],
   "secoes": [
    {
     "titulo": "O sistema ABO reúne alelos múltiplos e codominância",
     "resumo": "No modelo clássico do sistema ABO, um locus apresenta alelos Iᴬ, Iᴮ e i. Iᴬ e Iᴮ são codominantes entre si e dominantes sobre i. Assim, o fenótipo A pode corresponder a IᴬIᴬ ou Iᴬi, enquanto AB corresponde a IᴬIᴮ. O genótipo de um indivíduo diploide contém apenas dois alelos nesse locus, mesmo que haja mais de dois alelos na população. Fenótipos sanguíneos são exemplos de expressão molecular, não simples etiquetas d…"
    },
    {
     "titulo": "Rh e cromossomos sexuais exigem modelos separados",
     "resumo": "O ensino introdutório frequentemente representa o antígeno D do sistema Rh por um modelo dominante simplificado, mas o sistema real é mais complexo. A herança ligada ao X exige acompanhar cromossomos e alelos segundo o genótipo sexual considerado. Em um modelo XY, um indivíduo com apenas um X pode expressar um alelo recessivo nele presente. Um pai transmite seu X às filhas e o Y aos filhos nesse esquema, o que alter…"
    },
    {
     "titulo": "Compatibilidade e herança não são a mesma pergunta",
     "resumo": "Probabilidades de descendência dependem dos genótipos parentais, enquanto compatibilidade transfusional envolve antígenos, anticorpos, componente transfundido e procedimentos laboratoriais. Tabelas escolares simplificadas não substituem avaliação clínica. Na análise genética, não se deve concluir genótipo único a partir de todo fenótipo dominante nem supor que qualquer característica mais frequente em um sexo seja l…"
    }
   ],
   "relacoes": [],
   "erroComum": "Metade dos filhos homens não significa metade de todos os descendentes. Declare o grupo de referência e, quando necessário, multiplique pela probabilidade desse grupo antes de comparar percentuais de um cruzamento ligado ao X."
  }
 },
 {
  "id": "t_272",
  "materia": "Biologia",
  "modulo": "Genética e biologia molecular",
  "nivel": "Básico (Ensino Médio)",
  "numero": 13,
  "titulo": "Linkage e mapeamento genético",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Explore frequência de recombinação em genes ligados.",
   "ideia": "Genes no mesmo cromossomo podem ser separados por crossing-over. Frequências até 50% informam ligação; distância em cM aproxima a porcentagem de recombinação em intervalos curtos.",
   "formula": "Gametas parentais=(1−r)/2 cada; recombinantes=r/2 cada",
   "hipoteses": "Duplo heterozigoto em cis AB/ab ou trans Ab/aB, testado com ab/ab; não inclui duplos crossing-overs e interferência.",
   "controles": [
    {
     "key": "r",
     "rotulo": "Frequência de recombinação",
     "min": 0,
     "max": 50,
     "passo": 1,
     "padrao": 20,
     "unidade": "%"
    },
    {
     "key": "phase",
     "rotulo": "Fase",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Cis: AB/ab"
      },
      {
       "value": "1",
       "rotulo": "Trans: Ab/aB"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "n",
     "rotulo": "Descendentes do testcross",
     "min": 100,
     "max": 1000,
     "passo": 100,
     "padrao": 500,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Recombinantes esperados",
      "value": 100,
      "unit": ""
     },
     {
      "label": "Distância aproximada",
      "value": 20,
      "unit": "cM (intervalos curtos)"
     },
     {
      "label": "Relação",
      "value": "Associação parental maior",
      "unit": ""
     }
    ],
    "explanation": "A 50%, todas as classes têm 25%; isso pode indicar genes não ligados ou muito distantes. Distâncias longas não são medidas com precisão apenas por r.",
    "bars": [
     {
      "label": "AB",
      "value": 200,
      "unit": "descendentes esperados"
     },
     {
      "label": "Ab",
      "value": 50,
      "unit": "descendentes esperados"
     },
     {
      "label": "aB",
      "value": 50,
      "unit": "descendentes esperados"
     },
     {
      "label": "ab",
      "value": 200,
      "unit": "descendentes esperados"
     }
    ]
   },
   "desafio": {
    "question": "Uma frequência de recombinação de 50% prova que os genes estão em cromossomos diferentes?",
    "options": [
     "Não; genes distantes no mesmo cromossomo também podem dar 50%.",
     "Sim, sempre.",
     "Significa ausência de crossing-over."
    ],
    "answer": 0,
    "explanation": "Múltiplas trocas e grande distância podem apagar a associação observável."
   }
  },
  "teoria": {
   "abertura": "Genes localizados no mesmo cromossomo podem apresentar ligação gênica e não seguir assortimento independente.",
   "objetivos": [
    "Identificar fases de ligação e gametas recombinantes",
    "Interpretar frequência de recombinação e limites do mapeamento"
   ],
   "prerequisitos": [
    "t_265",
    "t_268"
   ],
   "secoes": [
    {
     "titulo": "Genes próximos podem ser transmitidos juntos",
     "resumo": "Genes localizados no mesmo cromossomo podem apresentar ligação gênica e não seguir assortimento independente. A combinação de alelos em cada homólogo precisa ser conhecida: AB/ab e Ab/aB descrevem fases diferentes em um duplo heterozigoto. Durante a meiose, recombinação entre homólogos pode produzir gametas com combinações novas. A frequência de recombinantes depende da distância e de propriedades da região, mas não…"
    },
    {
     "titulo": "Cruzamento-teste revela classes de gametas",
     "resumo": "Em um cruzamento com um indivíduo recessivo para os loci considerados, os fenótipos dos descendentes podem refletir os gametas do heterozigoto sob hipóteses de expressão e viabilidade iguais. Classes parentais costumam ser mais frequentes quando os loci estão ligados; recombinantes indicam troca entre eles. A frequência de recombinação é a razão entre descendentes recombinantes e o total. Para intervalos curtos, ess…"
    },
    {
     "titulo": "Distância genética não é distância física universal",
     "resumo": "Uma frequência próxima de cinquenta por cento não distingue automaticamente genes em cromossomos diferentes de genes muito distantes no mesmo cromossomo. Duplos crossing-overs podem restaurar uma combinação parental e levar à subestimação da distância. Em mapas de três pontos, as classes menos frequentes podem ajudar a identificar o gene intermediário, desde que os dados e as hipóteses sejam adequados. Recombinação …"
    }
   ],
   "relacoes": [
    "r = número de recombinantes/total de descendentes"
   ],
   "erroComum": "AB pode ser parental em cis e recombinante em trans. Identifique a organização inicial dos alelos antes de classificar os gametas; a frequência sozinha não informa quais combinações eram parentais."
  }
 },
 {
  "id": "t_273",
  "materia": "Biologia",
  "modulo": "Genética e biologia molecular",
  "nivel": "Básico (Ensino Médio)",
  "numero": 14,
  "titulo": "DNA, RNA, replicação e síntese de proteínas",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Acompanhe pareamento do DNA, transcrição e tradução de uma sequência curta.",
   "ideia": "Replicação copia DNA semiconservativamente; transcrição usa fita molde para RNA complementar; tradução lê códons do mRNA em 5′→3′. A fita codificadora coincide com mRNA trocando T por U.",
   "formula": "DNA codificador 5′→3′ → mRNA 5′→3′ → polipeptídio",
   "hipoteses": "Fragmentos didáticos com códon inicial e de parada, sem processamento de RNA nem estrutura de cromatina.",
   "controles": [
    {
     "key": "seq",
     "rotulo": "Sequência codificadora",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "ATG GAA TTT TGA"
      },
      {
       "value": "1",
       "rotulo": "ATG GAG TTT TGA"
      },
      {
       "value": "2",
       "rotulo": "ATG GTA TTT TGA"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "stage",
     "rotulo": "Etapa",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Replicação / pareamento"
      },
      {
       "value": "1",
       "rotulo": "Transcrição"
      },
      {
       "value": "2",
       "rotulo": "Tradução"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "DNA codificador (5′→3′)",
      "value": "ATGGAATTTTGA",
      "unit": ""
     },
     {
      "label": "mRNA (5′→3′)",
      "value": "AUGGAAUUUUGA",
      "unit": ""
     },
     {
      "label": "Produto traduzido",
      "value": "Met → Glu → Phe → Parada",
      "unit": ""
     }
    ],
    "explanation": "A polimerase lê o molde 3′→5′ e sintetiza RNA 5′→3′.",
    "table": {
     "columns": [
      "Molécula",
      "Sequência orientada"
     ],
     "rows": [
      [
       "Codificadora",
       "5′-ATGGAATTTTGA-3′"
      ],
      [
       "Molde",
       "3′-TACCTTAAAACT-5′"
      ],
      [
       "mRNA",
       "5′-AUGGAAUUUUGA-3′"
      ],
      [
       "Tradução",
       "Met → Glu → Phe → Parada"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual diferença é esperada entre fita codificadora e mRNA correspondente no recorte?",
    "options": [
     "mRNA é idêntico à fita molde no mesmo sentido.",
     "mRNA usa U no lugar de T.",
     "mRNA não tem orientação."
    ],
    "answer": 1,
    "explanation": "A sequência codificadora corresponde ao RNA transcrito com substituição de T por U."
   }
  },
  "teoria": {
   "abertura": "DNA e RNA são polímeros de nucleotídeos, constituídos por açúcar, fosfato e base nitrogenada.",
   "objetivos": [
    "Distinguir replicação, transcrição e tradução",
    "Ler sequências respeitando orientação e complementaridade"
   ],
   "prerequisitos": [
    "t_264",
    "t_261"
   ],
   "secoes": [
    {
     "titulo": "Ácidos nucleicos armazenam e expressam informação",
     "resumo": "DNA e RNA são polímeros de nucleotídeos, constituídos por açúcar, fosfato e base nitrogenada. Na descrição celular usual, DNA contém desoxirribose e bases A, T, C e G; RNA contém ribose e geralmente usa U no lugar de T. O pareamento complementar permite relacionar sequências, mas as fitas de DNA são antiparalelas. A ordem das bases contém informação, enquanto açúcar e fosfato formam a estrutura de ligação entre nucl…"
    },
    {
     "titulo": "Replicação, transcrição e tradução são processos diferentes",
     "resumo": "Na replicação semiconservativa, cada molécula filha de DNA conserva uma fita parental e recebe uma nova. Na transcrição, uma região de DNA serve de molde para RNA. Na tradução, ribossomos leem códons do RNA mensageiro e, com participação de RNAs transportadores, organizam aminoácidos em uma cadeia. Nem todo RNA é traduzido: há RNAs estruturais, catalíticos e regulatórios. Em eucariontes, processamento de RNA pode in…"
    },
    {
     "titulo": "Direção e código evitam erros de leitura",
     "resumo": "A síntese de ácidos nucleicos ocorre na direção 5′ para 3′, e a leitura de códons requer indicar qual fita e orientação foram fornecidas. O código é degenerado porque diferentes códons podem especificar o mesmo aminoácido; isso não significa que um códon determine livremente qualquer aminoácido. Fatores de liberação reconhecem códons de término no mecanismo usual, em vez de um RNAt que transportaria um aminoácido de…"
    }
   ],
   "relacoes": [],
   "erroComum": "Nem todo códon corresponde a um aminoácido incorporado. Identifique o sinal de parada antes de contar o tamanho do fragmento traduzido; continuar lendo depois dele produz uma cadeia que o recorte não prevê."
  }
 }
]
```
