# Lote 36 de 43: Biologia, Ecologia

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_281`: Conceitos: população, comunidade e ecossistema
- `t_282`: Cadeias e teias alimentares; pirâmides
- `t_283`: Ciclos biogeoquímicos
- `t_284`: Relações ecológicas
- `t_285`: Sucessão ecológica e biomas brasileiros
- `t_286`: Dinâmica de populações

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_36_biologia_ecologia.js` (as cenas 3D);
2. ```json com o arquivo `lote_36_biologia_ecologia.json` (o conteúdo de apoio).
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
  "id": "t_281",
  "materia": "Biologia",
  "modulo": "Ecologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 22,
  "titulo": "Conceitos: população, comunidade e ecossistema",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Mude a escala de observação e identifique componentes de sistemas ecológicos.",
   "ideia": "População reúne indivíduos da mesma espécie numa área/tempo; comunidade inclui populações de diferentes espécies; ecossistema inclui também componentes abióticos e interações.",
   "formula": "População ⊂ comunidade; ecossistema = biota + ambiente + interações",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "População de peixes"
      },
      {
       "value": "1",
       "rotulo": "Comunidade do lago"
      },
      {
       "value": "2",
       "rotulo": "Ecossistema lago"
      },
      {
       "value": "3",
       "rotulo": "Organismo individual"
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
       "rotulo": "População de peixes"
      },
      {
       "value": "1",
       "rotulo": "Comunidade do lago"
      },
      {
       "value": "2",
       "rotulo": "Ecossistema lago"
      },
      {
       "value": "3",
       "rotulo": "Organismo individual"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "População de peixes",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Comunidade do lago",
      "unit": ""
     }
    ],
    "explanation": "População precisa de referência espacial e temporal. A comunidade abrange múltiplas populações.",
    "table": {
     "columns": [
      "Característica",
      "População de peixes",
      "Comunidade do lago"
     ],
     "rows": [
      [
       "Conjunto observado",
       "Peixes de uma espécie em um lago",
       "Peixes, algas, micróbios e outros organismos"
      ],
      [
       "Inclui várias espécies?",
       "Não necessariamente",
       "Sim"
      ],
      [
       "Inclui meio abiótico?",
       "Não como parte da população",
       "Não como componente vivo"
      ],
      [
       "Pergunta típica",
       "Como muda o número de indivíduos?",
       "Como interagem as espécies?"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual recorte inclui água, nutrientes e seres vivos interagindo?",
    "options": [
     "Somente população.",
     "Ecossistema.",
     "Somente uma organela."
    ],
    "answer": 1,
    "explanation": "A definição de ecossistema inclui fatores abióticos."
   }
  },
  "teoria": {
   "abertura": "Uma população reúne indivíduos de uma espécie em uma área e intervalo considerados.",
   "objetivos": [
    "Distinguir população, comunidade, ecossistema, habitat e nicho",
    "Interpretar relações ecológicas considerando escala e fluxos"
   ],
   "prerequisitos": [],
   "secoes": [
    {
     "titulo": "Ecologia define unidades de estudo",
     "resumo": "Uma população reúne indivíduos de uma espécie em uma área e intervalo considerados. Uma comunidade reúne populações de espécies diferentes, enquanto um ecossistema inclui também os componentes abióticos e suas interações. Habitat descreve o local ou conjunto de condições de ocorrência; nicho envolve recursos, condições e relações que caracterizam o modo de vida da espécie. Esses conceitos se complementam, mas não sã…"
    },
    {
     "titulo": "Interações conectam organismos e ambiente",
     "resumo": "Luz, temperatura, água e disponibilidade de nutrientes influenciam organismos, que também modificam o meio. Vegetação pode alterar umidade e temperatura locais; decompositores transformam matéria orgânica e disponibilizam nutrientes. As fronteiras de um ecossistema são escolhidas para análise e frequentemente permitem entrada e saída de matéria e energia. Assim, um lago não é um sistema completamente isolado do solo…"
    },
    {
     "titulo": "Escala e amostragem condicionam conclusões",
     "resumo": "Uma contagem em um quadrado de amostragem não representa automaticamente toda uma região. Distribuição espacial, sazonalidade e detectabilidade afetam estimativas de abundância e diversidade. Correlação entre uma condição ambiental e a presença de uma espécie não demonstra sozinha causalidade. Para interpretar dados, declare área, período, método e variáveis observadas. Modelos ecológicos simplificam relações para t…"
    }
   ],
   "relacoes": [],
   "erroComum": "Estar no mesmo lago não torna todos os organismos uma população. Verifique espécie, área e período de referência; conjuntos de várias espécies pertencem ao recorte de comunidade, mesmo quando compartilham o mesmo espaço."
  }
 },
 {
  "id": "t_282",
  "materia": "Biologia",
  "modulo": "Ecologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 23,
  "titulo": "Cadeias e teias alimentares; pirâmides",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Acompanhe energia transferida entre níveis tróficos.",
   "ideia": "Energia flui e parte se dissipa a cada transferência; matéria pode circular. Eficiência varia entre sistemas e não é universalmente 10%. Teias incluem múltiplas relações alimentares.",
   "formula": "E_n = E_produtores·η^n",
   "hipoteses": "Cadeia linear simplificada; mesma eficiência em todos os níveis como hipótese controlável. Biomassa e número de organismos não são inferidos diretamente.",
   "controles": [
    {
     "key": "e",
     "rotulo": "Energia nos produtores",
     "min": 1000,
     "max": 20000,
     "passo": 1000,
     "padrao": 10000,
     "unidade": "kJ"
    },
    {
     "key": "eta",
     "rotulo": "Eficiência por transferência",
     "min": 5,
     "max": 30,
     "passo": 1,
     "padrao": 10,
     "unidade": "%"
    },
    {
     "key": "n",
     "rotulo": "Nível consumidor",
     "min": 1,
     "max": 4,
     "passo": 1,
     "padrao": 2,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Energia no nível escolhido",
      "value": 100.00000000000001,
      "unit": "kJ"
     },
     {
      "label": "Fração da energia inicial",
      "value": 1.0000000000000002,
      "unit": "%"
     }
    ],
    "explanation": "Cada etapa multiplica a energia disponível pela eficiência. Pirâmide de energia não se inverte no mesmo período/área; pirâmides de biomassa podem apresentar outras formas.",
    "bars": [
     {
      "label": "Produtores",
      "value": 10000,
      "unit": "kJ"
     },
     {
      "label": "Consumidores 1",
      "value": 1000,
      "unit": "kJ"
     },
     {
      "label": "Consumidores 2",
      "value": 100.00000000000001,
      "unit": "kJ"
     }
    ]
   },
   "desafio": {
    "question": "Com eficiência de 10% por transferência, 10.000 kJ nos produtores fornecem quanto aos consumidores secundários?",
    "options": [
     "1.000 kJ",
     "10 kJ",
     "100 kJ"
    ],
    "answer": 2,
    "explanation": "Duas transferências: 10.000×0,1×0,1=100 kJ."
   }
  },
  "teoria": {
   "abertura": "Produtores incorporam energia em matéria orgânica e sustentam direta ou indiretamente consumidores e decompositores.",
   "objetivos": [
    "Interpretar cadeias e teias sem fixar todo organismo em um único nível",
    "Distinguir estoque de biomassa e fluxo de energia"
   ],
   "prerequisitos": [
    "t_267",
    "t_281"
   ],
   "secoes": [
    {
     "titulo": "Relações alimentares conectam níveis tróficos",
     "resumo": "Produtores incorporam energia em matéria orgânica e sustentam direta ou indiretamente consumidores e decompositores. Cadeias alimentares representam sequências simplificadas; teias mostram múltiplas conexões. Um organismo onívoro pode participar de mais de um nível trófico dependendo do alimento consumido. Decompositores atuam sobre matéria de vários níveis e não constituem apenas uma última etapa linear. As setas d…"
    },
    {
     "titulo": "Energia disponível diminui entre transferências",
     "resumo": "Parte da energia assimilada é usada no metabolismo e dissipada como calor, e nem toda biomassa é consumida ou assimilada. Por isso, a produção disponível para o nível seguinte é menor no balanço energético. Uma eficiência de dez por cento é uma aproximação didática em alguns exemplos, não uma constante universal de todos os ecossistemas. A pirâmide de energia deve usar a mesma área e intervalo de tempo para comparar…"
    },
    {
     "titulo": "Pirâmides medem grandezas diferentes",
     "resumo": "Pirâmides de números contam organismos; de biomassa medem estoque de matéria; de energia representam transferência por tempo. Uma árvore pode sustentar muitos consumidores, invertendo uma pirâmide de números. Em sistemas aquáticos, produtores com renovação rápida podem ter pequena biomassa instantânea e sustentar biomassa maior de consumidores. Isso não inverte a pirâmide energética, pois o fluxo precisa ser conside…"
    }
   ],
   "relacoes": [],
   "erroComum": "A cada passagem entre níveis, a eficiência multiplica a energia que chegou ao nível anterior. Para vários consumidores sucessivos, conte as transferências e use o produto repetido, sem subtrair uma porcentagem fixa da energia inicial."
  }
 },
 {
  "id": "t_283",
  "materia": "Biologia",
  "modulo": "Ecologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 24,
  "titulo": "Ciclos biogeoquímicos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare fluxos nos ciclos do carbono, nitrogênio e água.",
   "ideia": "Átomos circulam entre reservatórios bióticos e abióticos. Processos biológicos, geológicos e físicos têm ritmos distintos. Ações humanas podem alterar fluxos e estoques.",
   "formula": "Reservatório de origem → processo → reservatório de destino",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Fixação de carbono"
      },
      {
       "value": "1",
       "rotulo": "Respiração"
      },
      {
       "value": "2",
       "rotulo": "Fixação de nitrogênio"
      },
      {
       "value": "3",
       "rotulo": "Nitrificação"
      },
      {
       "value": "4",
       "rotulo": "Desnitrificação"
      },
      {
       "value": "5",
       "rotulo": "Evapotranspiração"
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
       "rotulo": "Fixação de carbono"
      },
      {
       "value": "1",
       "rotulo": "Respiração"
      },
      {
       "value": "2",
       "rotulo": "Fixação de nitrogênio"
      },
      {
       "value": "3",
       "rotulo": "Nitrificação"
      },
      {
       "value": "4",
       "rotulo": "Desnitrificação"
      },
      {
       "value": "5",
       "rotulo": "Evapotranspiração"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Fixação de carbono",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Respiração",
      "unit": ""
     }
    ],
    "explanation": "Fixação não é sinônimo de permanência eterna: respiração e decomposição podem devolver carbono. Respiração ocorre em produtores e consumidores, não apenas em animais.",
    "table": {
     "columns": [
      "Característica",
      "Fixação de carbono",
      "Respiração"
     ],
     "rows": [
      [
       "Origem",
       "CO₂ do meio",
       "Carbono orgânico"
      ],
      [
       "Processo",
       "Fotossíntese/autotrofia",
       "Oxidação metabólica"
      ],
      [
       "Destino",
       "Carbono orgânico",
       "CO₂"
      ],
      [
       "Papel ecológico",
       "Entrada em biomassa",
       "Transferência de energia utilizável"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual processo transforma N₂ em formas reduzidas utilizáveis biologicamente?",
    "options": [
     "Fixação de nitrogênio.",
     "Nitrificação de amônio.",
     "Respiração de glicose."
    ],
    "answer": 0,
    "explanation": "Microrganismos fixadores reduzem o N₂; nitrificação transforma nitrogênio já fixado."
   }
  },
  "teoria": {
   "abertura": "Ciclos biogeoquímicos descrevem a transferência e a transformação de elementos entre organismos, água, solo, rochas e atmosfera.",
   "objetivos": [
    "Relacionar setas dos ciclos a processos concretos",
    "Distinguir reservatórios, fluxos e disponibilidade biológica"
   ],
   "prerequisitos": [
    "t_282",
    "t_290"
   ],
   "secoes": [
    {
     "titulo": "Elementos circulam entre compartimentos",
     "resumo": "Ciclos biogeoquímicos descrevem a transferência e a transformação de elementos entre organismos, água, solo, rochas e atmosfera. A matéria pode ser reutilizada em diferentes formas químicas, enquanto a energia percorre os sistemas e se dissipa em transferências. Reservatórios possuem tamanhos e tempos de permanência distintos. Uma seta em um ciclo deve indicar um processo físico, químico ou biológico, e não apenas a…"
    },
    {
     "titulo": "Carbono e nitrogênio exigem processos específicos",
     "resumo": "Fotossíntese e outros processos de fixação incorporam carbono inorgânico, enquanto respiração, decomposição e combustão podem devolver CO₂. No ciclo do nitrogênio, fixação biológica transforma N₂ em formas assimiláveis; nitrificação oxida compostos nitrogenados e desnitrificação pode devolver formas gasosas à atmosfera. Esses processos são realizados por grupos e condições diferentes. Plantas não absorvem diretament…"
    },
    {
     "titulo": "Intervenções humanas alteram fluxos e balanços",
     "resumo": "Fertilizantes, combustíveis fósseis, desmatamento e mudanças no uso da terra modificam taxas de transferência entre reservatórios. Um aumento em um fluxo pode produzir efeitos em outros compartimentos, como enriquecimento de nutrientes em águas. O ciclo do fósforo tem forte participação de rochas e sedimentos e não possui um reservatório gasoso atmosférico dominante comparável ao do nitrogênio. A análise precisa dis…"
    }
   ],
   "relacoes": [],
   "erroComum": "Nitrificação transforma compostos de nitrogênio já fixado; não equivale à conversão inicial de N₂ em formas reduzidas. Confira reagente e produto de cada processo antes de associá-lo a um nome."
  }
 },
 {
  "id": "t_284",
  "materia": "Biologia",
  "modulo": "Ecologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 25,
  "titulo": "Relações ecológicas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare sinais de benefício/prejuízo e efeitos entre espécies.",
   "ideia": "Interações ecológicas podem beneficiar, prejudicar ou pouco afetar os participantes. O resultado pode depender do contexto, da escala e da etapa da vida.",
   "formula": "Sinais convencionais: + benefício; − prejuízo; 0 efeito não detectado",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Mutualismo"
      },
      {
       "value": "1",
       "rotulo": "Competição"
      },
      {
       "value": "2",
       "rotulo": "Predação"
      },
      {
       "value": "3",
       "rotulo": "Parasitismo"
      },
      {
       "value": "4",
       "rotulo": "Comensalismo"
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
       "rotulo": "Mutualismo"
      },
      {
       "value": "1",
       "rotulo": "Competição"
      },
      {
       "value": "2",
       "rotulo": "Predação"
      },
      {
       "value": "3",
       "rotulo": "Parasitismo"
      },
      {
       "value": "4",
       "rotulo": "Comensalismo"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Mutualismo",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Competição",
      "unit": ""
     }
    ],
    "explanation": "Benefícios não implicam ausência de conflito entre parceiros. Ambas podem ter desempenho inferior ao obtido sem a competidora.",
    "table": {
     "columns": [
      "Característica",
      "Mutualismo",
      "Competição"
     ],
     "rows": [
      [
       "Participante A",
       "+",
       "−"
      ],
      [
       "Participante B",
       "+",
       "−"
      ],
      [
       "Exemplo",
       "Polinização com benefício recíproco",
       "Espécies disputam recurso limitante"
      ],
      [
       "Dependência/contexto",
       "Pode ser obrigatório ou facultativo",
       "Intensidade depende do recurso"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Na competição por um recurso limitante, o sinal convencional é…",
    "options": [
     "+/+",
     "−/−",
     "+/0"
    ],
    "answer": 1,
    "explanation": "O uso compartilhado do recurso pode reduzir o desempenho de ambos em comparação com ausência do competidor."
   }
  },
  "teoria": {
   "abertura": "Relações ecológicas descrevem efeitos entre organismos da mesma espécie ou de espécies diferentes.",
   "objetivos": [
    "Classificar interações a partir de efeitos verificáveis",
    "Reconhecer dependência do contexto e efeitos indiretos"
   ],
   "prerequisitos": [
    "t_281"
   ],
   "secoes": [
    {
     "titulo": "Interações afetam participantes de modos distintos",
     "resumo": "Relações ecológicas descrevem efeitos entre organismos da mesma espécie ou de espécies diferentes. Competição envolve disputa por recursos limitantes; predação envolve consumo de uma presa; parasitismo envolve exploração de um hospedeiro, frequentemente sem morte imediata. Mutualismo descreve benefícios recíprocos no contexto analisado. Sinais como positivo, negativo e neutro resumem efeitos, mas dependem da variáve…"
    },
    {
     "titulo": "O resultado depende de recursos e contexto",
     "resumo": "Duas espécies podem competir por um recurso em uma condição e interagir de outra maneira quando esse recurso se torna abundante. Associações entre plantas e fungos podem beneficiar ambos, mas o balanço pode mudar conforme nutrientes e custos. Competição intraespecífica também pode ser intensa, porque indivíduos compartilham necessidades semelhantes. Uma relação observada em laboratório precisa ser interpretada consi…"
    },
    {
     "titulo": "Coexistência não prova benefício recíproco",
     "resumo": "Encontrar dois organismos juntos não demonstra mutualismo: pode haver exploração, simples coincidência ou efeitos não detectados. Para inferir o tipo de relação, compare sobrevivência, crescimento ou reprodução com controles adequados. Predadores podem modificar o comportamento das presas além de reduzir sua quantidade, gerando efeitos indiretos em outros níveis. Modelos com dois participantes são úteis, mas comunid…"
    }
   ],
   "relacoes": [],
   "erroComum": "Os sinais positivo e negativo resumem efeitos sobre desempenho relativo; não indicam bondade, intenção ou uma quantidade universal de energia. Avalie participantes e comparação de referência antes de classificar a relação."
  }
 },
 {
  "id": "t_285",
  "materia": "Biologia",
  "modulo": "Ecologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 26,
  "titulo": "Sucessão ecológica e biomas brasileiros",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare trajetórias de sucessão e contextos de biomas brasileiros.",
   "ideia": "Sucessão é mudança de composição após formação ou perturbação de um habitat; não segue obrigatoriamente uma sequência única e estável. Biomas têm variações internas de clima, solo e vegetação.",
   "formula": "História da área + ambiente + dispersão influenciam a trajetória",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Sucessão primária"
      },
      {
       "value": "1",
       "rotulo": "Sucessão secundária"
      },
      {
       "value": "2",
       "rotulo": "Cerrado"
      },
      {
       "value": "3",
       "rotulo": "Caatinga"
      },
      {
       "value": "4",
       "rotulo": "Amazônia"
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
       "rotulo": "Sucessão primária"
      },
      {
       "value": "1",
       "rotulo": "Sucessão secundária"
      },
      {
       "value": "2",
       "rotulo": "Cerrado"
      },
      {
       "value": "3",
       "rotulo": "Caatinga"
      },
      {
       "value": "4",
       "rotulo": "Amazônia"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Sucessão primária",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Sucessão secundária",
      "unit": ""
     }
    ],
    "explanation": "A ausência de solo diferencia esse recorte da sucessão secundária. Banco de sementes e remanescentes influenciam a recuperação.",
    "table": {
     "columns": [
      "Característica",
      "Sucessão primária",
      "Sucessão secundária"
     ],
     "rows": [
      [
       "Contexto",
       "Substrato recém-exposto",
       "Área perturbada com solo"
      ],
      [
       "Condição de partida",
       "Pouco ou nenhum solo desenvolvido",
       "Solo e legados biológicos presentes"
      ],
      [
       "Processos relevantes",
       "Colonização e desenvolvimento de solo",
       "Recolonização e regeneração"
      ],
      [
       "Cuidado",
       "Ritmos variam",
       "Não garante retorno idêntico"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Uma área perturbada mantém solo e banco de sementes. Sua recuperação é exemplo de…",
    "options": [
     "Sucessão primária obrigatória.",
     "Ausência de sucessão.",
     "Sucessão secundária."
    ],
    "answer": 2,
    "explanation": "Legados do sistema anterior distinguem o recorte secundário."
   }
  },
  "teoria": {
   "abertura": "Sucessão ecológica descreve mudanças na composição e no funcionamento de comunidades após formação de um ambiente ou perturbação.",
   "objetivos": [
    "Distinguir sucessão primária e secundária",
    "Relacionar características dos biomas a condições ambientais e história"
   ],
   "prerequisitos": [
    "t_281",
    "t_284"
   ],
   "secoes": [
    {
     "titulo": "Comunidades mudam ao longo do tempo",
     "resumo": "Sucessão ecológica descreve mudanças na composição e no funcionamento de comunidades após formação de um ambiente ou perturbação. Sucessão primária começa em condições sem solo desenvolvido ou comunidade anterior equivalente; sucessão secundária ocorre onde permanecem legados, como solo, sementes e organismos. Espécies colonizadoras podem modificar o ambiente e afetar chegadas posteriores. Entretanto, a sequência nã…"
    },
    {
     "titulo": "Facilitação, tolerância e inibição podem coexistir",
     "resumo": "Algumas espécies criam condições que favorecem outras, por exemplo acumulando matéria orgânica ou alterando sombra. Outras chegam porque toleram condições existentes, e residentes podem inibir novos colonizadores por competição. Esses mecanismos podem atuar em momentos diferentes. Uma comunidade madura não é necessariamente estática, e o conceito de um clímax único deve ser tratado com cuidado. Distúrbios recorrente…"
    },
    {
     "titulo": "Biomas integram clima, vegetação e história",
     "resumo": "Biomas brasileiros incluem formações diversas, como Amazônia, Cerrado, Caatinga, Mata Atlântica, Pantanal e Pampa, com variação interna importante. Um bioma não é identificado por uma única espécie ou apenas por sua aparência em uma fotografia. Solo, regime hídrico, fogo, sazonalidade e história de ocupação contribuem para suas características. A restauração deve considerar essas condições e não assumir que plantar …"
    }
   ],
   "relacoes": [],
   "erroComum": "A composição futura depende de dispersão, clima, perturbações e legados do local. Não use uma sequência didática como calendário universal de recuperação nem como garantia de retorno exato à comunidade anterior."
  }
 },
 {
  "id": "t_286",
  "materia": "Biologia",
  "modulo": "Ecologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 27,
  "titulo": "Dinâmica de populações",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare crescimento exponencial e logístico de uma população.",
   "ideia": "No modelo exponencial, a taxa per capita é constante. No logístico, ela diminui com N/K. Capacidade de suporte é uma hipótese ambiental, não um limite eterno da espécie.",
   "formula": "Exponencial: N=N₀e^rt; logístico: N=K/[1+(K/N₀−1)e^(−rt)]",
   "hipoteses": "População contínua determinística, r=0,3 por unidade de tempo, K=1000; ambiente constante; valores esperados podem ser fracionários.",
   "controles": [
    {
     "key": "n",
     "rotulo": "População inicial",
     "min": 10,
     "max": 500,
     "passo": 10,
     "padrao": 100,
     "unidade": ""
    },
    {
     "key": "t",
     "rotulo": "Tempo",
     "min": 0,
     "max": 20,
     "passo": 0.5,
     "padrao": 5,
     "unidade": "un. de tempo"
    },
    {
     "key": "mode",
     "rotulo": "Modelo",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Exponencial"
      },
      {
       "value": "1",
       "rotulo": "Logístico"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "População prevista",
      "value": 332.4278617431193,
      "unit": ""
     },
     {
      "label": "Taxa instantânea",
      "value": 66.57587354400506,
      "unit": "indivíduos/un. de tempo"
     }
    ],
    "explanation": "O fator (1−N/K) reduz o crescimento quando N se aproxima de 1000."
   },
   "desafio": {
    "question": "No modelo logístico, com N=K, a taxa líquida prevista é…",
    "options": [
     "Zero.",
     "Máxima.",
     "Sempre igual a rK."
    ],
    "answer": 0,
    "explanation": "rN(1−N/K)=0 quando N=K."
   }
  },
  "teoria": {
   "abertura": "O tamanho de uma população muda por nascimentos, mortes, imigração e emigração.",
   "objetivos": [
    "Construir balanços de crescimento populacional",
    "Interpretar crescimento exponencial e logístico com suas hipóteses"
   ],
   "prerequisitos": [
    "t_281"
   ],
   "secoes": [
    {
     "titulo": "Populações variam por entradas e saídas",
     "resumo": "O tamanho de uma população muda por nascimentos, mortes, imigração e emigração. A densidade relaciona quantidade de indivíduos à área ou volume considerado. Uma taxa de crescimento precisa especificar intervalo e base de comparação; aumento absoluto e aumento proporcional não são a mesma medida. Distribuição por idade, razão sexual e condições de reprodução podem modificar o crescimento futuro, mesmo quando duas pop…"
    },
    {
     "titulo": "Modelos exponencial e logístico têm hipóteses distintas",
     "resumo": "No crescimento exponencial contínuo, a taxa por indivíduo é constante e o aumento total acompanha o tamanho da população. O modelo logístico acrescenta uma limitação associada à densidade e a uma capacidade de suporte K. Quando a população se aproxima desse valor, o crescimento líquido diminui na equação idealizada. K não é uma propriedade fixa e eterna da espécie: depende dos recursos, do ambiente e das interações.…"
    },
    {
     "titulo": "Curvas simples não descrevem toda população real",
     "resumo": "Atrasos reprodutivos, flutuações ambientais, estrutura etária e relações com outras espécies podem produzir oscilações ou trajetórias diferentes das curvas básicas. Uma população acima de K no modelo logístico apresenta taxa negativa, mas isso não determina como cada indivíduo será afetado. Estimar parâmetros exige dados e escolha do modelo. Ao comparar previsões, declare se o tempo é contínuo ou discreto, se a popu…"
    }
   ],
   "relacoes": [
    "dN/dt = rN(1 − N/K)"
   ],
   "erroComum": "Uma taxa per capita constante pode produzir aumentos absolutos cada vez maiores quando há mais indivíduos. Antes de comparar crescimento, confira se a grandeza é por indivíduo ou para toda a população."
  }
 }
]
```
