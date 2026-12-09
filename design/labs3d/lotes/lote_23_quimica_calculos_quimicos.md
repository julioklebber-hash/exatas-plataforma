# Lote 23 de 43: Química, Cálculos químicos

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_218`: Mol, massa molar e constante de Avogadro
- `t_219`: Estequiometria: pureza, rendimento e reagente limitante
- `t_220`: Gases: leis e equação de Clapeyron
- `t_221`: Soluções: concentrações e diluição
- `t_222`: Propriedades coligativas
- `t_223`: Misturas de soluções e titulação

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_23_quimica_calculos_quimicos.js` (as cenas 3D);
2. ```json com o arquivo `lote_23_quimica_calculos_quimicos.json` (o conteúdo de apoio).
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
  "id": "t_218",
  "materia": "Química",
  "modulo": "Cálculos químicos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 12,
  "titulo": "Mol, massa molar e constante de Avogadro",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Converta massa em mol e em número de entidades.",
   "ideia": "A massa molar conecta massa e quantidade de matéria. O mol contém exatamente 6,02214076×10²³ entidades especificadas; uma molécula pode conter vários átomos.",
   "formula": "n = m/M; N = nN_A",
   "hipoteses": "Massas molares aproximadas de moléculas puras; entidades contadas são moléculas.",
   "controles": [
    {
     "key": "sub",
     "rotulo": "Substância",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Água (18,015 g/mol)"
      },
      {
       "value": "1",
       "rotulo": "CO₂ (44,01 g/mol)"
      },
      {
       "value": "2",
       "rotulo": "Glicose (180,156 g/mol)"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "mass",
     "rotulo": "Massa",
     "min": 0,
     "max": 200,
     "passo": 1,
     "padrao": 18,
     "unidade": "g"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Quantidade de matéria",
      "value": 0.9991673605328892,
      "unit": "mol"
     },
     {
      "label": "Moléculas",
      "value": 6.0171264879267275e+23,
      "unit": ""
     },
     {
      "label": "Átomos totais",
      "value": 1.8051379463780182e+24,
      "unit": ""
     }
    ],
    "explanation": "18 g correspondem a 0,99917 mol. Cada molécula possui 3 átomos; especificar a entidade evita confundir moléculas e átomos.",
    "table": {
     "columns": [
      "Conversão",
      "Valor"
     ],
     "rows": [
      [
       "Massa molar",
       "18,015 g/mol"
      ],
      [
       "Moléculas por mol",
       "6,02214076 × 10²³"
      ],
      [
       "Átomos por molécula",
       3
      ]
     ]
    }
   },
   "desafio": {
    "question": "Um mol de moléculas de água contém quantos mols de átomos?",
    "options": [
     "1",
     "2",
     "3"
    ],
    "answer": 2,
    "explanation": "Cada H₂O tem dois H e um O, total de três átomos."
   }
  },
  "teoria": {
   "abertura": "O mol é a unidade de quantidade de matéria e permite contar entidades microscópicas por medidas macroscópicas.",
   "objetivos": [
    "Converter massa, quantidade de matéria e número de entidades",
    "Especificar corretamente átomos, moléculas e unidades de fórmula"
   ],
   "prerequisitos": [
    "t_209"
   ],
   "secoes": [
    {
     "titulo": "Quantidade de matéria conecta duas escalas",
     "resumo": "O mol é a unidade de quantidade de matéria e permite contar entidades microscópicas por medidas macroscópicas. Um mol contém exatamente 6,02214076 × 10²³ entidades especificadas. É necessário dizer se são átomos, moléculas, íons ou outras unidades. Um mol de moléculas de água contém dois mols de átomos de hidrogênio e um mol de átomos de oxigênio, porque a composição de cada molécula se conserva ao multiplicar a con…"
    },
    {
     "titulo": "Massa molar transforma massa em quantidade",
     "resumo": "A massa molar relaciona a massa de uma amostra à sua quantidade de matéria. Para uma substância de composição definida, somar contribuições atômicas permite obter uma massa molar aproximada nas unidades adotadas. Dividir massa por massa molar resulta em mols; multiplicar mols pela constante de Avogadro resulta em número de entidades. A análise de unidades revela a operação correta e evita trocar uma massa em gramas …"
    },
    {
     "titulo": "Especificar a entidade evita erros de fator",
     "resumo": "Átomos, moléculas e unidades de fórmula não são intercambiáveis. Um sólido iônico é descrito por unidades de fórmula, sem pressupor moléculas isoladas do sal. Massas atômicas tabeladas podem refletir médias isotópicas, enquanto número de massa de um núcleo é inteiro. A relação entre quantidade e volume de um gás depende de temperatura, pressão e modelo; não existe um volume molar universal para todas as situações. E…"
    }
   ],
   "relacoes": [
    "n = m/M; N = nNₐ"
   ],
   "erroComum": "O número associado a mol só fica completo quando a entidade é especificada. Um mol de moléculas e um mol de átomos têm a mesma contagem de entidades, mas não representam necessariamente a mesma amostra."
  }
 },
 {
  "id": "t_219",
  "materia": "Química",
  "modulo": "Cálculos químicos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 13,
  "titulo": "Estequiometria: pureza, rendimento e reagente limitante",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Combine pureza, reagente limitante e rendimento na produção de água.",
   "ideia": "A pureza define a quantidade efetiva de reagente. A estequiometria determina o limite teórico; o rendimento reduz a produção isolada em relação ao limite.",
   "formula": "2H₂ + O₂ → 2H₂O; n_real = η·min(n_H₂, 2n_O₂)",
   "hipoteses": "Modelo contábil sem experimento; H₂ é informado como quantidade total equivalente antes da pureza, e impureza é inerte.",
   "controles": [
    {
     "key": "h",
     "rotulo": "H₂ nominal",
     "min": 0,
     "max": 10,
     "passo": 0.5,
     "padrao": 4,
     "unidade": "mol"
    },
    {
     "key": "o",
     "rotulo": "O₂ puro",
     "min": 0,
     "max": 10,
     "passo": 0.5,
     "padrao": 3,
     "unidade": "mol"
    },
    {
     "key": "pur",
     "rotulo": "Pureza do H₂",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 100,
     "unidade": "%"
    },
    {
     "key": "eta",
     "rotulo": "Rendimento",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 80,
     "unidade": "%"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Água teórica",
      "value": 4,
      "unit": "mol"
     },
     {
      "label": "Água obtida",
      "value": 3.2,
      "unit": "mol"
     },
     {
      "label": "Massa obtida",
      "value": 57.648,
      "unit": "g"
     }
    ],
    "explanation": "H₂ efetivo = 4 mol. H₂ é limitante. O rendimento é aplicado após calcular o limite.",
    "bars": [
     {
      "label": "Limite teórico",
      "value": 4,
      "unit": "mol"
     },
     {
      "label": "Produção obtida",
      "value": 3.2,
      "unit": "mol"
     }
    ]
   },
   "desafio": {
    "question": "Um reagente tem pureza de 50%. Como usar a massa comercial na estequiometria?",
    "options": [
     "Usar metade como massa efetiva do reagente, se a impureza for inerte.",
     "Dobrar a massa efetiva.",
     "Ignorar a pureza."
    ],
    "answer": 0,
    "explanation": "A fração pura é a massa comercial multiplicada pela pureza decimal."
   }
  },
  "teoria": {
   "abertura": "A equação balanceada define as proporções em que reagentes são consumidos e produtos são formados.",
   "objetivos": [
    "Determinar o reagente limitante por proporções molares",
    "Aplicar pureza e rendimento em etapas distintas"
   ],
   "prerequisitos": [
    "t_216",
    "t_218"
   ],
   "secoes": [
    {
     "titulo": "Coeficientes comparam quantidades em mol",
     "resumo": "A equação balanceada define as proporções em que reagentes são consumidos e produtos são formados. Para comparar massas disponíveis, converta cada massa em quantidade de matéria e depois divida pelo coeficiente da espécie. O menor desses quocientes identifica o reagente limitante no modelo de reação completa. O reagente em excesso não precisa desaparecer: apenas a parcela exigida pela proporção é consumida. Comparar…"
    },
    {
     "titulo": "Pureza e rendimento entram em etapas diferentes",
     "resumo": "Pureza indica a fração da amostra que corresponde ao reagente considerado. Antes do cálculo estequiométrico, multiplique a massa total pela fração de pureza, quando as impurezas forem inertes no problema. O rendimento compara a quantidade obtida com a quantidade teórica prevista. Aplique-o depois de calcular o máximo de produto nas hipóteses dadas. Uma perda de produto na recuperação e uma amostra inicial impura são…"
    },
    {
     "titulo": "A previsão depende do modelo de reação",
     "resumo": "O cálculo elementar costuma supor reação única, conversão completa do limitante e identificação correta do produto. Reações paralelas, equilíbrio, umidade e perdas de separação podem exigir dados adicionais. Um rendimento experimental aparente acima de cem por cento não significa criação de matéria; pode indicar produto impuro, seco inadequadamente ou erro de medição. Ao interpretar o resultado, declare o que está s…"
    }
   ],
   "relacoes": [
    "nᵢ/νᵢ → menor valor define o limitante"
   ],
   "erroComum": "O rendimento deve multiplicar a produção teórica calculada pelo limitante. Escolher o reagente em excesso como referência pode inflar a previsão e gerar um produto que não poderia ser formado com os materiais disponíveis."
  }
 },
 {
  "id": "t_220",
  "materia": "Química",
  "modulo": "Cálculos químicos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 14,
  "titulo": "Gases: leis e equação de Clapeyron",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Varie pressão, volume, temperatura e quantidade de um gás ideal.",
   "ideia": "A equação de Clapeyron relaciona p,V,n,T. A pressão é diretamente proporcional a nT e inversamente ao volume, respeitando temperatura absoluta.",
   "formula": "pV = nRT",
   "hipoteses": "Gás ideal; R=0,082057 L·atm/(mol·K). Desvios reais podem ser relevantes em alta pressão e baixa temperatura.",
   "controles": [
    {
     "key": "n",
     "rotulo": "Quantidade de gás",
     "min": 0.1,
     "max": 3,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "mol"
    },
    {
     "key": "t",
     "rotulo": "Temperatura absoluta",
     "min": 200,
     "max": 600,
     "passo": 10,
     "padrao": 300,
     "unidade": "K"
    },
    {
     "key": "v",
     "rotulo": "Volume",
     "min": 1,
     "max": 30,
     "passo": 1,
     "padrao": 10,
     "unidade": "L"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Pressão",
      "value": 2.46171,
      "unit": "atm"
     },
     {
      "label": "Produto pV",
      "value": 24.6171,
      "unit": "L·atm"
     }
    ],
    "explanation": "A pressão é 2,4617 atm. Fixe duas grandezas e varie a terceira para observar relações direta ou inversa."
   },
   "desafio": {
    "question": "Mantendo n e T constantes, o que ocorre com p se V dobra?",
    "options": [
     "Dobra.",
     "Cai à metade.",
     "Não varia."
    ],
    "answer": 1,
    "explanation": "p=nRT/V; com nT constante, pressão e volume são inversamente proporcionais."
   }
  },
  "teoria": {
   "abertura": "Um gás ocupa o volume disponível e exerce pressão por interações de suas partículas com as paredes do recipiente.",
   "objetivos": [
    "Aplicar a equação dos gases com temperatura absoluta",
    "Reconhecer condições de validade da aproximação ideal"
   ],
   "prerequisitos": [
    "t_218"
   ],
   "secoes": [
    {
     "titulo": "Pressão, volume e temperatura descrevem o gás",
     "resumo": "Um gás ocupa o volume disponível e exerce pressão por interações de suas partículas com as paredes do recipiente. A temperatura absoluta se relaciona à energia cinética média no modelo ideal. A equação de Clapeyron reúne pressão, volume, quantidade de matéria e temperatura, usando uma constante universal em unidades compatíveis. Temperatura em graus Celsius não pode ser colocada diretamente nessa expressão, porque a…"
    },
    {
     "titulo": "Comparar estados exige identificar o que fica fixo",
     "resumo": "Para quantidade de matéria constante, a razão PV/T é a mesma nos estados de um gás ideal. Em transformação isotérmica, pressão e volume variam inversamente; em volume constante, pressão acompanha a temperatura absoluta; em pressão constante, volume acompanha a temperatura. Não se deve aplicar uma dessas relações se houver vazamento ou entrada de gás. Em misturas ideais, cada componente contribui com uma pressão parc…"
    },
    {
     "titulo": "Idealidade é aproximação com alcance definido",
     "resumo": "O gás ideal despreza volume próprio das partículas e interações intermoleculares, exceto colisões idealizadas. A aproximação costuma melhorar em baixas densidades e longe da condensação. Pressões elevadas e temperaturas próximas às transições tornam desvios relevantes. O valor numérico de R muda conforme as unidades, embora represente a mesma constante física. Antes de calcular, converta temperatura, confira pressão…"
    }
   ],
   "relacoes": [
    "PV = nRT"
   ],
   "erroComum": "Razões nas leis dos gases usam temperatura absoluta. Uma passagem de 20 °C para 40 °C não dobra a temperatura em kelvin; converta os valores antes de avaliar proporcionalidade ou substituir na equação."
  }
 },
 {
  "id": "t_221",
  "materia": "Química",
  "modulo": "Cálculos químicos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 15,
  "titulo": "Soluções: concentrações e diluição",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Prepare e dilua uma solução conservando a quantidade de soluto.",
   "ideia": "Concentração comum usa massa por volume; molaridade usa mol por volume. Diluir adiciona solvente: o volume aumenta e a concentração diminui, sem perda de soluto.",
   "formula": "c=n/V; C=m/V; c₁V₁=c₂V₂",
   "hipoteses": "NaCl com massa molar 58,44 g/mol, volumes finais especificados e ausência de precipitação/reação.",
   "controles": [
    {
     "key": "n",
     "rotulo": "Soluto",
     "min": 0,
     "max": 1,
     "passo": 0.05,
     "padrao": 0.5,
     "unidade": "mol"
    },
    {
     "key": "v",
     "rotulo": "Volume inicial",
     "min": 0.5,
     "max": 5,
     "passo": 0.5,
     "padrao": 1,
     "unidade": "L"
    },
    {
     "key": "factor",
     "rotulo": "Fator de volume final",
     "min": 1,
     "max": 10,
     "passo": 1,
     "padrao": 2,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Molaridade inicial",
      "value": 0.5,
      "unit": "mol/L"
     },
     {
      "label": "Molaridade final",
      "value": 0.25,
      "unit": "mol/L"
     },
     {
      "label": "Concentração final em massa",
      "value": 14.61,
      "unit": "g/L"
     }
    ],
    "explanation": "O volume final é 2 L e permanecem 0,5 mol de soluto. Diluir não altera a massa de soluto.",
    "bars": [
     {
      "label": "Inicial",
      "value": 0.5,
      "unit": "mol/L"
     },
     {
      "label": "Final",
      "value": 0.25,
      "unit": "mol/L"
     }
    ]
   },
   "desafio": {
    "question": "Na diluição sem perda de soluto, qual grandeza permanece constante?",
    "options": [
     "A concentração.",
     "O volume.",
     "A quantidade de soluto."
    ],
    "answer": 2,
    "explanation": "A adição de solvente aumenta volume, mantendo mols e massa do soluto."
   }
  },
  "teoria": {
   "abertura": "Uma solução é uma mistura homogênea e sua concentração pode ser expressa de várias formas.",
   "objetivos": [
    "Distinguir diferentes formas de concentração",
    "Aplicar conservação do soluto em uma diluição"
   ],
   "prerequisitos": [
    "t_218",
    "t_208"
   ],
   "secoes": [
    {
     "titulo": "Concentração é uma razão com denominador definido",
     "resumo": "Uma solução é uma mistura homogênea e sua concentração pode ser expressa de várias formas. Concentração em massa usa massa de soluto por volume de solução; concentração molar usa quantidade de matéria por volume de solução. Fração mássica compara massas, e molalidade usa quantidade de soluto por massa de solvente. Dizer apenas que uma solução tem concentração dez não informa uma composição: a unidade e o denominador…"
    },
    {
     "titulo": "Diluir conserva soluto quando não há reação",
     "resumo": "Na diluição, acrescenta-se solvente sem alterar a quantidade do soluto considerado. Por isso, a concentração molar diminui à medida que o volume final aumenta, e o produto cV permanece constante. O volume usado é o da solução final, não apenas o volume de solvente adicionado. Em misturas de líquidos, volumes podem não ser perfeitamente aditivos. A expressão simples de conservação deve ser aplicada com o volume final…"
    },
    {
     "titulo": "Saturação e solubilidade são outra comparação",
     "resumo": "Uma solução concentrada não é necessariamente saturada. Saturação compara a quantidade dissolvida ao limite de solubilidade nas condições de temperatura, pressão e composição. A presença de sólido em equilíbrio pode indicar excesso além desse limite. Temperatura também pode modificar o volume da solução e, portanto, sua molaridade. Ao converter unidades, distinga massa de soluto, massa de solução e massa de solvente…"
    }
   ],
   "relacoes": [
    "c₁V₁ = c₂V₂"
   ],
   "erroComum": "Uma solução pequena pode ser mais concentrada e conter menos mols que outra maior. Multiplique concentração por volume antes de comparar quantidades totais; a concentração isolada não fornece essa informação."
  }
 },
 {
  "id": "t_222",
  "materia": "Química",
  "modulo": "Cálculos químicos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 16,
  "titulo": "Propriedades coligativas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare crioscopia, ebulioscopia e pressão osmótica de soluções ideais.",
   "ideia": "Propriedades coligativas dependem da quantidade de partículas dispersas, não simplesmente de sua massa. O fator de van’t Hoff i aproxima o número de partículas por unidade dissolvida.",
   "formula": "ΔT_f = iK_f b; ΔT_b = iK_b b; π = icRT",
   "hipoteses": "Água: K_f=1,86 e K_b=0,512 °C·kg/mol. Solução diluída ideal; c≈b numericamente para a pressão osmótica, T=298,15 K. Dissociação completa ideal.",
   "controles": [
    {
     "key": "b",
     "rotulo": "Molalidade",
     "min": 0,
     "max": 0.5,
     "passo": 0.01,
     "padrao": 0.1,
     "unidade": "mol/kg"
    },
    {
     "key": "i",
     "rotulo": "Soluto idealizado",
     "tipo": "select",
     "opcoes": [
      {
       "value": "1",
       "rotulo": "Glicose: i≈1"
      },
      {
       "value": "2",
       "rotulo": "NaCl: i≈2"
      },
      {
       "value": "3",
       "rotulo": "CaCl₂: i≈3"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Temperatura de congelamento",
      "value": -0.18600000000000003,
      "unit": "°C"
     },
     {
      "label": "Temperatura de ebulição",
      "value": 100.0512,
      "unit": "°C"
     },
     {
      "label": "Pressão osmótica aproximada",
      "value": 2.4465294550000003,
      "unit": "atm"
     }
    ],
    "explanation": "O fator i=1 multiplica o efeito por partícula. Soluções reais apresentam atividades e associações iônicas; os valores são aproximações ideais."
   },
   "desafio": {
    "question": "Na mesma molalidade ideal, qual produz maior abaixamento do congelamento?",
    "options": [
     "CaCl₂ completamente dissociado.",
     "Glicose não dissociada.",
     "Ambos obrigatoriamente iguais."
    ],
    "answer": 0,
    "explanation": "CaCl₂ fornece idealmente três íons por fórmula, aumentando o número de partículas."
   }
  },
  "teoria": {
   "abertura": "Propriedades coligativas dependem principalmente da quantidade relativa de partículas de soluto em soluções suficientemente diluídas, dentro de modelos específicos.",
   "objetivos": [
    "Relacionar efeitos coligativos à quantidade de partículas",
    "Identificar as hipóteses de diluição e dissociação"
   ],
   "prerequisitos": [
    "t_221"
   ],
   "secoes": [
    {
     "titulo": "O número de partículas altera propriedades do solvente",
     "resumo": "Propriedades coligativas dependem principalmente da quantidade relativa de partículas de soluto em soluções suficientemente diluídas, dentro de modelos específicos. A presença de um soluto não volátil diminui a pressão de vapor do solvente em relação ao solvente puro. Também pode elevar a temperatura de ebulição e diminuir a de congelamento. O tipo químico importa indiretamente quando determina quantas partículas ap…"
    },
    {
     "titulo": "Dissociação muda a contagem efetiva",
     "resumo": "Uma unidade de um sal pode gerar mais de um íon em solução, enquanto moléculas que se associam podem reduzir o número efetivo de partículas independentes. O fator de van ’t Hoff representa esse efeito na aproximação utilizada. Comparar soluções exige usar a mesma base de concentração e o fator apropriado. A osmose envolve fluxo de solvente através de uma membrana seletiva; a pressão osmótica é a pressão necessária p…"
    },
    {
     "titulo": "As equações têm hipóteses diferentes",
     "resumo": "Elevação ebuliométrica e depressão crioscópica são usualmente escritas com molalidade; a expressão simples da pressão osmótica usa concentração molar e temperatura absoluta. Substituir uma concentração pela outra sem examinar unidades gera erro. A solução deve estar no regime de validade e a volatilidade do soluto precisa ser considerada. Em soluções concentradas, interações entre partículas produzem desvios. Um coe…"
    }
   ],
   "relacoes": [
    "π ≈ icRT"
   ],
   "erroComum": "Molalidades iguais não garantem igual número de partículas quando os solutos se comportam de maneiras diferentes. Inclua o fator i e verifique se a hipótese de dissociação completa foi realmente adotada na comparação."
  }
 },
 {
  "id": "t_223",
  "materia": "Química",
  "modulo": "Cálculos químicos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 17,
  "titulo": "Misturas de soluções e titulação",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Misture soluções e encontre o ponto de equivalência de uma titulação forte–forte.",
   "ideia": "Misturar o mesmo soluto conserva mols. Na neutralização HCl/NaOH, H⁺ e OH⁻ reagem 1:1. A equivalência é igualdade de mols reagentes, não necessariamente de volumes.",
   "formula": "c_mist=(c₁V₁+c₂V₂)/(V₁+V₂); n_H⁺=n_OH⁻ na equivalência",
   "hipoteses": "HCl 0,1 mol/L, 25 mL, titulado com NaOH indicado; em mistura simples o frasco inicial contém NaCl 0,1 mol/L. Volumes aditivos; 25 °C.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Experimento",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Misturar NaCl"
      },
      {
       "value": "1",
       "rotulo": "Titular HCl com NaOH"
      }
     ],
     "padrao": "1"
    },
    {
     "key": "c",
     "rotulo": "Concentração adicionada",
     "min": 0.05,
     "max": 0.5,
     "passo": 0.05,
     "padrao": 0.1,
     "unidade": "mol/L"
    },
    {
     "key": "v",
     "rotulo": "Volume adicionado",
     "min": 0,
     "max": 60,
     "passo": 1,
     "padrao": 25,
     "unidade": "mL"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "pH",
      "value": 7,
      "unit": ""
     },
     {
      "label": "Volume de equivalência",
      "value": 25,
      "unit": "mL"
     },
     {
      "label": "Etapa",
      "value": "Equivalência",
      "unit": ""
     }
    ],
    "explanation": "A neutralização é calculada por mols. A autoionização da água mantém a transição finita perto da equivalência."
   },
   "desafio": {
    "question": "25 mL de HCl 0,1 M são titulados com NaOH 0,2 M. Qual volume de equivalência?",
    "options": [
     "25 mL",
     "12,5 mL",
     "50 mL"
    ],
    "answer": 1,
    "explanation": "0,0025 mol de H⁺ requerem 0,0025 mol de OH⁻; V=n/c=0,0125 L."
   }
  },
  "teoria": {
   "abertura": "Ao juntar soluções, a quantidade de cada soluto se conserva somente se não houver reação, precipitação ou outra transformação que o consuma.",
   "objetivos": [
    "Calcular mistura de soluções com e sem reação",
    "Distinguir ponto final e ponto de equivalência"
   ],
   "prerequisitos": [
    "t_219",
    "t_221"
   ],
   "secoes": [
    {
     "titulo": "Misturar pode apenas reunir ou também reagir",
     "resumo": "Ao juntar soluções, a quantidade de cada soluto se conserva somente se não houver reação, precipitação ou outra transformação que o consuma. Para soluções do mesmo soluto sem reação, some as quantidades de matéria e divida pelo volume final. Se houver ácido e base, por exemplo, calcule primeiro a reação e o eventual excesso. A concentração inicial de cada recipiente não pode ser simplesmente somada ou promediada sem…"
    },
    {
     "titulo": "Titulação transforma proporção em medida",
     "resumo": "Na titulação, uma solução de concentração conhecida reage com a amostra até uma condição detectável relacionada à equivalência. A equação balanceada define a razão entre quantidades de matéria no ponto de equivalência. O ponto final é o sinal experimental observado, como a mudança de um indicador, e pode não coincidir exatamente com a equivalência. Uma boa escolha de indicador reduz essa diferença na região de varia…"
    },
    {
     "titulo": "Equivalência não significa sempre pH sete",
     "resumo": "No encontro estequiométrico de ácido forte e base forte, em condições usuais a 25 °C, a solução ideal tem pH próximo de sete. Entretanto, sais de ácidos ou bases fracos podem sofrer hidrólise e deslocar o pH no ponto de equivalência. Ácidos polipróticos podem apresentar mais de uma etapa. Antes de usar cV, escreva a proporção química, converta unidades de volume e decida se o cálculo descreve equivalência, excesso d…"
    }
   ],
   "relacoes": [
    "nA/νA = nB/νB na equivalência"
   ],
   "erroComum": "A média aritmética só vale para volumes iguais do mesmo soluto sem reação. Com volumes diferentes, some os mols de cada porção e divida pelo volume total; numa titulação, inclua também o consumo químico."
  }
 }
]
```
