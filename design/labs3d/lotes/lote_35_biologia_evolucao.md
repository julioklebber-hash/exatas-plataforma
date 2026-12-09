# Lote 35 de 43: Biologia, Evolução

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (5):
- `t_276`: Teorias evolutivas: Lamarck e Darwin
- `t_277`: Teoria sintética e seleção natural
- `t_278`: Especiação e isolamento reprodutivo
- `t_279`: Genética de populações (Hardy-Weinberg)
- `t_280`: Evidências da evolução e origem do ser humano

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_35_biologia_evolucao.js` (as cenas 3D);
2. ```json com o arquivo `lote_35_biologia_evolucao.json` (o conteúdo de apoio).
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
  "id": "t_276",
  "materia": "Biologia",
  "modulo": "Evolução",
  "nivel": "Básico (Ensino Médio)",
  "numero": 17,
  "titulo": "Teorias evolutivas: Lamarck e Darwin",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare explicações históricas de mudança evolutiva e a seleção natural.",
   "ideia": "Lamarck propôs uso/desuso e herança de caracteres adquiridos em sua teoria. Darwin e Wallace enfatizaram variação e reprodução diferencial. A síntese moderna integra genética e mecanismos populacionais.",
   "formula": "Variação hereditária + reprodução diferencial → mudança de frequências",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Lamarck (recorte histórico)"
      },
      {
       "value": "1",
       "rotulo": "Darwin–Wallace"
      },
      {
       "value": "2",
       "rotulo": "Síntese moderna"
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
       "rotulo": "Lamarck (recorte histórico)"
      },
      {
       "value": "1",
       "rotulo": "Darwin–Wallace"
      },
      {
       "value": "2",
       "rotulo": "Síntese moderna"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Lamarck (recorte histórico)",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Darwin–Wallace",
      "unit": ""
     }
    ],
    "explanation": "O exemplo histórico não valida a transmissão geral de mudanças somáticas adquiridas. A seleção não exige que indivíduos mudem por necessidade.",
    "table": {
     "columns": [
      "Característica",
      "Lamarck (recorte histórico)",
      "Darwin–Wallace"
     ],
     "rows": [
      [
       "Origem da diferença no exemplo",
       "Mudança pelo uso/desuso",
       "Variação pré-existente"
      ],
      [
       "Mecanismo proposto",
       "Aquisição e transmissão de caracteres",
       "Seleção por reprodução diferencial"
      ],
      [
       "Unidade acompanhada",
       "Indivíduo e linhagem",
       "Populações ao longo de gerações"
      ],
      [
       "Limite histórico",
       "Não é mecanismo geral aceito de herança",
       "Genética molecular ainda desconhecida"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Na seleção natural, uma variante hereditária pode aumentar porque…",
    "options": [
     "Os indivíduos escolhem alterar genes para se adaptar.",
     "Todo ambiente cria a mutação necessária.",
     "Seus portadores deixam mais descendentes no contexto."
    ],
    "answer": 2,
    "explanation": "Seleção altera frequências pela reprodução diferencial de variantes existentes ou surgidas sem direcionamento à necessidade."
   }
  },
  "teoria": {
   "abertura": "A evolução biológica descreve mudanças em populações e linhagens ao longo das gerações.",
   "objetivos": [
    "Comparar mecanismos históricos de transformação das espécies",
    "Explicar seleção natural sem intenção ou previsão"
   ],
   "prerequisitos": [
    "t_274"
   ],
   "secoes": [
    {
     "titulo": "Teorias evolutivas explicam transformação histórica",
     "resumo": "A evolução biológica descreve mudanças em populações e linhagens ao longo das gerações. Lamarck e Darwin contribuíram em contextos históricos diferentes para discutir transformação e adaptação, mas propuseram mecanismos distintos. Uma explicação histórica não deve ser avaliada apenas por uma frase isolada de livro. O estudo compara quais processos cada proposta considerava, quais evidências procurava explicar e como…"
    },
    {
     "titulo": "Seleção atua sobre variação já existente",
     "resumo": "Na seleção natural, indivíduos variam em características que podem influenciar sobrevivência e reprodução em determinado ambiente. Quando parte dessa variação é hereditária, diferenças de sucesso reprodutivo podem alterar a composição da população. A necessidade de um organismo não produz automaticamente a variante apropriada. A seleção não prevê o futuro nem escolhe conscientemente: descreve consequências de intera…"
    },
    {
     "titulo": "Adaptação não é uma mudança intencional do indivíduo",
     "resumo": "Uma característica adaptativa é interpretada em relação a um contexto e a uma história populacional. Alterações fisiológicas adquiridas durante a vida, como aclimatação, não equivalem automaticamente a evolução hereditária. A herança de marcas regulatórias em certos contextos não valida de forma geral a transmissão de toda característica adquirida por uso ou desuso. A evolução também inclui processos além da seleção…"
    }
   ],
   "relacoes": [],
   "erroComum": "Um organismo pode modificar músculos durante a vida sem que essa alteração corporal seja transmitida geneticamente aos descendentes. Para discutir evolução, acompanhe diferenças herdáveis e frequências populacionais ao longo das gerações."
  }
 },
 {
  "id": "t_277",
  "materia": "Biologia",
  "modulo": "Evolução",
  "nivel": "Básico (Ensino Médio)",
  "numero": 18,
  "titulo": "Teoria sintética e seleção natural",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Acompanhe a frequência de um alelo sob seleção em uma população ideal.",
   "ideia": "Seleção muda frequências quando genótipos diferem em contribuição reprodutiva. Não garante progresso universal; vantagem depende do ambiente. A média de aptidão normaliza a composição após seleção.",
   "formula": "p′=(p²w_AA+pq·w_Aa)/w̄; w̄=p²w_AA+2pq·w_Aa+q²w_aa",
   "hipoteses": "População grande, acasalamento aleatório, sem deriva/migração/mutação; w_AA=1, w_Aa=1−s/2, w_aa=1−s.",
   "controles": [
    {
     "key": "p",
     "rotulo": "Frequência inicial de A",
     "min": 0.05,
     "max": 0.95,
     "passo": 0.05,
     "padrao": 0.2,
     "unidade": ""
    },
    {
     "key": "s",
     "rotulo": "Desvantagem de aa",
     "min": 0,
     "max": 0.8,
     "passo": 0.05,
     "padrao": 0.3,
     "unidade": ""
    },
    {
     "key": "g",
     "rotulo": "Gerações",
     "min": 0,
     "max": 30,
     "passo": 1,
     "padrao": 10,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Frequência final de A",
      "value": 60.46968484063374,
      "unit": "%"
     },
     {
      "label": "Mudança",
      "value": 40.46968484063374,
      "unit": "pontos percentuais"
     }
    ],
    "explanation": "A contribui mais para gerações seguintes no ambiente modelado. A mudança decorre da reprodução diferencial, não de transformação dirigida de indivíduos.",
    "bars": [
     {
      "label": "A inicial",
      "value": 20,
      "unit": "%"
     },
     {
      "label": "A final",
      "value": 60.46968484063374,
      "unit": "%"
     }
    ]
   },
   "desafio": {
    "question": "Com s=0 e ausência de outros mecanismos no modelo, p…",
    "options": [
     "Permanece constante.",
     "Sempre aumenta até 1.",
     "Sempre cai até zero."
    ],
    "answer": 0,
    "explanation": "Aptidões iguais não criam seleção diferencial entre esses genótipos."
   }
  },
  "teoria": {
   "abertura": "A teoria sintética relaciona variação genética, herança e processos que alteram frequências alélicas ao longo das gerações.",
   "objetivos": [
    "Distinguir seleção, deriva, mutação e fluxo gênico",
    "Interpretar aptidão como contribuição reprodutiva contextual"
   ],
   "prerequisitos": [
    "t_276",
    "t_268"
   ],
   "secoes": [
    {
     "titulo": "A síntese evolutiva integra genética e população",
     "resumo": "A teoria sintética relaciona variação genética, herança e processos que alteram frequências alélicas ao longo das gerações. Mutação produz novas variantes, recombinação reorganiza combinações e fluxo gênico transfere variantes entre populações. Deriva genética descreve mudanças por amostragem aleatória, especialmente relevantes em populações pequenas. Seleção natural altera frequências quando variantes hereditárias …"
    },
    {
     "titulo": "Aptidão depende do ambiente e da comparação",
     "resumo": "Aptidão evolutiva se refere à contribuição reprodutiva relativa em condições determinadas, não a uma qualidade universal do organismo. Uma variante pode ser favorecida em um ambiente e desfavorecida em outro. Seleção direcional, estabilizadora e disruptiva descrevem padrões distintos de relação entre fenótipo e sucesso reprodutivo. Características podem envolver custos e benefícios, e restrições históricas limitam a…"
    },
    {
     "titulo": "Nem toda mudança é adaptação",
     "resumo": "Um aumento de frequência pode resultar de acaso, migração ou associação com outra variante selecionada. Efeitos fundadores e gargalos populacionais podem reduzir diversidade sem que os sobreviventes sejam superiores em todos os aspectos. Para sustentar uma explicação seletiva, é necessário relacionar variação, hereditariedade e reprodução diferencial. Mutações não surgem geralmente porque serão úteis no futuro; seus…"
    }
   ],
   "relacoes": [],
   "erroComum": "Aptidão mede contribuição reprodutiva no contexto do modelo, não tamanho, vigor ou superioridade universal. Uma vantagem depende do ambiente e pode ter consequências diferentes se as condições ou os genótipos mudarem."
  }
 },
 {
  "id": "t_278",
  "materia": "Biologia",
  "modulo": "Evolução",
  "nivel": "Básico (Ensino Médio)",
  "numero": 19,
  "titulo": "Especiação e isolamento reprodutivo",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare barreiras que reduzem fluxo gênico entre populações.",
   "ideia": "Especiação envolve divergência e isolamento reprodutivo; isolamento geográfico pode favorecer divergência sem garantir espécies distintas. Barreiras podem atuar antes ou depois da fecundação.",
   "formula": "Fluxo gênico reduzido + divergência → possível isolamento reprodutivo",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Geográfica"
      },
      {
       "value": "1",
       "rotulo": "Temporal"
      },
      {
       "value": "2",
       "rotulo": "Comportamental"
      },
      {
       "value": "3",
       "rotulo": "Inviabilidade híbrida"
      },
      {
       "value": "4",
       "rotulo": "Esterilidade híbrida"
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
       "rotulo": "Geográfica"
      },
      {
       "value": "1",
       "rotulo": "Temporal"
      },
      {
       "value": "2",
       "rotulo": "Comportamental"
      },
      {
       "value": "3",
       "rotulo": "Inviabilidade híbrida"
      },
      {
       "value": "4",
       "rotulo": "Esterilidade híbrida"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Geográfica",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Temporal",
      "unit": ""
     }
    ],
    "explanation": "Populações podem voltar a cruzar após remoção da barreira. Mesmo local não garante oportunidade de reprodução.",
    "table": {
     "columns": [
      "Característica",
      "Geográfica",
      "Temporal"
     ],
     "rows": [
      [
       "Etapa da barreira",
       "Separação espacial",
       "Pré-zigótica"
      ],
      [
       "Exemplo",
       "Rio ou barreira entre populações",
       "Reprodução em épocas diferentes"
      ],
      [
       "Efeito",
       "Reduz encontros e fluxo gênico",
       "Reduz cruzamentos"
      ],
      [
       "Limite",
       "Sozinha não prova isolamento reprodutivo",
       "Depende de sobreposição temporal"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Uma barreira que impede fecundação por épocas reprodutivas distintas é…",
    "options": [
     "Pós-zigótica por esterilidade.",
     "Pré-zigótica temporal.",
     "Ausência de qualquer isolamento."
    ],
    "answer": 1,
    "explanation": "O impedimento ocorre antes de formar zigoto."
   }
  },
  "teoria": {
   "abertura": "Especiação é o processo de formação de linhagens que passam a manter diferenças evolutivas relevantes.",
   "objetivos": [
    "Classificar barreiras reprodutivas por etapa",
    "Relacionar fluxo gênico, divergência e conceitos de espécie"
   ],
   "prerequisitos": [
    "t_277"
   ],
   "secoes": [
    {
     "titulo": "Especiação envolve divergência entre linhagens",
     "resumo": "Especiação é o processo de formação de linhagens que passam a manter diferenças evolutivas relevantes. No conceito biológico de espécie, o isolamento reprodutivo tem papel central, mas esse conceito não se aplica igualmente a organismos assexuados ou fósseis. Barreiras podem reduzir o fluxo gênico antes ou depois da fecundação. A separação geográfica pode favorecer divergência, porém distância física isolada não pro…"
    },
    {
     "titulo": "Barreiras podem atuar em diferentes etapas",
     "resumo": "Isolamentos pré-zigóticos incluem diferenças de habitat, época reprodutiva, comportamento, compatibilidade mecânica ou gamética. Barreiras pós-zigóticas podem envolver baixa viabilidade ou fertilidade de híbridos e seus descendentes. Em especiação alopátrica, separação espacial reduz contato; em outros cenários, divergência pode ocorrer com maior proximidade geográfica. Poliploidia pode produzir barreiras reprodutiv…"
    },
    {
     "titulo": "Fronteiras entre espécies podem ser complexas",
     "resumo": "Hibridação e introgressão mostram que isolamento pode ser incompleto, mesmo entre linhagens reconhecidas como distintas. Diferentes conceitos de espécie enfatizam reprodução, ancestralidade, características ou nicho e podem ser úteis em situações diferentes. Uma característica morfológica isolada não garante diagnóstico universal, e semelhança externa não prova ausência de divergência. Ao interpretar um exemplo, ide…"
    }
   ],
   "relacoes": [],
   "erroComum": "Duas populações separadas podem continuar reprodutivamente compatíveis. A barreira espacial reduz o fluxo gênico, mas a avaliação de isolamento reprodutivo exige examinar cruzamentos e suas consequências, no recorte adotado."
  }
 },
 {
  "id": "t_279",
  "materia": "Biologia",
  "modulo": "Evolução",
  "nivel": "Básico (Ensino Médio)",
  "numero": 20,
  "titulo": "Genética de populações (Hardy-Weinberg)",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Transforme frequências alélicas em frequências genotípicas de Hardy–Weinberg.",
   "ideia": "Em condições ideais de acasalamento aleatório e ausência de forças evolutivas, frequências genotípicas são p²,2pq,q². O modelo serve como referência; desvio pode ter diferentes causas.",
   "formula": "p+q=1; p²+2pq+q²=1",
   "hipoteses": "Dois alelos, diploidia, população grande, sem seleção, mutação ou migração; resultados são expectativas.",
   "controles": [
    {
     "key": "p",
     "rotulo": "Frequência do alelo A",
     "min": 0,
     "max": 1,
     "passo": 0.05,
     "padrao": 0.5,
     "unidade": ""
    },
    {
     "key": "n",
     "rotulo": "Indivíduos",
     "min": 100,
     "max": 2000,
     "passo": 100,
     "padrao": 1000,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Heterozigotos esperados",
      "value": 500,
      "unit": ""
     },
     {
      "label": "Frequência de a",
      "value": 0.5,
      "unit": ""
     },
     {
      "label": "Soma das frequências",
      "value": 1,
      "unit": ""
     }
    ],
    "explanation": "A heterozigosidade máxima de dois alelos ocorre em p=q=0,5. Expectativas fracionárias são possíveis em um modelo probabilístico.",
    "bars": [
     {
      "label": "AA",
      "value": 25,
      "unit": "%"
     },
     {
      "label": "Aa",
      "value": 50,
      "unit": "%"
     },
     {
      "label": "aa",
      "value": 25,
      "unit": "%"
     }
    ],
    "table": {
     "columns": [
      "Genótipo",
      "Frequência",
      "Esperado"
     ],
     "rows": [
      [
       "AA",
       0.25,
       250
      ],
      [
       "Aa",
       0.5,
       500
      ],
      [
       "aa",
       0.25,
       250
      ]
     ]
    }
   },
   "desafio": {
    "question": "Para dois alelos, a frequência de heterozigotos é máxima quando…",
    "options": [
     "p=1.",
     "p=0.",
     "p=q=0,5."
    ],
    "answer": 2,
    "explanation": "2p(1−p) tem máximo de 0,5 em p=0,5."
   }
  },
  "teoria": {
   "abertura": "Em uma população diploide com dois alelos A e a, a frequência de A conta suas cópias entre todos os alelos do locus.",
   "objetivos": [
    "Calcular frequências alélicas por contagem de cópias",
    "Aplicar Hardy–Weinberg com suas hipóteses explícitas"
   ],
   "prerequisitos": [
    "t_268",
    "t_277"
   ],
   "secoes": [
    {
     "titulo": "Frequências alélicas e genotípicas são contagens diferentes",
     "resumo": "Em uma população diploide com dois alelos A e a, a frequência de A conta suas cópias entre todos os alelos do locus. Um indivíduo AA contribui com duas cópias de A e um Aa com uma. Frequências genotípicas, por outro lado, contam indivíduos em cada classe. Confundir essas bases produz erros: uma população com muitos heterozigotos pode ter frequências alélicas iguais às de outra formada por homozigotos, embora suas di…"
    },
    {
     "titulo": "Hardy–Weinberg oferece uma referência",
     "resumo": "Sob hipóteses como acasalamento aleatório para o locus e ausência de forças que alterem as frequências alélicas no modelo, as frequências genotípicas esperadas são p², 2pq e q². A soma p+q é um porque foram considerados apenas dois alelos. O modelo é uma referência para comparar observações, não uma afirmação de que toda população natural se encontra em equilíbrio. Uma geração de acasalamento aleatório pode produzir…"
    },
    {
     "titulo": "Inferir a partir de fenótipos exige cuidado",
     "resumo": "Para usar a frequência de um fenótipo recessivo como q², é necessário assumir o modelo de expressão, penetrância e equilíbrio relevante. Sem essas condições, extrair a raiz quadrada pode produzir uma frequência alélica sem justificativa. Desvios podem refletir seleção, estrutura populacional, acasalamento não aleatório, erros de amostragem ou outras causas. A comparação estatística requer tamanho de amostra e método…"
    }
   ],
   "relacoes": [
    "p + q = 1; p² + 2pq + q² = 1"
   ],
   "erroComum": "Cada heterozigoto também possui um alelo A. Por isso, p não equivale à fração de indivíduos AA: conte cópias alélicas ou use as relações de equilíbrio quando suas hipóteses forem válidas."
  }
 },
 {
  "id": "t_280",
  "materia": "Biologia",
  "modulo": "Evolução",
  "nivel": "Básico (Ensino Médio)",
  "numero": 21,
  "titulo": "Evidências da evolução e origem do ser humano",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare evidências independentes de ancestralidade e evolução humana.",
   "ideia": "Fósseis, homologia, biogeografia e sequências moleculares podem fornecer evidências convergentes. Humanos e chimpanzés atuais compartilham ancestrais; humanos não descendem de chimpanzés atuais.",
   "formula": "Ancestralidade comum é hipótese testada por múltiplas linhas de evidência",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Registro fóssil"
      },
      {
       "value": "1",
       "rotulo": "Homologia"
      },
      {
       "value": "2",
       "rotulo": "Sequências moleculares"
      },
      {
       "value": "3",
       "rotulo": "Evolução humana"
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
       "rotulo": "Registro fóssil"
      },
      {
       "value": "1",
       "rotulo": "Homologia"
      },
      {
       "value": "2",
       "rotulo": "Sequências moleculares"
      },
      {
       "value": "3",
       "rotulo": "Evolução humana"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Registro fóssil",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Homologia",
      "unit": ""
     }
    ],
    "explanation": "Datação e contexto permitem situar formas; sequência não implica ancestralidade direta de todo fóssil. Membros de tetrápodes podem divergir funcionalmente mantendo plano estrutural.",
    "table": {
     "columns": [
      "Característica",
      "Registro fóssil",
      "Homologia"
     ],
     "rows": [
      [
       "Dado",
       "Formas e contextos estratigráficos",
       "Estruturas com organização compartilhada"
      ],
      [
       "O que permite inferir",
       "Mudanças e existência de linhagens no passado",
       "Origem evolutiva comum"
      ],
      [
       "Cuidado na interpretação",
       "Registro é incompleto",
       "Função semelhante sozinha pode ser analogia"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual frase descreve corretamente a relação entre humanos e chimpanzés atuais?",
    "options": [
     "Compartilham ancestrais, com linhagens que divergiram.",
     "Humanos descendem dos chimpanzés que vivem hoje.",
     "São degraus de uma escala universal de superioridade."
    ],
    "answer": 0,
    "explanation": "A evolução é ramificada e não uma sequência linear entre espécies atuais."
   }
  },
  "teoria": {
   "abertura": "Fósseis, anatomia comparada, desenvolvimento, biogeografia e dados moleculares fornecem evidências complementares de ancestralidade comum e transformação das linhagens.",
   "objetivos": [
    "Distinguir homologia, analogia e convergência",
    "Interpretar evolução humana como história de linhagens ramificadas"
   ],
   "prerequisitos": [
    "t_276",
    "t_278"
   ],
   "secoes": [
    {
     "titulo": "Evidências evolutivas vêm de fontes independentes",
     "resumo": "Fósseis, anatomia comparada, desenvolvimento, biogeografia e dados moleculares fornecem evidências complementares de ancestralidade comum e transformação das linhagens. Homologias são semelhanças interpretadas como herdadas de um ancestral comum, mesmo quando as funções atuais diferem. Analogias podem resultar de evolução convergente e não indicam necessariamente parentesco próximo. Uma conclusão robusta combina pad…"
    },
    {
     "titulo": "A evolução humana é uma história ramificada",
     "resumo": "Seres humanos compartilham ancestrais com outros primatas atuais; não descendem de uma espécie atual de chimpanzé. O registro de hominínios mostra diversidade de linhagens e combinações de características, sem uma sequência simples em que cada fóssil representa obrigatoriamente um ancestral direto. Bipedalismo, mudanças cranianas, comportamento e cultura não surgiram necessariamente todos ao mesmo tempo. Árvores rep…"
    },
    {
     "titulo": "Interpretar evidência exige reconhecer limites",
     "resumo": "Ausência de um fóssil em uma camada não prova ausência absoluta de uma linhagem, porque preservação e amostragem são incompletas. Semelhança genética precisa ser analisada em regiões comparáveis e com métodos adequados. Grupos humanos atuais não constituem degraus evolutivos e não devem ser ordenados em uma escala de avanço biológico. A ancestralidade compartilhada e a variação contínua entre populações são incompat…"
    }
   ],
   "relacoes": [],
   "erroComum": "Estruturas que realizam funções parecidas podem ter origens evolutivas distintas. Compare organização e contexto filogenético, além da função, e evite identificar qualquer fóssil semelhante como ancestral direto de uma espécie atual."
  }
 }
]
```
