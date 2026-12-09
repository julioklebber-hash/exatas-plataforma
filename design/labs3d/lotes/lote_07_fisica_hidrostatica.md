# Lote 07 de 43: Física, Hidrostática

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (4):
- `t_146`: Densidade e pressão
- `t_147`: Teorema de Stevin e vasos comunicantes
- `t_148`: Princípio de Pascal
- `t_149`: Princípio de Arquimedes (empuxo)

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_07_fisica_hidrostatica.js` (as cenas 3D);
2. ```json com o arquivo `lote_07_fisica_hidrostatica.json` (o conteúdo de apoio).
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
  "id": "t_146",
  "materia": "Física",
  "modulo": "Hidrostática",
  "nivel": "Básico (Ensino Médio)",
  "numero": 25,
  "titulo": "Densidade e pressão",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare densidade de uma amostra e pressão sobre uma área.",
   "ideia": "Densidade relaciona massa e volume; pressão relaciona força normal e área. São grandezas distintas, mesmo quando ambas dependem do tamanho do corpo.",
   "formula": "ρ=m/V; p=mg/A",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mass",
     "rotulo": "Massa",
     "min": 1,
     "max": 50,
     "passo": 1,
     "padrao": 10,
     "unidade": "kg"
    },
    {
     "key": "V",
     "rotulo": "Volume",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "L"
    },
    {
     "key": "A",
     "rotulo": "Área de contato",
     "min": 10,
     "max": 500,
     "passo": 10,
     "padrao": 100,
     "unidade": "cm²"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Densidade",
      "value": 2000,
      "unit": "kg/m³"
     },
     {
      "label": "Pressão sobre apoio",
      "value": 9810,
      "unit": "Pa"
     }
    ],
    "explanation": "O volume é convertido de litros para m³; a área de cm² para m². A força sobre o apoio é o peso."
   },
   "desafio": {
    "question": "Mantendo a força normal, duplicar a área de contato faz a pressão:",
    "options": [
     "Cair à metade",
     "Dobrar",
     "Quadruplicar"
    ],
    "answer": 0,
    "explanation": "p=F/A."
   }
  },
  "teoria": {
   "abertura": "A densidade média é a massa dividida pelo volume ocupado pelo material ou corpo especificado.",
   "objetivos": [
    "Distinguir densidade e quantidade de matéria",
    "Converter densidade"
   ],
   "prerequisitos": [
    "t_122",
    "t_133"
   ],
   "secoes": [
    {
     "titulo": "Densidade relaciona massa e volume",
     "resumo": "A densidade média é a massa dividida pelo volume ocupado pelo material ou corpo especificado. Ela ajuda a comparar quantidades iguais de volume, mas não informa sozinha a massa total: um objeto menos denso pode ser mais massivo se seu volume for suficientemente grande. A escolha do volume importa em corpos ocos e porosos. Densidade do material e densidade média do objeto podem ser distintas, porque espaços vazios en…"
    },
    {
     "titulo": "Pressão distribui uma força sobre a área",
     "resumo": "A pressão descreve a força normal por unidade de área. Para a mesma força, uma área menor corresponde a pressão média maior. A unidade SI é o pascal, equivalente a um newton por metro quadrado. Pressão é escalar, embora a força que ela produz em cada superfície tenha direção normal a essa superfície. Em um fluido em equilíbrio, a pressão em um ponto não possui um sentido único; o sentido da força depende da orientaç…"
    },
    {
     "titulo": "Cuidado com unidades e condições físicas",
     "resumo": "Converter centímetros cúbicos para metros cúbicos exige elevar ao cubo o fator de comprimento. A densidade pode variar com temperatura, pressão e composição; tratá-la como constante é uma aproximação frequente para líquidos em condições moderadas. A expressão força dividida pela área fornece pressão média quando a distribuição não é uniforme. Pressão absoluta inclui o nível de referência do vácuo, enquanto pressão m…"
    }
   ],
   "relacoes": [
    "ρ = m/V; p_m = F_normal/A"
   ],
   "erroComum": "Densidade depende da massa por volume; pressão depende da força por área. Mudar apenas a face de apoio pode alterar a pressão sem alterar a amostra nem sua densidade."
  }
 },
 {
  "id": "t_147",
  "materia": "Física",
  "modulo": "Hidrostática",
  "nivel": "Básico (Ensino Médio)",
  "numero": 26,
  "titulo": "Teorema de Stevin e vasos comunicantes",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare profundidades e colunas em vasos comunicantes.",
   "ideia": "Num fluido em repouso, a pressão aumenta com a profundidade. Em colunas abertas interligadas, as pressões no mesmo nível se igualam.",
   "formula": "Δp=ρgh; ρ₁h₁=ρ₂h₂",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "rho1",
     "rotulo": "Densidade do líquido 1",
     "min": 500,
     "max": 1500,
     "passo": 50,
     "padrao": 1000,
     "unidade": "kg/m³"
    },
    {
     "key": "h1",
     "rotulo": "Altura da coluna 1",
     "min": 0.1,
     "max": 5,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "m"
    },
    {
     "key": "rho2",
     "rotulo": "Densidade do líquido 2",
     "min": 500,
     "max": 1500,
     "passo": 50,
     "padrao": 800,
     "unidade": "kg/m³"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Pressão manométrica no fundo",
      "value": 9810,
      "unit": "Pa"
     },
     {
      "label": "Altura de equilíbrio da coluna 2",
      "value": 1.25,
      "unit": "m"
     }
    ],
    "explanation": "As duas superfícies estão à mesma pressão atmosférica. A coluna menos densa deve ser mais alta."
   },
   "desafio": {
    "question": "No mesmo líquido em repouso, pontos à mesma profundidade têm:",
    "options": [
     "Pressões proporcionais ao formato do vaso",
     "Mesma pressão",
     "Pressão zero"
    ],
    "answer": 1,
    "explanation": "A equação hidrostática depende da densidade e da profundidade."
   }
  },
  "teoria": {
   "abertura": "Em um fluido parado sob gravidade uniforme, a pressão cresce com a profundidade.",
   "objetivos": [
    "Separar pressão aplicada e contribuição hidrostática",
    "Equilibrar colunas de líquidos"
   ],
   "prerequisitos": [
    "t_146"
   ],
   "secoes": [
    {
     "titulo": "A coluna de fluido sustenta seu próprio peso",
     "resumo": "Em um fluido parado sob gravidade uniforme, a pressão cresce com a profundidade. Uma pequena coluna de líquido está em equilíbrio: a força de pressão na base precisa compensar a força na parte superior e o peso da coluna. Por isso, a diferença de pressão depende da densidade, da gravidade e da diferença de nível. O formato do recipiente não aparece nessa relação, desde que o fluido permaneça conectado e em equilíbri…"
    },
    {
     "titulo": "Mesmo nível e vasos comunicantes",
     "resumo": "Pontos à mesma altura em um mesmo fluido homogêneo conectado possuem a mesma pressão em equilíbrio. Essa condição explica o comportamento de vasos comunicantes. Se suas superfícies livres estão expostas à mesma pressão externa, o mesmo líquido atinge a mesma altura em todos os ramos. Com líquidos imiscíveis de densidades diferentes, as alturas podem ser diferentes; igualam-se as pressões em um nível comum, somando a…"
    },
    {
     "titulo": "Referências e limites da lei de Stevin",
     "resumo": "A pressão na superfície deve ser incluída ao calcular a pressão absoluta no interior do líquido. Usar apenas o termo devido à coluna fornece uma diferença de pressão, e não necessariamente a pressão total. A profundidade é uma distância vertical, não o comprimento de um tubo inclinado. A relação simples pressupõe densidade aproximadamente constante. Gases em grandes alturas exigem considerar sua compressibilidade e …"
    }
   ],
   "relacoes": [
    "p = p₀ + ρgh"
   ],
   "erroComum": "Colunas de líquidos diferentes não precisam atingir a mesma altura. Igualdade de pressões nas superfícies e no nível de referência leva a ρ₁h₁=ρ₂h₂, não necessariamente h₁=h₂."
  }
 },
 {
  "id": "t_148",
  "materia": "Física",
  "modulo": "Hidrostática",
  "nivel": "Básico (Ensino Médio)",
  "numero": 27,
  "titulo": "Princípio de Pascal",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Multiplique forças em uma prensa hidráulica ideal.",
   "ideia": "A variação de pressão se transmite no fluido. A amplificação de força é compensada por menor deslocamento do pistão maior, conservando trabalho no caso ideal.",
   "formula": "F₂/F₁=A₂/A₁; A₁d₁=A₂d₂",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "F1",
     "rotulo": "Força no pistão menor",
     "min": 0,
     "max": 200,
     "passo": 5,
     "padrao": 50,
     "unidade": "N"
    },
    {
     "key": "ratio",
     "rotulo": "Razão de áreas A₂/A₁",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": ""
    },
    {
     "key": "d1",
     "rotulo": "Deslocamento do pistão menor",
     "min": 0,
     "max": 20,
     "passo": 1,
     "padrao": 10,
     "unidade": "cm"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Força no pistão maior",
      "value": 250,
      "unit": "N"
     },
     {
      "label": "Deslocamento do pistão maior",
      "value": 2,
      "unit": "cm"
     },
     {
      "label": "Trabalho transferido",
      "value": 5,
      "unit": "J"
     }
    ],
    "explanation": "Pistões no mesmo nível, fluido incompressível, sem atrito. Não há multiplicação de energia."
   },
   "desafio": {
    "question": "Uma prensa hidráulica ideal amplifica a força obtendo:",
    "options": [
     "Energia extra",
     "Maior deslocamento de saída",
     "Menor deslocamento de saída"
    ],
    "answer": 2,
    "explanation": "F₁d₁=F₂d₂ conserva o trabalho."
   }
  },
  "teoria": {
   "abertura": "O princípio de Pascal descreve a transmissão de uma variação de pressão aplicada a um fluido confinado em equilíbrio.",
   "objetivos": [
    "Interpretar princípio de Pascal",
    "Aplicar conservação de volume"
   ],
   "prerequisitos": [
    "t_146",
    "t_147"
   ],
   "secoes": [
    {
     "titulo": "Uma variação de pressão é transmitida",
     "resumo": "O princípio de Pascal descreve a transmissão de uma variação de pressão aplicada a um fluido confinado em equilíbrio. Essa variação alcança os pontos do fluido e as paredes do recipiente. Não se afirma que a pressão absoluta é igual em todas as alturas: a contribuição hidrostática continua existindo. O princípio se refere ao acréscimo de pressão provocado pela ação externa, que pode ser usado para transmitir forças …"
    },
    {
     "titulo": "Prensa hidráulica e ganho de força",
     "resumo": "Dois pistões no mesmo nível recebem a mesma variação de pressão em um modelo ideal. Como força é pressão multiplicada pela área, o pistão maior pode exercer força maior. Esse ganho não cria energia: para conservar o volume deslocado de um fluido incompressível, o pistão menor percorre uma distância maior. Em uma operação lenta e sem perdas, o trabalho de entrada iguala o trabalho de saída. A razão entre áreas troca …"
    },
    {
     "titulo": "O que muda em um sistema real",
     "resumo": "Atrito nas vedações, vazamentos e compressibilidade reduzem o desempenho e podem exigir força adicional. Se os pistões estão em alturas diferentes, a diferença de pressão hidrostática precisa ser incluída no balanço. Também é necessário distinguir pressão aplicada de força total: o peso dos pistões e a pressão atmosférica podem contribuir dos dois lados. Freios hidráulicos utilizam essa transmissão, mas sua força fi…"
    }
   ],
   "relacoes": [
    "F₁/A₁ = F₂/A₂; A₁Δx₁ = A₂Δx₂"
   ],
   "erroComum": "A prensa ideal multiplica força, mas reduz o deslocamento do pistão maior na proporção correspondente. Compare F·d dos dois lados; força maior não implica trabalho maior no sistema ideal."
  }
 },
 {
  "id": "t_149",
  "materia": "Física",
  "modulo": "Hidrostática",
  "nivel": "Básico (Ensino Médio)",
  "numero": 28,
  "titulo": "Princípio de Arquimedes (empuxo)",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Submerja um objeto e compare empuxo com peso.",
   "ideia": "O empuxo é igual ao peso do fluido deslocado. Um corpo totalmente imerso tende a subir ou descer conforme sua densidade; flutuação parcial exige equilíbrio.",
   "formula": "E=ρ_f gV_sub; P=ρ_obj gV_total",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "rho",
     "rotulo": "Densidade do objeto",
     "min": 200,
     "max": 2000,
     "passo": 100,
     "padrao": 800,
     "unidade": "kg/m³"
    },
    {
     "key": "V",
     "rotulo": "Volume total",
     "min": 1,
     "max": 10,
     "passo": 1,
     "padrao": 3,
     "unidade": "L"
    },
    {
     "key": "sub",
     "rotulo": "Fração submersa",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 80,
     "unidade": "%"
    },
    {
     "key": "fluid",
     "rotulo": "Densidade do fluido",
     "min": 600,
     "max": 1400,
     "passo": 100,
     "padrao": 1000,
     "unidade": "kg/m³"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Empuxo",
      "value": 23.544,
      "unit": "N"
     },
     {
      "label": "Peso",
      "value": 23.544,
      "unit": "N"
     },
     {
      "label": "Resultante para cima",
      "value": 0,
      "unit": "N"
     },
     {
      "label": "Fração para flutuação",
      "value": "80%",
      "unit": ""
     }
    ],
    "explanation": "A fração submersa é imposta no controle. A flutuação livre ocorre apenas quando empuxo e peso se equilibram."
   },
   "desafio": {
    "question": "O empuxo depende diretamente de qual volume?",
    "options": [
     "Volume do fluido deslocado",
     "Volume de todo o recipiente",
     "Sempre do volume total do corpo, mesmo parcialmente imerso"
    ],
    "answer": 0,
    "explanation": "Em imersão parcial, só a parte submersa desloca fluido."
   }
  },
  "teoria": {
   "abertura": "Um corpo imerso recebe forças de pressão em sua superfície.",
   "objetivos": [
    "Avaliar empuxo e profundidade",
    "Determinar fração de flutuação"
   ],
   "prerequisitos": [
    "t_147"
   ],
   "secoes": [
    {
     "titulo": "Pressões diferentes produzem empuxo",
     "resumo": "Um corpo imerso recebe forças de pressão em sua superfície. Em um fluido em equilíbrio sob gravidade, as regiões inferiores costumam receber pressões maiores que as superiores. A soma dessas forças resulta no empuxo, dirigido para cima no modelo hidrostático usual. Seu módulo é igual ao peso do fluido que ocuparia o volume deslocado pelo corpo. O volume relevante é a parte submersa, que pode ser menor que o volume t…"
    },
    {
     "titulo": "Flutuação como equilíbrio de forças",
     "resumo": "Um corpo flutua em repouso quando o empuxo equilibra seu peso, considerando as demais forças ausentes. Nesse caso, a fração submersa relaciona a densidade média do corpo à densidade do líquido. Um navio de material metálico pode flutuar porque seu volume externo inclui regiões ocupadas por ar, reduzindo a densidade média do conjunto. Um corpo totalmente imerso pode subir, descer ou permanecer em equilíbrio, conforme…"
    },
    {
     "titulo": "Peso aparente e hipóteses importantes",
     "resumo": "Uma balança ou dinamômetro ligado a um corpo imerso pode indicar força menor que o peso gravitacional porque o empuxo sustenta parte da carga. Isso não significa que a massa diminuiu. A fórmula usual pressupõe fluido de densidade uniforme e pressão hidrostática em contato com a superfície relevante. Um objeto vedado contra o fundo de um recipiente pode não receber a distribuição de pressão pressuposta. Se o corpo es…"
    }
   ],
   "relacoes": [
    "E = ρ_f gV_sub; em flutuação livre, V_sub/V = ρ_c/ρ_f"
   ],
   "erroComum": "Quando o objeto está parcialmente fora do líquido, apenas a parte mergulhada desloca fluido. Use esse volume no empuxo e o volume total com a densidade do objeto para calcular seu peso."
  }
 }
]
```
