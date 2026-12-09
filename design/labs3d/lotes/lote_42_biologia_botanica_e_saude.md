# Lote 42 de 43: Biologia, Botânica e saúde

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_310`: Histologia vegetal e morfologia
- `t_311`: Fisiologia vegetal: transporte de seiva e hormônios
- `t_312`: Reprodução das angiospermas: flor, fruto e semente
- `t_313`: Doenças causadas por vírus e bactérias
- `t_314`: Parasitoses: protozoários e verminoses
- `t_315`: Saúde pública e saneamento básico

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_42_biologia_botanica_e_saude.js` (as cenas 3D);
2. ```json com o arquivo `lote_42_biologia_botanica_e_saude.json` (o conteúdo de apoio).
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
  "id": "t_310",
  "materia": "Biologia",
  "modulo": "Botânica e saúde",
  "nivel": "Básico (Ensino Médio)",
  "numero": 51,
  "titulo": "Histologia vegetal e morfologia",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare tecidos vegetais e relacione-os a órgãos e funções.",
   "ideia": "Plantas possuem meristemas, sistemas de revestimento, fundamentais e vasculares. A morfologia de raiz, caule e folha integra esses tecidos para crescimento, transporte e trocas.",
   "formula": "Tecido → organização do órgão → função",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Meristema"
      },
      {
       "value": "1",
       "rotulo": "Epiderme"
      },
      {
       "value": "2",
       "rotulo": "Parênquima"
      },
      {
       "value": "3",
       "rotulo": "Xilema"
      },
      {
       "value": "4",
       "rotulo": "Floema"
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
       "rotulo": "Meristema"
      },
      {
       "value": "1",
       "rotulo": "Epiderme"
      },
      {
       "value": "2",
       "rotulo": "Parênquima"
      },
      {
       "value": "3",
       "rotulo": "Xilema"
      },
      {
       "value": "4",
       "rotulo": "Floema"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Meristema",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Epiderme",
      "unit": ""
     }
    ],
    "explanation": "Meristemas apicais e laterais participam de crescimento em extensão e espessura. A organização varia entre raiz e partes aéreas.",
    "table": {
     "columns": [
      "Característica",
      "Meristema",
      "Epiderme"
     ],
     "rows": [
      [
       "Organização",
       "Células com divisão ativa",
       "Revestimento externo"
      ],
      [
       "Função",
       "Crescimento",
       "Proteção e trocas"
      ],
      [
       "Órgão/exemplo",
       "Ápices de raiz e caule",
       "Folhas com estômatos"
      ],
      [
       "Característica",
       "Origina outros tecidos",
       "Pode ter cutícula e pelos"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual tecido transporta principalmente água e minerais das raízes?",
    "options": [
     "Floema exclusivamente.",
     "Xilema.",
     "Epiderme exclusivamente."
    ],
    "answer": 1,
    "explanation": "O xilema é o tecido condutor principal da seiva xilemática."
   }
  },
  "teoria": {
   "abertura": "Plantas possuem regiões meristemáticas com capacidade de divisão e tecidos diferenciados que realizam proteção, transporte, sustentação, fotossíntese e reserva.",
   "objetivos": [
    "Distinguir meristemas e tecidos diferenciados",
    "Relacionar raízes, caules e folhas a sua organização interna"
   ],
   "prerequisitos": [
    "t_293",
    "t_263"
   ],
   "secoes": [
    {
     "titulo": "Tecidos vegetais sustentam crescimento e especialização",
     "resumo": "Plantas possuem regiões meristemáticas com capacidade de divisão e tecidos diferenciados que realizam proteção, transporte, sustentação, fotossíntese e reserva. Meristemas apicais contribuem para crescimento em comprimento, enquanto meristemas laterais participam do aumento em espessura em plantas que os apresentam. Células vegetais não são todas equivalentes: paredes, vacúolos e conteúdo celular variam conforme a f…"
    },
    {
     "titulo": "Órgãos reúnem tecidos em arranjos próprios",
     "resumo": "Raízes, caules e folhas apresentam organização relacionada a suas funções, mas podem sofrer modificações. Epiderme e outros revestimentos protegem; parênquimas participam de fotossíntese e armazenamento; colênquima e esclerênquima contribuem para sustentação. Xilema e floema formam sistemas de transporte com características celulares distintas. A posição dos feixes e tecidos varia entre grupos e órgãos. Uma estrutur…"
    },
    {
     "titulo": "Morfologia precisa ser interpretada com desenvolvimento",
     "resumo": "Espinhos, gavinhas, tubérculos e outras estruturas podem ter origens diferentes mesmo quando exercem funções semelhantes. A identificação deve combinar posição, continuidade vascular, presença de nós ou gemas e histórico de desenvolvimento. A parede celular não substitui a membrana na seletividade das trocas, embora influencie sustentação e resistência. Em diagramas, cores e tamanhos são convenções e podem exagerar …"
    }
   ],
   "relacoes": [],
   "erroComum": "Fonte e dreno dependem do estado dos órgãos, podendo ocorrer em posições diferentes na planta. Descreva a relação entre produção, mobilização, consumo e armazenamento, sem transformar a posição vertical em uma regra universal de fluxo."
  }
 },
 {
  "id": "t_311",
  "materia": "Biologia",
  "modulo": "Botânica e saúde",
  "nivel": "Básico (Ensino Médio)",
  "numero": 52,
  "titulo": "Fisiologia vegetal: transporte de seiva e hormônios",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Explore gradiente de potencial hídrico e abertura estomática.",
   "ideia": "Água move-se para menor potencial hídrico. Transpiração, coesão e continuidade da coluna ajudam a explicar ascensão no xilema. Hormônios como ABA participam de fechamento estomático sob certos estresses.",
   "formula": "Fluxo relativo=condutância·(Ψ_solo−Ψ_folha)",
   "hipoteses": "Modelo de gradiente em unidades relativas; não simula embolia, transporte de açúcar no floema nem toda a sinalização hormonal.",
   "controles": [
    {
     "key": "soil",
     "rotulo": "Potencial do solo",
     "min": -1,
     "max": 0,
     "passo": 0.1,
     "padrao": -0.2,
     "unidade": "MPa"
    },
    {
     "key": "leaf",
     "rotulo": "Potencial da folha",
     "min": -2,
     "max": -0.2,
     "passo": 0.1,
     "padrao": -1,
     "unidade": "MPa"
    },
    {
     "key": "open",
     "rotulo": "Abertura estomática relativa",
     "min": 0,
     "max": 1,
     "passo": 0.1,
     "padrao": 0.8,
     "unidade": ""
    },
    {
     "key": "aba",
     "rotulo": "Sinal de ABA",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Baixo (sem redução adicional)"
      },
      {
       "value": "1",
       "rotulo": "Alto (condutância reduzida à metade)"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Fluxo relativo no xilema",
      "value": 0.6400000000000001,
      "unit": ""
     },
     {
      "label": "Gradiente solo − folha",
      "value": 0.8,
      "unit": "MPa"
     },
     {
      "label": "Condutância relativa",
      "value": 0.8,
      "unit": ""
     }
    ],
    "explanation": "A direção acompanha o gradiente: positivo indica fluxo para a folha no recorte. ABA reduz a condutância por uma hipótese didática explícita; o efeito real depende da planta e ambiente. Floema segue relações fonte–dreno, não esta equação simples."
   },
   "desafio": {
    "question": "No modelo de potencial hídrico, água tende a se deslocar…",
    "options": [
     "Do potencial menor para o maior espontaneamente.",
     "Sempre para cima, independentemente das condições.",
     "Do potencial maior para o menor."
    ],
    "answer": 2,
    "explanation": "A diferença de potencial químico da água determina a direção, juntamente com resistências."
   }
  },
  "teoria": {
   "abertura": "O xilema conduz principalmente água e solutos minerais, enquanto o floema transporta compostos orgânicos e outras substâncias entre fontes e drenos.",
   "objetivos": [
    "Distinguir transporte em xilema e floema",
    "Relacionar gradientes, estômatos e regulação hormonal"
   ],
   "prerequisitos": [
    "t_310",
    "t_262"
   ],
   "secoes": [
    {
     "titulo": "Transporte vegetal conecta regiões de produção e consumo",
     "resumo": "O xilema conduz principalmente água e solutos minerais, enquanto o floema transporta compostos orgânicos e outras substâncias entre fontes e drenos. Uma folha madura pode atuar como fonte de açúcares, e uma raiz em crescimento como dreno, mas esses papéis podem mudar conforme desenvolvimento e estação. O transporte não deve ser definido simplesmente como seiva subindo e seiva descendo em qualquer situação. O sentido…"
    },
    {
     "titulo": "Gradientes de potencial e pressão sustentam fluxos",
     "resumo": "Na explicação de coesão–tensão, a transpiração nas folhas contribui para gerar tensão na coluna de água do xilema, e a coesão entre moléculas permite transmitir esse efeito. No floema, diferenças de concentração de solutos podem promover entrada de água e gradientes de pressão que impulsionam fluxo entre fonte e dreno. Células vivas participam do carregamento e descarregamento. Esses mecanismos não equivalem a uma b…"
    },
    {
     "titulo": "Hormônios e ambiente coordenam respostas",
     "resumo": "Estômatos regulam trocas gasosas e perda de água por mudanças nas células guarda. Hormônios como auxinas, giberelinas, citocininas, etileno e ácido abscísico participam de respostas diversas, com efeitos dependentes de tecido, concentração e interação entre sinais. Tropismos relacionam direção de crescimento a estímulos, enquanto outras respostas não dependem dessa direção. Um hormônio não possui uma função única e …"
    }
   ],
   "relacoes": [],
   "erroComum": "O resultado é uma medida proporcional definida pelo recorte, sem calibração em litros por hora. Compare sinais e razões entre cenários; não atribua uma unidade de vazão ou uma resposta hormonal universal ao fator didático de ABA."
  }
 },
 {
  "id": "t_312",
  "materia": "Biologia",
  "modulo": "Botânica e saúde",
  "nivel": "Básico (Ensino Médio)",
  "numero": 53,
  "titulo": "Reprodução das angiospermas: flor, fruto e semente",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Acompanhe o destino das partes da flor na formação de fruto e semente.",
   "ideia": "Polinização é transferência de pólen; fecundação ocorre depois do crescimento do tubo polínico. Na dupla fecundação típica, um gameta forma zigoto e outro contribui ao endosperma.",
   "formula": "Óvulo → semente; ovário → fruto; zigoto → embrião",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Estigma e pólen"
      },
      {
       "value": "1",
       "rotulo": "Oosfera"
      },
      {
       "value": "2",
       "rotulo": "Célula central"
      },
      {
       "value": "3",
       "rotulo": "Óvulo"
      },
      {
       "value": "4",
       "rotulo": "Ovário"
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
       "rotulo": "Estigma e pólen"
      },
      {
       "value": "1",
       "rotulo": "Oosfera"
      },
      {
       "value": "2",
       "rotulo": "Célula central"
      },
      {
       "value": "3",
       "rotulo": "Óvulo"
      },
      {
       "value": "4",
       "rotulo": "Ovário"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Estigma e pólen",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Oosfera",
      "unit": ""
     }
    ],
    "explanation": "Polinização e fecundação não são o mesmo evento. O embrião deriva da fecundação da oosfera.",
    "table": {
     "columns": [
      "Característica",
      "Estigma e pólen",
      "Oosfera"
     ],
     "rows": [
      [
       "Estrutura inicial",
       "Pólen no estigma",
       "Gameta feminino n"
      ],
      [
       "Evento",
       "Germinação e tubo polínico",
       "Fusão com gameta masculino n"
      ],
      [
       "Destino",
       "Entrega de gametas ao óvulo",
       "Zigoto e embrião"
      ],
      [
       "Ploidia típica do produto",
       "Gametófito masculino haploide",
       "2n"
      ]
     ]
    }
   },
   "desafio": {
    "question": "No padrão usual, qual produto é triploide após dupla fecundação?",
    "options": [
     "Endosperma.",
     "Embrião.",
     "Pólen."
    ],
    "answer": 0,
    "explanation": "Um gameta n une-se à célula central com dois núcleos polares n, originando 3n no padrão típico."
   }
  },
  "teoria": {
   "abertura": "Flores de angiospermas podem conter estruturas masculinas e femininas, além de componentes de proteção e atração, com grande diversidade entre espécies.",
   "objetivos": [
    "Distinguir pólen, gametas, óvulo e semente",
    "Explicar dupla fecundação e origem de embrião, endosperma e fruto"
   ],
   "prerequisitos": [
    "t_294",
    "t_265"
   ],
   "secoes": [
    {
     "titulo": "A flor reúne estruturas de reprodução",
     "resumo": "Flores de angiospermas podem conter estruturas masculinas e femininas, além de componentes de proteção e atração, com grande diversidade entre espécies. Anteras produzem micrósporos que originam gametófitos masculinos; óvulos abrigam a formação do gametófito feminino. Pólen não é sinônimo de espermatozoide, e óvulo vegetal não é simplesmente a célula gamética feminina. A organização reduzida dos gametófitos precisa …"
    },
    {
     "titulo": "Dupla fecundação origina produtos diferentes",
     "resumo": "Após polinização compatível, o tubo polínico pode conduzir células espermáticas até o gametófito feminino. Na descrição mais comum, uma fecunda a oosfera e forma o zigoto diploide; outra se une aos núcleos polares e origina o endosperma, frequentemente triploide. O embrião se desenvolve a partir do zigoto, enquanto tecidos de reserva e envoltórios têm origens diferentes. Essa dupla fecundação é característica das an…"
    },
    {
     "titulo": "Fruto, semente e dispersão não são a mesma etapa",
     "resumo": "A semente deriva do óvulo após os processos reprodutivos e de desenvolvimento apropriados; o fruto se relaciona ao ovário e pode incluir tecidos acessórios. Frutos podem se formar sem sementes em determinadas condições, portanto presença de fruto não garante sempre fecundação completa. Dispersão transporta sementes ou frutos para outros locais, enquanto germinação depende de condições e possível superação de dormênc…"
    }
   ],
   "relacoes": [],
   "erroComum": "Pólen depositado no estigma ainda precisa passar por etapas para que gametas alcancem o óvulo e ocorram fusões. Identifique o evento observado: transporte de pólen não demonstra automaticamente formação de zigoto."
  }
 },
 {
  "id": "t_313",
  "materia": "Biologia",
  "modulo": "Botânica e saúde",
  "nivel": "Básico (Ensino Médio)",
  "numero": 54,
  "titulo": "Doenças causadas por vírus e bactérias",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare agentes virais e bacterianos e as rotas de transmissão.",
   "ideia": "Doenças infecciosas diferem por agente, transmissão e prevenção. Antibióticos atuam em alvos bacterianos e não tratam diretamente a replicação de vírus; resistência e conduta exigem contexto profissional.",
   "formula": "Agente → via de transmissão → medida de prevenção compatível",
   "hipoteses": "Conteúdo de agentes e transmissão para estudo escolar. Não orienta diagnóstico, medicação ou esquema de vacinação individual.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Dengue"
      },
      {
       "value": "1",
       "rotulo": "Influenza"
      },
      {
       "value": "2",
       "rotulo": "Tuberculose"
      },
      {
       "value": "3",
       "rotulo": "Cólera"
      },
      {
       "value": "4",
       "rotulo": "Tétano"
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
       "rotulo": "Dengue"
      },
      {
       "value": "1",
       "rotulo": "Influenza"
      },
      {
       "value": "2",
       "rotulo": "Tuberculose"
      },
      {
       "value": "3",
       "rotulo": "Cólera"
      },
      {
       "value": "4",
       "rotulo": "Tétano"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Dengue",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Influenza",
      "unit": ""
     }
    ],
    "explanation": "A transmissão envolve o vetor; contato casual não é a rota usual. A dinâmica respiratória difere do ciclo vetorial.",
    "table": {
     "columns": [
      "Característica",
      "Dengue",
      "Influenza"
     ],
     "rows": [
      [
       "Tipo de agente",
       "Vírus",
       "Vírus"
      ],
      [
       "Via relevante",
       "Vetor mosquito em ciclo usual",
       "Partículas respiratórias"
      ],
      [
       "Prevenção em nível conceitual",
       "Controle de criadouros e medidas de proteção",
       "Ventilação e vacinação conforme programa"
      ],
      [
       "Distinção",
       "Não é causada por bactéria",
       "Não requer vetor mosquito"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual afirmação sobre antibióticos e vírus é correta?",
    "options": [
     "Antibióticos eliminam diretamente qualquer vírus.",
     "Antibióticos não têm a replicação viral como alvo direto.",
     "Vírus são bactérias pequenas."
    ],
    "answer": 1,
    "explanation": "Antibióticos atuam em alvos bacterianos específicos; decisões clínicas não são inferidas deste explorador."
   }
  },
  "teoria": {
   "abertura": "Doenças causadas por vírus e bactérias envolvem interações entre agente infeccioso, hospedeiro e condições ambientais.",
   "objetivos": [
    "Distinguir agente etiológico, vetor e reservatório",
    "Relacionar prevenção à via de transmissão"
   ],
   "prerequisitos": [
    "t_289",
    "t_290",
    "t_305"
   ],
   "secoes": [
    {
     "titulo": "Agente, hospedeiro e ambiente compõem a transmissão",
     "resumo": "Doenças causadas por vírus e bactérias envolvem interações entre agente infeccioso, hospedeiro e condições ambientais. Agente etiológico é o causador; vetor é um organismo que participa da transmissão; reservatório mantém o agente em determinado contexto. Esses papéis podem envolver espécies diferentes e não devem ser confundidos. A presença de um microrganismo também não implica sempre doença manifesta, pois coloni…"
    },
    {
     "titulo": "Vias de transmissão correspondem a mecanismos",
     "resumo": "Transmissão respiratória, fecal–oral, sexual, sanguínea ou por vetores exige etapas e condições próprias. Identificar a via permite compreender quais barreiras interrompem o processo. Uma doença transmitida por mosquito não é causada pelo mosquito em si, e diferentes agentes podem compartilhar um vetor ou uma via. Vírus dependem da célula para se multiplicar, enquanto bactérias possuem organização celular e metabóli…"
    },
    {
     "titulo": "Prevenção deve corresponder ao ciclo considerado",
     "resumo": "Vacinação, saneamento, controle de vetores, higiene e barreiras de proteção atuam em pontos diferentes das cadeias de transmissão. Uma medida eficaz para uma via não protege automaticamente contra todas as outras. Resistência bacteriana envolve seleção e transmissão de variantes e não significa que a pessoa se tornou resistente ao medicamento. Esta aula aborda princípios para interpretar questões, sem fornecer esque…"
    }
   ],
   "relacoes": [],
   "erroComum": "Dois vírus podem circular por vias muito diferentes, assim como duas bactérias. Compare agente, porta de entrada e ciclo separadamente; pertencer à mesma categoria não implica ter o mesmo vetor ou a mesma forma de contato."
  }
 },
 {
  "id": "t_314",
  "materia": "Biologia",
  "modulo": "Botânica e saúde",
  "nivel": "Básico (Ensino Médio)",
  "numero": 55,
  "titulo": "Parasitoses: protozoários e verminoses",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Identifique hospedeiros, vias e etapas em parasitoses selecionadas.",
   "ideia": "Ciclos parasitários podem envolver vetores, hospedeiros intermediários e ambiente. Medidas preventivas devem interromper a etapa correta; nem toda parasitose é adquirida por ingerir ovos.",
   "formula": "Ciclo do parasita define a porta de entrada e a prevenção",
   "hipoteses": "Ciclos simplificados para aprendizagem; não orienta diagnóstico ou tratamento.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Malária"
      },
      {
       "value": "1",
       "rotulo": "Doença de Chagas"
      },
      {
       "value": "2",
       "rotulo": "Esquistossomose"
      },
      {
       "value": "3",
       "rotulo": "Ascaridíase"
      },
      {
       "value": "4",
       "rotulo": "Teníase / cisticercose"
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
       "rotulo": "Malária"
      },
      {
       "value": "1",
       "rotulo": "Doença de Chagas"
      },
      {
       "value": "2",
       "rotulo": "Esquistossomose"
      },
      {
       "value": "3",
       "rotulo": "Ascaridíase"
      },
      {
       "value": "4",
       "rotulo": "Teníase / cisticercose"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Malária",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Doença de Chagas",
      "unit": ""
     }
    ],
    "explanation": "O mosquito inocula formas infectantes; transmissão não é por água ingerida no ciclo usual. A transmissão vetorial clássica ocorre por material fecal do inseto, não simples injeção na picada.",
    "table": {
     "columns": [
      "Característica",
      "Malária",
      "Doença de Chagas"
     ],
     "rows": [
      [
       "Agente",
       "Plasmodium (protozoário)",
       "Trypanosoma cruzi"
      ],
      [
       "Entrada/transmissão",
       "Picada de vetor infectado",
       "Contato com fezes do vetor; outras vias existem"
      ],
      [
       "Etapa/hospedeiro relevante",
       "Mosquito e humano",
       "Triatomíneo e mamíferos"
      ],
      [
       "Prevenção conceitual",
       "Controle vetorial e proteção contra picadas",
       "Controle de vetores e segurança alimentar"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Na esquistossomose por S. mansoni, a forma que penetra a pele é…",
    "options": [
     "O ovo ingerido.",
     "O caramujo adulto.",
     "A cercária liberada na água."
    ],
    "answer": 2,
    "explanation": "Cercárias do ciclo aquático atravessam pele; saneamento e controle do ciclo são relevantes."
   }
  },
  "teoria": {
   "abertura": "Protozoários e helmintos parasitas podem passar por formas diferentes em um ou mais hospedeiros e no ambiente.",
   "objetivos": [
    "Identificar hospedeiros e formas infectantes em ciclos parasitários",
    "Relacionar medidas preventivas a etapas concretas de transmissão"
   ],
   "prerequisitos": [
    "t_291",
    "t_295",
    "t_296"
   ],
   "secoes": [
    {
     "titulo": "Ciclos parasitários distribuem etapas entre ambientes",
     "resumo": "Protozoários e helmintos parasitas podem passar por formas diferentes em um ou mais hospedeiros e no ambiente. Hospedeiro definitivo abriga a fase sexual ou adulta segundo a convenção do grupo; hospedeiro intermediário abriga outras etapas de desenvolvimento. Vetor pode transportar ou participar biologicamente do ciclo. Identificar esses papéis exige conhecer o parasita específico. Não existe uma única forma de tran…"
    },
    {
     "titulo": "A forma infectante determina a porta de entrada",
     "resumo": "Ovos, cistos, larvas e outras formas podem ser ingeridos, penetrar pela pele ou chegar por vetores, conforme o ciclo. Teníase e cisticercose exemplificam como estágios diferentes do mesmo grupo podem levar a processos distintos: ingerir larvas viáveis em carne e ingerir ovos não são eventos equivalentes. Na esquistossomose, a presença de hospedeiro intermediário e formas aquáticas integra a transmissão. O raciocínio…"
    },
    {
     "titulo": "Interromper o ciclo exige medidas adequadas",
     "resumo": "Tratamento de água e esgoto, segurança de alimentos, controle de vetores e redução de exposição podem atuar em etapas específicas. A mesma medida não substitui todas as outras, e mudanças ambientais podem alterar a distribuição de hospedeiros. Sintomas semelhantes não identificam um parasita, e exemplos didáticos não permitem diagnóstico individual. Para resolver uma questão, faça o percurso agente–forma infectante–…"
    }
   ],
   "relacoes": [],
   "erroComum": "Ovo, larva e adulto podem ocupar hospedeiros e causar consequências diferentes. Identifique a espécie, a forma infectante e a via descrita antes de nomear a doença ou supor que dois ciclos são iguais."
  }
 },
 {
  "id": "t_315",
  "materia": "Biologia",
  "modulo": "Botânica e saúde",
  "nivel": "Básico (Ensino Médio)",
  "numero": 56,
  "titulo": "Saúde pública e saneamento básico",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Modele uma cadeia fecal-oral e compare intervenções complementares.",
   "ideia": "Saneamento pode reduzir contaminação na origem; tratamento da água e higiene podem diminuir exposições subsequentes. Probabilidades condicionais se combinam, mas independência é uma hipótese forte.",
   "formula": "Exposições residuais=N·(1−r_origem)·(1−r_água)",
   "hipoteses": "Modelo didático de exposições relativas, não incidência real. Reduções são hipóteses escolhidas, sem representar eficácia garantida de políticas ou tecnologias.",
   "controles": [
    {
     "key": "n",
     "rotulo": "Exposições potenciais na escala",
     "min": 100,
     "max": 1000,
     "passo": 100,
     "padrao": 1000,
     "unidade": ""
    },
    {
     "key": "s",
     "rotulo": "Redução na origem",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "%"
    },
    {
     "key": "w",
     "rotulo": "Redução entre exposições restantes",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "%"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Exposições residuais esperadas",
      "value": 250,
      "unit": ""
     },
     {
      "label": "Redução combinada",
      "value": 75,
      "unit": "%"
     }
    ],
    "explanation": "Duas reduções sucessivas de 50% deixam 25%, não zero. O modelo representa barreiras encadeadas; avaliar saúde pública requer dados, acesso e manutenção.",
    "bars": [
     {
      "label": "Potenciais",
      "value": 1000,
      "unit": "exposições na escala"
     },
     {
      "label": "Após origem",
      "value": 500,
      "unit": "exposições na escala"
     },
     {
      "label": "Após segunda barreira",
      "value": 250,
      "unit": "exposições na escala"
     }
    ]
   },
   "desafio": {
    "question": "Duas reduções sucessivas de 50% deixam que fração do total inicial?",
    "options": [
     "25%",
     "0%",
     "50%"
    ],
    "answer": 0,
    "explanation": "Após a primeira resta metade; após a segunda, metade dessa metade."
   }
  },
  "teoria": {
   "abertura": "Saúde pública investiga e organiza ações sobre populações, incluindo prevenção, vigilância e condições que influenciam exposição e acesso a cuidados.",
   "objetivos": [
    "Relacionar saneamento a mecanismos de transmissão e impacto ambiental",
    "Interpretar indicadores populacionais com base e intervalo definidos"
   ],
   "prerequisitos": [
    "t_313",
    "t_314",
    "t_287"
   ],
   "secoes": [
    {
     "titulo": "Saúde pública considera condições coletivas",
     "resumo": "Saúde pública investiga e organiza ações sobre populações, incluindo prevenção, vigilância e condições que influenciam exposição e acesso a cuidados. Saneamento envolve serviços e estruturas como abastecimento de água, esgotamento sanitário, manejo de resíduos e drenagem. Essas dimensões podem reduzir contato com agentes e substâncias nocivas, mas seu efeito depende de cobertura, qualidade e manutenção. Uma interven…"
    },
    {
     "titulo": "Água e esgoto passam por etapas diferentes",
     "resumo": "Tratamento de água para consumo e tratamento de esgoto têm objetivos e sequências próprias. Remover partículas, reduzir matéria orgânica e controlar microrganismos são processos distintos. Água transparente não é necessariamente adequada para consumo, pois contaminantes podem não alterar cor ou cheiro. Despejar esgoto pode contribuir tanto para transmissão de agentes quanto para alterações ecológicas, como eutrofiza…"
    },
    {
     "titulo": "Indicadores precisam de denominadores e contexto",
     "resumo": "Número de casos, incidência, prevalência e mortalidade medem aspectos diferentes. Comparar localidades exige considerar população, intervalo, método de registro e acesso à detecção. Uma associação entre saneamento e doença pode ser influenciada por outras condições sociais, mas isso não elimina a necessidade de investigar mecanismos e evidências. No estudo teórico, o foco é interpretar relações e indicadores sem inv…"
    }
   ],
   "relacoes": [],
   "erroComum": "O modelo acompanha uma escala hipotética de exposições, não probabilidade de infecção ou diagnóstico. Para converter exposição em casos seriam necessários outros dados e relações, que não fazem parte das duas reduções ilustrativas."
  }
 }
]
```
