# Lote 27 de 43: Química, Química orgânica

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_238`: Propriedades físicas de compostos orgânicos
- `t_239`: Reações de substituição, adição e eliminação
- `t_240`: Reações de oxirredução e esterificação
- `t_241`: Polímeros (já tem cena 3D: refaça mais densa)
- `t_242`: Bioquímica: carboidratos, lipídios, proteínas
- `t_243`: Química ambiental e sustentabilidade

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_27_quimica_quimica_organica.js` (as cenas 3D);
2. ```json com o arquivo `lote_27_quimica_quimica_organica.json` (o conteúdo de apoio).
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
  "id": "t_238",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 32,
  "titulo": "Propriedades físicas de compostos orgânicos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare tamanho molecular, grupos polares e miscibilidade.",
   "ideia": "Solubilidade depende do balanço entre interações soluto–solvente e estruturas. Grupos polares favorecem interação com água; cadeias apolares longas podem dominar o comportamento.",
   "formula": "Polaridade, ligações de H, tamanho e forma atuam em conjunto",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Etanol"
      },
      {
       "value": "1",
       "rotulo": "Hexan-1-ol"
      },
      {
       "value": "2",
       "rotulo": "Hexano"
      },
      {
       "value": "3",
       "rotulo": "Ácido etanoico"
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
       "rotulo": "Etanol"
      },
      {
       "value": "1",
       "rotulo": "Hexan-1-ol"
      },
      {
       "value": "2",
       "rotulo": "Hexano"
      },
      {
       "value": "3",
       "rotulo": "Ácido etanoico"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Etanol",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Hexan-1-ol",
      "unit": ""
     }
    ],
    "explanation": "A pequena parte apolar permite ampla mistura com água. A presença de OH não garante miscibilidade para toda cadeia.",
    "table": {
     "columns": [
      "Característica",
      "Etanol",
      "Hexan-1-ol"
     ],
     "rows": [
      [
       "Estrutura predominante",
       "Cadeia curta + OH",
       "Cadeia de seis C + OH"
      ],
      [
       "Interação com água",
       "Miscível em água",
       "Solubilidade limitada"
      ],
      [
       "Tendência física",
       "Doa/aceita ligação de H",
       "Porção apolar maior"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Por que hexan-1-ol é menos miscível com água que etanol?",
    "options": [
     "Não possui OH.",
     "Sua porção apolar é maior.",
     "Tem menor número de carbonos."
    ],
    "answer": 1,
    "explanation": "O aumento da cadeia apolar muda o balanço das interações, mesmo com OH presente."
   }
  },
  "teoria": {
   "abertura": "Grupos funcionais oferecem pistas sobre polaridade e capacidade de estabelecer interações, mas tamanho, forma e simetria também influenciam propriedades orgânicas.",
   "objetivos": [
    "Comparar propriedades sem olhar apenas o grupo funcional",
    "Distinguir fatores que influenciam fusão, ebulição e solubilidade"
   ],
   "prerequisitos": [
    "t_214",
    "t_233"
   ],
   "secoes": [
    {
     "titulo": "A propriedade física depende da molécula inteira",
     "resumo": "Grupos funcionais oferecem pistas sobre polaridade e capacidade de estabelecer interações, mas tamanho, forma e simetria também influenciam propriedades orgânicas. Moléculas capazes de doar e aceitar ligações de hidrogênio podem formar redes de interação diferentes das que apenas aceitam. A parte hidrocarbonada contribui com dispersão e pode reduzir a afinidade relativa por água. Comparações úteis mantêm algumas car…"
    },
    {
     "titulo": "Ebulição, fusão e solubilidade têm balanços distintos",
     "resumo": "Ebulição envolve separar moléculas do líquido para a fase gasosa, enquanto fusão depende também do empacotamento no sólido. Assim, uma previsão baseada apenas na força intermolecular pode ser insuficiente para comparar temperaturas de fusão. Na dissolução, reorganizam-se interações do soluto e do solvente, e a entropia também contribui. Um composto polar não é automaticamente solúvel em qualquer proporção na água. C…"
    },
    {
     "titulo": "Use comparações controladas e condições declaradas",
     "resumo": "Entre isômeros de hidrocarbonetos, a ramificação frequentemente reduz o contato intermolecular e pode diminuir a temperatura de ebulição; tendências de fusão podem seguir outra ordem por causa da simetria. Ionização de ácidos e bases orgânicos pode alterar muito a solubilidade aparente em função do pH. Temperatura e pressão devem acompanhar os valores comparados. Ao justificar uma previsão, cite a interação relevant…"
    }
   ],
   "relacoes": [],
   "erroComum": "A expressão “semelhante dissolve semelhante” é uma orientação inicial, não uma equação. Considere todas as regiões da molécula e as condições; um grupo polar isolado não obriga miscibilidade completa com água."
  }
 },
 {
  "id": "t_239",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 33,
  "titulo": "Reações de substituição, adição e eliminação",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Acompanhe o destino de grupos e ligações em reações orgânicas.",
   "ideia": "Substituição troca um grupo por outro. Adição consome uma ligação π e acrescenta grupos. Eliminação remove grupos vizinhos e forma ligação π. Condições e mecanismos determinam produtos reais.",
   "formula": "Substituição: troca; adição: consome π; eliminação: forma π",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Substituição"
      },
      {
       "value": "1",
       "rotulo": "Adição"
      },
      {
       "value": "2",
       "rotulo": "Eliminação"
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
       "rotulo": "Substituição"
      },
      {
       "value": "1",
       "rotulo": "Adição"
      },
      {
       "value": "2",
       "rotulo": "Eliminação"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Substituição",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Adição",
      "unit": ""
     }
    ],
    "explanation": "O esqueleto de dois carbonos é conservado e muda o substituinte. A hidrogenação consome a ligação π e adiciona dois H.",
    "table": {
     "columns": [
      "Característica",
      "Substituição",
      "Adição"
     ],
     "rows": [
      [
       "Reagente ilustrativo",
       "Bromoetano + OH⁻",
       "Eteno + H₂"
      ],
      [
       "Mudança estrutural",
       "Br substituído por OH",
       "Dupla vira simples"
      ],
      [
       "Produto no exemplo",
       "Etanol + Br⁻",
       "Etano"
      ],
      [
       "Condição conceitual",
       "Substituição nucleofílica",
       "Catalisador apropriado"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Na hidrogenação do eteno a etano, o que ocorre?",
    "options": [
     "Troca Br por OH.",
     "Forma uma ligação tripla.",
     "Consome uma ligação π por adição de H₂."
    ],
    "answer": 2,
    "explanation": "A ligação σ entre carbonos permanece e a ligação π é consumida."
   }
  },
  "teoria": {
   "abertura": "Em uma substituição, um grupo é trocado por outro; em uma adição, grupos se incorporam tipicamente a uma ligação múltipla; em uma eliminação, grupos são removidos e pode se formar uma insaturação.",
   "objetivos": [
    "Classificar substituição, adição e eliminação pela conectividade",
    "Relacionar nucleófilos e eletrófilos ao movimento de elétrons"
   ],
   "prerequisitos": [
    "t_232",
    "t_234"
   ],
   "secoes": [
    {
     "titulo": "Classificar pela mudança de conectividade",
     "resumo": "Em uma substituição, um grupo é trocado por outro; em uma adição, grupos se incorporam tipicamente a uma ligação múltipla; em uma eliminação, grupos são removidos e pode se formar uma insaturação. Essa classificação descreve o balanço estrutural entre reagente e produto, mas não revela necessariamente as etapas do mecanismo. Uma mesma família de substratos pode seguir caminhos diferentes conforme reagentes, solvente…"
    },
    {
     "titulo": "Densidade eletrônica orienta o encontro",
     "resumo": "Nucleófilos doam um par eletrônico para formar ligação, enquanto eletrófilos o recebem. Uma ligação dupla pode atuar como região rica em elétrons em certas adições, e um carbono ligado a um grupo abandonador pode ser alvo de ataque nucleofílico. Eliminações envolvem frequentemente retirada de um próton e saída de um grupo vizinho. O destino dos elétrons deve ser acompanhado para conservar cargas e valências; setas d…"
    },
    {
     "titulo": "Regioquímica e estereoquímica exigem condições",
     "resumo": "Regras de orientação, como tendências em certas adições a alcenos, dependem do mecanismo e não devem ser aplicadas fora de seu contexto. Intermediários podem rearranjar, e impedimento espacial pode favorecer outro caminho. Substituição e eliminação podem competir, gerando misturas. Para prever um produto majoritário, identifique substrato, natureza do reagente, solvente e etapa relevante. Quando esses dados faltarem…"
    }
   ],
   "relacoes": [],
   "erroComum": "A presença de uma dupla no produto não revela sozinha toda a reação. Compare também o reagente e o que foi perdido ou incorporado; a classificação depende da transformação entre as duas estruturas."
  }
 },
 {
  "id": "t_240",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 34,
  "titulo": "Reações de oxirredução e esterificação",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare oxidação de álcoois e formação reversível de éster.",
   "ideia": "Álcool primário pode oxidar a aldeído e depois ácido; álcool secundário pode oxidar a cetona. Esterificação de Fischer combina ácido e álcool em equilíbrio com éster e água.",
   "formula": "Álcool 1º → aldeído → ácido; ácido + álcool ⇌ éster + H₂O",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Oxidação moderada"
      },
      {
       "value": "1",
       "rotulo": "Oxidação avançada"
      },
      {
       "value": "2",
       "rotulo": "Álcool secundário"
      },
      {
       "value": "3",
       "rotulo": "Esterificação"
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
       "rotulo": "Oxidação moderada"
      },
      {
       "value": "1",
       "rotulo": "Oxidação avançada"
      },
      {
       "value": "2",
       "rotulo": "Álcool secundário"
      },
      {
       "value": "3",
       "rotulo": "Esterificação"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Oxidação moderada",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Oxidação avançada",
      "unit": ""
     }
    ],
    "explanation": "O carbono ligado ao O perde H e aumenta sua oxidação. Ácido pode ser o produto final da oxidação de álcool primário.",
    "table": {
     "columns": [
      "Característica",
      "Oxidação moderada",
      "Oxidação avançada"
     ],
     "rows": [
      [
       "Transformação",
       "Etanol → etanal",
       "Etanal → ácido etanoico"
      ],
      [
       "Produto selecionado",
       "Aldeído",
       "Ácido carboxílico"
      ],
      [
       "Condição/limite",
       "Condições que evitem oxidação adicional",
       "Agente oxidante apropriado"
      ],
      [
       "Conceito",
       "Álcool primário",
       "Aldeído oxidável"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Na esterificação reversível, remover água tende a…",
    "options": [
     "Favorecer a formação de éster.",
     "Eliminar todo equilíbrio químico.",
     "Impedir qualquer reação."
    ],
    "answer": 0,
    "explanation": "Retirar um produto tende a deslocar a composição para repô-lo, nas condições do equilíbrio."
   }
  },
  "teoria": {
   "abertura": "Em muitas transformações orgânicas, aumentar ligações do carbono com átomos mais eletronegativos ou diminuir ligações C–H corresponde à oxidação formal desse carbono.",
   "objetivos": [
    "Reconhecer oxidação e redução de funções orgânicas",
    "Explicar esterificação e seu caráter de equilíbrio"
   ],
   "prerequisitos": [
    "t_217",
    "t_233",
    "t_226"
   ],
   "secoes": [
    {
     "titulo": "Oxidação orgânica pode ser lida pelas ligações",
     "resumo": "Em muitas transformações orgânicas, aumentar ligações do carbono com átomos mais eletronegativos ou diminuir ligações C–H corresponde à oxidação formal desse carbono. O inverso corresponde à redução. Essa leitura ajuda a acompanhar conversões entre álcoois, aldeídos, cetonas e ácidos, mas a análise rigorosa pode usar números de oxidação. Nem toda reação com oxigênio é uma oxidação do mesmo carbono, e nem toda oxidaç…"
    },
    {
     "titulo": "O tipo de álcool condiciona a transformação",
     "resumo": "Álcoois primários podem originar aldeídos e, sob condições adequadas de oxidação, ácidos carboxílicos. Álcoois secundários podem formar cetonas. Álcoois terciários não seguem o mesmo caminho simples sem ruptura de ligações do esqueleto. Reagente e meio controlam até onde a transformação avança. Uma previsão deve declarar essas condições, porque escrever apenas oxidar não determina um produto único. Reduções de carbo…"
    },
    {
     "titulo": "Esterificação é um equilíbrio de substituição",
     "resumo": "Na esterificação entre ácido carboxílico e álcool, forma-se éster e água em um processo reversível frequentemente catalisado por ácido. A remoção de água ou uso de excesso de um reagente pode favorecer o produto no equilíbrio. A reação não deve ser confundida automaticamente com uma oxidação, pois o balanço funcional é diferente. A hidrólise realiza a transformação inversa em condições apropriadas; em meio básico, a…"
    }
   ],
   "relacoes": [],
   "erroComum": "A posição do carbono que contém OH influencia o produto possível. Identifique se o álcool é primário ou secundário antes de usar uma seta memorizada; a mesma palavra “oxidação” não determina sempre uma cetona."
  }
 },
 {
  "id": "t_241",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 35,
  "titulo": "Polímeros",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Relacione unidades repetitivas, grau de polimerização e massa da cadeia.",
   "ideia": "Polímeros são macromoléculas com unidades repetitivas. Polietileno e PVC exemplificam crescimento por adição; PET exemplifica policondensação. Massa de polímero depende de comprimento e composição da unidade.",
   "formula": "M_cadeia ≈ n·M_unidade repetitiva",
   "hipoteses": "Massas aproximadas; grupos terminais ignorados, boa aproximação para n grande. Nenhuma propriedade mecânica é inferida só da massa.",
   "controles": [
    {
     "key": "n",
     "rotulo": "Unidades repetitivas",
     "min": 10,
     "max": 1000,
     "passo": 10,
     "padrao": 100,
     "unidade": ""
    },
    {
     "key": "poly",
     "rotulo": "Polímero",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Polietileno"
      },
      {
       "value": "1",
       "rotulo": "PVC"
      },
      {
       "value": "2",
       "rotulo": "PET"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Massa molar aproximada",
      "value": 2805.3999999999996,
      "unit": "g/mol"
     },
     {
      "label": "Unidade repetitiva",
      "value": "–CH₂–CH₂–",
      "unit": ""
     },
     {
      "label": "Tipo de formação",
      "value": "Adição",
      "unit": ""
     }
    ],
    "explanation": "A dupla do monômero é consumida e suas unidades se incorporam à cadeia sem eliminação estequiométrica de pequena molécula.",
    "table": {
     "columns": [
      "Parâmetro",
      "Valor"
     ],
     "rows": [
      [
       "Grau de polimerização",
       100
      ],
      [
       "Massa da unidade",
       "28.054 g/mol"
      ],
      [
       "Grupo repetido",
       "–CH₂–CH₂–"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Dobrar n mantendo a unidade repetitiva faz a massa molar aproximada da cadeia…",
    "options": [
     "Permanecer igual.",
     "Dobrar.",
     "Cair à metade."
    ],
    "answer": 1,
    "explanation": "M≈nM_unidade no modelo que despreza grupos terminais."
   }
  },
  "teoria": {
   "abertura": "Polímeros são materiais formados por macromoléculas com unidades constitucionais que se repetem, derivadas de monômeros.",
   "objetivos": [
    "Relacionar unidades repetitivas à estrutura dos polímeros",
    "Distinguir arquitetura molecular, processamento e destino ambiental"
   ],
   "prerequisitos": [
    "t_239"
   ],
   "secoes": [
    {
     "titulo": "Macromoléculas resultam de unidades repetidas",
     "resumo": "Polímeros são materiais formados por macromoléculas com unidades constitucionais que se repetem, derivadas de monômeros. A unidade repetitiva no polímero não precisa ter exatamente a mesma estrutura do monômero antes da reação, porque ligações podem ser abertas ou pequenas moléculas podem ser eliminadas. Comprimento das cadeias, distribuição de massas molares, ramificações e ligações entre cadeias influenciam propri…"
    },
    {
     "titulo": "Arquitetura e interação determinam o material",
     "resumo": "Em polimerizações de adição de alcenos, a ligação dupla é reorganizada enquanto a cadeia cresce. Processos em etapas podem formar ligações entre grupos funcionais e, em certas reações, liberar moléculas pequenas. Cadeias lineares, ramificadas ou reticuladas apresentam mobilidades e possibilidades de empacotamento diferentes. Termoplásticos podem amolecer repetidamente em condições apropriadas; redes termofixas não s…"
    },
    {
     "titulo": "Uso e descarte exigem critérios específicos",
     "resumo": "Resistência térmica, elasticidade, transparência e barreira a gases dependem da composição e do processamento. Um polímero ser produzido a partir de matéria-prima renovável não garante biodegradabilidade, e biodegradabilidade depende das condições ambientais e do tempo considerado. Misturas, aditivos e contaminação também influenciam reciclagem. Ao relacionar estrutura e sustentabilidade, separe origem do carbono, p…"
    }
   ],
   "relacoes": [],
   "erroComum": "Ao comparar polímeros diferentes, o tamanho da unidade repetitiva também muda. Calcule n×M da unidade em cada caso; comparar somente n pode inverter a ordem das massas das cadeias."
  }
 },
 {
  "id": "t_242",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 36,
  "titulo": "Bioquímica: carboidratos, lipídios, proteínas",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare as ligações e funções de carboidratos, lipídios e proteínas.",
   "ideia": "A composição molecular conecta estrutura e função. Nem todo lipídio é polímero; proteínas são cadeias de aminoácidos e carboidratos incluem monossacarídeos e polímeros.",
   "formula": "Monômeros e ligações caracterizam classes de biomoléculas",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Amido"
      },
      {
       "value": "1",
       "rotulo": "Celulose"
      },
      {
       "value": "2",
       "rotulo": "Triacilglicerol"
      },
      {
       "value": "3",
       "rotulo": "Proteína"
      },
      {
       "value": "4",
       "rotulo": "Fosfolipídio"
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
       "rotulo": "Amido"
      },
      {
       "value": "1",
       "rotulo": "Celulose"
      },
      {
       "value": "2",
       "rotulo": "Triacilglicerol"
      },
      {
       "value": "3",
       "rotulo": "Proteína"
      },
      {
       "value": "4",
       "rotulo": "Fosfolipídio"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Amido",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Celulose",
      "unit": ""
     }
    ],
    "explanation": "A sequência e o tipo de ligação diferem da celulose. Mesmos monômeros do amido podem formar estrutura com função diferente.",
    "table": {
     "columns": [
      "Característica",
      "Amido",
      "Celulose"
     ],
     "rows": [
      [
       "Constituição",
       "Unidades de glicose",
       "Unidades de glicose"
      ],
      [
       "Ligação/organização",
       "Ligações glicosídicas",
       "β(1→4)"
      ],
      [
       "Função exemplar",
       "Reserva vegetal",
       "Estrutura da parede vegetal"
      ],
      [
       "Limite da generalização",
       "Não é proteína",
       "Humanos não produzem celulase digestiva"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Amido e celulose podem diferir funcionalmente porque…",
    "options": [
     "Contêm elementos inteiramente diferentes.",
     "Celulose é um aminoácido.",
     "O tipo de ligação entre glicoses e a organização diferem."
    ],
    "answer": 2,
    "explanation": "A conectividade e a conformação importam, não apenas a lista dos monômeros."
   }
  },
  "teoria": {
   "abertura": "Carboidratos, lipídios e proteínas agrupam moléculas com características químicas distintas.",
   "objetivos": [
    "Identificar ligações características de biomoléculas",
    "Relacionar estrutura, hidrólise e função biológica"
   ],
   "prerequisitos": [
    "t_233",
    "t_234",
    "t_241"
   ],
   "secoes": [
    {
     "titulo": "Biomoléculas possuem estruturas e papéis diversos",
     "resumo": "Carboidratos, lipídios e proteínas agrupam moléculas com características químicas distintas. Carboidratos incluem açúcares simples e polímeros como amido e celulose. Lipídios constituem um grupo heterogêneo que inclui triacilgliceróis, fosfolipídios e esteroides, com baixa afinidade global por água ou regiões hidrofóbicas importantes. Proteínas são cadeias de aminoácidos cuja sequência e organização espacial contrib…"
    },
    {
     "titulo": "As ligações explicam formação e degradação",
     "resumo": "Monossacarídeos podem ser unidos por ligações glicosídicas, e o tipo de ligação altera propriedades e possibilidades de digestão. Aminoácidos formam cadeias por ligações peptídicas; sua sequência é a estrutura primária. Triacilgliceróis contêm ligações éster entre glicerol e ácidos graxos. Hidrólise pode romper essas ligações com participação de água, frequentemente catalisada por enzimas nos organismos. A presença …"
    },
    {
     "titulo": "Forma, ambiente e função precisam ser relacionados",
     "resumo": "Interações entre grupos de uma proteína ajudam a estabilizar sua conformação, que depende de temperatura, pH e ambiente. Desnaturação altera essa organização sem exigir a quebra generalizada das ligações peptídicas. Fosfolipídios possuem regiões hidrofílicas e hidrofóbicas e podem organizar bicamadas em água. Ácidos graxos saturados e insaturados diferem em geometria e empacotamento. O raciocínio químico deve conect…"
    }
   ],
   "relacoes": [],
   "erroComum": "Triacilgliceróis e fosfolipídios não devem ser tratados automaticamente como longas repetições de um mesmo monômero. Leia a estrutura específica e suas ligações, em vez de transferir a organização de proteínas para todas as biomoléculas."
  }
 },
 {
  "id": "t_243",
  "materia": "Química",
  "modulo": "Química orgânica",
  "nivel": "Básico (Ensino Médio)",
  "numero": 37,
  "titulo": "Química ambiental e sustentabilidade",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare carga de poluente e concentração após tratamento e mistura.",
   "ideia": "Tratamento pode reduzir massa de contaminante; diluição apenas reduz concentração local sem destruir a massa. Sustentabilidade depende também de destino do resíduo e processo.",
   "formula": "Carga = cQ; carga residual=(1−η)cQ; c_mist=carga residual/(Q+Q_rio)",
   "hipoteses": "Mistura completa, poluente conservativo, rio inicialmente sem o poluente, estado estacionário. Eficiência é hipótese informada, sem representar uma tecnologia específica.",
   "controles": [
    {
     "key": "c",
     "rotulo": "Concentração no efluente",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 50,
     "unidade": "mg/L"
    },
    {
     "key": "q",
     "rotulo": "Vazão do efluente",
     "min": 1,
     "max": 20,
     "passo": 1,
     "padrao": 5,
     "unidade": "L/s"
    },
    {
     "key": "r",
     "rotulo": "Vazão do rio",
     "min": 10,
     "max": 200,
     "passo": 10,
     "padrao": 50,
     "unidade": "L/s"
    },
    {
     "key": "eta",
     "rotulo": "Remoção no tratamento",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 80,
     "unidade": "%"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Carga residual",
      "value": 49.999999999999986,
      "unit": "mg/s"
     },
     {
      "label": "Concentração após mistura",
      "value": 0.9090909090909088,
      "unit": "mg/L"
     },
     {
      "label": "Carga removida",
      "value": 200,
      "unit": "mg/s"
     }
    ],
    "explanation": "Aumentar a vazão do rio dilui, mas não reduz a carga lançada. A eficiência de tratamento reduz a massa que entra no rio; o material removido exige destinação.",
    "bars": [
     {
      "label": "Entrada",
      "value": 250,
      "unit": "mg/s"
     },
     {
      "label": "Removida",
      "value": 200,
      "unit": "mg/s"
     },
     {
      "label": "Lançada",
      "value": 49.999999999999986,
      "unit": "mg/s"
     }
    ]
   },
   "desafio": {
    "question": "Diluir um poluente conservativo em maior volume de água significa necessariamente…",
    "options": [
     "Concentração menor, sem destruição da massa.",
     "Eliminação química completa.",
     "Remoção de toda toxicidade."
    ],
    "answer": 0,
    "explanation": "Diluição muda concentração; a massa permanece no balanço, salvo processos de remoção ou transformação."
   }
  },
  "teoria": {
   "abertura": "A química ambiental acompanha substâncias, suas fontes, transformações, transporte e efeitos nos compartimentos ambientais.",
   "objetivos": [
    "Distinguir mecanismos de diferentes problemas ambientais",
    "Comparar alternativas considerando etapas do ciclo de vida"
   ],
   "prerequisitos": [
    "t_216",
    "t_226"
   ],
   "secoes": [
    {
     "titulo": "Impacto ambiental envolve matéria e transformação",
     "resumo": "A química ambiental acompanha substâncias, suas fontes, transformações, transporte e efeitos nos compartimentos ambientais. Um poluente pode sofrer diluição, reação, adsorção ou transferência entre água, solo e ar, sem que toda transferência represente eliminação. A concentração medida depende do local, do tempo e do método de amostragem. Para avaliar um processo, é necessário reconhecer tanto a quantidade emitida q…"
    },
    {
     "titulo": "Processos conhecidos explicam problemas diferentes",
     "resumo": "Combustões podem liberar CO₂ e outros produtos conforme combustível e condições. Óxidos de enxofre e nitrogênio participam de processos associados à acidificação da precipitação. Excesso de nutrientes pode favorecer crescimento de produtores aquáticos e, posteriormente, consumo de oxigênio pela decomposição. O efeito estufa, a destruição de ozônio e a chuva ácida têm mecanismos distintos; compartilhar alguns emissor…"
    },
    {
     "titulo": "Sustentabilidade exige avaliar o ciclo completo",
     "resumo": "Reduzir resíduos na etapa final não garante menor impacto se a alternativa aumentar consumo de energia, extração de materiais ou emissão em outra etapa. Princípios de química verde procuram reduzir perigos e desperdícios desde o projeto do processo. Indicadores devem informar suas fronteiras: produção, transporte, uso e descarte podem alterar a comparação. Uma decisão ambiental bem justificada considera balanços mat…"
    }
   ],
   "relacoes": [],
   "erroComum": "Uma concentração menor pode resultar de maior vazão de água, sem redução da massa lançada por tempo. Compare a carga antes e depois do tratamento para identificar remoção; a concentração final responde também à mistura."
  }
 }
]
```
