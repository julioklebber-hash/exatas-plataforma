# Lote 12 de 43: Física, Eletricidade

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_168`: Carga elétrica e Lei de Coulomb
- `t_169`: Campo elétrico
- `t_170`: Potencial elétrico e trabalho da força elétrica
- `t_171`: Capacitores
- `t_172`: Corrente elétrica e resistência (Leis de Ohm)
- `t_173`: Associação de resistores

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_12_fisica_eletricidade.js` (as cenas 3D);
2. ```json com o arquivo `lote_12_fisica_eletricidade.json` (o conteúdo de apoio).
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
  "id": "t_168",
  "materia": "Física",
  "modulo": "Eletricidade",
  "nivel": "Básico (Ensino Médio)",
  "numero": 47,
  "titulo": "Carga elétrica e Lei de Coulomb",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Altere sinais e distâncias de duas cargas elétricas.",
   "ideia": "A força eletrostática entre cargas puntiformes depende do produto das cargas e do inverso do quadrado da distância. Sinais iguais repelem; opostos atraem.",
   "formula": "|F|=k|q₁q₂|/r²",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "q1",
     "rotulo": "Carga 1",
     "min": -5,
     "max": 5,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "μC"
    },
    {
     "key": "q2",
     "rotulo": "Carga 2",
     "min": -5,
     "max": 5,
     "passo": 0.5,
     "padrao": -3,
     "unidade": "μC"
    },
    {
     "key": "r",
     "rotulo": "Separação",
     "min": 0.1,
     "max": 3,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": "m"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Módulo da força",
      "value": 0.21570124301426813,
      "unit": "N"
     },
     {
      "label": "Interação",
      "value": "Atrativa",
      "unit": ""
     }
    ],
    "explanation": "Cargas puntiformes no vácuo; distância entre centros; k≈8,99×10⁹ N·m²/C²."
   },
   "desafio": {
    "question": "Ao dobrar a distância entre duas cargas fixas, a força em módulo fica:",
    "options": [
     "Duas vezes maior",
     "Quatro vezes menor",
     "Duas vezes menor"
    ],
    "answer": 1,
    "explanation": "A dependência é 1/r²."
   }
  },
  "teoria": {
   "abertura": "A carga elétrica é uma propriedade da matéria que participa das interações eletromagnéticas.",
   "objetivos": [
    "Reconhecer reciprocidade eletrostática",
    "Aplicar lei de Coulomb"
   ],
   "prerequisitos": [
    "t_124",
    "t_132"
   ],
   "secoes": [
    {
     "titulo": "Carga elétrica e conservação",
     "resumo": "A carga elétrica é uma propriedade da matéria que participa das interações eletromagnéticas. Existem dois sinais; cargas de mesmo sinal se repelem e de sinais opostos se atraem. Em processos usuais de eletrização de materiais, elétrons podem ser transferidos, enquanto a carga total de um sistema isolado se conserva. Um corpo eletricamente neutro possui cargas positivas e negativas em quantidades equilibradas, e não …"
    },
    {
     "titulo": "A lei de Coulomb descreve cargas puntiformes",
     "resumo": "Para duas cargas puntiformes em repouso no vácuo, o módulo da força elétrica é proporcional ao produto dos módulos das cargas e inversamente proporcional ao quadrado da separação. A direção é a linha que une as cargas, e o sentido depende de seus sinais. A força sobre uma carga devido a várias outras é obtida por superposição vetorial. Não se somam apenas os módulos quando as forças apontam em direções diferentes."
    },
    {
     "titulo": "Escala, meio e distribuição de carga",
     "resumo": "A distância na expressão de Coulomb é medida entre as posições das cargas puntiformes, não entre bordas escolhidas arbitrariamente. Para corpos extensos, é necessário considerar a distribuição de carga ou usar simetrias que permitam simplificação. Materiais dielétricos podem alterar a interação efetiva, e sua resposta nem sempre se resume a uma constante uniforme. A lei eletrostática não descreve sozinha todos os ef…"
    }
   ],
   "relacoes": [
    "F = k|q₁q₂|/r²; k = 1/(4πε₀) no vácuo"
   ],
   "erroComum": "Na interação entre duas cargas, ambas sentem forças de mesmo módulo e sentidos opostos. Massas diferentes podem produzir acelerações diferentes, mas não quebram a igualdade das forças do par."
  }
 },
 {
  "id": "t_169",
  "materia": "Física",
  "modulo": "Eletricidade",
  "nivel": "Básico (Ensino Médio)",
  "numero": 48,
  "titulo": "Campo elétrico",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Some campos elétricos de duas cargas em um ponto entre elas.",
   "ideia": "O campo é força por unidade de carga de prova positiva. Campos se somam vetorialmente; o sinal aqui indica direção horizontal.",
   "formula": "E_x=kq₁/x²−kq₂/(d−x)²",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "q1",
     "rotulo": "Carga à esquerda",
     "min": -5,
     "max": 5,
     "passo": 1,
     "padrao": 2,
     "unidade": "μC"
    },
    {
     "key": "q2",
     "rotulo": "Carga à direita",
     "min": -5,
     "max": 5,
     "passo": 1,
     "padrao": 2,
     "unidade": "μC"
    },
    {
     "key": "d",
     "rotulo": "Separação das cargas",
     "min": 1,
     "max": 5,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "m"
    },
    {
     "key": "frac",
     "rotulo": "Posição entre as cargas",
     "min": 10,
     "max": 90,
     "passo": 5,
     "padrao": 50,
     "unidade": "%"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Campo resultante para a direita",
      "value": 0,
      "unit": "N/C"
     },
     {
      "label": "Contribuição da carga esquerda",
      "value": 17975.10358452234,
      "unit": "N/C"
     },
     {
      "label": "Contribuição da carga direita",
      "value": -17975.10358452234,
      "unit": "N/C"
     }
    ],
    "explanation": "O ponto de avaliação nunca coincide com as cargas. Campo nulo não implica potencial nulo."
   },
   "desafio": {
    "question": "O campo elétrico em um ponto é definido independentemente:",
    "options": [
     "Da posição das cargas-fonte",
     "Das cargas-fonte",
     "Da carga de prova ideal usada para medi-lo"
    ],
    "answer": 2,
    "explanation": "O campo das fontes existe sem carga de prova; E=F/q no limite de uma carga que não perturba o sistema."
   }
  },
  "teoria": {
   "abertura": "O campo elétrico associa a cada ponto uma informação sobre a força que uma carga de prova sofreria ali.",
   "objetivos": [
    "Superpor campos de cargas opostas",
    "Calcular campo por superposição"
   ],
   "prerequisitos": [
    "t_168"
   ],
   "secoes": [
    {
     "titulo": "Campo separa fonte e resposta",
     "resumo": "O campo elétrico associa a cada ponto uma informação sobre a força que uma carga de prova sofreria ali. Ele é criado pelas fontes e não depende da carga de prova ideal usada para defini-lo. A força sobre uma carga positiva tem o sentido do campo; sobre uma carga negativa, tem sentido oposto. O campo é vetorial e pode existir mesmo quando não há uma carga de teste presente no ponto observado."
    },
    {
     "titulo": "Somar campos exige considerar direções",
     "resumo": "Uma carga puntiforme positiva produz campo radial para fora; uma negativa produz campo radial para dentro. O campo resultante de várias cargas é a soma vetorial dessas contribuições. Em uma posição entre duas cargas, as direções podem reforçar-se ou cancelar-se dependendo dos sinais. Linhas de campo ajudam a representar direções, mas não são fios materiais nem trajetórias obrigatórias de partículas. Uma partícula in…"
    },
    {
     "titulo": "Condutores e equilíbrio eletrostático",
     "resumo": "Em um condutor ideal em equilíbrio eletrostático, o campo no interior do material é nulo; caso contrário, cargas livres continuariam se rearranjando. A superfície do condutor é equipotencial, e o campo externo próximo à superfície é perpendicular a ela no modelo de equilíbrio. Cavidades e cargas internas exigem análise das condições específicas. Campo nulo em um ponto não implica potencial nulo, pois potencial depen…"
    }
   ],
   "relacoes": [
    "F⃗ = qE⃗; E = k|Q|/r² para fonte puntiforme"
   ],
   "erroComum": "O campo aponta para longe de cargas positivas e em direção às negativas. Desenhe cada seta no ponto de observação antes de somar; campos de mesmo módulo podem cancelar ou reforçar-se."
  }
 },
 {
  "id": "t_170",
  "materia": "Física",
  "modulo": "Eletricidade",
  "nivel": "Básico (Ensino Médio)",
  "numero": 49,
  "titulo": "Potencial elétrico e trabalho da força elétrica",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Mova uma carga de prova entre dois potenciais.",
   "ideia": "Potencial é energia potencial por carga. O trabalho da força elétrica é o oposto da variação de energia potencial.",
   "formula": "ΔU=q(V_B−V_A); W_el=q(V_A−V_B)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "VA",
     "rotulo": "Potencial inicial",
     "min": -100,
     "max": 100,
     "passo": 10,
     "padrao": 80,
     "unidade": "V"
    },
    {
     "key": "VB",
     "rotulo": "Potencial final",
     "min": -100,
     "max": 100,
     "passo": 10,
     "padrao": 20,
     "unidade": "V"
    },
    {
     "key": "q",
     "rotulo": "Carga de prova",
     "min": -10,
     "max": 10,
     "passo": 1,
     "padrao": 2,
     "unidade": "μC"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Trabalho da força elétrica",
      "value": 120,
      "unit": "μJ"
     },
     {
      "label": "Variação da energia potencial",
      "value": -120,
      "unit": "μJ"
     },
     {
      "label": "Diferença de potencial final-inicial",
      "value": -60,
      "unit": "V"
     }
    ],
    "explanation": "Uma carga negativa muda o sinal das relações energéticas; potencial e energia potencial não são a mesma grandeza."
   },
   "desafio": {
    "question": "O trabalho da força elétrica numa trajetória fechada em eletrostática é:",
    "options": [
     "Zero",
     "Sempre positivo",
     "Depende do comprimento do caminho"
    ],
    "answer": 0,
    "explanation": "O campo eletrostático é conservativo."
   }
  },
  "teoria": {
   "abertura": "O potencial elétrico relaciona a energia potencial elétrica à carga de prova.",
   "objetivos": [
    "Interpretar potencial para carga negativa",
    "Calcular trabalho elétrico"
   ],
   "prerequisitos": [
    "t_140",
    "t_169"
   ],
   "secoes": [
    {
     "titulo": "Potencial é energia por carga",
     "resumo": "O potencial elétrico relaciona a energia potencial elétrica à carga de prova. Ele é uma grandeza escalar e depende da referência escolhida para a energia. A diferença de potencial entre dois pontos possui significado direto para transferências de energia. Uma carga positiva tende a ganhar energia cinética ao se deslocar espontaneamente para potenciais menores sob ação apenas do campo eletrostático; para uma carga ne…"
    },
    {
     "titulo": "Trabalho elétrico e variação de energia",
     "resumo": "O trabalho da força eletrostática entre dois pontos é o oposto da variação da energia potencial elétrica. Em um campo conservativo, esse trabalho depende dos extremos e não do caminho. Para várias cargas puntiformes, os potenciais se somam algebricamente, considerando os sinais das cargas; não se decompõem como vetores. O campo aponta na direção de maior redução do potencial. Superfícies equipotenciais são perpendic…"
    },
    {
     "titulo": "Referência e deslocamentos equipotenciais",
     "resumo": "Deslocar uma carga ao longo de uma equipotencial não produz trabalho eletrostático líquido, embora possa existir campo perpendicular ao deslocamento. Potencial zero em um ponto não garante campo zero, e o inverso também não é obrigatório. Para uma carga puntiforme isolada, costuma-se escolher potencial nulo no infinito. Essa escolha não se aplica automaticamente a distribuições idealizadas infinitas. Campos elétrico…"
    }
   ],
   "relacoes": [
    "W_A→B = q(V_A−V_B); U = qV; V = kQ/r"
   ],
   "erroComum": "O sinal de ΔU depende do produto q ΔV. Uma carga negativa inverte a interpretação que seria válida para uma positiva; calcule a energia antes de concluir o sinal do trabalho elétrico."
  }
 },
 {
  "id": "t_171",
  "materia": "Física",
  "modulo": "Eletricidade",
  "nivel": "Básico (Ensino Médio)",
  "numero": 50,
  "titulo": "Capacitores",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Carregue um capacitor de placas e altere sua geometria.",
   "ideia": "A capacitância depende da geometria e do dielétrico. Para tensão fixa, maior capacitância armazena mais carga e energia.",
   "formula": "C=ε₀ε_r A/d; Q=CU; E=CU²/2",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "A",
     "rotulo": "Área das placas",
     "min": 10,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "cm²"
    },
    {
     "key": "d",
     "rotulo": "Separação das placas",
     "min": 0.1,
     "max": 2,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": "mm"
    },
    {
     "key": "U",
     "rotulo": "Tensão aplicada",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 20,
     "unidade": "V"
    },
    {
     "key": "er",
     "rotulo": "Permissividade relativa",
     "min": 1,
     "max": 10,
     "passo": 0.5,
     "padrao": 1,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Capacitância",
      "value": 0.088541878128,
      "unit": "nF"
     },
     {
      "label": "Carga de uma placa",
      "value": 1.7708375625600001,
      "unit": "nC"
     },
     {
      "label": "Energia armazenada",
      "value": 0.0177083756256,
      "unit": "μJ"
     }
    ],
    "explanation": "Placas paralelas grandes comparadas à separação; campo de borda ignorado, tensão imposta pela fonte."
   },
   "desafio": {
    "question": "Mantendo área e dielétrico, dobrar a distância entre placas faz C:",
    "options": [
     "Dobrar",
     "Cair pela metade",
     "Quadruplicar"
    ],
    "answer": 1,
    "explanation": "C=εA/d."
   }
  },
  "teoria": {
   "abertura": "Um capacitor é formado por condutores separados por uma região isolante.",
   "objetivos": [
    "Distinguir condição de conexão",
    "Calcular energia capacitiva"
   ],
   "prerequisitos": [
    "t_170"
   ],
   "secoes": [
    {
     "titulo": "Separar cargas armazena energia",
     "resumo": "Um capacitor é formado por condutores separados por uma região isolante. Ao receber cargas opostas em suas partes, estabelece um campo elétrico e armazena energia. A capacitância relaciona o módulo da carga armazenada à diferença de potencial. Ela depende da geometria e do material entre os condutores, não apenas da quantidade de carga aplicada. Um capacitor de maior capacitância armazena mais carga sob a mesma tens…"
    },
    {
     "titulo": "Placas, dielétrico e energia",
     "resumo": "No modelo de placas paralelas grandes em comparação à separação, o campo entre elas é aproximadamente uniforme longe das bordas. A capacitância cresce com a área das placas e diminui com sua distância. Um dielétrico pode aumentar a capacitância ao responder ao campo e modificar a relação entre carga e tensão. A energia armazenada corresponde ao trabalho necessário para transferir sucessivas parcelas de carga, enquan…"
    },
    {
     "titulo": "Associações e o que permanece constante",
     "resumo": "Capacitores em paralelo compartilham tensão e somam cargas; suas capacitâncias se somam. Em série ideal, os capacitores compartilham o módulo da carga e somam diferenças de potencial; os inversos das capacitâncias se somam. Alterar um capacitor ligado a uma bateria ideal mantém a tensão, enquanto alterá-lo isolado mantém sua carga total, caso não haja fuga. Essas condições produzem mudanças energéticas diferentes. C…"
    }
   ],
   "relacoes": [
    "C = Q/V; C_placas = εA/d; U = CV²/2 = Q²/(2C)"
   ],
   "erroComum": "Com fonte conectada, a tensão é mantida e a carga pode mudar. Isolado, a carga permanece e a tensão pode mudar. Essas duas condições produzem conclusões diferentes para a energia armazenada."
  }
 },
 {
  "id": "t_172",
  "materia": "Física",
  "modulo": "Eletricidade",
  "nivel": "Básico (Ensino Médio)",
  "numero": 51,
  "titulo": "Corrente elétrica e resistência (Leis de Ohm)",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare corrente, resistência e resistividade de um fio.",
   "ideia": "A lei de Ohm liga tensão e corrente em condutores ôhmicos a temperatura constante. A resistência aumenta com comprimento e diminui com área.",
   "formula": "R=ρL/A; I=U/R",
   "hipoteses": "Modelo ôhmico ideal isotérmico; conexões e resistência da fonte ignoradas.",
   "controles": [
    {
     "key": "U",
     "rotulo": "Tensão",
     "min": 0,
     "max": 24,
     "passo": 1,
     "padrao": 12,
     "unidade": "V"
    },
    {
     "key": "L",
     "rotulo": "Comprimento do fio",
     "min": 1,
     "max": 100,
     "passo": 1,
     "padrao": 20,
     "unidade": "m"
    },
    {
     "key": "A",
     "rotulo": "Área da seção",
     "min": 0.1,
     "max": 2,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": "mm²"
    },
    {
     "key": "mat",
     "rotulo": "Material",
     "tipo": "select",
     "opcoes": [
      {
       "value": "copper",
       "rotulo": "Cobre (ρ≈1,68×10⁻⁸ Ω·m)"
      },
      {
       "value": "nichrome",
       "rotulo": "Nicromo (ρ≈1,10×10⁻⁶ Ω·m)"
      }
     ],
     "padrao": "copper"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Corrente ideal",
      "value": 17.857142857142854,
      "unit": "A"
     },
     {
      "label": "Resistência",
      "value": 0.6720000000000002,
      "unit": "Ω"
     },
     {
      "label": "Potência dissipada",
      "value": 214.28571428571425,
      "unit": "W"
     }
    ],
    "explanation": "Temperatura e resistividade fixas; correntes calculadas podem ser altas. Aquecimento real altera as propriedades; não é instrução para montagem."
   },
   "desafio": {
    "question": "Para o mesmo material e comprimento, dobrar a área do fio faz R:",
    "options": [
     "Dobrar",
     "Não mudar",
     "Cair pela metade"
    ],
    "answer": 2,
    "explanation": "R=ρL/A."
   }
  },
  "teoria": {
   "abertura": "Corrente elétrica é a taxa com que carga atravessa uma seção.",
   "objetivos": [
    "Interpretar convenção de corrente",
    "Aplicar segunda lei de Ohm"
   ],
   "prerequisitos": [
    "t_168",
    "t_170"
   ],
   "secoes": [
    {
     "titulo": "Corrente descreve transporte de carga",
     "resumo": "Corrente elétrica é a taxa com que carga atravessa uma seção. O sentido convencional corresponde ao movimento de cargas positivas; em metais, o movimento médio dos elétrons tem sentido oposto. Isso não significa que a corrente se propaga apenas na velocidade lenta de deriva dos elétrons. A organização do campo elétrico no circuito comunica mudanças muito mais rapidamente. Em regime estacionário, a carga não se acumu…"
    },
    {
     "titulo": "Resistência e relação entre tensão e corrente",
     "resumo": "A resistência relaciona a diferença de potencial aplicada à corrente resultante. Um componente ôhmico apresenta proporcionalidade entre tensão e corrente sob condições físicas constantes, produzindo uma reta no gráfico correspondente. A definição de resistência como razão entre tensão e corrente não garante que essa razão seja constante. Lâmpadas e outros componentes podem aquecer e mudar sua resistência. É necessár…"
    },
    {
     "titulo": "Geometria, material e temperatura",
     "resumo": "Para um fio homogêneo de seção constante, a resistência cresce com o comprimento e diminui com a área transversal. A resistividade caracteriza o material nas condições especificadas e pode depender da temperatura. Aumentar o diâmetro de um fio modifica a área pelo quadrado do diâmetro, não linearmente. A energia elétrica dissipada em um resistor transforma-se em energia interna. Contatos, aquecimento e limites de co…"
    }
   ],
   "relacoes": [
    "I_m = ΔQ/Δt; V = RI; R = ρL/A"
   ],
   "erroComum": "A resistividade é propriedade do material em certas condições; a resistência depende também de comprimento e área. Dois fios do mesmo metal podem ter resistências diferentes sem mudar sua resistividade."
  }
 },
 {
  "id": "t_173",
  "materia": "Física",
  "modulo": "Eletricidade",
  "nivel": "Básico (Ensino Médio)",
  "numero": 52,
  "titulo": "Associação de resistores",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Ligue resistores em série ou paralelo e compare tensão e corrente.",
   "ideia": "Em série a corrente é comum; em paralelo a tensão é comum. A resistência equivalente em paralelo é menor que cada resistência positiva.",
   "formula": "Série: R_eq=R₁+R₂; paralelo: R_eq=R₁R₂/(R₁+R₂)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Associação",
     "tipo": "select",
     "opcoes": [
      {
       "value": "series",
       "rotulo": "Série"
      },
      {
       "value": "parallel",
       "rotulo": "Paralelo"
      }
     ],
     "padrao": "series"
    },
    {
     "key": "R1",
     "rotulo": "Resistor 1",
     "min": 1,
     "max": 100,
     "passo": 1,
     "padrao": 10,
     "unidade": "Ω"
    },
    {
     "key": "R2",
     "rotulo": "Resistor 2",
     "min": 1,
     "max": 100,
     "passo": 1,
     "padrao": 20,
     "unidade": "Ω"
    },
    {
     "key": "U",
     "rotulo": "Tensão da fonte",
     "min": 0,
     "max": 24,
     "passo": 1,
     "padrao": 12,
     "unidade": "V"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Resistência equivalente",
      "value": 30,
      "unit": "Ω"
     },
     {
      "label": "Corrente total",
      "value": 0.4,
      "unit": "A"
     },
     {
      "label": "Tensão no resistor 1",
      "value": 4,
      "unit": "V"
     },
     {
      "label": "Corrente no resistor 1",
      "value": 0.4,
      "unit": "A"
     }
    ],
    "explanation": "A fonte é ideal e os resistores são ôhmicos.",
    "bars": [
     {
      "label": "R₁",
      "value": 10,
      "unit": "Ω"
     },
     {
      "label": "R₂",
      "value": 20,
      "unit": "Ω"
     },
     {
      "label": "R_eq",
      "value": 30,
      "unit": "Ω"
     }
    ]
   },
   "desafio": {
    "question": "Dois resistores positivos em paralelo têm resistência equivalente:",
    "options": [
     "Menor que cada um",
     "Maior que cada um",
     "Igual à soma"
    ],
    "answer": 0,
    "explanation": "As condutâncias se somam."
   }
  },
  "teoria": {
   "abertura": "A associação de resistores depende de como seus terminais se conectam, e não da aparência do desenho.",
   "objetivos": [
    "Identificar propriedade de série",
    "Resolver associação em paralelo"
   ],
   "prerequisitos": [
    "t_172"
   ],
   "secoes": [
    {
     "titulo": "Nós identificam a estrutura do circuito",
     "resumo": "A associação de resistores depende de como seus terminais se conectam, e não da aparência do desenho. Pontos unidos por fios ideais pertencem ao mesmo nó e possuem o mesmo potencial. Resistores em série compartilham a mesma corrente quando não há ramificação entre eles. Resistores em paralelo possuem seus terminais ligados aos mesmos dois nós, portanto compartilham a mesma diferença de potencial. Reconhecer essas co…"
    },
    {
     "titulo": "Obter a resistência equivalente",
     "resumo": "Em série, as quedas de tensão se somam e levam à soma das resistências. Em paralelo, as correntes dos ramos se somam e levam à soma dos inversos das resistências. A resistência equivalente em paralelo é menor que a menor resistência individual quando todas são positivas e finitas. A equivalência conserva a relação entre tensão e corrente nos terminais externos, mas não informa sozinha como corrente e potência se dis…"
    },
    {
     "titulo": "Medidores e curtos alteram conexões",
     "resumo": "Um amperímetro ideal tem resistência nula e é inserido em série com o trecho cuja corrente se deseja medir. Um voltímetro ideal tem resistência infinita e é ligado em paralelo entre dois pontos. Um fio ideal ligando diretamente os terminais de um resistor estabelece diferença de potencial nula sobre ele, produzindo um curto nesse elemento. Circuitos que não se reduzem por série e paralelo precisam de equações de nós…"
    }
   ],
   "relacoes": [
    "R_s = ΣR_i; 1/R_p = Σ(1/R_i)"
   ],
   "erroComum": "Dois símbolos lado a lado não são necessariamente série. Verifique os nós e os caminhos da corrente: série exige o mesmo percurso sem derivação; paralelo exige conexão entre os mesmos dois nós."
  }
 }
]
```
