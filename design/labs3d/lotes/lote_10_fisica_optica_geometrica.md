# Lote 10 de 43: Física, Óptica geométrica

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_157`: Princípios da óptica e sombra/penumbra
- `t_158`: Reflexão e espelhos planos
- `t_159`: Espelhos esféricos
- `t_160`: Refração e lei de Snell; reflexão total
- `t_161`: Lentes esféricas
- `t_162`: Instrumentos ópticos e olho humano

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_10_fisica_optica_geometrica.js` (as cenas 3D);
2. ```json com o arquivo `lote_10_fisica_optica_geometrica.json` (o conteúdo de apoio).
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
  "id": "t_157",
  "materia": "Física",
  "modulo": "Óptica geométrica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 36,
  "titulo": "Princípios da óptica e sombra/penumbra",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Projete a sombra de um obstáculo e explore o efeito do tamanho da fonte.",
   "ideia": "A propagação retilínea em meio homogêneo explica sombras. Uma fonte extensa cria penumbra; uma fonte pontual dá contornos ideais nítidos.",
   "formula": "R_sombra=R_obj(1+L/d) ± R_fonte·L/d",
   "hipoteses": "Modelo paraxial de fonte e obstáculo circulares coaxiais; raios projetados em plano; geometria fora de escala no esquema.",
   "controles": [
    {
     "key": "obj",
     "rotulo": "Raio do obstáculo",
     "min": 1,
     "max": 10,
     "passo": 0.5,
     "padrao": 3,
     "unidade": "cm"
    },
    {
     "key": "src",
     "rotulo": "Raio da fonte",
     "min": 0,
     "max": 5,
     "passo": 0.5,
     "padrao": 1,
     "unidade": "cm"
    },
    {
     "key": "d",
     "rotulo": "Distância fonte-obstáculo",
     "min": 20,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "cm"
    },
    {
     "key": "L",
     "rotulo": "Distância obstáculo-tela",
     "min": 10,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "cm"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Raio de sombra completa",
      "value": 5,
      "unit": "cm"
     },
     {
      "label": "Raio externo de sombra + penumbra",
      "value": 7,
      "unit": "cm"
     },
     {
      "label": "Penumbra radial",
      "value": 2,
      "unit": "cm"
     }
    ],
    "explanation": "Uma região central não recebe luz de nenhuma parte da fonte."
   },
   "desafio": {
    "question": "Ao aumentar o tamanho da fonte mantendo a geometria, a penumbra tende a:",
    "options": [
     "Desaparecer sempre",
     "Permanecer idêntica",
     "Aumentar"
    ],
    "answer": 2,
    "explanation": "Diferentes pontos da fonte produzem sombras ligeiramente deslocadas."
   }
  },
  "teoria": {
   "abertura": "A óptica geométrica usa raios para representar direções de propagação da energia luminosa.",
   "objetivos": [
    "Distinguir iluminação parcial",
    "Aplicar semelhança na sombra"
   ],
   "prerequisitos": [
    "t_124"
   ],
   "secoes": [
    {
     "titulo": "Raios representam a propagação da luz",
     "resumo": "A óptica geométrica usa raios para representar direções de propagação da energia luminosa. Em um meio homogêneo e isotrópico, esses raios são representados por linhas retas. O modelo é especialmente útil quando objetos e aberturas são grandes em comparação ao comprimento de onda. Ele não descreve adequadamente todos os efeitos de interferência e difração. Uma fonte luminosa emite luz; um objeto iluminado pode ser vi…"
    },
    {
     "titulo": "Sombra e penumbra dependem da extensão da fonte",
     "resumo": "Uma fonte aproximadamente pontual pode produzir uma região de sombra bem delimitada atrás de um obstáculo opaco. Uma fonte extensa reúne contribuições de diferentes pontos e pode formar penumbra, onde apenas parte da fonte é visível. Traçar os raios extremos permite localizar os limites das regiões iluminadas. A semelhança de triângulos relaciona tamanhos e distâncias, desde que os raios sejam tratados como retilíne…"
    },
    {
     "titulo": "Câmara escura e limites do desenho",
     "resumo": "Na câmara escura ideal, raios provenientes do alto e da parte inferior do objeto cruzam uma pequena abertura e atingem posições invertidas na tela. A relação entre tamanho da imagem e tamanho do objeto depende das distâncias à abertura. Diminuir o orifício melhora a definição geométrica até que a difração se torne relevante e a luminosidade fique muito reduzida. Desenhos de raios são construções de um modelo, não tr…"
    }
   ],
   "relacoes": [
    "h_i/h_o = d_i/d_o, em módulo"
   ],
   "erroComum": "Na penumbra, parte da fonte ainda pode ser vista a partir do ponto da tela. A sombra total corresponde a nenhuma parcela da fonte visível; trace raios das bordas para distinguir as regiões."
  }
 },
 {
  "id": "t_158",
  "materia": "Física",
  "modulo": "Óptica geométrica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 37,
  "titulo": "Reflexão e espelhos planos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Mova um objeto diante de um espelho plano e varie a incidência.",
   "ideia": "O raio reflete com mesmo ângulo em relação à normal. A imagem do espelho plano é virtual, direita e simétrica em relação ao plano do espelho.",
   "formula": "θ_r=θ_i; p′=−p; ampliação=1",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "distance",
     "rotulo": "Distância do objeto",
     "min": 1,
     "max": 10,
     "passo": 0.5,
     "padrao": 3,
     "unidade": "m"
    },
    {
     "key": "theta",
     "rotulo": "Ângulo de incidência",
     "min": 0,
     "max": 80,
     "passo": 5,
     "padrao": 35,
     "unidade": "°"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Ângulo refletido",
      "value": 35,
      "unit": "°"
     },
     {
      "label": "Distância imagem-espelho",
      "value": -3,
      "unit": "m"
     },
     {
      "label": "Separação objeto-imagem",
      "value": 6,
      "unit": "m"
     }
    ],
    "explanation": "O sinal negativo de p′ indica imagem virtual no lado atrás do espelho; ela não pode ser projetada diretamente em uma tela."
   },
   "desafio": {
    "question": "A imagem de um objeto real em espelho plano é:",
    "options": [
     "Virtual, direita e de mesmo tamanho",
     "Real e invertida",
     "Sempre menor"
    ],
    "answer": 0,
    "explanation": "Simetria especular preserva o tamanho e coloca a imagem atrás do espelho."
   }
  },
  "teoria": {
   "abertura": "Na reflexão especular, o raio incidente e o refletido pertencem ao mesmo plano da normal à superfície no ponto de incidência.",
   "objetivos": [
    "Usar referência angular correta",
    "Calcular separação objeto-imagem"
   ],
   "prerequisitos": [
    "t_157"
   ],
   "secoes": [
    {
     "titulo": "A reflexão usa a normal como referência",
     "resumo": "Na reflexão especular, o raio incidente e o refletido pertencem ao mesmo plano da normal à superfície no ponto de incidência. O ângulo de incidência é igual ao de reflexão quando ambos são medidos em relação à normal. Medir um deles em relação à superfície introduz um ângulo complementar e pode provocar erros. Superfícies rugosas também obedecem localmente à lei, mas suas normais variam de ponto a ponto, espalhando …"
    },
    {
     "titulo": "A imagem no espelho plano é simétrica",
     "resumo": "Os prolongamentos dos raios refletidos por um espelho plano parecem partir de um ponto atrás do espelho. Esse ponto é a imagem virtual do objeto. Sua distância ao espelho é igual à distância do objeto, medida perpendicularmente ao plano. O tamanho linear se conserva e a imagem é direita. A inversão associada ao espelho deve ser entendida em relação ao eixo perpendicular ao plano, evitando atribuir automaticamente um…"
    },
    {
     "titulo": "Campo visual e movimento relativo",
     "resumo": "Ver uma imagem exige que raios refletidos atinjam o observador. O tamanho do espelho e a posição dos olhos limitam o campo visual, mesmo quando a imagem geométrica existe. Se um espelho plano se desloca perpendicularmente ao seu plano, a posição da imagem muda segundo a simetria em cada instante. As velocidades resultantes precisam indicar o referencial utilizado. Associações de espelhos podem produzir várias imagen…"
    }
   ],
   "relacoes": [
    "θ_i = θ_r; |d_imagem| = |d_objeto|"
   ],
   "erroComum": "O ângulo de incidência é medido com a normal, perpendicular ao espelho. Um raio que faz 20° com a superfície faz 70° com a normal; usar 20° muda toda a construção."
  }
 },
 {
  "id": "t_159",
  "materia": "Física",
  "modulo": "Óptica geométrica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 38,
  "titulo": "Espelhos esféricos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Forme imagens em espelhos côncavos e convexos.",
   "ideia": "Espelhos esféricos no regime paraxial obedecem à equação gaussiana. A posição do objeto em relação ao foco determina natureza e ampliação da imagem.",
   "formula": "1/f=1/p+1/p′; A=−p′/p",
   "hipoteses": "Espelhos esféricos de pequena abertura e raios paraxiais; figura mostra posições, não uma construção completa de raios.",
   "controles": [
    {
     "key": "type",
     "rotulo": "Espelho",
     "tipo": "select",
     "opcoes": [
      {
       "value": "conv",
       "rotulo": "Côncavo (f positivo)"
      },
      {
       "value": "div",
       "rotulo": "Convexo (f negativo)"
      }
     ],
     "padrao": "conv"
    },
    {
     "key": "f",
     "rotulo": "Módulo da distância focal",
     "min": 5,
     "max": 30,
     "passo": 1,
     "padrao": 10,
     "unidade": "cm"
    },
    {
     "key": "p",
     "rotulo": "Distância do objeto",
     "min": 5,
     "max": 80,
     "passo": 1,
     "padrao": 30,
     "unidade": "cm"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Distância da imagem",
      "value": 14.999999999999996,
      "unit": "cm"
     },
     {
      "label": "Ampliação linear",
      "value": -0.4999999999999999,
      "unit": ""
     },
     {
      "label": "Natureza",
      "value": "Real e invertida",
      "unit": ""
     }
    ],
    "explanation": "Espelho esférico: convenção gaussiana, objeto real. A imagem real pode ser interceptada por uma tela."
   },
   "desafio": {
    "question": "Um espelho convexo com objeto real produz imagem:",
    "options": [
     "Real e invertida",
     "Virtual, direita e menor",
     "Virtual e sempre maior"
    ],
    "answer": 1,
    "explanation": "f<0 e p>0 implicam p′<0 e ampliação entre 0 e 1."
   }
  },
  "teoria": {
   "abertura": "Espelhos esféricos são superfícies refletoras associadas a uma esfera.",
   "objetivos": [
    "Classificar imagem côncava",
    "Aplicar equação dos espelhos"
   ],
   "prerequisitos": [
    "t_158"
   ],
   "secoes": [
    {
     "titulo": "Curvatura modifica a formação das imagens",
     "resumo": "Espelhos esféricos são superfícies refletoras associadas a uma esfera. No côncavo, a superfície refletora volta-se para a região interna da esfera; no convexo, para a externa. Raios próximos ao eixo e pouco inclinados permitem a aproximação paraxial. Nesse regime, raios paralelos ao eixo convergem para um foco real no espelho côncavo, enquanto seus prolongamentos definem um foco virtual no convexo. O foco não é um p…"
    },
    {
     "titulo": "Construir antes de calcular",
     "resumo": "Dois raios notáveis provenientes de um mesmo ponto do objeto permitem localizar a imagem ou seus prolongamentos. A construção ajuda a identificar se ela é real ou virtual, direita ou invertida, ampliada ou reduzida. A equação dos pontos conjugados relaciona distância focal e posições de objeto e imagem. A ampliação linear fornece a razão entre seus tamanhos com sinal. As convenções de sinais precisam ser declaradas …"
    },
    {
     "titulo": "Foco e validade da aproximação",
     "resumo": "Um objeto real colocado no foco de um espelho côncavo produz raios refletidos paralelos no modelo ideal, sem imagem a distância finita. Esse caso não deve ser calculado dividindo por zero. Espelhos reais com grande abertura apresentam aberração esférica: raios afastados do eixo não convergem todos para o mesmo ponto. A relação entre raio de curvatura e distância focal é aproximada nesse contexto. A existência de uma…"
    }
   ],
   "relacoes": [
    "1/f = 1/p + 1/p′; A = −p′/p; f ≈ R/2"
   ],
   "erroComum": "Quando um objeto está no foco de um espelho côncavo ideal, os raios refletidos ficam paralelos. A distância de imagem não é finita; não substitua esse caso por um número enorme sem explicar seu significado."
  }
 },
 {
  "id": "t_160",
  "materia": "Física",
  "modulo": "Óptica geométrica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 39,
  "titulo": "Refração e lei de Snell; reflexão total",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Observe a refração e encontre a reflexão total interna.",
   "ideia": "A frequência da luz permanece ao cruzar uma interface estacionária; velocidade e comprimento de onda mudam. Reflexão total exige saída de meio mais refringente e ângulo acima do crítico.",
   "formula": "n₁ sen θ₁=n₂ sen θ₂; θ_c=arcsen(n₂/n₁), se n₁>n₂",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "n1",
     "rotulo": "Índice do meio incidente",
     "min": 1,
     "max": 2.5,
     "passo": 0.1,
     "padrao": 1.5,
     "unidade": ""
    },
    {
     "key": "n2",
     "rotulo": "Índice do meio transmitido",
     "min": 1,
     "max": 2.5,
     "passo": 0.1,
     "padrao": 1,
     "unidade": ""
    },
    {
     "key": "theta",
     "rotulo": "Ângulo incidente",
     "min": 0,
     "max": 85,
     "passo": 1,
     "padrao": 45,
     "unidade": "°"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Ângulo refratado",
      "value": "Reflexão total",
      "unit": ""
     },
     {
      "label": "Ângulo crítico",
      "value": 41.810314895778596,
      "unit": "°"
     },
     {
      "label": "Velocidade no segundo meio",
      "value": 299792458,
      "unit": "m/s"
     }
    ],
    "explanation": "Não há raio refratado propagante no segundo meio no modelo ideal."
   },
   "desafio": {
    "question": "A reflexão total interna pode ocorrer ao passar:",
    "options": [
     "Do ar para vidro em qualquer ângulo",
     "Entre quaisquer meios em incidência normal",
     "Do maior índice para o menor, acima do ângulo crítico"
    ],
    "answer": 2,
    "explanation": "É necessário n₁>n₂ e θ₁>θ_c."
   }
  },
  "teoria": {
   "abertura": "Refração é a passagem de luz entre meios nos quais ela se propaga com velocidades diferentes.",
   "objetivos": [
    "Distinguir grandezas na refração",
    "Calcular ângulo crítico"
   ],
   "prerequisitos": [
    "t_157"
   ],
   "secoes": [
    {
     "titulo": "Mudar de meio altera a propagação",
     "resumo": "Refração é a passagem de luz entre meios nos quais ela se propaga com velocidades diferentes. O índice de refração compara a velocidade da luz no vácuo à velocidade de fase no meio. A frequência é determinada pela fonte e permanece a mesma na passagem por uma interface estacionária, enquanto o comprimento de onda muda. A direção geralmente muda, mas pode permanecer igual na incidência normal; portanto, refração não …"
    },
    {
     "titulo": "A lei de Snell usa ângulos com a normal",
     "resumo": "Os ângulos de incidência e refração são medidos a partir da normal à interface. Ao passar para um meio de maior índice, o raio refratado aproxima-se da normal, na geometria comum de meios transparentes isotrópicos. Para um meio de menor índice, afasta-se. A equação de Snell permite calcular o ângulo de saída, mas o resultado precisa corresponder a um seno fisicamente possível. Uma incidência oblíqua pode produzir si…"
    },
    {
     "titulo": "Reflexão total possui duas condições",
     "resumo": "A reflexão total interna só ocorre quando a luz tenta passar de um meio de maior índice para outro de menor índice e o ângulo de incidência supera o ângulo crítico. No limite crítico, o raio refratado é rasante à interface. Abaixo desse limite, parte da energia pode atravessá-la. O princípio é importante em fibras ópticas e prismas. Como o índice pode depender da frequência, diferentes cores podem sofrer desvios dif…"
    }
   ],
   "relacoes": [
    "n₁ sen θ₁ = n₂ sen θ₂; sen θ_c = n₂/n₁"
   ],
   "erroComum": "Um raio perpendicular à interface pode mudar de velocidade sem mudar de direção. Examine os índices dos meios e a frequência, além do desenho do raio, para descrever corretamente a passagem."
  }
 },
 {
  "id": "t_161",
  "materia": "Física",
  "modulo": "Óptica geométrica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 40,
  "titulo": "Lentes esféricas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Forme imagens com lentes convergentes e divergentes.",
   "ideia": "Uma lente delgada pode produzir imagens reais ou virtuais. A potência óptica em dioptrias é o inverso da distância focal em metros.",
   "formula": "1/f=1/p+1/p′; A=−p′/p; D=1/f",
   "hipoteses": "Lente delgada, raios paraxiais, mesmo meio em ambos os lados; desenho de posições esquemático.",
   "controles": [
    {
     "key": "type",
     "rotulo": "Lente",
     "tipo": "select",
     "opcoes": [
      {
       "value": "conv",
       "rotulo": "Convergente"
      },
      {
       "value": "div",
       "rotulo": "Divergente"
      }
     ],
     "padrao": "conv"
    },
    {
     "key": "f",
     "rotulo": "Módulo da distância focal",
     "min": 5,
     "max": 30,
     "passo": 1,
     "padrao": 10,
     "unidade": "cm"
    },
    {
     "key": "p",
     "rotulo": "Distância do objeto",
     "min": 5,
     "max": 80,
     "passo": 1,
     "padrao": 30,
     "unidade": "cm"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Distância da imagem",
      "value": 14.999999999999996,
      "unit": "cm"
     },
     {
      "label": "Ampliação linear",
      "value": -0.4999999999999999,
      "unit": ""
     },
     {
      "label": "Natureza",
      "value": "Real e invertida",
      "unit": ""
     },
     {
      "label": "Vergência",
      "value": 10,
      "unit": "dioptrias"
     }
    ],
    "explanation": "Lente delgada: convenção gaussiana, objeto real. A imagem real pode ser interceptada por uma tela."
   },
   "desafio": {
    "question": "Para projetar numa tela a imagem de um objeto real, uma lente isolada deve produzir imagem:",
    "options": [
     "Real",
     "Virtual",
     "No infinito obrigatoriamente"
    ],
    "answer": 0,
    "explanation": "Raios reais se encontram na imagem real e podem iluminar uma tela."
   }
  },
  "teoria": {
   "abertura": "Uma lente altera a direção dos raios por refração em suas superfícies.",
   "objetivos": [
    "Relacionar forma e meio óptico",
    "Calcular imagem divergente"
   ],
   "prerequisitos": [
    "t_160"
   ],
   "secoes": [
    {
     "titulo": "Lentes combinam refrações em duas superfícies",
     "resumo": "Uma lente altera a direção dos raios por refração em suas superfícies. Seu comportamento convergente ou divergente depende tanto da geometria quanto dos índices da lente e do meio externo. Uma lente biconvexa costuma ser convergente no ar quando seu índice é maior, mas essa classificação não pode ser atribuída apenas ao formato em qualquer meio. A aproximação de lente delgada reúne as refrações em uma região de espe…"
    },
    {
     "titulo": "Raios notáveis e equação da lente",
     "resumo": "Raios paralelos ao eixo, dirigidos ao foco e passando pelo centro óptico oferecem uma construção paraxial da imagem. O encontro efetivo dos raios forma imagem real; o encontro de prolongamentos forma imagem virtual. A equação dos pontos conjugados relaciona distâncias de objeto, imagem e foco, enquanto a ampliação informa tamanho e orientação. É essencial adotar uma convenção de sinais antes de substituir números. U…"
    },
    {
     "titulo": "Vergência e casos singulares",
     "resumo": "A vergência é o inverso da distância focal em metros e é expressa em dioptrias. Uma lente convergente possui vergência positiva na convenção usual; uma divergente, negativa. Quando um objeto está no foco de uma lente convergente, os raios emergem paralelos e não formam imagem a distância finita. A aproximação perde precisão para raios muito inclinados, lentes espessas ou grandes aberturas. Aberrações geométricas e c…"
    }
   ],
   "relacoes": [
    "1/f = 1/p + 1/p′; A = −p′/p; V = 1/f"
   ],
   "erroComum": "O controle fornece o módulo da distância focal, mas o tipo define seu sinal. Na convenção de Gauss, a lente divergente tem f<0; omitir esse sinal muda posição, orientação e natureza da imagem."
  }
 },
 {
  "id": "t_162",
  "materia": "Física",
  "modulo": "Óptica geométrica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 41,
  "titulo": "Instrumentos ópticos e olho humano",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Explore a vergência de correção e a ampliação de uma lupa ideal.",
   "ideia": "Miopia pode exigir lente divergente para levar a imagem de um objeto distante ao ponto remoto. Uma lupa convergente permite observar um objeto próximo sob maior ângulo.",
   "formula": "Miopia: D=−1/R; lupa relaxada: M≈25 cm/f",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Instrumento",
     "tipo": "select",
     "opcoes": [
      {
       "value": "myopia",
       "rotulo": "Correção ideal de miopia"
      },
      {
       "value": "magnifier",
       "rotulo": "Lupa com imagem no infinito"
      }
     ],
     "padrao": "myopia"
    },
    {
     "key": "R",
     "rotulo": "Ponto remoto sem correção",
     "min": 25,
     "max": 500,
     "passo": 5,
     "padrao": 100,
     "unidade": "cm"
    },
    {
     "key": "f",
     "rotulo": "Distância focal da lupa",
     "min": 2,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "cm"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Vergência corretiva ideal",
      "value": -1,
      "unit": "dioptrias"
     },
     {
      "label": "Distância focal da correção",
      "value": -100,
      "unit": "cm"
     }
    ],
    "explanation": "Recorte didático com lente junto ao olho e objeto no infinito. Não é receita oftalmológica. O controle da lupa pertence ao outro modo."
   },
   "desafio": {
    "question": "Uma lente corretiva ideal para miopia costuma ser:",
    "options": [
     "Convergente",
     "Divergente",
     "Sempre um espelho"
    ],
    "answer": 1,
    "explanation": "A lente divergente forma uma imagem virtual de objetos distantes no ponto remoto do olho."
   }
  },
  "teoria": {
   "abertura": "Instrumentos ópticos combinam elementos para formar imagens com posição, tamanho e luminosidade úteis.",
   "objetivos": [
    "Interpretar lupa relaxada",
    "Calcular correção ideal de miopia"
   ],
   "prerequisitos": [
    "t_159",
    "t_161"
   ],
   "secoes": [
    {
     "titulo": "Instrumentos organizam imagens sucessivas",
     "resumo": "Instrumentos ópticos combinam elementos para formar imagens com posição, tamanho e luminosidade úteis. Uma câmera utiliza uma lente para produzir imagem real sobre um sensor. Uma lupa permite observar uma imagem virtual ampliada quando o objeto está dentro da distância focal. Microscópios e telescópios combinam objetiva e ocular: a imagem criada por um elemento se torna objeto para o seguinte. A análise começa ident…"
    },
    {
     "titulo": "O olho forma uma imagem sobre a retina",
     "resumo": "No modelo simplificado do olho, córnea e cristalino contribuem para a convergência dos raios. A retina ocupa a região onde a imagem real precisa se formar para uma visão nítida. A acomodação altera a curvatura do cristalino para ajustar a focalização a diferentes distâncias. A imagem óptica é invertida; a percepção visual envolve processamento neural. O modelo de lente única ajuda a entender foco e vergência, mas nã…"
    },
    {
     "titulo": "Correções e ampliações possuem condições",
     "resumo": "Na miopia idealizada, objetos distantes tenderiam a formar imagem antes da retina; uma lente divergente pode corrigir o caminho óptico. Na hipermetropia, a focalização pode ocorrer além da retina, exigindo convergência adicional. Isso é uma descrição didática, não uma prescrição individual. Ampliação angular e ampliação linear são grandezas diferentes: um instrumento pode aumentar o ângulo sob o qual o objeto é vist…"
    }
   ],
   "relacoes": [
    "V = 1/f; A_linear = −p′/p"
   ],
   "erroComum": "Uma lupa com imagem no infinito é descrita pelo aumento do ângulo visual, não por uma imagem de tamanho linear finito sobre uma tela. Identifique qual aumento o instrumento está calculando."
  }
 }
]
```
