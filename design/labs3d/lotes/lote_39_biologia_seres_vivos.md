# Lote 39 de 43: Biologia, Seres vivos

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (5):
- `t_294`: Gimnospermas e angiospermas
- `t_295`: Poríferos, cnidários e platelmintos
- `t_296`: Nematódeos, anelídeos e moluscos
- `t_297`: Artrópodes
- `t_298`: Equinodermos e cordados

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_39_biologia_seres_vivos.js` (as cenas 3D);
2. ```json com o arquivo `lote_39_biologia_seres_vivos.json` (o conteúdo de apoio).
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
  "id": "t_294",
  "materia": "Biologia",
  "modulo": "Seres vivos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 35,
  "titulo": "Gimnospermas e angiospermas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare estruturas reprodutivas de gimnospermas e angiospermas.",
   "ideia": "Plantas com sementes incluem gimnospermas e angiospermas. Nas angiospermas os óvulos ficam no ovário e há dupla fecundação típica; frutos se desenvolvem a partir do ovário e podem incluir outros tecidos.",
   "formula": "Óvulo fecundado → semente; ovário → fruto (angiospermas)",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Pinheiro"
      },
      {
       "value": "1",
       "rotulo": "Cica"
      },
      {
       "value": "2",
       "rotulo": "Feijoeiro"
      },
      {
       "value": "3",
       "rotulo": "Milho"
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
       "rotulo": "Pinheiro"
      },
      {
       "value": "1",
       "rotulo": "Cica"
      },
      {
       "value": "2",
       "rotulo": "Feijoeiro"
      },
      {
       "value": "3",
       "rotulo": "Milho"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Pinheiro",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Cica",
      "unit": ""
     }
    ],
    "explanation": "Sementes podem ficar expostas em estruturas do cone; “nuas” não significa sem tegumento. A aparência semelhante à palmeira não implica ser angiosperma.",
    "table": {
     "columns": [
      "Característica",
      "Pinheiro",
      "Cica"
     ],
     "rows": [
      [
       "Óvulos",
       "Não encerrados em ovário",
       "Não encerrados em ovário"
      ],
      [
       "Estrutura reprodutiva",
       "Estróbilos",
       "Estruturas próprias de gimnosperma"
      ],
      [
       "Fruto",
       "Não forma fruto verdadeiro",
       "Não forma fruto verdadeiro"
      ],
      [
       "Endosperma/tecido nutritivo",
       "Gametófito feminino haploide nutritivo",
       "Tecido gametofítico nutritivo"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual estrutura é exclusiva de angiospermas entre as comparadas?",
    "options": [
     "Fruto derivado do ovário.",
     "Semente.",
     "Pólen."
    ],
    "answer": 0,
    "explanation": "Gimnospermas também possuem sementes e pólen, mas não ovário formador de fruto."
   }
  },
  "teoria": {
   "abertura": "Gimnospermas e angiospermas são plantas vasculares com sementes, que abrigam embrião, tecidos de reserva e envoltórios em organização própria de cada grupo.",
   "objetivos": [
    "Relacionar semente, pólen e redução dos gametófitos",
    "Distinguir gimnospermas, angiospermas, polinização e fecundação"
   ],
   "prerequisitos": [
    "t_293"
   ],
   "secoes": [
    {
     "titulo": "Sementes protegem uma nova geração",
     "resumo": "Gimnospermas e angiospermas são plantas vasculares com sementes, que abrigam embrião, tecidos de reserva e envoltórios em organização própria de cada grupo. O grão de pólen corresponde ao gametófito masculino reduzido ou a uma etapa de seu desenvolvimento, não ao gameta isolado. O esporófito é a fase dominante, enquanto os gametófitos são reduzidos e dependentes. Essas características alteram as possibilidades de re…"
    },
    {
     "titulo": "Óvulos, flores e frutos distinguem os grupos",
     "resumo": "Nas gimnospermas, os óvulos não ficam encerrados em um ovário como nas angiospermas; por isso, não formam frutos no sentido botânico correspondente. Cones são estruturas reprodutivas comuns em coníferas, mas não representam toda a diversidade de gimnospermas. Angiospermas possuem flores e óvulos encerrados no ovário, e apresentam dupla fecundação característica. Depois do desenvolvimento, a semente deriva do óvulo e…"
    },
    {
     "titulo": "Polinização não é fecundação",
     "resumo": "Polinização é o transporte de pólen até a estrutura receptora apropriada; fecundação é a união de gametas. Vento e animais podem participar da polinização, conforme a espécie. A formação de tubo polínico reduz a dependência de água externa para o encontro dos gametas em muitos exemplos, embora haja variações entre gimnospermas. Uma semente dispersa não germina automaticamente: condições de água, temperatura, oxigêni…"
    }
   ],
   "relacoes": [],
   "erroComum": "Nas gimnospermas, o termo se refere à ausência de um ovário encerrando os óvulos, não à falta obrigatória de tegumento. Confira qual envoltório está sendo comparado antes de concluir que a semente está desprotegida."
  }
 },
 {
  "id": "t_295",
  "materia": "Biologia",
  "modulo": "Seres vivos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 36,
  "titulo": "Poríferos, cnidários e platelmintos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare planos corporais e digestão em poríferos, cnidários e platelmintos.",
   "ideia": "Grupos animais diferem em tecidos, simetria e organização digestiva. Caracteres devem ser vistos como combinações e podem ter exceções, como cestódeos sem trato digestório.",
   "formula": "Plano corporal combina tecidos, simetria e sistemas",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Esponja"
      },
      {
       "value": "1",
       "rotulo": "Hidra"
      },
      {
       "value": "2",
       "rotulo": "Planária"
      },
      {
       "value": "3",
       "rotulo": "Tênia"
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
       "rotulo": "Esponja"
      },
      {
       "value": "1",
       "rotulo": "Hidra"
      },
      {
       "value": "2",
       "rotulo": "Planária"
      },
      {
       "value": "3",
       "rotulo": "Tênia"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Esponja",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Hidra",
      "unit": ""
     }
    ],
    "explanation": "O sistema de canais promove alimentação sem tubo digestório. Uma abertura participa de entrada e saída de material.",
    "table": {
     "columns": [
      "Característica",
      "Esponja",
      "Hidra"
     ],
     "rows": [
      [
       "Tecidos/simetria",
       "Sem tecidos verdadeiros no recorte clássico; muitas assimétricas",
       "Diploblástica; radial"
      ],
      [
       "Digestão",
       "Intracelular",
       "Cavidade gastrovascular + intracelular"
      ],
      [
       "Estrutura marcante",
       "Coanócitos e fluxo de água",
       "Cnidócitos"
      ],
      [
       "Exemplo/limite",
       "Porífero filtrador",
       "Cnidário"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Por que não é correto dizer que todos os platelmintos têm o mesmo sistema digestório?",
    "options": [
     "Todos são poríferos.",
     "Cestódeos como tênias não possuem tubo digestório.",
     "Todos têm ânus."
    ],
    "answer": 1,
    "explanation": "O grupo inclui contrastes, como planárias com cavidade digestiva e tênias sem tubo."
   }
  },
  "teoria": {
   "abertura": "Poríferos, cnidários e platelmintos apresentam organizações distintas de alimentação, tecidos, simetria e reprodução.",
   "objetivos": [
    "Comparar alimentação e organização corporal dos três grupos",
    "Distinguir características gerais e variação dentro de cada filo"
   ],
   "prerequisitos": [
    "t_288"
   ],
   "secoes": [
    {
     "titulo": "Planos corporais organizam a comparação animal",
     "resumo": "Poríferos, cnidários e platelmintos apresentam organizações distintas de alimentação, tecidos, simetria e reprodução. Poríferos possuem sistemas de circulação de água e células especializadas na captura de partículas, sem o conjunto de tecidos e órgãos típico dos eumetazoários. Cnidários apresentam células urticantes características e uma cavidade gastrovascular. Platelmintos possuem simetria bilateral e organização…"
    },
    {
     "titulo": "Forma e alimentação se relacionam",
     "resumo": "Nos poríferos, a água entra por aberturas e percorre canais, permitindo filtração e trocas. Cnidários podem apresentar formas pólipo e medusa, com variações de ciclo entre grupos; não é obrigatório que toda espécie tenha ambas. Muitos platelmintos possuem corpo achatado, o que facilita difusão em certas condições, e sistema digestório incompleto, enquanto cestódeos parasitas não possuem tubo digestório. A comparação…"
    },
    {
     "titulo": "Parasitismo é uma estratégia de algumas linhagens",
     "resumo": "Nem todo platelminto é parasita; há espécies de vida livre com comportamentos e alimentação próprios. Ciclos de parasitas podem envolver hospedeiros e formas diferentes, e suas adaptações precisam ser relacionadas ao ambiente em que cada etapa vive. Regeneração e reprodução assexuada também variam entre espécies. Para identificar um grupo, combine características diagnósticas e evidências de parentesco. Uma única ca…"
    }
   ],
   "relacoes": [],
   "erroComum": "Organismos podem obter nutrientes por captura celular ou absorção sem apresentar um tubo digestório. Identifique o mecanismo de alimentação do exemplo antes de concluir que a ausência de um órgão impede uma função vital."
  }
 },
 {
  "id": "t_296",
  "materia": "Biologia",
  "modulo": "Seres vivos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 37,
  "titulo": "Nematódeos, anelídeos e moluscos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare cavidade corporal, segmentação e sistemas em três grupos de invertebrados.",
   "ideia": "Nematódeos, anelídeos e moluscos compartilham bilateralidade e três folhetos, mas diferem em cavidade, segmentação e órgãos. Caracteres não definem uma escala linear de complexidade.",
   "formula": "Compare conjuntos de caracteres, não um único traço",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Nematódeo"
      },
      {
       "value": "1",
       "rotulo": "Minhoca"
      },
      {
       "value": "2",
       "rotulo": "Caracol"
      },
      {
       "value": "3",
       "rotulo": "Polvo"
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
       "rotulo": "Nematódeo"
      },
      {
       "value": "1",
       "rotulo": "Minhoca"
      },
      {
       "value": "2",
       "rotulo": "Caracol"
      },
      {
       "value": "3",
       "rotulo": "Polvo"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Nematódeo",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Minhoca",
      "unit": ""
     }
    ],
    "explanation": "O pseudoceloma e a musculatura longitudinal participam do movimento. Segmentação organiza repetição de estruturas no corpo.",
    "table": {
     "columns": [
      "Característica",
      "Nematódeo",
      "Minhoca"
     ],
     "rows": [
      [
       "Cavidade / segmentação",
       "Pseudoceloma; não segmentado",
       "Celoma; segmentada"
      ],
      [
       "Digestão",
       "Tubo completo",
       "Tubo completo"
      ],
      [
       "Circulação no exemplo",
       "Sem sistema circulatório especializado",
       "Fechado"
      ],
      [
       "Estrutura destacada",
       "Cutícula com mudas",
       "Metameria e cerdas"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual exemplo de molusco possui circulação fechada?",
    "options": [
     "Caracol típico.",
     "Todo molusco obrigatoriamente tem circulação aberta.",
     "Polvo."
    ],
    "answer": 2,
    "explanation": "Cefalópodes possuem circulação fechada, distinguindo-se de muitos outros moluscos."
   }
  },
  "teoria": {
   "abertura": "Nematódeos, anelídeos e moluscos compartilham características de animais bilaterais, mas apresentam planos corporais diferentes.",
   "objetivos": [
    "Comparar nematódeos, anelídeos e moluscos por estruturas corporais",
    "Reconhecer diversidade alimentar e exceções dos grupos"
   ],
   "prerequisitos": [
    "t_295"
   ],
   "secoes": [
    {
     "titulo": "Cavidade corporal e segmentação distinguem organizações",
     "resumo": "Nematódeos, anelídeos e moluscos compartilham características de animais bilaterais, mas apresentam planos corporais diferentes. Nematódeos possuem corpo geralmente cilíndrico e cutícula que é substituída por mudas. Anelídeos apresentam segmentação em sua organização, com variações entre grupos. Moluscos possuem um plano básico associado a manto, massa visceral e pé, embora essas partes possam estar bastante modific…"
    },
    {
     "titulo": "Estruturas permitem estratégias de vida diversas",
     "resumo": "O tubo digestório completo de muitos representantes separa entrada e saída de alimento, permitindo especialização regional. Nematódeos incluem espécies livres e parasitas; anelídeos podem atuar na movimentação de sedimentos e na decomposição; moluscos incluem filtradores, raspadores e predadores. A rádula ocorre em muitos moluscos, mas não em bivalves. Sistemas circulatórios e respiratórios também variam: cefalópode…"
    },
    {
     "titulo": "Relacionar função não significa inventar finalidade",
     "resumo": "Uma estrutura pode favorecer determinada atividade, mas não surgiu porque o animal decidiu desenvolvê-la. A interpretação evolutiva relaciona variação, herança e história das linhagens. Também não se deve confundir todos os vermes como um único grupo natural: forma alongada aparece em linhagens diferentes. Para analisar um organismo, use simetria, segmentação, cavidade, revestimento e órgãos em conjunto. Nos exemplo…"
    }
   ],
   "relacoes": [],
   "erroComum": "As duas expressões descrevem sistemas diferentes: uma trata de entrada e saída do alimento; a outra, do transporte de fluido em vasos. Verifique qual sistema está sendo analisado antes de transferir uma característica entre eles."
  }
 },
 {
  "id": "t_297",
  "materia": "Biologia",
  "modulo": "Seres vivos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 38,
  "titulo": "Artrópodes",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare apêndices, tagmas e respiração em artrópodes.",
   "ideia": "Artrópodes possuem exoesqueleto, apêndices articulados e crescimento por mudas. Insetos, aracnídeos, crustáceos e miriápodes apresentam combinações de caracteres.",
   "formula": "Exoesqueleto + articulações + ecdise",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Inseto"
      },
      {
       "value": "1",
       "rotulo": "Aranha"
      },
      {
       "value": "2",
       "rotulo": "Caranguejo decápode"
      },
      {
       "value": "3",
       "rotulo": "Lacraia (quilópode)"
      },
      {
       "value": "4",
       "rotulo": "Piolho-de-cobra"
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
       "rotulo": "Inseto"
      },
      {
       "value": "1",
       "rotulo": "Aranha"
      },
      {
       "value": "2",
       "rotulo": "Caranguejo decápode"
      },
      {
       "value": "3",
       "rotulo": "Lacraia (quilópode)"
      },
      {
       "value": "4",
       "rotulo": "Piolho-de-cobra"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Inseto",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Aranha",
      "unit": ""
     }
    ],
    "explanation": "As seis pernas se inserem no tórax; larvas podem diferir. Quelíceras e pedipalpos não são antenas.",
    "table": {
     "columns": [
      "Característica",
      "Inseto",
      "Aranha"
     ],
     "rows": [
      [
       "Pernas no adulto típico",
       "3 pares",
       "4 pares"
      ],
      [
       "Antenas",
       "1 par",
       "Ausentes"
      ],
      [
       "Regiões corporais",
       "Cabeça, tórax, abdome",
       "Cefalotórax e abdome"
      ],
      [
       "Respiração típica",
       "Traqueal",
       "Pulmões foliáceos/traqueias"
      ]
     ]
    }
   },
   "desafio": {
    "question": "No adulto típico, seis pernas e um par de antenas sugerem…",
    "options": [
     "Inseto.",
     "Aranha.",
     "Equinodermo."
    ],
    "answer": 0,
    "explanation": "A combinação é característica de insetos adultos."
   }
  },
  "teoria": {
   "abertura": "Artrópodes possuem apêndices articulados e exoesqueleto com quitina, além de organização corporal segmentada com regiões especializadas.",
   "objetivos": [
    "Relacionar exoesqueleto, articulação e muda",
    "Comparar sistemas e desenvolvimento entre grandes grupos de artrópodes"
   ],
   "prerequisitos": [
    "t_296"
   ],
   "secoes": [
    {
     "titulo": "Apêndices articulados e exoesqueleto caracterizam o grupo",
     "resumo": "Artrópodes possuem apêndices articulados e exoesqueleto com quitina, além de organização corporal segmentada com regiões especializadas. O revestimento oferece proteção e pontos de inserção muscular, mas limita a expansão contínua do corpo. O crescimento envolve mudas, nas quais o revestimento anterior é substituído. Insetos, aracnídeos, crustáceos e miriápodes apresentam combinações diferentes de segmentos, apêndic…"
    },
    {
     "titulo": "Respiração e desenvolvimento variam entre linhagens",
     "resumo": "Insetos frequentemente utilizam sistema traqueal para conduzir gases aos tecidos; crustáceos aquáticos podem apresentar brânquias, e aracnídeos possuem estruturas respiratórias variadas. A circulação aberta não significa ausência de um fluido circulante ou de organização. Desenvolvimento pode ocorrer sem metamorfose marcante, com metamorfose incompleta ou completa, conforme o grupo. Larva e adulto podem ocupar nicho…"
    },
    {
     "titulo": "Diversidade ecológica impede rótulos únicos",
     "resumo": "Artrópodes atuam como polinizadores, decompositores, predadores, herbívoros e parasitas, entre outras funções. Algumas espécies são vetores de agentes infecciosos, mas vetor e agente causador são entidades distintas. O número de pernas e antenas ajuda na identificação de grandes grupos, desde que se considere a fase do desenvolvimento e possíveis modificações. Ao estudar controle de populações, é preciso reconhecer …"
    }
   ],
   "relacoes": [],
   "erroComum": "Quelíceras, pedipalpos e pernas são apêndices distintos, com posições e funções próprias. Antes de contar, identifique o tipo de estrutura e a fase de desenvolvimento; larvas podem diferir do adulto típico comparado."
  }
 },
 {
  "id": "t_298",
  "materia": "Biologia",
  "modulo": "Seres vivos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 39,
  "titulo": "Equinodermos e cordados",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare caracteres de equinodermos e cordados em etapas da vida.",
   "ideia": "Equinodermos e cordados são deuterostômios. Cordados possuem notocorda, tubo nervoso dorsal oco, fendas faringianas e cauda pós-anal em alguma fase. Adultos podem modificar esses caracteres.",
   "formula": "Caracteres diagnósticos podem aparecer apenas em etapas do desenvolvimento",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Estrela-do-mar"
      },
      {
       "value": "1",
       "rotulo": "Anfioxo"
      },
      {
       "value": "2",
       "rotulo": "Ascídia"
      },
      {
       "value": "3",
       "rotulo": "Vertebrado"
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
       "rotulo": "Estrela-do-mar"
      },
      {
       "value": "1",
       "rotulo": "Anfioxo"
      },
      {
       "value": "2",
       "rotulo": "Ascídia"
      },
      {
       "value": "3",
       "rotulo": "Vertebrado"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Estrela-do-mar",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Anfioxo",
      "unit": ""
     }
    ],
    "explanation": "Simetria do adulto não resume todo o desenvolvimento. Exibe diversos caracteres cordados de modo evidente.",
    "table": {
     "columns": [
      "Característica",
      "Estrela-do-mar",
      "Anfioxo"
     ],
     "rows": [
      [
       "Simetria",
       "Larva bilateral; adulto pentarradial",
       "Bilateral"
      ],
      [
       "Estrutura de suporte",
       "Endoesqueleto calcário",
       "Notocorda persistente"
      ],
      [
       "Sistema destacado",
       "Sistema ambulacrário",
       "Tubo nervoso dorsal"
      ],
      [
       "Etapa/observação",
       "Equinodermo",
       "Cefalocordado"
      ]
     ]
    }
   },
   "desafio": {
    "question": "É correto excluir ascídias de Cordados porque o adulto não se parece com um peixe?",
    "options": [
     "Sim, apenas peixes são cordados.",
     "Não; caracteres larvais e ancestralidade sustentam a classificação.",
     "Sim, metamorfose elimina parentesco."
    ],
    "answer": 1,
    "explanation": "Diagnóstico filogenético considera desenvolvimento e ancestralidade."
   }
  },
  "teoria": {
   "abertura": "Equinodermos e cordados pertencem a linhagens de deuterostômios, embora seus adultos possam ser muito diferentes.",
   "objetivos": [
    "Reconhecer características de equinodermos e cordados",
    "Interpretar diversidade de vertebrados com critérios evolutivos"
   ],
   "prerequisitos": [
    "t_288",
    "t_295"
   ],
   "secoes": [
    {
     "titulo": "Parentesco não depende apenas da aparência adulta",
     "resumo": "Equinodermos e cordados pertencem a linhagens de deuterostômios, embora seus adultos possam ser muito diferentes. Equinodermos atuais são marinhos e apresentam sistema ambulacrário característico; muitos adultos possuem simetria radial secundária, enquanto larvas são bilaterais. Cordados apresentam, em alguma fase, características como notocorda, tubo nervoso dorsal oco, estruturas faríngeas e cauda pós-anal. Essas …"
    },
    {
     "titulo": "Cordados incluem mais que vertebrados",
     "resumo": "Tunicados e cefalocordados são cordados sem a organização vertebral típica. Em vertebrados, a notocorda pode ser substituída ou incorporada a estruturas durante o desenvolvimento, e há ampla diversidade de esqueleto, respiração e reprodução. Peixes, anfíbios, répteis, aves e mamíferos são categorias didáticas úteis, mas relações filogenéticas exigem atenção: aves estão inseridas na linhagem dos répteis em classifica…"
    },
    {
     "titulo": "Adaptações formam combinações, não uma escala",
     "resumo": "Vida aquática, terrestre ou aérea envolve combinações de características e histórias independentes. Endotermia, membros, revestimento e anexos embrionários não aparecem como um pacote único em todos os grupos. Mamíferos não são definidos apenas por dar à luz filhotes, pois há espécies ovíparas. A análise comparativa deve usar características diagnósticas e evidências de ancestralidade, distinguindo funções semelhant…"
    }
   ],
   "relacoes": [],
   "erroComum": "Metamorfose pode alterar simetria e estruturas visíveis sem apagar ancestralidade. Compare fases de desenvolvimento antes de excluir um organismo de um grupo por não apresentar no adulto um caráter evidente na fase larval."
  }
 }
]
```
