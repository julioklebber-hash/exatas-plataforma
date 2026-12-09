# Lote 14 de 43: Física, Magnetismo

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (5):
- `t_177`: Campo magnético e ímãs
- `t_178`: Força magnética sobre cargas e fios (já tem cena 3D: refaça mais densa)
- `t_179`: Campo de fio, espira e solenoide (já tem cena 3D: refaça mais densa)
- `t_180`: Indução eletromagnética: Faraday e Lenz
- `t_181`: Transformadores

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_14_fisica_magnetismo.js` (as cenas 3D);
2. ```json com o arquivo `lote_14_fisica_magnetismo.json` (o conteúdo de apoio).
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
  "id": "t_177",
  "materia": "Física",
  "modulo": "Magnetismo",
  "nivel": "Básico (Ensino Médio)",
  "numero": 56,
  "titulo": "Campo magnético e ímãs",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Gire um pequeno dipolo magnético em um campo uniforme.",
   "ideia": "Um ímã pode ser aproximado por um dipolo. Em campo uniforme, o torque tende a alinhar seu momento magnético ao campo; a força resultante translacional é nula nesse modelo.",
   "formula": "τ=μB sen θ; U=−μB cos θ",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mu",
     "rotulo": "Momento magnético",
     "min": 0.1,
     "max": 2,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "A·m²"
    },
    {
     "key": "B",
     "rotulo": "Campo uniforme",
     "min": 0.1,
     "max": 2,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": "T"
    },
    {
     "key": "theta",
     "rotulo": "Ângulo com o campo",
     "min": 0,
     "max": 180,
     "passo": 5,
     "padrao": 60,
     "unidade": "°"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Módulo do torque",
      "value": 0.4330127018922193,
      "unit": "N·m"
     },
     {
      "label": "Energia potencial",
      "value": -0.25000000000000006,
      "unit": "J"
     },
     {
      "label": "Orientação atual",
      "value": "Torque tende a alinhar",
      "unit": ""
     }
    ],
    "explanation": "O módulo do torque é máximo a 90°; a energia mínima ocorre alinhado ao campo."
   },
   "desafio": {
    "question": "Para um dipolo em campo uniforme, a orientação de menor energia é:",
    "options": [
     "Antiparalela ao campo",
     "Paralela ao campo",
     "Sempre perpendicular"
    ],
    "answer": 1,
    "explanation": "U=−μB cos θ é mínima em θ=0."
   }
  },
  "teoria": {
   "abertura": "O campo magnético descreve interações magnéticas em cada região do espaço.",
   "objetivos": [
    "Distinguir equilíbrios do dipolo",
    "Calcular torque magnético"
   ],
   "prerequisitos": [
    "t_169"
   ],
   "secoes": [
    {
     "titulo": "Campo magnético e orientação dos ímãs",
     "resumo": "O campo magnético descreve interações magnéticas em cada região do espaço. Uma pequena bússola tende a orientar seu eixo de acordo com esse campo, sem que isso signifique que a agulha indique sempre o norte geográfico. Ímãs possuem regiões chamadas polos norte e sul. Ao dividir um ímã comum, surgem novos ímãs com ambos os polos, e não polos isolados. Linhas de campo magnético formam circuitos fechados na descrição c…"
    },
    {
     "titulo": "Fontes magnéticas e superposição",
     "resumo": "Correntes elétricas produzem campo magnético, e propriedades microscópicas da matéria também contribuem para o magnetismo dos materiais. O campo total resulta da soma vetorial das contribuições, respeitando direção e sentido. A densidade de linhas em um desenho pode comunicar intensidade relativa, mas o número de linhas traçadas é uma escolha gráfica. A unidade SI do campo magnético B é o tesla. Campo uniforme signi…"
    },
    {
     "titulo": "Força e torque têm papéis diferentes",
     "resumo": "Um campo magnético pode exercer força sobre cargas em movimento e torque sobre dipolos magnéticos. Um ímã em campo uniforme pode tender a girar sem sofrer força resultante de translação; campos não uniformes podem também puxá-lo para determinadas regiões. A força sobre uma carga depende de sua velocidade em relação ao referencial adotado. Não se deve transferir automaticamente para o magnetismo a regra elétrica de q…"
    }
   ],
   "relacoes": [
    "τ⃗ = μ⃗ × B⃗"
   ],
   "erroComum": "O dipolo alinhado e o antiparalelo podem ter torque nulo. Compare a energia ao redor de cada orientação: mínimo indica estabilidade, enquanto máximo indica que uma pequena perturbação favorece afastamento."
  }
 },
 {
  "id": "t_178",
  "materia": "Física",
  "modulo": "Magnetismo",
  "nivel": "Básico (Ensino Médio)",
  "numero": 57,
  "titulo": "Força magnética sobre cargas e fios",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Compare força magnética em uma carga e em um fio.",
   "ideia": "A força magnética depende do produto vetorial e se anula para movimento/corrente paralelo ao campo. A força magnética sobre carga isolada não altera sua energia cinética.",
   "formula": "Carga: F=|q|vB sen θ; fio: F=ILB sen θ",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Objeto",
     "tipo": "select",
     "opcoes": [
      {
       "value": "charge",
       "rotulo": "Carga: q=1 μC, v=1000·controle m/s"
      },
      {
       "value": "wire",
       "rotulo": "Fio: L=1 m, I=controle A"
      }
     ],
     "padrao": "charge"
    },
    {
     "key": "rate",
     "rotulo": "Velocidade em milhares ou corrente",
     "min": 0,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "10³ m/s ou A"
    },
    {
     "key": "B",
     "rotulo": "Campo magnético",
     "min": 0,
     "max": 2,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": "T"
    },
    {
     "key": "theta",
     "rotulo": "Ângulo",
     "min": 0,
     "max": 180,
     "passo": 5,
     "padrao": 90,
     "unidade": "°"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Módulo da força",
      "value": 0.0024999999999999996,
      "unit": "N"
     },
     {
      "label": "Interpretação",
      "value": "Carga positiva de 1 μC",
      "unit": ""
     }
    ],
    "explanation": "O resultado é o módulo. O sentido é perpendicular ao movimento/corrente e ao campo, pela regra do produto vetorial."
   },
   "desafio": {
    "question": "A força magnética sobre uma carga em movimento faz trabalho instantâneo:",
    "options": [
     "Máximo",
     "Positivo sempre",
     "Nulo"
    ],
    "answer": 2,
    "explanation": "F é perpendicular à velocidade."
   }
  },
  "teoria": {
   "abertura": "Uma carga em movimento em um campo magnético sofre uma força perpendicular à velocidade e ao campo.",
   "objetivos": [
    "Reconhecer condição de força nula",
    "Calcular força em fio"
   ],
   "prerequisitos": [
    "t_124",
    "t_137",
    "t_177"
   ],
   "secoes": [
    {
     "titulo": "A força magnética depende da direção da velocidade",
     "resumo": "Uma carga em movimento em um campo magnético sofre uma força perpendicular à velocidade e ao campo. Seu módulo depende do seno do ângulo entre essas direções. Movimento paralelo ao campo não produz essa força, enquanto movimento perpendicular maximiza o módulo para valores fixos de carga, rapidez e campo. O sentido é determinado pelo produto vetorial e pelo sinal da carga: uma carga negativa recebe força oposta à in…"
    },
    {
     "titulo": "Curvar sem alterar a energia cinética",
     "resumo": "Como a força magnética é perpendicular à velocidade, seu trabalho instantâneo sobre uma carga puntiforme é nulo. Em campo uniforme e sem outras forças, a rapidez permanece constante, embora a direção mude. Para movimento inicialmente perpendicular, a trajetória é circular. Se houver componente paralela ao campo, ela se conserva e a trajetória pode ser helicoidal. A componente perpendicular determina o raio da hélice…"
    },
    {
     "titulo": "Força sobre um fio com corrente",
     "resumo": "Em um fio, muitas cargas móveis interagem com o campo. A força resultante sobre um segmento retilíneo pode ser expressa em função da corrente, do comprimento e da orientação do fio. A direção do vetor comprimento segue a corrente convencional. A expressão simples exige campo uniforme no trecho; fios curvos ou campos variáveis requerem somar contribuições de pequenos segmentos. A transferência de energia em motores e…"
    }
   ],
   "relacoes": [
    "F⃗_B = qv⃗×B⃗; F = |q|vB sen θ; F⃗_fio = Iℓ⃗×B⃗"
   ],
   "erroComum": "O fator seno fornece o módulo e zera no paralelismo. Para orientar a força, use a relação vetorial e o sinal da carga; inverter a carga inverte a força sem mudar o módulo."
  }
 },
 {
  "id": "t_179",
  "materia": "Física",
  "modulo": "Magnetismo",
  "nivel": "Básico (Ensino Médio)",
  "numero": 58,
  "titulo": "Campo de fio, espira e solenoide",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Compare campos de fio retilíneo, espira e solenoide.",
   "ideia": "Correntes geram campo magnético. A geometria distribui esse campo; as fórmulas usadas referem-se a pontos específicos e limites ideais.",
   "formula": "Fio: B=μ₀I/(2πr); espira: B=μ₀I/(2r); solenoide: B=μ₀nI",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Geometria",
     "tipo": "select",
     "opcoes": [
      {
       "value": "wire",
       "rotulo": "Fio longo: distância r"
      },
      {
       "value": "loop",
       "rotulo": "Centro de espira: raio r"
      },
      {
       "value": "solenoid",
       "rotulo": "Interior de solenoide longo"
      }
     ],
     "padrao": "wire"
    },
    {
     "key": "I",
     "rotulo": "Corrente",
     "min": 0,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "A"
    },
    {
     "key": "radius",
     "rotulo": "Distância / raio",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "cm"
    },
    {
     "key": "turns",
     "rotulo": "Espiras por metro do solenoide",
     "min": 100,
     "max": 2000,
     "passo": 100,
     "padrao": 500,
     "unidade": "m⁻¹"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Campo no ponto modelado",
      "value": 20,
      "unit": "μT"
     },
     {
      "label": "Local",
      "value": "A distância r do fio",
      "unit": ""
     }
    ],
    "explanation": "Ar/vácuo. O raio aplica-se a fio/espira; a densidade de espiras aplica-se ao solenoide. O sentido depende da corrente."
   },
   "desafio": {
    "question": "Num solenoide longo ideal, dobrar corrente e manter n fixo faz B:",
    "options": [
     "Dobrar",
     "Cair à metade",
     "Ficar igual"
    ],
    "answer": 0,
    "explanation": "B=μ₀nI."
   }
  },
  "teoria": {
   "abertura": "Uma corrente elétrica produz campo magnético ao redor de seu percurso.",
   "objetivos": [
    "Comparar campos de geometrias distintas",
    "Calcular campo de fio longo"
   ],
   "prerequisitos": [
    "t_172",
    "t_177"
   ],
   "secoes": [
    {
     "titulo": "Geometria da corrente determina o campo",
     "resumo": "Uma corrente elétrica produz campo magnético ao redor de seu percurso. O sentido do campo pode ser identificado pela regra da mão direita, usando o sentido convencional da corrente. Um fio retilíneo, uma espira e um solenoide organizam as contribuições de maneiras diferentes. Por isso, a intensidade não depende apenas da corrente, mas também da posição de observação e da geometria do condutor. Somar campos de vários…"
    },
    {
     "titulo": "Fio, centro de espira e interior de solenoide",
     "resumo": "Para um fio retilíneo muito longo, as linhas de campo são circunferências centradas no fio e o módulo diminui com a distância. No centro de uma espira circular, as contribuições dos segmentos se somam ao longo de seu eixo. Um solenoide longo reúne muitas espiras e produz campo aproximadamente uniforme em sua região interna, longe das extremidades. A densidade de espiras por comprimento, além da corrente, controla a …"
    },
    {
     "titulo": "Não extrapolar fórmulas para qualquer ponto",
     "resumo": "A expressão do centro de uma espira não fornece o campo em todo o espaço. A aproximação de solenoide longo não descreve bem suas extremidades, e o campo externo não é rigorosamente nulo em uma bobina finita. Materiais no núcleo podem aumentar e modificar o campo, com respostas que podem ser não lineares e apresentar histerese. Correntes variáveis também podem induzir campos elétricos. Antes de aplicar uma relação pr…"
    }
   ],
   "relacoes": [
    "B_fio = μ₀I/(2πr); B_espira,centro = μ₀I/(2R); B_solenoide ≈ μ₀nI"
   ],
   "erroComum": "Antes de substituir números, identifique onde o campo está sendo calculado e qual geometria foi selecionada. Espiras por metro não é o número total de espiras, e o raio não entra na expressão ideal do solenoide longo."
  }
 },
 {
  "id": "t_180",
  "materia": "Física",
  "modulo": "Magnetismo",
  "nivel": "Básico (Ensino Médio)",
  "numero": 59,
  "titulo": "Indução eletromagnética: Faraday e Lenz",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Varie o fluxo magnético e examine Faraday e Lenz.",
   "ideia": "Uma variação de fluxo induz força eletromotriz. O sinal da lei de Lenz representa oposição à variação do fluxo, não ao campo em qualquer circunstância.",
   "formula": "ε=−NΔΦ/Δt; ΔΦ=AΔB cos θ",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "N",
     "rotulo": "Número de espiras",
     "min": 1,
     "max": 200,
     "passo": 1,
     "padrao": 50,
     "unidade": ""
    },
    {
     "key": "A",
     "rotulo": "Área por espira",
     "min": 10,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "cm²"
    },
    {
     "key": "dB",
     "rotulo": "Variação de B normal à bobina",
     "min": -1,
     "max": 1,
     "passo": 0.05,
     "padrao": 0.2,
     "unidade": "T"
    },
    {
     "key": "dt",
     "rotulo": "Intervalo de tempo",
     "min": 0.1,
     "max": 5,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Força eletromotriz orientada",
      "value": -0.05,
      "unit": "V"
     },
     {
      "label": "Variação de fluxo por espira",
      "value": 0.001,
      "unit": "Wb"
     }
    ],
    "explanation": "Fluxo positivo aumenta: a corrente induzida, se o circuito fechar, cria campo que se opõe a esse aumento."
   },
   "desafio": {
    "question": "A lei de Lenz determina que o efeito induzido se opõe:",
    "options": [
     "Sempre ao campo magnético existente",
     "À variação do fluxo que o produz",
     "Sempre à corrente da bobina"
    ],
    "answer": 1,
    "explanation": "Essa oposição é consistente com conservação de energia."
   }
  },
  "teoria": {
   "abertura": "O fluxo magnético mede a contribuição do campo que atravessa uma superfície orientada.",
   "objetivos": [
    "Identificar condição para indução",
    "Calcular força eletromotriz média"
   ],
   "prerequisitos": [
    "t_140",
    "t_177"
   ],
   "secoes": [
    {
     "titulo": "Fluxo combina campo, área e orientação",
     "resumo": "O fluxo magnético mede a contribuição do campo que atravessa uma superfície orientada. Ele depende da componente perpendicular do campo, da área e de como o campo varia ao longo dela. Para campo uniforme e superfície plana, usa-se o cosseno do ângulo entre o campo e a normal, não entre o campo e o plano. Mudar a intensidade do campo, girar a superfície ou alterar sua área pode modificar o fluxo."
    },
    {
     "titulo": "Variação de fluxo produz força eletromotriz",
     "resumo": "A lei de Faraday relaciona a força eletromotriz induzida à taxa de variação do fluxo magnético. Uma bobina com várias espiras pode somar as contribuições, quando todas são atravessadas pelo mesmo fluxo. Uma corrente induzida só circula se houver um caminho condutor apropriado; a força eletromotriz pode existir mesmo em circuito aberto. A indução pode decorrer de campo variável ou do movimento de um condutor, e sua d…"
    },
    {
     "titulo": "Lenz estabelece o sentido da resposta",
     "resumo": "A lei de Lenz determina que a resposta induzida se opõe à variação do fluxo que a produz. Ela não afirma que o campo induzido sempre se opõe ao campo externo: se o fluxo externo estiver diminuindo, a resposta pode reforçá-lo para resistir à diminuição. Essa orientação é compatível com conservação de energia. Ao mover um ímã perto de uma espira resistiva, trabalho mecânico pode ser convertido em energia elétrica e té…"
    }
   ],
   "relacoes": [
    "Φ = BA cos θ; ε_ind = −N·dΦ/dt"
   ],
   "erroComum": "A bobina pode estar em campo magnético não nulo e apresentar força eletromotriz induzida zero. Examine o que muda no tempo: campo, área ou orientação; neste recorte, apenas a variação do campo é controlada."
  }
 },
 {
  "id": "t_181",
  "materia": "Física",
  "modulo": "Magnetismo",
  "nivel": "Básico (Ensino Médio)",
  "numero": 60,
  "titulo": "Transformadores",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Transforme tensão e corrente usando a razão de espiras.",
   "ideia": "Um transformador ideal em corrente alternada altera tensão e corrente inversamente, conservando potência. Ele não opera continuamente com tensão contínua constante.",
   "formula": "U₂/U₁=N₂/N₁; I₂/I₁=N₁/N₂",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "U",
     "rotulo": "Tensão eficaz primária",
     "min": 10,
     "max": 240,
     "passo": 10,
     "padrao": 120,
     "unidade": "V"
    },
    {
     "key": "ratio",
     "rotulo": "Razão N₂/N₁",
     "min": 0.1,
     "max": 3,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": ""
    },
    {
     "key": "P",
     "rotulo": "Potência da carga ideal",
     "min": 0,
     "max": 1000,
     "passo": 50,
     "padrao": 200,
     "unidade": "W"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Tensão eficaz secundária",
      "value": 60,
      "unit": "V"
     },
     {
      "label": "Corrente eficaz primária",
      "value": 1.6666666666666667,
      "unit": "A"
     },
     {
      "label": "Corrente eficaz secundária",
      "value": 3.3333333333333335,
      "unit": "A"
     }
    ],
    "explanation": "Fluxo alternado comum às bobinas; sem perdas no núcleo, resistência ou dispersão. A potência é a mesma nos dois lados."
   },
   "desafio": {
    "question": "Num transformador ideal elevador de tensão, para mesma potência, a corrente secundária:",
    "options": [
     "Aumenta também",
     "Não muda",
     "Diminui"
    ],
    "answer": 2,
    "explanation": "U₁I₁=U₂I₂."
   }
  },
  "teoria": {
   "abertura": "Um transformador utiliza a indução eletromagnética para transferir energia entre circuitos acoplados magneticamente.",
   "objetivos": [
    "Explicar necessidade de fluxo variável",
    "Aplicar transformação ideal"
   ],
   "prerequisitos": [
    "t_174",
    "t_180"
   ],
   "secoes": [
    {
     "titulo": "Duas bobinas compartilham fluxo variável",
     "resumo": "Um transformador utiliza a indução eletromagnética para transferir energia entre circuitos acoplados magneticamente. A corrente variável no primário produz fluxo variável, que induz tensão no secundário. O núcleo ajuda a conduzir o fluxo compartilhado, mas não cria energia. Uma tensão contínua constante não sustenta a operação ideal de transformação após o transitório inicial; além disso, pode causar aquecimento exc…"
    },
    {
     "titulo": "Razão de espiras e balanço de potência",
     "resumo": "No transformador ideal, as tensões são proporcionais ao número de espiras, pois cada volta recebe a mesma taxa de variação de fluxo. Se a tensão aumenta no secundário, a corrente disponível diminui na mesma proporção para conservar potência. Essa relação se refere ao funcionamento ideal com carga e desprezo de perdas. Um transformador elevador de tensão não é um amplificador de energia. O comportamento da carga do s…"
    },
    {
     "titulo": "Perdas e limites dos materiais",
     "resumo": "Transformadores reais apresentam resistência dos enrolamentos, perdas no núcleo, fluxo de dispersão e limites de saturação. Parte da potência recebida é convertida em aquecimento. Frequência e forma de onda influenciam o dimensionamento; a razão de espiras não basta para garantir funcionamento adequado em qualquer alimentação. As equações simples costumam usar valores eficazes de sinais periódicos em regime estacion…"
    }
   ],
   "relacoes": [
    "V_s/V_p = N_s/N_p; V_pI_p = V_sI_s"
   ],
   "erroComum": "A relação de espiras pressupõe fluxo variável, como no funcionamento em corrente alternada. Uma fonte contínua pode causar um transitório ao ligar, mas não mantém a tensão secundária descrita pelo modelo ideal de operação alternada."
  }
 }
]
```
