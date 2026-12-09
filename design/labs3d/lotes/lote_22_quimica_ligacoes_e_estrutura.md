# Lote 22 de 43: Química, Ligações e estrutura

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_212`: Ligações iônica, covalente e metálica (já tem cena 3D: refaça mais densa)
- `t_213`: Geometria molecular e polaridade (já tem cena 3D: refaça mais densa)
- `t_214`: Forças intermoleculares e propriedades físicas
- `t_215`: Funções inorgânicas: ácidos, bases, sais e óxidos
- `t_216`: Reações inorgânicas e balanceamento
- `t_217`: Número de oxidação e reações redox

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_22_quimica_ligacoes_e_estrutura.js` (as cenas 3D);
2. ```json com o arquivo `lote_22_quimica_ligacoes_e_estrutura.json` (o conteúdo de apoio).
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
  "id": "t_212",
  "materia": "Química",
  "modulo": "Ligações e estrutura",
  "nivel": "Básico (Ensino Médio)",
  "numero": 6,
  "titulo": "Ligações iônica, covalente e metálica",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Compare estrutura, mobilidade de cargas e propriedades das ligações.",
   "ideia": "Ligação iônica envolve atração entre íons; covalente envolve densidade eletrônica compartilhada; metálica envolve elétrons deslocalizados. A organização no material influencia as propriedades.",
   "formula": "Estrutura microscópica → propriedade macroscópica",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "NaCl sólido"
      },
      {
       "value": "1",
       "rotulo": "H₂ molecular"
      },
      {
       "value": "2",
       "rotulo": "Cobre metálico"
      },
      {
       "value": "3",
       "rotulo": "Diamante"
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
       "rotulo": "NaCl sólido"
      },
      {
       "value": "1",
       "rotulo": "H₂ molecular"
      },
      {
       "value": "2",
       "rotulo": "Cobre metálico"
      },
      {
       "value": "3",
       "rotulo": "Diamante"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "NaCl sólido",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "H₂ molecular",
      "unit": ""
     }
    ],
    "explanation": "Ao fundir, íons tornam-se móveis e podem conduzir. Forças entre moléculas são distintas da ligação H–H.",
    "table": {
     "columns": [
      "Característica",
      "NaCl sólido",
      "H₂ molecular"
     ],
     "rows": [
      [
       "Unidades constituintes",
       "Na⁺ e Cl⁻",
       "Moléculas H₂"
      ],
      [
       "Coesão",
       "Atração eletrostática em rede",
       "Ligação covalente intramolecular"
      ],
      [
       "Condução",
       "Não conduz bem; íons presos",
       "Não conduz em condições usuais"
      ],
      [
       "Deformação",
       "Frágil",
       "Gás a temperatura ambiente"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Por que NaCl fundido conduz melhor que NaCl sólido?",
    "options": [
     "Os íons podem se deslocar no fundido.",
     "Os elétrons de todas as ligações ficam metálicos.",
     "O sal se transforma obrigatoriamente em cobre."
    ],
    "answer": 0,
    "explanation": "A corrente no fundido é transportada por íons móveis."
   }
  },
  "teoria": {
   "abertura": "Átomos podem formar estruturas de menor energia por diferentes distribuições de elétrons.",
   "objetivos": [
    "Relacionar tipos de ligação à distribuição eletrônica",
    "Explicar condução e resistência usando a organização do material"
   ],
   "prerequisitos": [
    "t_211"
   ],
   "secoes": [
    {
     "titulo": "Uma ligação envolve estabilidade energética",
     "resumo": "Átomos podem formar estruturas de menor energia por diferentes distribuições de elétrons. Na descrição iônica, cátions e ânions se atraem em um arranjo coletivo; não se deve imaginar apenas pares isolados quando o sólido é uma rede. Em ligações covalentes, a densidade eletrônica entre núcleos participa da união. Nos metais, elétrons deslocalizados contribuem para a coesão e podem responder a um campo elétrico. Essas…"
    },
    {
     "titulo": "Estrutura explica propriedades macroscópicas",
     "resumo": "Um sólido iônico pode ser duro e quebradiço porque deslocar planos aproxima cargas de mesmo sinal; no estado sólido, seus íons não percorrem livremente a rede. Fundido ou dissolvido, quando há íons móveis, pode conduzir corrente. Materiais moleculares dependem também das forças entre moléculas, enquanto redes covalentes extensas podem apresentar elevada resistência. A condução nos metais decorre de portadores eletrô…"
    },
    {
     "titulo": "Octeto é ferramenta introdutória, não lei universal",
     "resumo": "Estruturas de Lewis ajudam a contar elétrons de valência, ligações e pares não ligantes. A regra do octeto descreve muitos compostos representativos, porém há espécies com número ímpar de elétrons, octetos incompletos e descrições hipervalentes. A fórmula química não informa automaticamente toda a estrutura nem a fase da substância. Para justificar propriedades, combine ligação, organização do material, mobilidade d…"
    }
   ],
   "relacoes": [],
   "erroComum": "A escrita NaCl informa a proporção de íons na rede, não uma coleção obrigatória de pares isolados. Identifique o tipo de estrutura antes de aplicar a palavra molécula ao material."
  }
 },
 {
  "id": "t_213",
  "materia": "Química",
  "modulo": "Ligações e estrutura",
  "nivel": "Básico (Ensino Médio)",
  "numero": 7,
  "titulo": "Geometria molecular e polaridade",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Combine geometria eletrônica e simetria para prever polaridade molecular.",
   "ideia": "Pares ligantes e livres definem domínios eletrônicos. A geometria molecular inclui posições dos átomos; a polaridade depende da soma vetorial dos dipolos de ligação.",
   "formula": "μ_resultante = soma vetorial dos dipolos",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "CO₂"
      },
      {
       "value": "1",
       "rotulo": "H₂O"
      },
      {
       "value": "2",
       "rotulo": "NH₃"
      },
      {
       "value": "3",
       "rotulo": "CH₄"
      },
      {
       "value": "4",
       "rotulo": "BF₃"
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
       "rotulo": "CO₂"
      },
      {
       "value": "1",
       "rotulo": "H₂O"
      },
      {
       "value": "2",
       "rotulo": "NH₃"
      },
      {
       "value": "3",
       "rotulo": "CH₄"
      },
      {
       "value": "4",
       "rotulo": "BF₃"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "CO₂",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "H₂O",
      "unit": ""
     }
    ],
    "explanation": "Os dipolos C=O se cancelam pela simetria linear. A geometria angular impede cancelamento dos dipolos.",
    "table": {
     "columns": [
      "Característica",
      "CO₂",
      "H₂O"
     ],
     "rows": [
      [
       "Domínios no átomo central",
       "2 ligantes; 0 pares livres",
       "2 ligantes; 2 pares livres"
      ],
      [
       "Geometria molecular",
       "Linear",
       "Angular"
      ],
      [
       "Ângulo aproximado",
       "180°",
       "104,5°"
      ],
      [
       "Polaridade",
       "Apolar",
       "Polar"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual molécula tem ligações polares e dipolo molecular nulo?",
    "options": [
     "H₂O",
     "CO₂ linear",
     "NH₃"
    ],
    "answer": 1,
    "explanation": "No CO₂ linear, dois dipolos iguais e opostos se cancelam."
   }
  },
  "teoria": {
   "abertura": "A geometria molecular descreve a disposição dos núcleos, enquanto a geometria dos domínios eletrônicos inclui pares não ligantes.",
   "objetivos": [
    "Distinguir geometria eletrônica e molecular",
    "Determinar polaridade pela estrutura e pela soma dos dipolos"
   ],
   "prerequisitos": [
    "t_212"
   ],
   "secoes": [
    {
     "titulo": "Contar regiões eletrônicas antes de desenhar",
     "resumo": "A geometria molecular descreve a disposição dos núcleos, enquanto a geometria dos domínios eletrônicos inclui pares não ligantes. No modelo de repulsão de pares eletrônicos, regiões de alta densidade ao redor de um átomo central se organizam para reduzir repulsões. Uma ligação dupla conta como um domínio para essa classificação introdutória. Dois, três e quatro domínios correspondem a arranjos eletrônicos linear, tr…"
    },
    {
     "titulo": "Pares livres alteram a forma observada",
     "resumo": "Com quatro domínios, quatro ligações produzem uma geometria molecular tetraédrica. Se um domínio for um par não ligante, a disposição dos núcleos pode ser piramidal; com dois pares livres, pode ser angular. A repulsão e a distribuição real de elétrons alteram ângulos em relação aos valores ideais. Assim, água e metano não têm a mesma geometria molecular, embora suas descrições introdutórias usem quatro regiões eletr…"
    },
    {
     "titulo": "Polaridade é uma soma vetorial",
     "resumo": "Uma ligação polar possui distribuição desigual de carga, mas uma molécula com ligações polares pode ter momento dipolar resultante nulo. É necessário considerar a direção dos dipolos e a simetria da estrutura. No dióxido de carbono linear, dipolos equivalentes se cancelam; na água angular, não. A análise deve incluir todos os grupos relevantes, em vez de usar apenas a presença de um heteroátomo. Geometrias desenhada…"
    }
   ],
   "relacoes": [
    "μ resultante = soma vetorial dos dipolos"
   ],
   "erroComum": "Uma projeção pode esconder a simetria espacial de uma molécula. Antes de somar dipolos, use a geometria indicada; quatro ligações desenhadas no papel não tornam automaticamente a estrutura quadrada e plana."
  }
 },
 {
  "id": "t_214",
  "materia": "Química",
  "modulo": "Ligações e estrutura",
  "nivel": "Básico (Ensino Médio)",
  "numero": 8,
  "titulo": "Forças intermoleculares e propriedades físicas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare forças entre moléculas e interprete tendências de ebulição.",
   "ideia": "Todas as moléculas apresentam dispersão de London; moléculas polares também interagem por dipolos. H ligado a N, O ou F pode participar de ligação de hidrogênio. Massa, forma e polarizabilidade também importam.",
   "formula": "Interações mais fortes → maior energia de separação (comparações adequadas)",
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
       "rotulo": "Água"
      },
      {
       "value": "2",
       "rotulo": "Etanol"
      },
      {
       "value": "3",
       "rotulo": "Dimetil éter"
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
       "rotulo": "Água"
      },
      {
       "value": "2",
       "rotulo": "Etanol"
      },
      {
       "value": "3",
       "rotulo": "Dimetil éter"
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
      "value": "Água",
      "unit": ""
     }
    ],
    "explanation": "CH₄ é pequeno e pouco polarizável. A rede intermolecular exige energia para separação.",
    "table": {
     "columns": [
      "Característica",
      "Metano",
      "Água"
     ],
     "rows": [
      [
       "Polaridade",
       "Apolar",
       "Polar"
      ],
      [
       "Interação característica",
       "Dispersão de London",
       "Rede de ligações de hidrogênio"
      ],
      [
       "Tendência comparativa",
       "Mais volátil que água",
       "Ebulição elevada para sua pequena massa"
      ]
     ]
    }
   },
   "desafio": {
    "question": "No líquido etanol puro, qual grupo permite doação de ligação de hidrogênio?",
    "options": [
     "C–C",
     "C–H",
     "O–H"
    ],
    "answer": 2,
    "explanation": "A ligação O–H fornece hidrogênio ligado a átomo fortemente eletronegativo."
   }
  },
  "teoria": {
   "abertura": "Forças intermoleculares atuam entre moléculas e ajudam a explicar ebulição, viscosidade e solubilidade.",
   "objetivos": [
    "Relacionar interações intermoleculares a propriedades físicas",
    "Comparar solubilidade considerando toda a estrutura molecular"
   ],
   "prerequisitos": [
    "t_213"
   ],
   "secoes": [
    {
     "titulo": "Interações entre partículas não são todas iguais",
     "resumo": "Forças intermoleculares atuam entre moléculas e ajudam a explicar ebulição, viscosidade e solubilidade. Dispersão de London ocorre em todas as moléculas, devido a flutuações e polarização da distribuição eletrônica. Moléculas com dipolo permanente também apresentam interações dipolo–dipolo. Ligações de hidrogênio são interações direcionais importantes quando há doadores e aceitadores adequados, como em muitos sistem…"
    },
    {
     "titulo": "Comparar estruturas, tamanho e superfície de contato",
     "resumo": "Para vaporizar uma substância molecular, é preciso vencer parte das atrações entre suas moléculas, sem necessariamente romper suas ligações covalentes. Interações mais intensas tendem a elevar a temperatura de ebulição em comparações apropriadas. Entretanto, massa, polarizabilidade, forma e área de contato também importam. Uma molécula maior apolar pode apresentar interações totais mais intensas que uma molécula pol…"
    },
    {
     "titulo": "Solubilidade exige considerar a mistura inteira",
     "resumo": "Dissolver envolve reorganizar interações soluto–soluto, solvente–solvente e soluto–solvente, além do efeito entrópico. A frase semelhante dissolve semelhante é uma orientação qualitativa, não uma garantia universal. Um álcool com cadeia curta pode interagir bem com água; aumentar a parte hidrocarbonada pode reduzir essa afinidade relativa. Temperatura e composição modificam a solubilidade. A justificativa precisa ex…"
    }
   ],
   "relacoes": [],
   "erroComum": "Dizer que duas substâncias fazem ligação de hidrogênio não obriga que tenham a mesma ebulição. Compare estruturas e condições; uma categoria de interação não resume todas as contribuições que determinam a propriedade."
  }
 },
 {
  "id": "t_215",
  "materia": "Química",
  "modulo": "Ligações e estrutura",
  "nivel": "Básico (Ensino Médio)",
  "numero": 9,
  "titulo": "Funções inorgânicas: ácidos, bases, sais e óxidos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Observe a composição e a reação característica de funções inorgânicas.",
   "ideia": "Ácido/base podem ser definidos por Arrhenius ou Brønsted–Lowry. Sais são compostos iônicos; óxidos são compostos binários com oxigênio, em geral O com NOX −2. As classes não determinam sozinhas o pH de toda solução.",
   "formula": "Ácido doa H⁺; base aceita H⁺ (Brønsted–Lowry)",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "HCl"
      },
      {
       "value": "1",
       "rotulo": "NaOH"
      },
      {
       "value": "2",
       "rotulo": "NaCl"
      },
      {
       "value": "3",
       "rotulo": "CO₂"
      },
      {
       "value": "4",
       "rotulo": "CaO"
      },
      {
       "value": "5",
       "rotulo": "NH₃"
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
       "rotulo": "HCl"
      },
      {
       "value": "1",
       "rotulo": "NaOH"
      },
      {
       "value": "2",
       "rotulo": "NaCl"
      },
      {
       "value": "3",
       "rotulo": "CO₂"
      },
      {
       "value": "4",
       "rotulo": "CaO"
      },
      {
       "value": "5",
       "rotulo": "NH₃"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "HCl",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "NaOH",
      "unit": ""
     }
    ],
    "explanation": "O próton é transferido à água. Dissociação libera hidróxido.",
    "table": {
     "columns": [
      "Característica",
      "HCl",
      "NaOH"
     ],
     "rows": [
      [
       "Classe",
       "Ácido",
       "Base"
      ],
      [
       "Em água / reação",
       "HCl + H₂O → H₃O⁺ + Cl⁻",
       "NaOH → Na⁺ + OH⁻"
      ],
      [
       "Observação",
       "Ácido forte em água",
       "Base forte solúvel"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Por que NH₃ pode ser uma base de Brønsted?",
    "options": [
     "Aceita um próton.",
     "Sempre contém grupo OH.",
     "Só doa prótons."
    ],
    "answer": 0,
    "explanation": "A definição de Brønsted depende de aceitação de H⁺, não da presença de OH no reagente."
   }
  },
  "teoria": {
   "abertura": "Na abordagem de Arrhenius, ácidos aumentam a concentração de H₃O⁺ em água e bases aumentam a de OH⁻.",
   "objetivos": [
    "Distinguir força de concentração em ácidos e bases",
    "Interpretar dissociação, ionização e neutralização"
   ],
   "prerequisitos": [
    "t_212"
   ],
   "secoes": [
    {
     "titulo": "Classificações dependem da definição escolhida",
     "resumo": "Na abordagem de Arrhenius, ácidos aumentam a concentração de H₃O⁺ em água e bases aumentam a de OH⁻. Brønsted–Lowry amplia a descrição: ácido doa próton e base o recebe. Sais são compostos iônicos que podem resultar de diferentes processos, não apenas de neutralização completa. Óxidos são compostos binários do oxigênio com outro elemento, respeitadas as convenções e exceções de nomenclatura. A mesma substância deve …"
    },
    {
     "titulo": "Dissociação, ionização e neutralização",
     "resumo": "Um sólido iônico solúvel pode liberar íons já presentes em sua estrutura por dissociação. Uma substância molecular pode reagir com água e gerar íons, processo frequentemente chamado de ionização. Na neutralização entre ácido forte e base forte em solução diluída, H₃O⁺ e OH⁻ formam água. A proporção necessária depende de quantos equivalentes ácidos e básicos reagem, e não somente do número de moléculas. Um ácido com …"
    },
    {
     "titulo": "Força, concentração e comportamento dos óxidos",
     "resumo": "Força ácida descreve a tendência à ionização em um meio; concentração informa quantidade por volume. Um ácido forte muito diluído não é sinônimo de solução mais concentrada em H₃O⁺ que qualquer ácido fraco. Óxidos podem apresentar comportamento ácido, básico, anfótero ou neutro nas classificações usuais. A fórmula ajuda, mas o comportamento depende da reação considerada. Para resolver uma classificação, escreva espé…"
    }
   ],
   "relacoes": [],
   "erroComum": "Uma espécie mostrada em água não significa que todo sólido se dissolveu ou que todo reagente se converteu. Leia as ressalvas de solubilidade e equilíbrio antes de interpretar a composição representada no recipiente."
  }
 },
 {
  "id": "t_216",
  "materia": "Química",
  "modulo": "Ligações e estrutura",
  "nivel": "Básico (Ensino Médio)",
  "numero": 10,
  "titulo": "Reações inorgânicas e balanceamento",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Balanceie a formação da água conferindo os átomos dos dois lados.",
   "ideia": "Balancear uma equação conserva cada elemento e a carga; alteram-se coeficientes, nunca os índices que definem as substâncias.",
   "formula": "a H₂ + b O₂ → c H₂O",
   "hipoteses": "Equação de contagem, sem realização experimental; a mistura H₂/O₂ não deve ser reproduzida.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Coeficiente de H₂",
     "min": 1,
     "max": 6,
     "passo": 1,
     "padrao": 2,
     "unidade": ""
    },
    {
     "key": "b",
     "rotulo": "Coeficiente de O₂",
     "min": 1,
     "max": 6,
     "passo": 1,
     "padrao": 1,
     "unidade": ""
    },
    {
     "key": "c",
     "rotulo": "Coeficiente de H₂O",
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
      "label": "Conservação",
      "value": "Balanceada",
      "unit": ""
     },
     {
      "label": "Saldo de H",
      "value": 0,
      "unit": "átomos"
     },
     {
      "label": "Saldo de O",
      "value": 0,
      "unit": "átomos"
     }
    ],
    "explanation": "Os dois elementos se conservam. A menor proporção inteira é 2:1:2.",
    "table": {
     "columns": [
      "Elemento",
      "Reagentes",
      "Produtos"
     ],
     "rows": [
      [
       "H",
       4,
       4
      ],
      [
       "O",
       2,
       2
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual alteração é permitida ao balancear a formação de água?",
    "options": [
     "Trocar H₂O por H₂O₂.",
     "Mudar coeficientes mantendo as fórmulas das substâncias.",
     "Apagar átomos não balanceados."
    ],
    "answer": 1,
    "explanation": "Coeficientes mudam quantidades relativas; índices mudam a identidade da substância."
   }
  },
  "teoria": {
   "abertura": "Uma equação química representa a transformação de reagentes em produtos, mas só expressa uma proporção válida quando está balanceada.",
   "objetivos": [
    "Balancear sem alterar a identidade das espécies",
    "Distinguir conservação estequiométrica de ocorrência da reação"
   ],
   "prerequisitos": [
    "t_215"
   ],
   "secoes": [
    {
     "titulo": "Uma equação conserva átomos e cargas",
     "resumo": "Uma equação química representa a transformação de reagentes em produtos, mas só expressa uma proporção válida quando está balanceada. O número de átomos de cada elemento deve ser igual nos dois lados. Em equações iônicas, a carga elétrica total também deve coincidir. Ajustar coeficientes muda a quantidade relativa das espécies; alterar índices internos muda a identidade das substâncias e, por isso, não constitui um …"
    },
    {
     "titulo": "A proporção resulta de uma contabilidade",
     "resumo": "No balanceamento por inspeção, conte cada elemento, escolha uma espécie com composição conveniente e ajuste os coeficientes sucessivamente. Grupos que permanecem intactos podem ser contados juntos. Ao final, reduza coeficientes inteiros pelo divisor comum quando houver. Em solução, a equação iônica líquida retira íons espectadores que não sofrem transformação. Uma precipitação é favorecida quando a mistura forma um …"
    },
    {
     "titulo": "Balancear não demonstra que a reação acontece",
     "resumo": "Conservar átomos e carga é condição necessária, mas não garante velocidade observável ou espontaneidade nas condições propostas. Temperatura, solvente, equilíbrio e barreiras de ativação influenciam o processo. Classificações como síntese, decomposição, deslocamento e dupla troca organizam padrões, mas não substituem a análise química. Também não é correto usar coeficientes da equação global como ordem de reação sem…"
    }
   ],
   "relacoes": [],
   "erroComum": "Duas equações podem ter o mesmo total de átomos e ainda trocar indevidamente elementos. Compare H com H, O com O e cada outro elemento separadamente; conservação exige igualdade de cada espécie atômica."
  }
 },
 {
  "id": "t_217",
  "materia": "Química",
  "modulo": "Ligações e estrutura",
  "nivel": "Básico (Ensino Médio)",
  "numero": 11,
  "titulo": "Número de oxidação e reações redox",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Acompanhe elétrons na transferência entre zinco e cobre(II).",
   "ideia": "Oxidação aumenta NOX e libera elétrons; redução diminui NOX e recebe elétrons. Zn é agente redutor; Cu²⁺ é agente oxidante.",
   "formula": "Zn + Cu²⁺ → Zn²⁺ + Cu; 2 e⁻ por evento",
   "hipoteses": "Contabilidade estequiométrica da reação completa, sem efeitos de equilíbrio ou passivação.",
   "controles": [
    {
     "key": "zn",
     "rotulo": "Zn disponível",
     "min": 0,
     "max": 5,
     "passo": 0.25,
     "padrao": 1,
     "unidade": "mol"
    },
    {
     "key": "cu",
     "rotulo": "Cu²⁺ disponível",
     "min": 0,
     "max": 5,
     "passo": 0.25,
     "padrao": 2,
     "unidade": "mol"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Zn oxidado",
      "value": 1,
      "unit": "mol"
     },
     {
      "label": "Elétrons transferidos",
      "value": 2,
      "unit": "mol e⁻"
     },
     {
      "label": "Cu depositado",
      "value": 63.546,
      "unit": "g"
     }
    ],
    "explanation": "A extensão é 1 mol. Zn: 0 → +2 (oxidação); Cu: +2 → 0 (redução). Zn limita.",
    "table": {
     "columns": [
      "Espécie",
      "Inicial (mol)",
      "Final (mol)"
     ],
     "rows": [
      [
       "Zn",
       1,
       0
      ],
      [
       "Cu²⁺",
       2,
       1
      ],
      [
       "Zn²⁺",
       0,
       1
      ],
      [
       "Cu",
       0,
       1
      ]
     ]
    }
   },
   "desafio": {
    "question": "Na reação Zn + Cu²⁺ → Zn²⁺ + Cu, quem perde elétrons?",
    "options": [
     "Zn",
     "Cu²⁺",
     "Nenhuma espécie"
    ],
    "answer": 0,
    "explanation": "O Zn aumenta seu NOX de 0 para +2; perde dois elétrons por átomo."
   }
  },
  "teoria": {
   "abertura": "O número de oxidação, ou NOX, é uma ferramenta de contabilidade eletrônica que atribui elétrons de ligações segundo convenções.",
   "objetivos": [
    "Identificar agentes oxidante e redutor",
    "Balancear transferência eletrônica conservando carga"
   ],
   "prerequisitos": [
    "t_216"
   ],
   "secoes": [
    {
     "titulo": "Número de oxidação é uma atribuição formal",
     "resumo": "O número de oxidação, ou NOX, é uma ferramenta de contabilidade eletrônica que atribui elétrons de ligações segundo convenções. Em uma espécie neutra, a soma dos NOX é zero; em um íon, corresponde à carga total. Elementos em substâncias simples têm NOX zero. Em compostos covalentes, NOX não representa necessariamente a carga real do átomo. Essa distinção evita confundir uma atribuição útil para reações com uma medid…"
    },
    {
     "titulo": "Oxidação e redução acontecem acopladas",
     "resumo": "Oxidação corresponde ao aumento do NOX, associado à perda formal de elétrons; redução corresponde à diminuição. O agente oxidante provoca a oxidação de outra espécie e ele próprio é reduzido. O agente redutor, por sua vez, é oxidado. Para balancear por semirreações, conserve átomos, complete oxigênio e hidrogênio conforme o meio e ajuste cargas com elétrons. Multiplique as semirreações para cancelar o mesmo número d…"
    },
    {
     "titulo": "O meio e as exceções mudam o resultado",
     "resumo": "Oxigênio costuma ter NOX −2, mas peróxidos, superóxidos e compostos com flúor exigem outras atribuições. Hidrogênio costuma ser +1, mas em hidretos de certos metais recebe −1. O meio ácido ou básico altera as espécies usadas no balanceamento, embora a conservação de carga permaneça obrigatória. Nem toda reação é redox: precipitações e neutralizações podem ocorrer sem mudança de NOX. Antes de procurar oxidante e redu…"
    }
   ],
   "relacoes": [],
   "erroComum": "Ao conferir uma reação redox, acompanhe separadamente átomos, carga e elétrons transferidos. A quantidade de elétrons não deve ser adicionada ao número de mols de cobre formado, pois são entidades diferentes."
  }
 }
]
```
