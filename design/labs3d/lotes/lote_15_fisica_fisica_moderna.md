# Lote 15 de 43: Física, Física moderna

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (4):
- `t_182`: Efeito fotoelétrico e dualidade onda-partícula
- `t_183`: Modelos atômicos e espectros (já tem cena 3D: refaça mais densa)
- `t_184`: Relatividade restrita
- `t_185`: Física nuclear e radioatividade

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_15_fisica_fisica_moderna.js` (as cenas 3D);
2. ```json com o arquivo `lote_15_fisica_fisica_moderna.json` (o conteúdo de apoio).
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
  "id": "t_182",
  "materia": "Física",
  "modulo": "Física moderna",
  "nivel": "Básico (Ensino Médio)",
  "numero": 61,
  "titulo": "Efeito fotoelétrico e dualidade onda-partícula",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Teste o limiar fotoelétrico e separe energia do fóton de fluxo luminoso.",
   "ideia": "Cada fóton transfere energia hf. A emissão requer energia suficiente para vencer a função trabalho; aumentar fluxo abaixo do limiar não resolve a falta de energia por fóton.",
   "formula": "K_max=hf−φ, se hf≥φ; E_fóton=hc/λ",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "lambda",
     "rotulo": "Comprimento de onda",
     "min": 150,
     "max": 800,
     "passo": 10,
     "padrao": 300,
     "unidade": "nm"
    },
    {
     "key": "phi",
     "rotulo": "Função trabalho do metal",
     "min": 2,
     "max": 5,
     "passo": 0.1,
     "padrao": 2.5,
     "unidade": "eV"
    },
    {
     "key": "flux",
     "rotulo": "Fluxo de fótons",
     "min": 1,
     "max": 100,
     "passo": 1,
     "padrao": 10,
     "unidade": "10¹⁴ fótons/s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Energia cinética máxima",
      "value": 1.6328066144400086,
      "unit": "eV"
     },
     {
      "label": "Energia por fóton",
      "value": 4.132806614440009,
      "unit": "eV"
     },
     {
      "label": "Corrente de saturação ideal",
      "value": 160.2176634,
      "unit": "μA"
     },
     {
      "label": "Comprimento de onda limiar",
      "value": 495.93679373280105,
      "unit": "nm"
     }
    ],
    "explanation": "Hipótese de um elétron coletado por fóton elegível; sem perdas. Fluxo altera a quantidade emitida, não K_max."
   },
   "desafio": {
    "question": "Abaixo da frequência limiar, aumentar apenas a intensidade da luz produz:",
    "options": [
     "Nenhuma emissão no modelo de fóton único",
     "Elétrons com energia proporcional à intensidade",
     "Mudança automática da função trabalho"
    ],
    "answer": 0,
    "explanation": "A energia de cada fóton continua insuficiente."
   }
  },
  "teoria": {
   "abertura": "O efeito fotoelétrico consiste na emissão de elétrons de um material iluminado sob condições apropriadas.",
   "objetivos": [
    "Separar intensidade e energia fotoelétrica",
    "Calcular energia fotoelétrica"
   ],
   "prerequisitos": [
    "t_163",
    "t_170"
   ],
   "secoes": [
    {
     "titulo": "Luz pode transferir energia em quanta",
     "resumo": "O efeito fotoelétrico consiste na emissão de elétrons de um material iluminado sob condições apropriadas. A explicação envolve fótons, cada um com energia proporcional à frequência da luz. Um elétron precisa receber energia suficiente para superar a função trabalho do material, que representa uma energia mínima de remoção no modelo. Se a frequência estiver abaixo do limiar, aumentar a intensidade da luz não produz a…"
    },
    {
     "titulo": "Frequência controla a energia máxima",
     "resumo": "A energia do fóton se divide entre a remoção do elétron e sua energia cinética após escapar. Assim, aumentar a frequência aumenta a energia cinética máxima dos elétrons emitidos. Aumentar a intensidade em frequência fixa, acima do limiar, eleva principalmente a quantidade de fótons incidentes e pode aumentar a corrente fotoelétrica. Elétrons podem sair com energias menores que a máxima devido a suas condições inicia…"
    },
    {
     "titulo": "Potencial de corte e dualidade",
     "resumo": "Uma tensão de frenagem pode impedir que até os elétrons mais energéticos atinjam o coletor. Seu valor permite inferir a energia cinética máxima por meio do trabalho elétrico. O fenômeno mostra que o modelo ondulatório clássico sozinho é insuficiente para essa interação. Isso não elimina a interferência e a difração da luz: diferentes experimentos evidenciam aspectos que exigem uma descrição quântica. O modelo elemen…"
    }
   ],
   "relacoes": [
    "K_máx = hf − φ; f₀ = φ/h; |e|V_c = K_máx"
   ],
   "erroComum": "Mais fótons por segundo não significam mais energia por fóton se a frequência permanece igual. Separe a taxa de emissão possível da energia cinética máxima; esta depende da frequência e da função trabalho."
  }
 },
 {
  "id": "t_183",
  "materia": "Física",
  "modulo": "Física moderna",
  "nivel": "Básico (Ensino Médio)",
  "numero": 62,
  "titulo": "Modelos atômicos e espectros",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Compare modelos atômicos e o espectro discreto do hidrogênio.",
   "ideia": "Modelos históricos respondem a evidências diferentes. No modelo de Bohr, diferenças entre níveis de energia correspondem às linhas espectrais do hidrogênio.",
   "formula": "E_n=−13,6/n² eV; E_fóton=|E_i−E_f|",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "model",
     "rotulo": "Modelo atômico",
     "tipo": "select",
     "opcoes": [
      {
       "value": "dalton",
       "rotulo": "Dalton"
      },
      {
       "value": "thomson",
       "rotulo": "Thomson"
      },
      {
       "value": "rutherford",
       "rotulo": "Rutherford"
      },
      {
       "value": "bohr",
       "rotulo": "Bohr"
      }
     ],
     "padrao": "dalton"
    },
    {
     "key": "n1",
     "rotulo": "Nível inicial (Bohr)",
     "min": 1,
     "max": 6,
     "passo": 1,
     "padrao": 3,
     "unidade": ""
    },
    {
     "key": "n2",
     "rotulo": "Nível final (Bohr)",
     "min": 1,
     "max": 6,
     "passo": 1,
     "padrao": 2,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Descrição",
      "value": "Esfera indivisível",
      "unit": ""
     },
     {
      "label": "Energia do fóton",
      "value": "Não prevista por esse modelo",
      "unit": ""
     },
     {
      "label": "Processo",
      "value": "Níveis só no modo Bohr",
      "unit": ""
     }
    ],
    "explanation": "Não descreve elétrons nem linhas espectrais.",
    "table": {
     "columns": [
      "Modelo",
      "Aspecto central"
     ],
     "rows": [
      [
       "dalton",
       "Esfera indivisível"
      ],
      [
       "thomson",
       "Carga positiva difusa com elétrons"
      ],
      [
       "rutherford",
       "Núcleo pequeno e positivo"
      ],
      [
       "bohr",
       "Níveis energéticos discretos"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Um espectro de linhas do hidrogênio evidencia:",
    "options": [
     "Todas as energias igualmente permitidas",
     "Diferenças discretas entre energias eletrônicas",
     "Elétrons imóveis no núcleo"
    ],
    "answer": 1,
    "explanation": "As transições só podem trocar energias correspondentes às diferenças entre níveis."
   }
  },
  "teoria": {
   "abertura": "Modelos atômicos organizam evidências sobre a estrutura da matéria.",
   "objetivos": [
    "Relacionar evidência e modelo atômico",
    "Calcular transição ascendente"
   ],
   "prerequisitos": [
    "t_168",
    "t_182"
   ],
   "secoes": [
    {
     "titulo": "Modelos são respostas a evidências",
     "resumo": "Modelos atômicos organizam evidências sobre a estrutura da matéria. A proposta de elétrons em uma distribuição positiva e o modelo nuclear resultam de conjuntos diferentes de observações. Espalhamento de partículas por átomos revelou a necessidade de uma região central pequena e concentrada em carga positiva. Um modelo pode explicar certos fenômenos e falhar em outros; a evolução das descrições atômicas não deve ser…"
    },
    {
     "titulo": "Espectros revelam diferenças de energia",
     "resumo": "Átomos podem emitir ou absorver radiação em frequências específicas. Linhas espectrais indicam diferenças entre energias permitidas, pois a energia do fóton corresponde à diferença entre os estados envolvidos. Na emissão, o sistema passa a um estado de menor energia; na absorção, recebe energia suficiente para uma transição permitida. Um espectro descontínuo contrasta com a previsão clássica de energias arbitrárias …"
    },
    {
     "titulo": "Do modelo de órbitas aos estados quânticos",
     "resumo": "O modelo de Bohr fornece relações úteis para sistemas com um elétron, mas não descreve completamente átomos com muitos elétrons. A mecânica quântica usa estados e distribuições de probabilidade, sem atribuir a cada elétron uma órbita clássica bem definida. A identidade de um elemento depende do número de prótons, enquanto isótopos diferem no número de nêutrons. Transições eletrônicas e transformações nucleares possu…"
    }
   ],
   "relacoes": [
    "|ΔE| = hf = hc/λ"
   ],
   "erroComum": "Esquemas atômicos destacam hipóteses e evidências, frequentemente fora de escala. Compare o que cada modelo explica e onde falha; uma órbita ilustrada não demonstra uma trajetória medida de um elétron."
  }
 },
 {
  "id": "t_184",
  "materia": "Física",
  "modulo": "Física moderna",
  "nivel": "Básico (Ensino Médio)",
  "numero": 63,
  "titulo": "Relatividade restrita",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Some velocidades relativisticamente entre referenciais.",
   "ideia": "A transformação de velocidades evita velocidades materiais maiores que c. A velocidade da luz no vácuo é a mesma para todos os referenciais inerciais.",
   "formula": "u′=(u−v)/(1−uv/c²)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "u",
     "rotulo": "Velocidade do objeto / c",
     "min": -0.9,
     "max": 0.9,
     "passo": 0.05,
     "padrao": 0.7,
     "unidade": ""
    },
    {
     "key": "v",
     "rotulo": "Velocidade do referencial / c",
     "min": -0.9,
     "max": 0.9,
     "passo": 0.05,
     "padrao": 0.5,
     "unidade": ""
    },
    {
     "key": "signal",
     "rotulo": "Objeto",
     "tipo": "select",
     "opcoes": [
      {
       "value": "matter",
       "rotulo": "Objeto material"
      },
      {
       "value": "light",
       "rotulo": "Raio luminoso no sentido positivo"
      }
     ],
     "padrao": "matter"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Velocidade no novo referencial / c",
      "value": 0.3076923076923076,
      "unit": ""
     },
     {
      "label": "Comparação galileana (u−v)/c",
      "value": 0.19999999999999996,
      "unit": ""
     },
     {
      "label": "Velocidade transformada",
      "value": 92243833.2307692,
      "unit": "m/s"
     }
    ],
    "explanation": "Todas as velocidades materiais ficam abaixo de c; a subtração galileana é boa aproximação apenas em baixas velocidades."
   },
   "desafio": {
    "question": "Dois observadores inerciais em movimento relativo medem para a luz no vácuo:",
    "options": [
     "Velocidades proporcionais às suas massas",
     "c+v e c−v",
     "A mesma velocidade c"
    ],
    "answer": 2,
    "explanation": "Esse é um postulado da relatividade restrita."
   }
  },
  "teoria": {
   "abertura": "A relatividade restrita considera que as leis da Física têm a mesma forma em todos os referenciais inerciais e que a velocidade da luz no vácuo é a mesma para esses observadores.",
   "objetivos": [
    "Identificar limite clássico",
    "Transformar velocidade unidimensional"
   ],
   "prerequisitos": [
    "t_131"
   ],
   "secoes": [
    {
     "titulo": "Dois postulados reorganizam espaço e tempo",
     "resumo": "A relatividade restrita considera que as leis da Física têm a mesma forma em todos os referenciais inerciais e que a velocidade da luz no vácuo é a mesma para esses observadores. Esses postulados exigem abandonar a ideia de tempo universal compartilhado por todos. Medidas de duração, comprimento e simultaneidade precisam indicar o referencial. Isso não é apenas um atraso de percepção causado pelo tempo de viagem da …"
    },
    {
     "titulo": "Eventos e intervalos próprios",
     "resumo": "Um evento é especificado por posição e instante em um referencial. O intervalo de tempo próprio entre dois eventos é medido pelo relógio que os acompanha no mesmo local de seu referencial. Outro observador inercial, para quem esse relógio se move uniformemente, mede um intervalo maior entre os mesmos eventos. O fator de Lorentz quantifica essa relação e aproxima-se de um quando a velocidade é pequena em comparação à…"
    },
    {
     "titulo": "Aproximação clássica e limites de aplicação",
     "resumo": "A composição galileana de velocidades funciona como aproximação para velocidades muito menores que c, mas não preserva a constância da velocidade da luz. A transformação relativística fornece outra regra, que impede somar velocidades subluminais e obter arbitrariamente uma velocidade superior a c. A relatividade restrita trata diretamente referenciais inerciais; trajetórias aceleradas podem ser analisadas com cuidad…"
    }
   ],
   "relacoes": [
    "γ = 1/√(1−v²/c²); Δt = γΔτ"
   ],
   "erroComum": "A subtração u−v é apenas uma aproximação para velocidades pequenas diante de c. Preserve sinais e denominador; usar módulos antes da transformação pode trocar o sentido observado ou criar resultados incompatíveis com o modelo."
  }
 },
 {
  "id": "t_185",
  "materia": "Física",
  "modulo": "Física moderna",
  "nivel": "Básico (Ensino Médio)",
  "numero": 64,
  "titulo": "Física nuclear e radioatividade",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Acompanhe a conservação de número de massa e carga em emissões nucleares.",
   "ideia": "Decaimentos alteram o núcleo de maneiras características. Em alfa são emitidos dois prótons e dois nêutrons; em beta menos um nêutron converte-se em próton; gama altera energia sem mudar A ou Z.",
   "formula": "α: ΔA=−4, ΔZ=−2; β⁻: ΔA=0, ΔZ=+1; γ: ΔA=ΔZ=0",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Emissão",
     "tipo": "select",
     "opcoes": [
      {
       "value": "alpha",
       "rotulo": "Alfa"
      },
      {
       "value": "beta",
       "rotulo": "Beta menos"
      },
      {
       "value": "gamma",
       "rotulo": "Gama"
      }
     ],
     "padrao": "alpha"
    },
    {
     "key": "Z",
     "rotulo": "Número de prótons inicial",
     "min": 10,
     "max": 80,
     "passo": 1,
     "padrao": 30,
     "unidade": ""
    },
    {
     "key": "N",
     "rotulo": "Número de nêutrons inicial",
     "min": 10,
     "max": 150,
     "passo": 1,
     "padrao": 40,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Número de massa final A",
      "value": 66,
      "unit": ""
     },
     {
      "label": "Número atômico final Z",
      "value": 28,
      "unit": ""
     },
     {
      "label": "Nêutrons finais",
      "value": 38,
      "unit": ""
     },
     {
      "label": "Radiação emitida",
      "value": "Núcleo de hélio-4",
      "unit": ""
     }
    ],
    "explanation": "É um balanço formal de núcleons e carga. Nem toda combinação de Z,N corresponde a um nuclídeo real ou que decaia pelo canal escolhido."
   },
   "desafio": {
    "question": "Na emissão gama, o núcleo altera principalmente:",
    "options": [
     "Seu estado de energia",
     "Seu número de massa em quatro unidades",
     "Seu número atômico em duas unidades"
    ],
    "answer": 0,
    "explanation": "A emissão de um fóton gama não remove prótons ou nêutrons."
   }
  },
  "teoria": {
   "abertura": "O núcleo atômico contém prótons e nêutrons, chamados núcleons.",
   "objetivos": [
    "Interpretar transformação beta",
    "Fazer balanço de emissão alfa"
   ],
   "prerequisitos": [
    "t_183"
   ],
   "secoes": [
    {
     "titulo": "O núcleo reúne prótons e nêutrons",
     "resumo": "O núcleo atômico contém prótons e nêutrons, chamados núcleons. O número de prótons identifica o elemento; a soma de prótons e nêutrons define o número de massa. Isótopos de um mesmo elemento possuem o mesmo número de prótons e diferentes números de nêutrons. A estabilidade nuclear depende de interações e da configuração do núcleo, não apenas de sua massa. Núcleos instáveis podem transformar-se espontaneamente, emiti…"
    },
    {
     "titulo": "Emissões alfa, beta e gama",
     "resumo": "Na emissão alfa, o núcleo emite um conjunto de dois prótons e dois nêutrons, reduzindo seu número atômico em dois e seu número de massa em quatro. No decaimento beta, transformações entre prótons e nêutrons alteram o número atômico, com emissão de léptons e conservação das grandezas apropriadas. A radiação gama corresponde a uma transição energética nuclear sem mudar o número de prótons ou de núcleons. Equações nucl…"
    },
    {
     "titulo": "Taxa de eventos não é dose recebida",
     "resumo": "A atividade de uma amostra mede decaimentos por unidade de tempo, em becquerels. Ela não determina sozinha a energia absorvida por uma pessoa ou material: tipo de radiação, geometria, blindagem e duração da exposição também importam. Irradiação e contaminação são situações distintas; contaminação envolve presença de material radioativo no local considerado. O caráter estatístico do decaimento permite prever populaçõ…"
    }
   ],
   "relacoes": [
    "A_massa = Z + N; atividade = λN_radioativo"
   ],
   "erroComum": "O balanço de prótons e nêutrons verifica conservação, mas não demonstra a existência ou a probabilidade de um decaimento. Use o simulador para contabilidade nuclear e consulte dados próprios para estabilidade e canais reais."
  }
 }
]
```
