# Lote 16 de 43: Física, Mecânica avançada

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_186`: Movimento harmônico simples (MHS)
- `t_187`: Pêndulo simples, massa-mola e energia no MHS
- `t_188`: Dinâmica do corpo rígido: momento de inércia e rolamento
- `t_189`: Momento angular e sua conservação (já tem cena 3D: refaça mais densa)
- `t_190`: Gravitação avançada: órbitas e energia (já tem cena 3D: refaça mais densa)
- `t_191`: Referenciais não inerciais e forças fictícias

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_16_fisica_mecanica_avancada.js` (as cenas 3D);
2. ```json com o arquivo `lote_16_fisica_mecanica_avancada.json` (o conteúdo de apoio).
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
  "id": "t_186",
  "materia": "Física",
  "modulo": "Mecânica avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 65,
  "titulo": "Movimento harmônico simples (MHS)",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Percorra uma oscilação harmônica e compare posição, velocidade e aceleração.",
   "ideia": "No MHS a força restauradora é proporcional e oposta ao deslocamento. Posição e aceleração têm sinais opostos; velocidade é máxima no centro.",
   "formula": "x=Acos(ωt+φ); v=−Aωsen(ωt+φ); a=−ω²x",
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
     "key": "T",
     "rotulo": "Período",
     "min": 0.5,
     "max": 5,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "s"
    },
    {
     "key": "phase",
     "rotulo": "Fase inicial",
     "min": 0,
     "max": 360,
     "passo": 15,
     "padrao": 0,
     "unidade": "°"
    },
    {
     "key": "t",
     "rotulo": "Tempo",
     "min": 0,
     "max": 10,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": "s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Deslocamento",
      "value": 6.123233995736766e-17,
      "unit": "m"
     },
     {
      "label": "Velocidade",
      "value": -3.141592653589793,
      "unit": "m/s"
     },
     {
      "label": "Aceleração",
      "value": -6.043389719322356e-16,
      "unit": "m/s²"
     }
    ],
    "explanation": "Amplitude e período constantes; sem amortecimento ou força externa periódica."
   },
   "desafio": {
    "question": "No centro da oscilação harmônica ideal, a rapidez é:",
    "options": [
     "Nula",
     "Máxima",
     "Sempre igual à amplitude"
    ],
    "answer": 1,
    "explanation": "A energia é integralmente cinética quando o potencial elástico é mínimo."
   }
  },
  "teoria": {
   "abertura": "O movimento harmônico simples é uma oscilação na qual a aceleração é proporcional ao afastamento do equilíbrio e aponta no sentido oposto.",
   "objetivos": [
    "Relacionar extremos do MHS",
    "Calcular velocidade harmônica"
   ],
   "prerequisitos": [
    "t_130",
    "t_136"
   ],
   "secoes": [
    {
     "titulo": "Força restauradora linear produz MHS",
     "resumo": "O movimento harmônico simples é uma oscilação na qual a aceleração é proporcional ao afastamento do equilíbrio e aponta no sentido oposto. Essa relação faz o movimento repetir-se de forma senoidal. A posição de equilíbrio é o ponto em que a força restauradora resultante se anula. Um sistema pode oscilar sem ser harmônico simples: se a força não for aproximadamente linear ou houver dissipação relevante, a forma e o p…"
    },
    {
     "titulo": "Fase conecta posição, velocidade e aceleração",
     "resumo": "A amplitude determina o máximo afastamento, enquanto a fase indica o estágio da oscilação. Nos extremos, a velocidade é zero e o módulo da aceleração é máximo. Ao atravessar o equilíbrio, a rapidez é máxima e a aceleração restauradora é zero. Portanto, velocidade e aceleração não atingem seus máximos nos mesmos instantes. A frequência angular se relaciona ao período, mas não deve ser confundida com a frequência em c…"
    },
    {
     "titulo": "Energia se alterna entre formas",
     "resumo": "No oscilador ideal, a energia mecânica se conserva e alterna entre parcelas cinética e potencial. Aumentar a amplitude aumenta a energia total, enquanto o período do modelo linear permanece independente da amplitude. Essa independência não é universal para toda oscilação. Atrito reduz gradualmente a amplitude em um movimento amortecido, e uma força periódica externa pode sustentar ou ampliar a oscilação. Ressonância…"
    }
   ],
   "relacoes": [
    "x = A cos(ωt+φ); a = −ω²x; T = 2π/ω"
   ],
   "erroComum": "Amplitude é medida em metros, enquanto rapidez é medida em metros por segundo. A relação v_máx=ωA envolve também o período; dois osciladores com mesma amplitude podem ter velocidades máximas diferentes."
  }
 },
 {
  "id": "t_187",
  "materia": "Física",
  "modulo": "Mecânica avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 66,
  "titulo": "Pêndulo simples, massa-mola e energia no MHS",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare períodos de um pêndulo e de um sistema massa-mola.",
   "ideia": "O pêndulo de pequena amplitude tem período quase independente da massa. O sistema massa-mola tem período proporcional à raiz quadrada da massa e inversamente à raiz da rigidez.",
   "formula": "Pêndulo: T≈2π√(L/g); mola: T=2π√(m/k)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Oscilador",
     "tipo": "select",
     "opcoes": [
      {
       "value": "pendulum",
       "rotulo": "Pêndulo a 10°"
      },
      {
       "value": "spring",
       "rotulo": "Massa-mola com A=0,1 m"
      }
     ],
     "padrao": "pendulum"
    },
    {
     "key": "L",
     "rotulo": "Comprimento do pêndulo",
     "min": 0.2,
     "max": 3,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "m"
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
     "key": "K",
     "rotulo": "Constante da mola",
     "min": 10,
     "max": 200,
     "passo": 10,
     "padrao": 50,
     "unidade": "N/m"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Período",
      "value": 2.0060666807106475,
      "unit": "s"
     },
     {
      "label": "Frequência",
      "value": 0.4984879164862809,
      "unit": "Hz"
     },
     {
      "label": "Energia mecânica",
      "value": 0.14903594295023934,
      "unit": "J"
     }
    ],
    "explanation": "Pêndulo: pequenas amplitudes, fio sem massa, sem amortecimento; k aplica-se somente à mola."
   },
   "desafio": {
    "question": "Duplicar a massa do pêndulo ideal de pequena amplitude, mantendo L, faz seu período:",
    "options": [
     "Dobrar",
     "Cair à metade",
     "Permanecer aproximadamente igual"
    ],
    "answer": 2,
    "explanation": "T≈2π√(L/g) não depende de m."
   }
  },
  "teoria": {
   "abertura": "Uma massa ligada a uma mola ideal pode oscilar em torno do equilíbrio.",
   "objetivos": [
    "Comparar períodos de pêndulos",
    "Calcular período de massa-mola"
   ],
   "prerequisitos": [
    "t_136",
    "t_142",
    "t_186"
   ],
   "secoes": [
    {
     "titulo": "Massa e mola formam um oscilador linear",
     "resumo": "Uma massa ligada a uma mola ideal pode oscilar em torno do equilíbrio. A segunda lei combinada à lei de Hooke fornece aceleração proporcional e oposta ao deslocamento, caracterizando movimento harmônico simples. O período aumenta com a raiz quadrada da massa e diminui com a raiz quadrada da constante elástica. Em uma montagem vertical, a gravidade desloca a posição de equilíbrio, mas não altera o período do modelo l…"
    },
    {
     "titulo": "Pêndulo exige aproximação de pequeno ângulo",
     "resumo": "Um pêndulo simples ideal é uma massa puntiforme suspensa por um fio sem massa e inextensível. A componente tangencial do peso tende a restaurar a posição mais baixa. Para pequenos ângulos em radianos, o seno do ângulo é aproximado pelo próprio ângulo, produzindo uma equação harmônica. Nesse limite, o período depende do comprimento e da gravidade, não da massa. Para amplitudes maiores, a aproximação perde precisão e …"
    },
    {
     "titulo": "Energia e condições da montagem",
     "resumo": "No sistema massa-mola, a energia potencial varia quadraticamente com o deslocamento em relação ao equilíbrio apropriado. No pêndulo, a energia potencial gravitacional depende da elevação da massa. Nos extremos, a rapidez é nula; na passagem mais baixa ou de equilíbrio, ela é máxima no modelo sem perdas. Resistência do ar, atrito no suporte e deformação do fio produzem amortecimento. Um fio que perde tensão deixa de …"
    }
   ],
   "relacoes": [
    "T_mola = 2π√(m/k); T_pêndulo ≈ 2π√(L/g)"
   ],
   "erroComum": "Comprimento aparece no período do pêndulo; constante elástica aparece no período da mola. Identifique a força restauradora e as hipóteses antes de substituir números, pois a mesma letra massa não tem o mesmo papel nas duas expressões."
  }
 },
 {
  "id": "t_188",
  "materia": "Física",
  "modulo": "Mecânica avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 67,
  "titulo": "Dinâmica do corpo rígido: momento de inércia e rolamento",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Distribua energia entre translação e rotação de corpos rolantes.",
   "ideia": "No rolamento sem escorregamento, v=ωR. O momento de inércia depende da distribuição da massa; diferentes corpos repartem energia de modo diferente.",
   "formula": "I=βmR²; K=mv²/2+Iω²/2",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "shape",
     "rotulo": "Corpo",
     "tipo": "select",
     "opcoes": [
      {
       "value": "disk",
       "rotulo": "Cilindro/disco maciço: β=1/2"
      },
      {
       "value": "sphere",
       "rotulo": "Esfera maciça: β=2/5"
      },
      {
       "value": "hoop",
       "rotulo": "Aro fino: β=1"
      }
     ],
     "padrao": "disk"
    },
    {
     "key": "mass",
     "rotulo": "Massa",
     "min": 1,
     "max": 10,
     "passo": 1,
     "padrao": 2,
     "unidade": "kg"
    },
    {
     "key": "radius",
     "rotulo": "Raio",
     "min": 0.1,
     "max": 1,
     "passo": 0.1,
     "padrao": 0.3,
     "unidade": "m"
    },
    {
     "key": "v",
     "rotulo": "Velocidade do centro",
     "min": 0,
     "max": 10,
     "passo": 0.5,
     "padrao": 3,
     "unidade": "m/s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Energia cinética total",
      "value": 13.5,
      "unit": "J"
     },
     {
      "label": "Momento de inércia",
      "value": 0.09,
      "unit": "kg·m²"
     },
     {
      "label": "Velocidade angular",
      "value": 10,
      "unit": "rad/s"
     }
    ],
    "explanation": "Rolamento sem deslizamento; rotação em torno do eixo do centro de massa.",
    "bars": [
     {
      "label": "Translação",
      "value": 9,
      "unit": "J"
     },
     {
      "label": "Rotação",
      "value": 4.5,
      "unit": "J"
     }
    ]
   },
   "desafio": {
    "question": "Para mesma massa e velocidade de rolamento, qual tem maior energia rotacional?",
    "options": [
     "Aro fino",
     "Disco maciço",
     "Esfera maciça"
    ],
    "answer": 0,
    "explanation": "O aro tem maior β e K_rot=βmv²/2."
   }
  },
  "teoria": {
   "abertura": "Um corpo rígido pode transladar e girar.",
   "objetivos": [
    "Analisar energia no rolamento",
    "Calcular energia total de rolamento"
   ],
   "prerequisitos": [
    "t_139",
    "t_141"
   ],
   "secoes": [
    {
     "titulo": "Rotação depende da distribuição de massa",
     "resumo": "Um corpo rígido pode transladar e girar. Sua resistência à aceleração angular não depende apenas da massa total, mas de como essa massa se distribui em relação ao eixo. O momento de inércia atribui maior contribuição às partes mais afastadas, pelo quadrado da distância. Alterar o eixo altera o momento de inércia. Assim, dois corpos de mesma massa e raio externo podem responder de modos diferentes ao mesmo torque, co…"
    },
    {
     "titulo": "Torque e energia de rotação",
     "resumo": "Para rotação em torno de um eixo fixo com momento de inércia constante, a resultante dos torques determina a aceleração angular. A energia cinética rotacional depende do momento de inércia e do quadrado da velocidade angular. Em movimento geral, a energia pode ser separada em translação do centro de massa e rotação em torno dele. O eixo usado no momento de inércia deve corresponder à decomposição escolhida para evit…"
    },
    {
     "titulo": "Rolamento sem escorregamento impõe um vínculo",
     "resumo": "No rolamento puro sobre uma superfície fixa, o ponto de contato está instantaneamente em repouso em relação à superfície. Isso relaciona rapidez do centro de massa e velocidade angular. A energia inclui parcelas translacional e rotacional, de modo que diferentes distribuições de massa podem descer uma rampa com acelerações diferentes. O atrito estático pode fornecer o torque necessário sem dissipar energia nesse cas…"
    }
   ],
   "relacoes": [
    "I = Σm_ir_i²; τ = Iα; K = Mv_CM²/2 + I_CMω²/2; v_CM = ωR"
   ],
   "erroComum": "A decomposição usa K=mv²/2 para o centro de massa e Iω²/2 para a rotação. Não some v e ωR como se todo o corpo tivesse uma mesma velocidade; os pontos do corpo têm velocidades distintas."
  }
 },
 {
  "id": "t_189",
  "materia": "Física",
  "modulo": "Mecânica avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 68,
  "titulo": "Momento angular e sua conservação",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Aproxime massas do eixo e observe a conservação do momento angular.",
   "ideia": "Na ausência de torque externo, momento angular se conserva. A energia rotacional pode mudar por trabalho interno ao alterar o momento de inércia.",
   "formula": "L=Iω=constante; I=2mr²",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mass",
     "rotulo": "Massa de cada partícula",
     "min": 0.5,
     "max": 5,
     "passo": 0.5,
     "padrao": 1,
     "unidade": "kg"
    },
    {
     "key": "r1",
     "rotulo": "Raio inicial",
     "min": 0.5,
     "max": 2,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "m"
    },
    {
     "key": "r2",
     "rotulo": "Raio final",
     "min": 0.2,
     "max": 2,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": "m"
    },
    {
     "key": "w1",
     "rotulo": "Velocidade angular inicial",
     "min": 0.5,
     "max": 5,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "rad/s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Velocidade angular final",
      "value": 8,
      "unit": "rad/s"
     },
     {
      "label": "Momento angular",
      "value": 4,
      "unit": "kg·m²/s"
     },
     {
      "label": "Variação de energia rotacional",
      "value": 12,
      "unit": "J"
     }
    ],
    "explanation": "Duas massas puntiformes simétricas; suporte sem inércia; não há torque externo. Energia para recolher as massas vem de trabalho interno."
   },
   "desafio": {
    "question": "Se o momento de inércia cai pela metade sem torque externo, ω:",
    "options": [
     "Cai pela metade",
     "Dobra",
     "Não muda"
    ],
    "answer": 1,
    "explanation": "Iω se conserva."
   }
  },
  "teoria": {
   "abertura": "O momento angular de uma partícula relaciona sua posição em relação a uma origem ao seu momento linear.",
   "objetivos": [
    "Separar momento angular e energia",
    "Aplicar conservação do momento angular"
   ],
   "prerequisitos": [
    "t_139",
    "t_144",
    "t_188"
   ],
   "secoes": [
    {
     "titulo": "Momento angular depende do ponto de referência",
     "resumo": "O momento angular de uma partícula relaciona sua posição em relação a uma origem ao seu momento linear. Ele descreve um aspecto do movimento rotacional em torno dessa referência. Não basta conhecer a rapidez: a distância e a orientação da trajetória em relação ao ponto escolhido também importam. Uma partícula que passa em linha reta pode ter momento angular diferente de zero em relação a um ponto fora da linha de su…"
    },
    {
     "titulo": "Torque externo modifica o momento angular",
     "resumo": "A taxa de variação do momento angular total corresponde ao torque externo resultante, sob as condições apropriadas de referência. Se esse torque for nulo, o momento angular total se conserva, mesmo que partes do sistema troquem momento entre si. Em rotação em torno de um eixo principal fixo, a relação entre momento angular e velocidade angular pode ser escrita usando o momento de inércia. Em rotações tridimensionais…"
    },
    {
     "titulo": "Reorganizar a massa pode mudar a rotação",
     "resumo": "Um patinador que aproxima os braços do corpo reduz seu momento de inércia e pode aumentar a velocidade angular quando o torque externo é desprezível. O momento angular se conserva, mas a energia cinética de rotação pode mudar, pois músculos realizam trabalho interno. Não se deve concluir conservação de energia mecânica apenas porque o momento angular se conservou. Em órbitas sob força central, o torque em relação ao…"
    }
   ],
   "relacoes": [
    "dL⃗/dt = τ⃗_ext; L = Iω em eixo principal; I₁ω₁ = I₂ω₂"
   ],
   "erroComum": "A ausência de torque externo conserva o momento angular, mas a mudança interna de configuração pode exigir trabalho. Calcule a energia antes e depois; um aumento deve ser associado à energia fornecida pelo mecanismo que aproxima as massas."
  }
 },
 {
  "id": "t_190",
  "materia": "Física",
  "modulo": "Mecânica avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 69,
  "titulo": "Gravitação avançada: órbitas e energia",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Compare órbita circular, velocidade de escape e energia orbital.",
   "ideia": "Uma órbita circular ligada tem energia mecânica negativa. A velocidade de escape corresponde à energia total zero com potencial nulo no infinito.",
   "formula": "v_c=√(GM/r); v_e=√(2GM/r); E=−GMm/(2r)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "r",
     "rotulo": "Distância ao centro da Terra",
     "min": 6.5,
     "max": 50,
     "passo": 0.5,
     "padrao": 7,
     "unidade": "10⁶ m"
    },
    {
     "key": "mass",
     "rotulo": "Massa do satélite",
     "min": 100,
     "max": 2000,
     "passo": 100,
     "padrao": 500,
     "unidade": "kg"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Velocidade circular",
      "value": 7.545946840144431,
      "unit": "km/s"
     },
     {
      "label": "Velocidade de escape",
      "value": 10.671580362278657,
      "unit": "km/s"
     },
     {
      "label": "Energia orbital circular",
      "value": -14.235328428571428,
      "unit": "GJ"
     },
     {
      "label": "Período circular",
      "value": 1.6190552388951716,
      "unit": "h"
     }
    ],
    "explanation": "Terra esférica, massa 5,972×10²⁴ kg; raio orbital medido do centro, fora da superfície; sem atmosfera ou outros astros."
   },
   "desafio": {
    "question": "A energia total de uma órbita circular gravitacional ligada é:",
    "options": [
     "Positiva",
     "Nula em todos os raios",
     "Negativa com referência no infinito"
    ],
    "answer": 2,
    "explanation": "K=GMm/(2r), U=−GMm/r, portanto E<0."
   }
  },
  "teoria": {
   "abertura": "No problema gravitacional de dois corpos com centro dominante, a energia potencial é negativa quando se escolhe zero no infinito.",
   "objetivos": [
    "Interpretar independência da massa orbital",
    "Relacionar velocidade circular e escape"
   ],
   "prerequisitos": [
    "t_138",
    "t_142",
    "t_189"
   ],
   "secoes": [
    {
     "titulo": "Energia orbital combina atração e movimento",
     "resumo": "No problema gravitacional de dois corpos com centro dominante, a energia potencial é negativa quando se escolhe zero no infinito. Uma órbita ligada possui energia mecânica total negativa; o corpo não dispõe de energia suficiente para afastar-se indefinidamente. A energia cinética é positiva e varia ao longo de uma órbita elíptica. Aproximar-se do astro reduz a energia potencial e pode aumentar a rapidez, enquanto o …"
    },
    {
     "titulo": "Órbitas circulares e elípticas",
     "resumo": "Na órbita circular, gravitação e aceleração centrípeta determinam a rapidez. Substituindo essa rapidez na energia cinética, obtém-se energia total igual à metade da potencial em valor algébrico. Para a elipse, a energia total depende do semieixo maior, enquanto a rapidez em cada ponto também depende da distância instantânea ao foco. A equação vis-viva reúne essas relações e permite comparar diferentes posições da me…"
    },
    {
     "titulo": "Escape e hipóteses do modelo",
     "resumo": "A velocidade de escape corresponde ao limite em que a energia mecânica total é zero, para afastamento até o infinito com rapidez final tendendo a zero. Ela não depende da direção inicial da velocidade no cálculo energético ideal, mas obstáculos e colisão com o astro ainda podem impedir a trajetória desejada. Arrasto atmosférico, propulsão e perturbações de outros corpos alteram o balanço. O modelo supõe gravitação n…"
    }
   ],
   "relacoes": [
    "E = −GMm/(2a); v² = GM(2/r−1/a); v_escape = √(2GM/r)"
   ],
   "erroComum": "A expressão gravitacional usa r medido do centro do astro. Em uma órbita próxima da superfície, some o raio do planeta à altitude; confundir as duas distâncias provoca grande erro em velocidade e energia."
  }
 },
 {
  "id": "t_191",
  "materia": "Física",
  "modulo": "Mecânica avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 70,
  "titulo": "Referenciais não inerciais e forças fictícias",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Descreva forças aparentes em referenciais acelerados.",
   "ideia": "Em referenciais não inerciais, forças fictícias permitem aplicar uma forma equivalente da segunda lei. Elas decorrem da aceleração do referencial, não de uma interação adicional.",
   "formula": "Translação: F_fic=−ma_ref; rotação: F_centrífuga=mω²r",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Referencial",
     "tipo": "select",
     "opcoes": [
      {
       "value": "linear",
       "rotulo": "Translação acelerada"
      },
      {
       "value": "rotating",
       "rotulo": "Rotação uniforme"
      }
     ],
     "padrao": "linear"
    },
    {
     "key": "mass",
     "rotulo": "Massa",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "kg"
    },
    {
     "key": "rate",
     "rotulo": "Aceleração ou velocidade angular",
     "min": 0,
     "max": 5,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "m/s² ou rad/s"
    },
    {
     "key": "radius",
     "rotulo": "Distância ao eixo (rotação)",
     "min": 0.1,
     "max": 3,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "m"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Força fictícia",
      "value": -10,
      "unit": "N"
     },
     {
      "label": "Sentido",
      "value": "Oposto à aceleração do referencial",
      "unit": ""
     }
    ],
    "explanation": "O controle de distância só se aplica à rotação. Observador inercial não inclui essa força fictícia."
   },
   "desafio": {
    "question": "A força centrífuga aparece na descrição:",
    "options": [
     "De um referencial em rotação",
     "De qualquer referencial inercial como interação nova",
     "Somente quando a gravidade desaparece"
    ],
    "answer": 0,
    "explanation": "Ela é uma força de inércia associada ao referencial rotativo."
   }
  },
  "teoria": {
   "abertura": "As leis de Newton em sua forma usual são formuladas em referenciais inerciais.",
   "objetivos": [
    "Orientar força de inércia",
    "Calcular termo centrífugo"
   ],
   "prerequisitos": [
    "t_131",
    "t_132",
    "t_137"
   ],
   "secoes": [
    {
     "titulo": "Um referencial acelerado muda a equação observada",
     "resumo": "As leis de Newton em sua forma usual são formuladas em referenciais inerciais. Se o observador utiliza um referencial que acelera ou gira, a aceleração medida para um corpo muda. Para manter uma equação semelhante à segunda lei nesse sistema de coordenadas, introduzem-se forças de inércia ou fictícias. Elas não representam uma nova interação entre corpos; decorrem da escolha do referencial. Seus valores dependem da …"
    },
    {
     "titulo": "Translação acelerada e força centrífuga",
     "resumo": "Em um referencial que apenas translada com aceleração conhecida, a força de inércia sobre uma massa aponta no sentido oposto à aceleração do referencial. Isso ajuda a descrever o equilíbrio aparente de uma pessoa dentro de um veículo acelerado. Em um referencial em rotação, aparece o termo centrífugo, dirigido para longe do eixo. No referencial inercial, a mesma situação é descrita por forças reais que produzem a ac…"
    },
    {
     "titulo": "Coriolis e consistência entre descrições",
     "resumo": "Quando um corpo se move em relação a um referencial em rotação, pode aparecer também a força de Coriolis, perpendicular à velocidade relativa e ao vetor de rotação. Sua direção exige cuidado com o produto vetorial. Se a velocidade angular do referencial variar, existe ainda um termo associado à aceleração angular. Não se pode misturar acelerações medidas em um referencial com forças fictícias de outro. Descrições co…"
    }
   ],
   "relacoes": [
    "F⃗_trans = −mA⃗_ref; F⃗_Coriolis = −2mΩ⃗×v⃗_rel"
   ],
   "erroComum": "Forças de inércia dependem do referencial escolhido. Identifique primeiro a aceleração do observador e depois os termos necessários; não procure um par de ação e reação material para o termo centrífugo ou de translação."
  }
 }
]
```
