# Lote 19 de 43: Física, Eletromagnetismo avançado

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (5):
- `t_198`: Lei de Gauss
- `t_199`: Circuitos RC e RL; regime transitório
- `t_200`: Circuitos de corrente alternada
- `t_201`: Movimento de partículas em campos E e B (já tem cena 3D: refaça mais densa)
- `t_202`: Ondas eletromagnéticas (já tem cena 3D: refaça mais densa)

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_19_fisica_eletromagnetismo_avancado.js` (as cenas 3D);
2. ```json com o arquivo `lote_19_fisica_eletromagnetismo_avancado.json` (o conteúdo de apoio).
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
  "id": "t_198",
  "materia": "Física",
  "modulo": "Eletromagnetismo avançado",
  "nivel": "Avançado (ITA/IME)",
  "numero": 77,
  "titulo": "Lei de Gauss",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Escolha uma superfície gaussiana ao redor de uma carga esférica.",
   "ideia": "O fluxo total depende da carga encerrada. O campo pode ser extraído diretamente pela simetria esférica; fluxo nulo não implica campo nulo em qualquer geometria.",
   "formula": "Φ_E=Q_int/ε₀; esfera uniforme: E_in=kQr/R³; E_out=kQ/r²",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "Q",
     "rotulo": "Carga total",
     "min": -5,
     "max": 5,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "μC"
    },
    {
     "key": "radius",
     "rotulo": "Raio da esfera carregada",
     "min": 0.5,
     "max": 2,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "m"
    },
    {
     "key": "r",
     "rotulo": "Raio da superfície gaussiana",
     "min": 0.1,
     "max": 4,
     "passo": 0.1,
     "padrao": 2,
     "unidade": "m"
    },
    {
     "key": "kind",
     "rotulo": "Distribuição",
     "tipo": "select",
     "opcoes": [
      {
       "value": "solid",
       "rotulo": "Isolante uniformemente carregado"
      },
      {
       "value": "shell",
       "rotulo": "Casca condutora fina"
      }
     ],
     "padrao": "solid"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Campo radial",
      "value": 4493.775896130585,
      "unit": "N/C"
     },
     {
      "label": "Fluxo total",
      "value": 225881.8134746038,
      "unit": "N·m²/C"
     },
     {
      "label": "Carga encerrada",
      "value": 2,
      "unit": "μC"
     }
    ],
    "explanation": "Em r=R, o modelo de casca usa o limite externo. Para a casca, há descontinuidade do campo na superfície; no isolante uniforme, ele é contínuo."
   },
   "desafio": {
    "question": "Uma superfície fechada envolve carga líquida zero. Seu fluxo elétrico total é:",
    "options": [
     "Sempre positivo",
     "Zero, mesmo que haja campo em pontos da superfície",
     "Infinito"
    ],
    "answer": 1,
    "explanation": "A lei de Gauss relaciona fluxo líquido e carga encerrada."
   }
  },
  "teoria": {
   "abertura": "O fluxo elétrico quantifica a contribuição normal do campo através de uma superfície.",
   "objetivos": [
    "Distinguir distribuições esféricas",
    "Calcular carga encerrada"
   ],
   "prerequisitos": [
    "t_169"
   ],
   "secoes": [
    {
     "titulo": "Fluxo elétrico considera uma superfície orientada",
     "resumo": "O fluxo elétrico quantifica a contribuição normal do campo através de uma superfície. Um campo paralelo à superfície não contribui ao fluxo local; um campo no sentido da normal contribui positivamente. Em uma superfície fechada, a normal é convencionalmente escolhida para fora. Somar as contribuições de toda a superfície produz o fluxo líquido, que pode ser zero mesmo quando o campo é intenso em vários de seus ponto…"
    },
    {
     "titulo": "Carga interna determina o fluxo líquido",
     "resumo": "A lei de Gauss relaciona o fluxo elétrico por uma superfície fechada à carga líquida contida em seu interior. Cargas externas podem alterar o campo sobre a superfície, mas suas contribuições de entrada e saída se compensam no fluxo total. A lei vale para qualquer superfície fechada; a escolha de uma esfera, cilindro ou caixa é uma estratégia de cálculo. A superfície gaussiana é imaginária e não precisa corresponder …"
    },
    {
     "titulo": "Simetria é necessária para isolar o campo",
     "resumo": "Conhecer o fluxo não determina automaticamente o campo em cada ponto. Para retirar a intensidade do campo da integral, é necessário justificar que ela é constante nas regiões relevantes e que sua direção tem uma relação conhecida com a superfície. Distribuições esféricas, cilíndricas muito longas ou planos idealmente infinitos oferecem simetrias úteis. Uma carga fora do centro de uma esfera conserva o mesmo fluxo to…"
    }
   ],
   "relacoes": [
    "∮E⃗·n̂ dA = Q_interna/ε₀"
   ],
   "erroComum": "Dentro da esfera isolante uniforme, a superfície gaussiana envolve apenas a fração de carga proporcional ao volume. Calcule Q_enc antes do campo; para a casca condutora, uma superfície inteiramente interna não envolve carga."
  }
 },
 {
  "id": "t_199",
  "materia": "Física",
  "modulo": "Eletromagnetismo avançado",
  "nivel": "Avançado (ITA/IME)",
  "numero": 78,
  "titulo": "Circuitos RC e RL; regime transitório",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Acompanhe a carga de um capacitor ou o crescimento de corrente em um indutor.",
   "ideia": "Capacitores impedem variação instantânea de tensão; indutores impedem variação instantânea de corrente. A constante de tempo depende do tipo de circuito.",
   "formula": "RC: q=CU(1−e⁻ᵗ/ᴿᶜ); RL: I=(U/R)(1−e⁻ᴿᵗ/ᴸ)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Circuito",
     "tipo": "select",
     "opcoes": [
      {
       "value": "RC",
       "rotulo": "RC: C=100 μF"
      },
      {
       "value": "RL",
       "rotulo": "RL: L=100 mH"
      }
     ],
     "padrao": "RC"
    },
    {
     "key": "U",
     "rotulo": "Tensão contínua aplicada",
     "min": 1,
     "max": 24,
     "passo": 1,
     "padrao": 12,
     "unidade": "V"
    },
    {
     "key": "R",
     "rotulo": "Resistência",
     "min": 10,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "Ω"
    },
    {
     "key": "time",
     "rotulo": "Tempo em constantes de tempo",
     "min": 0,
     "max": 5,
     "passo": 0.1,
     "padrao": 1,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Tensão no capacitor",
      "value": 7.585446705942692,
      "unit": "V"
     },
     {
      "label": "Corrente de carga",
      "value": 0.08829106588114616,
      "unit": "A"
     },
     {
      "label": "Constante de tempo",
      "value": 5,
      "unit": "ms"
     },
     {
      "label": "Tempo real",
      "value": 5,
      "unit": "ms"
     }
    ],
    "explanation": "Capacitor inicialmente descarregado e fonte ideal conectada em t=0."
   },
   "desafio": {
    "question": "Após uma constante de tempo, a grandeza que cresce exponencialmente alcança aproximadamente:",
    "options": [
     "100% do limite",
     "50% do limite",
     "63,2% do limite"
    ],
    "answer": 2,
    "explanation": "1−e⁻¹≈0,632."
   }
  },
  "teoria": {
   "abertura": "Capacitores armazenam energia em campo elétrico e indutores em campo magnético.",
   "objetivos": [
    "Comparar escalas transitórias",
    "Calcular constante de tempo RC"
   ],
   "prerequisitos": [
    "t_171",
    "t_175",
    "t_180"
   ],
   "secoes": [
    {
     "titulo": "Armazenamento impede mudanças instantâneas comuns",
     "resumo": "Capacitores armazenam energia em campo elétrico e indutores em campo magnético. Em circuitos com resistores, essas formas de armazenamento produzem intervalos de ajuste após uma chave ser acionada. A tensão de um capacitor não muda instantaneamente sem uma corrente impulsiva idealizada; a corrente de um indutor não muda instantaneamente sem uma tensão impulsiva. Portanto, as condições imediatamente antes e depois da…"
    },
    {
     "titulo": "Exponenciais aproximam o regime final",
     "resumo": "Em um circuito RC simples, a tensão do capacitor se aproxima exponencialmente do valor final. A diferença entre o valor atual e o final diminui por um mesmo fator a cada constante de tempo. Em um circuito RL, ocorre comportamento análogo para a corrente. Após uma constante de tempo, cerca de sessenta e três por cento de uma mudança crescente foi completada; isso não significa que o processo terminou. O modelo expone…"
    },
    {
     "titulo": "Resistência vista pelo elemento e energia",
     "resumo": "A constante de tempo depende da resistência equivalente vista pelo elemento armazenador, conforme a configuração do circuito. Não basta escolher qualquer resistor presente no desenho. Durante a carga de um capacitor ou o estabelecimento de corrente em um indutor, parte da energia fornecida pode ser dissipada nas resistências. Ao desligar uma fonte, a energia armazenada pode manter correntes temporárias. Indutores re…"
    }
   ],
   "relacoes": [
    "x(t) = x_f + (x₀−x_f)e^(−t/τ); τ_RC = R_eqC; τ_RL = L/R_eq"
   ],
   "erroComum": "O controle mostra quantas constantes de tempo transcorreram. Se R muda, τ também muda; duas telas com t/τ=1 podem representar durações distintas, embora a fração de crescimento exponencial seja igual."
  }
 },
 {
  "id": "t_200",
  "materia": "Física",
  "modulo": "Eletromagnetismo avançado",
  "nivel": "Avançado (ITA/IME)",
  "numero": 79,
  "titulo": "Circuitos de corrente alternada",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Varra a frequência de um circuito RLC em série.",
   "ideia": "A impedância combina resistência e diferença entre reatâncias indutiva e capacitiva. A ressonância em série ocorre quando as reatâncias se cancelam.",
   "formula": "Z=√[R²+(ωL−1/ωC)²]; I_rms=U_rms/Z",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "freq",
     "rotulo": "Frequência da fonte",
     "min": 10,
     "max": 1000,
     "passo": 10,
     "padrao": 100,
     "unidade": "Hz"
    },
    {
     "key": "R",
     "rotulo": "Resistência",
     "min": 10,
     "max": 100,
     "passo": 5,
     "padrao": 30,
     "unidade": "Ω"
    },
    {
     "key": "L",
     "rotulo": "Indutância",
     "min": 10,
     "max": 200,
     "passo": 10,
     "padrao": 100,
     "unidade": "mH"
    },
    {
     "key": "C",
     "rotulo": "Capacitância",
     "min": 1,
     "max": 100,
     "passo": 1,
     "padrao": 10,
     "unidade": "μF"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Corrente eficaz",
      "value": 0.11894524510755154,
      "unit": "A"
     },
     {
      "label": "Impedância",
      "value": 100.88675666815831,
      "unit": "Ω"
     },
     {
      "label": "Frequência de ressonância",
      "value": 159.15494309189532,
      "unit": "Hz"
     },
     {
      "label": "Defasagem tensão-corrente",
      "value": -72.70070580198679,
      "unit": "°"
     },
     {
      "label": "Potência média",
      "value": 0.4244391400108654,
      "unit": "W"
     }
    ],
    "explanation": "Fonte de 12 V eficazes; elementos ideais em série. Defasagem positiva: corrente atrasa a tensão; negativa: adianta."
   },
   "desafio": {
    "question": "Na ressonância de um RLC série ideal com R>0, a impedância é:",
    "options": [
     "R",
     "Zero",
     "X_L+X_C"
    ],
    "answer": 0,
    "explanation": "As reatâncias se cancelam, restando a resistência."
   }
  },
  "teoria": {
   "abertura": "Em corrente alternada senoidal, tensão e corrente variam periodicamente e podem não atingir seus máximos ao mesmo tempo.",
   "objetivos": [
    "Interpretar fase em RLC",
    "Calcular impedância e corrente"
   ],
   "prerequisitos": [
    "t_172",
    "t_180",
    "t_199"
   ],
   "secoes": [
    {
     "titulo": "Tensão e corrente podem oscilar com fases diferentes",
     "resumo": "Em corrente alternada senoidal, tensão e corrente variam periodicamente e podem não atingir seus máximos ao mesmo tempo. Resistores, capacitores e indutores respondem de formas distintas à variação temporal. No resistor ideal, tensão e corrente estão em fase. No indutor ideal, a corrente se atrasa em relação à tensão; no capacitor ideal, adianta-se. A diferença de fase afeta a potência média convertida em outras for…"
    },
    {
     "titulo": "Impedância reúne resistência e reatância",
     "resumo": "A impedância descreve a relação entre amplitudes e fases de tensão e corrente no regime senoidal. A reatância indutiva cresce com a frequência, enquanto a capacitiva diminui. Em um circuito RLC série, as contribuições reativas possuem sinais opostos e podem se cancelar em uma frequência de ressonância. Nesse ponto, a impedância do modelo ideal fica puramente resistiva. Fora da ressonância, somar diretamente módulos …"
    },
    {
     "titulo": "Valores eficazes e potência média",
     "resumo": "O valor eficaz de uma tensão senoidal é o valor contínuo que produziria o mesmo aquecimento em um resistor. Ele é menor que a amplitude pelo fator raiz de dois. O produto de tensão e corrente eficazes corresponde à potência aparente; a potência ativa inclui o cosseno da diferença de fase. Capacitores e indutores ideais alternam armazenamento e devolução de energia sem dissipação média, enquanto resistores a dissipam…"
    }
   ],
   "relacoes": [
    "X_L = ωL; X_C = 1/(ωC); |Z| = √[R²+(X_L−X_C)²]; P = V_rmsI_rms cos φ"
   ],
   "erroComum": "A contribuição indutiva e a capacitiva têm sinais opostos na impedância. Use X_L−X_C antes de combinar com R em quadratura; somar todos os módulos elimina indevidamente a possibilidade de ressonância."
  }
 },
 {
  "id": "t_201",
  "materia": "Física",
  "modulo": "Eletromagnetismo avançado",
  "nivel": "Avançado (ITA/IME)",
  "numero": 80,
  "titulo": "Movimento de partículas em campos E e B",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Compare forças elétrica e magnética em campos cruzados.",
   "ideia": "Uma carga em campos elétrico e magnético sofre força de Lorentz. Em um seletor de velocidades com E e v×B opostos, v=E/B permite trajetória reta.",
   "formula": "F=q(E−vB); v_seletor=E/B; raio em B puro=mv/(|q|B)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "E",
     "rotulo": "Campo elétrico",
     "min": 0,
     "max": 10000,
     "passo": 500,
     "padrao": 5000,
     "unidade": "V/m"
    },
    {
     "key": "B",
     "rotulo": "Campo magnético",
     "min": 0.01,
     "max": 0.2,
     "passo": 0.01,
     "padrao": 0.05,
     "unidade": "T"
    },
    {
     "key": "v",
     "rotulo": "Velocidade do próton",
     "min": 10,
     "max": 300,
     "passo": 10,
     "padrao": 100,
     "unidade": "km/s"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Força transversal líquida",
      "value": 0,
      "unit": "N"
     },
     {
      "label": "Velocidade selecionada",
      "value": 100,
      "unit": "km/s"
     },
     {
      "label": "Raio se E fosse desligado",
      "value": 20.879369857917922,
      "unit": "mm"
     }
    ],
    "explanation": "Próton não relativístico; E e v×B em sentidos opostos. O raio indicado é hipótese de campo magnético puro, não a trajetória geral nos campos cruzados."
   },
   "desafio": {
    "question": "No seletor de velocidades, a condição de força transversal nula é:",
    "options": [
     "v=EB",
     "v=E/B",
     "v=B/E"
    ],
    "answer": 1,
    "explanation": "qE=qvB cancela a carga."
   }
  },
  "teoria": {
   "abertura": "Uma partícula carregada pode sofrer simultaneamente força elétrica e magnética.",
   "objetivos": [
    "Interpretar sinal da carga no seletor",
    "Calcular velocidade selecionada"
   ],
   "prerequisitos": [
    "t_169",
    "t_178"
   ],
   "secoes": [
    {
     "titulo": "Campos elétrico e magnético atuam de modos distintos",
     "resumo": "Uma partícula carregada pode sofrer simultaneamente força elétrica e magnética. A parcela elétrica depende do campo e da carga, podendo alterar a rapidez e a energia cinética. A parcela magnética depende também da velocidade e é perpendicular a ela, desviando o movimento sem realizar trabalho sobre a partícula. Somar as duas parcelas vetorialmente é essencial: comparar apenas seus módulos não determina o movimento q…"
    },
    {
     "titulo": "Campos cruzados podem selecionar velocidades",
     "resumo": "Em uma região com campos elétrico e magnético perpendiculares, uma orientação adequada da velocidade faz as duas forças apontarem em sentidos opostos. Para um valor específico da rapidez, seus módulos se igualam e a partícula atravessa a região sem desvio. Esse equilíbrio depende da direção, e não apenas da igualdade numérica. O sinal da carga inverte ambas as forças, mantendo a condição de cancelamento para a mesma…"
    },
    {
     "titulo": "Curvatura permite analisar momento e carga",
     "resumo": "Após atravessar um seletor, uma partícula pode entrar numa região de campo magnético uniforme e seguir trajetória circular se sua velocidade for perpendicular ao campo. O raio permite relacionar momento, carga e campo. A aproximação clássica usa momento igual a massa vezes velocidade; em regime relativístico, o momento precisa ser corrigido. Se houver componente paralela ao campo, surge trajetória helicoidal. Campos…"
    }
   ],
   "relacoes": [
    "F⃗ = q(E⃗ + v⃗×B⃗); v_selecionada = E/B; r = p_perp/(|q|B)"
   ],
   "erroComum": "A expressão r=mv/(|q|B) pressupõe movimento perpendicular em campo magnético puro. No seletor, o campo elétrico também atua; quando as forças se cancelam, a trajetória ideal é reta, apesar do raio hipotético finito."
  }
 },
 {
  "id": "t_202",
  "materia": "Física",
  "modulo": "Eletromagnetismo avançado",
  "nivel": "Avançado (ITA/IME)",
  "numero": 81,
  "titulo": "Ondas eletromagnéticas",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Relacione campos elétrico e magnético de uma onda eletromagnética.",
   "ideia": "Em uma onda plana no vácuo, E, B e direção de propagação são mutuamente perpendiculares. A energia média transportada depende do quadrado da amplitude elétrica.",
   "formula": "E₀=cB₀; λ=c/f; I_média=ε₀cE₀²/2",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "E",
     "rotulo": "Amplitude do campo elétrico",
     "min": 1,
     "max": 100,
     "passo": 1,
     "padrao": 10,
     "unidade": "V/m"
    },
    {
     "key": "freq",
     "rotulo": "Frequência",
     "min": 100,
     "max": 1000,
     "passo": 50,
     "padrao": 500,
     "unidade": "MHz"
    },
    {
     "key": "phase",
     "rotulo": "Fase instantânea",
     "min": 0,
     "max": 360,
     "passo": 10,
     "padrao": 0,
     "unidade": "°"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Amplitude magnética",
      "value": 33.3564095198152,
      "unit": "nT"
     },
     {
      "label": "Comprimento de onda",
      "value": 0.599584916,
      "unit": "m"
     },
     {
      "label": "Intensidade média",
      "value": 0.13272093639964783,
      "unit": "W/m²"
     },
     {
      "label": "Campo E instantâneo na origem",
      "value": 0,
      "unit": "V/m"
     }
    ],
    "explanation": "O gráfico usa E/E₀ e B/B₀ normalizados para mostrar fase comum; não mistura unidades de campo."
   },
   "desafio": {
    "question": "No vácuo, os campos E e B de uma onda plana são:",
    "options": [
     "Paralelos entre si",
     "Sem relação de fase",
     "Perpendiculares e em fase"
    ],
    "answer": 2,
    "explanation": "E₀=cB₀; ambos os campos são transversais à propagação."
   }
  },
  "teoria": {
   "abertura": "Uma onda eletromagnética envolve campos elétrico e magnético que variam no espaço e no tempo.",
   "objetivos": [
    "Comparar intensidade eletromagnética",
    "Calcular comprimento de onda eletromagnética"
   ],
   "prerequisitos": [
    "t_163",
    "t_169",
    "t_177"
   ],
   "secoes": [
    {
     "titulo": "Campos variáveis formam uma onda eletromagnética",
     "resumo": "Uma onda eletromagnética envolve campos elétrico e magnético que variam no espaço e no tempo. No modelo de onda plana no vácuo, os campos são perpendiculares entre si e à direção de propagação. A onda transporta energia e momento sem precisar de um meio material. A luz visível é apenas uma faixa do espectro eletromagnético; ondas de rádio, micro-ondas, infravermelho, ultravioleta e outras faixas compartilham a mesma…"
    },
    {
     "titulo": "Frequência, comprimento e amplitude",
     "resumo": "No vácuo, frequência e comprimento de onda se relacionam pela velocidade da luz. A amplitude do campo elétrico determina, junto às constantes do meio, a intensidade média de uma onda plana senoidal. A amplitude do campo magnético está ligada à elétrica. A frequência controla a energia de cada fóton na descrição quântica, enquanto a intensidade também depende de quantos fótons transportam energia por área e por tempo…"
    },
    {
     "titulo": "Meios materiais e alcance da onda plana",
     "resumo": "Ao entrar em um meio material, a onda pode sofrer reflexão, refração, absorção e dispersão. A velocidade de fase e a relação entre campos dependem das propriedades do meio. A descrição plana é uma aproximação útil numa região pequena de uma frente de onda distante da fonte; perto da fonte podem existir campos com outra organização espacial. A intensidade é uma média temporal do fluxo de energia. Radiação eletromagné…"
    }
   ],
   "relacoes": [
    "c = λf; E₀ = cB₀; I = ε₀cE₀²/2"
   ],
   "erroComum": "E/E₀ e B/B₀ são razões sem unidade e podem aparecer na mesma escala. Isso não significa que E e B tenham o mesmo valor numérico ou a mesma unidade; suas amplitudes obedecem a E₀=cB₀."
  }
 }
]
```
