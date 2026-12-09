# Lote 40 de 43: Biologia, Fisiologia humana

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_299`: Digestão e nutrição
- `t_300`: Sistema respiratório
- `t_301`: Sistema circulatório e sangue
- `t_302`: Sistema excretor e homeostase
- `t_303`: Sistema nervoso
- `t_304`: Sistema endócrino

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_40_biologia_fisiologia_humana.js` (as cenas 3D);
2. ```json com o arquivo `lote_40_biologia_fisiologia_humana.json` (o conteúdo de apoio).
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
  "id": "t_299",
  "materia": "Biologia",
  "modulo": "Fisiologia humana",
  "nivel": "Básico (Ensino Médio)",
  "numero": 40,
  "titulo": "Digestão e nutrição",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Escolha nutrientes e compare órgãos, enzimas e produtos digestivos.",
   "ideia": "Digestão fragmenta moléculas e absorção transfere produtos através do epitélio. Enzimas têm substratos e ambientes adequados; bile emulsifica lipídios sem ser enzima.",
   "formula": "Macromolécula → hidrólise → unidades absorvíveis",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Amido"
      },
      {
       "value": "1",
       "rotulo": "Proteína"
      },
      {
       "value": "2",
       "rotulo": "Triacilglicerol"
      },
      {
       "value": "3",
       "rotulo": "Celulose"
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
       "rotulo": "Amido"
      },
      {
       "value": "1",
       "rotulo": "Proteína"
      },
      {
       "value": "2",
       "rotulo": "Triacilglicerol"
      },
      {
       "value": "3",
       "rotulo": "Celulose"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Amido",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Proteína",
      "unit": ""
     }
    ],
    "explanation": "Amilase inicia a hidrólise, mas não converte todo amido diretamente em glicose numa única etapa. pH ácido favorece pepsina; outras proteases atuam no meio intestinal.",
    "table": {
     "columns": [
      "Característica",
      "Amido",
      "Proteína"
     ],
     "rows": [
      [
       "Substrato",
       "Polissacarídeo",
       "Polipeptídeos"
      ],
      [
       "Agentes/ambiente",
       "Amilases; enzimas de borda em escova",
       "Pepsina gástrica e proteases intestinais"
      ],
      [
       "Produtos principais",
       "Monossacarídeos após etapas",
       "Aminoácidos e pequenos peptídios"
      ],
      [
       "Absorção no recorte",
       "Intestino delgado",
       "Intestino delgado"
      ]
     ]
    }
   },
   "desafio": {
    "question": "A bile atua principalmente como…",
    "options": [
     "Protease.",
     "DNA polimerase.",
     "Agente de emulsificação que facilita ação sobre lipídios."
    ],
    "answer": 2,
    "explanation": "A bile dispersa gorduras e favorece ação enzimática; não é a enzima que hidrolisa triglicerídeos."
   }
  },
  "teoria": {
   "abertura": "O sistema digestório transforma alimentos por processos mecânicos e químicos e permite a passagem de nutrientes para o meio interno.",
   "objetivos": [
    "Distinguir digestão, absorção, egestão e excreção",
    "Relacionar órgãos e secreções às transformações do alimento"
   ],
   "prerequisitos": [
    "t_261",
    "t_316"
   ],
   "secoes": [
    {
     "titulo": "Digestão prepara nutrientes para absorção",
     "resumo": "O sistema digestório transforma alimentos por processos mecânicos e químicos e permite a passagem de nutrientes para o meio interno. Mastigação e movimentos do tubo fragmentam e deslocam o material; enzimas catalisam hidrólises de moléculas apropriadas. Digestão não é o mesmo que absorção: uma molécula pode ter sido quebrada no interior do tubo antes de atravessar o epitélio. Eliminar resíduos não digeridos também d…"
    },
    {
     "titulo": "Órgãos e secreções atuam em sequência integrada",
     "resumo": "Saliva, secreções gástricas, bile, secreções pancreáticas e intestinais contribuem de modos diferentes. A bile participa da emulsificação e do processamento de lipídios, mas não é uma enzima que hidrolisa diretamente as gorduras. O intestino delgado apresenta grande superfície de absorção, ampliada por pregas, vilosidades e microvilosidades. Nutrientes atravessam por mecanismos diferentes, e muitos lipídios absorvid…"
    },
    {
     "titulo": "Função depende de ambiente e composição",
     "resumo": "Enzimas digestivas apresentam condições de atuação relacionadas ao pH e ao local, e a regulação coordena secreções e movimentos. Vitaminas e minerais têm funções importantes sem fornecer energia da mesma maneira que carboidratos e lipídios. A água é absorvida em diferentes regiões, não apenas no intestino grosso. Tabelas escolares de digestão resumem processos e não permitem definir necessidades individuais ou diagn…"
    }
   ],
   "relacoes": [],
   "erroComum": "Digestão altera moléculas em produtos menores; absorção é sua passagem através de superfícies para o meio interno. Um produto estar disponível no intestino não significa que já tenha atravessado o epitélio ou alcançado a circulação."
  }
 },
 {
  "id": "t_300",
  "materia": "Biologia",
  "modulo": "Fisiologia humana",
  "nivel": "Básico (Ensino Médio)",
  "numero": 41,
  "titulo": "Sistema respiratório",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare ventilação minuto com ventilação alveolar.",
   "ideia": "Parte do ar movimentado ocupa espaço morto e não participa das trocas alveolares. A frequência e o volume corrente determinam ventilação total; a ventilação alveolar desconta o espaço morto por ciclo.",
   "formula": "V̇_E=fV_T; V̇_A=f(V_T−V_D)",
   "hipoteses": "Volumes e frequência constantes; espaço morto fixo por ciclo. Modelo educativo sem avaliar condição de saúde ou prescrever respiração.",
   "controles": [
    {
     "key": "f",
     "rotulo": "Frequência",
     "min": 6,
     "max": 30,
     "passo": 1,
     "padrao": 12,
     "unidade": "ciclos/min"
    },
    {
     "key": "vt",
     "rotulo": "Volume corrente",
     "min": 0.2,
     "max": 1,
     "passo": 0.05,
     "padrao": 0.5,
     "unidade": "L"
    },
    {
     "key": "vd",
     "rotulo": "Espaço morto",
     "min": 0.1,
     "max": 0.2,
     "passo": 0.01,
     "padrao": 0.15,
     "unidade": "L"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Ventilação minuto",
      "value": 6,
      "unit": "L/min"
     },
     {
      "label": "Ventilação alveolar",
      "value": 4.199999999999999,
      "unit": "L/min"
     },
     {
      "label": "Parcela no espaço morto",
      "value": 1.7999999999999998,
      "unit": "L/min"
     }
    ],
    "explanation": "Aumentar frequência sem considerar volume corrente pode alterar a parcela eficaz. Trocas gasosas também dependem de perfusão e difusão, não só ventilação.",
    "bars": [
     {
      "label": "Total",
      "value": 6,
      "unit": "L/min"
     },
     {
      "label": "Alveolar",
      "value": 4.199999999999999,
      "unit": "L/min"
     },
     {
      "label": "Espaço morto",
      "value": 1.7999999999999998,
      "unit": "L/min"
     }
    ]
   },
   "desafio": {
    "question": "Com f=12/min, V_T=0,5 L e V_D=0,15 L, a ventilação alveolar é…",
    "options": [
     "4,2 L/min",
     "6 L/min",
     "1,8 L/min"
    ],
    "answer": 0,
    "explanation": "12×(0,5−0,15)=4,2 L/min."
   }
  },
  "teoria": {
   "abertura": "Ventilação movimenta ar entre ambiente e pulmões, enquanto trocas gasosas ocorrem por difusão entre compartimentos com diferentes pressões parciais.",
   "objetivos": [
    "Distinguir ventilação, hematose e respiração celular",
    "Calcular ventilação alveolar considerando espaço morto"
   ],
   "prerequisitos": [
    "t_266",
    "t_301"
   ],
   "secoes": [
    {
     "titulo": "Ventilação e troca gasosa são processos diferentes",
     "resumo": "Ventilação movimenta ar entre ambiente e pulmões, enquanto trocas gasosas ocorrem por difusão entre compartimentos com diferentes pressões parciais. Nos alvéolos, a proximidade entre ar e sangue e a pequena espessura da barreira favorecem a transferência. Respiração celular é outro processo, realizado pelas células para aproveitar energia química. Distinguir essas três escalas evita afirmar que o oxigênio produz ene…"
    },
    {
     "titulo": "Pressões e volumes explicam o movimento do ar",
     "resumo": "A contração do diafragma e de músculos inspiratórios altera o volume torácico e a pressão alveolar, favorecendo entrada de ar. Parte do volume corrente permanece em regiões de condução e não participa diretamente das trocas daquele ciclo. A ventilação alveolar considera essa parcela de espaço morto. Dois padrões com o mesmo volume total por minuto podem produzir ventilação alveolar diferente se mudarem frequência e …"
    },
    {
     "titulo": "O transporte depende também de sangue e tecidos",
     "resumo": "Hemoglobina, fluxo sanguíneo e gradientes de pressão parcial participam da entrega de oxigênio e remoção de dióxido de carbono. CO₂ é transportado em formas diferentes, com participação importante de bicarbonato. O controle respiratório integra sinais químicos e nervosos, não apenas uma decisão voluntária de respirar. Modelos de volumes não avaliam perfusão, difusão ou condições clínicas individuais. Ao resolver um …"
    }
   ],
   "relacoes": [
    "VA = f(VT − VD)"
   ],
   "erroComum": "Mover o mesmo volume de ar por minuto não garante igual ventilação alveolar nem igual troca de gases. Confira espaço morto e volume corrente; perfusão e difusão também participam do processo, mas não são calculadas aqui."
  }
 },
 {
  "id": "t_301",
  "materia": "Biologia",
  "modulo": "Fisiologia humana",
  "nivel": "Básico (Ensino Médio)",
  "numero": 42,
  "titulo": "Sistema circulatório e sangue",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Relacione frequência cardíaca, volume sistólico e débito.",
   "ideia": "Débito cardíaco é o volume bombeado por ventrículo em cada minuto. Frequência e volume sistólico contribuem multiplicativamente; regulação real integra retorno venoso, contratilidade e resistência.",
   "formula": "DC=FC·VS; fluxo de O₂=DC·conteúdo arterial de O₂",
   "hipoteses": "Modelo de produto e transporte; conteúdo de O₂ escolhido como parâmetro, sem diagnóstico ou ajuste de exercício.",
   "controles": [
    {
     "key": "fc",
     "rotulo": "Frequência cardíaca",
     "min": 40,
     "max": 180,
     "passo": 5,
     "padrao": 75,
     "unidade": "bat/min"
    },
    {
     "key": "vs",
     "rotulo": "Volume sistólico",
     "min": 40,
     "max": 120,
     "passo": 5,
     "padrao": 70,
     "unidade": "mL/bat"
    },
    {
     "key": "o",
     "rotulo": "Conteúdo de O₂ no sangue",
     "min": 150,
     "max": 220,
     "passo": 5,
     "padrao": 200,
     "unidade": "mL O₂/L"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Débito cardíaco",
      "value": 5.25,
      "unit": "L/min"
     },
     {
      "label": "Oferta convectiva de O₂",
      "value": 1050,
      "unit": "mL O₂/min"
     }
    ],
    "explanation": "O débito de cada circuito é igual em regime estável; oxigênio efetivamente utilizado depende também de extração nos tecidos. Valores aqui são ilustrativos."
   },
   "desafio": {
    "question": "Mantendo volume sistólico constante, dobrar a frequência faz o débito no modelo…",
    "options": [
     "Cair à metade.",
     "Dobrar.",
     "Permanecer constante."
    ],
    "answer": 1,
    "explanation": "DC é o produto FC×VS; em organismos reais VS pode mudar junto com FC."
   }
  },
  "teoria": {
   "abertura": "O sistema cardiovascular transporta gases, nutrientes, resíduos e sinais químicos, além de participar de defesa e regulação térmica.",
   "objetivos": [
    "Identificar os trajetos pulmonar e sistêmico",
    "Relacionar débito cardíaco, vasos e componentes do sangue"
   ],
   "prerequisitos": [
    "t_298"
   ],
   "secoes": [
    {
     "titulo": "Circulação conecta trocas e tecidos",
     "resumo": "O sistema cardiovascular transporta gases, nutrientes, resíduos e sinais químicos, além de participar de defesa e regulação térmica. No ser humano, a circulação pulmonar liga coração e pulmões, enquanto a sistêmica liga coração e demais tecidos. Artérias conduzem sangue para fora do coração e veias o trazem de volta, independentemente do teor de oxigênio. Assim, artéria pulmonar e veias pulmonares mostram por que os…"
    },
    {
     "titulo": "Coração e vasos têm funções complementares",
     "resumo": "Contrações cardíacas geram diferenças de pressão que impulsionam o fluxo. Válvulas ajudam a manter a direção, e a atividade elétrica coordena a sequência de contração. Artérias, arteríolas, capilares e veias diferem em estrutura e função; capilares favorecem trocas devido à pequena distância entre sangue e tecidos. O débito cardíaco depende da frequência e do volume ejetado por batimento. Aumentar frequência não gar…"
    },
    {
     "titulo": "Sangue contém componentes com papéis distintos",
     "resumo": "Plasma transporta diversas substâncias; hemácias humanas maduras transportam gases com participação da hemoglobina; leucócitos atuam em respostas de defesa; plaquetas participam da hemostasia. O sistema linfático contribui para retorno de líquido e transporte de determinados materiais. Uma medida isolada de pressão, frequência ou composição não descreve todo o funcionamento circulatório. Em exercícios, declare as gr…"
    }
   ],
   "relacoes": [
    "DC = FC·VS"
   ],
   "erroComum": "O sangue pode entregar oxigênio sem que todo ele seja extraído pelos tecidos. O produto entre débito e conteúdo informa oferta convectiva; calcular consumo exige considerar a diferença entre o conteúdo que entra e o que retorna."
  }
 },
 {
  "id": "t_302",
  "materia": "Biologia",
  "modulo": "Fisiologia humana",
  "nivel": "Básico (Ensino Médio)",
  "numero": 43,
  "titulo": "Sistema excretor e homeostase",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Faça o balanço entre água filtrada, reabsorvida e eliminada.",
   "ideia": "Rins filtram plasma e reabsorvem grande parte do filtrado. Ajustes na reabsorção de água e solutos participam da homeostase; volume urinário não equivale ao volume total filtrado.",
   "formula": "V_urina = V_filtrado·(1−fração reabsorvida)",
   "hipoteses": "Balanço ideal em 24 h, com taxa constante e sem secreção líquida de água. Não interpreta exames nem define ingestão de água.",
   "controles": [
    {
     "key": "gfr",
     "rotulo": "Taxa de filtração ilustrativa",
     "min": 60,
     "max": 150,
     "passo": 5,
     "padrao": 125,
     "unidade": "mL/min"
    },
    {
     "key": "reabs",
     "rotulo": "Água reabsorvida",
     "min": 98,
     "max": 99.9,
     "passo": 0.1,
     "padrao": 99,
     "unidade": "%"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Filtrado em 24 h",
      "value": 180,
      "unit": "L"
     },
     {
      "label": "Urina no balanço",
      "value": 1.8000000000000016,
      "unit": "L/24 h"
     },
     {
      "label": "Água reabsorvida",
      "value": 178.2,
      "unit": "L/24 h"
     }
    ],
    "explanation": "Uma pequena variação percentual na reabsorção pode gerar grande diferença no volume final. ADH aumenta permeabilidade à água em regiões reguladas, mas o mecanismo completo inclui gradientes e hemodinâmica.",
    "bars": [
     {
      "label": "Filtrado",
      "value": 180,
      "unit": "L/24 h"
     },
     {
      "label": "Reabsorvido",
      "value": 178.2,
      "unit": "L/24 h"
     },
     {
      "label": "Eliminado",
      "value": 1.8000000000000016,
      "unit": "L/24 h"
     }
    ]
   },
   "desafio": {
    "question": "Por que o volume urinário é muito menor que o filtrado glomerular?",
    "options": [
     "Porque nada é filtrado.",
     "Porque toda água é destruída no rim.",
     "Porque grande parte da água filtrada é reabsorvida."
    ],
    "answer": 2,
    "explanation": "Filtração e reabsorção são etapas diferentes do balanço renal."
   }
  },
  "teoria": {
   "abertura": "Excreção remove produtos do metabolismo, enquanto osmorregulação controla água e solutos.",
   "objetivos": [
    "Distinguir filtração, reabsorção, secreção e excreção",
    "Relacionar regulação hormonal ao equilíbrio hídrico"
   ],
   "prerequisitos": [
    "t_262",
    "t_301"
   ],
   "secoes": [
    {
     "titulo": "Excreção e osmorregulação mantêm o meio interno",
     "resumo": "Excreção remove produtos do metabolismo, enquanto osmorregulação controla água e solutos. Os rins humanos participam desses processos e também de equilíbrio ácido–base e regulação hormonal. Ureia é produzida principalmente a partir do metabolismo nitrogenado no fígado e transportada pelo sangue até os rins. Urina não é simplesmente sangue filtrado sem alteração: sua composição resulta de etapas sucessivas que seleci…"
    },
    {
     "titulo": "Filtrar, reabsorver e secretar têm direções distintas",
     "resumo": "A filtração glomerular transfere água e pequenos solutos do sangue para o espaço inicial do néfron, retendo normalmente células e grande parte das proteínas. A reabsorção devolve substâncias do túbulo ao sangue; a secreção move substâncias do sangue ou células tubulares para o fluido tubular. A quantidade excretada depende do balanço entre essas etapas. Uma substância filtrada não precisa aparecer toda na urina, por…"
    },
    {
     "titulo": "Regulação ajusta o processo às condições",
     "resumo": "Hormônios como ADH e aldosterona influenciam permeabilidade e transporte em segmentos específicos, alterando conservação de água e solutos. O gradiente osmótico medular participa da concentração urinária, mas não pode ser explicado apenas como água sendo puxada por um único sal em qualquer trecho. Volume urinário depende de múltiplos fatores e não permite inferência clínica isolada. Para estudar o néfron, acompanhe …"
    }
   ],
   "relacoes": [
    "Excreção = filtração − reabsorção + secreção"
   ],
   "erroComum": "Se 99% da água filtrada é reabsorvida, a fração restante é 1%. Confira se a porcentagem representa retorno ou eliminação antes de multiplicar o volume filtrado, evitando trocar as duas parcelas do balanço."
  }
 },
 {
  "id": "t_303",
  "materia": "Biologia",
  "modulo": "Fisiologia humana",
  "nivel": "Básico (Ensino Médio)",
  "numero": 44,
  "titulo": "Sistema nervoso",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Some sinais excitatórios e inibitórios e teste um limiar de disparo.",
   "ideia": "Neurônios integram potenciais graduados ao longo do espaço e tempo. No recorte, somas algébricas simplificadas representam excitação e inibição; atingir limiar dispara potencial de ação.",
   "formula": "V_soma=V_repouso+EPSP−IPSP; limiar ilustrativo=−55 mV",
   "hipoteses": "Modelo estático, repouso −70 mV; sem decaimento espacial, tempo, canais ou saturação. Valores não descrevem todo neurônio real.",
   "controles": [
    {
     "key": "ex",
     "rotulo": "Despolarização excitadora total",
     "min": 0,
     "max": 30,
     "passo": 1,
     "padrao": 10,
     "unidade": "mV"
    },
    {
     "key": "inh",
     "rotulo": "Efeito hiperpolarizante total",
     "min": 0,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "mV"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Potencial integrado ilustrativo",
      "value": -65,
      "unit": "mV"
     },
     {
      "label": "Disparo",
      "value": "Abaixo do limiar",
      "unit": ""
     },
     {
      "label": "Distância ao limiar",
      "value": -10,
      "unit": "mV"
     }
    ],
    "explanation": "Sinais somam-se no recorte. A resposta acima do limiar não implica um potencial de ação de amplitude proporcional ao estímulo.",
    "bars": [
     {
      "label": "Repouso",
      "value": -70,
      "unit": "mV"
     },
     {
      "label": "Potencial integrado",
      "value": -65,
      "unit": "mV"
     },
     {
      "label": "Limiar",
      "value": -55,
      "unit": "mV"
     }
    ]
   },
   "desafio": {
    "question": "Aumentar estímulo acima do limiar implica necessariamente maior amplitude de cada potencial de ação?",
    "options": [
     "Não; o potencial de ação segue o princípio de tudo ou nada no modelo.",
     "Sim, amplitude aumenta sem limite.",
     "Sim, dobra a quantidade de DNA."
    ],
    "answer": 0,
    "explanation": "Intensidade pode ser codificada em frequência e recrutamento, não em amplitude crescente de cada disparo."
   }
  },
  "teoria": {
   "abertura": "Neurônios e células da glia participam da recepção, processamento e transmissão de sinais.",
   "objetivos": [
    "Distinguir vias aferentes, eferentes e centros de integração",
    "Relacionar comunicação neuronal a circuitos e reflexos"
   ],
   "prerequisitos": [
    "t_262"
   ],
   "secoes": [
    {
     "titulo": "O sistema nervoso integra informação e resposta",
     "resumo": "Neurônios e células da glia participam da recepção, processamento e transmissão de sinais. O sistema nervoso central inclui encéfalo e medula espinal; o periférico inclui nervos e gânglios que conectam regiões do corpo. Vias aferentes levam informações em direção a centros de integração e vias eferentes conduzem comandos para efetores. Essa organização não significa que toda resposta passe pela consciência, pois mui…"
    },
    {
     "titulo": "Sinais elétricos e químicos trabalham juntos",
     "resumo": "Diferenças de concentração iônica e permeabilidade geram potenciais de membrana. Em neurônios, alterações locais podem desencadear potenciais de ação que se propagam pelo axônio. Sinapses químicas usam neurotransmissores para influenciar outra célula; sinapses elétricas conectam diretamente correntes entre células por junções apropriadas. O efeito de um neurotransmissor depende dos receptores e do contexto, não apen…"
    },
    {
     "titulo": "Circuitos explicam reflexos e integração",
     "resumo": "Um arco reflexo pode relacionar receptor, neurônio sensorial, integração e resposta motora, com variação na quantidade de sinapses. Respostas reflexas podem ser moduladas por outros centros. Divisões simpática e parassimpática frequentemente exercem efeitos diferentes, mas não constituem interruptores simplesmente opostos em todos os órgãos. Para interpretar um circuito, identifique o caminho e o sinal transmitido, …"
    }
   ],
   "relacoes": [],
   "erroComum": "Partindo de −70 mV, chegar a −60 mV é despolarizar, enquanto ir a −80 mV é hiperpolarizar. Use uma reta numérica e compare ao limiar, em vez de considerar apenas o tamanho do número sem sinal."
  }
 },
 {
  "id": "t_304",
  "materia": "Biologia",
  "modulo": "Fisiologia humana",
  "nivel": "Básico (Ensino Médio)",
  "numero": 45,
  "titulo": "Sistema endócrino",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare eixos hormonais e identifique sinais de retroalimentação.",
   "ideia": "Hormônios se ligam a receptores específicos; efeitos dependem de tecido e contexto. Muitos eixos são regulados por feedback negativo, enquanto processos como parto podem envolver amplificação transitória.",
   "formula": "Sinal → receptor → resposta → retroalimentação",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Insulina"
      },
      {
       "value": "1",
       "rotulo": "Glucagon"
      },
      {
       "value": "2",
       "rotulo": "Eixo tireoidiano"
      },
      {
       "value": "3",
       "rotulo": "ADH"
      },
      {
       "value": "4",
       "rotulo": "Ocitocina no parto"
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
       "rotulo": "Insulina"
      },
      {
       "value": "1",
       "rotulo": "Glucagon"
      },
      {
       "value": "2",
       "rotulo": "Eixo tireoidiano"
      },
      {
       "value": "3",
       "rotulo": "ADH"
      },
      {
       "value": "4",
       "rotulo": "Ocitocina no parto"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Insulina",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Glucagon",
      "unit": ""
     }
    ],
    "explanation": "Insulina integra estado pós-prandial; não “destrói açúcar”. A ação hepática favorece disponibilidade de combustível.",
    "table": {
     "columns": [
      "Característica",
      "Insulina",
      "Glucagon"
     ],
     "rows": [
      [
       "Sinal/órgão",
       "Células β pancreáticas",
       "Células α pancreáticas"
      ],
      [
       "Alvo ou resposta",
       "Favorece captação/armazenamento de nutrientes",
       "Mobilização hepática de reservas"
      ],
      [
       "Feedback",
       "Glicemia ajuda a modular secreção",
       "Glicemia e outros sinais modulam secreção"
      ],
      [
       "Distinção importante",
       "Efeitos variam entre tecidos",
       "Não é a única regulação da glicose"
      ]
     ]
    }
   },
   "desafio": {
    "question": "No feedback negativo de um eixo hormonal, o produto final geralmente…",
    "options": [
     "Estimula indefinidamente sua própria produção.",
     "Reduz sinais que promovem sua produção quando elevado.",
     "Não se relaciona com a regulação."
    ],
    "answer": 1,
    "explanation": "A retroalimentação negativa contrabalança desvios, de modo dependente do eixo e contexto."
   }
  },
  "teoria": {
   "abertura": "O sistema endócrino utiliza mensageiros químicos liberados por células e transportados até alvos que possuem receptores apropriados.",
   "objetivos": [
    "Relacionar hormônios a receptores e células alvo",
    "Explicar retroalimentação negativa em eixos endócrinos"
   ],
   "prerequisitos": [
    "t_301",
    "t_303"
   ],
   "secoes": [
    {
     "titulo": "Hormônios atuam por reconhecimento de receptores",
     "resumo": "O sistema endócrino utiliza mensageiros químicos liberados por células e transportados até alvos que possuem receptores apropriados. Um hormônio pode alcançar muitos tecidos pelo sangue, mas sua ação depende da capacidade de reconhecimento e resposta de cada célula. Hormônios peptídicos, esteroides e outras classes apresentam propriedades diferentes de transporte e sinalização. A distinção entre comunicação endócrin…"
    },
    {
     "titulo": "Eixos e retroalimentação coordenam secreções",
     "resumo": "Em diversos eixos, sinais do hipotálamo influenciam a hipófise, que regula outras glândulas. Produtos finais podem reduzir a secreção de etapas anteriores por retroalimentação negativa. Esse mecanismo ajuda a manter variáveis dentro de faixas, mas o ponto de operação pode mudar conforme horário, desenvolvimento e condições fisiológicas. Nem toda glândula depende da mesma cadeia de comando: algumas respondem diretame…"
    },
    {
     "titulo": "Concentração e efeito não são a mesma medida",
     "resumo": "A resposta depende de quantidade de hormônio, receptores, duração do estímulo e mecanismos intracelulares. A mesma concentração pode produzir efeitos diferentes em tecidos ou momentos distintos. Insulina e glucagon participam da regulação de combustíveis, mas não devem ser reduzidos a comandos isolados que sempre fazem uma única variável subir ou descer sem contexto. Modelos de feedback são ferramentas para compreen…"
    }
   ],
   "relacoes": [],
   "erroComum": "A resposta depende de receptores, vias celulares e contexto fisiológico. Identifique o tecido e a função no exemplo, evitando concluir que um hormônio destrói diretamente uma substância ou determina sozinho todo o equilíbrio do organismo."
  }
 }
]
```
