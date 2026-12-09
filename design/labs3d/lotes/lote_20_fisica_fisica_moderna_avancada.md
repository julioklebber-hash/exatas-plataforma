# Lote 20 de 43: Física, Física moderna avançada

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (4):
- `t_203`: Relatividade: dilatação do tempo, contração e energia relativística
- `t_204`: Átomo de Bohr e quantização (já tem cena 3D: refaça mais densa)
- `t_205`: Física quântica: de Broglie e incerteza
- `t_206`: Radioatividade: lei do decaimento e energia de ligação

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_20_fisica_fisica_moderna_avancada.js` (as cenas 3D);
2. ```json com o arquivo `lote_20_fisica_fisica_moderna_avancada.json` (o conteúdo de apoio).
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
  "id": "t_203",
  "materia": "Física",
  "modulo": "Física moderna avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 82,
  "titulo": "Relatividade: dilatação do tempo, contração e energia relativística",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare tempo próprio, comprimento próprio e energia relativística.",
   "ideia": "Fator de Lorentz relaciona medidas em referenciais inerciais. A contração afeta o comprimento paralelo ao movimento; a energia total inclui energia de repouso.",
   "formula": "γ=1/√(1−β²); Δt=γΔτ; L=L₀/γ; K=(γ−1)mc²",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "beta",
     "rotulo": "Velocidade / c",
     "min": 0,
     "max": 0.99,
     "passo": 0.01,
     "padrao": 0.8,
     "unidade": ""
    },
    {
     "key": "proper",
     "rotulo": "Tempo próprio",
     "min": 1,
     "max": 10,
     "passo": 1,
     "padrao": 3,
     "unidade": "s"
    },
    {
     "key": "length",
     "rotulo": "Comprimento próprio paralelo",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 10,
     "unidade": "m"
    },
    {
     "key": "mass",
     "rotulo": "Massa de repouso",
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
      "label": "Fator de Lorentz",
      "value": 1.666666666666667,
      "unit": ""
     },
     {
      "label": "Intervalo no referencial em movimento relativo",
      "value": 5.000000000000001,
      "unit": "s"
     },
     {
      "label": "Comprimento observado",
      "value": 5.999999999999999,
      "unit": "m"
     },
     {
      "label": "Energia cinética",
      "value": 59917011915787864,
      "unit": "J"
     }
    ],
    "explanation": "Tempo próprio é medido por relógio presente nos dois eventos; comprimento próprio, no repouso da régua. β<1 em todo o domínio."
   },
   "desafio": {
    "question": "O comprimento próprio de uma régua é medido:",
    "options": [
     "No referencial em que ela está em repouso",
     "Sempre no referencial mais veloz",
     "Sem exigência de simultaneidade ou referencial"
    ],
    "answer": 0,
    "explanation": "A contração compara o comprimento paralelo medido em movimento ao comprimento de repouso."
   }
  },
  "teoria": {
   "abertura": "A dilatação temporal compara o intervalo entre os mesmos eventos em referenciais diferentes, identificando qual relógio mede o tempo próprio.",
   "objetivos": [
    "Identificar tempo próprio",
    "Aplicar dilatação e contração"
   ],
   "prerequisitos": [
    "t_184"
   ],
   "secoes": [
    {
     "titulo": "Duração e comprimento precisam de procedimentos de medida",
     "resumo": "A dilatação temporal compara o intervalo entre os mesmos eventos em referenciais diferentes, identificando qual relógio mede o tempo próprio. A contração de comprimento compara o comprimento de repouso de um objeto com uma medida feita quando ele se move. Medir o comprimento em um referencial exige registrar simultaneamente as posições de suas extremidades nesse referencial. Como a simultaneidade também depende do o…"
    },
    {
     "titulo": "Energia relativística inclui energia de repouso",
     "resumo": "A energia total de uma partícula massiva envolve sua massa de repouso e o fator de Lorentz. A energia cinética é a diferença entre energia total e energia de repouso. Em baixas velocidades, essa expressão se aproxima da fórmula clássica de energia cinética. Usar massa de repouso constante evita interpretar todas as mudanças como um aumento da massa do objeto. O momento relativístico também difere de mv e participa d…"
    },
    {
     "titulo": "Os limites revelam a diferença em relação à Física clássica",
     "resumo": "À medida que a velocidade de uma partícula massiva se aproxima de c, o fator de Lorentz cresce sem limite. A energia necessária para atingir exatamente c diverge no modelo, de modo que não se acelera um corpo de massa de repouso positiva até essa velocidade com energia finita. Comprimentos perpendiculares ao movimento não recebem a mesma contração longitudinal. Comparações de relógios em trajetórias com reencontro p…"
    }
   ],
   "relacoes": [
    "Δt = γΔτ; L = L₀/γ; E = γmc²; K = (γ−1)mc²; E² = p²c² + m²c⁴"
   ],
   "erroComum": "Para identificar o tempo próprio, verifique se um mesmo relógio está presente nos dois eventos. Distâncias e simultaneidade também dependem do referencial; os nomes próprio e observado devem ser vinculados a uma descrição concreta da medida."
  }
 },
 {
  "id": "t_204",
  "materia": "Física",
  "modulo": "Física moderna avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 83,
  "titulo": "Átomo de Bohr e quantização",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Escolha níveis do hidrogênio e veja energias e comprimentos de onda.",
   "ideia": "O modelo de Bohr permite apenas certos valores de energia e raio. A emissão acontece em transições para níveis mais baixos; absorção, para níveis mais altos.",
   "formula": "E_n=−13,6/n² eV; r_n=0,0529n² nm; λ=hc/|ΔE|",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "n1",
     "rotulo": "Nível inicial",
     "min": 1,
     "max": 8,
     "passo": 1,
     "padrao": 3,
     "unidade": ""
    },
    {
     "key": "n2",
     "rotulo": "Nível final",
     "min": 1,
     "max": 8,
     "passo": 1,
     "padrao": 2,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Energia do fóton",
      "value": 1.8888888888888888,
      "unit": "eV"
     },
     {
      "label": "Comprimento de onda",
      "value": 656.3869328816485,
      "unit": "nm"
     },
     {
      "label": "Raio inicial de Bohr",
      "value": 0.4761,
      "unit": "nm"
     },
     {
      "label": "Processo",
      "value": "Emissão",
      "unit": ""
     }
    ],
    "explanation": "Hidrogênio isolado, aproximação de Bohr; órbitas não são a descrição completa da mecânica quântica moderna."
   },
   "desafio": {
    "question": "Na transição n=3 para n=2 do hidrogênio, o átomo:",
    "options": [
     "Absorve energia",
     "Emite um fóton",
     "Não troca energia"
    ],
    "answer": 1,
    "explanation": "O nível n=2 tem menor energia; a diferença é emitida."
   }
  },
  "teoria": {
   "abertura": "O modelo de Bohr descreve um elétron ligado a um núcleo mediante órbitas estacionárias permitidas.",
   "objetivos": [
    "Relacionar nível e raio de Bohr",
    "Calcular energia de ionização"
   ],
   "prerequisitos": [
    "t_183",
    "t_189"
   ],
   "secoes": [
    {
     "titulo": "Bohr combina hipóteses clássicas e quantização",
     "resumo": "O modelo de Bohr descreve um elétron ligado a um núcleo mediante órbitas estacionárias permitidas. Ele conserva partes da mecânica clássica, mas impõe uma condição de quantização do momento angular e regras especiais para emissão de radiação. Isso impede a perda contínua de energia que uma descrição clássica simples de carga acelerada sugeriria. É um modelo histórico útil para o hidrogênio e íons com um elétron, não…"
    },
    {
     "titulo": "Níveis discretos determinam fótons",
     "resumo": "Cada estado permitido possui uma energia associada a um número quântico inteiro positivo. No modelo hidrogenoide, níveis de número maior são menos ligados e se aproximam do limite de ionização. Uma transição para um nível de menor energia emite um fóton com energia igual à diferença entre os níveis. Absorver um fóton apropriado pode promover o elétron a um nível superior. O comprimento de onda é calculado pela energ…"
    },
    {
     "titulo": "Ionização e limites do retrato orbital",
     "resumo": "A energia zero costuma corresponder ao elétron separado do núcleo, em repouso relativo no infinito. Por isso, estados ligados possuem energia negativa e ionizar exige fornecer energia positiva. A dependência com o quadrado da carga nuclear aplica-se a sistemas de um elétron na aproximação adotada. Átomos com muitos elétrons apresentam interações e blindagem que exigem outras descrições. A mecânica quântica substitui…"
    }
   ],
   "relacoes": [
    "E_n ≈ −13,6Z²/n² eV; |ΔE| = hc/λ"
   ],
   "erroComum": "Um fóton de transição carrega a diferença entre dois níveis. O módulo de E_n corresponde à energia mínima de ionização a partir desse nível, quando o estado final é o limite zero, e não a qualquer passagem entre níveis finitos."
  }
 },
 {
  "id": "t_205",
  "materia": "Física",
  "modulo": "Física moderna avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 84,
  "titulo": "Física quântica: de Broglie e incerteza",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Relacione momento, comprimento de de Broglie e limite de incerteza.",
   "ideia": "A associação de onda à matéria usa λ=h/p. A relação de incerteza limita os produtos de dispersões estatísticas de posição e momento; não descreve apenas erro de instrumento.",
   "formula": "λ=h/p; Δx·Δp≥ħ/2",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "momentum",
     "rotulo": "Momento do elétron",
     "min": 1,
     "max": 100,
     "passo": 1,
     "padrao": 10,
     "unidade": "10⁻²⁴ kg·m/s"
    },
    {
     "key": "width",
     "rotulo": "Dispersão de posição",
     "min": 0.1,
     "max": 10,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "nm"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Comprimento de de Broglie",
      "value": 0.0662607015,
      "unit": "nm"
     },
     {
      "label": "Limite inferior de Δp",
      "value": 5.272859088230782e-26,
      "unit": "kg·m/s"
     },
     {
      "label": "Δp mínimo / momento médio",
      "value": 0.0052728590882307825,
      "unit": ""
     }
    ],
    "explanation": "Δp é desvio padrão, não alteração determinística do momento. O limite pode ser saturado por estados gaussianos mínimos. λ=h/p usa o momento real, inclusive em regimes relativísticos."
   },
   "desafio": {
    "question": "Diminuir Δx, mantendo um estado físico possível, impõe ao limite mínimo de Δp:",
    "options": [
     "Diminuição proporcional",
     "Nenhuma condição",
     "Aumento"
    ],
    "answer": 2,
    "explanation": "Δp≥ħ/(2Δx)."
   }
  },
  "teoria": {
   "abertura": "A relação de de Broglie associa um comprimento de onda ao momento de uma partícula.",
   "objetivos": [
    "Interpretar incerteza quântica",
    "Calcular comprimento de de Broglie"
   ],
   "prerequisitos": [
    "t_144",
    "t_163",
    "t_182"
   ],
   "secoes": [
    {
     "titulo": "Matéria também apresenta comportamento ondulatório",
     "resumo": "A relação de de Broglie associa um comprimento de onda ao momento de uma partícula. Experimentos de difração de elétrons mostram que a descrição de objetos materiais como pequenas bolas seguindo trajetórias clássicas não explica todos os fenômenos. Quanto maior o momento, menor o comprimento de onda associado. Para corpos macroscópicos em situações comuns, esse comprimento é extremamente pequeno, tornando os efeitos…"
    },
    {
     "titulo": "Localização e momento possuem dispersões relacionadas",
     "resumo": "Na mecânica quântica, um estado pode apresentar uma distribuição de resultados possíveis para posição e para momento. O princípio da incerteza estabelece um limite para o produto das dispersões de uma posição e da componente correspondente do momento. Não se trata apenas de um instrumento imperfeito que poderia ser corrigido sem limite. Um estado muito localizado requer uma combinação mais ampla de componentes de mo…"
    },
    {
     "titulo": "Usar as relações sem interpretações excessivas",
     "resumo": "O comprimento de onda de de Broglie deve usar o momento apropriado: mv é uma aproximação não relativística, enquanto velocidades elevadas exigem momento relativístico. As incertezas são medidas estatísticas de dispersão, não erros arbitrários somados a uma trajetória perfeitamente conhecida. O princípio não autoriza dizer que qualquer resultado é possível com a mesma probabilidade. Estados e regras de evolução impõe…"
    }
   ],
   "relacoes": [
    "λ = h/p; Δx·Δpₓ ≥ ħ/2; ħ = h/(2π)"
   ],
   "erroComum": "O momento usado para calcular λ e a dispersão Δp descrevem informações diferentes. Uma distribuição pode ter um valor médio definido e grande largura; a desigualdade fornece um limite para a largura, não uma correção determinística ao momento."
  }
 },
 {
  "id": "t_206",
  "materia": "Física",
  "modulo": "Física moderna avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 85,
  "titulo": "Radioatividade: lei do decaimento e energia de ligação",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Acompanhe decaimento esperado e converta defeito de massa em energia de ligação.",
   "ideia": "O decaimento exponencial descreve a esperança do número de núcleos ainda não decaídos, não o instante de decaimento de cada núcleo. A energia de ligação mede a diferença de massa do núcleo e seus constituintes separados.",
   "formula": "N=N₀2⁻ᵗ/ᵀ½; A=λN; λ=ln2/T½; E_lig=Δmc²",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "N0",
     "rotulo": "População inicial",
     "min": 1000,
     "max": 100000,
     "passo": 1000,
     "padrao": 10000,
     "unidade": "núcleos"
    },
    {
     "key": "half",
     "rotulo": "Meia-vida",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "s"
    },
    {
     "key": "t",
     "rotulo": "Tempo",
     "min": 0,
     "max": 60,
     "passo": 1,
     "padrao": 10,
     "unidade": "s"
    },
    {
     "key": "defect",
     "rotulo": "Defeito de massa de um núcleo",
     "min": 0.001,
     "max": 0.1,
     "passo": 0.001,
     "padrao": 0.01,
     "unidade": "u"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Núcleos remanescentes esperados",
      "value": 2500,
      "unit": ""
     },
     {
      "label": "Atividade esperada",
      "value": 346.5735902799726,
      "unit": "Bq"
     },
     {
      "label": "Energia de ligação do núcleo",
      "value": 9.3149410242,
      "unit": "MeV"
     }
    ],
    "explanation": "Os dois painéis conceituais são independentes: o defeito de massa não determina a meia-vida neste modelo. 1 u·c²≈931,494 MeV."
   },
   "desafio": {
    "question": "Depois de três meias-vidas, a fração remanescente esperada é:",
    "options": [
     "1/8",
     "1/3",
     "3/4"
    ],
    "answer": 0,
    "explanation": "Cada meia-vida reduz pela metade: (1/2)³=1/8."
   }
  },
  "teoria": {
   "abertura": "No modelo de decaimento radioativo simples, cada núcleo possui a mesma probabilidade de decair por unidade de tempo, independentemente de há quanto tempo existe.",
   "objetivos": [
    "Interpretar caráter probabilístico",
    "Calcular atividade radioativa"
   ],
   "prerequisitos": [
    "t_185",
    "t_203"
   ],
   "secoes": [
    {
     "titulo": "Uma taxa probabilística produz a lei exponencial",
     "resumo": "No modelo de decaimento radioativo simples, cada núcleo possui a mesma probabilidade de decair por unidade de tempo, independentemente de há quanto tempo existe. A quantidade média de núcleos que se transforma em um pequeno intervalo é proporcional à população ainda presente. Essa propriedade conduz a uma diminuição exponencial. A previsão descreve médias de conjuntos e probabilidades de sobrevivência; não fornece u…"
    },
    {
     "titulo": "Meia-vida, população e atividade",
     "resumo": "A meia-vida é o intervalo em que a população esperada de núcleos originais cai à metade. Após duas meias-vidas, resta um quarto, e não zero. A atividade é a taxa esperada de decaimentos e acompanha a população por meio da constante de decaimento. Uma amostra pode ter grande população e baixa atividade se sua constante for pequena. Cadeias de decaimento com produtos também radioativos exigem contabilizar diferentes p…"
    },
    {
     "titulo": "Defeito de massa e energia de ligação",
     "resumo": "A massa de um núcleo ligado é menor que a soma das massas de seus núcleons separados. A diferença corresponde à energia de ligação dividida pelo quadrado da velocidade da luz. Essa energia indica quanto seria necessário para separar completamente o núcleo nas condições definidas. Em reações nucleares, diferenças de massa entre estados inicial e final determinam energia liberada ou absorvida. Energia de ligação e mei…"
    }
   ],
   "relacoes": [
    "N(t)=N₀e^(−λt); T½=ln(2)/λ; A(t)=λN(t); E_lig=Δmc²"
   ],
   "erroComum": "Após uma meia-vida, espera-se metade de uma população grande ainda não decaída; não há obrigação de cada núcleo viver exatamente esse tempo. A atividade é uma taxa esperada, e flutuações são naturais em contagens finitas."
  }
 }
]
```
