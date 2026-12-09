# Lote 26 de 43: Química, Química orgânica

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_232`: Cadeias carbônicas e hidrocarbonetos (já tem cena 3D: refaça mais densa)
- `t_233`: Funções orgânicas oxigenadas
- `t_234`: Funções orgânicas nitrogenadas e halogenadas
- `t_235`: Nomenclatura IUPAC
- `t_236`: Isomeria plana
- `t_237`: Isomeria espacial (geométrica e óptica) (já tem cena 3D: refaça mais densa)

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_26_quimica_quimica_organica.js` (as cenas 3D);
2. ```json com o arquivo `lote_26_quimica_quimica_organica.json` (o conteúdo de apoio).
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
  "id": "t_232",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 26,
  "titulo": "Cadeias carbônicas e hidrocarbonetos",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Construa fórmulas de hidrocarbonetos de cadeias simples e compare insaturações.",
   "ideia": "Cadeias podem ser abertas ou fechadas, saturadas ou insaturadas. Uma dupla ou um anel reduz dois H em relação ao alcano acíclico; uma tripla reduz quatro.",
   "formula": "Alcano CₙH₂ₙ₊₂; monoalceno/cicloalcano CₙH₂ₙ; monoalcino CₙH₂ₙ₋₂",
   "hipoteses": "Cadeias com 3–10 carbonos; um único anel ou uma única ligação múltipla, sem ramificação explícita.",
   "controles": [
    {
     "key": "n",
     "rotulo": "Número de carbonos",
     "min": 3,
     "max": 10,
     "passo": 1,
     "padrao": 4,
     "unidade": ""
    },
    {
     "key": "kind",
     "rotulo": "Estrutura",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Alcano acíclico"
      },
      {
       "value": "1",
       "rotulo": "Alceno acíclico (uma dupla)"
      },
      {
       "value": "2",
       "rotulo": "Alcino acíclico (uma tripla)"
      },
      {
       "value": "3",
       "rotulo": "Cicloalcano (um anel)"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Fórmula molecular",
      "value": "C4H10",
      "unit": ""
     },
     {
      "label": "Índice de deficiência de H",
      "value": 0,
      "unit": ""
     },
     {
      "label": "Massa molar aproximada",
      "value": 58.123999999999995,
      "unit": "g/mol"
     }
    ],
    "explanation": "A multiplicidade da ligação altera a contagem de hidrogênios; fórmula molecular não identifica um único isômero.",
    "table": {
     "columns": [
      "Átomo",
      "Quantidade"
     ],
     "rows": [
      [
       "C",
       4
      ],
      [
       "H",
       10
      ]
     ]
    }
   },
   "desafio": {
    "question": "Um hidrocarboneto acíclico com uma dupla tem fórmula geral…",
    "options": [
     "CₙH₂ₙ₊₂",
     "CₙH₂ₙ",
     "CₙH₂ₙ₋₂"
    ],
    "answer": 1,
    "explanation": "Uma dupla reduz dois H em relação ao alcano de cadeia aberta."
   }
  },
  "teoria": {
   "abertura": "Hidrocarbonetos contêm somente carbono e hidrogênio, mas podem formar estruturas muito diferentes.",
   "objetivos": [
    "Ler fórmulas de linhas e completar valências",
    "Classificar cadeias e distinguir famílias de hidrocarbonetos"
   ],
   "prerequisitos": [
    "t_212"
   ],
   "secoes": [
    {
     "titulo": "O esqueleto de carbono organiza a estrutura",
     "resumo": "Hidrocarbonetos contêm somente carbono e hidrogênio, mas podem formar estruturas muito diferentes. Alcanos possuem apenas ligações simples entre carbonos; alcenos apresentam ligação dupla; alcinos, tripla. Cadeias podem ser abertas ou fechadas, ramificadas ou não. Uma cadeia aromática exige critérios eletrônicos específicos, além de apresentar um anel. A fórmula molecular informa a contagem de átomos, enquanto a fór…"
    },
    {
     "titulo": "Valência permite completar a representação",
     "resumo": "No tratamento introdutório de moléculas orgânicas neutras usuais, o carbono forma quatro ligações covalentes em termos de soma das ordens de ligação. Uma dupla usa duas unidades dessa contagem, deixando menos posições para hidrogênios. Em fórmulas de linhas, vértices e extremidades não rotulados representam carbonos, e hidrogênios ligados a eles ficam implícitos. Ler essa notação exige reconstruir cada valência; não…"
    },
    {
     "titulo": "Classificar exige olhar a cadeia considerada",
     "resumo": "Uma cadeia é heterogênea quando um heteroátomo integra o caminho entre carbonos; um oxigênio de carbonila não torna automaticamente a cadeia heterogênea. Insaturação da cadeia carbônica se refere a ligações múltiplas entre carbonos, segundo a classificação escolar usual. As fórmulas gerais de famílias valem sob condições específicas: CₙH₂ₙ, por exemplo, pode descrever um alceno acíclico com uma dupla ou um cicloalca…"
    }
   ],
   "relacoes": [],
   "erroComum": "CₙH₂ₙ pode representar um alceno aberto ou um cicloalcano simples. Não escolha automaticamente uma classe pela fórmula; procure informação adicional sobre anel, ligações e conectividade antes de concluir."
  }
 },
 {
  "id": "t_233",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 27,
  "titulo": "Funções orgânicas oxigenadas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Identifique grupos oxigenados e relacione estrutura com propriedades.",
   "ideia": "O mesmo elemento oxigênio participa de funções diferentes conforme a conectividade. Carbonila terminal distingue aldeído; carbonila interna caracteriza cetona; carboxila caracteriza ácido.",
   "formula": "Grupo funcional depende da posição e conectividade do O",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Álcool"
      },
      {
       "value": "1",
       "rotulo": "Fenol"
      },
      {
       "value": "2",
       "rotulo": "Éter"
      },
      {
       "value": "3",
       "rotulo": "Aldeído"
      },
      {
       "value": "4",
       "rotulo": "Cetona"
      },
      {
       "value": "5",
       "rotulo": "Ácido carboxílico"
      },
      {
       "value": "6",
       "rotulo": "Éster"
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
       "rotulo": "Álcool"
      },
      {
       "value": "1",
       "rotulo": "Fenol"
      },
      {
       "value": "2",
       "rotulo": "Éter"
      },
      {
       "value": "3",
       "rotulo": "Aldeído"
      },
      {
       "value": "4",
       "rotulo": "Cetona"
      },
      {
       "value": "5",
       "rotulo": "Ácido carboxílico"
      },
      {
       "value": "6",
       "rotulo": "Éster"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Álcool",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Fenol",
      "unit": ""
     }
    ],
    "explanation": "Etanol possui hidroxila em carbono saturado. O grupo OH está diretamente ligado ao anel aromático.",
    "table": {
     "columns": [
      "Característica",
      "Álcool",
      "Fenol"
     ],
     "rows": [
      [
       "Exemplo",
       "Etanol",
       "Fenol"
      ],
      [
       "Grupo funcional",
       "C saturado–OH",
       "Ar–OH"
      ],
      [
       "Propriedade/transformação característica",
       "Pode doar ligação de hidrogênio",
       "Acidez maior que álcool típico"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual grupo define uma cetona?",
    "options": [
     "–COOH",
     "–OH em C saturado",
     "C=O ligado a dois carbonos"
    ],
    "answer": 2,
    "explanation": "Na cetona, o carbono carbonílico está conectado a dois grupos carbônicos."
   }
  },
  "teoria": {
   "abertura": "Compostos oxigenados podem conter álcool, fenol, éter, aldeído, cetona, ácido carboxílico, éster e outras funções.",
   "objetivos": [
    "Identificar funções pela conectividade do oxigênio",
    "Distinguir aldeídos, cetonas, ácidos e ésteres"
   ],
   "prerequisitos": [
    "t_232"
   ],
   "secoes": [
    {
     "titulo": "A conectividade define a função oxigenada",
     "resumo": "Compostos oxigenados podem conter álcool, fenol, éter, aldeído, cetona, ácido carboxílico, éster e outras funções. O mesmo conjunto de elementos pode formar funções diferentes: um grupo O–H ligado a carbono saturado caracteriza um álcool; ligado diretamente a um anel aromático, caracteriza um fenol. A carbonila é o grupo C=O, mas sua vizinhança determina a função. Por isso, reconhecer apenas a presença de oxigênio n…"
    },
    {
     "titulo": "Comparar carbonilas pela vizinhança",
     "resumo": "Em aldeídos, o carbono da carbonila está ligado a pelo menos um hidrogênio; em cetonas, está ligado a dois grupos carbonados. Ácidos carboxílicos possuem o conjunto C(=O)–OH, enquanto ésteres apresentam C(=O)–O–C. Um éter possui oxigênio entre grupos carbonados sem carbonila adjacente na definição funcional. Uma molécula pode reunir várias funções simultaneamente, e a identificação deve marcar cada grupo antes de es…"
    },
    {
     "titulo": "A função sugere propriedades, mas não as determina sozinha",
     "resumo": "Doadores e aceitadores de ligação de hidrogênio, polaridade e tamanho da parte carbônica influenciam solubilidade e ebulição. Um álcool pequeno e um de cadeia longa não se comportam igualmente em água. Acidez de fenóis e ácidos carboxílicos também depende da estabilidade das bases conjugadas, e não apenas da presença de O–H. Ao comparar reatividade, examine o grupo funcional e sua vizinhança eletrônica. Não trate to…"
    }
   ],
   "relacoes": [],
   "erroComum": "Álcool e éter podem conter os mesmos tipos e números de átomos. A função depende de quem está ligado a quem; destaque as ligações do oxigênio antes de classificar a estrutura pelo nome ou fórmula."
  }
 },
 {
  "id": "t_234",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 28,
  "titulo": "Funções orgânicas nitrogenadas e halogenadas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare grupos nitrogenados e halogenados por conectividade.",
   "ideia": "Aminas derivam formalmente de NH₃; amidas contêm N ligado à carbonila; nitrilas contêm C≡N. Haletos orgânicos têm ligação C–halogênio.",
   "formula": "Amina: C–N; amida: C(=O)–N; nitrila: C≡N",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Amina"
      },
      {
       "value": "1",
       "rotulo": "Amida"
      },
      {
       "value": "2",
       "rotulo": "Nitrila"
      },
      {
       "value": "3",
       "rotulo": "Nitrocomposto"
      },
      {
       "value": "4",
       "rotulo": "Haleto orgânico"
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
       "rotulo": "Amina"
      },
      {
       "value": "1",
       "rotulo": "Amida"
      },
      {
       "value": "2",
       "rotulo": "Nitrila"
      },
      {
       "value": "3",
       "rotulo": "Nitrocomposto"
      },
      {
       "value": "4",
       "rotulo": "Haleto orgânico"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Amina",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Amida",
      "unit": ""
     }
    ],
    "explanation": "Aminas alifáticas são frequentemente básicas em água. A deslocalização do par eletrônico para a carbonila diferencia amidas de aminas.",
    "table": {
     "columns": [
      "Característica",
      "Amina",
      "Amida"
     ],
     "rows": [
      [
       "Exemplo",
       "Metilamina",
       "Etanamida"
      ],
      [
       "Grupo funcional",
       "–NH₂",
       "–CONH₂"
      ],
      [
       "Comportamento característico",
       "Par livre pode aceitar H⁺",
       "Ressonância reduz basicidade do N"
      ]
     ]
    }
   },
   "desafio": {
    "question": "O que distingue amida de amina?",
    "options": [
     "N da amida está ligado a um carbono carbonílico.",
     "Amina nunca contém H.",
     "Amida é definida pela presença de Br."
    ],
    "answer": 0,
    "explanation": "A ligação N–C(=O) permite ressonância e muda propriedades."
   }
  },
  "teoria": {
   "abertura": "Aminas podem ser vistas como derivados da amônia por substituição de hidrogênios por grupos carbonados.",
   "objetivos": [
    "Distinguir aminas, amidas, nitrilas e grupos nitro",
    "Relacionar ambiente eletrônico a basicidade e reatividade"
   ],
   "prerequisitos": [
    "t_233"
   ],
   "secoes": [
    {
     "titulo": "Nitrogênio assume diferentes ambientes químicos",
     "resumo": "Aminas podem ser vistas como derivados da amônia por substituição de hidrogênios por grupos carbonados. Sua classificação em primária, secundária ou terciária conta grupos ligados ao nitrogênio, e não ao carbono vizinho. Amidas possuem nitrogênio ligado diretamente ao carbono de uma carbonila. Nitrilas apresentam C≡N, enquanto grupos nitro têm conectividade e distribuição eletrônica diferentes. Reconhecer uma função…"
    },
    {
     "titulo": "Pares eletrônicos explicam diferenças de basicidade",
     "resumo": "O par de elétrons de muitas aminas pode receber um próton, conferindo comportamento básico. Em amidas, a deslocalização desse par em conjunto com a carbonila reduz bastante sua disponibilidade em comparação com aminas simples. Substituintes, solvente e estabilização dos íons formados também influenciam basicidade. Compostos halogenados apresentam halogênio ligado ao carbono e podem participar de substituições ou eli…"
    },
    {
     "titulo": "Classificação não equivale a prever qualquer reação",
     "resumo": "Uma amina terciária não possui ligação N–H, mas ainda pode aceitar próton e, em geral, aceitar ligação de hidrogênio. Uma amida pode apresentar comportamento distinto apesar de conter nitrogênio aparentemente semelhante em um desenho simplificado. Em haletos orgânicos, é preciso avaliar grupo abandonador, impedimento espacial, nucleófilo e solvente. A nomenclatura e a classificação ajudam a organizar essas caracterí…"
    }
   ],
   "relacoes": [],
   "erroComum": "Os nomes são parecidos, mas os grupos são diferentes: nitrila contém C≡N e nitrocomposto contém N ligado a oxigênios. Leia a conectividade completa em vez de classificar apenas pela presença da letra N."
  }
 },
 {
  "id": "t_235",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 29,
  "titulo": "Nomenclatura IUPAC",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Nomeie cadeias lineares de alcanos, alcenos e alcinos simples.",
   "ideia": "A cadeia principal fornece o prefixo de carbonos; a menor numeração da insaturação é priorizada no recorte. Nomes completos podem requerer substituintes, função prioritária e estereoquímica.",
   "formula": "Prefixo de carbonos + posição da insaturação + sufixo",
   "hipoteses": "Hidrocarbonetos acíclicos lineares C₃–C₈, sem ramificações; o controle de posição é reinterpretado pela menor numeração e limitado ao tamanho válido.",
   "controles": [
    {
     "key": "n",
     "rotulo": "Carbonos na cadeia",
     "min": 3,
     "max": 8,
     "passo": 1,
     "padrao": 4,
     "unidade": ""
    },
    {
     "key": "bond",
     "rotulo": "Ligação principal",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Simples (alcano)"
      },
      {
       "value": "1",
       "rotulo": "Dupla (alceno)"
      },
      {
       "value": "2",
       "rotulo": "Tripla (alcino)"
      }
     ],
     "padrao": "1"
    },
    {
     "key": "pos",
     "rotulo": "Posição proposta",
     "min": 1,
     "max": 7,
     "passo": 1,
     "padrao": 1,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Nome no recorte",
      "value": "but-1-eno",
      "unit": ""
     },
     {
      "label": "Fórmula",
      "value": "C4H8",
      "unit": ""
     },
     {
      "label": "Locante mínimo",
      "value": 1,
      "unit": ""
     }
    ],
    "explanation": "A posição proposta é 1. A numeração pelo extremo mais próximo dá 1.",
    "table": {
     "columns": [
      "Parte do nome",
      "Informação"
     ],
     "rows": [
      [
       "Prefixo",
       "but"
      ],
      [
       "Ligação",
       "Dupla"
      ],
      [
       "Nome",
       "but-1-eno"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Como numerar uma cadeia simples de alceno no recorte usado?",
    "options": [
     "Sempre da esquerda do desenho.",
     "Pelo extremo que dá menor locante à dupla.",
     "Pelo extremo que dá maior número."
    ],
    "answer": 1,
    "explanation": "A orientação gráfica não determina o locante; usa-se a menor numeração para a insaturação."
   }
  },
  "teoria": {
   "abertura": "Um nome sistemático procura descrever uma estrutura de modo organizado, combinando cadeia ou estrutura principal, insaturações, substituintes e função principal.",
   "objetivos": [
    "Construir nomes a partir de conectividade e função principal",
    "Conferir um nome reconstruindo a estrutura"
   ],
   "prerequisitos": [
    "t_232",
    "t_233",
    "t_234"
   ],
   "secoes": [
    {
     "titulo": "O nome sistemático organiza informação estrutural",
     "resumo": "Um nome sistemático procura descrever uma estrutura de modo organizado, combinando cadeia ou estrutura principal, insaturações, substituintes e função principal. A escolha da estrutura principal não se resume sempre à cadeia mais longa: deve respeitar os critérios associados ao grupo funcional e às insaturações relevantes. Localizadores indicam posições e reduzem ambiguidades. O processo começa pelo desenho e pela i…"
    },
    {
     "titulo": "Numerar e ordenar são decisões diferentes",
     "resumo": "Após escolher a estrutura principal, selecione uma numeração que respeite as prioridades aplicáveis, incluindo o grupo característico principal e os conjuntos de localizadores. Identifique e nomeie os substituintes, indicando repetições com prefixos multiplicativos. A ordem alfabética de substituintes não substitui as regras de numeração. Ligações duplas e triplas exigem indicar posição e quantidade. Em estruturas r…"
    },
    {
     "titulo": "Interpretar o nome também verifica a resposta",
     "resumo": "Uma boa conferência consiste em reconstruir o desenho a partir do nome proposto. Conte carbonos, complete valências e compare grupos funcionais com a estrutura inicial. Nomes usuais podem coexistir com nomes sistemáticos, e regras especializadas existem para anéis, estereoquímica e moléculas multifuncionais. Esta introdução não pretende substituir toda a nomenclatura especializada. Quando houver isomeria geométrica …"
    }
   ],
   "relacoes": [],
   "erroComum": "O localizador indica onde começa a ligação múltipla ao longo da cadeia, não acrescenta carbonos. Conte primeiro todos os carbonos e só depois escolha a numeração que descreve a mesma estrutura com menor localizador."
  }
 },
 {
  "id": "t_236",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 30,
  "titulo": "Isomeria plana",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare pares de mesma fórmula molecular e diferentes conectividades.",
   "ideia": "Isômeros constitucionais têm mesma fórmula molecular e diferentes conexões entre átomos. Função, posição e cadeia são classificações didáticas de alguns contrastes.",
   "formula": "Mesma fórmula molecular; conectividade diferente",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Álcool / éter"
      },
      {
       "value": "1",
       "rotulo": "But-1-eno / but-2-eno"
      },
      {
       "value": "2",
       "rotulo": "Butano / metilpropano"
      },
      {
       "value": "3",
       "rotulo": "Propan-1-ol / propan-2-ol"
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
       "rotulo": "Álcool / éter"
      },
      {
       "value": "1",
       "rotulo": "But-1-eno / but-2-eno"
      },
      {
       "value": "2",
       "rotulo": "Butano / metilpropano"
      },
      {
       "value": "3",
       "rotulo": "Propan-1-ol / propan-2-ol"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Álcool / éter",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "But-1-eno / but-2-eno",
      "unit": ""
     }
    ],
    "explanation": "O grupo funcional muda sem mudar o total de átomos. A cadeia principal é igual, mas a dupla ocupa posição distinta.",
    "table": {
     "columns": [
      "Característica",
      "Álcool / éter",
      "But-1-eno / but-2-eno"
     ],
     "rows": [
      [
       "Fórmula comum",
       "C₂H₆O",
       "C₄H₈"
      ],
      [
       "Par comparado",
       "Etanol / dimetil éter",
       "Dupla no C1 / dupla no C2"
      ],
      [
       "Classificação",
       "Função",
       "Posição"
      ],
      [
       "O que mudou",
       "Posição de O na conectividade",
       "Localização da insaturação"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual condição é necessária para isomeria constitucional?",
    "options": [
     "Massas sempre diferentes.",
     "Mesma conectividade e desenho girado.",
     "Mesma fórmula molecular e conectividade diferente."
    ],
    "answer": 2,
    "explanation": "Rotacionar um desenho sem mudar conexões não cria isômero constitucional."
   }
  },
  "teoria": {
   "abertura": "Isômeros constitucionais possuem a mesma fórmula molecular e diferentes conexões entre átomos.",
   "objetivos": [
    "Distinguir isomeria constitucional de simples representação",
    "Enumerar estruturas evitando duplicações por simetria"
   ],
   "prerequisitos": [
    "t_235"
   ],
   "secoes": [
    {
     "titulo": "Mesma fórmula não exige mesma conectividade",
     "resumo": "Isômeros constitucionais possuem a mesma fórmula molecular e diferentes conexões entre átomos. A composição quantitativa é igual, mas as estruturas e propriedades podem variar. Na classificação escolar, a diferença pode envolver cadeia, posição ou função. Antes de comparar, conte todos os átomos, inclusive hidrogênios implícitos. Duas representações que apenas giram ou escrevem a mesma sequência em sentido inverso n…"
    },
    {
     "titulo": "Identificar o que mudou na estrutura",
     "resumo": "Isomeria de cadeia modifica a organização do esqueleto, como ramificação; isomeria de posição muda a localização de uma insaturação, substituinte ou grupo funcional mantendo o tipo básico de função e cadeia. Isomeria de função envolve grupos funcionais diferentes com a mesma fórmula. Tautomeria descreve formas constitucionais que podem interconverter por deslocamento de próton e reorganização de ligações, como em eq…"
    },
    {
     "titulo": "Contar sem duplicar exige uma estratégia",
     "resumo": "Ao enumerar isômeros, fixe a fórmula, calcule restrições de valência e organize possibilidades por esqueleto e posição. Simetrias podem tornar duas posições equivalentes, e ignorá-las produz contagem duplicada. Uma troca espacial sem mudança das conexões pertence ao campo da estereoisomeria. Também não se deve confundir formas de ressonância com isômeros: na ressonância, a estrutura nuclear é a mesma e as representa…"
    }
   ],
   "relacoes": [],
   "erroComum": "Duas estruturas parecidas podem não ser isômeras se suas fórmulas moleculares diferirem. Confirme a contagem de cada elemento primeiro; só depois investigue a diferença de função, posição ou cadeia apresentada pelo par."
  }
 },
 {
  "id": "t_237",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 31,
  "titulo": "Isomeria espacial (geométrica e óptica)",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Examine restrição de rotação e imagens especulares em estereoisômeros.",
   "ideia": "Estereoisomeria mantém conectividade e altera arranjo espacial. C=C restringe rotação; quiralidade implica não superposição à imagem especular. Número de centros não basta para excluir simetria interna.",
   "formula": "E/Z: prioridades CIP; quiralidade: não superposição especular",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "cis/trans but-2-eno"
      },
      {
       "value": "1",
       "rotulo": "Enantiômeros de ácido lático"
      },
      {
       "value": "2",
       "rotulo": "2-metilpropeno"
      },
      {
       "value": "3",
       "rotulo": "Forma meso do ácido tartárico"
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
       "rotulo": "cis/trans but-2-eno"
      },
      {
       "value": "1",
       "rotulo": "Enantiômeros de ácido lático"
      },
      {
       "value": "2",
       "rotulo": "2-metilpropeno"
      },
      {
       "value": "3",
       "rotulo": "Forma meso do ácido tartárico"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "cis/trans but-2-eno",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Enantiômeros de ácido lático",
      "unit": ""
     }
    ],
    "explanation": "A dupla impede rotação livre que interconverteria os arranjos. A orientação tridimensional inverte a configuração.",
    "table": {
     "columns": [
      "Característica",
      "cis/trans but-2-eno",
      "Enantiômeros de ácido lático"
     ],
     "rows": [
      [
       "Par/estrutura",
       "cis e trans",
       "R e S"
      ],
      [
       "Conectividade",
       "Mesma",
       "Mesma"
      ],
      [
       "Relação espacial",
       "Diastereoisômeros geométricos",
       "Imagens especulares não superponíveis"
      ],
      [
       "Condição relevante",
       "Cada carbono da dupla tem dois grupos distintos",
       "Um centro C com quatro grupos diferentes"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Uma dupla C=C garante isomeria E/Z?",
    "options": [
     "Não; cada carbono da dupla deve ter dois substituintes distintos.",
     "Sim, em qualquer caso.",
     "Só quando há ligação tripla."
    ],
    "answer": 0,
    "explanation": "Grupos iguais em um carbono eliminam a distinção entre os dois arranjos."
   }
  },
  "teoria": {
   "abertura": "Estereoisômeros têm a mesma conectividade e diferem na organização tridimensional dos átomos.",
   "objetivos": [
    "Reconhecer condições para isomeria geométrica",
    "Distinguir quiralidade, enantiomeria e configuração absoluta"
   ],
   "prerequisitos": [
    "t_236"
   ],
   "secoes": [
    {
     "titulo": "A disposição espacial pode distinguir moléculas",
     "resumo": "Estereoisômeros têm a mesma conectividade e diferem na organização tridimensional dos átomos. A rotação restrita em uma ligação dupla pode permitir isomeria geométrica quando cada carbono da dupla possui dois substituintes diferentes. Em anéis, restrições geométricas também podem produzir disposições distintas. Os termos cis e trans são úteis em situações apropriadas, mas os descritores E e Z oferecem uma classifica…"
    },
    {
     "titulo": "Quiralidade exige comparar imagens especulares",
     "resumo": "Uma estrutura é quiral quando não pode ser sobreposta à sua imagem no espelho. Um carbono tetraédrico com quatro substituintes diferentes é uma origem frequente de quiralidade, mas não a única. Enantiômeros são imagens especulares não superponíveis; diastereoisômeros são estereoisômeros que não formam esse par. A presença de vários centros pode produzir uma forma meso aquiral por simetria interna. Portanto, contar c…"
    },
    {
     "titulo": "Configuração e atividade óptica não são sinônimos",
     "resumo": "Descritores R e S especificam configuração segundo regras de prioridade e não determinam, por si, o sinal da rotação da luz polarizada. Uma mistura racêmica contém quantidades iguais de dois enantiômeros e pode ter rotação resultante nula, embora suas moléculas sejam quirais. Enantiômeros podem interagir de modo diferente com ambientes quirais, como sistemas biológicos. Para identificar uma estrutura, confira priori…"
    }
   ],
   "relacoes": [],
   "erroComum": "A presença de centros estereogênicos não garante que a molécula inteira seja quiral. Examine a simetria interna e a possibilidade de superposição da imagem; formas meso são um contraexemplo à regra automática."
  }
 }
]
```
