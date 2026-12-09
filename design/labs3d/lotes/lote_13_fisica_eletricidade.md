# Lote 13 de 43: Física, Eletricidade

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (3):
- `t_174`: Geradores, receptores e circuitos
- `t_175`: Leis de Kirchhoff
- `t_176`: Potência elétrica e consumo de energia

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_13_fisica_eletricidade.js` (as cenas 3D);
2. ```json com o arquivo `lote_13_fisica_eletricidade.json` (o conteúdo de apoio).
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
  "id": "t_174",
  "materia": "Física",
  "modulo": "Eletricidade",
  "nivel": "Básico (Ensino Médio)",
  "numero": 53,
  "titulo": "Geradores, receptores e circuitos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Inclua resistência interna e força contraeletromotriz em um circuito.",
   "ideia": "Geradores convertem outra energia em elétrica; receptores como motores têm força contraeletromotriz. Resistências internas dissipam energia.",
   "formula": "I=(ε_g−ε_r)/(R+r); U_g=ε_g−rI",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "Eg",
     "rotulo": "Força eletromotriz do gerador",
     "min": 6,
     "max": 24,
     "passo": 1,
     "padrao": 12,
     "unidade": "V"
    },
    {
     "key": "Er",
     "rotulo": "Força contraeletromotriz",
     "min": 0,
     "max": 5,
     "passo": 0.5,
     "padrao": 3,
     "unidade": "V"
    },
    {
     "key": "R",
     "rotulo": "Resistência externa",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "Ω"
    },
    {
     "key": "ri",
     "rotulo": "Resistência interna total",
     "min": 0.1,
     "max": 5,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "Ω"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Corrente",
      "value": 1.5,
      "unit": "A"
     },
     {
      "label": "Potência convertida pelo receptor",
      "value": 4.5,
      "unit": "W"
     },
     {
      "label": "Potência dissipada nas resistências",
      "value": 13.5,
      "unit": "W"
     },
     {
      "label": "Potência fornecida pelo gerador",
      "value": 18,
      "unit": "W"
     }
    ],
    "explanation": "ε_g>ε_r no domínio; a soma das potências convertida e dissipada iguala a potência do gerador."
   },
   "desafio": {
    "question": "A força contraeletromotriz de um motor idealizado, com alimentação e resistências fixas:",
    "options": [
     "Aumenta sempre a corrente",
     "Reduz a corrente ao aumentar",
     "É igual à resistência interna"
    ],
    "answer": 1,
    "explanation": "A tensão líquida que dirige a corrente é ε_g−ε_r."
   }
  },
  "teoria": {
   "abertura": "Um gerador fornece energia elétrica ao circuito convertendo outra forma de energia.",
   "objetivos": [
    "Interpretar tensão terminal",
    "Resolver malha gerador-receptor"
   ],
   "prerequisitos": [
    "t_172",
    "t_173"
   ],
   "secoes": [
    {
     "titulo": "Fontes e receptores transformam energia",
     "resumo": "Um gerador fornece energia elétrica ao circuito convertendo outra forma de energia. Sua força eletromotriz mede energia fornecida por unidade de carga e tem unidade de tensão, apesar do nome. Um receptor, como um motor em funcionamento, converte parte da energia elétrica em outra forma útil. Resistências internas dissipam energia e fazem a tensão nos terminais diferir da força eletromotriz ou da força contraeletromo…"
    },
    {
     "titulo": "A tensão terminal depende da corrente",
     "resumo": "No modelo de gerador real em fornecimento, a queda interna cresce com a corrente e reduz a tensão disponível na carga externa. Para um receptor, a tensão aplicada precisa sustentar a força contraeletromotriz e a queda resistiva interna. O balanço de potências é obtido multiplicando as equações de tensão pela corrente. Uma bateria não possui o mesmo comportamento em descarga e em carga: o sentido do fluxo de energia …"
    },
    {
     "titulo": "Máxima potência não é máximo rendimento",
     "resumo": "A carga que recebe a maior potência de um gerador com resistência interna não é necessariamente aquela que produz o maior rendimento de transferência. No modelo resistivo simples, a potência máxima na carga ocorre quando sua resistência iguala a interna, mas metade da potência convertida é dissipada internamente nesse ponto. O resultado depende de força eletromotriz e resistência interna constantes. Corrente de curt…"
    }
   ],
   "relacoes": [
    "V_gerador = ε − rI; V_receptor = ε′ + r′I"
   ],
   "erroComum": "Apesar do nome, a força eletromotriz é medida em volts e expressa energia por carga. Na equação da malha, ela se combina com diferenças de potencial, não com forças mecânicas."
  }
 },
 {
  "id": "t_175",
  "materia": "Física",
  "modulo": "Eletricidade",
  "nivel": "Básico (Ensino Médio)",
  "numero": 54,
  "titulo": "Leis de Kirchhoff",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Resolva o potencial de um nó conectado a três ramos.",
   "ideia": "A lei dos nós expressa conservação de carga; a lei das malhas expressa conservação de energia no circuito estacionário. Um resistor de 10 Ω liga o nó ao potencial zero.",
   "formula": "(V₁−V_n)/R₁+(V₂−V_n)/R₂=V_n/10",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "V1",
     "rotulo": "Fonte do ramo 1",
     "min": 0,
     "max": 24,
     "passo": 1,
     "padrao": 12,
     "unidade": "V"
    },
    {
     "key": "V2",
     "rotulo": "Fonte do ramo 2",
     "min": 0,
     "max": 24,
     "passo": 1,
     "padrao": 6,
     "unidade": "V"
    },
    {
     "key": "R1",
     "rotulo": "Resistor do ramo 1",
     "min": 1,
     "max": 30,
     "passo": 1,
     "padrao": 10,
     "unidade": "Ω"
    },
    {
     "key": "R2",
     "rotulo": "Resistor do ramo 2",
     "min": 1,
     "max": 30,
     "passo": 1,
     "padrao": 20,
     "unidade": "Ω"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Potencial do nó",
      "value": 6,
      "unit": "V"
     },
     {
      "label": "Corrente entrando pelo ramo 1",
      "value": 0.6,
      "unit": "A"
     },
     {
      "label": "Corrente entrando pelo ramo 2",
      "value": 0,
      "unit": "A"
     },
     {
      "label": "Corrente saindo pelo resistor de 10 Ω",
      "value": 0.6,
      "unit": "A"
     }
    ],
    "explanation": "Corrente negativa indica sentido oposto ao escolhido. I₁+I₂−I₃≈0 verifica a conservação de carga."
   },
   "desafio": {
    "question": "A soma algébrica de correntes num nó em regime estacionário é:",
    "options": [
     "A tensão da fonte",
     "Sempre positiva",
     "Zero"
    ],
    "answer": 2,
    "explanation": "Sem acúmulo de carga, entradas e saídas se equilibram."
   }
  },
  "teoria": {
   "abertura": "A lei dos nós de Kirchhoff expressa que a carga não se acumula indefinidamente em uma junção no regime considerado.",
   "objetivos": [
    "Interpretar sinal da corrente",
    "Aplicar conservação de carga"
   ],
   "prerequisitos": [
    "t_172",
    "t_173"
   ],
   "secoes": [
    {
     "titulo": "Conservação de carga em um nó",
     "resumo": "A lei dos nós de Kirchhoff expressa que a carga não se acumula indefinidamente em uma junção no regime considerado. A soma das correntes que chegam iguala a soma das correntes que saem. Os sentidos iniciais podem ser escolhidos por conveniência; uma solução negativa indica que a corrente real aponta no sentido oposto ao assumido. A lei não exige conhecer previamente todas as direções, mas exige manter os sinais coer…"
    },
    {
     "titulo": "Balanço de tensões em uma malha",
     "resumo": "Ao percorrer uma malha fechada em um circuito concentrado, a soma algébrica das diferenças de potencial é nula, incluindo fontes e quedas nos componentes. A travessia de um resistor no sentido da corrente representa queda de potencial. Em uma fonte, o sinal depende de atravessar seus terminais do negativo para o positivo ou no sentido contrário. Escolher um sentido de percurso diferente muda os sinais de todos os te…"
    },
    {
     "titulo": "Equações independentes e limites do modelo",
     "resumo": "Nem toda equação de nó ou malha acrescenta informação nova; algumas podem ser combinações das demais. A resolução deve usar um conjunto independente e depois verificar conservação de carga e energia. Circuitos com fluxo magnético variável exigem incluir a força eletromotriz induzida, em vez de aplicar ingenuamente uma soma de potenciais eletrostáticos. O modelo concentrado também pressupõe que efeitos de propagação …"
    }
   ],
   "relacoes": [
    "ΣI_entrada = ΣI_saída; ΣΔV_malha = 0"
   ],
   "erroComum": "O sinal negativo informa oposição ao sentido de referência escolhido. Mantenha a convenção nas equações e interprete o resultado; não troque sinais no meio da solução para forçar todos os valores a positivos."
  }
 },
 {
  "id": "t_176",
  "materia": "Física",
  "modulo": "Eletricidade",
  "nivel": "Básico (Ensino Médio)",
  "numero": 55,
  "titulo": "Potência elétrica e consumo de energia",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Estime consumo elétrico a partir de potência, tempo e dias.",
   "ideia": "Potência mede a taxa de uso de energia. kWh é unidade de energia; não deve ser confundida com potência em kW.",
   "formula": "E=P·t; custo=E·tarifa",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "P",
     "rotulo": "Potência do aparelho",
     "min": 100,
     "max": 5000,
     "passo": 100,
     "padrao": 1000,
     "unidade": "W"
    },
    {
     "key": "hours",
     "rotulo": "Uso diário",
     "min": 0.5,
     "max": 12,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "h/dia"
    },
    {
     "key": "days",
     "rotulo": "Número de dias",
     "min": 1,
     "max": 30,
     "passo": 1,
     "padrao": 30,
     "unidade": "dias"
    },
    {
     "key": "tariff",
     "rotulo": "Tarifa hipotética",
     "min": 0.2,
     "max": 2,
     "passo": 0.05,
     "padrao": 1,
     "unidade": "R$/kWh"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Energia consumida",
      "value": 60,
      "unit": "kWh"
     },
     {
      "label": "Custo hipotético",
      "value": 60,
      "unit": "R$"
     },
     {
      "label": "Energia em megajoules",
      "value": 216,
      "unit": "MJ"
     }
    ],
    "explanation": "Tarifa é parâmetro didático, sem tributos, bandeiras ou valores de distribuidoras."
   },
   "desafio": {
    "question": "Um aparelho de 1 kW ligado por 2 h consome:",
    "options": [
     "2 kWh",
     "0,5 kW",
     "2 kW/h"
    ],
    "answer": 0,
    "explanation": "Energia é potência vezes tempo."
   }
  },
  "teoria": {
   "abertura": "A potência transferida a um componente é o produto de sua diferença de potencial pela corrente, com uma convenção de sinais que identifica absorção ou fornecimento.",
   "objetivos": [
    "Comparar consumo por duração",
    "Estimar consumo e custo"
   ],
   "prerequisitos": [
    "t_143",
    "t_172"
   ],
   "secoes": [
    {
     "titulo": "Potência elétrica liga tensão e corrente",
     "resumo": "A potência transferida a um componente é o produto de sua diferença de potencial pela corrente, com uma convenção de sinais que identifica absorção ou fornecimento. Em um resistor, a potência absorvida pode ser expressa também em função da resistência e da corrente ou da tensão. As formas alternativas são equivalentes quando a relação do resistor é válida. Escolher qual usar depende da grandeza mantida constante: au…"
    },
    {
     "titulo": "Consumo é energia acumulada no tempo",
     "resumo": "A energia consumida corresponde à soma da potência ao longo da duração de uso. Potência constante permite multiplicação direta; potência variável exige dividir o uso em etapas ou integrar a curva. O quilowatt-hora é uma unidade de energia, não de potência. Um aparelho de potência maior pode consumir menos energia que outro se ficar ligado por tempo suficientemente menor. Comparações precisam considerar ciclos de fun…"
    },
    {
     "titulo": "Unidades e custos de um exemplo",
     "resumo": "Um quilowatt-hora corresponde à energia de uma potência de mil watts mantida durante uma hora. Converter para joules exige transformar horas em segundos. O custo calculado multiplicando energia por tarifa é uma estimativa sob uma regra de cobrança simplificada; tarifas reais podem incluir outras parcelas. Em corrente alternada, o produto de tensão e corrente eficazes representa potência aparente, e a potência média …"
    }
   ],
   "relacoes": [
    "P = VI = RI² = V²/R; E = PΔt; 1 kWh = 3,6×10⁶ J"
   ],
   "erroComum": "Quilowatt mede potência; quilowatt-hora mede energia. Uma conta de consumo precisa incluir duração de funcionamento. Confira também se os watts foram divididos por 1000 antes de multiplicar pelas horas."
  }
 }
]
```
