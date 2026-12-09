# Lote 38 de 43: Biologia, Seres vivos

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_288`: Taxonomia e sistemática filogenética
- `t_289`: Vírus (já tem cena 3D: refaça mais densa)
- `t_290`: Bactérias e arqueias
- `t_291`: Protistas e protozoários
- `t_292`: Fungos
- `t_293`: Algas e plantas: briófitas e pteridófitas

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_38_biologia_seres_vivos.js` (as cenas 3D);
2. ```json com o arquivo `lote_38_biologia_seres_vivos.json` (o conteúdo de apoio).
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
  "id": "t_288",
  "materia": "Biologia",
  "modulo": "Seres vivos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 29,
  "titulo": "Taxonomia e sistemática filogenética",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare caracteres e diferencie agrupamento taxonômico de parentesco.",
   "ideia": "Sistemática filogenética busca grupos com ancestral comum e todos os descendentes. Caracteres derivados compartilhados ajudam a formular árvores; uma semelhança isolada pode ser convergência.",
   "formula": "Clado = ancestral comum + todos os descendentes",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Peixe ósseo"
      },
      {
       "value": "1",
       "rotulo": "Anfíbio"
      },
      {
       "value": "2",
       "rotulo": "Ave"
      },
      {
       "value": "3",
       "rotulo": "Mamífero"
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
       "rotulo": "Peixe ósseo"
      },
      {
       "value": "1",
       "rotulo": "Anfíbio"
      },
      {
       "value": "2",
       "rotulo": "Ave"
      },
      {
       "value": "3",
       "rotulo": "Mamífero"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Peixe ósseo",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Anfíbio",
      "unit": ""
     }
    ],
    "explanation": "Ausência de âmnio não significa ausência de parentesco com outros vertebrados. Tetrapodia e outras características permitem distinguir linhagens em análise mais completa.",
    "table": {
     "columns": [
      "Característica",
      "Peixe ósseo",
      "Anfíbio"
     ],
     "rows": [
      [
       "Coluna vertebral",
       "Sim",
       "Sim"
      ],
      [
       "Âmnio",
       "Não",
       "Não"
      ],
      [
       "Pelos",
       "Não",
       "Não"
      ],
      [
       "Interpretação no recorte",
       "Vertebrado; não amniota",
       "Tetrápode; não amniota"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Um grupo monofilético inclui…",
    "options": [
     "Um ancestral e todos os seus descendentes.",
     "Apenas organismos parecidos, sem analisar parentesco.",
     "Um ancestral e alguns descendentes escolhidos arbitrariamente."
    ],
    "answer": 0,
    "explanation": "O requisito de todos os descendentes distingue clado de grupos parafiléticos."
   }
  },
  "teoria": {
   "abertura": "Taxonomia organiza nomes e categorias, enquanto sistemática investiga diversidade e relações evolutivas.",
   "objetivos": [
    "Interpretar nós e grupos monofiléticos em cladogramas",
    "Distinguir classificação, parentesco e convenções gráficas"
   ],
   "prerequisitos": [
    "t_278",
    "t_280"
   ],
   "secoes": [
    {
     "titulo": "Classificar e reconstruir parentesco são tarefas relacionadas",
     "resumo": "Taxonomia organiza nomes e categorias, enquanto sistemática investiga diversidade e relações evolutivas. A nomenclatura binomial combina gênero e epíteto específico para identificar uma espécie dentro das convenções adotadas. Categorias como família e ordem não representam necessariamente o mesmo tempo de divergência em todos os grupos. Uma classificação pode ser revista quando novas evidências indicam relações dife…"
    },
    {
     "titulo": "Cladogramas expressam hipóteses de ancestralidade",
     "resumo": "Em um cladograma, nós representam ancestrais comuns inferidos e ramos representam linhagens. Grupos monofiléticos incluem um ancestral e todos os seus descendentes. Caracteres derivados compartilhados ajudam a reconhecer agrupamentos, mas semelhanças por convergência podem confundir a análise. Girar ramos ao redor de um nó não altera as relações representadas. A proximidade visual das pontas no papel não substitui a…"
    },
    {
     "titulo": "Comprimento de ramo e posição precisam de legenda",
     "resumo": "Algumas árvores mostram apenas ordem de divergência; outras usam comprimentos proporcionais a tempo ou mudança. Sem legenda, não se deve atribuir idade ou quantidade de evolução ao comprimento desenhado. Uma espécie atual na base gráfica não é um ancestral vivo de todas as outras. Dados moleculares e morfológicos podem produzir hipóteses que exigem avaliação de método e incerteza. A leitura correta identifica o que …"
    }
   ],
   "relacoes": [],
   "erroComum": "Ramos desenhados mais à direita ou acima não são automaticamente mais recentes ou superiores. Interprete os nós compartilhados e a escala, se houver; a posição gráfica pode mudar sem alterar o parentesco."
  }
 },
 {
  "id": "t_289",
  "materia": "Biologia",
  "modulo": "Seres vivos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 30,
  "titulo": "Vírus",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Compare genoma, estrutura e replicação de exemplos virais.",
   "ideia": "Vírus são entidades acelulares que dependem de células para replicar. Genoma, envelope e enzimas variam. Retrovírus usam transcrição reversa; vírus não realizam divisão binária autônoma.",
   "formula": "Genoma viral + célula suscetível → expressão e produção de novas partículas",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Bacteriófago DNA"
      },
      {
       "value": "1",
       "rotulo": "Vírus influenza"
      },
      {
       "value": "2",
       "rotulo": "Retrovírus"
      },
      {
       "value": "3",
       "rotulo": "Coronavírus"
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
       "rotulo": "Bacteriófago DNA"
      },
      {
       "value": "1",
       "rotulo": "Vírus influenza"
      },
      {
       "value": "2",
       "rotulo": "Retrovírus"
      },
      {
       "value": "3",
       "rotulo": "Coronavírus"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Bacteriófago DNA",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Vírus influenza",
      "unit": ""
     }
    ],
    "explanation": "O ciclo lítico pode liberar partículas por lise do hospedeiro. RNA negativo não funciona diretamente como mRNA antes de transcrição.",
    "table": {
     "columns": [
      "Característica",
      "Bacteriófago DNA",
      "Vírus influenza"
     ],
     "rows": [
      [
       "Genoma (recorte)",
       "DNA",
       "RNA fita simples negativo, segmentado"
      ],
      [
       "Estrutura",
       "Capsídeo; exemplo sem envelope",
       "Envelope"
      ],
      [
       "Etapa característica",
       "Pode injetar DNA em bactéria",
       "Transcrição por polimerase viral"
      ],
      [
       "Limite",
       "Fagos são diversos",
       "Necessita célula hospedeira"
      ]
     ]
    }
   },
   "desafio": {
    "question": "O que diferencia o ciclo retroviral neste recorte?",
    "options": [
     "Divisão binária sem hospedeiro.",
     "Formação de DNA a partir de RNA.",
     "Ausência de material genético."
    ],
    "answer": 1,
    "explanation": "Transcriptase reversa produz DNA a partir do RNA viral."
   }
  },
  "teoria": {
   "abertura": "Vírus são entidades acelulares com material genético associado a componentes proteicos e, em muitos casos, um envelope lipídico.",
   "objetivos": [
    "Relacionar estrutura viral à dependência de células",
    "Comparar ciclos sem generalizar um mecanismo a todos os vírus"
   ],
   "prerequisitos": [
    "t_273"
   ],
   "secoes": [
    {
     "titulo": "Vírus dependem de células para se multiplicar",
     "resumo": "Vírus são entidades acelulares com material genético associado a componentes proteicos e, em muitos casos, um envelope lipídico. Não possuem um sistema próprio completo de tradução e dependem da célula hospedeira para produzir novos componentes. Um vírion é a partícula viral em uma etapa de transmissão. O genoma viral pode ser DNA ou RNA, com diferentes organizações. A presença de enzimas carregadas na partícula não…"
    },
    {
     "titulo": "Ciclos variam com genoma e hospedeiro",
     "resumo": "A infecção pode envolver reconhecimento da célula, entrada, expressão de genes, cópia do genoma, montagem e liberação de partículas. Esses passos assumem formas distintas entre grupos. Em alguns bacteriófagos, o ciclo lítico produz partículas e lise, enquanto a lisogenia mantém o material viral associado à linhagem bacteriana antes de eventual ativação. Retrovírus utilizam transcrição reversa em seu ciclo, mas essa …"
    },
    {
     "titulo": "Transmissão e efeito não são propriedades universais",
     "resumo": "Vírus diferem em hospedeiros, tecidos afetados, persistência e formas de transmissão. Um vírus envelopado não se comporta necessariamente como outro em todas as condições ambientais. Antibióticos dirigidos a estruturas bacterianas não tratam diretamente uma infecção viral, embora situações clínicas possam envolver processos associados. O estudo escolar deve separar agente, via de transmissão, ciclo e resposta do hos…"
    }
   ],
   "relacoes": [],
   "erroComum": "O envelope viral é uma estrutura de membrana associada à partícula, mas não fornece toda a organização celular. Sua presença não torna o vírus metabolicamente autônomo nem elimina a dependência de uma célula hospedeira."
  }
 },
 {
  "id": "t_290",
  "materia": "Biologia",
  "modulo": "Seres vivos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 31,
  "titulo": "Bactérias e arqueias",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare organização celular e diversidade metabólica de bactérias e arqueias.",
   "ideia": "Bactérias e arqueias são procariontes, mas constituem linhagens distintas. Arqueias não são apenas extremófilas; bactérias também ocupam ambientes variados. Eucariontes possuem núcleo e compartimentos característicos.",
   "formula": "Procarionte descreve organização celular; não uma única linhagem natural",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Bactéria comum"
      },
      {
       "value": "1",
       "rotulo": "Arqueia metanogênica"
      },
      {
       "value": "2",
       "rotulo": "Cianobactéria"
      },
      {
       "value": "3",
       "rotulo": "Levedura"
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
       "rotulo": "Bactéria comum"
      },
      {
       "value": "1",
       "rotulo": "Arqueia metanogênica"
      },
      {
       "value": "2",
       "rotulo": "Cianobactéria"
      },
      {
       "value": "3",
       "rotulo": "Levedura"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Bactéria comum",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Arqueia metanogênica",
      "unit": ""
     }
    ],
    "explanation": "Há exceções na parede; organização procariótica não implica metabolismo único. Metanogênese é característica de certas arqueias, não de todas.",
    "table": {
     "columns": [
      "Característica",
      "Bactéria comum",
      "Arqueia metanogênica"
     ],
     "rows": [
      [
       "Núcleo delimitado",
       "Não",
       "Não"
      ],
      [
       "Parede celular",
       "Peptidoglicano em muitas",
       "Sem peptidoglicano bacteriano"
      ],
      [
       "Membrana (padrão típico)",
       "Lipídios com ligações éster",
       "Lipídios com ligações éter"
      ],
      [
       "Exemplo de metabolismo",
       "Respiração ou fermentação, conforme espécie",
       "Metanogênese em condições anaeróbias"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual frase é correta?",
    "options": [
     "Toda arqueia é bactéria.",
     "Todo procarionte é patogênico.",
     "Bactérias e arqueias são linhagens diferentes com organização procariótica."
    ],
    "answer": 2,
    "explanation": "Sem núcleo delimitado não significa identidade evolutiva entre os dois domínios."
   }
  },
  "teoria": {
   "abertura": "Bactérias e arqueias possuem organização celular sem núcleo delimitado por envelope nuclear, mas pertencem a linhagens com diferenças moleculares importantes.",
   "objetivos": [
    "Distinguir bactérias e arqueias por características celulares",
    "Separar multiplicação celular de transferência horizontal de genes"
   ],
   "prerequisitos": [
    "t_263",
    "t_273"
   ],
   "secoes": [
    {
     "titulo": "Procariontes incluem linhagens distintas",
     "resumo": "Bactérias e arqueias possuem organização celular sem núcleo delimitado por envelope nuclear, mas pertencem a linhagens com diferenças moleculares importantes. Ambas possuem membrana, ribossomos e material genético, e não são células sem organização. Bactérias frequentemente apresentam parede com peptidoglicano, enquanto arqueias têm outros componentes. Lipídios de membrana e maquinaria de expressão também diferem. A…"
    },
    {
     "titulo": "Diversidade metabólica sustenta processos ecológicos",
     "resumo": "Há procariontes fotossintetizantes, quimiolitotróficos, decompositores e associados a outros organismos. Alguns realizam respiração com diferentes aceptores; outros fermentam. Processos como fixação de nitrogênio e transformações de compostos nitrogenados dependem de grupos específicos. A metanogênese clássica é característica de arqueias metanogênicas, e não deve ser atribuída genericamente às bactérias. Arqueias n…"
    },
    {
     "titulo": "Reprodução e transferência genética são processos diferentes",
     "resumo": "A divisão binária aumenta o número de células, enquanto transformação, transdução e conjugação podem transferir material genético sem constituir reprodução sexuada equivalente à de animais. Plasmídeos podem carregar genes com efeitos importantes, mas nem todo plasmídeo confere resistência. Seleção de variantes resistentes depende de contexto e exposição. Estruturas chamadas mesossomos em descrições históricas não de…"
    }
   ],
   "relacoes": [],
   "erroComum": "Em células procarióticas, o material genético não fica dentro de um núcleo membranoso, mas continua presente. Verifique organização e localização das estruturas, em vez de transformar ausência de envelope nuclear em ausência de informação genética."
  }
 },
 {
  "id": "t_291",
  "materia": "Biologia",
  "modulo": "Seres vivos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 32,
  "titulo": "Protistas e protozoários",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare formas de locomoção, nutrição e organização em eucariontes microscópicos.",
   "ideia": "Protistas é um agrupamento didático diverso, não um único clado. Protozoários também é termo descritivo histórico. Locomoção e nutrição variam e não devem definir sozinhas parentesco.",
   "formula": "Características celulares devem ser interpretadas em contexto filogenético",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Ameba livre"
      },
      {
       "value": "1",
       "rotulo": "Paramécio"
      },
      {
       "value": "2",
       "rotulo": "Euglena"
      },
      {
       "value": "3",
       "rotulo": "Plasmodium"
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
       "rotulo": "Ameba livre"
      },
      {
       "value": "1",
       "rotulo": "Paramécio"
      },
      {
       "value": "2",
       "rotulo": "Euglena"
      },
      {
       "value": "3",
       "rotulo": "Plasmodium"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Ameba livre",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Paramécio",
      "unit": ""
     }
    ],
    "explanation": "Extensões citoplasmáticas ajudam a capturar alimento e mover-se. Cílios coordenados produzem movimento e correntes alimentares.",
    "table": {
     "columns": [
      "Característica",
      "Ameba livre",
      "Paramécio"
     ],
     "rows": [
      [
       "Locomoção típica",
       "Pseudópodes",
       "Cílios"
      ],
      [
       "Nutrição",
       "Fagocitose",
       "Heterotrofia por ingestão"
      ],
      [
       "Estrutura destacada",
       "Citoesqueleto dinâmico",
       "Cílios e vacúolos"
      ],
      [
       "Contexto",
       "Exemplo aquático ou úmido",
       "Ciliado de vida livre"
      ]
     ]
    }
   },
   "desafio": {
    "question": "O grupo didático “protistas” corresponde necessariamente a um único clado?",
    "options": [
     "Não; reúne várias linhagens de eucariontes.",
     "Sim, sem exceções.",
     "Sim, porque todos são bactérias."
    ],
    "answer": 0,
    "explanation": "Semelhança microscópica não garante ancestral exclusivo para todos os membros."
   }
  },
  "teoria": {
   "abertura": "Protistas e protozoários são termos úteis em contextos didáticos, mas não representam necessariamente um único grupo natural contendo um ancestral e todos os descendentes.",
   "objetivos": [
    "Reconhecer a diversidade contida nos termos protistas e protozoários",
    "Relacionar estruturas celulares a nutrição, locomoção e equilíbrio hídrico"
   ],
   "prerequisitos": [
    "t_263",
    "t_288"
   ],
   "secoes": [
    {
     "titulo": "Protistas agrupam diversidade eucariótica",
     "resumo": "Protistas e protozoários são termos úteis em contextos didáticos, mas não representam necessariamente um único grupo natural contendo um ancestral e todos os descendentes. Eles abrangem linhagens eucarióticas diversas, com modos de nutrição, locomoção e reprodução distintos. Muitos organismos chamados protozoários são unicelulares heterotróficos, enquanto outros apresentam combinações de estratégias. A classificação…"
    },
    {
     "titulo": "Uma célula pode executar funções integradas",
     "resumo": "Organismos unicelulares podem obter alimento por ingestão ou absorção, regular água e íons e responder ao ambiente. Em ambientes hipotônicos, vacúolos contráteis de determinadas espécies contribuem para eliminar excesso de água. Cílios, flagelos e movimentos ameboides dependem de estruturas e mecanismos celulares diferentes. A reprodução pode envolver divisões assexuadas e etapas sexuais variadas. Não é correto imag…"
    },
    {
     "titulo": "Ecologia e parasitismo precisam ser distinguidos",
     "resumo": "Muitos protistas vivem livremente e participam de teias alimentares aquáticas; alguns estabelecem associações ou causam doenças. Identificar um protozoário como parasita exige considerar seu ciclo e sua relação com o hospedeiro. Formas resistentes podem facilitar transmissão em algumas espécies, mas nem todo ciclo possui um cisto equivalente. O estudo deve relacionar estrutura, ambiente e estratégia de vida, evitand…"
    }
   ],
   "relacoes": [],
   "erroComum": "Uma única célula pode possuir núcleo e organização eucariótica complexa. Ao comparar microrganismos, trate número de células e organização celular como critérios independentes, pois unicelularidade não identifica automaticamente bactérias."
  }
 },
 {
  "id": "t_292",
  "materia": "Biologia",
  "modulo": "Seres vivos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 33,
  "titulo": "Fungos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare organização e funções ecológicas dos fungos.",
   "ideia": "Fungos são heterotróficos por absorção, com digestão extracelular e parede frequentemente rica em quitina. Formas unicelulares e filamentosas coexistem; associações com outros organismos mudam seus papéis.",
   "formula": "Substrato → digestão extracelular → absorção",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Levedura"
      },
      {
       "value": "1",
       "rotulo": "Bolor filamentoso"
      },
      {
       "value": "2",
       "rotulo": "Cogumelo"
      },
      {
       "value": "3",
       "rotulo": "Fungo micorrízico"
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
       "rotulo": "Levedura"
      },
      {
       "value": "1",
       "rotulo": "Bolor filamentoso"
      },
      {
       "value": "2",
       "rotulo": "Cogumelo"
      },
      {
       "value": "3",
       "rotulo": "Fungo micorrízico"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Levedura",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Bolor filamentoso",
      "unit": ""
     }
    ],
    "explanation": "Levedura é forma de crescimento presente em diferentes linhagens de fungos. O micélio aumenta a área de contato com o substrato.",
    "table": {
     "columns": [
      "Característica",
      "Levedura",
      "Bolor filamentoso"
     ],
     "rows": [
      [
       "Organização",
       "Unicelular",
       "Hifas formando micélio"
      ],
      [
       "Obtenção de nutrientes",
       "Absorção",
       "Absorção após secreção enzimática"
      ],
      [
       "Reprodução/estrutura",
       "Brotamento em muitos exemplos",
       "Esporos em estruturas específicas"
      ],
      [
       "Papel exemplar",
       "Fermentação/decomposição",
       "Decomposição"
      ]
     ]
    }
   },
   "desafio": {
    "question": "A nutrição típica dos fungos ocorre por…",
    "options": [
     "Fotossíntese universal.",
     "Absorção após digestão extracelular.",
     "Ingestão de alimento por boca."
    ],
    "answer": 1,
    "explanation": "Enzimas podem degradar moléculas externamente; produtos menores são absorvidos."
   }
  },
  "teoria": {
   "abertura": "Fungos são eucariontes heterotróficos que, em geral, liberam enzimas no ambiente e absorvem produtos da digestão.",
   "objetivos": [
    "Relacionar hifas, micélio e absorção de nutrientes",
    "Distinguir reprodução fúngica e papéis ecológicos"
   ],
   "prerequisitos": [
    "t_261",
    "t_284"
   ],
   "secoes": [
    {
     "titulo": "Fungos obtêm nutrientes por absorção",
     "resumo": "Fungos são eucariontes heterotróficos que, em geral, liberam enzimas no ambiente e absorvem produtos da digestão. Podem ser unicelulares, como muitas leveduras, ou formar estruturas filamentosas compostas por hifas. O conjunto de hifas constitui o micélio. A parede celular contém componentes como quitina, e o glicogênio pode servir de reserva. Essas características os distinguem de plantas, embora alguns fungos seja…"
    },
    {
     "titulo": "Reprodução e crescimento assumem formas diversas",
     "resumo": "Fungos podem produzir esporos por processos sexuais ou assexuados, conforme a espécie e a etapa do ciclo. Um esporo fúngico não deve ser confundido com uma semente: não possui a mesma organização embrionária e reserva de uma planta. Em muitas espécies, o corpo visível é apenas uma estrutura reprodutiva ligada a um micélio maior. Leveduras podem se multiplicar por brotamento ou divisão, e diferentes condições favorec…"
    },
    {
     "titulo": "As funções ecológicas vão além da decomposição",
     "resumo": "Fungos participam da decomposição, de associações como micorrizas e de relações parasitárias. Em micorrizas, a associação pode ampliar acesso da planta a nutrientes e fornecer carbono ao fungo, com balanço dependente do ambiente. Liquens envolvem associações complexas com parceiros fotossintetizantes e outros microrganismos. Espécies também são utilizadas em fermentações e produção de substâncias. Nem todo fungo é c…"
    }
   ],
   "relacoes": [],
   "erroComum": "O corpo de frutificação pode ser apenas uma parte do organismo, conectado a um micélio no substrato. Antes de descrever o tamanho ou a função do fungo, identifique qual estrutura foi observada."
  }
 },
 {
  "id": "t_293",
  "materia": "Biologia",
  "modulo": "Seres vivos",
  "nivel": "Básico (Ensino Médio)",
  "numero": 34,
  "titulo": "Algas e plantas: briófitas e pteridófitas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare ambientes, vasos condutores e fases dominantes de algas, musgos e samambaias.",
   "ideia": "A conquista do ambiente terrestre envolve múltiplas linhagens e características. Briófitas têm gametófito dominante; samambaias têm esporófito vascular dominante. Algas são diversas, não um único grau evolutivo.",
   "formula": "Alternância de gerações: gametófito n ↔ esporófito 2n",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Alga verde unicelular"
      },
      {
       "value": "1",
       "rotulo": "Musgo"
      },
      {
       "value": "2",
       "rotulo": "Samambaia"
      },
      {
       "value": "3",
       "rotulo": "Licófita"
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
       "rotulo": "Alga verde unicelular"
      },
      {
       "value": "1",
       "rotulo": "Musgo"
      },
      {
       "value": "2",
       "rotulo": "Samambaia"
      },
      {
       "value": "3",
       "rotulo": "Licófita"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Alga verde unicelular",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Musgo",
      "unit": ""
     }
    ],
    "explanation": "O exemplo não representa todas as algas verdes, que incluem organismos multicelulares. O esporófito permanece associado e dependente do gametófito.",
    "table": {
     "columns": [
      "Característica",
      "Alga verde unicelular",
      "Musgo"
     ],
     "rows": [
      [
       "Vasos condutores verdadeiros",
       "Não",
       "Não"
      ],
      [
       "Fase dominante no exemplo",
       "Ciclo varia entre linhagens",
       "Gametófito"
      ],
      [
       "Sementes",
       "Não",
       "Não"
      ],
      [
       "Fecundação/ambiente",
       "Predominantemente aquático",
       "Espermatozoides dependem de filme de água"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual contraste clássico entre musgos e samambaias é correto?",
    "options": [
     "Ambos sempre produzem sementes.",
     "Musgos têm esporófito dominante e samambaias gametófito dominante.",
     "Musgos: gametófito dominante; samambaias: esporófito dominante."
    ],
    "answer": 2,
    "explanation": "A dominância das fases e a vascularização distinguem os exemplos."
   }
  },
  "teoria": {
   "abertura": "Algas incluem linhagens fotossintetizantes com pigmentos, reservas e organização variados, não um único grupo evolutivo simples.",
   "objetivos": [
    "Explicar a alternância entre gametófito e esporófito",
    "Comparar briófitas e plantas vasculares sem sementes"
   ],
   "prerequisitos": [
    "t_265",
    "t_267"
   ],
   "secoes": [
    {
     "titulo": "Algas e plantas compartilham características, mas são diversas",
     "resumo": "Algas incluem linhagens fotossintetizantes com pigmentos, reservas e organização variados, não um único grupo evolutivo simples. Plantas terrestres compartilham ancestralidade com linhagens de algas verdes e apresentam características relacionadas à vida fora da água, incluindo proteção do embrião. Briófitas e plantas vasculares sem sementes representam conjuntos distintos de estratégias. A comparação deve usar cara…"
    },
    {
     "titulo": "A alternância de gerações liga mitose e meiose",
     "resumo": "Nas plantas, o esporófito diploide produz esporos haploides por meiose. Os esporos originam gametófitos, que produzem gametas por mitose. A fecundação restaura a diploidia e gera o zigoto que dará origem ao esporófito. Em briófitas, o gametófito é a fase mais evidente e o esporófito depende dele em graus importantes. Em samambaias e outras plantas vasculares sem sementes, o esporófito é dominante. Gametas e esporos …"
    },
    {
     "titulo": "Vasos e reprodução condicionam a ocupação do ambiente",
     "resumo": "Tecidos vasculares permitem transporte e sustentação que favorecem maior porte, mas não eliminam todas as limitações hídricas. Em muitos desses grupos, gametas masculinos flagelados dependem de água para alcançar a célula feminina. Briófitas apresentam ampla diversidade e algumas toleram dessecação, portanto não devem ser descritas como incapazes de qualquer sobrevivência em ambientes temporariamente secos. Ao compa…"
    }
   ],
   "relacoes": [],
   "erroComum": "Samambaias e licófitas possuem tecidos vasculares, mas não produzem sementes. Confira transporte, reprodução e fase do ciclo separadamente: a presença de uma inovação não implica automaticamente todas as características de outros grupos vegetais."
  }
 }
]
```
