# Lote 02 de 43: Física, Cinemática

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_125`: Movimento uniforme (MU)
- `t_126`: Movimento uniformemente variado (MUV)
- `t_127`: Queda livre e lançamento vertical
- `t_128`: Gráficos do movimento
- `t_129`: Lançamento horizontal e oblíquo
- `t_130`: Movimento circular uniforme

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_02_fisica_cinematica.js` (as cenas 3D);
2. ```json com o arquivo `lote_02_fisica_cinematica.json` (o conteúdo de apoio).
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
  "id": "t_125",
  "materia": "Física",
  "modulo": "Cinemática",
  "nivel": "Básico (Ensino Médio)",
  "numero": 4,
  "titulo": "Movimento uniforme (MU)",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Desloque uma partícula em movimento uniforme.",
   "ideia": "Em uma dimensão, velocidade constante produz posição linear no tempo. Velocidade negativa representa sentido oposto ao eixo escolhido.",
   "formula": "s = s₀ + vt",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "s0",
     "rotulo": "Posição inicial",
     "min": -30,
     "max": 30,
     "passo": 1,
     "padrao": 0,
     "unidade": "m"
    },
    {
     "key": "v",
     "rotulo": "Velocidade",
     "min": -15,
     "max": 15,
     "passo": 1,
     "padrao": 5,
     "unidade": "m/s"
    },
    {
     "key": "t",
     "rotulo": "Tempo",
     "min": 0,
     "max": 10,
     "passo": 0.1,
     "padrao": 3,
     "unidade": "s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Posição",
      "value": 15,
      "unit": "m"
     },
     {
      "label": "Deslocamento",
      "value": 15,
      "unit": "m"
     },
     {
      "label": "Distância percorrida",
      "value": 15,
      "unit": "m"
     }
    ],
    "explanation": "A inclinação do gráfico posição × tempo é a velocidade."
   },
   "desafio": {
    "question": "No MU com v < 0, a posição:",
    "options": [
     "Diminui com o tempo",
     "Permanece constante",
     "Tem aceleração positiva"
    ],
    "answer": 0,
    "explanation": "Velocidade negativa significa inclinação negativa de s(t)."
   }
  },
  "teoria": {
   "abertura": "O movimento uniforme em uma trajetória orientada apresenta velocidade escalar constante.",
   "objetivos": [
    "Interpretar posição e velocidade com sinal",
    "Encontrar instante de passagem"
   ],
   "prerequisitos": [
    "t_122"
   ],
   "secoes": [
    {
     "titulo": "Posição depende do referencial",
     "resumo": "O movimento uniforme em uma trajetória orientada apresenta velocidade escalar constante. A posição informa onde o móvel está em relação a uma origem; ela pode ser positiva, negativa ou nula sem determinar sozinha o sentido do movimento. O deslocamento é a diferença entre posição final e inicial. Um móvel pode atravessar a origem e continuar no mesmo sentido. É o sinal da velocidade, em relação à orientação escolhida…"
    },
    {
     "titulo": "Como a função horária é construída",
     "resumo": "Se a velocidade é constante, intervalos de tempo iguais correspondem a deslocamentos iguais. Multiplicar a velocidade pela duração fornece a variação da posição; somar a posição inicial localiza o móvel no sistema escolhido. No gráfico posição por tempo, essa relação produz uma reta cuja inclinação é a velocidade. Uma reta mais inclinada em módulo representa maior rapidez quando as escalas dos eixos são as mesmas. O…"
    },
    {
     "titulo": "Encontro e distância percorrida",
     "resumo": "Dois móveis se encontram quando ocupam a mesma posição no mesmo instante e no mesmo referencial. Igualar suas funções horárias permite calcular esse evento, mas a solução temporal deve pertencer ao intervalo em que as descrições são válidas. A distância percorrida é não negativa; no movimento uniforme ela é o módulo da velocidade multiplicado pela duração. Se o movimento muda de velocidade em etapas, cada trecho exi…"
    }
   ],
   "relacoes": [
    "x(t) = x₀ + v·(t − t₀)"
   ],
   "erroComum": "Um corpo situado à esquerda da origem pode caminhar para a direita. O sentido está no sinal da velocidade; a posição informa onde ele está em relação à origem escolhida."
  }
 },
 {
  "id": "t_126",
  "materia": "Física",
  "modulo": "Cinemática",
  "nivel": "Básico (Ensino Médio)",
  "numero": 5,
  "titulo": "Movimento uniformemente variado (MUV)",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare posição e velocidade com aceleração constante.",
   "ideia": "A aceleração controla a taxa de variação da velocidade. A posição é quadrática no tempo quando a aceleração é não nula.",
   "formula": "v = v₀ + at; s = v₀t + at²/2",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "v0",
     "rotulo": "Velocidade inicial",
     "min": -10,
     "max": 10,
     "passo": 1,
     "padrao": 3,
     "unidade": "m/s"
    },
    {
     "key": "a",
     "rotulo": "Aceleração",
     "min": -5,
     "max": 5,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "m/s²"
    },
    {
     "key": "t",
     "rotulo": "Tempo",
     "min": 0,
     "max": 10,
     "passo": 0.1,
     "padrao": 2,
     "unidade": "s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Posição",
      "value": 10,
      "unit": "m"
     },
     {
      "label": "Velocidade",
      "value": 7,
      "unit": "m/s"
     },
     {
      "label": "Aceleração",
      "value": 2,
      "unit": "m/s²"
     }
    ],
    "explanation": "A velocidade pode mudar de sinal; nesse instante o móvel inverte o sentido."
   },
   "desafio": {
    "question": "Se a aceleração é constante e não nula, o gráfico velocidade × tempo é:",
    "options": [
     "Parábola",
     "Reta inclinada",
     "Circunferência"
    ],
    "answer": 1,
    "explanation": "v(t)=v₀+at é linear."
   }
  },
  "teoria": {
   "abertura": "No movimento uniformemente variado, a aceleração escalar permanece constante.",
   "objetivos": [
    "Distinguir sentido e aceleração",
    "Separar distância e deslocamento no MUV"
   ],
   "prerequisitos": [
    "t_125"
   ],
   "secoes": [
    {
     "titulo": "Aceleração é variação da velocidade",
     "resumo": "No movimento uniformemente variado, a aceleração escalar permanece constante. Isso significa que a velocidade muda por quantidades iguais em tempos iguais, e não que a posição varie sempre da mesma forma. A aceleração positiva não implica necessariamente aumento da rapidez: se a velocidade for negativa, uma aceleração positiva inicialmente reduz seu módulo. Movimento acelerado ou retardado depende da comparação entr…"
    },
    {
     "titulo": "Duas integrações com significado físico",
     "resumo": "A relação entre velocidade e tempo é linear porque a aceleração é constante. O deslocamento corresponde à área com sinal sob o gráfico da velocidade; nesse caso, um trapézio cuja altura é a duração. Essa área conduz à função quadrática da posição. Eliminando o tempo entre as duas relações, obtém-se a equação de Torricelli. Cada fórmula expressa o mesmo modelo, mas organiza os dados de maneira diferente, conforme a g…"
    },
    {
     "titulo": "Inversão de sentido e uso das raízes",
     "resumo": "Quando a velocidade passa por zero, o móvel pode inverter o sentido, mesmo que a aceleração permaneça igual. O instante de parada não significa ausência de aceleração. Equações quadráticas de posição podem fornecer dois instantes, correspondentes a duas passagens pelo mesmo lugar. Devem ser mantidas somente soluções dentro do intervalo físico do problema. A distância percorrida exige separar os trechos antes e depoi…"
    }
   ],
   "relacoes": [
    "v = v₀ + aΔt; x = x₀ + v₀Δt + aΔt²/2; v² = v₀² + 2aΔx"
   ],
   "erroComum": "Se o móvel avança e retorna, parte do deslocamento se cancela. A distância soma os módulos dos trechos e continua aumentando, mesmo quando a posição volta ao valor inicial."
  }
 },
 {
  "id": "t_127",
  "materia": "Física",
  "modulo": "Cinemática",
  "nivel": "Básico (Ensino Médio)",
  "numero": 6,
  "titulo": "Queda livre e lançamento vertical",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Solte ou lance verticalmente um corpo e encontre o instante de chegada ao solo.",
   "ideia": "A gravidade acelera para baixo tanto na subida quanto na descida. O modelo encerra o movimento no primeiro contato com o solo.",
   "formula": "y = h₀ + v₀t − gt²/2; t_queda = (v₀ + √(v₀²+2gh₀))/g",
   "hipoteses": "Campo gravitacional uniforme; g = 9,81 m/s²; sem resistência do ar; sem rebote.",
   "controles": [
    {
     "key": "h0",
     "rotulo": "Altura inicial",
     "min": 1,
     "max": 60,
     "passo": 1,
     "padrao": 20,
     "unidade": "m"
    },
    {
     "key": "v0",
     "rotulo": "Velocidade inicial para cima",
     "min": 0,
     "max": 30,
     "passo": 1,
     "padrao": 0,
     "unidade": "m/s"
    },
    {
     "key": "pct",
     "rotulo": "Fração do voo",
     "min": 0,
     "max": 100,
     "passo": 1,
     "padrao": 50,
     "unidade": "%"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Altura",
      "value": 15,
      "unit": "m"
     },
     {
      "label": "Velocidade vertical",
      "value": -9.904544411531507,
      "unit": "m/s"
     },
     {
      "label": "Tempo total de voo",
      "value": 2.019275109384609,
      "unit": "s"
     },
     {
      "label": "Altura máxima",
      "value": 20,
      "unit": "m"
     }
    ],
    "explanation": "Sem resistência do ar; g = 9,81 m/s² e o solo corresponde a y=0."
   },
   "desafio": {
    "question": "No ponto mais alto de um lançamento vertical, a aceleração é:",
    "options": [
     "Zero",
     "Para cima",
     "Para baixo, igual a g"
    ],
    "answer": 2,
    "explanation": "A velocidade se anula momentaneamente, mas a gravidade permanece."
   }
  },
  "teoria": {
   "abertura": "Perto da superfície terrestre, uma queda livre ideal é descrita apenas pela interação gravitacional, desprezando a resistência do ar.",
   "objetivos": [
    "Reconhecer simetria no voo ideal",
    "Calcular altura de lançamento vertical"
   ],
   "prerequisitos": [
    "t_126"
   ],
   "secoes": [
    {
     "titulo": "O movimento vertical sob ação da gravidade",
     "resumo": "Perto da superfície terrestre, uma queda livre ideal é descrita apenas pela interação gravitacional, desprezando a resistência do ar. A aceleração aponta para baixo tanto durante a subida quanto durante a descida. O corpo lançado para cima perde rapidez até atingir a altura máxima; depois passa a descer com rapidez crescente. A escolha de um eixo positivo para cima torna a aceleração negativa, mas essa convenção não…"
    },
    {
     "titulo": "O ponto mais alto não elimina o peso",
     "resumo": "No topo de um lançamento vertical, a componente vertical da velocidade é momentaneamente zero. A aceleração continua dirigida para baixo e, por isso, o corpo começa a descer logo depois. Igualar a velocidade a zero permite encontrar o tempo de subida. Substituir esse tempo na função da posição fornece a elevação máxima em relação ao lançamento. Em trajetórias que começam e terminam na mesma altura, sem resistência, …"
    },
    {
     "titulo": "Alturas, impacto e condições do modelo",
     "resumo": "A altura inicial deve ser mantida quando o lançamento ocorre acima do chão. O instante de impacto é uma solução da equação da posição para a altura de chegada, e pode diferir do dobro do tempo de subida. Massas diferentes possuem a mesma aceleração gravitacional no modelo ideal, mas o arrasto pode produzir quedas reais diferentes. O valor de g é uma aproximação local; para grandes mudanças de altitude, ele não pode …"
    }
   ],
   "relacoes": [
    "y = y₀ + v₀Δt − gΔt²/2; vᵧ = v₀ − gΔt"
   ],
   "erroComum": "Subida e descida têm a mesma duração apenas entre os mesmos níveis, sob gravidade uniforme e sem resistência. Partir de uma plataforma exige resolver o encontro com o solo separadamente."
  }
 },
 {
  "id": "t_128",
  "materia": "Física",
  "modulo": "Cinemática",
  "nivel": "Básico (Ensino Médio)",
  "numero": 7,
  "titulo": "Gráficos do movimento",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Explore como a inclinação e a área relacionam os gráficos do movimento.",
   "ideia": "A derivada de s(t) é v(t), e a de v(t) é a(t). A área orientada sob v(t) fornece deslocamento, não necessariamente distância.",
   "formula": "v(t) = v₀ + at; Δs = v₀t + at²/2",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "v0",
     "rotulo": "Velocidade inicial",
     "min": -10,
     "max": 10,
     "passo": 1,
     "padrao": -4,
     "unidade": "m/s"
    },
    {
     "key": "a",
     "rotulo": "Aceleração",
     "min": -3,
     "max": 3,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "m/s²"
    },
    {
     "key": "t",
     "rotulo": "Tempo final",
     "min": 1,
     "max": 10,
     "passo": 1,
     "padrao": 5,
     "unidade": "s"
    },
    {
     "key": "view",
     "rotulo": "Gráfico",
     "tipo": "select",
     "opcoes": [
      {
       "value": "s",
       "rotulo": "Posição"
      },
      {
       "value": "v",
       "rotulo": "Velocidade"
      },
      {
       "value": "a",
       "rotulo": "Aceleração"
      }
     ],
     "padrao": "s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Deslocamento / área sob v(t)",
      "value": 5,
      "unit": "m"
     },
     {
      "label": "Velocidade final",
      "value": 6,
      "unit": "m/s"
     },
     {
      "label": "Inclinação de v(t)",
      "value": 2,
      "unit": "m/s²"
     }
    ],
    "explanation": "As unidades do eixo vertical mudam com o gráfico selecionado; áreas abaixo do eixo contam negativamente."
   },
   "desafio": {
    "question": "A área orientada sob o gráfico v × t representa:",
    "options": [
     "Deslocamento",
     "Aceleração",
     "Velocidade final"
    ],
    "answer": 0,
    "explanation": "Integrar velocidade no tempo dá deslocamento."
   }
  },
  "teoria": {
   "abertura": "Um gráfico posição por tempo mostra onde o móvel se encontra em cada instante.",
   "objetivos": [
    "Ler a inclinação de v×t",
    "Calcular área em v×t"
   ],
   "prerequisitos": [
    "t_125",
    "t_126"
   ],
   "secoes": [
    {
     "titulo": "Cada gráfico responde a uma pergunta",
     "resumo": "Um gráfico posição por tempo mostra onde o móvel se encontra em cada instante. Um gráfico velocidade por tempo informa como a posição está mudando, enquanto um gráfico aceleração por tempo informa como a velocidade muda. A forma desenhada não representa necessariamente a trajetória espacial do corpo. Uma parábola em posição por tempo pode descrever um movimento retilíneo, pois o eixo horizontal representa tempo e nã…"
    },
    {
     "titulo": "Inclinações e áreas conectam as grandezas",
     "resumo": "A inclinação de uma secante no gráfico posição por tempo fornece a velocidade média no intervalo. A inclinação da tangente fornece a velocidade instantânea. No gráfico velocidade por tempo, a inclinação corresponde à aceleração. A área algébrica sob a velocidade fornece o deslocamento, e a área sob a aceleração fornece a variação de velocidade. Regiões abaixo do eixo temporal contribuem com sinal negativo; somar mód…"
    },
    {
     "titulo": "Interpretar escalas e mudanças de sentido",
     "resumo": "Antes de comparar dois gráficos, confira unidades, intervalos e escalas. Uma inclinação visualmente maior pode resultar apenas de eixos desenhados de forma diferente. Quando a velocidade cruza zero e troca de sinal, há inversão de sentido; quando apenas toca zero, é preciso examinar os instantes vizinhos. A distância total corresponde à área sob o módulo da velocidade. Segmentos descontínuos podem representar uma id…"
    }
   ],
   "relacoes": [
    "Δx = ∫v(t)dt; Δv = ∫a(t)dt"
   ],
   "erroComum": "Um ponto alto no gráfico de posição não implica velocidade alta. Compare a mudança de posição por intervalo de tempo; uma curva horizontal pode representar repouso em qualquer posição."
  }
 },
 {
  "id": "t_129",
  "materia": "Física",
  "modulo": "Cinemática",
  "nivel": "Básico (Ensino Médio)",
  "numero": 8,
  "titulo": "Lançamento horizontal e oblíquo",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Mude o ângulo e a altura de lançamento e observe a trajetória.",
   "ideia": "As componentes horizontal e vertical são independentes no campo uniforme sem arrasto. Um lançamento horizontal tem ângulo zero; o lançamento oblíquo combina duas componentes iniciais.",
   "formula": "x=v₀ cos θ·t; y=h₀+v₀ sen θ·t−gt²/2",
   "hipoteses": "g=9,81 m/s²; solo horizontal; sem arrasto ou rebote.",
   "controles": [
    {
     "key": "v",
     "rotulo": "Velocidade inicial",
     "min": 1,
     "max": 40,
     "passo": 1,
     "padrao": 20,
     "unidade": "m/s"
    },
    {
     "key": "theta",
     "rotulo": "Ângulo",
     "min": 0,
     "max": 90,
     "passo": 1,
     "padrao": 45,
     "unidade": "°"
    },
    {
     "key": "h0",
     "rotulo": "Altura inicial",
     "min": 0,
     "max": 30,
     "passo": 1,
     "padrao": 0,
     "unidade": "m"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Alcance horizontal",
      "value": 40.77471967380224,
      "unit": "m"
     },
     {
      "label": "Tempo até o solo",
      "value": 2.8832080782326095,
      "unit": "s"
     },
     {
      "label": "Altura máxima",
      "value": 10.19367991845056,
      "unit": "m"
     }
    ],
    "explanation": "O alcance máximo a 45° só vale para partida e chegada no mesmo nível, nas hipóteses deste modelo."
   },
   "desafio": {
    "question": "Sem arrasto, com partida e chegada na mesma altura, qual ângulo maximiza o alcance para v₀ fixo?",
    "options": [
     "30°",
     "45°",
     "90°"
    ],
    "answer": 1,
    "explanation": "O alcance é v₀² sen(2θ)/g e sen(2θ) chega a 1 em θ=45°."
   }
  },
  "teoria": {
   "abertura": "No lançamento oblíquo ideal, a velocidade inicial é decomposta em uma componente horizontal e outra vertical.",
   "objetivos": [
    "Identificar independência das componentes",
    "Calcular lançamento horizontal"
   ],
   "prerequisitos": [
    "t_124",
    "t_127"
   ],
   "secoes": [
    {
     "titulo": "Separar os eixos revela dois movimentos",
     "resumo": "No lançamento oblíquo ideal, a velocidade inicial é decomposta em uma componente horizontal e outra vertical. Desprezando o ar e considerando gravidade uniforme, a componente horizontal permanece constante, enquanto a vertical varia com aceleração dirigida para baixo. Os movimentos acontecem simultaneamente e compartilham o mesmo tempo. Essa independência das equações por eixo não significa que existam dois corpos: …"
    },
    {
     "titulo": "Tempo de voo antes do alcance",
     "resumo": "A equação vertical determina quando o projétil chega à altura desejada. Esse instante, substituído na equação horizontal, fornece o alcance até aquele ponto. No ponto mais alto, a velocidade vertical zera, mas a horizontal normalmente permanece diferente de zero. A trajetória parabólica resulta da eliminação do tempo entre as equações. Para partida e chegada na mesma altura, a simetria permite obter uma expressão de…"
    },
    {
     "titulo": "O alcance máximo depende das hipóteses",
     "resumo": "O ângulo de quarenta e cinco graus maximiza o alcance somente no modelo sem ar, com velocidade inicial fixa e alturas inicial e final iguais. Quando o alvo está em outro nível, a expressão simplificada deixa de valer e a equação vertical precisa ser resolvida. Um lançamento horizontal corresponde a velocidade vertical inicial nula, mas não a aceleração nula. Em aplicações reais, arrasto, vento, rotação do projétil e…"
    }
   ],
   "relacoes": [
    "x = x₀ + v₀ cos θ·t; y = y₀ + v₀ sen θ·t − gt²/2"
   ],
   "erroComum": "A gravidade vertical não reduz a velocidade horizontal no modelo sem ar. Para localizar o impacto, encontre o tempo pela altura e use esse mesmo tempo no movimento horizontal."
  }
 },
 {
  "id": "t_130",
  "materia": "Física",
  "modulo": "Cinemática",
  "nivel": "Básico (Ensino Médio)",
  "numero": 9,
  "titulo": "Movimento circular uniforme",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Relacione frequência, período e velocidade no movimento circular.",
   "ideia": "No MCU o módulo da velocidade é constante, mas a direção muda. A aceleração aponta para o centro.",
   "formula": "ω=2πf; v=ωr; T=1/f; a_c=ω²r",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "r",
     "rotulo": "Raio",
     "min": 0.5,
     "max": 10,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "m"
    },
    {
     "key": "freq",
     "rotulo": "Frequência",
     "min": 0.1,
     "max": 3,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": "Hz"
    },
    {
     "key": "t",
     "rotulo": "Tempo",
     "min": 0,
     "max": 10,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Velocidade tangencial",
      "value": 6.283185307179586,
      "unit": "m/s"
     },
     {
      "label": "Período",
      "value": 2,
      "unit": "s"
     },
     {
      "label": "Ângulo acumulado",
      "value": 3.141592653589793,
      "unit": "rad"
     },
     {
      "label": "Aceleração centrípeta",
      "value": 19.739208802178716,
      "unit": "m/s²"
     }
    ],
    "explanation": "A seta do desenho é tangente à trajetória; o raio aponta para o centro."
   },
   "desafio": {
    "question": "No MCU, a aceleração é:",
    "options": [
     "Tangencial e constante em direção",
     "Nula",
     "Centrípeta"
    ],
    "answer": 2,
    "explanation": "O vetor velocidade muda de direção mesmo com módulo constante."
   }
  },
  "teoria": {
   "abertura": "No movimento circular uniforme, o móvel percorre uma circunferência com rapidez constante.",
   "objetivos": [
    "Distinguir velocidade angular e tangencial",
    "Relacionar frequência e aceleração"
   ],
   "prerequisitos": [
    "t_124",
    "t_125"
   ],
   "secoes": [
    {
     "titulo": "Rapidez constante e velocidade variável",
     "resumo": "No movimento circular uniforme, o móvel percorre uma circunferência com rapidez constante. A velocidade é tangente à trajetória e muda continuamente de direção. Por ser uma grandeza vetorial, essa mudança implica aceleração, mesmo sem aumento ou redução da rapidez. A aceleração centrípeta aponta para o centro da circunferência. Ela não é uma força adicional: descreve uma propriedade do movimento que deverá ser produ…"
    },
    {
     "titulo": "Do arco ao ângulo",
     "resumo": "O comprimento de um arco é proporcional ao raio e ao ângulo central medido em radianos. Dividindo essa relação por um intervalo de tempo, obtemos a conexão entre rapidez linear e velocidade angular. O período mede o tempo de uma volta, enquanto a frequência conta voltas por unidade de tempo. Pontos de um disco rígido em rotação compartilham velocidade angular, mas pontos mais afastados do eixo possuem maior rapidez …"
    },
    {
     "titulo": "Como comparar a aceleração centrípeta",
     "resumo": "Mantendo a rapidez linear, aumentar o raio reduz a aceleração centrípeta, pois a direção muda mais lentamente. Mantendo a velocidade angular, aumentar o raio aumenta essa aceleração. Não há contradição: são comparações com diferentes grandezas mantidas constantes. Uma volta completa possui deslocamento vetorial nulo, mas distância percorrida igual ao comprimento da circunferência. É preciso distinguir também velocid…"
    }
   ],
   "relacoes": [
    "v = ωr; ω = 2π/T = 2πf; a_c = v²/r = ω²r"
   ],
   "erroComum": "A seta de velocidade representa m/s e a de aceleração representa m/s². Seus comprimentos gráficos dependem da escala; compare relações físicas e valores, não apenas qual seta parece maior."
  }
 }
]
```
