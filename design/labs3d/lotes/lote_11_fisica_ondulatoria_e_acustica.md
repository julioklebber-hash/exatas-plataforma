# Lote 11 de 43: Física, Ondulatória e acústica

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (5):
- `t_163`: Ondas: conceitos e equação fundamental
- `t_164`: Reflexão, refração, difração e interferência
- `t_165`: Ondas sonoras e qualidade do som
- `t_166`: Efeito Doppler
- `t_167`: Cordas vibrantes e tubos sonoros (ondas estacionárias)

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_11_fisica_ondulatoria_e_acustica.js` (as cenas 3D);
2. ```json com o arquivo `lote_11_fisica_ondulatoria_e_acustica.json` (o conteúdo de apoio).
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
  "id": "t_163",
  "materia": "Física",
  "modulo": "Ondulatória e acústica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 42,
  "titulo": "Ondas: conceitos e equação fundamental",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Ajuste uma onda e observe frequência, comprimento e fase.",
   "ideia": "A velocidade de fase relaciona frequência e comprimento. O perfil espacial oscila enquanto a fase se propaga; partículas do meio não viajam com a onda neste modelo.",
   "formula": "y=A sen[2π(x/λ−ft)]; v=λf",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "A",
     "rotulo": "Amplitude",
     "min": 0.1,
     "max": 2,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "m"
    },
    {
     "key": "lambda",
     "rotulo": "Comprimento de onda",
     "min": 0.5,
     "max": 5,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "m"
    },
    {
     "key": "freq",
     "rotulo": "Frequência",
     "min": 0.5,
     "max": 5,
     "passo": 0.5,
     "padrao": 1,
     "unidade": "Hz"
    },
    {
     "key": "t",
     "rotulo": "Tempo",
     "min": 0,
     "max": 2,
     "passo": 0.05,
     "padrao": 0,
     "unidade": "s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Velocidade de fase",
      "value": 2,
      "unit": "m/s"
     },
     {
      "label": "Período",
      "value": 1,
      "unit": "s"
     },
     {
      "label": "Deslocamento em x=0",
      "value": 0,
      "unit": "m"
     }
    ],
    "explanation": "O modelo permite escolher λ e f, o que equivale a escolher diferentes velocidades de propagação. Num mesmo meio não dispersivo, v é fixa."
   },
   "desafio": {
    "question": "Num meio não dispersivo de velocidade fixa, dobrar f faz λ:",
    "options": [
     "Dobrar",
     "Permanecer constante",
     "Cair à metade"
    ],
    "answer": 2,
    "explanation": "λ=v/f."
   }
  },
  "teoria": {
   "abertura": "Uma onda transporta uma perturbação e pode transportar energia sem exigir transporte líquido de matéria junto com ela.",
   "objetivos": [
    "Identificar onda transversal",
    "Aplicar equação fundamental da onda"
   ],
   "prerequisitos": [
    "t_130"
   ],
   "secoes": [
    {
     "titulo": "Uma perturbação se propaga",
     "resumo": "Uma onda transporta uma perturbação e pode transportar energia sem exigir transporte líquido de matéria junto com ela. Em uma corda, pontos do material oscilam enquanto o padrão se desloca ao longo da corda. Ondas mecânicas precisam de um meio material; ondas eletromagnéticas podem propagar-se no vácuo. Ondas transversais apresentam oscilação perpendicular à propagação, enquanto ondas longitudinais apresentam oscila…"
    },
    {
     "titulo": "Período e comprimento de onda",
     "resumo": "O período mede o intervalo entre repetições em um ponto fixo, enquanto o comprimento de onda mede a separação espacial entre pontos em mesma fase. A frequência é o inverso do período. Durante um período, um padrão periódico progressivo avança um comprimento de onda; por isso, velocidade, frequência e comprimento de onda estão relacionados. A amplitude mede a intensidade da perturbação da grandeza representada, e não…"
    },
    {
     "titulo": "Velocidade de propagação e velocidade das partículas",
     "resumo": "A velocidade com que uma crista se desloca não deve ser confundida com a velocidade de oscilação de um ponto do meio. Em meios dispersivos, a velocidade pode depender da frequência, exigindo distinguir velocidades de fase e de grupo. Uma representação senoidal descreve um caso periódico ideal e pode ser combinada com outras para representar pulsos. A relação fundamental liga grandezas do mesmo modo de propagação; al…"
    }
   ],
   "relacoes": [
    "v = λf; T = 1/f"
   ],
   "erroComum": "Uma crista pode avançar enquanto um ponto do meio oscila localmente. A velocidade de propagação acompanha a fase da onda; a velocidade de uma partícula depende da variação temporal de sua posição."
  }
 },
 {
  "id": "t_164",
  "materia": "Física",
  "modulo": "Ondulatória e acústica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 43,
  "titulo": "Reflexão, refração, difração e interferência",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Some ondas coerentes e compare interferência e efeito de uma abertura.",
   "ideia": "A superposição soma deslocamentos. Diferença de fase altera a amplitude resultante. Difração é mais intensa quando a abertura é da ordem do comprimento de onda.",
   "formula": "A_res=2A|cos(Δφ/2)|; 1º mínimo: sen θ=λ/a",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "phase",
     "rotulo": "Diferença de fase",
     "min": 0,
     "max": 360,
     "passo": 5,
     "padrao": 90,
     "unidade": "°"
    },
    {
     "key": "A",
     "rotulo": "Amplitude de cada onda",
     "min": 0.5,
     "max": 3,
     "passo": 0.5,
     "padrao": 1,
     "unidade": "un."
    },
    {
     "key": "ratio",
     "rotulo": "Abertura / comprimento de onda",
     "min": 0.5,
     "max": 10,
     "passo": 0.5,
     "padrao": 2,
     "unidade": ""
    },
    {
     "key": "reflection",
     "rotulo": "Reflexão",
     "tipo": "select",
     "opcoes": [
      {
       "value": "fixed",
       "rotulo": "Extremidade fixa: inversão"
      },
      {
       "value": "free",
       "rotulo": "Extremidade livre: sem inversão"
      }
     ],
     "padrao": "fixed"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Amplitude da superposição",
      "value": 1.4142135623730951,
      "unit": "un."
     },
     {
      "label": "Ângulo do primeiro mínimo",
      "value": 30.000000000000004,
      "unit": "°"
     },
     {
      "label": "Reflexão do pulso",
      "value": "Inverte o deslocamento",
      "unit": ""
     }
    ],
    "explanation": "O gráfico soma duas ondas de mesma frequência. O cálculo de difração é para fenda simples; na refração, a frequência permanece e a velocidade pode mudar."
   },
   "desafio": {
    "question": "Duas ondas de mesma amplitude, frequência e fase oposta se superpõem idealmente com amplitude:",
    "options": [
     "Zero",
     "Igual à de uma onda",
     "Quatro vezes maior"
    ],
    "answer": 0,
    "explanation": "A defasagem de 180° produz interferência destrutiva completa."
   }
  },
  "teoria": {
   "abertura": "Quando uma onda encontra uma fronteira, parte de sua energia pode ser refletida e parte transmitida.",
   "objetivos": [
    "Interpretar condição de contorno",
    "Calcular superposição coerente"
   ],
   "prerequisitos": [
    "t_160",
    "t_163"
   ],
   "secoes": [
    {
     "titulo": "Onda encontra uma interface ou obstáculo",
     "resumo": "Quando uma onda encontra uma fronteira, parte de sua energia pode ser refletida e parte transmitida. A reflexão muda a direção de propagação; a transmissão pode ocorrer com velocidade e comprimento de onda diferentes. Para uma interface estacionária, a frequência se mantém. A fase da onda refletida pode mudar conforme as condições da fronteira. Em uma corda, por exemplo, uma extremidade fixa e uma extremidade livre …"
    },
    {
     "titulo": "Superposição explica a interferência",
     "resumo": "Quando ondas lineares se sobrepõem, o deslocamento resultante é a soma dos deslocamentos que cada uma produziria isoladamente. Ondas em fase podem reforçar-se; ondas em oposição de fase podem reduzir a amplitude resultante. Interferência destrutiva não significa que energia desapareceu do sistema: a distribuição espacial de energia é reorganizada. Para um padrão estável, as fontes precisam manter uma relação de fase…"
    },
    {
     "titulo": "Difração evidencia o caráter ondulatório",
     "resumo": "Difração é o espalhamento de ondas ao contornar obstáculos ou atravessar aberturas. Seu efeito torna-se particularmente perceptível quando as dimensões envolvidas são comparáveis ao comprimento de onda. Por isso, a aproximação de raios pode falhar em aberturas pequenas. Reflexão, refração, interferência e difração podem ocorrer no mesmo experimento; escolher uma descrição depende da escala e das condições. A superpo…"
    }
   ],
   "relacoes": [
    "Δφ = 2πΔr/λ; reforço em Δr = mλ para fontes inicialmente em fase"
   ],
   "erroComum": "Interferência destrutiva reduz a amplitude em uma região, mas a energia se redistribui no padrão completo. O resultado de duas senóides em um ponto não descreve sozinho o balanço de toda a onda."
  }
 },
 {
  "id": "t_165",
  "materia": "Física",
  "modulo": "Ondulatória e acústica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 44,
  "titulo": "Ondas sonoras e qualidade do som",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare altura, intensidade e timbre de um som sintético.",
   "ideia": "Altura perceptiva se relaciona à frequência; intensidade física depende de energia por área e tempo; timbre depende da composição espectral. O gráfico não reproduz áudio.",
   "formula": "β=10 log₁₀(I/I₀); sinal=sen(2πft)+a₂ sen(4πft)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "freq",
     "rotulo": "Frequência fundamental",
     "min": 100,
     "max": 1000,
     "passo": 50,
     "padrao": 400,
     "unidade": "Hz"
    },
    {
     "key": "level",
     "rotulo": "Nível de intensidade",
     "min": 20,
     "max": 100,
     "passo": 5,
     "padrao": 60,
     "unidade": "dB"
    },
    {
     "key": "harm",
     "rotulo": "Amplitude do segundo harmônico",
     "min": 0,
     "max": 1,
     "passo": 0.1,
     "padrao": 0.3,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Intensidade física",
      "value": 0.000001,
      "unit": "W/m²"
     },
     {
      "label": "Frequência fundamental",
      "value": 400,
      "unit": "Hz"
     },
     {
      "label": "Segundo harmônico",
      "value": 800,
      "unit": "Hz"
     }
    ],
    "explanation": "I₀=10⁻¹² W/m². O sinal desenhado é normalizado; serve para comparar timbre, não pressão sonora ou volume de reprodução."
   },
   "desafio": {
    "question": "O que distingue fisicamente o timbre de sons com mesma frequência fundamental?",
    "options": [
     "Apenas a velocidade do som no ar",
     "A composição de harmônicos e a evolução temporal",
     "Somente a distância até o observador"
    ],
    "answer": 1,
    "explanation": "Distribuição espectral e envelope temporal são relevantes ao timbre."
   }
  },
  "teoria": {
   "abertura": "No ar, o som se propaga como variações de pressão e densidade associadas ao movimento longitudinal das moléculas.",
   "objetivos": [
    "Distinguir qualidades sonoras",
    "Converter diferença em decibéis"
   ],
   "prerequisitos": [
    "t_163"
   ],
   "secoes": [
    {
     "titulo": "Som corresponde a uma perturbação mecânica",
     "resumo": "No ar, o som se propaga como variações de pressão e densidade associadas ao movimento longitudinal das moléculas. Ele precisa de um meio material e não atravessa o vácuo. A rapidez de propagação depende das propriedades do meio e de seu estado, incluindo a temperatura. As partículas do ar oscilam em torno de posições médias; não percorrem todo o trajeto entre a fonte e o ouvinte junto com a onda."
    },
    {
     "titulo": "Altura, intensidade e timbre são diferentes",
     "resumo": "A altura musical se relaciona principalmente à frequência: sons de frequência maior são percebidos como mais agudos. A intensidade física mede potência transportada por área, enquanto a sensação de volume envolve a resposta auditiva. O timbre depende da composição espectral e da evolução temporal do som, permitindo distinguir instrumentos que executam a mesma nota. Confundir altura com intensidade leva a interpretar…"
    },
    {
     "titulo": "Escala logarítmica e propagação",
     "resumo": "O nível sonoro em decibéis compara uma intensidade a uma referência por meio de um logaritmo. Aumentar o nível em dez decibéis corresponde a multiplicar a intensidade por dez, e não a somar dez unidades de intensidade. Para uma fonte pontual isotrópica em campo livre, a mesma potência se distribui em áreas esféricas maiores, reduzindo a intensidade com a distância. Reflexões, absorção, direcionalidade e obstáculos a…"
    }
   ],
   "relacoes": [
    "L = 10 log₁₀(I/I₀); I = P/(4πr²)"
   ],
   "erroComum": "Um som pode ser agudo e fraco, ou grave e intenso. Frequência e intensidade são propriedades distintas; os controles devem ser comparados separadamente antes de descrever a sensação auditiva."
  }
 },
 {
  "id": "t_166",
  "materia": "Física",
  "modulo": "Ondulatória e acústica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 45,
  "titulo": "Efeito Doppler",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Aproxime ou afaste fonte e observador para ouvir a mudança de frequência.",
   "ideia": "O efeito Doppler altera a frequência recebida pela mudança na taxa de chegada das frentes de onda. Os sinais dependem da convenção de aproximação.",
   "formula": "f′=f(v+v_o)/(v−v_s)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "freq",
     "rotulo": "Frequência emitida",
     "min": 100,
     "max": 1000,
     "passo": 50,
     "padrao": 500,
     "unidade": "Hz"
    },
    {
     "key": "vs",
     "rotulo": "Velocidade da fonte em direção ao observador",
     "min": -100,
     "max": 100,
     "passo": 5,
     "padrao": 20,
     "unidade": "m/s"
    },
    {
     "key": "vo",
     "rotulo": "Velocidade do observador em direção à fonte",
     "min": -50,
     "max": 50,
     "passo": 5,
     "padrao": 0,
     "unidade": "m/s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Frequência observada",
      "value": 530.9597523219815,
      "unit": "Hz"
     },
     {
      "label": "Comprimento à frente da fonte",
      "value": 0.646,
      "unit": "m"
     }
    ],
    "explanation": "Som no ar a 343 m/s, meio em repouso; velocidades positivas indicam aproximação. Domínio subsônico."
   },
   "desafio": {
    "question": "Quando fonte sonora se aproxima de observador parado, a frequência recebida tende a:",
    "options": [
     "Diminuir",
     "Não mudar",
     "Aumentar"
    ],
    "answer": 2,
    "explanation": "As frentes chegam em intervalos menores."
   }
  },
  "teoria": {
   "abertura": "O efeito Doppler descreve a diferença entre frequência emitida e frequência recebida quando fonte e observador se movem em relação ao meio ou entre si.",
   "objetivos": [
    "Separar emissão e recepção",
    "Calcular Doppler com fonte móvel"
   ],
   "prerequisitos": [
    "t_131",
    "t_163"
   ],
   "secoes": [
    {
     "titulo": "Movimento relativo altera a frequência observada",
     "resumo": "O efeito Doppler descreve a diferença entre frequência emitida e frequência recebida quando fonte e observador se movem em relação ao meio ou entre si. Para som, o meio fornece uma referência física: uma fonte em movimento comprime ou espaça as frentes de onda que emite. Um observador em movimento atravessa essas frentes com uma taxa diferente. Esses dois mecanismos não são idênticos, embora ambos possam aumentar a …"
    },
    {
     "titulo": "Separar aproximação da fonte e do observador",
     "resumo": "Uma fonte que se aproxima do observador reduz o comprimento de onda à sua frente, mantendo a frequência de emissão determinada por seu próprio mecanismo. Um observador que se aproxima de uma fonte parada encontra mais frentes de onda por segundo. A equação acústica combina esses efeitos com sinais definidos em relação ao sentido da aproximação. Identificar primeiro a geometria evita decorar combinações de sinais que…"
    },
    {
     "titulo": "Limites da expressão acústica",
     "resumo": "A forma usual para movimentos colineares pressupõe meio uniforme e velocidades da fonte inferiores à velocidade do som. Quando a fonte alcança ou supera essa velocidade, a organização das frentes de onda pode produzir ondas de choque, e a expressão simples não descreve toda a situação. O efeito Doppler da luz exige relações relativísticas, pois não existe um meio material privilegiado equivalente ao ar. Movimentos o…"
    }
   ],
   "relacoes": [
    "f_obs = f_fonte·(v + v_o)/(v − v_s)"
   ],
   "erroComum": "No som, o meio define uma referência física. Mover a fonte e mover o observador com a mesma rapidez não são substituições idênticas; verifique numerador, denominador e convenção de aproximação."
  }
 },
 {
  "id": "t_167",
  "materia": "Física",
  "modulo": "Ondulatória e acústica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 46,
  "titulo": "Cordas vibrantes e tubos sonoros (ondas estacionárias)",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Escolha uma corda ou tubo e compare frequências permitidas.",
   "ideia": "Condições nas extremidades selecionam modos estacionários. Uma corda fixa em ambos os extremos e um tubo aberto nos dois admitem todos os harmônicos; tubo fechado em um lado admite harmônicos ímpares idealmente.",
   "formula": "f_n=nv/(2L); tubo fechado: f_n=(2n−1)v/(4L)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "kind",
     "rotulo": "Sistema",
     "tipo": "select",
     "opcoes": [
      {
       "value": "string",
       "rotulo": "Corda com duas extremidades fixas"
      },
      {
       "value": "open",
       "rotulo": "Tubo aberto-aberto"
      },
      {
       "value": "closed",
       "rotulo": "Tubo aberto-fechado"
      }
     ],
     "padrao": "string"
    },
    {
     "key": "L",
     "rotulo": "Comprimento",
     "min": 0.2,
     "max": 3,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "m"
    },
    {
     "key": "mode",
     "rotulo": "Número do modo",
     "min": 1,
     "max": 6,
     "passo": 1,
     "padrao": 1,
     "unidade": ""
    },
    {
     "key": "v",
     "rotulo": "Velocidade da onda",
     "min": 100,
     "max": 400,
     "passo": 10,
     "padrao": 340,
     "unidade": "m/s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Frequência do modo",
      "value": 170,
      "unit": "Hz"
     },
     {
      "label": "Comprimento de onda",
      "value": 2,
      "unit": "m"
     },
     {
      "label": "Harmônico",
      "value": 1,
      "unit": ""
     }
    ],
    "explanation": "No tubo, o desenho representa deslocamento do ar; nó em extremidade fechada e ventre em aberta. Correções de extremidade ignoradas."
   },
   "desafio": {
    "question": "Um tubo ideal aberto em uma extremidade e fechado na outra apresenta:",
    "options": [
     "Apenas harmônicos ímpares",
     "Apenas harmônicos pares",
     "Todos os harmônicos"
    ],
    "answer": 0,
    "explanation": "As condições nó-ventre exigem comprimentos ímpares de λ/4."
   }
  },
  "teoria": {
   "abertura": "Uma onda estacionária resulta da superposição de ondas de mesma frequência que se propagam em sentidos opostos com amplitudes apropriadas.",
   "objetivos": [
    "Interpretar geometria estacionária",
    "Selecionar modos de tubo fechado"
   ],
   "prerequisitos": [
    "t_163",
    "t_164"
   ],
   "secoes": [
    {
     "titulo": "Ondas opostas podem formar um padrão fixo",
     "resumo": "Uma onda estacionária resulta da superposição de ondas de mesma frequência que se propagam em sentidos opostos com amplitudes apropriadas. O padrão apresenta posições de amplitude nula, chamadas nós, e posições de amplitude máxima, chamadas ventres. O desenho parece permanecer no lugar, embora pontos do meio continuem oscilando. As condições nas extremidades selecionam quais comprimentos de onda cabem no sistema, or…"
    },
    {
     "titulo": "Cordas e tubos impõem condições diferentes",
     "resumo": "Em uma corda presa nas duas extremidades, os extremos são nós de deslocamento e o comprimento contém um número inteiro de meios comprimentos de onda. Em um tubo aberto, a extremidade se aproxima de um ventre de deslocamento do ar e de um nó de variação de pressão. Em uma extremidade fechada, ocorre o contrário. Por isso, um tubo aberto nas duas pontas e um tubo fechado em apenas uma ponta apresentam sequências difer…"
    },
    {
     "titulo": "Harmônicos e aproximações físicas",
     "resumo": "No tubo ideal fechado em uma extremidade e aberto na outra, aparecem apenas múltiplos ímpares da frequência fundamental. Em cordas ideais e tubos abertos nas duas extremidades, a sequência inclui múltiplos inteiros. Instrumentos reais apresentam correções de extremidade, perdas, rigidez e acoplamento com caixas de ressonância. A velocidade de onda na corda depende da tensão e da massa por comprimento; no ar, depende…"
    }
   ],
   "relacoes": [
    "f_n = nv/(2L); f_n,fechado = (2n−1)v/(4L), n = 1,2,…"
   ],
   "erroComum": "No tubo aberto-fechado, o terceiro modo corresponde ao quinto harmônico da fundamental. A numeração dos modos percorre apenas os harmônicos ímpares; identifique a sequência antes de calcular."
  }
 }
]
```
