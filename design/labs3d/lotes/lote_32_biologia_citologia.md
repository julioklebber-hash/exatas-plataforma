# Lote 32 de 43: Biologia, Citologia

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (2):
- `t_266`: Metabolismo energético: respiração e fermentação
- `t_267`: Fotossíntese e quimiossíntese

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_32_biologia_citologia.js` (as cenas 3D);
2. ```json com o arquivo `lote_32_biologia_citologia.json` (o conteúdo de apoio).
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
  "id": "t_266",
  "materia": "Biologia",
  "modulo": "Citologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 7,
  "titulo": "Metabolismo energético: respiração e fermentação",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare rendimento energético e produtos de vias que degradam glicose.",
   "ideia": "Glicólise forma ATP por fosforilação em nível de substrato. Fermentação regenera NAD⁺ sem ATP adicional além da glicólise; respiração aeróbia usa cadeia de elétrons e ATP sintase.",
   "formula": "Fermentação: 2 ATP líquidos/glicose; respiração eucariótica: cerca de 30–32",
   "hipoteses": "Rendimentos simplificados por glicose; a respiração varia com lançadeiras, transporte e acoplamento. Não é estimativa nutricional pessoal.",
   "controles": [
    {
     "key": "glucose",
     "rotulo": "Glicoses processadas (escala)",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": ""
    },
    {
     "key": "route",
     "rotulo": "Via",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Fermentação lática"
      },
      {
       "value": "1",
       "rotulo": "Fermentação alcoólica"
      },
      {
       "value": "2",
       "rotulo": "Respiração aeróbia (30 ATP)"
      },
      {
       "value": "3",
       "rotulo": "Respiração aeróbia (32 ATP)"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "ATP líquido teórico",
      "value": 10,
      "unit": "moléculas na escala"
     },
     {
      "label": "Uso de O₂",
      "value": 0,
      "unit": "moléculas na escala"
     },
     {
      "label": "Produto orgânico final",
      "value": "Lactato",
      "unit": ""
     }
    ],
    "explanation": "A regeneração de NAD⁺ sustenta a glicólise; converter piruvato em produto fermentativo não adiciona ATP no modelo.",
    "bars": [
     {
      "label": "ATP via escolhida",
      "value": 10,
      "unit": "unidades"
     },
     {
      "label": "ATP por fermentação",
      "value": 10,
      "unit": "unidades"
     }
    ]
   },
   "desafio": {
    "question": "A função central da fermentação após a glicólise é…",
    "options": [
     "Regenerar NAD⁺ para permitir continuidade da glicólise.",
     "Produzir oxigênio.",
     "Duplicar cromossomos."
    ],
    "answer": 0,
    "explanation": "A oxidação do NADH repõe NAD⁺ necessário à glicólise."
   }
  },
  "teoria": {
   "abertura": "Respiração celular e fermentação permitem aproveitar parte da energia disponível em compostos orgânicos.",
   "objetivos": [
    "Explicar o papel de NAD⁺, cadeia respiratória e ATP sintase",
    "Distinguir fermentação de respiração anaeróbia"
   ],
   "prerequisitos": [
    "t_263",
    "t_261"
   ],
   "secoes": [
    {
     "titulo": "Degradação de nutrientes pode ser acoplada à síntese de ATP",
     "resumo": "Respiração celular e fermentação permitem aproveitar parte da energia disponível em compostos orgânicos. Na glicólise, uma molécula de glicose é convertida em duas moléculas de piruvato, com produção líquida de ATP e redução de NAD⁺. Esse processo ocorre no citosol e não depende diretamente da presença de oxigênio. O destino posterior do piruvato e dos elétrons depende do organismo e das condições, de modo que glicó…"
    },
    {
     "titulo": "Respiração usa cadeia transportadora de elétrons",
     "resumo": "Na respiração aeróbia eucariótica, etapas mitocondriais incluem oxidação do piruvato, ciclo do ácido cítrico e cadeia respiratória. Transferências de elétrons contribuem para formar um gradiente de prótons, cujo retorno pela ATP sintase pode impulsionar síntese de ATP. O oxigênio funciona como aceptor final de elétrons e participa da formação de água. Procariontes também respiram, usando membranas apropriadas sem po…"
    },
    {
     "titulo": "Fermentação regenera o transportador necessário",
     "resumo": "Na fermentação, a reoxidação de NADH regenera NAD⁺ para sustentar a glicólise, sem uma cadeia respiratória como a da respiração. Produtos como lactato ou etanol dependem da via e do organismo. O rendimento energético é menor no tratamento clássico da glicose, pois parte substancial da energia permanece nos produtos. Não há um número universal de ATP por glicose válido para todas as células respiratórias: transporte,…"
    }
   ],
   "relacoes": [],
   "erroComum": "Duas vias com dois ATP por glicose não precisam ter os mesmos produtos. Compare o destino do carbono e dos elétrons além da contagem energética; rendimento igual não torna fermentação lática e alcoólica processos idênticos."
  }
 },
 {
  "id": "t_267",
  "materia": "Biologia",
  "modulo": "Citologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 8,
  "titulo": "Fotossíntese e quimiossíntese",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare a fonte de energia e o destino do carbono na produção autotrófica.",
   "ideia": "Fotossíntese usa luz; quimiossíntese usa energia de oxidações químicas, em organismos quimioautotróficos. Ambas podem fixar carbono inorgânico; os doadores de elétrons variam.",
   "formula": "Fotossíntese oxigênica global: 6CO₂+6H₂O → C₆H₁₂O₆+6O₂",
   "hipoteses": "Balanço global simplificado para fotossíntese; na quimiossíntese mostra-se oxidação de amônia sem inventar rendimento universal de glicose.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Processo",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Fotossíntese oxigênica"
      },
      {
       "value": "1",
       "rotulo": "Quimioautotrofia nitrificante"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "n",
     "rotulo": "Unidades de substrato",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 6,
     "unidade": "mol na escala"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Glicose equivalente",
      "value": 1,
      "unit": "mol"
     },
     {
      "label": "O₂ liberado",
      "value": 6,
      "unit": "mol"
     },
     {
      "label": "Fonte de energia",
      "value": "Luz",
      "unit": ""
     }
    ],
    "explanation": "6 mol de CO₂ correspondem estequiometricamente a 1 mol de glicose equivalente. O O₂ liberado tem origem na água, não no CO₂.",
    "table": {
     "columns": [
      "Balanço global",
      "Quantidade (mol)"
     ],
     "rows": [
      [
       "CO₂ fixado",
       6
      ],
      [
       "H₂O consumida (global)",
       6
      ],
      [
       "O₂ formado",
       6
      ]
     ]
    }
   },
   "desafio": {
    "question": "Na fotossíntese oxigênica, o O₂ liberado se origina principalmente…",
    "options": [
     "Do CO₂ rompido diretamente.",
     "Da água oxidada.",
     "Da glicose dissolvida."
    ],
    "answer": 1,
    "explanation": "A etapa fotoquímica oxida água, liberando O₂ e fornecendo elétrons."
   }
  },
  "teoria": {
   "abertura": "Organismos autotróficos produzem matéria orgânica a partir de fontes inorgânicas de carbono, mas podem usar diferentes fontes de energia.",
   "objetivos": [
    "Distinguir fontes de energia e carbono em autotrofia",
    "Relacionar etapas fotoquímicas, fixação de CO₂ e fatores limitantes"
   ],
   "prerequisitos": [
    "t_266"
   ],
   "secoes": [
    {
     "titulo": "Autotrofia exige fonte de carbono e de energia",
     "resumo": "Organismos autotróficos produzem matéria orgânica a partir de fontes inorgânicas de carbono, mas podem usar diferentes fontes de energia. Na fotossíntese, a energia luminosa impulsiona etapas de transferência eletrônica. Na quimiossíntese, determinados organismos obtêm energia de reações químicas envolvendo compostos inorgânicos e a utilizam na fixação de carbono. Nem todo organismo fototrófico libera oxigênio, e ne…"
    },
    {
     "titulo": "Etapas fotoquímicas e fixação de carbono se integram",
     "resumo": "Na fotossíntese oxigênica, a água fornece elétrons e sua oxidação libera O₂. Em plantas e algas, reações associadas aos tilacoides formam ATP e poder redutor, utilizados na fixação de CO₂ no estroma. O ciclo de Calvin produz precursores de carboidratos; não deve ser interpretado como uma única reação que gera diretamente uma molécula de glicose. A chamada etapa independente de luz depende de produtos e regulações li…"
    },
    {
     "titulo": "Taxa fotossintética depende de vários fatores",
     "resumo": "Luz, disponibilidade de CO₂, água, nutrientes e temperatura podem limitar a produção. Aumentar um fator não garante aumento indefinido se outro se tornar limitante. A planta também realiza respiração celular, e o balanço líquido de gases depende das taxas dos processos. A cor percebida de uma folha não determina sozinha toda sua eficiência fotossintética. Experimentos devem distinguir absorção de luz, produção bruta…"
    }
   ],
   "relacoes": [],
   "erroComum": "Utilizar energia química não implica necessariamente consumir matéria orgânica como fonte de carbono. Pergunte separadamente de onde vêm energia, elétrons e carbono; essas classificações descrevem aspectos diferentes do metabolismo."
  }
 }
]
```
