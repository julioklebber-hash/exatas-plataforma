# Lote 43 de 43: Biologia, Biologia avançada

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_316`: Bioquímica: enzimas e cinética enzimática
- `t_317`: Regulação gênica e epigenética
- `t_318`: Genética de populações avançada e filogenia molecular
- `t_319`: Fisiologia comparada e adaptação
- `t_320`: Neurofisiologia: potencial de ação e sinapse
- `t_321`: Ecologia avançada: nichos e modelos populacionais

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_43_biologia_biologia_avancada.js` (as cenas 3D);
2. ```json com o arquivo `lote_43_biologia_biologia_avancada.json` (o conteúdo de apoio).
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
  "id": "t_316",
  "materia": "Biologia",
  "modulo": "Biologia avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 57,
  "titulo": "Bioquímica: enzimas e cinética enzimática",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare saturação enzimática e inibição competitiva.",
   "ideia": "Michaelis–Menten descreve uma classe de cinéticas iniciais sob hipóteses específicas. Inibidor competitivo aumenta Km aparente, sem alterar Vmax no modelo ideal. Concentração de enzima influencia Vmax.",
   "formula": "v=Vmax[S]/(αKm+[S]); α=1+[I]/Ki",
   "hipoteses": "Velocidades iniciais, estado quase estacionário, enzima simples, sem cooperatividade; Km=2 mM, Ki=1 mM. Não é curva clínica de medicamento.",
   "controles": [
    {
     "key": "s",
     "rotulo": "Substrato [S]",
     "min": 0,
     "max": 20,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "mM"
    },
    {
     "key": "v",
     "rotulo": "Vmax",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 10,
     "unidade": "µmol/min"
    },
    {
     "key": "i",
     "rotulo": "Inibidor [I]",
     "min": 0,
     "max": 5,
     "passo": 0.25,
     "padrao": 0,
     "unidade": "mM"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Velocidade inicial",
      "value": 5,
      "unit": "µmol/min"
     },
     {
      "label": "Km aparente",
      "value": 2,
      "unit": "mM"
     },
     {
      "label": "Fração de Vmax",
      "value": 50,
      "unit": "%"
     }
    ],
    "explanation": "Quando [S]=Km, v=Vmax/2. A curva se aproxima assintoticamente de Vmax."
   },
   "desafio": {
    "question": "Na inibição competitiva ideal, qual parâmetro aumenta?",
    "options": [
     "Km aparente.",
     "Vmax obrigatoriamente.",
     "A constante de Avogadro."
    ],
    "answer": 0,
    "explanation": "A competição reduz ocupação produtiva em baixa [S], mas pode ser superada em alta [S]."
   }
  },
  "teoria": {
   "abertura": "Enzimas são catalisadores biológicos, em sua maioria proteínas, embora existam RNAs catalíticos.",
   "objetivos": [
    "Interpretar saturação e parâmetros de Michaelis–Menten",
    "Distinguir efeitos de inibição competitiva, pH e temperatura"
   ],
   "prerequisitos": [
    "t_261",
    "t_225"
   ],
   "secoes": [
    {
     "titulo": "Enzimas aceleram reações por catálise",
     "resumo": "Enzimas são catalisadores biológicos, em sua maioria proteínas, embora existam RNAs catalíticos. Elas reduzem barreiras de caminhos reacionais sem alterar a diferença de energia livre entre reagentes e produtos. O sítio ativo interage com substratos e participa da transformação, e a enzima é regenerada no ciclo ideal. A especificidade resulta de interações e dinâmica molecular, não de um encaixe rígido perfeito em t…"
    },
    {
     "titulo": "Saturação relaciona substrato e velocidade inicial",
     "resumo": "No modelo de Michaelis–Menten, a velocidade inicial aumenta com a concentração de substrato e se aproxima de Vmax. Quando a concentração de substrato é igual a Km, a velocidade é metade de Vmax. Km é um parâmetro cinético composto e não deve ser interpretado universalmente como uma medida direta de afinidade, embora essa relação possa valer em condições particulares. A curva pressupõe hipóteses como regime inicial e…"
    },
    {
     "titulo": "Inibição e ambiente modificam parâmetros",
     "resumo": "No modelo competitivo ideal, o inibidor aumenta Km aparente e preserva Vmax, porque seu efeito pode ser compensado por alta concentração de substrato nas hipóteses usadas. Outros mecanismos alteram parâmetros de maneiras diferentes. Temperatura e pH influenciam tanto atividade quanto estabilidade, e não existe um ótimo único para todas as enzimas. Aumentar temperatura indefinidamente não acelera sempre o processo, p…"
    }
   ],
   "relacoes": [
    "v₀ = Vmax[S]/(Km + [S])"
   ],
   "erroComum": "Na expressão saturante, a velocidade depende da concentração de substrato e se aproxima de Vmax em concentrações altas. Verifique se a situação é um limite ou um valor calculado com substrato finito antes de igualar as grandezas."
  }
 },
 {
  "id": "t_317",
  "materia": "Biologia",
  "modulo": "Biologia avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 58,
  "titulo": "Regulação gênica e epigenética",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare mecanismos que mudam a expressão sem necessariamente alterar a sequência de DNA.",
   "ideia": "Regulação pode atuar na transcrição, processamento, tradução e degradação. Epigenética envolve estados regulatórios associados à cromatina; metilação não tem efeito idêntico em toda posição ou contexto.",
   "formula": "Mesma sequência pode sustentar diferentes estados de expressão",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Ativador transcricional"
      },
      {
       "value": "1",
       "rotulo": "Metilação de promotor"
      },
      {
       "value": "2",
       "rotulo": "Acetilação de histonas"
      },
      {
       "value": "3",
       "rotulo": "microRNA"
      },
      {
       "value": "4",
       "rotulo": "Mutação regulatória"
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
       "rotulo": "Ativador transcricional"
      },
      {
       "value": "1",
       "rotulo": "Metilação de promotor"
      },
      {
       "value": "2",
       "rotulo": "Acetilação de histonas"
      },
      {
       "value": "3",
       "rotulo": "microRNA"
      },
      {
       "value": "4",
       "rotulo": "Mutação regulatória"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Ativador transcricional",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Metilação de promotor",
      "unit": ""
     }
    ],
    "explanation": "Regulação específica ajuda células com mesmo DNA a produzir proteínas diferentes. Metilação não troca diretamente a sequência das bases.",
    "table": {
     "columns": [
      "Característica",
      "Ativador transcricional",
      "Metilação de promotor"
     ],
     "rows": [
      [
       "Nível",
       "Transcrição",
       "Cromatina/transcrição"
      ],
      [
       "Mecanismo",
       "Proteína liga sequência reguladora",
       "Modificação química do DNA"
      ],
      [
       "Efeito ilustrativo",
       "Pode favorecer recrutamento da maquinaria",
       "Pode associar-se à repressão no contexto adequado"
      ],
      [
       "Limite",
       "Depende de elementos e cofatores",
       "Não silencia todo gene em toda posição"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual exemplo pode alterar expressão sem mudar a sequência de bases?",
    "options": [
     "Deletar um exon sempre.",
     "Modificar o estado de acetilação de histonas.",
     "Trocar A por T na sequência."
    ],
    "answer": 1,
    "explanation": "A modificação de histonas altera um componente regulatório sem necessariamente alterar DNA."
   }
  },
  "teoria": {
   "abertura": "Possuir um gene não significa expressá-lo da mesma forma em todas as células ou momentos.",
   "objetivos": [
    "Localizar etapas de regulação da expressão",
    "Distinguir alterações epigenéticas de mudanças de sequência e efeitos ambientais genéricos"
   ],
   "prerequisitos": [
    "t_273",
    "t_264"
   ],
   "secoes": [
    {
     "titulo": "Expressão gênica é regulada em várias etapas",
     "resumo": "Possuir um gene não significa expressá-lo da mesma forma em todas as células ou momentos. Regulação pode ocorrer no acesso ao DNA, na transcrição, no processamento e estabilidade do RNA, na tradução e na modificação ou degradação de proteínas. Células de um organismo multicelular compartilham grande parte do genoma, mas apresentam programas de expressão distintos. Essa diferença contribui para especialização e respo…"
    },
    {
     "titulo": "Sinais e elementos regulatórios formam redes",
     "resumo": "Proteínas reguladoras podem reconhecer regiões de DNA e influenciar recrutamento da maquinaria de transcrição. Em procariontes, operons exemplificam coordenação de genes relacionados, mas nem todo gene bacteriano está organizado em um operon. Em eucariontes, elementos regulatórios podem atuar a diferentes distâncias e interagir com a organização da cromatina. RNAs regulatórios também alteram expressão. A resposta de…"
    },
    {
     "titulo": "Epigenética não equivale a qualquer efeito ambiental",
     "resumo": "Mecanismos epigenéticos envolvem estados regulatórios associados à cromatina e outros processos que podem persistir em divisões celulares sem mudança na sequência de DNA. Metilação e modificações de histonas têm efeitos dependentes do contexto; não são sempre comandos universais de desligar ou ligar. Persistência em uma célula não garante transmissão por muitas gerações de organismos. Evidências de efeitos transgera…"
    }
   ],
   "relacoes": [],
   "erroComum": "Regular expressão pode modificar acesso, recrutamento, estabilidade ou tradução sem trocar bases do DNA. Identifique a molécula e a etapa afetadas antes de classificar o caso como mutação ou como outro mecanismo regulatório."
  }
 },
 {
  "id": "t_318",
  "materia": "Biologia",
  "modulo": "Biologia avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 59,
  "titulo": "Genética de populações avançada e filogenia molecular",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare mistura de populações, endogamia e uma distância molecular simples.",
   "ideia": "Migração altera frequência alélica por média ponderada. Endogamia pode aumentar homozigose sem mudar p. Filogenia molecular usa modelos de substituição; distância de sequência não é automaticamente tempo ou árvore completa.",
   "formula": "p′=(1−m)p+m·p_m; H=2p′(1−p′)(1−F); d_JC=−¾ln(1−4D/3)",
   "hipoteses": "Dois alelos; migrantes com p_m=0,8. F é coeficiente de endogamia hipotético. Jukes–Cantor supõe substituições equiprováveis e sítios independentes; D<0,75.",
   "controles": [
    {
     "key": "p",
     "rotulo": "Frequência inicial de A",
     "min": 0,
     "max": 1,
     "passo": 0.05,
     "padrao": 0.2,
     "unidade": ""
    },
    {
     "key": "m",
     "rotulo": "Fração de migrantes",
     "min": 0,
     "max": 0.5,
     "passo": 0.05,
     "padrao": 0.1,
     "unidade": ""
    },
    {
     "key": "f",
     "rotulo": "Coeficiente F",
     "min": 0,
     "max": 0.8,
     "passo": 0.1,
     "padrao": 0,
     "unidade": ""
    },
    {
     "key": "d",
     "rotulo": "Diferença observada entre sequências",
     "min": 0,
     "max": 0.6,
     "passo": 0.02,
     "padrao": 0.1,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "A após migração",
      "value": 0.26,
      "unit": ""
     },
     {
      "label": "Heterozigotos com F",
      "value": 0.38480000000000003,
      "unit": ""
     },
     {
      "label": "Distância Jukes–Cantor",
      "value": 0.10732563273050497,
      "unit": "substituições/sítio"
     }
    ],
    "explanation": "Os três resultados representam ferramentas distintas: mistura alélica, heterozigosidade e correção de substituições ocultas. A distância molecular requer modelo e não revela sozinha a direção da evolução.",
    "table": {
     "columns": [
      "Modelo",
      "Hipótese-chave"
     ],
     "rows": [
      [
       "Migração",
       "Mistura com p_m=0,8"
      ],
      [
       "Endogamia",
       "F altera associação de alelos"
      ],
      [
       "Jukes–Cantor",
       "Taxas iguais entre bases; correção para múltiplas mudanças"
      ]
     ]
    }
   },
   "desafio": {
    "question": "A endogamia no modelo pode reduzir heterozigosidade sem mudar frequência alélica?",
    "options": [
     "Não, p sempre deve mudar.",
     "Não existe diferença entre genótipo e alelo.",
     "Sim, muda a combinação dos alelos nos indivíduos."
    ],
    "answer": 2,
    "explanation": "F afeta proporções genotípicas por identidade por descendência, sem exigir mudança em p."
   }
  },
  "teoria": {
   "abertura": "A genética de populações analisa como seleção, deriva, migração, mutação e acasalamento afetam variantes.",
   "objetivos": [
    "Distinguir tamanho efetivo, estrutura e associações entre loci",
    "Interpretar limites de filogenias e relógios moleculares"
   ],
   "prerequisitos": [
    "t_279",
    "t_272",
    "t_288"
   ],
   "secoes": [
    {
     "titulo": "Populações estruturadas exigem modelos mais amplos",
     "resumo": "A genética de populações analisa como seleção, deriva, migração, mutação e acasalamento afetam variantes. O tamanho efetivo descreve aspectos da intensidade de processos genéticos e pode diferir bastante do número contado de indivíduos. Variação no sucesso reprodutivo, razão sexual e oscilações populacionais contribuem para essa diferença. Misturar amostras de populações com frequências distintas pode alterar propor…"
    },
    {
     "titulo": "Associações entre loci têm várias causas",
     "resumo": "Desequilíbrio de ligação descreve associação não aleatória entre alelos de loci diferentes. Pode resultar de proximidade cromossômica, seleção, estrutura populacional ou eventos demográficos, e não prova sozinho ligação física estreita. Recombinação tende a modificar essas associações ao longo das gerações. Modelos precisam especificar taxa, tamanho populacional e condições iniciais. A variabilidade de um marcador t…"
    },
    {
     "titulo": "Filogenias moleculares dependem de dados e modelos",
     "resumo": "Comparar sequências requer alinhamento de regiões homólogas e modelos para interpretar substituições. Semelhança observada pode ser afetada por múltiplas mudanças no mesmo sítio e taxas diferentes entre linhagens. Uma árvore de um gene pode diferir da história das espécies por processos como retenção de variação ancestral e introgressão. Relógios moleculares exigem calibração e hipóteses, não uma taxa universal inva…"
    }
   ],
   "relacoes": [],
   "erroComum": "Uma distância em substituições por sítio depende de um modelo e não informa sozinha qual linhagem é ancestral ou quantos anos se passaram. Tempo exige calibração adicional, e parentesco requer análise com outras sequências e hipóteses."
  }
 },
 {
  "id": "t_319",
  "materia": "Biologia",
  "modulo": "Biologia avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 60,
  "titulo": "Fisiologia comparada e adaptação",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare estratégias fisiológicas em diferentes ambientes.",
   "ideia": "Adaptações são características de linhagens em contexto; não indicam superioridade universal. Trocas gasosas, osmorregulação e excreção envolvem compromissos entre água, energia e ambiente.",
   "formula": "Ambiente e história evolutiva condicionam compromissos fisiológicos",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Peixe ósseo dulcícola"
      },
      {
       "value": "1",
       "rotulo": "Peixe ósseo marinho"
      },
      {
       "value": "2",
       "rotulo": "Ave terrestre"
      },
      {
       "value": "3",
       "rotulo": "Mamífero desértico (exemplo)"
      },
      {
       "value": "4",
       "rotulo": "Inseto terrestre"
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
       "rotulo": "Peixe ósseo dulcícola"
      },
      {
       "value": "1",
       "rotulo": "Peixe ósseo marinho"
      },
      {
       "value": "2",
       "rotulo": "Ave terrestre"
      },
      {
       "value": "3",
       "rotulo": "Mamífero desértico (exemplo)"
      },
      {
       "value": "4",
       "rotulo": "Inseto terrestre"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Peixe ósseo dulcícola",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Peixe ósseo marinho",
      "unit": ""
     }
    ],
    "explanation": "O meio externo é menos concentrado que os fluidos, no recorte típico. Teleósteos marinhos enfrentam gradiente distinto dos dulcícolas.",
    "table": {
     "columns": [
      "Característica",
      "Peixe ósseo dulcícola",
      "Peixe ósseo marinho"
     ],
     "rows": [
      [
       "Desafio",
       "Entrada osmótica de água e perda de sais",
       "Perda de água e ganho de sais"
      ],
      [
       "Estratégia típica",
       "Urina relativamente diluída e captação de íons",
       "Ingestão de água e excreção de sais"
      ],
      [
       "Custo/limite",
       "Gasto de energia no transporte de sais",
       "Energia para transporte iônico"
      ],
      [
       "Observação",
       "Varia por espécie",
       "Não se aplica igualmente a tubarões"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Uma adaptação que conserva água pode ter custo energético?",
    "options": [
     "Sim, adaptações envolvem compromissos.",
     "Não, toda adaptação melhora tudo sem custo.",
     "Não, organismos não usam energia."
    ],
    "answer": 0,
    "explanation": "Um benefício em um contexto pode exigir energia ou limitar outras funções."
   }
  },
  "teoria": {
   "abertura": "Organismos realizam trocas, transporte, excreção e regulação por estruturas diferentes, moldadas por história evolutiva e condições de vida.",
   "objetivos": [
    "Relacionar estruturas fisiológicas a problemas ambientais",
    "Distinguir fontes de calor, estabilidade térmica e escala de adaptação"
   ],
   "prerequisitos": [
    "t_296",
    "t_298",
    "t_302"
   ],
   "secoes": [
    {
     "titulo": "Fisiologia comparada relaciona função e ambiente",
     "resumo": "Organismos realizam trocas, transporte, excreção e regulação por estruturas diferentes, moldadas por história evolutiva e condições de vida. Comparar sistemas ajuda a identificar problemas comuns, como obter oxigênio ou conservar água, sem assumir que existe uma única solução ideal. Tamanho corporal, temperatura, habitat e atividade influenciam demandas. Uma diferença funcional entre espécies não deve ser interpreta…"
    },
    {
     "titulo": "Trocas e excreção mostram compromissos",
     "resumo": "Superfícies respiratórias precisam permitir difusão e manter condições adequadas, o que pode criar conflito entre troca gasosa e perda de água em ambientes terrestres. Amônia, ureia e ácido úrico diferem em toxicidade, solubilidade e custo de produção, influenciando estratégias de excreção. Circulação e ventilação podem atuar de formas distintas em peixes, insetos, aves e mamíferos. A comparação deve relacionar estr…"
    },
    {
     "titulo": "Regulação não é uma oposição simples entre quente e frio",
     "resumo": "Endotermia descreve produção interna relevante de calor, enquanto ectotermia enfatiza dependência de fontes externas para o balanço térmico; estabilidade de temperatura é outro eixo de comparação. Animais ectotérmicos podem regular temperatura por comportamento, e endotérmicos podem variar sua temperatura em certas condições. Aclimatação e adaptação evolutiva também são processos distintos. Ao analisar um exemplo, i…"
    }
   ],
   "relacoes": [],
   "erroComum": "Ambiente e linhagem alteram os desafios osmóticos. A estratégia de um teleósteo marinho não deve ser estendida automaticamente a peixes dulcícolas ou tubarões; compare gradientes e organização fisiológica do exemplo específico."
  }
 },
 {
  "id": "t_320",
  "materia": "Biologia",
  "modulo": "Biologia avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 61,
  "titulo": "Neurofisiologia: potencial de ação e sinapse",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Aplique um estímulo e percorra as fases de um potencial de ação e da sinapse.",
   "ideia": "Potenciais graduados podem atingir limiar e disparar canais voltagem-dependentes. Na sinapse química, chegada do sinal favorece entrada de Ca²⁺ e liberação de neurotransmissor; a resposta depende de receptores.",
   "formula": "Limiar ilustrativo: repouso −70 mV + 15 mV; sinal supralimiar tem amplitude padrão",
   "hipoteses": "Forma de onda por trechos, valores ilustrativos, sem resolver Hodgkin–Huxley. O bloqueio sináptico é conceitual e não representa medicamento específico.",
   "controles": [
    {
     "key": "stim",
     "rotulo": "Despolarização do estímulo",
     "min": 0,
     "max": 30,
     "passo": 1,
     "padrao": 15,
     "unidade": "mV"
    },
    {
     "key": "t",
     "rotulo": "Tempo após início",
     "min": 0,
     "max": 8,
     "passo": 0.1,
     "padrao": 1.5,
     "unidade": "ms"
    },
    {
     "key": "syn",
     "rotulo": "Liberação sináptica",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Permitida"
      },
      {
       "value": "1",
       "rotulo": "Bloqueada no terminal"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Potencial de membrana",
      "value": 30,
      "unit": "mV"
     },
     {
      "label": "Fase",
      "value": "Repolarização / hiperpolarização",
      "unit": ""
     },
     {
      "label": "Sinapse",
      "value": "Sem liberação desencadeada neste instante",
      "unit": ""
     }
    ],
    "explanation": "O pico de +30 mV é o mesmo para estímulos supralimiares neste modelo. O bloqueio terminal impede a transmissão química, sem apagar o potencial de ação calculado no axônio."
   },
   "desafio": {
    "question": "Bloquear a liberação de neurotransmissor no terminal necessariamente impede o potencial de ação de percorrer o axônio?",
    "options": [
     "Sim, são o mesmo processo em toda situação.",
     "Não; condução axonal e transmissão química são etapas distintas.",
     "Sim, o DNA deixa de existir."
    ],
    "answer": 1,
    "explanation": "O modelo separa propagação elétrica da etapa de liberação química."
   }
  },
  "teoria": {
   "abertura": "A diferença de potencial através da membrana resulta da distribuição de íons e da permeabilidade seletiva.",
   "objetivos": [
    "Relacionar potencial de membrana a gradientes e canais",
    "Explicar disparo, propagação e integração sináptica"
   ],
   "prerequisitos": [
    "t_303",
    "t_262"
   ],
   "secoes": [
    {
     "titulo": "Potenciais dependem de gradientes e permeabilidade",
     "resumo": "A diferença de potencial através da membrana resulta da distribuição de íons e da permeabilidade seletiva. Bombas e transportadores ajudam a manter gradientes, mas o potencial instantâneo também depende dos canais abertos. O potencial de repouso não significa ausência de movimento iônico: fluxos podem ocorrer em equilíbrio dinâmico. Uma alteração de permeabilidade pode deslocar a voltagem em direção ao potencial de …"
    },
    {
     "titulo": "O potencial de ação é um evento regenerativo",
     "resumo": "Em neurônios típicos, despolarização suficiente pode abrir canais dependentes de voltagem e iniciar uma sequência de aumento e redução da permeabilidade a íons como sódio e potássio. A propagação regenera o sinal ao longo da membrana, e a mielina modifica o percurso das correntes e a distribuição de regiões excitáveis. O princípio de tudo ou nada se aplica ao evento local nas condições consideradas; intensidade de e…"
    },
    {
     "titulo": "Sinapses integram sinais excitatórios e inibitórios",
     "resumo": "Na sinapse química, entrada de cálcio no terminal pode favorecer liberação de neurotransmissor, que atua em receptores da célula seguinte. O efeito depende do receptor e do gradiente iônico, podendo aumentar ou reduzir a probabilidade de disparo. Sinais se somam no tempo e no espaço, e períodos refratários limitam padrões de resposta. Uma sinapse excitatória não garante sempre um potencial de ação. Modelos simplific…"
    }
   ],
   "relacoes": [],
   "erroComum": "Um potencial diferente em outro instante pode refletir a fase da mesma onda, sem mudança na força do estímulo. Mantenha uma variável fixa ao comparar cenários e distinga amplitude, limiar e passagem do tempo."
  }
 },
 {
  "id": "t_321",
  "materia": "Biologia",
  "modulo": "Biologia avançada",
  "nivel": "Avançado (ITA/IME)",
  "numero": 62,
  "titulo": "Ecologia avançada: nichos e modelos populacionais",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Explore competição interespecífica no modelo de Lotka–Volterra.",
   "ideia": "Nicho envolve recursos, condições e interações; sobreposição pode gerar competição. No modelo, α traduz efeito de um competidor em equivalentes do outro, sem representar medida universal de sobreposição.",
   "formula": "dN₁/dt=rN₁[1−(N₁+αN₂)/K₁]; dN₂/dt=rN₂[1−(N₂+βN₁)/K₂]",
   "hipoteses": "Modelo determinístico de competição; r=0,3, K₁=K₂=100. Integração numérica RK4, populações iniciais 30 e 40, ambiente fixo.",
   "controles": [
    {
     "key": "alpha",
     "rotulo": "Efeito de espécie 2 em 1 (α)",
     "min": 0,
     "max": 2,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": ""
    },
    {
     "key": "beta",
     "rotulo": "Efeito de espécie 1 em 2 (β)",
     "min": 0,
     "max": 2,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": ""
    },
    {
     "key": "t",
     "rotulo": "Tempo",
     "min": 0,
     "max": 40,
     "passo": 1,
     "padrao": 20,
     "unidade": "un. de tempo"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "População 1",
      "value": 64.87172461185898,
      "unit": ""
     },
     {
      "label": "População 2",
      "value": 68.0983731243605,
      "unit": ""
     },
     {
      "label": "Interação modelada",
      "value": "Competição",
      "unit": ""
     }
    ],
    "explanation": "α e β representam efeitos competitivos relativos. Coexistência, exclusão ou dependência de condições iniciais podem emergir; uma única trajetória não substitui a análise de estabilidade.",
    "bars": [
     {
      "label": "Espécie 1",
      "value": 64.87172461185898,
      "unit": "indivíduos esperados"
     },
     {
      "label": "Espécie 2",
      "value": 68.0983731243605,
      "unit": "indivíduos esperados"
     }
    ]
   },
   "desafio": {
    "question": "No modelo competitivo, aumentar α mantendo o restante constante aumenta…",
    "options": [
     "O efeito negativo de espécie 1 sobre espécie 2.",
     "A capacidade K₁ automaticamente.",
     "O efeito negativo de espécie 2 sobre espécie 1."
    ],
    "answer": 2,
    "explanation": "α aparece no termo N₁+αN₂ da equação da espécie 1."
   }
  },
  "teoria": {
   "abertura": "O nicho pode ser entendido como um conjunto multidimensional de condições e recursos associados à persistência de uma espécie.",
   "objetivos": [
    "Relacionar nicho e competição sem inferir exclusão automática",
    "Interpretar trajetórias e estabilidade em modelos de duas espécies"
   ],
   "prerequisitos": [
    "t_286",
    "t_284"
   ],
   "secoes": [
    {
     "titulo": "Nicho inclui recursos, condições e interações",
     "resumo": "O nicho pode ser entendido como um conjunto multidimensional de condições e recursos associados à persistência de uma espécie. O nicho fundamental descreve possibilidades sob determinadas hipóteses, enquanto o realizado incorpora restrições de interações e contexto. Sobreposição em um recurso não implica necessariamente exclusão imediata, porque tempo, espaço, outros recursos e variação ambiental podem permitir coex…"
    },
    {
     "titulo": "Modelos de competição traduzem efeitos recíprocos",
     "resumo": "Em uma extensão do crescimento logístico para duas espécies, a população de uma contribui para a limitação da outra por coeficientes de competição. Esses coeficientes convertem o efeito entre espécies para a escala da espécie analisada e podem ser assimétricos. Condições iniciais, capacidades de suporte e taxas de crescimento influenciam as trajetórias. As equações permitem explorar coexistência, exclusão e dependên…"
    },
    {
     "titulo": "Trajetória observada não prova estabilidade",
     "resumo": "Duas populações positivas em um instante podem estar a caminho de exclusão, e uma aproximação aparente de equilíbrio pode depender do horizonte de observação. Estabilidade exige analisar o comportamento após perturbações ou propriedades do sistema, não apenas uma fotografia final. Ruído, estrutura espacial, recursos múltiplos e evolução podem modificar previsões determinísticas simples. Um modelo é útil quando suas …"
    }
   ],
   "relacoes": [
    "dN₁/dt = r₁N₁[1 − (N₁ + αN₂)/K₁]"
   ],
   "erroComum": "Mesmo com um coeficiente interespecífico igual a zero, o termo da própria população continua limitando o crescimento na equação logística. Separe competição intraespecífica e interespecífica antes de interpretar o resultado."
  }
 }
]
```
