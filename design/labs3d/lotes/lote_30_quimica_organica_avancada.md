# Lote 30 de 43: Química, Orgânica avançada

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (5):
- `t_255`: Mecanismos de reação: SN1, SN2, E1 e E2
- `t_256`: Aromaticidade e substituição eletrofílica (já tem cena 3D: refaça mais densa)
- `t_257`: Estereoquímica e análise conformacional (já tem cena 3D: refaça mais densa)
- `t_258`: Química de carbonila: aldeídos, cetonas e ácidos
- `t_259`: Síntese orgânica e análise espectroscópica (noções)

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_30_quimica_organica_avancada.js` (as cenas 3D);
2. ```json com o arquivo `lote_30_quimica_organica_avancada.json` (o conteúdo de apoio).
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
  "id": "t_255",
  "materia": "Química",
  "modulo": "Orgânica avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 49,
  "titulo": "Mecanismos de reação: SN1, SN2, E1 e E2",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare mecanismo, lei de velocidade e estereoquímica de substituições e eliminações.",
   "ideia": "SN1/E1 passam por intermediário carbocátion em modelos simples; SN2/E2 são concertados. Substrato, solvente, nucleófilo/base e temperatura influenciam competição.",
   "formula": "SN1/E1: etapa lenta unimolecular; SN2/E2: etapa concertada bimolecular",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "SN1"
      },
      {
       "value": "1",
       "rotulo": "SN2"
      },
      {
       "value": "2",
       "rotulo": "E1"
      },
      {
       "value": "3",
       "rotulo": "E2"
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
       "rotulo": "SN1"
      },
      {
       "value": "1",
       "rotulo": "SN2"
      },
      {
       "value": "2",
       "rotulo": "E1"
      },
      {
       "value": "3",
       "rotulo": "E2"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "SN1",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "SN2",
      "unit": ""
     }
    ],
    "explanation": "SN1 não implica racemização perfeita em todos os casos devido a pares iônicos. A aproximação por trás dificulta reação em centro muito impedido.",
    "table": {
     "columns": [
      "Característica",
      "SN1",
      "SN2"
     ],
     "rows": [
      [
       "Etapas",
       "Ionização seguida de ataque",
       "Ataque e saída concertados"
      ],
      [
       "Lei de velocidade típica",
       "v=k[substrato]",
       "v=k[substrato][Nu]"
      ],
      [
       "Condição favorecedora",
       "Carbocátion estável; solvente ionizante",
       "Pouco impedimento; nucleófilo efetivo"
      ],
      [
       "Marca estrutural",
       "Pode haver rearranjo; racemização frequentemente parcial",
       "Inversão de configuração"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual mecanismo tipicamente produz inversão por ataque posterior em uma etapa?",
    "options": [
     "SN2",
     "SN1",
     "E1"
    ],
    "answer": 0,
    "explanation": "SN2 é concertado e a aproximação oposta ao grupo de saída inverte o centro estereogênico."
   }
  },
  "teoria": {
   "abertura": "SN2 descreve uma substituição concertada em que nucleófilo e substrato participam da etapa elementar determinante.",
   "objetivos": [
    "Comparar etapas e leis cinéticas de SN1, SN2, E1 e E2",
    "Interpretar competição usando estrutura, reagente e solvente"
   ],
   "prerequisitos": [
    "t_239",
    "t_251"
   ],
   "secoes": [
    {
     "titulo": "Substituições podem ocorrer em uma ou mais etapas",
     "resumo": "SN2 descreve uma substituição concertada em que nucleófilo e substrato participam da etapa elementar determinante. O ataque posterior em um centro tetraédrico apropriado produz inversão geométrica de configuração. SN1 envolve formação de um intermediário carbocatiônico na descrição clássica, seguida de ataque nucleofílico. A velocidade inicial ideal depende principalmente do substrato nessa etapa lenta. Rearranjos p…"
    },
    {
     "titulo": "Eliminações competem com substituições",
     "resumo": "E2 é uma eliminação concertada que envolve base, hidrogênio beta e grupo abandonador, frequentemente com exigência de disposição antiperiplanar. E1 compartilha a formação de carbocátion com SN1 e depois perde um próton para formar a insaturação. Substrato, força e volume da base, capacidade nucleofílica, solvente e temperatura influenciam a competição. Uma base forte e volumosa pode favorecer eliminação por razões d…"
    },
    {
     "titulo": "A previsão precisa reunir várias evidências",
     "resumo": "Impedimento espacial dificulta SN2, enquanto estabilidade de carbocátions favorece certas vias unimoleculares. Solventes próticos e apróticos podem afetar solvatação e reatividade de modo diferente. Leis cinéticas, estereoquímica e rearranjos são evidências complementares do mecanismo. Não se deve usar apenas o nome do solvente ou a temperatura para garantir um produto. A classificação apresentada pressupõe substrat…"
    }
   ],
   "relacoes": [
    "vSN2 = k[S][Nu]; vSN1 ideal = k[S]"
   ],
   "erroComum": "Uma base forte ou um solvente polar não decide sozinho toda a reação. Combine estrutura do substrato, reagente, geometria e condições; os cartões apresentam tendências e mecanismos ideais, não previsões universais de produto."
  }
 },
 {
  "id": "t_256",
  "materia": "Química",
  "modulo": "Orgânica avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 50,
  "titulo": "Aromaticidade e substituição eletrofílica",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Teste os requisitos de aromaticidade em anéis conjugados.",
   "ideia": "A regra 4n+2 aplica-se a sistemas cíclicos, planos e continuamente conjugados. Contar elétrons π sem verificar geometria e conjugação não basta.",
   "formula": "Aromático: 4n+2 e⁻ π, ciclo plano e conjugado",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Benzeno"
      },
      {
       "value": "1",
       "rotulo": "Ciclobutadieno"
      },
      {
       "value": "2",
       "rotulo": "Ciclooctatetraeno"
      },
      {
       "value": "3",
       "rotulo": "Ânion ciclopentadienila"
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
       "rotulo": "Benzeno"
      },
      {
       "value": "1",
       "rotulo": "Ciclobutadieno"
      },
      {
       "value": "2",
       "rotulo": "Ciclooctatetraeno"
      },
      {
       "value": "3",
       "rotulo": "Ânion ciclopentadienila"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Benzeno",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Ciclobutadieno",
      "unit": ""
     }
    ],
    "explanation": "O sistema de seis elétrons π se deslocaliza pelo anel. O número 4n é desestabilizador sob requisitos de antiaromaticidade.",
    "table": {
     "columns": [
      "Característica",
      "Benzeno",
      "Ciclobutadieno"
     ],
     "rows": [
      [
       "Elétrons π",
       "6",
       "4"
      ],
      [
       "Plano/conjugado",
       "Sim",
       "Sistema conjugado plano ideal"
      ],
      [
       "Classificação no modelo",
       "Aromático",
       "Antiaromático no ideal"
      ],
      [
       "Comportamento relevante",
       "Substituição eletrofílica preserva aromaticidade global",
       "Muito reativo; distorce a estrutura"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Oito elétrons π bastam para chamar todo anel de antiaromático?",
    "options": [
     "Sim, basta contar.",
     "Não; planaridade e conjugação contínua também importam.",
     "Todo anel é aromático."
    ],
    "answer": 1,
    "explanation": "Ciclooctatetraeno usual não é plano e é classificado como não aromático."
   }
  },
  "teoria": {
   "abertura": "Um anel não é automaticamente aromático.",
   "objetivos": [
    "Aplicar os critérios de aromaticidade com contagem eletrônica",
    "Explicar por que substituições são frequentes em anéis aromáticos"
   ],
   "prerequisitos": [
    "t_232",
    "t_244"
   ],
   "secoes": [
    {
     "titulo": "Aromaticidade exige um sistema eletrônico específico",
     "resumo": "Um anel não é automaticamente aromático. No tratamento de Hückel para sistemas simples, aromaticidade requer estrutura cíclica, aproximadamente plana, conjugação contínua de orbitais p e 4n+2 elétrons pi, com n inteiro não negativo. Essa organização produz estabilização característica. Um sistema plano conjugado com 4n elétrons pi pode ser antiaromático; se perder planicidade ou conjugação contínua, a classificação …"
    },
    {
     "titulo": "Pares livres e cargas alteram a contagem",
     "resumo": "Em heterociclos, um par de elétrons de um heteroátomo pode participar do sistema pi ou permanecer em um orbital fora dele, dependendo da estrutura. Não se deve somar todos os pares livres indiscriminadamente. Íons cíclicos também podem satisfazer os critérios, e mudar a carga pode alterar a ocupação eletrônica. Formas de ressonância ajudam a representar a deslocalização, mas não são moléculas alternando rapidamente …"
    },
    {
     "titulo": "Substituição preserva a estabilização do anel",
     "resumo": "Na substituição eletrofílica aromática, o ataque do eletrófilo forma um intermediário cuja aromaticidade é temporariamente interrompida; a perda de próton restaura o sistema e produz substituição. Uma adição permanente ao anel perderia essa estabilização em muitos casos. Substituintes modificam velocidade e orientação por efeitos eletrônicos, mas também há efeitos espaciais e condições de reação. A previsão de posiç…"
    }
   ],
   "relacoes": [
    "Número de elétrons pi = 4n + 2"
   ],
   "erroComum": "Um número favorável de elétrons não basta se o caminho não for cíclico, plano e conjugado. Confira essas condições antes da conta; a regra não transforma qualquer conjunto de ligações em um sistema aromático."
  }
 },
 {
  "id": "t_257",
  "materia": "Química",
  "modulo": "Orgânica avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 51,
  "titulo": "Estereoquímica e análise conformacional",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Gire o diedro do butano e compare conformações.",
   "ideia": "Conformações interconvertem por rotação de ligações simples; configurações R/S não mudam apenas por rotação. No butano, anti costuma ser mais estável que gauche, e eclipsamentos elevam energia.",
   "formula": "Perfil esquemático E(θ), periódico em 360°",
   "hipoteses": "Energias ilustrativas qualitativas, interpoladas entre anti/gauche/eclipsadas; não são valores experimentais ou cálculo quântico.",
   "controles": [
    {
     "key": "angle",
     "rotulo": "Ângulo diedro",
     "min": 0,
     "max": 360,
     "passo": 15,
     "padrao": 180,
     "unidade": "°"
    },
    {
     "key": "view",
     "rotulo": "Representação",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Energia conformacional"
      },
      {
       "value": "1",
       "rotulo": "Relação estereoquímica"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Conformação",
      "value": "anti",
      "unit": ""
     },
     {
      "label": "Energia esquemática",
      "value": 0,
      "unit": "unidades ilustrativas"
     },
     {
      "label": "Conectividade",
      "value": "Conservada",
      "unit": ""
     }
    ],
    "explanation": "A energia compara tensões torsionais e aproximação dos grupos; o mínimo anti coloca metilas afastadas."
   },
   "desafio": {
    "question": "A rotação em uma ligação simples do butano gera…",
    "options": [
     "Nova fórmula molecular.",
     "Obrigatoriamente um enantiômero.",
     "Outra conformação com a mesma conectividade."
    ],
    "answer": 2,
    "explanation": "A rotação não altera a sequência de ligações entre átomos."
   }
  },
  "teoria": {
   "abertura": "Conformações são disposições espaciais acessíveis por movimentos como rotação em ligações simples, sem mudar a conectividade.",
   "objetivos": [
    "Distinguir conformação de configuração",
    "Analisar cadeiras e projeções sem perder a orientação espacial"
   ],
   "prerequisitos": [
    "t_237"
   ],
   "secoes": [
    {
     "titulo": "Conformação e configuração representam diferenças distintas",
     "resumo": "Conformações são disposições espaciais acessíveis por movimentos como rotação em ligações simples, sem mudar a conectividade. Configurações descrevem relações estereoquímicas cuja interconversão exige processos além dessas rotações ordinárias. Em etano e butano, projeções adequadas permitem comparar arranjos alternados e eclipsados. A energia varia com interações eletrônicas e aproximações espaciais, de modo que nem…"
    },
    {
     "titulo": "Anéis impõem restrições geométricas",
     "resumo": "O ciclohexano pode adotar conformações de cadeira nas quais substituintes ocupam posições axiais ou equatoriais. A inversão da cadeira troca essas posições, mas preserva a relação acima ou abaixo do anel e, portanto, não transforma automaticamente cis em trans. Grupos volumosos frequentemente preferem posições equatoriais por reduzir interações desfavoráveis. A análise de moléculas dissubstituídas exige acompanhar s…"
    },
    {
     "titulo": "Representações devem preservar a informação espacial",
     "resumo": "Projeções de Newman, Fischer e desenhos em perspectiva usam convenções diferentes. Rotacionar um desenho no papel nem sempre equivale a uma operação permitida sobre a representação. Para atribuir R ou S, ordene prioridades e coloque a orientação correta antes de ler a sequência. A inversão geométrica em uma reação não garante necessariamente trocar a letra R por S se as prioridades dos grupos também mudarem. A inter…"
    }
   ],
   "relacoes": [],
   "erroComum": "O perfil utiliza valores e segmentos definidos para ensinar tendências. Não atribua precisão experimental às alturas ou à interpolação; use o desenho para comparar conformações dentro desse modelo explícito, não para prever uma medida de laboratório."
  }
 },
 {
  "id": "t_258",
  "materia": "Química",
  "modulo": "Orgânica avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 52,
  "titulo": "Química de carbonila: aldeídos, cetonas e ácidos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare reatividade de aldeídos, cetonas e derivados carboxílicos.",
   "ideia": "A polarização C=O torna o carbono eletrofílico. Aldeídos/cetonas podem sofrer adição nucleofílica; derivados acílicos com grupo de saída podem sofrer substituição nucleofílica acílica.",
   "formula": "Cδ+=Oδ−: ataque nucleofílico no carbono",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Aldeído + redução"
      },
      {
       "value": "1",
       "rotulo": "Cetona + redução"
      },
      {
       "value": "2",
       "rotulo": "Ácido + álcool"
      },
      {
       "value": "3",
       "rotulo": "Éster + água"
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
       "rotulo": "Aldeído + redução"
      },
      {
       "value": "1",
       "rotulo": "Cetona + redução"
      },
      {
       "value": "2",
       "rotulo": "Ácido + álcool"
      },
      {
       "value": "3",
       "rotulo": "Éster + água"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Aldeído + redução",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Cetona + redução",
      "unit": ""
     }
    ],
    "explanation": "A redução do etanal produz etanol. A redução da propanona produz propan-2-ol.",
    "table": {
     "columns": [
      "Característica",
      "Aldeído + redução",
      "Cetona + redução"
     ],
     "rows": [
      [
       "Estrutura",
       "R–CHO",
       "R–CO–R′"
      ],
      [
       "Transformação exemplar",
       "Adição de H / redução",
       "Adição de H / redução"
      ],
      [
       "Produto",
       "Álcool primário",
       "Álcool secundário"
      ],
      [
       "Diferença central",
       "Carbonila terminal",
       "Dois grupos carbônicos"
      ]
     ]
    }
   },
   "desafio": {
    "question": "A redução da propanona produz tipicamente…",
    "options": [
     "Propan-2-ol.",
     "Propanal por troca de posição.",
     "Metano exclusivamente."
    ],
    "answer": 0,
    "explanation": "A carbonila interna é reduzida a hidroxila, preservando o esqueleto carbônico."
   }
  },
  "teoria": {
   "abertura": "A ligação C=O apresenta distribuição eletrônica desigual, deixando o carbono relativamente eletrofílico e o oxigênio relativamente rico em elétrons.",
   "objetivos": [
    "Relacionar polarização da carbonila ao ataque nucleofílico",
    "Distinguir adição de substituição acílica"
   ],
   "prerequisitos": [
    "t_233",
    "t_239"
   ],
   "secoes": [
    {
     "titulo": "A carbonila é polarizada",
     "resumo": "A ligação C=O apresenta distribuição eletrônica desigual, deixando o carbono relativamente eletrofílico e o oxigênio relativamente rico em elétrons. Essa polarização favorece ataques nucleofílicos em muitas reações. Aldeídos e cetonas diferem na vizinhança do carbono carbonílico, o que influencia impedimento espacial e efeitos eletrônicos. A reatividade também depende do meio: protonar o oxigênio pode aumentar a ele…"
    },
    {
     "titulo": "Adição e substituição acílica seguem caminhos distintos",
     "resumo": "Em aldeídos e cetonas, ataques nucleofílicos frequentemente levam a produtos de adição, após etapas de transferência de prótons. Em derivados de ácidos carboxílicos com grupo abandonador adequado, pode ocorrer adição seguida de eliminação, resultando em substituição acílica. A qualidade do grupo abandonador e a estabilização por ressonância influenciam a reatividade relativa. Não basta identificar C=O para prever o …"
    },
    {
     "titulo": "Condições determinam seletividade e equilíbrio",
     "resumo": "Água, álcool, amina e agentes redutores podem gerar transformações diferentes conforme a função inicial e a catálise. Algumas adições são reversíveis, e a composição final depende do equilíbrio. Hidrogênios alfa podem participar de enolização e de reações de formação de ligações carbono–carbono, mas isso exige estrutura e condições compatíveis. Ao propor uma conversão, acompanhe conservação de átomos, cargas e grupo…"
    }
   ],
   "relacoes": [],
   "erroComum": "O grupo ligado ao carbono carbonílico muda as possibilidades de reação. Compare aldeído, cetona e éster pela estrutura completa; a presença de C=O não garante o mesmo produto ou mecanismo em todas as condições."
  }
 },
 {
  "id": "t_259",
  "materia": "Química",
  "modulo": "Orgânica avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 53,
  "titulo": "Síntese orgânica e análise espectroscópica (noções)",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Cruze evidências espectroscópicas para escolher uma estrutura compatível.",
   "ideia": "IR informa grupos funcionais; RMN informa ambientes e conectividade; espectrometria de massas auxilia na massa molecular e fragmentos. Uma banda isolada raramente define toda a estrutura.",
   "formula": "Hipótese estrutural deve explicar múltiplas evidências",
   "hipoteses": "Espectros descritos de modo qualitativo e simplificado; faixas variam com ambiente e método. Nenhum dado instrumental foi gerado ou medido.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Etanol"
      },
      {
       "value": "1",
       "rotulo": "Propanona"
      },
      {
       "value": "2",
       "rotulo": "Ácido etanoico"
      },
      {
       "value": "3",
       "rotulo": "Etanoato de etila"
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
       "rotulo": "Etanol"
      },
      {
       "value": "1",
       "rotulo": "Propanona"
      },
      {
       "value": "2",
       "rotulo": "Ácido etanoico"
      },
      {
       "value": "3",
       "rotulo": "Etanoato de etila"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Etanol",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Propanona",
      "unit": ""
     }
    ],
    "explanation": "Conjunto de sinais é compatível com álcool; integrações e deslocamentos ajudam a confirmar. Simetria explica equivalência de seis H das duas metilas.",
    "table": {
     "columns": [
      "Característica",
      "Etanol",
      "Propanona"
     ],
     "rows": [
      [
       "Fórmula / massa nominal",
       "C₂H₆O / 46",
       "C₃H₆O / 58"
      ],
      [
       "Sinal IR ilustrativo",
       "O–H largo; ausência de C=O",
       "C=O forte perto de 1715 cm⁻¹"
      ],
      [
       "RMN de ¹H simplificada",
       "CH₃ e CH₂ acoplados; OH variável",
       "Metilas equivalentes: um sinal de 6H"
      ],
      [
       "Síntese/transformação relacionada",
       "Hidratação de eteno (condições adequadas)",
       "Oxidação de propan-2-ol"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Uma banda C=O isolada identifica de forma única uma molécula orgânica?",
    "options": [
     "Sim, qualquer carbonila define acetona.",
     "Não; é necessário combinar outras evidências.",
     "Sim, não há outros compostos carbonílicos."
    ],
    "answer": 1,
    "explanation": "Muitos grupos possuem carbonila; fórmula, outras bandas e RMN restringem as hipóteses."
   }
  },
  "teoria": {
   "abertura": "Uma fórmula molecular restringe a contagem de átomos, mas geralmente admite várias estruturas.",
   "objetivos": [
    "Combinar fórmula e evidências espectroscópicas",
    "Distinguir uma proposta de síntese de sua validação experimental"
   ],
   "prerequisitos": [
    "t_235",
    "t_236",
    "t_258"
   ],
   "secoes": [
    {
     "titulo": "Identificar uma estrutura exige combinar evidências",
     "resumo": "Uma fórmula molecular restringe a contagem de átomos, mas geralmente admite várias estruturas. Informações de espectroscopia e reatividade ajudam a reduzir possibilidades. Infravermelho revela absorções associadas a vibrações e pode sugerir grupos funcionais. Ressonância magnética nuclear fornece informações sobre ambientes químicos e vizinhanças de certos núcleos. Espectrometria de massas acrescenta dados sobre mas…"
    },
    {
     "titulo": "Cada técnica responde a uma pergunta diferente",
     "resumo": "Uma banda compatível com carbonila no infravermelho não decide sozinha se há aldeído, cetona, ácido ou éster. Na RMN, número de sinais, integração e acoplamentos precisam ser considerados junto à simetria e ao tipo de núcleo observado. Um pico de massa pode corresponder a íon molecular ou fragmento, conforme o processo de ionização. A proposta estrutural deve explicar simultaneamente composição e evidências, e sinai…"
    },
    {
     "titulo": "Planejar síntese é raciocinar para trás e verificar para frente",
     "resumo": "Na análise retrosintética, uma estrutura alvo é relacionada a precursores possíveis por desconexões conceituais. Depois, é necessário verificar se transformações conhecidas permitem reconstruir o alvo com seletividade e compatibilidade entre grupos funcionais. Rendimento, número de etapas, disponibilidade de reagentes e separação de produtos influenciam a viabilidade. Uma rota desenhada não prova que o processo func…"
    }
   ],
   "relacoes": [],
   "erroComum": "Um sinal sugestivo de grupo funcional não identifica sozinho toda a molécula. Cruze a informação com fórmula e outros sinais, e mantenha hipóteses alternativas quando os dados disponíveis não permitirem distingui-las."
  }
 }
]
```
