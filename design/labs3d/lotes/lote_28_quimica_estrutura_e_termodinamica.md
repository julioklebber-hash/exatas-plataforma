# Lote 28 de 43: Química, Estrutura e termodinâmica

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (5):
- `t_244`: Hibridização e teoria da ligação de valência (já tem cena 3D: refaça mais densa)
- `t_245`: Teoria do orbital molecular (noções)
- `t_246`: Termodinâmica química: entropia e energia livre de Gibbs
- `t_247`: Cristais e sólidos iônicos (já tem cena 3D: refaça mais densa)
- `t_248`: Compostos de coordenação (já tem cena 3D: refaça mais densa)

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_28_quimica_estrutura_e_termodinamica.js` (as cenas 3D);
2. ```json com o arquivo `lote_28_quimica_estrutura_e_termodinamica.json` (o conteúdo de apoio).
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
  "id": "t_244",
  "materia": "Química",
  "modulo": "Estrutura e termodinâmica",
  "nivel": "Avançado (ITA/IME)",
  "numero": 38,
  "titulo": "Hibridização e teoria da ligação de valência",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Compare hibridização, geometria local e ligações σ/π em moléculas simples.",
   "ideia": "Na teoria de ligação de valência, orbitais híbridos representam orientações de ligações. Ligações múltiplas contêm uma σ e componentes π com orbitais p não hibridizados.",
   "formula": "sp³: tetraédrica; sp²: trigonal plana; sp: linear",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Metano"
      },
      {
       "value": "1",
       "rotulo": "Eteno"
      },
      {
       "value": "2",
       "rotulo": "Etino"
      },
      {
       "value": "3",
       "rotulo": "Água (modelo VB)"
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
       "rotulo": "Metano"
      },
      {
       "value": "1",
       "rotulo": "Eteno"
      },
      {
       "value": "2",
       "rotulo": "Etino"
      },
      {
       "value": "3",
       "rotulo": "Água (modelo VB)"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Metano",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Eteno",
      "unit": ""
     }
    ],
    "explanation": "O carbono tem quatro domínios de ligação equivalentes. Um orbital p de cada C participa da ligação π.",
    "table": {
     "columns": [
      "Característica",
      "Metano",
      "Eteno"
     ],
     "rows": [
      [
       "Átomo examinado",
       "Carbono",
       "Cada carbono"
      ],
      [
       "Hibridização",
       "sp³",
       "sp²"
      ],
      [
       "Geometria local",
       "Tetraédrica, ≈109,5°",
       "Trigonal plana, ≈120°"
      ],
      [
       "Ligações relevantes",
       "Quatro σ C–H",
       "Dupla C=C: 1σ+1π"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Quantas ligações π há numa ligação tripla C≡C?",
    "options": [
     "Uma",
     "Duas",
     "Três"
    ],
    "answer": 1,
    "explanation": "Uma tripla reúne uma σ e duas π."
   }
  },
  "teoria": {
   "abertura": "A teoria da ligação de valência interpreta ligações covalentes a partir de sobreposição de orbitais e pareamento eletrônico.",
   "objetivos": [
    "Distinguir ligações sigma e pi",
    "Usar hibridização como modelo de representação geométrica"
   ],
   "prerequisitos": [
    "t_210",
    "t_213"
   ],
   "secoes": [
    {
     "titulo": "Ligações localizadas podem ser descritas por orbitais",
     "resumo": "A teoria da ligação de valência interpreta ligações covalentes a partir de sobreposição de orbitais e pareamento eletrônico. Uma ligação sigma apresenta simetria em torno do eixo internuclear; uma ligação pi envolve sobreposição lateral, com densidade acima e abaixo desse eixo. Em uma dupla ligação comum há uma componente sigma e uma pi; em uma tripla, uma sigma e duas pi. A orientação dos orbitais ajuda a explicar …"
    },
    {
     "titulo": "Hibridização organiza uma representação geométrica",
     "resumo": "Orbitais híbridos são combinações matemáticas de orbitais de um mesmo átomo usadas em uma descrição localizada. Arranjos sp, sp² e sp³ se associam, em exemplos introdutórios, a orientações linear, trigonal plana e tetraédrica. Orbitais p não hibridizados podem participar das componentes pi. Essa linguagem permite relacionar número de regiões eletrônicas, geometria e multiplicidade de ligação. Entretanto, não deve se…"
    },
    {
     "titulo": "O modelo tem limites e não substitui toda descrição",
     "resumo": "Atribuir hibridização a partir de uma estrutura de Lewis é útil em muitas moléculas pequenas, mas pode falhar em sistemas deslocalizados ou em descrições simplificadas de compostos hipervalentes. Explicar geometria de espécies com elementos de períodos maiores não exige automaticamente invocar orbitais d híbridos como causa universal. Comprimentos, energias e propriedades magnéticas podem demandar outros modelos. A …"
    }
   ],
   "relacoes": [],
   "erroComum": "Uma ligação dupla comum reúne uma sigma e uma pi. Conte separadamente a ligação entre os núcleos e a sobreposição lateral; tratar ambas como sigma dificulta relacionar estrutura, rotação e geometria."
  }
 },
 {
  "id": "t_245",
  "materia": "Química",
  "modulo": "Estrutura e termodinâmica",
  "nivel": "Avançado (ITA/IME)",
  "numero": 39,
  "titulo": "Teoria do orbital molecular (noções)",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare ocupação de orbitais moleculares, ordem de ligação e magnetismo.",
   "ideia": "Orbitais moleculares deslocalizados podem ser ligantes ou antiligantes. A ordem de ligação escolar é metade da diferença entre populações; elétrons desemparelhados produzem paramagnetismo.",
   "formula": "Ordem de ligação = (e⁻ ligantes − e⁻ antiligantes)/2",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "H₂"
      },
      {
       "value": "1",
       "rotulo": "He₂ (modelo simples)"
      },
      {
       "value": "2",
       "rotulo": "N₂"
      },
      {
       "value": "3",
       "rotulo": "O₂"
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
       "rotulo": "H₂"
      },
      {
       "value": "1",
       "rotulo": "He₂ (modelo simples)"
      },
      {
       "value": "2",
       "rotulo": "N₂"
      },
      {
       "value": "3",
       "rotulo": "O₂"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "H₂",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "He₂ (modelo simples)",
      "unit": ""
     }
    ],
    "explanation": "Dois elétrons emparelhados ocupam orbital ligante. O ganho ligante é cancelado pela ocupação antiligante; interações fracas não são tratadas.",
    "table": {
     "columns": [
      "Característica",
      "H₂",
      "He₂ (modelo simples)"
     ],
     "rows": [
      [
       "Elétrons considerados",
       "2 elétrons no orbital σ1s",
       "2 em σ1s e 2 em σ*1s"
      ],
      [
       "Ordem de ligação",
       "1",
       "0"
      ],
      [
       "Magnetismo",
       "Diamagnético",
       "Diamagnético"
      ],
      [
       "Conclusão no modelo",
       "Ligação estável",
       "Sem ligação covalente líquida"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Por que O₂ é paramagnético no modelo de orbitais moleculares?",
    "options": [
     "Todos os elétrons estão em pares.",
     "Não possui elétrons.",
     "Possui elétrons desemparelhados em orbitais π*."
    ],
    "answer": 2,
    "explanation": "A ocupação de orbitais degenerados segue Hund e deixa dois elétrons desemparelhados."
   }
  },
  "teoria": {
   "abertura": "Na teoria dos orbitais moleculares, os estados eletrônicos são descritos para a molécula como um todo.",
   "objetivos": [
    "Calcular ordem de ligação a partir da ocupação",
    "Relacionar elétrons desemparelhados ao paramagnetismo"
   ],
   "prerequisitos": [
    "t_210",
    "t_244"
   ],
   "secoes": [
    {
     "titulo": "Orbitais podem pertencer à molécula inteira",
     "resumo": "Na teoria dos orbitais moleculares, os estados eletrônicos são descritos para a molécula como um todo. Combinações de orbitais atômicos podem produzir orbitais ligantes, que favorecem a estabilização, e antiligantes, que se opõem a ela. A combinação depende de energias e simetrias compatíveis. Elétrons ocupam esses estados respeitando Pauli e Hund. Essa abordagem permite explicar propriedades que uma única estrutura…"
    },
    {
     "titulo": "Ocupação liga estabilidade e magnetismo",
     "resumo": "Em um modelo diatômico simples, a ordem de ligação corresponde à metade da diferença entre elétrons em orbitais ligantes e antiligantes. Adicionar um elétron antiligante reduz essa ordem; removê-lo pode aumentá-la. Elétrons desemparelhados produzem paramagnetismo, enquanto uma configuração inteiramente pareada é diamagnética no tratamento introdutório. A molécula de O₂ é um exemplo importante de como a ocupação dos …"
    },
    {
     "titulo": "A ordem energética depende da espécie",
     "resumo": "Não existe uma sequência única de níveis que possa ser copiada sem ajuste para qualquer molécula. Misturas entre orbitais, cargas e diferenças de eletronegatividade modificam energias e distribuição eletrônica. A ordem de ligação é uma medida útil dentro do modelo, mas não fornece diretamente uma energia universal ou um comprimento sem comparação adequada. Diagramas qualitativos devem indicar quais elétrons foram co…"
    }
   ],
   "relacoes": [
    "OL = (Nlig − Nantilig)/2"
   ],
   "erroComum": "O efeito depende do orbital ocupado. Elétrons antiligantes reduzem a diferença usada na ordem de ligação; conte ocupações ligantes e antiligantes separadamente antes de interpretar a adição ou remoção de elétrons."
  }
 },
 {
  "id": "t_246",
  "materia": "Química",
  "modulo": "Estrutura e termodinâmica",
  "nivel": "Avançado (ITA/IME)",
  "numero": 40,
  "titulo": "Termodinâmica química: entropia e energia livre de Gibbs",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Encontre condições em que entalpia e entropia favorecem uma transformação.",
   "ideia": "Energia livre de Gibbs combina ΔH e ΔS para prever direção termodinâmica a temperatura e pressão constantes. Espontaneidade termodinâmica não determina rapidez.",
   "formula": "ΔG=ΔH−TΔS",
   "hipoteses": "ΔH e ΔS tratados constantes na faixa; valores de reação hipotética, unidades convertidas de J para kJ.",
   "controles": [
    {
     "key": "h",
     "rotulo": "Variação de entalpia",
     "min": -100,
     "max": 100,
     "passo": 5,
     "padrao": 40,
     "unidade": "kJ/mol"
    },
    {
     "key": "s",
     "rotulo": "Variação de entropia",
     "min": -200,
     "max": 200,
     "passo": 10,
     "padrao": 100,
     "unidade": "J/(mol·K)"
    },
    {
     "key": "t",
     "rotulo": "Temperatura",
     "min": 200,
     "max": 800,
     "passo": 10,
     "padrao": 300,
     "unidade": "K"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "ΔG",
      "value": 10,
      "unit": "kJ/mol"
     },
     {
      "label": "Direção favorecida",
      "value": "Sentido inverso",
      "unit": ""
     },
     {
      "label": "Temperatura de ΔG=0",
      "value": 400,
      "unit": "K"
     }
    ],
    "explanation": "ΔG negativo favorece o sentido escrito nas condições especificadas. Uma barreira de ativação alta pode tornar o processo lento.",
    "bars": [
     {
      "label": "ΔH",
      "value": 40,
      "unit": "kJ/mol"
     },
     {
      "label": "−TΔS",
      "value": -30,
      "unit": "kJ/mol"
     },
     {
      "label": "ΔG",
      "value": 10,
      "unit": "kJ/mol"
     }
    ]
   },
   "desafio": {
    "question": "Uma reação tem ΔG<0. Isso garante que seja rápida?",
    "options": [
     "Não; a barreira de ativação pode ser alta.",
     "Sim, toda reação espontânea é instantânea.",
     "Sim, não precisa mecanismo."
    ],
    "answer": 0,
    "explanation": "Termodinâmica trata direção e equilíbrio; cinética trata velocidade."
   }
  },
  "teoria": {
   "abertura": "A entropia é uma função de estado relacionada ao número de configurações microscópicas compatíveis com uma descrição macroscópica.",
   "objetivos": [
    "Relacionar entalpia, entropia e espontaneidade",
    "Distinguir ΔG, ΔG° e velocidade de reação"
   ],
   "prerequisitos": [
    "t_224",
    "t_226"
   ],
   "secoes": [
    {
     "titulo": "Energia e dispersão participam da espontaneidade",
     "resumo": "A entropia é uma função de estado relacionada ao número de configurações microscópicas compatíveis com uma descrição macroscópica. Sua variação não deve ser reduzida apenas à ideia visual de desordem. Uma transformação espontânea aumenta a entropia total de sistema e vizinhança, sob a descrição adequada. Isso permite que a entropia do sistema diminua, desde que haja aumento compensador maior na vizinhança. A organiz…"
    },
    {
     "titulo": "Gibbs reúne o balanço em condições usuais",
     "resumo": "Em temperatura e pressão constantes, a variação de energia livre de Gibbs indica a direção espontânea: valores negativos favorecem a transformação na direção considerada. A expressão ΔG=ΔH−TΔS combina entalpia e entropia na mesma temperatura. Uma reação endotérmica pode ser favorecida por um aumento suficiente de entropia. A temperatura deve estar em kelvin, e as unidades de TΔS precisam coincidir com as de ΔH, freq…"
    },
    {
     "titulo": "Estado padrão, composição e velocidade são distintos",
     "resumo": "ΔG° descreve estados padrão, enquanto ΔG inclui a composição efetiva por meio do quociente reacional. No equilíbrio, ΔG é zero, mas ΔG° não precisa ser. Uma transformação termodinamicamente favorável pode ser extremamente lenta por possuir grande barreira de ativação. Assim, energia livre não substitui a análise cinética. Previsões com ΔH e ΔS constantes ao variar temperatura também são aproximações: capacidades tér…"
    }
   ],
   "relacoes": [
    "ΔG = ΔH − TΔS"
   ],
   "erroComum": "Se ΔH está em kJ/mol e ΔS em J/(mol·K), converta uma das unidades antes da subtração. Sem isso, o termo entrópico fica mil vezes maior do que deveria, alterando indevidamente até o sinal de ΔG."
  }
 },
 {
  "id": "t_247",
  "materia": "Química",
  "modulo": "Estrutura e termodinâmica",
  "nivel": "Avançado (ITA/IME)",
  "numero": 41,
  "titulo": "Cristais e sólidos iônicos",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Compare redes cristalinas iônicas e coordenação local.",
   "ideia": "Um cristal iônico é uma rede extensa, não um conjunto de moléculas isoladas. Carga, tamanho e arranjo dos íons influenciam coesão e coordenação.",
   "formula": "Coordenação conta vizinhos mais próximos, não fórmula molecular",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "NaCl"
      },
      {
       "value": "1",
       "rotulo": "CsCl"
      },
      {
       "value": "2",
       "rotulo": "CaF₂ (fluorita)"
      },
      {
       "value": "3",
       "rotulo": "ZnS (blenda)"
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
       "rotulo": "NaCl"
      },
      {
       "value": "1",
       "rotulo": "CsCl"
      },
      {
       "value": "2",
       "rotulo": "CaF₂ (fluorita)"
      },
      {
       "value": "3",
       "rotulo": "ZnS (blenda)"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "NaCl",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "CsCl",
      "unit": ""
     }
    ],
    "explanation": "Cada Na⁺ tem seis Cl⁻ próximos e vice-versa. Mesma razão 1:1 pode apresentar coordenação diferente da estrutura NaCl.",
    "table": {
     "columns": [
      "Característica",
      "NaCl",
      "CsCl"
     ],
     "rows": [
      [
       "Estequiometria",
       "1:1",
       "1:1"
      ],
      [
       "Coordenação catiônica",
       "6",
       "8"
      ],
      [
       "Coordenação aniônica",
       "6",
       "8"
      ],
      [
       "Arranjo ideal",
       "Coordenação octaédrica",
       "Coordenação cúbica"
      ]
     ]
    }
   },
   "desafio": {
    "question": "NaCl e CsCl têm fórmula 1:1. Isso exige coordenação igual?",
    "options": [
     "Sim, sempre 1.",
     "Não; estequiometria e coordenação são conceitos diferentes.",
     "Sim, sempre 6."
    ],
    "answer": 1,
    "explanation": "A fórmula expressa proporção global; coordenação descreve vizinhança local."
   }
  },
  "teoria": {
   "abertura": "Sólidos cristalinos apresentam organização que se repete no espaço, descrita por uma célula unitária e operações de repetição.",
   "objetivos": [
    "Contar espécies em células unitárias",
    "Relacionar rede, coordenação e propriedades sem regras absolutas"
   ],
   "prerequisitos": [
    "t_212"
   ],
   "secoes": [
    {
     "titulo": "Um cristal é uma organização periódica",
     "resumo": "Sólidos cristalinos apresentam organização que se repete no espaço, descrita por uma célula unitária e operações de repetição. Em cristais iônicos, cátions e ânions ocupam posições determinadas por fatores como cargas, tamanhos relativos e estabilidade do arranjo. Número de coordenação conta vizinhos próximos segundo o critério estrutural utilizado. Não se deve interpretar a fórmula do sal como uma pequena molécula …"
    },
    {
     "titulo": "Contar partículas exige considerar compartilhamento",
     "resumo": "Partículas em vértices, faces ou arestas de uma célula podem ser compartilhadas com células vizinhas. A fração pertencente a cada célula depende dessa posição: em uma célula cúbica, um vértice contribui com um oitavo, uma face com metade e o interior com uma unidade. Somar essas contribuições permite obter a quantidade efetiva de cada espécie e conferir a fórmula. A contagem geométrica também pode ser ligada à densi…"
    },
    {
     "titulo": "A rede não explica tudo por uma única regra",
     "resumo": "Maior atração eletrostática tende a aumentar a estabilidade da rede, mas a energia depende de cargas, distâncias e geometria coletiva. Solubilidade em água resulta de um balanço entre separar a rede, hidratar íons e alterar entropia; portanto, alta energia reticular não fornece sozinha uma decisão universal de insolubilidade. Defeitos cristalinos e temperatura modificam propriedades. Representações com esferas rígid…"
    }
   ],
   "relacoes": [],
   "erroComum": "Ter oito vizinhos ao redor de um íon não significa oito ânions exclusivos por cátion na fórmula. Os vizinhos pertencem a uma rede compartilhada; diferencie coordenação local e proporção global de partículas."
  }
 },
 {
  "id": "t_248",
  "materia": "Química",
  "modulo": "Estrutura e termodinâmica",
  "nivel": "Avançado (ITA/IME)",
  "numero": 42,
  "titulo": "Compostos de coordenação",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Identifique carga do complexo, NOX metálico e número de coordenação.",
   "ideia": "Ligantes doam pares eletrônicos ao centro metálico. A soma das cargas de ligantes e NOX do metal fornece a carga total. Número de ligantes pode diferir da coordenação se forem multidentados.",
   "formula": "Carga do complexo = NOX_metal + soma das cargas dos ligantes",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "[Co(NH₃)₆]³⁺"
      },
      {
       "value": "1",
       "rotulo": "[Fe(CN)₆]⁴⁻"
      },
      {
       "value": "2",
       "rotulo": "[Ag(NH₃)₂]⁺"
      },
      {
       "value": "3",
       "rotulo": "[Co(en)₃]³⁺"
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
       "rotulo": "[Co(NH₃)₆]³⁺"
      },
      {
       "value": "1",
       "rotulo": "[Fe(CN)₆]⁴⁻"
      },
      {
       "value": "2",
       "rotulo": "[Ag(NH₃)₂]⁺"
      },
      {
       "value": "3",
       "rotulo": "[Co(en)₃]³⁺"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "[Co(NH₃)₆]³⁺",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "[Fe(CN)₆]⁴⁻",
      "unit": ""
     }
    ],
    "explanation": "NH₃ é neutro; toda carga formal resulta do Co(III). x+6(−1)=−4 implica Fe(II).",
    "table": {
     "columns": [
      "Característica",
      "[Co(NH₃)₆]³⁺",
      "[Fe(CN)₆]⁴⁻"
     ],
     "rows": [
      [
       "NOX do metal",
       "+3",
       "+2"
      ],
      [
       "Ligantes",
       "6 NH₃ neutros, monodentados",
       "6 CN⁻ monodentados"
      ],
      [
       "Número de coordenação",
       "6",
       "6"
      ],
      [
       "Carga do complexo",
       "+3",
       "−4"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Três ligantes bidentados ligados ao metal dão qual coordenação?",
    "options": [
     "3",
     "9",
     "6"
    ],
    "answer": 2,
    "explanation": "Cada ligante oferece dois átomos doadores, totalizando seis."
   }
  },
  "teoria": {
   "abertura": "Um composto de coordenação contém um centro, frequentemente metálico, ligado a espécies doadoras de pares eletrônicos chamadas ligantes.",
   "objetivos": [
    "Calcular estado de oxidação e número de coordenação",
    "Relacionar ligantes e geometria a propriedades de complexos"
   ],
   "prerequisitos": [
    "t_210",
    "t_245"
   ],
   "secoes": [
    {
     "titulo": "Complexos reúnem um centro e seus ligantes",
     "resumo": "Um composto de coordenação contém um centro, frequentemente metálico, ligado a espécies doadoras de pares eletrônicos chamadas ligantes. O número de coordenação conta átomos doadores diretamente ligados ao centro; um ligante com mais de um átomo doador pode ocupar várias posições. Carga do complexo e estado de oxidação do metal são grandezas distintas. Para encontrar o estado do metal, combine a carga total com as c…"
    },
    {
     "titulo": "Geometria e ocupação eletrônica influenciam propriedades",
     "resumo": "Arranjos octaédricos, tetraédricos e quadrados planos são frequentes, mas não abrangem todos os complexos. O ambiente dos ligantes modifica as energias dos orbitais d e pode alterar o número de elétrons desemparelhados. A absorção de determinadas energias luminosas contribui para a cor observada, embora transições de transferência de carga também possam ser importantes. Assim, a cor não pode ser prevista apenas pelo…"
    },
    {
     "titulo": "Isomeria e estabilidade dependem da estrutura completa",
     "resumo": "Complexos podem apresentar isômeros de ligação, geométricos ou ópticos, conforme a conectividade e a disposição dos ligantes. Ligantes polidentados podem formar anéis com o metal, fenômeno conhecido como quelação. A estabilidade termodinâmica de um complexo não significa necessariamente troca lenta de ligantes; estabilidade e inércia cinética descrevem questões diferentes. Para comparar espécies, escreva a fórmula d…"
    }
   ],
   "relacoes": [],
   "erroComum": "Ligantes carregados contribuem para a carga do complexo. Some suas cargas antes de atribuir todo o valor ao metal; a igualdade deve incluir o centro metálico e todos os ligantes presentes."
  }
 }
]
```
