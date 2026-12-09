# Lote 04 de 43: Física, Dinâmica

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_132`: Leis de Newton
- `t_133`: Força peso, normal e tração
- `t_134`: Força de atrito
- `t_135`: Plano inclinado e sistemas de blocos
- `t_136`: Força elástica (Lei de Hooke)
- `t_137`: Resultante centrípeta

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_04_fisica_dinamica.js` (as cenas 3D);
2. ```json com o arquivo `lote_04_fisica_dinamica.json` (o conteúdo de apoio).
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
  "id": "t_132",
  "materia": "Física",
  "modulo": "Dinâmica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 11,
  "titulo": "Leis de Newton",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Altere forças opostas e massa para investigar as leis de Newton.",
   "ideia": "A força resultante determina a aceleração; resultante nula permite repouso ou movimento uniforme. Forças de ação e reação atuam em corpos diferentes.",
   "formula": "ΣF=F_d−F_e=ma",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "fd",
     "rotulo": "Força para a direita",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 40,
     "unidade": "N"
    },
    {
     "key": "fe",
     "rotulo": "Força para a esquerda",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 10,
     "unidade": "N"
    },
    {
     "key": "mass",
     "rotulo": "Massa",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "kg"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Aceleração",
      "value": 6,
      "unit": "m/s²"
     },
     {
      "label": "Força resultante",
      "value": 30,
      "unit": "N"
     }
    ],
    "explanation": "A aceleração tem o sentido da força resultante."
   },
   "desafio": {
    "question": "As forças de ação e reação se anulam no diagrama de um único corpo?",
    "options": [
     "Sim, sempre",
     "Não; atuam em corpos diferentes",
     "Somente no vácuo"
    ],
    "answer": 1,
    "explanation": "A terceira lei relaciona interações entre dois corpos."
   }
  },
  "teoria": {
   "abertura": "A primeira lei de Newton estabelece que um corpo livre de resultante mantém sua velocidade vetorial em um referencial inercial.",
   "objetivos": [
    "Inferir forças a partir do movimento",
    "Aplicar segunda lei com forças opostas"
   ],
   "prerequisitos": [
    "t_124",
    "t_126"
   ],
   "secoes": [
    {
     "titulo": "Inércia e força resultante",
     "resumo": "A primeira lei de Newton estabelece que um corpo livre de resultante mantém sua velocidade vetorial em um referencial inercial. Repouso é apenas um caso particular. Força não é necessária para conservar movimento uniforme; ela está associada à mudança do movimento. A resultante reúne vetorialmente todas as forças externas sobre o corpo escolhido. Ao desenhar um diagrama de corpo livre, representamos interações reais…"
    },
    {
     "titulo": "A segunda lei organiza a dinâmica",
     "resumo": "Para massa constante, a segunda lei relaciona a resultante à aceleração. A aplicação por componentes permite transformar o problema em equações escalares. Uma força grande pode coexistir com aceleração nula se outra força a compensar. Por isso, conhecer uma interação isolada não basta para prever o movimento. O procedimento começa pela escolha do sistema e do referencial, prossegue pela identificação das forças e te…"
    },
    {
     "titulo": "Ação e reação atuam em corpos diferentes",
     "resumo": "Quando um corpo exerce força sobre outro, recebe desse outro uma força de mesmo módulo, mesma direção e sentido oposto. O par pertence a dois corpos distintos e não se cancela no diagrama de um único corpo. Forças de ação e reação possuem a mesma natureza, como duas forças gravitacionais ou duas forças de contato. A forma simples da segunda lei requer referencial inercial; em referenciais acelerados, termos adiciona…"
    }
   ],
   "relacoes": [
    "ΣF⃗ = m a⃗"
   ],
   "erroComum": "Resultante nula implica aceleração nula, não velocidade necessariamente nula. Um corpo pode continuar em MU; para concluir repouso, também é necessário conhecer sua condição inicial de velocidade."
  }
 },
 {
  "id": "t_133",
  "materia": "Física",
  "modulo": "Dinâmica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 12,
  "titulo": "Força peso, normal e tração",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Observe peso, normal e tração em situações verticais.",
   "ideia": "O peso depende de mg. A força de sustentação pode ser uma normal ou uma tração e varia quando há aceleração vertical.",
   "formula": "N−mg=ma ou T−mg=ma",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mass",
     "rotulo": "Massa",
     "min": 1,
     "max": 100,
     "passo": 1,
     "padrao": 20,
     "unidade": "kg"
    },
    {
     "key": "a",
     "rotulo": "Aceleração vertical (positivo para cima)",
     "min": -8,
     "max": 8,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "m/s²"
    },
    {
     "key": "support",
     "rotulo": "Sustentação",
     "tipo": "select",
     "opcoes": [
      {
       "value": "normal",
       "rotulo": "Piso de elevador: normal"
      },
      {
       "value": "rope",
       "rotulo": "Cabo: tração"
      }
     ],
     "padrao": "normal"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Normal",
      "value": 236.20000000000002,
      "unit": "N"
     },
     {
      "label": "Peso",
      "value": 196.20000000000002,
      "unit": "N"
     },
     {
      "label": "Resultante para cima",
      "value": 40,
      "unit": "N"
     }
    ],
    "explanation": "O apoio ou cabo permanece em contato; aceleração imposta acima de −g. Não há outras forças verticais."
   },
   "desafio": {
    "question": "Um elevador acelera para cima. A normal sobre a pessoa é:",
    "options": [
     "Menor que mg",
     "Igual a zero",
     "Maior que mg"
    ],
    "answer": 2,
    "explanation": "N−mg=ma e a é positiva."
   }
  },
  "teoria": {
   "abertura": "Peso, normal e tração descrevem interações diferentes.",
   "objetivos": [
    "Identificar pares de interação",
    "Calcular peso aparente"
   ],
   "prerequisitos": [
    "t_132"
   ],
   "secoes": [
    {
     "titulo": "Identificar a origem de cada força",
     "resumo": "Peso, normal e tração descrevem interações diferentes. O peso é a força gravitacional exercida por um astro sobre o corpo. A normal é a componente da força de contato perpendicular à superfície. A tração é a força transmitida por um fio esticado e atua ao longo dele. Seus módulos não são automaticamente iguais. Para calculá-los, é necessário analisar a aceleração e todas as demais forças que atuam no corpo escolhido."
    },
    {
     "titulo": "A normal responde às condições de contato",
     "resumo": "Em uma superfície horizontal sem aceleração vertical e sem outras forças verticais, normal e peso possuem módulos iguais. Em um elevador acelerado, a normal pode ser maior ou menor que o peso. Em um plano inclinado, a componente perpendicular do peso participa da equação normal, e não seu módulo total. Uma balança mede a força de contato que recebe; sua leitura pode variar mesmo que a massa e a interação gravitacion…"
    },
    {
     "titulo": "Fios ideais e perda de contato",
     "resumo": "Um fio ideal tem massa desprezível e não se alonga; passando por uma polia ideal, pode transmitir tração de mesmo módulo ao longo de um trecho contínuo. Essas hipóteses precisam ser reavaliadas para fios massivos ou polias com inércia. Fios puxam, mas não empurram; uma solução que exigiria tração negativa indica que o vínculo ficou frouxo. Da mesma forma, uma superfície de apoio comum não fornece normal negativa: ne…"
    }
   ],
   "relacoes": [
    "P = mg; N − mg = maᵧ"
   ],
   "erroComum": "Um elevador que sobe pode estar freando, com aceleração para baixo. É o sinal da aceleração que determina se a sustentação supera o peso; subir não implica automaticamente normal maior."
  }
 },
 {
  "id": "t_134",
  "materia": "Física",
  "modulo": "Dinâmica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 13,
  "titulo": "Força de atrito",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Descubra quando o atrito estático cede ao deslizamento.",
   "ideia": "O atrito estático se ajusta até μ_sN; o atrito cinético tem módulo aproximado μ_kN durante o deslizamento. Neste modelo μ_k=0,8μ_s.",
   "formula": "F_at,est ≤ μ_sN; F_at,cin = μ_kN",
   "hipoteses": "Corpo inicialmente em repouso sobre piso horizontal; μ_k=0,8μ_s; sem outras forças horizontais.",
   "controles": [
    {
     "key": "F",
     "rotulo": "Força aplicada",
     "min": 0,
     "max": 100,
     "passo": 1,
     "padrao": 20,
     "unidade": "N"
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
     "key": "mu",
     "rotulo": "Coeficiente estático",
     "min": 0,
     "max": 1,
     "passo": 0.05,
     "padrao": 0.5,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Aceleração inicial",
      "value": 0,
      "unit": "m/s²"
     },
     {
      "label": "Atrito efetivo",
      "value": 20,
      "unit": "N"
     },
     {
      "label": "Limite estático",
      "value": 24.525000000000002,
      "unit": "N"
     },
     {
      "label": "Regime",
      "value": "Repouso possível",
      "unit": ""
     }
    ],
    "explanation": "O atrito estático equilibra a força; não assume automaticamente seu valor máximo."
   },
   "desafio": {
    "question": "Antes de deslizar, o atrito estático vale sempre μ_sN?",
    "options": [
     "Não; ele se ajusta até esse limite",
     "Sim, em qualquer situação",
     "Só depende da área aparente"
    ],
    "answer": 0,
    "explanation": "μ_sN é limite máximo, não valor obrigatório."
   }
  },
  "teoria": {
   "abertura": "O atrito entre superfícies se opõe ao deslizamento relativo ou à tendência de deslizamento no contato.",
   "objetivos": [
    "Determinar atrito estático real",
    "Aplicar atrito cinético"
   ],
   "prerequisitos": [
    "t_133"
   ],
   "secoes": [
    {
     "titulo": "Atrito responde ao movimento relativo",
     "resumo": "O atrito entre superfícies se opõe ao deslizamento relativo ou à tendência de deslizamento no contato. Sua direção não é determinada apenas pela velocidade do centro do corpo: ao caminhar, por exemplo, o atrito do chão sobre o pé pode apontar para a frente. O atrito estático atua quando não há deslizamento relativo; seu módulo se ajusta à necessidade de equilíbrio ou de aceleração, até um limite definido pelas condi…"
    },
    {
     "titulo": "Limiar estático e deslizamento",
     "resumo": "No modelo de Coulomb, o maior atrito estático é proporcional à normal. Antes desse limite, não se deve substituir o atrito automaticamente pelo produto do coeficiente estático pela normal. Depois que o deslizamento começa, o modelo cinético usa outro coeficiente, frequentemente menor. Para decidir se o corpo permanece em repouso, calcula-se primeiro o atrito necessário e compara-se esse valor ao máximo disponível. S…"
    },
    {
     "titulo": "Energia e limites da aproximação",
     "resumo": "O atrito pode converter energia mecânica em energia interna, aquecendo as superfícies. Entretanto, atrito estático em rolamento ideal não precisa dissipar energia, pois o ponto de contato pode estar instantaneamente em repouso. Coeficientes dependem dos materiais e de condições como rugosidade e lubrificação; a lei simples não descreve todos os contatos reais. A normal também precisa ser determinada pela dinâmica, e…"
    }
   ],
   "relacoes": [
    "|f_e| ≤ μ_eN; |f_c| = μ_cN"
   ],
   "erroComum": "μsN é o limite do atrito estático. Abaixo dele, a força de atrito acompanha a força necessária ao equilíbrio; usar sempre o máximo pode inventar uma aceleração inexistente."
  }
 },
 {
  "id": "t_135",
  "materia": "Física",
  "modulo": "Dinâmica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 14,
  "titulo": "Plano inclinado e sistemas de blocos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare descida em um plano inclinado e aceleração de dois blocos ligados.",
   "ideia": "No plano inclinado, o peso é decomposto em paralelo e perpendicular. No sistema de Atwood, a diferença de pesos acelera ambas as massas ligadas por um fio.",
   "formula": "Plano: a=g(sen θ−μcos θ); Atwood: a=g(m₂−m₁)/(m₁+m₂)",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Sistema",
     "tipo": "select",
     "opcoes": [
      {
       "value": "incline",
       "rotulo": "Plano: corpo deslizando para baixo"
      },
      {
       "value": "atwood",
       "rotulo": "Dois blocos e polia ideal"
      }
     ],
     "padrao": "incline"
    },
    {
     "key": "theta",
     "rotulo": "Inclinação (plano)",
     "min": 0,
     "max": 70,
     "passo": 1,
     "padrao": 30,
     "unidade": "°"
    },
    {
     "key": "mu",
     "rotulo": "Atrito cinético (plano)",
     "min": 0,
     "max": 0.6,
     "passo": 0.05,
     "padrao": 0.2,
     "unidade": ""
    },
    {
     "key": "ratio",
     "rotulo": "Razão m₂/m₁ (polia)",
     "min": 0.5,
     "max": 4,
     "passo": 0.1,
     "padrao": 2,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Aceleração",
      "value": 3.205858157774931,
      "unit": "m/s²"
     },
     {
      "label": "Razão de forças",
      "value": 0.5773502691896257,
      "unit": ""
     },
     {
      "label": "Situação",
      "value": "Acelera para baixo",
      "unit": ""
     }
    ],
    "explanation": "Corpo já desliza para baixo: a<0 significa desaceleração, não partida espontânea para cima. A razão de massas da polia só se aplica no outro modo."
   },
   "desafio": {
    "question": "Num plano sem atrito, a aceleração ao longo do plano depende da massa?",
    "options": [
     "Sim, proporcionalmente",
     "Não; a=g sen θ",
     "Sim, inversamente"
    ],
    "answer": 1,
    "explanation": "A massa cancela na segunda lei."
   }
  },
  "teoria": {
   "abertura": "Em um plano inclinado, eixos paralelo e perpendicular à superfície simplificam a decomposição do peso.",
   "objetivos": [
    "Interpretar simetria em sistema vinculado",
    "Resolver Atwood ideal"
   ],
   "prerequisitos": [
    "t_124",
    "t_132",
    "t_134"
   ],
   "secoes": [
    {
     "titulo": "Escolher eixos alinhados ao plano",
     "resumo": "Em um plano inclinado, eixos paralelo e perpendicular à superfície simplificam a decomposição do peso. A componente paralela favorece a descida, enquanto a perpendicular pressiona o corpo contra o apoio. Essa escolha não altera a força gravitacional; apenas distribui sua representação em duas projeções. A normal é encontrada pela equação perpendicular e só coincide com a componente do peso quando não existem outras …"
    },
    {
     "titulo": "Vínculos conectam os movimentos dos blocos",
     "resumo": "Blocos ligados por um fio ideal inextensível podem compartilhar o módulo da aceleração, mas os sinais dependem dos eixos escolhidos. Cada corpo recebe um diagrama de forças próprio. Somar as equações de um sistema pode eliminar as trações internas e facilitar o cálculo da aceleração; depois, uma equação individual permite recuperar a tração. Em arranjos com polias móveis, os deslocamentos não são necessariamente igu…"
    },
    {
     "titulo": "Verificar primeiro o regime de atrito",
     "resumo": "A tendência de movimento deve ser determinada antes de atribuir o sentido do atrito. Um bloco pode permanecer em repouso se o atrito estático necessário estiver abaixo de seu máximo. Se houver deslizamento, usa-se o modelo cinético e verifica-se a consistência do sentido assumido. Uma aceleração negativa não invalida automaticamente o cálculo: pode indicar redução da velocidade no sentido escolhido. Já tração ou nor…"
    }
   ],
   "relacoes": [
    "P∥ = mg sen θ; P⊥ = mg cos θ"
   ],
   "erroComum": "No modo de plano, o atrito cinético foi orientado contra a descida. A aceleração negativa indica redução da velocidade de descida; após parar, é preciso reavaliar o regime e o sentido do atrito."
  }
 },
 {
  "id": "t_136",
  "materia": "Física",
  "modulo": "Dinâmica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 15,
  "titulo": "Força elástica (Lei de Hooke)",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Estique e comprima uma mola ideal.",
   "ideia": "A força elástica é restauradora e cresce linearmente com a deformação. A energia armazenada é quadrática, positiva tanto na compressão quanto no alongamento.",
   "formula": "F=−kx; U=kx²/2",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "K",
     "rotulo": "Constante elástica",
     "min": 10,
     "max": 500,
     "passo": 10,
     "padrao": 100,
     "unidade": "N/m"
    },
    {
     "key": "x",
     "rotulo": "Deformação",
     "min": -0.5,
     "max": 0.5,
     "passo": 0.01,
     "padrao": 0.1,
     "unidade": "m"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Força restauradora",
      "value": -10,
      "unit": "N"
     },
     {
      "label": "Energia elástica",
      "value": 0.5,
      "unit": "J"
     }
    ],
    "explanation": "A força se opõe à deformação; o sinal indica seu sentido."
   },
   "desafio": {
    "question": "Ao dobrar a deformação de uma mola ideal, a energia armazenada:",
    "options": [
     "Dobra",
     "Não muda",
     "Quadruplica"
    ],
    "answer": 2,
    "explanation": "U=kx²/2 depende do quadrado da deformação."
   }
  },
  "teoria": {
   "abertura": "Uma mola ideal exerce força que tende a recuperar sua configuração de equilíbrio.",
   "objetivos": [
    "Interpretar força restauradora",
    "Calcular energia elástica"
   ],
   "prerequisitos": [
    "t_132"
   ],
   "secoes": [
    {
     "titulo": "Deformação e tendência de retorno",
     "resumo": "Uma mola ideal exerce força que tende a recuperar sua configuração de equilíbrio. O deslocamento de deformação é medido a partir do comprimento natural, e não a partir de qualquer origem arbitrária. Na faixa elástica linear, o módulo da força é proporcional à deformação. O sinal negativo na lei de Hooke expressa que força e deformação possuem sentidos opostos. Uma mola comprimida e uma mola alongada podem armazenar …"
    },
    {
     "titulo": "Constante elástica e associação de molas",
     "resumo": "A constante elástica mede quanto a força varia para cada unidade de deformação. Uma mola com maior constante exige força maior para a mesma deformação. Em paralelo, molas submetidas ao mesmo deslocamento somam suas forças; a constante equivalente é a soma das constantes. Em série, molas ideais compartilham a força e somam deformações; os inversos das constantes se somam. Essas equivalências dependem da montagem e da…"
    },
    {
     "titulo": "Energia e domínio de validade",
     "resumo": "O trabalho necessário para deformar lentamente uma mola cresce como a área sob seu gráfico força por deformação. Como essa força cresce linearmente, a energia potencial elástica depende do quadrado da deformação. A lei linear não vale para deformações arbitrariamente grandes: molas reais podem apresentar não linearidade, deformação permanente ou ruptura. Uma força externa constante não implica automaticamente movime…"
    }
   ],
   "relacoes": [
    "Fₓ = −kx; U_el = kx²/2"
   ],
   "erroComum": "A deformação é a diferença entre comprimento atual e natural, não o comprimento total. Antes de aplicar Hooke, identifique a referência da mola e mantenha todas as medidas na mesma unidade."
  }
 },
 {
  "id": "t_137",
  "materia": "Física",
  "modulo": "Dinâmica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 16,
  "titulo": "Resultante centrípeta",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Investigue a resultante necessária para manter uma curva.",
   "ideia": "Centrípeta é a componente radial da força resultante, não uma força adicional. Pode ser exercida por atrito, tração, gravidade ou combinações.",
   "formula": "F_c=mv²/r",
   "hipoteses": "Modelo didático idealizado. Valores e unidades aparecem nos controles e resultados.",
   "controles": [
    {
     "key": "mass",
     "rotulo": "Massa",
     "min": 1,
     "max": 100,
     "passo": 1,
     "padrao": 10,
     "unidade": "kg"
    },
    {
     "key": "v",
     "rotulo": "Velocidade",
     "min": 0,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "m/s"
    },
    {
     "key": "r",
     "rotulo": "Raio",
     "min": 1,
     "max": 30,
     "passo": 1,
     "padrao": 5,
     "unidade": "m"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Resultante centrípeta",
      "value": 50,
      "unit": "N"
     },
     {
      "label": "Aceleração centrípeta",
      "value": 5,
      "unit": "m/s²"
     }
    ],
    "explanation": "Dobrar a velocidade exige quatro vezes a força, para mesma massa e raio."
   },
   "desafio": {
    "question": "A força centrípeta deve ser somada ao peso e à tração como uma força extra?",
    "options": [
     "Não; ela é a resultante radial dessas forças",
     "Sim, sempre",
     "Somente em círculos verticais"
    ],
    "answer": 0,
    "explanation": "Centrípeta nomeia uma função da resultante, não uma interação nova."
   }
  },
  "teoria": {
   "abertura": "Para manter uma trajetória circular, a velocidade precisa mudar de direção.",
   "objetivos": [
    "Relacionar força radial e energia",
    "Calcular exigência centrípeta"
   ],
   "prerequisitos": [
    "t_130",
    "t_132"
   ],
   "secoes": [
    {
     "titulo": "Centrípeta é o papel da resultante radial",
     "resumo": "Para manter uma trajetória circular, a velocidade precisa mudar de direção. A aceleração associada a essa mudança aponta para o centro, e a segunda lei exige uma resultante nessa direção. O nome centrípeta descreve esse papel, sem identificar uma nova interação. Dependendo da situação, a contribuição radial pode vir da tração, do atrito, da normal, da gravidade ou de uma combinação dessas forças. Acrescentar uma for…"
    },
    {
     "titulo": "Projetar as forças na direção do centro",
     "resumo": "A equação radial deve ser escrita escolhendo um sentido positivo, frequentemente para o centro instantâneo da curva. Em uma curva horizontal, o atrito pode fornecer toda a resultante radial. Em uma trajetória circular vertical, peso e tração contribuem de maneiras diferentes no topo e na parte inferior. A rapidez pode variar ao longo do percurso; a parcela tangencial da resultante modifica seu módulo, enquanto a par…"
    },
    {
     "titulo": "Condições mínimas de contato e tensão",
     "resumo": "O cálculo precisa respeitar as possibilidades das interações. Um fio não fornece tração negativa, e um trilho que apenas empurra não fornece normal no sentido contrário ao contato. A igualdade no limite de tensão ou normal nula pode determinar uma rapidez mínima para completar uma volta ideal. Esse limite depende da montagem: um corpo preso a uma haste rígida não obedece às mesmas restrições de um corpo preso a um f…"
    }
   ],
   "relacoes": [
    "ΣF_radial = mv²/r"
   ],
   "erroComum": "Depois de desenhar peso, normal, atrito ou tração, identifique a componente radial da soma. Acrescentar outra seta centrípeta contaria novamente o efeito das forças que já estão no diagrama."
  }
 }
]
```
