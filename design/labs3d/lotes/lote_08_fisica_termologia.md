# Lote 08 de 43: Física, Termologia

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_150`: Temperatura e escalas termométricas
- `t_151`: Dilatação térmica
- `t_152`: Calorimetria: calor sensível e latente
- `t_153`: Mudanças de estado físico
- `t_154`: Propagação do calor
- `t_155`: Gases ideais e transformações gasosas

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_08_fisica_termologia.js` (as cenas 3D);
2. ```json com o arquivo `lote_08_fisica_termologia.json` (o conteúdo de apoio).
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
  "id": "t_150",
  "materia": "Física",
  "modulo": "Termologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 29,
  "titulo": "Temperatura e escalas termométricas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Converta temperaturas absolutas e diferenças de temperatura.",
   "ideia": "As escalas Celsius, Fahrenheit e kelvin descrevem a mesma temperatura. Diferenças em kelvin e Celsius têm o mesmo tamanho; não se soma 273,15 a uma diferença.",
   "formula": "K=°C+273,15; °F=1,8·°C+32; Δ°F=1,8Δ°C",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "T",
     "rotulo": "Temperatura",
     "min": -100,
     "max": 200,
     "passo": 1,
     "padrao": 25,
     "unidade": "°C"
    },
    {
     "key": "delta",
     "rotulo": "Aquecimento",
     "min": 0,
     "max": 100,
     "passo": 1,
     "padrao": 10,
     "unidade": "°C"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Temperatura inicial",
      "value": 298.15,
      "unit": "K"
     },
     {
      "label": "Temperatura inicial em Fahrenheit",
      "value": 77,
      "unit": "°F"
     },
     {
      "label": "Temperatura final",
      "value": 308.15,
      "unit": "K"
     },
     {
      "label": "Variação em Fahrenheit",
      "value": 18,
      "unit": "°F"
     }
    ],
    "explanation": "As temperaturas permanecem acima do zero absoluto no domínio disponível."
   },
   "desafio": {
    "question": "Um aumento de 10 °C equivale a uma variação de:",
    "options": [
     "283,15 K",
     "10 K",
     "18 K"
    ],
    "answer": 1,
    "explanation": "Kelvin e Celsius têm intervalos de mesmo tamanho."
   }
  },
  "teoria": {
   "abertura": "Temperatura é a grandeza que permite comparar estados térmicos e prever o sentido espontâneo da transferência de energia por diferença de temperatura.",
   "objetivos": [
    "Distinguir razão de temperaturas e intervalos",
    "Converter variação térmica"
   ],
   "prerequisitos": [
    "t_122"
   ],
   "secoes": [
    {
     "titulo": "Temperatura caracteriza o estado térmico",
     "resumo": "Temperatura é a grandeza que permite comparar estados térmicos e prever o sentido espontâneo da transferência de energia por diferença de temperatura. Quando dois sistemas atingem equilíbrio térmico, suas temperaturas se igualam. Temperatura não é sinônimo de energia interna: uma grande quantidade de água morna pode ter mais energia interna que uma pequena quantidade de água quente. A descrição microscópica depende …"
    },
    {
     "titulo": "Escalas e pontos de referência",
     "resumo": "Termômetros usam alguma propriedade que varia de maneira conhecida com o estado térmico, como resistência elétrica ou dilatação de um líquido. As escalas Celsius e Kelvin possuem intervalos do mesmo tamanho, mas origens diferentes. Por isso, uma variação de um grau Celsius corresponde a uma variação de um kelvin, embora uma temperatura de zero grau Celsius não seja zero kelvin. Em relações proporcionais envolvendo t…"
    },
    {
     "titulo": "Conversão de valor e de intervalo",
     "resumo": "Converter uma temperatura exige levar em conta o deslocamento da origem da escala. Converter uma diferença de temperatura não exige esse deslocamento, pois ele se cancela na subtração. A escala Fahrenheit possui também um tamanho de intervalo diferente, demandando um fator multiplicativo. O equilíbrio térmico pode demorar a ocorrer; uma leitura antes desse equilíbrio pode não representar a temperatura do corpo. A re…"
    }
   ],
   "relacoes": [
    "T(K) = θ(°C) + 273,15; ΔT(K) = Δθ(°C)"
   ],
   "erroComum": "Uma leitura de temperatura e uma variação de temperatura não recebem a mesma conversão. Some o deslocamento de origem apenas às temperaturas; ao calcular diferenças, esse termo cancela. Para comparar razões absolutas, use kelvin."
  }
 },
 {
  "id": "t_151",
  "materia": "Física",
  "modulo": "Termologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 30,
  "titulo": "Dilatação térmica",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Aqueça uma peça e compare dilatação linear, superficial e volumétrica.",
   "ideia": "No regime de pequenas deformações isotrópicas, coeficientes superficial e volumétrico aproximam-se de 2α e 3α.",
   "formula": "ΔL=L₀αΔT; ΔA≈2αA₀ΔT; ΔV≈3αV₀ΔT",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "L",
     "rotulo": "Aresta inicial do cubo",
     "min": 0.1,
     "max": 3,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "m"
    },
    {
     "key": "dT",
     "rotulo": "Variação de temperatura",
     "min": -100,
     "max": 200,
     "passo": 5,
     "padrao": 50,
     "unidade": "°C"
    },
    {
     "key": "material",
     "rotulo": "Material ideal",
     "tipo": "select",
     "opcoes": [
      {
       "value": "steel",
       "rotulo": "Aço: α≈12×10⁻⁶/K"
      },
      {
       "value": "aluminum",
       "rotulo": "Alumínio: α≈23×10⁻⁶/K"
      },
      {
       "value": "glass",
       "rotulo": "Vidro comum: α≈9×10⁻⁶/K"
      }
     ],
     "padrao": "steel"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Variação da aresta",
      "value": 0.6,
      "unit": "mm"
     },
     {
      "label": "Variação aproximada da área de uma face",
      "value": 12.000000000000002,
      "unit": "cm²"
     },
     {
      "label": "Variação aproximada de volume",
      "value": 1800,
      "unit": "cm³"
     }
    ],
    "explanation": "Coeficientes aproximados e constantes; expansão livre sem tensões mecânicas. Valores negativos representam contração."
   },
   "desafio": {
    "question": "Um orifício em uma placa homogênea aquecida livremente tende a:",
    "options": [
     "Diminuir sempre",
     "Manter-se inalterado",
     "Expandir junto com a placa"
    ],
    "answer": 2,
    "explanation": "O material ao redor se afasta como se a região vazia também se expandisse."
   }
  },
  "teoria": {
   "abertura": "A dilatação térmica descreve mudanças nas dimensões de um material quando sua temperatura varia.",
   "objetivos": [
    "Comparar dilatação linear",
    "Calcular expansão linear"
   ],
   "prerequisitos": [
    "t_150"
   ],
   "secoes": [
    {
     "titulo": "Dimensões podem variar com a temperatura",
     "resumo": "A dilatação térmica descreve mudanças nas dimensões de um material quando sua temperatura varia. Em muitos sólidos, o aumento da agitação microscópica e a assimetria das interações entre partículas elevam a separação média. Isso não significa que cada partícula individual aumenta de tamanho. O efeito depende do material e do intervalo de temperatura. Materiais diferentes submetidos à mesma variação térmica podem apr…"
    },
    {
     "titulo": "Modelos linear, superficial e volumétrico",
     "resumo": "Para pequenas variações relativas, a mudança de comprimento é proporcional ao comprimento inicial e à variação de temperatura. Em um sólido isotrópico, a expansão de duas ou três dimensões leva a coeficientes superficial e volumétrico aproximadamente iguais a duas e três vezes o coeficiente linear. Um orifício se dilata como se fosse preenchido pelo mesmo material: suas dimensões também aumentam no caso uniforme. Es…"
    },
    {
     "titulo": "Restrições e dilatação aparente",
     "resumo": "Uma barra impedida de se dilatar livremente pode desenvolver tensões internas; a fórmula de dilatação livre não descreve sozinha essas forças. Em líquidos contidos em recipientes, o volume aparentemente expandido corresponde à diferença entre a dilatação do líquido e a do recipiente. Os coeficientes podem variar com a temperatura, e algumas substâncias apresentam comportamento anômalo em certos intervalos. A água pr…"
    }
   ],
   "relacoes": [
    "ΔL = αL₀ΔT; ΔV ≈ βV₀ΔT; β ≈ 3α"
   ],
   "erroComum": "Uma barra aquecida de 20 °C a 80 °C varia 60 °C, não 80 °C. Use a diferença entre estados, mantenha o coeficiente compatível com a unidade e reconheça a aproximação de pequenas dilatações."
  }
 },
 {
  "id": "t_152",
  "materia": "Física",
  "modulo": "Termologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 31,
  "titulo": "Calorimetria: calor sensível e latente",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare aquecimento sem mudança de fase e fusão do gelo.",
   "ideia": "Calor sensível muda a temperatura; calor latente muda a fração de fase em uma transição a pressão constante.",
   "formula": "Q_sens=mcΔT; Q_lat=mL",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Processo",
     "tipo": "select",
     "opcoes": [
      {
       "value": "water",
       "rotulo": "Aquecer água líquida"
      },
      {
       "value": "ice",
       "rotulo": "Fundir gelo a 0 °C"
      }
     ],
     "padrao": "water"
    },
    {
     "key": "mass",
     "rotulo": "Massa",
     "min": 0.1,
     "max": 5,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "kg"
    },
    {
     "key": "amount",
     "rotulo": "Variação de temperatura ou fração fundida",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "°C ou %"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Calor absorvido",
      "value": 209,
      "unit": "kJ"
     },
     {
      "label": "Significado do controle",
      "value": "ΔT em °C",
      "unit": ""
     }
    ],
    "explanation": "Água líquida: c≈4,18 kJ/(kg·K); assume-se que o intervalo escolhido não atravessa mudança de fase."
   },
   "desafio": {
    "question": "Durante a fusão de uma substância pura à pressão fixa, a energia absorvida:",
    "options": [
     "Pode mudar a fase sem elevar a temperatura",
     "Sempre eleva a temperatura",
     "Não é calor"
    ],
    "answer": 0,
    "explanation": "O calor latente altera a estrutura/fase durante a transição."
   }
  },
  "teoria": {
   "abertura": "Calor é a energia transferida em razão de uma diferença de temperatura.",
   "objetivos": [
    "Comparar capacidades de aquecimento",
    "Calcular calor sensível"
   ],
   "prerequisitos": [
    "t_150"
   ],
   "secoes": [
    {
     "titulo": "Calor é energia em transferência",
     "resumo": "Calor é a energia transferida em razão de uma diferença de temperatura. Um corpo possui energia interna, mas não armazena calor como uma substância. Quando uma transferência de energia altera a temperatura sem mudar a fase, usa-se a expressão de calor sensível. A quantidade necessária depende da massa, do material e da variação de temperatura. O calor específico compara materiais por unidade de massa; a capacidade t…"
    },
    {
     "titulo": "Mudança de fase pode manter a temperatura",
     "resumo": "Durante uma mudança de fase de uma substância pura a pressão constante, energia pode ser transferida sem alterar a temperatura. Essa energia modifica a organização e as interações entre partículas, em vez de apenas elevar a temperatura. O calor latente relaciona a energia transferida à massa transformada. Uma curva de aquecimento reúne trechos inclinados, associados a mudanças de temperatura, e patamares, associados…"
    },
    {
     "titulo": "Balanço térmico com etapas coerentes",
     "resumo": "Em um sistema termicamente isolado, a soma algébrica das energias trocadas entre suas partes é zero, incluindo o recipiente quando sua capacidade térmica for relevante. Não se pode assumir que toda uma amostra derrete ou evapora antes de verificar a energia disponível. Problemas com gelo e água, por exemplo, podem terminar com coexistência de fases. O calor específico e o calor latente podem variar com temperatura e…"
    }
   ],
   "relacoes": [
    "Q_s = mcΔT; Q_l = mL; ΣQ = 0 em sistema isolado"
   ],
   "erroComum": "Quando apenas parte do gelo derrete, use a massa efetivamente fundida no termo mL. A temperatura inicial também importa: gelo abaixo de 0 °C precisa primeiro receber calor sensível."
  }
 },
 {
  "id": "t_153",
  "materia": "Física",
  "modulo": "Termologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 32,
  "titulo": "Mudanças de estado físico",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Percorra uma curva de aquecimento do gelo até a ebulição.",
   "ideia": "Substâncias puras apresentam patamares durante mudanças de estado à pressão fixa. O calor acumulado se reparte entre aquecimento e transições.",
   "formula": "Q_total = ΣmcΔT + ΣmL",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mass",
     "rotulo": "Massa de água",
     "min": 0.5,
     "max": 3,
     "passo": 0.5,
     "padrao": 1,
     "unidade": "kg"
    },
    {
     "key": "Q",
     "rotulo": "Calor acumulado",
     "min": 0,
     "max": 1500,
     "passo": 10,
     "padrao": 400,
     "unidade": "kJ"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Temperatura",
      "value": 5.741626794258374,
      "unit": "°C"
     },
     {
      "label": "Estado",
      "value": "Água líquida aquecendo",
      "unit": ""
     },
     {
      "label": "Fração na transição",
      "value": 100,
      "unit": "%"
     }
    ],
    "explanation": "Partida: gelo a −20 °C, 1 atm. c_gelo≈2,1; c_água≈4,18 kJ/(kg·K); L_f≈334 e L_v≈2256 kJ/kg. A fração refere-se à fusão ou vaporização quando presente."
   },
   "desafio": {
    "question": "Um patamar na curva T × calor de uma substância pura indica:",
    "options": [
     "Ausência de troca de calor",
     "Mudança de fase em curso",
     "Temperatura obrigatoriamente zero"
    ],
    "answer": 1,
    "explanation": "Calor continua sendo absorvido como calor latente."
   }
  },
  "teoria": {
   "abertura": "Sólido, líquido e gás representam modos diferentes de organização e mobilidade das partículas.",
   "objetivos": [
    "Ordenar etapas de aquecimento",
    "Calcular energia de mudança de fase"
   ],
   "prerequisitos": [
    "t_152"
   ],
   "secoes": [
    {
     "titulo": "Fases diferem na organização da matéria",
     "resumo": "Sólido, líquido e gás representam modos diferentes de organização e mobilidade das partículas. Uma mudança de fase não exige mudar a identidade química da substância. Fusão, solidificação, vaporização, condensação e sublimação descrevem caminhos entre essas fases. Temperatura e pressão influenciam qual fase é estável. Por isso, não se deve afirmar uma temperatura de ebulição sem indicar a pressão, especialmente ao c…"
    },
    {
     "titulo": "Coexistência e energia latente",
     "resumo": "Em uma mudança de fase de substância pura a pressão constante, duas fases podem coexistir enquanto a energia transferida altera suas proporções. A temperatura fica constante no patamar ideal, mas a energia interna não. O avanço da transformação pode ser calculado dividindo a energia disponível pelo calor latente específico. Ao terminar a transformação, energia adicional volta a modificar a temperatura da fase final.…"
    },
    {
     "titulo": "Evaporação, ebulição e curvas reais",
     "resumo": "Evaporação ocorre na superfície de um líquido e pode acontecer em diferentes temperaturas. Ebulição envolve formação de bolhas no interior quando as condições de pressão permitem a estabilidade do vapor. Misturas podem mudar de fase ao longo de intervalos de temperatura, portanto o padrão de patamares de uma substância pura não deve ser generalizado sem análise. Aquecimento desigual, superaquecimento e atrasos de nu…"
    }
   ],
   "relacoes": [
    "Q = m_transformada·L"
   ],
   "erroComum": "A energia de vaporização só pode ser aplicada à parcela que chegou à temperatura de ebulição. Antes disso, podem ser necessários aquecimento do gelo, fusão e aquecimento da água líquida."
  }
 },
 {
  "id": "t_154",
  "materia": "Física",
  "modulo": "Termologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 33,
  "titulo": "Propagação do calor",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare condução térmica e radiação entre superfícies.",
   "ideia": "Condução depende de gradiente de temperatura e condutividade. Radiação depende da quarta potência da temperatura absoluta. Convecção envolve movimento do fluido e não é calculada por estes dois modelos.",
   "formula": "Condução: P=kAΔT/L; radiação líquida: P=εσA(T⁴−T_amb⁴)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Mecanismo",
     "tipo": "select",
     "opcoes": [
      {
       "value": "conduction",
       "rotulo": "Condução através de uma placa"
      },
      {
       "value": "radiation",
       "rotulo": "Radiação para ambiente a 20 °C"
      }
     ],
     "padrao": "conduction"
    },
    {
     "key": "T",
     "rotulo": "Temperatura quente",
     "min": 20,
     "max": 200,
     "passo": 5,
     "padrao": 80,
     "unidade": "°C"
    },
    {
     "key": "A",
     "rotulo": "Área",
     "min": 0.1,
     "max": 2,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": "m²"
    },
    {
     "key": "material",
     "rotulo": "Condutividade k ou emissividade ×100",
     "min": 1,
     "max": 100,
     "passo": 1,
     "padrao": 50,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Taxa líquida de transferência",
      "value": 30000,
      "unit": "W"
     },
     {
      "label": "Parâmetro material",
      "value": 50,
      "unit": "W/(m·K)"
     }
    ],
    "explanation": "Condução estacionária: placa de 5 cm de espessura e face fria a 20 °C. A convecção exigiria outro coeficiente e condições de fluxo."
   },
   "desafio": {
    "question": "Qual mecanismo pode transportar calor através do vácuo?",
    "options": [
     "Condução por matéria",
     "Convecção",
     "Radiação eletromagnética"
    ],
    "answer": 2,
    "explanation": "Radiação não exige um meio material."
   }
  },
  "teoria": {
   "abertura": "Energia térmica pode ser transferida por condução, convecção e radiação.",
   "objetivos": [
    "Identificar mecanismo térmico",
    "Calcular condução estacionária"
   ],
   "prerequisitos": [
    "t_150",
    "t_152"
   ],
   "secoes": [
    {
     "titulo": "Três mecanismos de transferência térmica",
     "resumo": "Energia térmica pode ser transferida por condução, convecção e radiação. Na condução, interações microscópicas transportam energia sem exigir deslocamento macroscópico de matéria. Na convecção, o movimento de um fluido transporta energia; ele pode surgir por diferenças de densidade ou ser provocado por bombas e ventiladores. A radiação envolve ondas eletromagnéticas e pode ocorrer através do vácuo. Em muitas situaçõ…"
    },
    {
     "titulo": "Condução depende do gradiente térmico",
     "resumo": "Uma parede plana em regime estacionário conduz energia mais rapidamente quando a diferença de temperatura entre suas faces é maior ou sua espessura é menor. A área disponível e a condutividade térmica do material também importam. Regime estacionário significa que a distribuição de temperatura não muda com o tempo, embora energia continue atravessando a parede. Isolantes reduzem a taxa de transferência, mas não imped…"
    },
    {
     "titulo": "Radiação e interpretação do equilíbrio",
     "resumo": "Todo corpo acima do zero absoluto emite radiação térmica. A potência emitida depende da temperatura absoluta, da área e da emissividade; a transferência líquida depende também da radiação recebida do ambiente. Um corpo pode emitir e absorver energia à mesma taxa, mantendo sua temperatura. Cor e brilho visíveis não determinam sozinhos o comportamento em todos os comprimentos de onda. Fórmulas simples para convecção u…"
    }
   ],
   "relacoes": [
    "P_cond = kAΔT/L; P_rad,líquida = εσA(T⁴ − T_amb⁴)"
   ],
   "erroComum": "A lei de radiação térmica utiliza temperaturas absolutas. Converter para kelvin é indispensável antes da quarta potência; usar Celsius muda a relação física e pode gerar resultados sem sentido."
  }
 },
 {
  "id": "t_155",
  "materia": "Física",
  "modulo": "Termologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 34,
  "titulo": "Gases ideais e transformações gasosas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Comprima ou expanda um gás ideal em processos diferentes.",
   "ideia": "A equação de estado relaciona pressão, volume e temperatura absoluta. A trajetória do processo define como essas grandezas se ajustam e o trabalho realizado.",
   "formula": "pV=nRT; isotérmica: W=nRT ln(V₂/V₁); isobárica: W=pΔV",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Transformação",
     "tipo": "select",
     "opcoes": [
      {
       "value": "isotherm",
       "rotulo": "Isotérmica"
      },
      {
       "value": "isobar",
       "rotulo": "Isobárica"
      },
      {
       "value": "isochor",
       "rotulo": "Isocórica"
      }
     ],
     "padrao": "isotherm"
    },
    {
     "key": "T1",
     "rotulo": "Temperatura inicial",
     "min": 200,
     "max": 500,
     "passo": 10,
     "padrao": 300,
     "unidade": "K"
    },
    {
     "key": "V1",
     "rotulo": "Volume inicial",
     "min": 5,
     "max": 30,
     "passo": 1,
     "padrao": 10,
     "unidade": "L"
    },
    {
     "key": "ratio",
     "rotulo": "Fator de variação",
     "min": 0.5,
     "max": 2,
     "passo": 0.1,
     "padrao": 1.5,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Pressão final",
      "value": 166.28925236,
      "unit": "kPa"
     },
     {
      "label": "Temperatura final",
      "value": 300,
      "unit": "K"
     },
     {
      "label": "Volume final",
      "value": 15,
      "unit": "L"
     },
     {
      "label": "Trabalho do gás",
      "value": 1011.3673452805986,
      "unit": "J"
     }
    ],
    "explanation": "Um mol. O fator altera volume na isotérmica/isobárica e temperatura na isocórica. Expansão tem trabalho positivo."
   },
   "desafio": {
    "question": "Numa transformação isotérmica de um gás ideal, dobrar o volume faz a pressão:",
    "options": [
     "Cair à metade",
     "Dobrar",
     "Permanecer constante"
    ],
    "answer": 0,
    "explanation": "pV é constante quando n e T são fixos."
   }
  },
  "teoria": {
   "abertura": "Um gás em equilíbrio pode ser caracterizado por pressão, volume, temperatura e quantidade de matéria.",
   "objetivos": [
    "Interpretar processo isocórico",
    "Calcular trabalho isobárico"
   ],
   "prerequisitos": [
    "t_146",
    "t_150"
   ],
   "secoes": [
    {
     "titulo": "Estado de um gás e hipótese ideal",
     "resumo": "Um gás em equilíbrio pode ser caracterizado por pressão, volume, temperatura e quantidade de matéria. O modelo de gás ideal despreza o volume próprio das partículas e suas interações, exceto durante colisões idealizadas. Ele costuma aproximar melhor gases diluídos e afastados da condensação. A pressão resulta das interações das partículas com as paredes, enquanto a temperatura absoluta se relaciona à agitação térmic…"
    },
    {
     "titulo": "Transformações com uma grandeza constante",
     "resumo": "Na transformação isotérmica de uma quantidade fixa de gás ideal, pressão e volume são inversamente proporcionais. Na isobárica, o volume é proporcional à temperatura absoluta; na isocórica, a pressão é proporcional a essa temperatura. Essas relações são casos particulares da equação de estado. Se a quantidade de matéria mudar por vazamento ou entrada de gás, as razões simples para uma amostra fixa deixam de valer. T…"
    },
    {
     "titulo": "A equação de estado não descreve todo o processo",
     "resumo": "Conhecer estados inicial e final não determina automaticamente calor e trabalho trocados, pois essas transferências dependem do caminho entre os estados. Em um gráfico pressão por volume, o trabalho de uma expansão quase estática está relacionado à área sob a curva. Transformações rápidas podem apresentar diferenças entre pressão interna e externa, exigindo uma análise mais cuidadosa. A equação do gás ideal relacion…"
    }
   ],
   "relacoes": [
    "pV = nRT; para n fixo, p₁V₁/T₁ = p₂V₂/T₂"
   ],
   "erroComum": "A relação pV=nRT exige temperatura absoluta. Dobrar a leitura em Celsius não dobra a temperatura em kelvin; converta antes de comparar estados e mantenha fixa a quantidade de gás."
  }
 }
]
```
