# Lote 25 de 43: Química, Físico-química

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (2):
- `t_230`: Eletroquímica: eletrólise e Faraday
- `t_231`: Radioatividade

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_25_quimica_fisico_quimica.js` (as cenas 3D);
2. ```json com o arquivo `lote_25_quimica_fisico_quimica.json` (o conteúdo de apoio).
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
  "id": "t_230",
  "materia": "Química",
  "modulo": "Físico-química",
  "nivel": "Básico (Ensino Médio)",
  "numero": 24,
  "titulo": "Eletroquímica: eletrólise e Faraday",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Calcule a deposição metálica a partir da carga elétrica.",
   "ideia": "Na eletrólise, uma fonte força uma reação. A carga transferida equivale a mols de elétrons; o número estequiométrico de elétrons define a massa depositada.",
   "formula": "Q=It; n_e=Q/F; m=MIt/(zF)",
   "hipoteses": "Deposição ideal de Cu²⁺ ou Ag⁺, sem reações competitivas; a eficiência é explicitamente ajustável.",
   "controles": [
    {
     "key": "metal",
     "rotulo": "Íon reduzido",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Cu²⁺ → Cu"
      },
      {
       "value": "1",
       "rotulo": "Ag⁺ → Ag"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "i",
     "rotulo": "Corrente",
     "min": 0,
     "max": 5,
     "passo": 0.1,
     "padrao": 2,
     "unidade": "A"
    },
    {
     "key": "t",
     "rotulo": "Tempo",
     "min": 0,
     "max": 120,
     "passo": 1,
     "padrao": 30,
     "unidade": "min"
    },
    {
     "key": "eta",
     "rotulo": "Eficiência de corrente",
     "min": 10,
     "max": 100,
     "passo": 5,
     "padrao": 100,
     "unidade": "%"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Massa depositada",
      "value": 1.1854941832789745,
      "unit": "g"
     },
     {
      "label": "Carga",
      "value": 3600,
      "unit": "C"
     },
     {
      "label": "Mols de elétrons",
      "value": 0.03731137076382383,
      "unit": "mol"
     }
    ],
    "explanation": "Uma mesma carga deposita massas diferentes conforme massa molar e número de elétrons por íon. Eficiência menor indica carga consumida em outros processos."
   },
   "desafio": {
    "question": "Para depositar 1 mol de Cu a partir de Cu²⁺, quantos mols de elétrons são necessários?",
    "options": [
     "0,5",
     "1",
     "2"
    ],
    "answer": 2,
    "explanation": "Cu²⁺ + 2e⁻ → Cu requer dois elétrons por íon."
   }
  },
  "teoria": {
   "abertura": "Na eletrólise, uma fonte elétrica força uma transformação que não ocorreria espontaneamente naquela direção nas condições consideradas.",
   "objetivos": [
    "Relacionar corrente e tempo à quantidade de produto",
    "Distinguir eletrólise aquosa, ígnea e eficiência de corrente"
   ],
   "prerequisitos": [
    "t_217",
    "t_218"
   ],
   "secoes": [
    {
     "titulo": "Energia externa sustenta uma transformação",
     "resumo": "Na eletrólise, uma fonte elétrica força uma transformação que não ocorreria espontaneamente naquela direção nas condições consideradas. Oxidação continua ocorrendo no ânodo e redução no cátodo. Na célula eletrolítica, o ânodo é associado ao terminal positivo da fonte e o cátodo ao negativo. Íons e elétrons participam de trajetos diferentes: íons se movem no eletrólito, enquanto o circuito externo conduz elétrons. As…"
    },
    {
     "titulo": "A carga mede a transferência de elétrons",
     "resumo": "A carga transportada é o produto da corrente pelo tempo quando a corrente é constante. Dividindo a carga pela constante de Faraday, obtém-se a quantidade de matéria de elétrons. A semirreação balanceada relaciona essa quantidade à quantidade de produto: depositar um mol de íons de carga +2 exige dois mols de elétrons. Essa contabilidade liga a medida elétrica à massa depositada ou ao volume de gás produzido, nas con…"
    },
    {
     "titulo": "Produtos reais dependem de competição",
     "resumo": "Em eletrólise aquosa, água e íons podem competir nos eletrodos; portanto, a simples presença de um cátion não garante sua deposição metálica. Potenciais, sobretensão, concentração e natureza do eletrodo influenciam o resultado. A eficiência de corrente expressa a fração da carga usada na reação desejada. Uma massa teórica calculada por Faraday pressupõe eficiência total; processos reais podem exigir um fator menor. …"
    }
   ],
   "relacoes": [
    "m = ηMIt/(zF)"
   ],
   "erroComum": "Ampere equivale a coulomb por segundo. Se o controle mostra minutos, converta o tempo antes de multiplicar; omitir esse passo reduz a carga e a massa calculadas por um fator sessenta."
  }
 },
 {
  "id": "t_231",
  "materia": "Química",
  "modulo": "Físico-química",
  "nivel": "Básico (Ensino Médio)",
  "numero": 25,
  "titulo": "Radioatividade",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Acompanhe a redução esperada de núcleos radioativos ao longo de meias-vidas.",
   "ideia": "Decaimento individual é aleatório; em grande população a quantidade esperada decai exponencialmente. Meia-vida é característica do radionuclídeo em condições usuais.",
   "formula": "N=N₀·2^(−t/t₁/₂); A=λN; λ=ln2/t₁/₂",
   "hipoteses": "Modelo de um radionuclídeo sem produção adicional. Unidades abstratas de núcleos para visualização; não é cálculo de exposição.",
   "controles": [
    {
     "key": "n",
     "rotulo": "Núcleos iniciais (escala)",
     "min": 100,
     "max": 1000,
     "passo": 50,
     "padrao": 800,
     "unidade": ""
    },
    {
     "key": "half",
     "rotulo": "Meia-vida",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "anos"
    },
    {
     "key": "t",
     "rotulo": "Tempo",
     "min": 0,
     "max": 50,
     "passo": 1,
     "padrao": 10,
     "unidade": "anos"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Núcleos esperados restantes",
      "value": 200,
      "unit": ""
     },
     {
      "label": "Fração restante",
      "value": 25,
      "unit": "%"
     },
     {
      "label": "Meias-vidas transcorridas",
      "value": 2,
      "unit": ""
     }
    ],
    "explanation": "A cada 5 anos, a quantidade esperada restante cai à metade; não se elimina uma quantidade fixa em cada intervalo.",
    "bars": [
     {
      "label": "Restantes",
      "value": 200,
      "unit": "unidades"
     },
     {
      "label": "Decaídos",
      "value": 600,
      "unit": "unidades"
     }
    ]
   },
   "desafio": {
    "question": "Após três meias-vidas, qual fração esperada permanece?",
    "options": [
     "1/8",
     "1/3",
     "1/6"
    ],
    "answer": 0,
    "explanation": "A fração é (1/2)³=1/8."
   }
  },
  "teoria": {
   "abertura": "Radioatividade é a transformação espontânea de núcleos instáveis, acompanhada de emissão de partículas ou radiação eletromagnética.",
   "objetivos": [
    "Balancear transformações nucleares simples",
    "Interpretar meia-vida e atividade sem confundir massa total e radionuclídeo"
   ],
   "prerequisitos": [
    "t_209"
   ],
   "secoes": [
    {
     "titulo": "Radioatividade transforma núcleos instáveis",
     "resumo": "Radioatividade é a transformação espontânea de núcleos instáveis, acompanhada de emissão de partículas ou radiação eletromagnética. Na emissão alfa, o núcleo perde dois prótons e dois nêutrons; na emissão beta menos, um nêutron se converte em próton com emissão de elétron e antineutrino. Na emissão gama, há liberação de energia sem mudança de Z ou A. Essas transformações nucleares diferem das reações químicas usuais…"
    },
    {
     "titulo": "Meia-vida descreve uma população estatística",
     "resumo": "A meia-vida é o tempo necessário para que a quantidade de núcleos de um radionuclídeo caia à metade em um modelo de decaimento simples. Depois de duas meias-vidas, resta um quarto; depois de três, um oitavo. O processo é probabilístico para cada núcleo, mas uma amostra macroscópica apresenta comportamento previsível. A atividade mede o número esperado de desintegrações por unidade de tempo e é proporcional à quantid…"
    },
    {
     "titulo": "Conservar números e interpretar riscos corretamente",
     "resumo": "Equações nucleares devem conservar carga e número de núcleons, incluindo todas as partículas representadas. Poder de penetração, capacidade de ionização e efeito biológico não são sinônimos; dependem da radiação, energia, material e exposição. Irradiar uma amostra não é o mesmo que contaminá-la com material radioativo. Exercícios de meia-vida também precisam distinguir a quantidade do radionuclídeo original da massa…"
    }
   ],
   "relacoes": [
    "N(t) = N₀·2^(−t/t½)"
   ],
   "erroComum": "Se uma população passa de 800 para 400, a próxima meia-vida retira metade de 400, não mais 400. Reaplique a fração ao valor restante para evitar prever desaparecimento completo em dois intervalos."
  }
 }
]
```
