# Lote 06 de 43: Física, Energia e quantidade de movimento

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_140`: Trabalho de uma força
- `t_141`: Energia cinética e potencial
- `t_142`: Conservação da energia mecânica
- `t_143`: Potência e rendimento
- `t_144`: Impulso e quantidade de movimento
- `t_145`: Colisões elásticas e inelásticas

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_06_fisica_energia_e_quantidade_de_movimento.js` (as cenas 3D);
2. ```json com o arquivo `lote_06_fisica_energia_e_quantidade_de_movimento.json` (o conteúdo de apoio).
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
  "id": "t_140",
  "materia": "Física",
  "modulo": "Energia e quantidade de movimento",
  "nivel": "Básico (Ensino Médio)",
  "numero": 19,
  "titulo": "Trabalho de uma força",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Gire uma força em relação ao deslocamento e acompanhe seu trabalho.",
   "ideia": "Só a componente da força paralela ao deslocamento realiza trabalho. Uma força perpendicular faz trabalho nulo, e uma oposta faz trabalho negativo.",
   "formula": "W=Fd cos θ",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "F",
     "rotulo": "Força",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 20,
     "unidade": "N"
    },
    {
     "key": "d",
     "rotulo": "Deslocamento",
     "min": 0,
     "max": 10,
     "passo": 0.5,
     "padrao": 5,
     "unidade": "m"
    },
    {
     "key": "theta",
     "rotulo": "Ângulo força-deslocamento",
     "min": 0,
     "max": 180,
     "passo": 5,
     "padrao": 60,
     "unidade": "°"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Trabalho",
      "value": 50.000000000000014,
      "unit": "J"
     },
     {
      "label": "Componente paralela",
      "value": 10.000000000000002,
      "unit": "N"
     }
    ],
    "explanation": "A força transfere energia ao movimento por trabalho positivo."
   },
   "desafio": {
    "question": "Uma força perpendicular ao deslocamento realiza trabalho:",
    "options": [
     "Nulo",
     "Máximo positivo",
     "Máximo negativo"
    ],
    "answer": 0,
    "explanation": "cos 90°=0."
   }
  },
  "teoria": {
   "abertura": "O trabalho de uma força mede uma transferência de energia associada ao deslocamento do ponto onde a força atua.",
   "objetivos": [
    "Interpretar área orientada no gráfico de força",
    "Calcular trabalho de força oblíqua"
   ],
   "prerequisitos": [
    "t_124",
    "t_132"
   ],
   "secoes": [
    {
     "titulo": "Transferência de energia pelo deslocamento",
     "resumo": "O trabalho de uma força mede uma transferência de energia associada ao deslocamento do ponto onde a força atua. Ele depende da componente da força paralela ao deslocamento. Uma força perpendicular pode mudar a direção da velocidade sem realizar trabalho sobre o corpo. O trabalho é uma grandeza escalar com sinal: positivo quando a força favorece o deslocamento, negativo quando se opõe a ele e nulo quando não há compo…"
    },
    {
     "titulo": "Área sob a força e forças variáveis",
     "resumo": "Para força constante e deslocamento retilíneo, o trabalho é um produto escalar. Quando a força varia, divide-se o percurso em pequenos trechos e somam-se as contribuições, o que leva à integral ao longo do caminho. Em uma dimensão, essa soma corresponde à área algébrica sob o gráfico força por posição. Não se deve substituir uma força variável por seu valor final, pois isso ignora como ela atuou durante as partes an…"
    },
    {
     "titulo": "Trabalho resultante e energia cinética",
     "resumo": "Somar os trabalhos de todas as forças fornece a variação da energia cinética. Essa relação não exige que cada força seja constante. Um trabalho resultante nulo significa energia cinética final igual à inicial, sem implicar que nenhuma força atuou ou que a velocidade manteve sempre a mesma direção. O cálculo do trabalho depende do referencial, assim como a energia cinética. Em problemas de corpos extensos, o deslocam…"
    }
   ],
   "relacoes": [
    "W = Fd cos θ; W_resultante = ΔK"
   ],
   "erroComum": "Multiplicar apenas força e distância supõe alinhamento no mesmo sentido. Antes de calcular, projete a força na direção do deslocamento; ângulos obtusos produzem trabalho negativo."
  }
 },
 {
  "id": "t_141",
  "materia": "Física",
  "modulo": "Energia e quantidade de movimento",
  "nivel": "Básico (Ensino Médio)",
  "numero": 20,
  "titulo": "Energia cinética e potencial",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare energia cinética, gravitacional e elástica de um corpo.",
   "ideia": "A energia cinética depende da velocidade; potenciais dependem da posição relativa a uma referência e da configuração das interações.",
   "formula": "K=mv²/2; U_g=mgh; U_e=kx²/2",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mass",
     "rotulo": "Massa",
     "min": 1,
     "max": 10,
     "passo": 1,
     "padrao": 2,
     "unidade": "kg"
    },
    {
     "key": "v",
     "rotulo": "Velocidade",
     "min": 0,
     "max": 15,
     "passo": 0.5,
     "padrao": 4,
     "unidade": "m/s"
    },
    {
     "key": "height",
     "rotulo": "Altura",
     "min": 0,
     "max": 10,
     "passo": 0.5,
     "padrao": 3,
     "unidade": "m"
    },
    {
     "key": "x",
     "rotulo": "Deformação da mola (k=100 N/m)",
     "min": 0,
     "max": 1,
     "passo": 0.05,
     "padrao": 0.2,
     "unidade": "m"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Energia mecânica total",
      "value": 76.86,
      "unit": "J"
     },
     {
      "label": "Cinética",
      "value": 16,
      "unit": "J"
     },
     {
      "label": "Potencial gravitacional",
      "value": 58.86,
      "unit": "J"
     },
     {
      "label": "Potencial elástica",
      "value": 2,
      "unit": "J"
     }
    ],
    "explanation": "A referência de U_g é a altura zero; as três parcelas podem coexistir no sistema ideal.",
    "bars": [
     {
      "label": "Cinética",
      "value": 16,
      "unit": "J"
     },
     {
      "label": "Gravitacional",
      "value": 58.86,
      "unit": "J"
     },
     {
      "label": "Elástica",
      "value": 2,
      "unit": "J"
     }
    ]
   },
   "desafio": {
    "question": "Mantendo a massa fixa, dobrar a velocidade faz K:",
    "options": [
     "Dobrar",
     "Quadruplicar",
     "Diminuir"
    ],
    "answer": 1,
    "explanation": "K depende de v²."
   }
  },
  "teoria": {
   "abertura": "A energia cinética está associada ao movimento.",
   "objetivos": [
    "Interpretar referência de energia potencial",
    "Somar parcelas de energia"
   ],
   "prerequisitos": [
    "t_140"
   ],
   "secoes": [
    {
     "titulo": "Energia cinética e escolha do referencial",
     "resumo": "A energia cinética está associada ao movimento. Para uma partícula de massa constante em velocidades não relativísticas, ela depende da massa e do quadrado da rapidez. Dobrar a rapidez quadruplica essa energia, mantendo a massa. Como a velocidade depende do referencial, a energia cinética também depende dele. O sinal da velocidade não afeta seu valor: movimentos opostos com a mesma rapidez possuem a mesma energia ci…"
    },
    {
     "titulo": "Energia potencial pertence à interação",
     "resumo": "A energia potencial descreve uma configuração de um sistema sujeito a forças conservativas. Perto da superfície terrestre, sua variação gravitacional depende da diferença de altura. Para uma mola ideal, depende do quadrado da deformação. O nível de energia potencial zero pode ser escolhido por conveniência; são as diferenças que participam do balanço energético. A força gravitacional ou elástica pode realizar trabal…"
    },
    {
     "titulo": "Distinguir energia do sistema e de suas partes",
     "resumo": "Ao dizer que um corpo possui energia potencial gravitacional, usamos uma abreviação para a energia da interação entre ele e a Terra. Essa distinção ajuda a escolher as fronteiras do sistema e evitar dupla contagem de trabalho e energia potencial. A expressão mgh supõe campo aproximadamente uniforme; em grandes distâncias, usa-se a forma gravitacional que varia com o inverso da separação. Energia cinética e potencial…"
    }
   ],
   "relacoes": [
    "K = mv²/2; U_g = mgh; U_el = kx²/2"
   ],
   "erroComum": "Uma energia potencial negativa pode surgir da origem de alturas escolhida e não representa erro. O que determina a transferência entre dois estados é a diferença de energia, com a mesma referência."
  }
 },
 {
  "id": "t_142",
  "materia": "Física",
  "modulo": "Energia e quantidade de movimento",
  "nivel": "Básico (Ensino Médio)",
  "numero": 21,
  "titulo": "Conservação da energia mecânica",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Transforme energia potencial em cinética e compare com dissipação.",
   "ideia": "A energia mecânica permanece constante quando só forças conservativas realizam trabalho. Havendo dissipação, a energia total se conserva, mas parte deixa de ser mecânica.",
   "formula": "K=mg(h₀−h)(1−d); E_diss=mg(h₀−h)d",
   "hipoteses": "Parte do repouso; g=9,81 m/s²; dissipação representada por fração parametrizada da energia potencial liberada.",
   "controles": [
    {
     "key": "h0",
     "rotulo": "Altura de partida",
     "min": 1,
     "max": 30,
     "passo": 1,
     "padrao": 10,
     "unidade": "m"
    },
    {
     "key": "fraction",
     "rotulo": "Altura restante / inicial",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "%"
    },
    {
     "key": "diss",
     "rotulo": "Fração dissipada da energia liberada",
     "min": 0,
     "max": 80,
     "passo": 5,
     "padrao": 0,
     "unidade": "%"
    },
    {
     "key": "mass",
     "rotulo": "Massa",
     "min": 1,
     "max": 10,
     "passo": 1,
     "padrao": 2,
     "unidade": "kg"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Velocidade",
      "value": 9.904544411531507,
      "unit": "m/s"
     },
     {
      "label": "Energia mecânica",
      "value": 196.20000000000002,
      "unit": "J"
     },
     {
      "label": "Energia dissipada",
      "value": 0,
      "unit": "J"
     }
    ],
    "explanation": "O parâmetro dissipação é uma fração de energia, não um coeficiente de atrito. Energia mecânica + dissipada = energia inicial.",
    "bars": [
     {
      "label": "Cinética",
      "value": 98.10000000000001,
      "unit": "J"
     },
     {
      "label": "Potencial",
      "value": 98.10000000000001,
      "unit": "J"
     },
     {
      "label": "Dissipada",
      "value": 0,
      "unit": "J"
     }
    ]
   },
   "desafio": {
    "question": "Com dissipação por atrito, a energia mecânica:",
    "options": [
     "Sempre cresce",
     "Permanece obrigatoriamente constante",
     "Diminui, convertendo-se em outras formas"
    ],
    "answer": 2,
    "explanation": "A conservação da energia total não implica conservação da energia mecânica."
   }
  },
  "teoria": {
   "abertura": "A energia mecânica reúne a energia cinética e as energias potenciais relevantes do sistema.",
   "objetivos": [
    "Escolher o sistema para conservação",
    "Aplicar balanço com dissipação"
   ],
   "prerequisitos": [
    "t_140",
    "t_141"
   ],
   "secoes": [
    {
     "titulo": "Energia mecânica como soma de parcelas",
     "resumo": "A energia mecânica reúne a energia cinética e as energias potenciais relevantes do sistema. Quando somente forças conservativas realizam trabalho, essa soma permanece constante. Uma parcela pode diminuir enquanto outra aumenta: em uma queda ideal, a energia potencial gravitacional se transforma em cinética. A conservação não significa que velocidade e altura permaneçam iguais; significa que suas mudanças obedecem a …"
    },
    {
     "titulo": "Montar um balanço entre dois estados",
     "resumo": "Escolha o sistema e descreva um estado inicial e um final. Identifique a rapidez, a altura e as deformações presentes em cada estado. Depois, escreva a energia mecânica de cada um e compare os valores. Essa estratégia dispensa conhecer toda a trajetória quando o trabalho conservativo depende apenas dos extremos. Uma energia potencial de referência nula deve ser usada de forma consistente nos dois estados. Termos aus…"
    },
    {
     "titulo": "O papel das forças não conservativas",
     "resumo": "Se atrito, motores ou outras ações transferem energia mecânica, o balanço deve incluir seu trabalho. Energia mecânica pode diminuir sem que a energia total desapareça: ela pode ser convertida em energia interna, deformação ou som. Também pode aumentar quando um agente externo fornece energia ao sistema. A normal não realiza trabalho em certas situações ideais, mas isso precisa ser verificado pelo deslocamento do pon…"
    }
   ],
   "relacoes": [
    "E_m = K + U; E_m,f − E_m,i = W_nc"
   ],
   "erroComum": "Uma fração dissipada precisa ter uma base definida. Neste modelo, ela incide sobre mg(h₀−h); aplicar a mesma porcentagem a mgh₀ altera indevidamente o balanço enquanto o corpo ainda está alto."
  }
 },
 {
  "id": "t_143",
  "materia": "Física",
  "modulo": "Energia e quantidade de movimento",
  "nivel": "Básico (Ensino Médio)",
  "numero": 22,
  "titulo": "Potência e rendimento",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Investigue trabalho útil, tempo e rendimento de uma máquina.",
   "ideia": "Potência é energia transferida por tempo. Rendimento compara energia útil à energia fornecida; perdas não significam desaparecimento de energia.",
   "formula": "P_útil=ηE_entrada/Δt",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "E",
     "rotulo": "Energia fornecida",
     "min": 100,
     "max": 5000,
     "passo": 100,
     "padrao": 1000,
     "unidade": "J"
    },
    {
     "key": "eta",
     "rotulo": "Rendimento",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 75,
     "unidade": "%"
    },
    {
     "key": "t",
     "rotulo": "Tempo",
     "min": 1,
     "max": 60,
     "passo": 1,
     "padrao": 10,
     "unidade": "s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Potência útil",
      "value": 75,
      "unit": "W"
     },
     {
      "label": "Energia útil",
      "value": 750,
      "unit": "J"
     },
     {
      "label": "Energia dissipada",
      "value": 250,
      "unit": "J"
     }
    ],
    "explanation": "Diminuir o tempo aumenta a potência para a mesma transferência de energia."
   },
   "desafio": {
    "question": "Rendimento de 80% significa que:",
    "options": [
     "80% da energia de entrada é útil",
     "20% da energia desaparece",
     "A potência vale sempre 80 W"
    ],
    "answer": 0,
    "explanation": "Rendimento é uma razão adimensional entre energia útil e fornecida."
   }
  },
  "teoria": {
   "abertura": "Potência mede quanto trabalho é realizado ou quanta energia é transferida por unidade de tempo.",
   "objetivos": [
    "Comparar potência média",
    "Calcular potência e rendimento"
   ],
   "prerequisitos": [
    "t_140",
    "t_142"
   ],
   "secoes": [
    {
     "titulo": "A rapidez de uma transferência de energia",
     "resumo": "Potência mede quanto trabalho é realizado ou quanta energia é transferida por unidade de tempo. Dois motores podem elevar a mesma carga à mesma altura e realizar o mesmo trabalho, mas apresentar potências diferentes se demorarem tempos diferentes. A unidade SI é o watt, equivalente a um joule por segundo. Potência não é quantidade de energia armazenada: manter uma potência durante mais tempo aumenta a energia transf…"
    },
    {
     "titulo": "Potência mecânica e velocidade",
     "resumo": "Para uma força atuando sobre um ponto em movimento, a potência instantânea é o produto escalar entre força e velocidade desse ponto. A componente perpendicular à velocidade não contribui naquele instante. Uma força constante pode fornecer potência variável se a velocidade mudar. Da mesma forma, um dispositivo de potência mecânica aproximadamente constante pode exercer forças diferentes em velocidades diferentes. A p…"
    },
    {
     "titulo": "Rendimento exige definir o que é útil",
     "resumo": "O rendimento compara a energia ou potência útil com a energia ou potência recebida. A utilidade depende da função do aparelho: aquecimento pode ser desejável em um resistor de chuveiro e indesejável em um motor. Em uma máquina que apenas transforma energia, o rendimento não supera um, desde que todas as entradas sejam contabilizadas. Perdas não significam destruição de energia. É preciso separar rendimento de máquin…"
    }
   ],
   "relacoes": [
    "P_m = W/Δt; P = F⃗·v⃗; η = E_útil/E_recebida"
   ],
   "erroComum": "Rendimento é uma razão sem unidade; potência é energia por tempo. Compare máquinas mantendo explícitos energia fornecida, duração e finalidade útil; eficiência alta não significa necessariamente mais watts."
  }
 },
 {
  "id": "t_144",
  "materia": "Física",
  "modulo": "Energia e quantidade de movimento",
  "nivel": "Básico (Ensino Médio)",
  "numero": 23,
  "titulo": "Impulso e quantidade de movimento",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Aplique um impulso e acompanhe a mudança do momento linear.",
   "ideia": "O impulso da força resultante equivale à variação da quantidade de movimento. A força média pode produzir a mesma variação em tempos diferentes.",
   "formula": "I=F_média Δt=Δp; v_f=v₀+I/m",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "F",
     "rotulo": "Força média",
     "min": -100,
     "max": 100,
     "passo": 5,
     "padrao": 20,
     "unidade": "N"
    },
    {
     "key": "t",
     "rotulo": "Duração",
     "min": 0,
     "max": 3,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": "s"
    },
    {
     "key": "mass",
     "rotulo": "Massa",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "kg"
    },
    {
     "key": "v0",
     "rotulo": "Velocidade inicial",
     "min": -10,
     "max": 10,
     "passo": 1,
     "padrao": 2,
     "unidade": "m/s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Impulso",
      "value": 10,
      "unit": "N·s"
     },
     {
      "label": "Velocidade final",
      "value": 4,
      "unit": "m/s"
     },
     {
      "label": "Momento final",
      "value": 20,
      "unit": "kg·m/s"
     }
    ],
    "explanation": "Sinais representam sentidos em um eixo. A força é a resultante média durante o intervalo."
   },
   "desafio": {
    "question": "Para a mesma variação de momento, aumentar o tempo de contato reduz:",
    "options": [
     "O impulso",
     "O módulo da força média",
     "A massa"
    ],
    "answer": 1,
    "explanation": "F_média=Δp/Δt."
   }
  },
  "teoria": {
   "abertura": "A quantidade de movimento, ou momento linear, é uma grandeza vetorial definida pelo produto da massa pela velocidade no regime clássico.",
   "objetivos": [
    "Comparar impulsos por áreas",
    "Aplicar impulso a um corpo em movimento"
   ],
   "prerequisitos": [
    "t_124",
    "t_132"
   ],
   "secoes": [
    {
     "titulo": "Momento linear combina massa e velocidade",
     "resumo": "A quantidade de movimento, ou momento linear, é uma grandeza vetorial definida pelo produto da massa pela velocidade no regime clássico. Corpos com a mesma rapidez podem ter momentos diferentes se suas massas forem diferentes. O sinal de uma componente indica o sentido do movimento, ao contrário da energia cinética, que depende do quadrado da rapidez. Ao estudar um sistema de partículas, seu momento total é a soma v…"
    },
    {
     "titulo": "Impulso descreve o efeito de uma força no tempo",
     "resumo": "O impulso de uma força é sua integral ao longo de um intervalo de tempo. Para força constante, corresponde ao produto da força pela duração. No gráfico força por tempo, o impulso é a área algébrica. A segunda lei mostra que o impulso resultante é igual à variação do momento linear. Aumentar o tempo necessário para parar um corpo pode reduzir a força média, mantendo a mesma variação de momento; essa relação explica a…"
    },
    {
     "titulo": "Conservação para um sistema escolhido",
     "resumo": "As forças internas entre partes do sistema podem cancelar-se em pares na soma dos impulsos. O momento total se conserva quando o impulso externo resultante é nulo ou desprezível durante o intervalo analisado. Não é necessário que cada partícula mantenha sua velocidade. Em uma colisão curta, forças externas podem ser pequenas em comparação às forças de contato, permitindo uma aproximação de conservação. Em intervalos…"
    }
   ],
   "relacoes": [
    "J⃗_resultante = ∫F⃗_resultante dt = Δp⃗"
   ],
   "erroComum": "O impulso é a diferença entre momento final e inicial. Só coincide com o momento final quando o corpo estava inicialmente parado; mantenha o sinal de ambos na equação."
  }
 },
 {
  "id": "t_145",
  "materia": "Física",
  "modulo": "Energia e quantidade de movimento",
  "nivel": "Básico (Ensino Médio)",
  "numero": 24,
  "titulo": "Colisões elásticas e inelásticas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Mude massas e restituição de uma colisão unidimensional.",
   "ideia": "Sem impulso externo, o momento total se conserva. O coeficiente de restituição controla a velocidade relativa após o choque; e=1 é elástico e e=0 faz os corpos saírem com a mesma velocidade.",
   "formula": "v₁′=(m₁v₁−e m₂v₁)/(m₁+m₂); v₂′=(1+e)m₁v₁/(m₁+m₂), com v₂=0",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "m1",
     "rotulo": "Massa do corpo 1",
     "min": 1,
     "max": 10,
     "passo": 1,
     "padrao": 2,
     "unidade": "kg"
    },
    {
     "key": "m2",
     "rotulo": "Massa do corpo 2",
     "min": 1,
     "max": 10,
     "passo": 1,
     "padrao": 3,
     "unidade": "kg"
    },
    {
     "key": "v",
     "rotulo": "Velocidade inicial do corpo 1",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 6,
     "unidade": "m/s"
    },
    {
     "key": "e",
     "rotulo": "Coeficiente de restituição",
     "min": 0,
     "max": 1,
     "passo": 0.1,
     "padrao": 1,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Velocidade final 1",
      "value": -1.2,
      "unit": "m/s"
     },
     {
      "label": "Velocidade final 2",
      "value": 4.8,
      "unit": "m/s"
     },
     {
      "label": "Energia cinética convertida",
      "value": 7.105427357601002e-15,
      "unit": "J"
     },
     {
      "label": "Momento total",
      "value": 12,
      "unit": "kg·m/s"
     }
    ],
    "explanation": "O segundo corpo parte do repouso. Para e<1, parte da energia cinética transforma-se em energia interna.",
    "bars": [
     {
      "label": "Cinética inicial",
      "value": 36,
      "unit": "J"
     },
     {
      "label": "Cinética final",
      "value": 35.99999999999999,
      "unit": "J"
     }
    ]
   },
   "desafio": {
    "question": "Numa colisão perfeitamente inelástica isolada, conserva-se:",
    "options": [
     "Sempre a energia cinética",
     "A velocidade de cada corpo",
     "O momento linear total"
    ],
    "answer": 2,
    "explanation": "A energia cinética pode diminuir, mas o momento total se conserva."
   }
  },
  "teoria": {
   "abertura": "Uma colisão é uma interação intensa entre corpos durante um intervalo relativamente curto.",
   "objetivos": [
    "Interpretar coeficiente de restituição",
    "Resolver colisão inelástica"
   ],
   "prerequisitos": [
    "t_141",
    "t_144"
   ],
   "secoes": [
    {
     "titulo": "Colisão exige escolher o sistema e o intervalo",
     "resumo": "Uma colisão é uma interação intensa entre corpos durante um intervalo relativamente curto. O momento linear total pode ser conservado se o impulso externo for desprezível, mesmo que as forças internas sejam grandes. Isso não garante conservação da energia cinética. Parte da energia de movimento pode transformar-se em deformação, calor, som ou outras formas. Separar a análise do sistema total da análise de cada corpo…"
    },
    {
     "titulo": "Elástica, inelástica e perfeitamente inelástica",
     "resumo": "Na colisão elástica ideal, momento total e energia cinética total se conservam. Na inelástica, a energia cinética total diminui no caso passivo comum. Na perfeitamente inelástica, os corpos permanecem unidos após o choque e compartilham uma velocidade final. Essa última condição permite calcular a velocidade conjunta apenas com a conservação do momento. A maior perda de energia cinética compatível com o momento inic…"
    },
    {
     "titulo": "Velocidades relativas e restituição",
     "resumo": "Em uma colisão unidimensional, o coeficiente de restituição compara a rapidez relativa de afastamento à de aproximação. Ele fornece uma segunda relação junto à conservação do momento, quando aplicável. A razão deve usar os sentidos de forma coerente e pressupõe que os corpos realmente se aproximavam antes do encontro. Colisões oblíquas exigem separar componentes normal e tangencial ao contato. Em explosões ou impact…"
    }
   ],
   "relacoes": [
    "m₁v₁ + m₂v₂ = m₁u₁ + m₂u₂; e = (u₂−u₁)/(v₁−v₂)"
   ],
   "erroComum": "O isolamento quanto a impulso externo permite conservar momento, mas não garante conservação cinética. Verifique o coeficiente de restituição e inclua outras formas de energia quando a colisão não é elástica."
  }
 }
]
```
