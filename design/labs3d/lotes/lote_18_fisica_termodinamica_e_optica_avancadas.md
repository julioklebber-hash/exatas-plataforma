# Lote 18 de 43: Física, Termodinâmica e óptica avançadas

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (5):
- `t_193`: Teoria cinética dos gases (já tem cena 3D: refaça mais densa)
- `t_194`: Máquinas térmicas e entropia
- `t_195`: Dilatação e calorimetria em problemas combinados
- `t_196`: Óptica ondulatória: Young, difração e polarização
- `t_197`: Sistemas ópticos compostos

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_18_fisica_termodinamica_e_optica_avancadas.js` (as cenas 3D);
2. ```json com o arquivo `lote_18_fisica_termodinamica_e_optica_avancadas.json` (o conteúdo de apoio).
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
  "id": "t_193",
  "materia": "Física",
  "modulo": "Termodinâmica e óptica avançadas",
  "nivel": "Avançado (ITA/IME)",
  "numero": 72,
  "titulo": "Teoria cinética dos gases",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Relacione temperatura, movimento molecular e pressão de um gás ideal.",
   "ideia": "A temperatura absoluta se relaciona à energia cinética translacional média. A velocidade quadrática média depende também da massa molecular.",
   "formula": "v_rms=√(3RT/M); ⟨E_c⟩=3k_BT/2; p=nRT/V",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "T",
     "rotulo": "Temperatura",
     "min": 100,
     "max": 1000,
     "passo": 20,
     "padrao": 300,
     "unidade": "K"
    },
    {
     "key": "M",
     "rotulo": "Massa molar",
     "min": 2,
     "max": 44,
     "passo": 2,
     "padrao": 28,
     "unidade": "g/mol"
    },
    {
     "key": "V",
     "rotulo": "Volume de 1 mol",
     "min": 5,
     "max": 50,
     "passo": 1,
     "padrao": 20,
     "unidade": "L"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Velocidade quadrática média",
      "value": 516.9628460053972,
      "unit": "m/s"
     },
     {
      "label": "Energia translacional média por molécula",
      "value": 6.2129205000000004e-21,
      "unit": "J"
     },
     {
      "label": "Pressão",
      "value": 124.71693927,
      "unit": "kPa"
     }
    ],
    "explanation": "Um mol de gás ideal; energia translacional média vale para gás mono ou poliatômico, sem contar graus internos."
   },
   "desafio": {
    "question": "À mesma temperatura, moléculas mais leves têm velocidade quadrática média:",
    "options": [
     "Menor",
     "Igual",
     "Maior"
    ],
    "answer": 2,
    "explanation": "v_rms é inversamente proporcional à raiz da massa molar."
   }
  },
  "teoria": {
   "abertura": "A teoria cinética explica propriedades de gases a partir do movimento de muitas partículas.",
   "objetivos": [
    "Relacionar temperatura e energia molecular",
    "Comparar velocidades quadráticas médias"
   ],
   "prerequisitos": [
    "t_150",
    "t_155"
   ],
   "secoes": [
    {
     "titulo": "Movimento microscópico produz grandezas macroscópicas",
     "resumo": "A teoria cinética explica propriedades de gases a partir do movimento de muitas partículas. No modelo ideal clássico, elas têm tamanho desprezível diante do volume disponível e interagem principalmente por colisões elásticas. A pressão surge da transferência de momento às paredes. Embora a velocidade média vetorial possa ser nula em um gás em repouso, as partículas continuam se movendo; a média do quadrado da rapide…"
    },
    {
     "titulo": "Temperatura e energia média",
     "resumo": "Para translação em três dimensões, a energia cinética média por partícula é proporcional à temperatura absoluta. A massa da partícula influencia a rapidez necessária para essa energia: na mesma temperatura, partículas mais leves apresentam maior rapidez quadrática média. Não existe uma única rapidez compartilhada por todas as moléculas. Uma distribuição estatística descreve diferentes velocidades, e suas médias poss…"
    },
    {
     "titulo": "Graus de liberdade e validade clássica",
     "resumo": "Moléculas podem armazenar energia também em rotação e vibração. A equipartição clássica atribui contribuições a graus de liberdade quadráticos quando estão termicamente acessíveis, mas efeitos quânticos podem impedir sua ativação em certas temperaturas. A energia interna de um gás ideal monoatômico simples é apenas a parcela translacional no modelo usual. Gases densos, próximos da condensação ou em regimes quânticos…"
    }
   ],
   "relacoes": [
    "⟨K_trans⟩ = 3k_BT/2; v_rms = √(3k_BT/m); U_mono = 3nRT/2"
   ],
   "erroComum": "Temperatura igual significa mesma energia translacional média no modelo ideal, não mesma velocidade quadrática média. Inclua a massa molecular: uma partícula mais leve precisa de velocidade típica maior para apresentar a mesma energia."
  }
 },
 {
  "id": "t_194",
  "materia": "Física",
  "modulo": "Termodinâmica e óptica avançadas",
  "nivel": "Avançado (ITA/IME)",
  "numero": 73,
  "titulo": "Máquinas térmicas e entropia",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare uma máquina reversível com uma menos eficiente e calcule entropia.",
   "ideia": "Uma máquina térmica cíclica recebe calor da fonte quente e rejeita parte à fria. Entropia total das fontes não diminui; é nula no limite reversível de Carnot.",
   "formula": "η≤1−T_f/T_q; ΔS_fontes=Q_f/T_f−Q_q/T_q",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "hot",
     "rotulo": "Temperatura quente",
     "min": 400,
     "max": 900,
     "passo": 20,
     "padrao": 600,
     "unidade": "K"
    },
    {
     "key": "cold",
     "rotulo": "Temperatura fria",
     "min": 200,
     "max": 380,
     "passo": 20,
     "padrao": 300,
     "unidade": "K"
    },
    {
     "key": "Q",
     "rotulo": "Calor recebido por ciclo",
     "min": 100,
     "max": 2000,
     "passo": 100,
     "padrao": 1000,
     "unidade": "J"
    },
    {
     "key": "factor",
     "rotulo": "Fração do rendimento de Carnot",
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
      "label": "Rendimento",
      "value": 40,
      "unit": "%"
     },
     {
      "label": "Trabalho por ciclo",
      "value": 400,
      "unit": "J"
     },
     {
      "label": "Entropia gerada nas fontes",
      "value": 0.33333333333333326,
      "unit": "J/K"
     }
    ],
    "explanation": "A máquina retorna ao mesmo estado, ΔS_sistema=0 por ciclo; a expressão mostra a variação total das duas fontes."
   },
   "desafio": {
    "question": "Uma máquina reversível de Carnot operando em ciclo gera entropia total:",
    "options": [
     "Nula",
     "Negativa",
     "Igual ao calor recebido"
    ],
    "answer": 0,
    "explanation": "No limite reversível, Q_f/T_f=Q_q/T_q."
   }
  },
  "teoria": {
   "abertura": "Entropia é uma grandeza termodinâmica cuja variação permite analisar o sentido e os limites de processos.",
   "objetivos": [
    "Interpretar entropia em ciclos",
    "Calcular entropia das fontes"
   ],
   "prerequisitos": [
    "t_156"
   ],
   "secoes": [
    {
     "titulo": "Entropia é uma função de estado",
     "resumo": "Entropia é uma grandeza termodinâmica cuja variação permite analisar o sentido e os limites de processos. Ela não deve ser reduzida a uma medida visual de bagunça. Para calcular sua variação entre estados de equilíbrio, pode-se escolher um caminho reversível auxiliar e integrar o calor reversível dividido pela temperatura absoluta. O processo real não precisa ser reversível para que a diferença de entropia entre seu…"
    },
    {
     "titulo": "Produção de entropia distingue irreversibilidade",
     "resumo": "Em um sistema isolado, a entropia total não diminui. Processos reversíveis ideais conservam essa entropia total; processos irreversíveis a aumentam. Uma parte do sistema pode diminuir sua entropia se o ambiente aumentar a sua em quantidade suficiente. Quando calor passa de uma fonte quente para uma fria, a fonte fria recebe energia a temperatura menor e ganha mais entropia do que a quente perde. O balanço mostra por…"
    },
    {
     "titulo": "Máquinas e refrigeradores têm medidas distintas",
     "resumo": "Uma máquina térmica usa parte do calor recebido para realizar trabalho e rejeita o restante. Um refrigerador usa trabalho para retirar calor de uma região fria. Seu coeficiente de desempenho compara calor retirado ao trabalho consumido, por isso pode ser maior que um sem violar conservação de energia. Os limites reversíveis dependem das temperaturas das fontes em Kelvin. Atrito, dissipação e transferência de calor p…"
    }
   ],
   "relacoes": [
    "ΔS = ∫δQ_rev/T; ΔS_total ≥ 0; COP_ref,C = T_f/(T_q−T_f)"
   ],
   "erroComum": "Uma substância de trabalho que completa um ciclo retorna à sua entropia inicial. Isso não implica que a soma das entropias das fontes também seja zero; um ciclo irreversível pode gerar entropia no conjunto."
  }
 },
 {
  "id": "t_195",
  "materia": "Física",
  "modulo": "Termodinâmica e óptica avançadas",
  "nivel": "Avançado (ITA/IME)",
  "numero": 74,
  "titulo": "Dilatação e calorimetria em problemas combinados",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Misture um metal aquecido e água e calcule temperatura final e contração.",
   "ideia": "O calor perdido pelo metal é ganho pela água em um sistema isolado, sem mudança de fase. A temperatura final determina também a variação de comprimento do metal.",
   "formula": "T_f=(m_mc_mT_m+m_ac_aT_a)/(m_mc_m+m_ac_a); ΔL=αL₀(T_f−T_m)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "metal",
     "rotulo": "Massa de alumínio",
     "min": 0.1,
     "max": 2,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": "kg"
    },
    {
     "key": "water",
     "rotulo": "Massa de água",
     "min": 0.1,
     "max": 2,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "kg"
    },
    {
     "key": "hot",
     "rotulo": "Temperatura inicial do alumínio",
     "min": 40,
     "max": 90,
     "passo": 5,
     "padrao": 80,
     "unidade": "°C"
    },
    {
     "key": "cold",
     "rotulo": "Temperatura inicial da água",
     "min": 5,
     "max": 35,
     "passo": 5,
     "padrao": 20,
     "unidade": "°C"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Temperatura de equilíbrio",
      "value": 25.831533477321813,
      "unit": "°C"
     },
     {
      "label": "Calor ganho pela água",
      "value": 24.375809935205176,
      "unit": "kJ"
     },
     {
      "label": "Contração de barra de 1 m",
      "value": -1.2458747300215984,
      "unit": "mm"
     }
    ],
    "explanation": "c_alumínio≈0,90 e c_água≈4,18 kJ/(kg·K); recipiente sem capacidade térmica; α≈23×10⁻⁶/K; temperaturas sem transições de fase."
   },
   "desafio": {
    "question": "Num calorímetro ideal isolado, a soma das trocas de calor entre corpos vale:",
    "options": [
     "O calor do corpo quente",
     "Zero",
     "A temperatura final"
    ],
    "answer": 1,
    "explanation": "A conservação da energia impõe Q_metal+Q_água=0."
   }
  },
  "teoria": {
   "abertura": "Um aquecimento pode alterar simultaneamente temperatura, fase e dimensões.",
   "objetivos": [
    "Interpretar média térmica ponderada",
    "Calcular equilíbrio térmico combinado"
   ],
   "prerequisitos": [
    "t_151",
    "t_152"
   ],
   "secoes": [
    {
     "titulo": "Calor e dimensões fazem parte do mesmo processo",
     "resumo": "Um aquecimento pode alterar simultaneamente temperatura, fase e dimensões. Para analisar essas mudanças, é preciso separar quais relações descrevem energia e quais descrevem geometria. O calor recebido determina a evolução térmica segundo massa, calor específico e eventuais mudanças de fase. A dilatação depende do estado térmico alcançado e das propriedades do material. Não se deve calcular expansão usando uma tempe…"
    },
    {
     "titulo": "Sequenciar etapas evita resultados impossíveis",
     "resumo": "Em um problema com fusão, primeiro calcula-se a energia para levar o sólido à temperatura de mudança de fase. Depois se verifica quanto material pode fundir; somente a energia que sobra após completar essa etapa aquece a fase seguinte. Um recipiente também absorve energia e se dilata, podendo alterar a capacidade disponível. Se dois corpos trocam calor num sistema isolado, o equilíbrio térmico deve ser encontrado in…"
    },
    {
     "titulo": "Acoplamentos exigem declarar aproximações",
     "resumo": "Modelos escolares costumam desprezar o trabalho mecânico de expansão de sólidos e líquidos diante do calor envolvido, mas essa é uma aproximação. Se uma barra está presa, a expansão livre pode ser impedida e produzir tensão. Em vasos com líquidos, o transbordamento depende da diferença entre expansão do líquido e do recipiente, não apenas da expansão absoluta do líquido. Coeficientes e calores específicos podem vari…"
    }
   ],
   "relacoes": [
    "Q = ΣmcΔT + ΣmL; ΔV_ap ≈ (β_líquido−β_recipiente)V₀ΔT"
   ],
   "erroComum": "A média aritmética só vale quando as capacidades térmicas dos dois corpos são iguais. Compare m·c de cada um; a temperatura final fica mais próxima da temperatura inicial do corpo de maior capacidade térmica."
  }
 },
 {
  "id": "t_196",
  "materia": "Física",
  "modulo": "Termodinâmica e óptica avançadas",
  "nivel": "Avançado (ITA/IME)",
  "numero": 75,
  "titulo": "Óptica ondulatória: Young, difração e polarização",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare franjas de Young, difração por fenda e polarizadores.",
   "ideia": "A interferência entre duas fendas produz franjas; uma fenda finita produz envoltória de difração. A lei de Malus descreve luz linearmente polarizada atravessando um analisador.",
   "formula": "Young: Δy≈λL/d; difração: y₁≈λL/a; Malus: I=I₀cos²θ",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Experimento",
     "tipo": "select",
     "opcoes": [
      {
       "value": "young",
       "rotulo": "Duas fendas de Young"
      },
      {
       "value": "slit",
       "rotulo": "Fenda simples"
      },
      {
       "value": "polar",
       "rotulo": "Polarizador e analisador"
      }
     ],
     "padrao": "young"
    },
    {
     "key": "lambda",
     "rotulo": "Comprimento de onda",
     "min": 400,
     "max": 700,
     "passo": 10,
     "padrao": 550,
     "unidade": "nm"
    },
    {
     "key": "width",
     "rotulo": "Separação/fenda",
     "min": 0.1,
     "max": 1,
     "passo": 0.05,
     "padrao": 0.25,
     "unidade": "mm"
    },
    {
     "key": "theta",
     "rotulo": "Ângulo entre polarizadores",
     "min": 0,
     "max": 90,
     "passo": 5,
     "padrao": 45,
     "unidade": "°"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Separação entre franjas",
      "value": 4.4,
      "unit": "mm"
     },
     {
      "label": "Distância da tela",
      "value": 2,
      "unit": "m"
     }
    ],
    "explanation": "Aproximação de pequenos ângulos; tela a 2 m. Ângulo dos polarizadores não se aplica neste modo."
   },
   "desafio": {
    "question": "Luz linearmente polarizada atravessa um analisador a 90° ideal. A intensidade transmitida é:",
    "options": [
     "Metade",
     "Igual à entrada",
     "Zero"
    ],
    "answer": 2,
    "explanation": "Lei de Malus: cos²90°=0."
   }
  },
  "teoria": {
   "abertura": "No experimento ideal de duas fendas, ondas coerentes provenientes das aberturas se sobrepõem.",
   "objetivos": [
    "Comparar padrão de interferência",
    "Calcular espaçamento de Young"
   ],
   "prerequisitos": [
    "t_163",
    "t_164"
   ],
   "secoes": [
    {
     "titulo": "Diferença de percurso produz franjas",
     "resumo": "No experimento ideal de duas fendas, ondas coerentes provenientes das aberturas se sobrepõem. A diferença entre os percursos até um ponto da tela determina sua diferença de fase. Em certas posições, os campos se reforçam; em outras, se cancelam parcial ou totalmente. As franjas mostram a natureza ondulatória da luz e não podem ser explicadas apenas por raios independentes. A coerência e a estabilidade da geometria s…"
    },
    {
     "titulo": "Abertura finita cria um envelope de difração",
     "resumo": "Cada fenda possui largura e também produz difração. O padrão observado resulta da combinação entre a interferência das fendas e a distribuição de intensidade de cada abertura. Para uma fenda simples, certas direções apresentam cancelamento das contribuições de diferentes regiões da abertura. Diminuir a largura tende a alargar o máximo central. As fórmulas de posições na tela normalmente usam observação distante e pe…"
    },
    {
     "titulo": "Polarização seleciona direções do campo",
     "resumo": "A polarização descreve a orientação da oscilação do campo elétrico da luz. Um polarizador ideal transmite uma componente do campo e reduz a intensidade conforme o ângulo com sua direção de transmissão. A possibilidade de polarização evidencia o caráter transversal das ondas eletromagnéticas. A lei de Malus se aplica a luz linearmente polarizada incidente em um analisador ideal; luz não polarizada atravessando o prim…"
    }
   ],
   "relacoes": [
    "d sen θ = mλ; a sen θ_min = mλ, m ≠ 0; I = I₀cos²φ"
   ],
   "erroComum": "No modo Young, o controle geométrico representa a distância entre duas fendas; no modo difração, representa a largura de uma única fenda. Identifique o modo antes de interpretar o mínimo ou a distância entre máximos."
  }
 },
 {
  "id": "t_197",
  "materia": "Física",
  "modulo": "Termodinâmica e óptica avançadas",
  "nivel": "Avançado (ITA/IME)",
  "numero": 76,
  "titulo": "Sistemas ópticos compostos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Forme uma imagem com duas lentes convergentes separadas.",
   "ideia": "A imagem da primeira lente funciona como objeto real ou virtual para a segunda. É necessário respeitar sinais e verificar situações focais singulares.",
   "formula": "1/f₁=1/p₁+1/q₁; p₂=d−q₁; 1/f₂=1/p₂+1/q₂",
   "hipoteses": "Lentes delgadas paraxiais, eixo comum; sem aberrações. Casos singulares são identificados explicitamente.",
   "controles": [
    {
     "key": "f1",
     "rotulo": "Foco da lente 1",
     "min": 5,
     "max": 20,
     "passo": 1,
     "padrao": 10,
     "unidade": "cm"
    },
    {
     "key": "f2",
     "rotulo": "Foco da lente 2",
     "min": 5,
     "max": 20,
     "passo": 1,
     "padrao": 15,
     "unidade": "cm"
    },
    {
     "key": "p",
     "rotulo": "Objeto à esquerda da lente 1",
     "min": 5,
     "max": 60,
     "passo": 1,
     "padrao": 30,
     "unidade": "cm"
    },
    {
     "key": "d",
     "rotulo": "Separação das lentes",
     "min": 5,
     "max": 60,
     "passo": 1,
     "padrao": 25,
     "unidade": "cm"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Imagem após lente 2",
      "value": -30.000000000000032,
      "unit": "cm"
     },
     {
      "label": "Imagem da lente 1",
      "value": 14.999999999999996,
      "unit": "cm"
     },
     {
      "label": "Objeto para lente 2",
      "value": 10.000000000000004,
      "unit": "cm"
     },
     {
      "label": "Ampliação total",
      "value": -1.5000000000000007,
      "unit": ""
     }
    ],
    "explanation": "p₂ negativo significa objeto virtual para a segunda lente. Coordenadas medidas de cada lente, não da origem global."
   },
   "desafio": {
    "question": "A imagem real da primeira lente, se situada além da segunda lente, é para a segunda um objeto:",
    "options": [
     "Virtual",
     "Sempre real",
     "No infinito obrigatoriamente"
    ],
    "answer": 0,
    "explanation": "Os raios que chegam à segunda lente convergiriam num ponto após ela."
   }
  },
  "teoria": {
   "abertura": "Um sistema óptico composto reúne lentes ou espelhos em uma sequência.",
   "objetivos": [
    "Combinar ampliações sucessivas",
    "Resolver sistema de duas lentes"
   ],
   "prerequisitos": [
    "t_159",
    "t_161"
   ],
   "secoes": [
    {
     "titulo": "A imagem de um elemento serve ao seguinte",
     "resumo": "Um sistema óptico composto reúne lentes ou espelhos em uma sequência. A primeira etapa produz uma imagem que funciona como objeto para a próxima. Esse objeto intermediário pode ser real ou virtual conforme os raios chegam ao segundo elemento divergindo de um ponto ou convergindo para ele. A análise deve seguir a direção efetiva de propagação da luz, mantendo as distâncias orientadas e as convenções de sinais de cada…"
    },
    {
     "titulo": "Resolver por etapas e transportar a referência",
     "resumo": "Após calcular a posição da primeira imagem em relação ao primeiro elemento, é necessário convertê-la para a referência do segundo. A separação entre os elementos participa dessa conversão. Aplicar diretamente a mesma distância de objeto em ambas as equações ignora a geometria. As ampliações lineares sucessivas se multiplicam, permitindo avaliar a orientação final e o tamanho da imagem. Uma inversão em cada etapa pod…"
    },
    {
     "titulo": "Lentes em contato e separadas não são iguais",
     "resumo": "Lentes delgadas em contato podem ser representadas por uma vergência equivalente igual à soma das vergências, sob as condições paraxiais usuais. Quando estão separadas, a distância entre elas modifica a equivalência e a posição dos planos principais. Casos em que raios emergem paralelos exigem tratar objeto ou imagem no infinito, evitando divisões por zero. Sistemas reais podem ser projetados para reduzir aberrações…"
    }
   ],
   "relacoes": [
    "A_total = A₁A₂; V_eq = V₁ + V₂ para lentes delgadas em contato"
   ],
   "erroComum": "A segunda lente tem sua própria origem. Primeiro localize a imagem intermediária em relação à primeira lente; depois subtraia essa posição da separação entre lentes para obter p₂, preservando seu sinal."
  }
 }
]
```
