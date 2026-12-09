# Lote 24 de 43: Química, Físico-química

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_224`: Termoquímica: entalpia e Lei de Hess
- `t_225`: Cinética química: velocidade e fatores
- `t_226`: Equilíbrio químico e Le Chatelier
- `t_227`: Equilíbrio iônico: pH, pOH e indicadores
- `t_228`: Hidrólise salina e solução-tampão
- `t_229`: Eletroquímica: pilhas

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_24_quimica_fisico_quimica.js` (as cenas 3D);
2. ```json com o arquivo `lote_24_quimica_fisico_quimica.json` (o conteúdo de apoio).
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
  "id": "t_224",
  "materia": "Química",
  "modulo": "Físico-química",
  "nivel": "Básico (Ensino Médio)",
  "numero": 18,
  "titulo": "Termoquímica: entalpia e Lei de Hess",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Some etapas termoquímicas e acompanhe a entalpia total.",
   "ideia": "A entalpia é função de estado: a soma das variações de etapas equivale à transformação global. Reverter uma etapa muda o sinal; multiplicar a reação multiplica ΔH.",
   "formula": "ΔH_global = ΣΔH_etapas",
   "hipoteses": "Exemplo a condições padrão aproximadas: C(grafite)+½O₂→CO: −110,5 kJ/mol; CO+½O₂→CO₂: −283,0 kJ/mol.",
   "controles": [
    {
     "key": "n",
     "rotulo": "Quantidade convertida",
     "min": 0,
     "max": 5,
     "passo": 0.25,
     "padrao": 1,
     "unidade": "mol"
    },
    {
     "key": "dir",
     "rotulo": "Sentido",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Formar CO₂"
      },
      {
       "value": "1",
       "rotulo": "Reverter o processo global"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "ΔH global",
      "value": -393.5,
      "unit": "kJ"
     },
     {
      "label": "Etapa C → CO",
      "value": -110.5,
      "unit": "kJ"
     },
     {
      "label": "Etapa CO → CO₂",
      "value": -283,
      "unit": "kJ"
     }
    ],
    "explanation": "A soma é -393,5 kJ. A transformação libera entalpia ao meio a pressão constante.",
    "bars": [
     {
      "label": "Etapa 1",
      "value": -110.5,
      "unit": "kJ"
     },
     {
      "label": "Etapa 2",
      "value": -283,
      "unit": "kJ"
     },
     {
      "label": "Global",
      "value": -393.5,
      "unit": "kJ"
     }
    ]
   },
   "desafio": {
    "question": "Ao inverter uma equação termoquímica, como muda ΔH?",
    "options": [
     "Mantém sinal e valor.",
     "Dobra sempre.",
     "Troca o sinal, mantendo a magnitude."
    ],
    "answer": 2,
    "explanation": "O caminho inverso desfaz a variação de entalpia, pois ela é função de estado."
   }
  },
  "teoria": {
   "abertura": "A variação de entalpia de uma reação compara produtos e reagentes em estados físicos e condições especificados.",
   "objetivos": [
    "Aplicar a lei de Hess respeitando sinais e coeficientes",
    "Distinguir calor de reação e energia de ligação"
   ],
   "prerequisitos": [
    "t_216"
   ],
   "secoes": [
    {
     "titulo": "Entalpia compara estados do sistema",
     "resumo": "A variação de entalpia de uma reação compara produtos e reagentes em estados físicos e condições especificados. Em pressão constante, quando apenas trabalho de expansão está envolvido, ela corresponde ao calor trocado pelo sistema. Uma reação exotérmica apresenta variação negativa; uma endotérmica apresenta positiva. O sinal descreve a perspectiva do sistema químico, e não a sensação de quem toca o recipiente. També…"
    },
    {
     "titulo": "Somar etapas conserva a diferença total",
     "resumo": "A lei de Hess decorre de a entalpia ser função de estado. Se uma reação global pode ser obtida pela soma de etapas, sua variação de entalpia é a soma das variações dessas etapas. Inverter uma reação troca o sinal; multiplicar todos os coeficientes multiplica a variação pelo mesmo fator. Estados físicos precisam coincidir ao cancelar espécies, porque água líquida e vapor têm entalpias diferentes. A construção algébri…"
    },
    {
     "titulo": "Formação e energia de ligação têm usos distintos",
     "resumo": "Entalpias padrão de formação permitem calcular a diferença entre produtos e reagentes, ponderada pelos coeficientes. Energias médias de ligação fornecem estimativas baseadas no custo de romper ligações e na energia liberada ao formá-las, especialmente para espécies gasosas. Romper ligações exige energia; formar ligações libera energia no balanço considerado. Resultados dependem da quantidade de reação escrita: um va…"
    }
   ],
   "relacoes": [
    "ΔH = ΣνΔHf°(produtos) − ΣνΔHf°(reagentes)"
   ],
   "erroComum": "O mesmo nome de substância em estados físicos diferentes pode corresponder a entalpias diferentes. Confira fase, quantidade e condições antes de cancelar termos; fórmulas químicas iguais não bastam para combinar qualquer equação termoquímica."
  }
 },
 {
  "id": "t_225",
  "materia": "Química",
  "modulo": "Físico-química",
  "nivel": "Básico (Ensino Médio)",
  "numero": 19,
  "titulo": "Cinética química: velocidade e fatores",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Altere concentração, temperatura e catálise e observe a velocidade inicial.",
   "ideia": "Uma lei de velocidade depende de ordens experimentais. A constante de velocidade depende de temperatura e mecanismo; catalisadores oferecem rota com menor barreira, sem mudar a composição de equilíbrio.",
   "formula": "v=k[A]; k=k₃₀₀ exp[(E_a/R)(1/300−1/T)]",
   "hipoteses": "Modelo ilustrativo de primeira ordem: k₃₀₀=0,1 s⁻¹, E_a=50 kJ/mol; catalisador multiplica k por 5 como comparação declarada, não dado de substância real.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Concentração de A",
     "min": 0,
     "max": 2,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "mol/L"
    },
    {
     "key": "t",
     "rotulo": "Temperatura",
     "min": 280,
     "max": 360,
     "passo": 5,
     "padrao": 300,
     "unidade": "K"
    },
    {
     "key": "cat",
     "rotulo": "Catalisador",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Ausente"
      },
      {
       "value": "1",
       "rotulo": "Rota catalisada (k×5)"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Velocidade inicial",
      "value": 0.1,
      "unit": "mol/(L·s)"
     },
     {
      "label": "Constante k",
      "value": 0.1,
      "unit": "s⁻¹"
     }
    ],
    "explanation": "A velocidade é proporcional a [A] neste mecanismo de primeira ordem. A temperatura muda k exponencialmente. Catálise acelera a aproximação ao equilíbrio, sem deslocá-lo."
   },
   "desafio": {
    "question": "Em v=k[A], dobrar [A] mantendo T constante faz a velocidade inicial…",
    "options": [
     "Dobrar.",
     "Quadruplicar.",
     "Cair à metade."
    ],
    "answer": 0,
    "explanation": "A ordem em A é 1, logo v depende linearmente de [A]."
   }
  },
  "teoria": {
   "abertura": "A cinética química estuda a rapidez das transformações e os caminhos pelos quais ocorrem.",
   "objetivos": [
    "Interpretar velocidades de consumo e formação",
    "Explicar o efeito de temperatura, superfície e catalisadores"
   ],
   "prerequisitos": [
    "t_216"
   ],
   "secoes": [
    {
     "titulo": "Velocidade descreve mudança por tempo",
     "resumo": "A cinética química estuda a rapidez das transformações e os caminhos pelos quais ocorrem. A velocidade pode ser acompanhada pelo consumo de um reagente ou pela formação de um produto. Para comparar essas medidas, é preciso dividir pela magnitude dos coeficientes estequiométricos: duas espécies podem variar em ritmos numéricos diferentes na mesma reação. A velocidade inicial se refere ao começo do experimento e costu…"
    },
    {
     "titulo": "Colisões, energia e orientação",
     "resumo": "Na interpretação por colisões, encontros entre partículas precisam ter energia e orientação adequadas para produzir transformação. Elevar a temperatura aumenta a fração de partículas capaz de superar a barreira energética, embora o mecanismo também possa mudar. Aumentar concentração frequentemente aumenta encontros, mas a dependência exata deve ser medida. Em reações heterogêneas, maior área de contato pode aumentar…"
    },
    {
     "titulo": "Catalisador modifica o caminho, não o equilíbrio",
     "resumo": "Um catalisador participa de etapas que fornecem um caminho de menor barreira e é regenerado no ciclo global ideal. Ele acelera a aproximação ao equilíbrio, mas não altera a constante de equilíbrio da mesma reação na mesma temperatura. A equação global não revela necessariamente o mecanismo nem a ordem cinética. Por isso, um coeficiente estequiométrico não deve ser usado automaticamente como expoente na lei de veloci…"
    }
   ],
   "relacoes": [],
   "erroComum": "Uma reação que se aproxima mais rapidamente do equilíbrio não precisa produzir mais produto na composição final. Separe a rapidez do processo da posição de equilíbrio; um catalisador modifica a rota cinética, não a diferença termodinâmica entre extremos."
  }
 },
 {
  "id": "t_226",
  "materia": "Química",
  "modulo": "Físico-química",
  "nivel": "Básico (Ensino Médio)",
  "numero": 20,
  "titulo": "Equilíbrio químico e Le Chatelier",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Perturbe um equilíbrio A ⇌ B e calcule a direção de evolução.",
   "ideia": "No equilíbrio a composição satisfaz K, não exige concentrações iguais. Q descreve a composição instantânea; a comparação Q/K prevê a direção termodinâmica a temperatura fixa.",
   "formula": "K=[B]/[A]; Q=[B]/[A]; [B]_eq=K([A]₀+[B]₀)/(1+K)",
   "hipoteses": "Sistema fechado, volume fixo, soluções ideais, A⇌B com estequiometria 1:1. Modificar K representa alterar condição termodinâmica, não adicionar catalisador.",
   "controles": [
    {
     "key": "a",
     "rotulo": "A inicial",
     "min": 0.1,
     "max": 5,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "mol/L"
    },
    {
     "key": "b",
     "rotulo": "B inicial",
     "min": 0.1,
     "max": 5,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "mol/L"
    },
    {
     "key": "k",
     "rotulo": "Constante K",
     "min": 0.1,
     "max": 10,
     "passo": 0.1,
     "padrao": 2,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Quociente Q",
      "value": 1,
      "unit": ""
     },
     {
      "label": "A no equilíbrio",
      "value": 0.6666666666666666,
      "unit": "mol/L"
     },
     {
      "label": "B no equilíbrio",
      "value": 1.3333333333333333,
      "unit": "mol/L"
     }
    ],
    "explanation": "Q<K: evolução líquida de A para B até Q=K.",
    "bars": [
     {
      "label": "A inicial",
      "value": 1,
      "unit": "mol/L"
     },
     {
      "label": "A equilíbrio",
      "value": 0.6666666666666666,
      "unit": "mol/L"
     },
     {
      "label": "B inicial",
      "value": 1,
      "unit": "mol/L"
     },
     {
      "label": "B equilíbrio",
      "value": 1.3333333333333333,
      "unit": "mol/L"
     }
    ]
   },
   "desafio": {
    "question": "Se Q<K para A⇌B, qual evolução líquida é esperada?",
    "options": [
     "B para A.",
     "A para B.",
     "Não há reação possível."
    ],
    "answer": 1,
    "explanation": "A formação de B aumenta Q até K, nas condições especificadas."
   }
  },
  "teoria": {
   "abertura": "Em um sistema fechado capaz de realizar reação direta e inversa, o equilíbrio ocorre quando as velocidades dessas transformações se igualam.",
   "objetivos": [
    "Explicar equilíbrio sem confundi-lo com ausência de reação",
    "Prever a direção de transformação comparando Q e K"
   ],
   "prerequisitos": [
    "t_225"
   ],
   "secoes": [
    {
     "titulo": "Equilíbrio é dinâmico",
     "resumo": "Em um sistema fechado capaz de realizar reação direta e inversa, o equilíbrio ocorre quando as velocidades dessas transformações se igualam. As concentrações macroscópicas ficam constantes, mas as transformações microscópicas continuam. Isso não exige quantidades iguais de reagentes e produtos. A composição de equilíbrio depende da reação, da temperatura e das restrições impostas ao sistema. A constante de equilíbri…"
    },
    {
     "titulo": "Comparar o quociente com a constante",
     "resumo": "O quociente reacional Q tem a mesma forma algébrica de K, mas usa a composição atual. Se Q for menor que K, a transformação líquida tende a formar produtos; se for maior, tende a formar reagentes. Atividades de sólidos puros e líquidos puros não aparecem como concentrações variáveis na expressão usual. Alterar a quantidade de um sólido já presente não desloca necessariamente o equilíbrio, desde que ele continue exis…"
    },
    {
     "titulo": "Perturbações precisam ser descritas com precisão",
     "resumo": "Mudanças de concentração, pressão ou temperatura podem alterar a evolução do sistema. Apenas a temperatura muda a constante para uma reação e convenção dadas. Aumentar pressão por redução de volume favorece, em certos equilíbrios gasosos, o lado com menor número de mols gasosos. Adicionar gás inerte a volume constante não muda as pressões parciais dos reagentes ideais. O princípio de Le Chatelier é uma orientação; v…"
    }
   ],
   "relacoes": [
    "Q < K: formação líquida de produtos; Q > K: formação líquida de reagentes"
   ],
   "erroComum": "Velocidades opostas iguais não exigem concentrações iguais. No recorte A⇌B, a razão B/A deve valer K; somente K=1 produz concentrações iguais quando a soma total está fixada."
  }
 },
 {
  "id": "t_227",
  "materia": "Química",
  "modulo": "Físico-química",
  "nivel": "Básico (Ensino Médio)",
  "numero": 21,
  "titulo": "Equilíbrio iônico: pH, pOH e indicadores",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Explore a escala logarítmica de pH e a cor idealizada de um indicador.",
   "ideia": "pH expressa atividade de H₃O⁺; em solução diluída aproxima-se −log[H⁺]. A 25 °C, pH+pOH≈14. Indicadores mudam de cor em intervalos, não em um valor universal.",
   "formula": "pH≈−log₁₀[H⁺]; pOH=14−pH",
   "hipoteses": "Soluções aquosas diluídas ideais a 25 °C; cores simplificadas, sem calibração experimental.",
   "controles": [
    {
     "key": "ph",
     "rotulo": "pH da solução",
     "min": 0,
     "max": 14,
     "passo": 0.5,
     "padrao": 7,
     "unidade": ""
    },
    {
     "key": "ind",
     "rotulo": "Indicador",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Azul de bromotimol"
      },
      {
       "value": "1",
       "rotulo": "Fenolftaleína"
      },
      {
       "value": "2",
       "rotulo": "Alaranjado de metila"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "[H₃O⁺] aproximada",
      "value": 1e-7,
      "unit": "mol/L"
     },
     {
      "label": "pOH",
      "value": 7,
      "unit": ""
     },
     {
      "label": "Cor indicativa",
      "value": "Verde de transição",
      "unit": ""
     }
    ],
    "explanation": "Aumentar pH em 1 divide [H⁺] por 10. O indicador selecionado tem faixa aproximada de 6 a 7.6."
   },
   "desafio": {
    "question": "A concentração aproximada de H⁺ muda como de pH 3 para pH 5?",
    "options": [
     "Aumenta 2 vezes.",
     "Diminui 2 vezes.",
     "Diminui 100 vezes."
    ],
    "answer": 2,
    "explanation": "Duas unidades de pH correspondem a fator 10² na concentração inversa."
   }
  },
  "teoria": {
   "abertura": "O pH quantifica a atividade do íon hidrogênio em solução; em soluções aquosas suficientemente diluídas, usa-se frequentemente a concentração de H₃O⁺ como aproximação.",
   "objetivos": [
    "Interpretar pH como escala logarítmica",
    "Distinguir cálculos para ácidos fortes, fracos e indicadores"
   ],
   "prerequisitos": [
    "t_226",
    "t_215"
   ],
   "secoes": [
    {
     "titulo": "Acidez é uma propriedade de equilíbrio",
     "resumo": "O pH quantifica a atividade do íon hidrogênio em solução; em soluções aquosas suficientemente diluídas, usa-se frequentemente a concentração de H₃O⁺ como aproximação. A escala é logarítmica: uma mudança de uma unidade corresponde a um fator dez nessa atividade. A água sofre autoionização e fornece simultaneamente H₃O⁺ e OH⁻. Em uma solução neutra, suas atividades são iguais, condição que não corresponde a pH sete em…"
    },
    {
     "titulo": "Ácidos fortes e fracos exigem cálculos diferentes",
     "resumo": "Para um ácido forte monoprotônico em solução diluída, sua contribuição à concentração de H₃O⁺ pode ser aproximada pela concentração analítica, quando a autoionização da água for desprezível. Um ácido fraco requer o equilíbrio de ionização, caracterizado por Ka. Usar a concentração inicial como se toda ela estivesse ionizada superestima a acidez em muitas situações. Aproximações como desprezar a quantidade ionizada e…"
    },
    {
     "titulo": "Indicadores mostram faixas, não um valor exato",
     "resumo": "Um indicador ácido–base possui formas conjugadas com cores diferentes; a proporção entre elas depende do pH. Sua mudança perceptível ocorre em uma faixa, determinada pelo equilíbrio e pela sensibilidade da observação. A relação pH+pOH≈14 é específica de água em condições usuais próximas de 25 °C; em geral, usa-se pKw. Soluções muito diluídas, concentradas ou não aquosas exigem cuidado adicional. Interpretar a escala…"
    }
   ],
   "relacoes": [
    "pH ≈ −log₁₀[H₃O⁺]"
   ],
   "erroComum": "O indicador apresenta uma faixa de viragem, e cores simplificadas podem representar vários pHs. Use a informação como intervalo; não atribua uma leitura precisa sem uma calibração que o modelo não fornece."
  }
 },
 {
  "id": "t_228",
  "materia": "Química",
  "modulo": "Físico-química",
  "nivel": "Básico (Ensino Médio)",
  "numero": 22,
  "titulo": "Hidrólise salina e solução-tampão",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare tampão acetato e hidrólise de um sal de ácido fraco.",
   "ideia": "Um tampão contém ácido fraco e base conjugada em quantidades relevantes. Acetato sozinho sofre hidrólise e gera OH⁻. Henderson–Hasselbalch aproxima a razão de concentrações no tampão.",
   "formula": "pH=pK_a+log([A⁻]/[HA]); K_b=K_w/K_a",
   "hipoteses": "Ácido acético: pK_a=4,76; 25 °C; ideal diluído. Hidrólise calculada sem atividade; tampão calculado após pequena neutralização, enquanto ambas as espécies existem.",
   "controles": [
    {
     "key": "mode",
     "rotulo": "Sistema",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Tampão HA/A⁻"
      },
      {
       "value": "1",
       "rotulo": "Sal NaA em água"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "acid",
     "rotulo": "HA inicial no tampão",
     "min": 10,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "mmol"
    },
    {
     "key": "base",
     "rotulo": "A⁻ inicial",
     "min": 10,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "mmol"
    },
    {
     "key": "h",
     "rotulo": "Ácido forte adicionado",
     "min": 0,
     "max": 10,
     "passo": 1,
     "padrao": 5,
     "unidade": "mmol"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "pH aproximado",
      "value": 4.6728498242811,
      "unit": ""
     },
     {
      "label": "HA após adição",
      "value": 55,
      "unit": "mmol"
     },
     {
      "label": "A⁻ após adição",
      "value": 45,
      "unit": "mmol"
     }
    ],
    "explanation": "H⁺ consome A⁻ e forma HA. A resistência do tampão é limitada; mudanças grandes de composição reduzem sua eficácia.",
    "bars": [
     {
      "label": "HA",
      "value": 55,
      "unit": "mmol"
     },
     {
      "label": "A⁻",
      "value": 45,
      "unit": "mmol"
     }
    ]
   },
   "desafio": {
    "question": "Por que um tampão não resiste a qualquer quantidade de ácido adicionada?",
    "options": [
     "Porque as espécies que neutralizam o ácido podem ser esgotadas.",
     "Porque pH não depende da composição.",
     "Porque ácido fraco não reage com base."
    ],
    "answer": 0,
    "explanation": "A capacidade depende das quantidades de HA/A⁻, não só da razão entre elas."
   }
  },
  "teoria": {
   "abertura": "Após a dissolução de um sal, seus íons podem reagir com água.",
   "objetivos": [
    "Prever acidez ou basicidade de sais por hidrólise",
    "Explicar a ação e o esgotamento de um tampão"
   ],
   "prerequisitos": [
    "t_227"
   ],
   "secoes": [
    {
     "titulo": "Sais podem alterar o equilíbrio da água",
     "resumo": "Após a dissolução de um sal, seus íons podem reagir com água. Um ânion que é base conjugada de ácido fraco pode receber próton e aumentar OH⁻; um cátion que é ácido conjugado de base fraca pode aumentar H₃O⁺. Íons provenientes de ácido e base fortes geralmente apresentam efeito ácido–base desprezível no tratamento introdutório. Assim, dissolver um sal não implica obter obrigatoriamente uma solução neutra, mesmo que …"
    },
    {
     "titulo": "Tampões consomem pequenas perturbações",
     "resumo": "Uma solução tampão contém quantidades apreciáveis de um ácido fraco e sua base conjugada, ou de uma base fraca e seu ácido conjugado. Ao adicionar pequena quantidade de ácido, a base conjugada consome parte dos prótons; ao adicionar base, o ácido fraco a neutraliza. O equilíbrio se reorganiza e o pH varia menos que em água pura. O tampão não mantém pH absolutamente fixo: sua capacidade depende das quantidades dispon…"
    },
    {
     "titulo": "A razão importa, mas a quantidade também",
     "resumo": "A equação de Henderson–Hasselbalch relaciona o pH ao pKa e à razão entre formas conjugadas sob aproximações adequadas. Duas soluções com a mesma razão podem ter pH semelhante e capacidades muito diferentes, pois uma contém mais material capaz de reagir. Uma adição grande pode esgotar um componente e invalidar o tratamento como tampão. Em problemas com mistura ou titulação, faça primeiro o balanço estequiométrico da …"
    }
   ],
   "relacoes": [
    "pH ≈ pKa + log₁₀([A⁻]/[HA])"
   ],
   "erroComum": "Dois tampões com a mesma razão A⁻/HA podem ter pHs próximos e resistências diferentes à adição de ácido. Confira também os mols disponíveis; uma pequena quantidade total pode ser consumida rapidamente."
  }
 },
 {
  "id": "t_229",
  "materia": "Química",
  "modulo": "Físico-química",
  "nivel": "Básico (Ensino Médio)",
  "numero": 23,
  "titulo": "Eletroquímica: pilhas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Monte uma pilha a partir de dois potenciais de redução.",
   "ideia": "Em uma pilha espontânea, a redução ocorre no eletrodo de maior potencial de redução; oxidação no outro. Elétrons percorrem circuito externo do ânodo ao cátodo.",
   "formula": "E°_pilha = E°_cátodo − E°_ânodo; ΔG°=−nFE°",
   "hipoteses": "Potenciais padrão aproximados para Zn²⁺/Zn, Cu²⁺/Cu, Ag⁺/Ag e Mg²⁺/Mg; 25 °C. São comparações de pares, não montagem física.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Eletrodo A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Zn²⁺/Zn (−0,76 V)"
      },
      {
       "value": "1",
       "rotulo": "Cu²⁺/Cu (+0,34 V)"
      },
      {
       "value": "2",
       "rotulo": "Ag⁺/Ag (+0,80 V)"
      },
      {
       "value": "3",
       "rotulo": "Mg²⁺/Mg (−2,37 V)"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "b",
     "rotulo": "Eletrodo B",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Zn²⁺/Zn (−0,76 V)"
      },
      {
       "value": "1",
       "rotulo": "Cu²⁺/Cu (+0,34 V)"
      },
      {
       "value": "2",
       "rotulo": "Ag⁺/Ag (+0,80 V)"
      },
      {
       "value": "3",
       "rotulo": "Mg²⁺/Mg (−2,37 V)"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Força eletromotriz padrão",
      "value": 1.1,
      "unit": "V"
     },
     {
      "label": "Ânodo",
      "value": "Zn",
      "unit": ""
     },
     {
      "label": "Cátodo",
      "value": "Cu",
      "unit": ""
     }
    ],
    "explanation": "O eletrodo de menor E° sofre oxidação; o de maior E° recebe elétrons e sofre redução.",
    "bars": [
     {
      "label": "E° A",
      "value": -0.76,
      "unit": "V"
     },
     {
      "label": "E° B",
      "value": 0.34,
      "unit": "V"
     }
    ]
   },
   "desafio": {
    "question": "Na pilha Zn/Cu padrão, os elétrons fluem externamente…",
    "options": [
     "Do Cu para Zn.",
     "Do Zn para Cu.",
     "Pela ponte salina como elétrons livres."
    ],
    "answer": 1,
    "explanation": "Zn é oxidado no ânodo; elétrons chegam ao cátodo de Cu. A ponte salina conduz íons."
   }
  },
  "teoria": {
   "abertura": "Uma pilha converte parte da energia disponível de uma reação redox espontânea em trabalho elétrico.",
   "objetivos": [
    "Identificar ânodo, cátodo e caminhos de carga",
    "Calcular potencial de célula sem multiplicar potenciais por coeficientes"
   ],
   "prerequisitos": [
    "t_217"
   ],
   "secoes": [
    {
     "titulo": "Separar semirreações permite obter corrente",
     "resumo": "Uma pilha converte parte da energia disponível de uma reação redox espontânea em trabalho elétrico. A oxidação ocorre no ânodo e a redução no cátodo. Ao separar as regiões reacionais e conectá-las por um circuito externo, elétrons podem percorrer o condutor entre os eletrodos. Uma ponte salina ou outro caminho iônico mantém o balanço de cargas nas soluções. Elétrons não atravessam a ponte salina como se ela fosse si…"
    },
    {
     "titulo": "Potenciais precisam da mesma convenção",
     "resumo": "Tabelas geralmente apresentam potenciais padrão de redução em relação a um eletrodo de referência. A diferença de potencial padrão da célula é obtida pelo potencial de redução do cátodo menos o do ânodo. Multiplicar uma semirreação para balancear elétrons não multiplica seu potencial, porque potencial é uma grandeza intensiva. A quantidade de elétrons transferidos entra em relações energéticas e de carga, mas não co…"
    },
    {
     "titulo": "Sinais e condições distinguem as células",
     "resumo": "Na pilha em funcionamento espontâneo, o ânodo é o polo negativo e o cátodo o positivo. Essas polaridades não devem substituir as definições universais de ânodo e cátodo por oxidação e redução, válidas também na eletrólise. Concentrações, atividades e temperatura podem modificar a tensão em relação ao valor padrão. A pilha deixa de fornecer a mesma força motriz quando sua composição muda em direção ao equilíbrio. Cor…"
    }
   ],
   "relacoes": [
    "E°célula = E°redução,cátodo − E°redução,ânodo"
   ],
   "erroComum": "Potencial é uma grandeza intensiva: duplicar a semirreação duplica carga e energia, mas não a razão entre elas. Use os valores tabelados diretamente na diferença, mesmo quando ajusta coeficientes para cancelar elétrons."
  }
 }
]
```
