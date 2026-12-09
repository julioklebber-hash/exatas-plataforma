# Lote 21 de 43: Química, Fundamentos

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (5):
- `t_207`: Matéria, propriedades e transformações
- `t_208`: Misturas e métodos de separação
- `t_209`: Modelos atômicos (já tem cena 3D: refaça mais densa)
- `t_210`: Distribuição eletrônica e números quânticos básicos (já tem cena 3D: refaça mais densa)
- `t_211`: Tabela periódica e propriedades periódicas

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_21_quimica_fundamentos.js` (as cenas 3D);
2. ```json com o arquivo `lote_21_quimica_fundamentos.json` (o conteúdo de apoio).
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
  "id": "t_207",
  "materia": "Química",
  "modulo": "Fundamentos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 1,
  "titulo": "Matéria, propriedades e transformações",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Aqueça água e acompanhe fase, temperatura e transformação física.",
   "ideia": "No aquecimento, a energia pode elevar a temperatura ou promover mudança de fase. Fusão e ebulição não alteram a identidade química da água. A densidade é uma propriedade intensiva; massa e energia são extensivas.",
   "formula": "Q = mcΔT; Q_f = mL_f; Q_v = mL_v",
   "hipoteses": "Água inicialmente como gelo a 0 °C, pressão de 1 atm; sem perdas; L_f=334 kJ/kg, c_líquido=4,18 e c_vapor≈2,01 kJ/(kg·°C), L_v=2256 kJ/kg. Faixa limitada a cerca de 295 °C, com capacidades térmicas constantes aproximadas.",
   "controles": [
    {
     "key": "q",
     "rotulo": "Energia fornecida por massa",
     "min": 0,
     "max": 3400,
     "passo": 50,
     "padrao": 500,
     "unidade": "kJ/kg"
    },
    {
     "key": "m",
     "rotulo": "Massa de água",
     "min": 0.1,
     "max": 2,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "kg"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Temperatura",
      "value": 39.71291866028709,
      "unit": "°C"
     },
     {
      "label": "Estado",
      "value": "Água líquida",
      "unit": ""
     },
     {
      "label": "Calor total",
      "value": 500,
      "unit": "kJ"
     }
    ],
    "explanation": "A amostra está em água líquida. Nas coexistências de fases, o calor muda a proporção entre fases sem elevar a temperatura. A substância continua sendo H₂O.",
    "table": {
     "columns": [
      "Propriedade",
      "Valor"
     ],
     "rows": [
      [
       "Massa (extensiva)",
       "1 kg"
      ],
      [
       "Temperatura (intensiva)",
       "39,713 °C"
      ],
      [
       "Transformação",
       "Física, sem formação de nova substância"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Durante a fusão de gelo puro a pressão constante, como o calor recebido é empregado?",
    "options": [
     "Eleva continuamente a temperatura enquanto há gelo.",
     "Promove mudança de fase com temperatura constante.",
     "Transforma H₂O em outra substância."
    ],
    "answer": 1,
    "explanation": "O calor latente aumenta a fração líquida; a temperatura permanece no ponto de fusão enquanto coexistirem as fases."
   }
  },
  "teoria": {
   "abertura": "Matéria ocupa espaço e possui massa, mas essas duas medidas não identificam uma substância.",
   "objetivos": [
    "Distinguir propriedades intensivas e extensivas",
    "Explicar a diferença entre transformação física e química"
   ],
   "prerequisitos": [],
   "secoes": [
    {
     "titulo": "Propriedades que identificam a matéria",
     "resumo": "Matéria ocupa espaço e possui massa, mas essas duas medidas não identificam uma substância. Massa e volume dependem do tamanho da amostra; densidade, temperatura de fusão e outras propriedades intensivas podem ajudar a distingui-la quando temperatura e pressão estão especificadas. Uma propriedade física é observada sem exigir a formação de outras substâncias. Uma propriedade química descreve a possibilidade de trans…"
    },
    {
     "titulo": "Transformar o estado ou transformar a composição",
     "resumo": "Na fusão, partículas mudam sua organização e mobilidade sem que a identidade química da substância necessariamente mude. Já uma combustão envolve reorganização de átomos e formação de produtos. A energia transferida pode elevar a temperatura ou promover uma mudança de fase. Por isso, calor recebido não é sinônimo de aumento de temperatura: durante a fusão de uma substância pura, a pressão constante, duas fases coexi…"
    },
    {
     "titulo": "O que uma curva permite concluir",
     "resumo": "Patamares de temperatura dependem da composição e das condições do processo. Misturas comuns podem fundir ou ferver em intervalos, e existem misturas especiais com comportamento constante em uma dessas transições. Cor, bolhas ou precipitado são indícios úteis de transformação, mas precisam ser interpretados no contexto: bolhas também podem ser vapor de um líquido. Identificar reação exige combinar evidências sobre c…"
    }
   ],
   "relacoes": [
    "ρ = m/V"
   ],
   "erroComum": "Duas amostras a 0 °C podem ter proporções diferentes de gelo e água. Confira também a energia fornecida e a fase; a temperatura isolada não identifica toda a condição da amostra."
  }
 },
 {
  "id": "t_208",
  "materia": "Química",
  "modulo": "Fundamentos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 2,
  "titulo": "Misturas e métodos de separação",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Escolha misturas e compare o método de separação adequado.",
   "ideia": "A separação aproveita diferenças de tamanho, densidade, solubilidade, volatilidade ou magnetismo; não exige mudar a identidade das substâncias. Métodos podem ser combinados.",
   "formula": "Propriedade distinta → operação de separação",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Areia e água"
      },
      {
       "value": "1",
       "rotulo": "Sal e água"
      },
      {
       "value": "2",
       "rotulo": "Óleo e água"
      },
      {
       "value": "3",
       "rotulo": "Etanol e água"
      },
      {
       "value": "4",
       "rotulo": "Ferro e areia"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "b",
     "rotulo": "Comparar com",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Areia e água"
      },
      {
       "value": "1",
       "rotulo": "Sal e água"
      },
      {
       "value": "2",
       "rotulo": "Óleo e água"
      },
      {
       "value": "3",
       "rotulo": "Etanol e água"
      },
      {
       "value": "4",
       "rotulo": "Ferro e areia"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Areia e água",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Sal e água",
      "unit": ""
     }
    ],
    "explanation": "Filtração retém partículas insolúveis; não remove sais dissolvidos. Destilação permite recuperar o solvente; evaporação isolada recupera apenas o soluto.",
    "table": {
     "columns": [
      "Característica",
      "Areia e água",
      "Sal e água"
     ],
     "rows": [
      [
       "Componentes",
       "Sólido insolúvel + líquido",
       "Solução homogênea"
      ],
      [
       "Propriedade explorada",
       "Tamanho das partículas",
       "Volatilidade"
      ],
      [
       "Método",
       "Filtração",
       "Destilação simples"
      ],
      [
       "Produtos/limite",
       "Areia no filtro; água passa",
       "Água condensada; sal no frasco"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Uma solução contém sal completamente dissolvido. O que um filtro de papel comum faz?",
    "options": [
     "Retém todo o sal.",
     "Retém a água.",
     "Não separa o sal dissolvido da água."
    ],
    "answer": 2,
    "explanation": "Íons dissolvidos atravessam poros do filtro; use a diferença de volatilidade, por exemplo."
   }
  },
  "teoria": {
   "abertura": "Uma mistura reúne mais de uma substância e pode apresentar uma ou várias fases.",
   "objetivos": [
    "Escolher métodos a partir de propriedades físicas",
    "Distinguir número de fases e número de componentes"
   ],
   "prerequisitos": [
    "t_207"
   ],
   "secoes": [
    {
     "titulo": "Composição e aparência são critérios diferentes",
     "resumo": "Uma mistura reúne mais de uma substância e pode apresentar uma ou várias fases. Água com sal completamente dissolvido é homogênea na escala macroscópica, embora contenha componentes diferentes. Água com óleo apresenta fases distintas. O número de componentes não é necessariamente igual ao de fases: gelo e água líquida podem ser duas fases da mesma substância. O método de separação deve explorar uma propriedade que r…"
    },
    {
     "titulo": "Escolher a propriedade que permite separar",
     "resumo": "Filtração retém partículas sólidas suficientemente grandes em um meio poroso, enquanto decantação explora a separação por densidade após repouso ou centrifugação. Na destilação, diferenças de volatilidade permitem enriquecer o vapor em determinados componentes e condensá-lo depois. Extração depende da distribuição de um soluto entre fases, e cromatografia combina afinidades diferentes pelas fases móvel e estacionári…"
    },
    {
     "titulo": "Separação eficiente tem condições e limites",
     "resumo": "Um filtro comum não retém sal dissolvido, porque os íons atravessam seus poros com a solução. Uma destilação simples também não garante componentes absolutamente puros em qualquer mistura: proximidade de volatilidades e azeótropos limitam a separação. Antes de montar uma sequência, identifique fases, solubilidade, densidade e estabilidade térmica. Para areia, sal e água, filtrar primeiro e depois evaporar ou destila…"
    }
   ],
   "relacoes": [],
   "erroComum": "Observar água transparente após uma operação não garante ausência de substâncias dissolvidas. Identifique o que o método consegue remover e preserve a diferença entre aparência, composição e qualidade da amostra."
  }
 },
 {
  "id": "t_209",
  "materia": "Química",
  "modulo": "Fundamentos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 3,
  "titulo": "Modelos atômicos",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Compare o que cada modelo atômico explica e o que não explica.",
   "ideia": "Modelos são representações com escopo. Dalton descreveu átomos e proporções químicas; Thomson incluiu elétrons; Rutherford propôs o núcleo; Bohr introduziu níveis energéticos. Orbitais quânticos não são órbitas clássicas.",
   "formula": "Modelo → evidências explicadas → limites",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Dalton"
      },
      {
       "value": "1",
       "rotulo": "Thomson"
      },
      {
       "value": "2",
       "rotulo": "Rutherford"
      },
      {
       "value": "3",
       "rotulo": "Bohr"
      },
      {
       "value": "4",
       "rotulo": "Quântico"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "b",
     "rotulo": "Comparar com",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Dalton"
      },
      {
       "value": "1",
       "rotulo": "Thomson"
      },
      {
       "value": "2",
       "rotulo": "Rutherford"
      },
      {
       "value": "3",
       "rotulo": "Bohr"
      },
      {
       "value": "4",
       "rotulo": "Quântico"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Dalton",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Thomson",
      "unit": ""
     }
    ],
    "explanation": "O modelo de Dalton explica regularidades estequiométricas, mas não a estrutura interna. O elétron revela divisibilidade do átomo.",
    "table": {
     "columns": [
      "Característica",
      "Dalton",
      "Thomson"
     ],
     "rows": [
      [
       "Estrutura proposta",
       "Átomos como unidades materiais",
       "Elétrons em carga positiva difusa"
      ],
      [
       "Evidência relacionada",
       "Proporções em reações",
       "Raios catódicos"
      ],
      [
       "Limite principal",
       "Não inclui partículas subatômicas",
       "Não explica espalhamento de grandes ângulos"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual resultado motivou a proposta de núcleo pequeno e denso?",
    "options": [
     "Deflexões intensas de uma pequena fração de partículas alfa.",
     "Todas as partículas foram igualmente desviadas.",
     "Elétrons foram observados em trajetórias fotográficas."
    ],
    "answer": 0,
    "explanation": "O espalhamento de Rutherford revela concentração da carga positiva e grande volume externo pouco denso."
   }
  },
  "teoria": {
   "abertura": "Um modelo atômico é uma representação que explica um conjunto de observações dentro de determinado alcance.",
   "objetivos": [
    "Relacionar modelos atômicos às evidências que explicam",
    "Distinguir elemento, isótopo e íon"
   ],
   "prerequisitos": [
    "t_207"
   ],
   "secoes": [
    {
     "titulo": "Modelos respondem a evidências",
     "resumo": "Um modelo atômico é uma representação que explica um conjunto de observações dentro de determinado alcance. Dalton organizou a interpretação das proporções em reações usando átomos; Thomson incorporou a existência do elétron. O espalhamento de partículas no experimento associado a Rutherford indicou que a carga positiva e grande parte da massa estavam concentradas em uma região muito pequena. Essas propostas não são…"
    },
    {
     "titulo": "Do núcleo aos níveis de energia",
     "resumo": "A existência do núcleo esclarece a distribuição de massa e carga, mas uma descrição planetária clássica não explica adequadamente a estabilidade atômica nem os espectros discretos. Bohr introduziu estados permitidos de energia para descrever o hidrogênio e espécies semelhantes. Uma transição entre estados envolve uma diferença definida de energia, absorvida ou emitida. O modelo quântico posterior representa o elétro…"
    },
    {
     "titulo": "Identidade, carga e alcance de cada representação",
     "resumo": "O número de prótons identifica o elemento químico. Átomos com o mesmo número de prótons e diferentes números de nêutrons são isótopos; ganhar ou perder elétrons produz íons, sem mudar o elemento. Um esquema de camadas é útil para contagens introdutórias, mas não deve ser confundido com o desenho completo dos orbitais. Ao comparar modelos, indique qual evidência explica cada um e qual fenômeno fica fora de seu alcanc…"
    }
   ],
   "relacoes": [
    "A = Z + N"
   ],
   "erroComum": "O acerto de uma previsão não torna um modelo universal. Relacione cada evidência ao seu alcance: núcleo, estabilidade e espectros são problemas diferentes, que exigem hipóteses adequadas à pergunta."
  }
 },
 {
  "id": "t_210",
  "materia": "Química",
  "modulo": "Fundamentos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 4,
  "titulo": "Distribuição eletrônica e números quânticos básicos",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Preencha subníveis e examine a ocupação eletrônica de átomos leves.",
   "ideia": "O preenchimento respeita energia, Pauli e Hund. Cada orbital comporta dois elétrons com spins opostos. n indica camada; l identifica subnível; m_l identifica orbital e m_s o spin.",
   "formula": "Capacidade do subnível = 2(2l+1)",
   "hipoteses": "Átomos neutros de Z=1 a 20 no estado fundamental; recorte evita exceções de metais de transição.",
   "controles": [
    {
     "key": "z",
     "rotulo": "Número atômico Z",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 11,
     "unidade": ""
    },
    {
     "key": "view",
     "rotulo": "Representação",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Subníveis"
      },
      {
       "value": "1",
       "rotulo": "Camadas"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Configuração",
      "value": "1s⁽2⁾ 2s⁽2⁾ 2p⁽6⁾ 3s⁽1⁾",
      "unit": ""
     },
     {
      "label": "n do último subnível",
      "value": 3,
      "unit": ""
     },
     {
      "label": "l do último subnível",
      "value": 0,
      "unit": ""
     }
    ],
    "explanation": "Compare subníveis com camadas: o 4s começa a preencher após 3p neste recorte. Os números quânticos permitidos obedecem l=0…n−1, m_l=−l…+l e m_s=±1/2.",
    "table": {
     "columns": [
      "Região",
      "Elétrons",
      "n",
      "l"
     ],
     "rows": [
      [
       "1s",
       2,
       1,
       0
      ],
      [
       "2s",
       2,
       2,
       0
      ],
      [
       "2p",
       6,
       2,
       1
      ],
      [
       "3s",
       1,
       3,
       0
      ]
     ]
    },
    "bars": [
     {
      "label": "1s",
      "value": 2,
      "unit": "elétrons"
     },
     {
      "label": "2s",
      "value": 2,
      "unit": "elétrons"
     },
     {
      "label": "2p",
      "value": 6,
      "unit": "elétrons"
     },
     {
      "label": "3s",
      "value": 1,
      "unit": "elétrons"
     }
    ]
   },
   "desafio": {
    "question": "Quantos elétrons cabem no subnível p completo?",
    "options": [
     "2",
     "6",
     "10"
    ],
    "answer": 1,
    "explanation": "p tem três orbitais (m_l=−1,0,+1), cada um com dois elétrons."
   }
  },
  "teoria": {
   "abertura": "A descrição quântica organiza estados eletrônicos por números quânticos.",
   "objetivos": [
    "Interpretar os quatro números quânticos",
    "Construir configurações respeitando Pauli, Hund e o estado de carga"
   ],
   "prerequisitos": [
    "t_209"
   ],
   "secoes": [
    {
     "titulo": "Estados eletrônicos e números quânticos",
     "resumo": "A descrição quântica organiza estados eletrônicos por números quânticos. O número principal n está associado ao nível e à extensão espacial; l identifica o subnível, com valores de zero a n−1. Para cada l, o número m varia de −l a +l, identificando orbitais no subnível. O spin possui duas projeções possíveis. Um orbital representa uma distribuição de probabilidade, e não uma órbita circular percorrida por um elétron…"
    },
    {
     "titulo": "Preencher não é apenas somar elétrons",
     "resumo": "O princípio de Pauli permite no máximo dois elétrons por orbital com spins opostos. A regra de Hund orienta a ocupação inicial de orbitais de mesma energia por elétrons desemparelhados antes do pareamento. Esquemas de ordem energética são úteis para configurações fundamentais, mas apresentam exceções, especialmente em metais de transição. Cada subnível tem uma capacidade definida pelo número de orbitais: s, p, d e f…"
    },
    {
     "titulo": "Átomos neutros, íons e exceções",
     "resumo": "Em um átomo neutro, a contagem de elétrons coincide com Z. Para um cátion, subtraia elétrons; para um ânion, acrescente-os. A remoção ocorre dos estados ocupados apropriados à espécie, e em metais de transição os elétrons ns costumam sair antes dos (n−1)d. Assim, repetir mecanicamente a ordem de preenchimento ao contrário pode falhar. A configuração ajuda a interpretar valência, magnetismo e periodicidade, mas não d…"
    }
   ],
   "relacoes": [
    "Número de orbitais do subnível = 2l + 1"
   ],
   "erroComum": "Uma caixa representa um orbital, que pode estar vazio ou ocupado. Conte as setas para encontrar elétrons e use o número de caixas para reconhecer orbitais, sem confundir as duas contagens."
  }
 },
 {
  "id": "t_211",
  "materia": "Química",
  "modulo": "Fundamentos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 5,
  "titulo": "Tabela periódica e propriedades periódicas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare posição periódica e tendências em elementos do terceiro período.",
   "ideia": "No mesmo período, a carga nuclear efetiva geralmente aumenta e o raio diminui. Energias de ionização apresentam irregularidades por subníveis e pareamento; tendências não são leis monotônicas absolutas.",
   "formula": "Grupo e período organizam padrões de valência",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Sódio"
      },
      {
       "value": "1",
       "rotulo": "Magnésio"
      },
      {
       "value": "2",
       "rotulo": "Alumínio"
      },
      {
       "value": "3",
       "rotulo": "Enxofre"
      },
      {
       "value": "4",
       "rotulo": "Cloro"
      },
      {
       "value": "5",
       "rotulo": "Argônio"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "b",
     "rotulo": "Comparar com",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Sódio"
      },
      {
       "value": "1",
       "rotulo": "Magnésio"
      },
      {
       "value": "2",
       "rotulo": "Alumínio"
      },
      {
       "value": "3",
       "rotulo": "Enxofre"
      },
      {
       "value": "4",
       "rotulo": "Cloro"
      },
      {
       "value": "5",
       "rotulo": "Argônio"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Sódio",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Magnésio",
      "unit": ""
     }
    ],
    "explanation": "O sódio tende a formar Na⁺ em compostos iônicos. Mg tende a perder dois elétrons, gerando Mg²⁺.",
    "table": {
     "columns": [
      "Característica",
      "Sódio",
      "Magnésio"
     ],
     "rows": [
      [
       "Número atômico",
       "11",
       "12"
      ],
      [
       "Grupo / período",
       "1 / 3",
       "2 / 3"
      ],
      [
       "Elétrons de valência",
       "1",
       "2"
      ],
      [
       "Tendência no período",
       "Raio relativamente grande; perde e⁻ com facilidade",
       "Menor raio que Na; maior 1ª ionização"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Por que a 1ª energia de ionização não aumenta de forma estrita de Na a Ar?",
    "options": [
     "Porque o número atômico diminui.",
     "Porque todos têm configuração igual.",
     "Porque subníveis e pareamento criam exceções."
    ],
    "answer": 2,
    "explanation": "A atração nuclear compete com energia dos subníveis e repulsões eletrônicas."
   }
  },
  "teoria": {
   "abertura": "A tabela periódica ordena elementos por número atômico e reúne padrões recorrentes de configuração eletrônica.",
   "objetivos": [
    "Explicar tendências periódicas por carga efetiva e níveis eletrônicos",
    "Evitar confundir eletronegatividade com energia de ionização"
   ],
   "prerequisitos": [
    "t_210"
   ],
   "secoes": [
    {
     "titulo": "Periodicidade nasce da estrutura eletrônica",
     "resumo": "A tabela periódica ordena elementos por número atômico e reúne padrões recorrentes de configuração eletrônica. Elementos de um mesmo grupo frequentemente compartilham características de valência, embora não sejam quimicamente idênticos. Os períodos se relacionam à ocupação de níveis principais. A tabela permite formular tendências de tamanho, energia de ionização e eletronegatividade, mas sua leitura precisa conside…"
    },
    {
     "titulo": "Carga nuclear efetiva e blindagem",
     "resumo": "Elétrons internos reduzem parte da atração nuclear percebida pelos mais externos, fenômeno conhecido como blindagem. Ao avançar em um período, a carga nuclear aumenta e, em linhas gerais, o raio diminui. Ao descer um grupo, níveis adicionais costumam aumentar o tamanho. Retirar um elétron exige energia; depois que uma camada de valência foi removida, uma ionização seguinte pode exigir energia muito maior. Esses salt…"
    },
    {
     "titulo": "Tendências não são regras sem exceção",
     "resumo": "Energia de ionização, afinidade eletrônica e eletronegatividade descrevem processos diferentes. A primeira se refere à retirada de elétrons de espécies gasosas; a eletronegatividade compara a atração por elétrons em ligações. Exceções envolvem pareamento, subníveis e estabilidade relativa das configurações. Íons do mesmo elemento também têm raios diferentes do átomo neutro: perder elétrons frequentemente contrai a e…"
    }
   ],
   "relacoes": [],
   "erroComum": "Uma seta geral na tabela não resolve automaticamente comparações em direções concorrentes. Confira se os elementos estão no mesmo grupo ou período e se a propriedade possui dados disponíveis no recorte."
  }
 }
]
```
