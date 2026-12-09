# Lote 29 de 43: Química, Equilíbrio, cinética e eletroquímica

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_249`: Produto de solubilidade (Kps)
- `t_250`: Equilíbrios simultâneos e curvas de titulação
- `t_251`: Cinética: ordem de reação e Arrhenius
- `t_252`: Mecanismos de reação e catálise
- `t_253`: Equação de Nernst e eletroquímica avançada
- `t_254`: Eletrólise quantitativa e células de concentração

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_29_quimica_equilibrio_cinetica_e_eletroquimica.js` (as cenas 3D);
2. ```json com o arquivo `lote_29_quimica_equilibrio_cinetica_e_eletroquimica.json` (o conteúdo de apoio).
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
  "id": "t_249",
  "materia": "Química",
  "modulo": "Equilíbrio, cinética e eletroquímica",
  "nivel": "Avançado (ITA/IME)",
  "numero": 43,
  "titulo": "Produto de solubilidade (Kps)",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Investigue a solubilidade e a precipitação de um sal 1:1.",
   "ideia": "Para AgCl(s)⇌Ag⁺+Cl⁻, Kps é produto das atividades iônicas aproximadas por concentrações. Íon comum reduz solubilidade; Q>Kps indica supersaturação termodinâmica.",
   "formula": "Kps=[Ag⁺][Cl⁻]; s(s+c_comum)=Kps",
   "hipoteses": "AgCl: Kps=1,8×10⁻¹⁰ a cerca de 25 °C, solução ideal; ausência de complexação.",
   "controles": [
    {
     "key": "logc",
     "rotulo": "log₁₀ [Cl⁻] inicial",
     "min": -8,
     "max": -1,
     "passo": 0.5,
     "padrao": -4,
     "unidade": ""
    },
    {
     "key": "loga",
     "rotulo": "log₁₀ [Ag⁺] para teste de mistura",
     "min": -8,
     "max": -1,
     "passo": 0.5,
     "padrao": -4,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Solubilidade no meio com Cl⁻",
      "value": 0.0000017687164221791381,
      "unit": "mol/L"
     },
     {
      "label": "Quociente Q da mistura",
      "value": 1e-8,
      "unit": ""
     },
     {
      "label": "Tendência da mistura",
      "value": "Precipitação favorecida",
      "unit": ""
     }
    ],
    "explanation": "A solubilidade considera Cl⁻ pré-existente e o Cl⁻ liberado pela dissolução. O teste Q usa as duas concentrações escolhidas antes de eventual precipitação.",
    "table": {
     "columns": [
      "Parâmetro",
      "Valor"
     ],
     "rows": [
      [
       "Kps",
       "0,00000000018"
      ],
      [
       "[Cl⁻] inicial",
       "0,0001 M"
      ],
      [
       "[Ag⁺] teste",
       "0,0001 M"
      ],
      [
       "Q/Kps",
       "55,556"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Adicionar íon cloreto a uma solução em equilíbrio com AgCl sólido tende a…",
    "options": [
     "Diminuir a solubilidade do AgCl.",
     "Aumentar Kps na mesma temperatura.",
     "Destruir prata."
    ],
    "answer": 0,
    "explanation": "O íon comum favorece o sólido; Kps permanece constante na mesma temperatura."
   }
  },
  "teoria": {
   "abertura": "Quando um sólido pouco solúvel está em equilíbrio com seus íons em solução, dissolução e precipitação continuam ocorrendo com taxas iguais.",
   "objetivos": [
    "Montar Kps a partir da dissolução balanceada",
    "Prever precipitação e efeito de íon comum"
   ],
   "prerequisitos": [
    "t_226",
    "t_221"
   ],
   "secoes": [
    {
     "titulo": "Solubilidade é um equilíbrio heterogêneo",
     "resumo": "Quando um sólido pouco solúvel está em equilíbrio com seus íons em solução, dissolução e precipitação continuam ocorrendo com taxas iguais. O produto de solubilidade Kps relaciona atividades dos íons, elevadas aos coeficientes da dissolução balanceada. A atividade do sólido puro é incorporada à constante. A quantidade de sólido presente não entra diretamente na expressão, desde que o sólido ainda exista e as condiçõ…"
    },
    {
     "titulo": "Estequiometria transforma solubilidade em concentrações",
     "resumo": "Para um sal que produz um cátion e dois ânions por unidade de fórmula, uma solubilidade molar s gera concentrações s e 2s na aproximação sem outras fontes de íons. O produto usa essas concentrações com expoentes adequados. Se já houver um íon comum, é preciso incluí-lo no balanço; não se pode usar a mesma expressão em s sem alteração. O quociente iônico Q permite verificar a tendência à precipitação quando se mistur…"
    },
    {
     "titulo": "Comparar Kps sem contexto pode enganar",
     "resumo": "Sais com estequiometrias diferentes não podem ter suas solubilidades ordenadas apenas pelo valor numérico de Kps. pH, formação de complexos e outras reações podem consumir ou produzir os íons e alterar a solubilidade total. Um precipitado só é previsto quando o quociente excede a constante nas hipóteses apropriadas; supersaturação e barreiras de nucleação podem afetar a observação. A abordagem introdutória aproxima …"
    }
   ],
   "relacoes": [
    "Para MX₂(s) ⇌ M²⁺ + 2X⁻: Kps ≈ [M²⁺][X⁻]²"
   ],
   "erroComum": "A igualdade Kps=s² vale no recorte 1:1 em água pura e sem outras fontes de íons. Um íon comum ou outra estequiometria muda o balanço; escreva primeiro a dissolução e as concentrações de cada espécie."
  }
 },
 {
  "id": "t_250",
  "materia": "Química",
  "modulo": "Equilíbrio, cinética e eletroquímica",
  "nivel": "Avançado (ITA/IME)",
  "numero": 44,
  "titulo": "Equilíbrios simultâneos e curvas de titulação",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Trace a titulação de ácido fraco com base forte usando equilíbrios simultâneos.",
   "ideia": "Antes, durante e após equivalência, balanço de massa, eletroneutralidade, Ka e Kw determinam o pH. Um cálculo único evita saltos artificiais entre aproximações de regiões.",
   "formula": "[H⁺]+[Na⁺]=[OH⁻]+[A⁻]; [A⁻]=C_TK_a/(K_a+[H⁺])",
   "hipoteses": "Ácido monoprótico 0,1 M, 25 mL, titulado com NaOH 0,1 M; 25 °C; soluções ideais e volumes aditivos. Raiz de eletroneutralidade obtida numericamente.",
   "controles": [
    {
     "key": "v",
     "rotulo": "Volume de base",
     "min": 0,
     "max": 50,
     "passo": 0.5,
     "padrao": 12.5,
     "unidade": "mL"
    },
    {
     "key": "pka",
     "rotulo": "pKa do ácido",
     "min": 3,
     "max": 7,
     "passo": 0.25,
     "padrao": 4.75,
     "unidade": ""
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "pH",
      "value": 4.750462869931768,
      "unit": ""
     },
     {
      "label": "Volume de equivalência",
      "value": 25,
      "unit": "mL"
     },
     {
      "label": "Fração titulada",
      "value": 0.5,
      "unit": ""
     }
    ],
    "explanation": "Na meia-equivalência, pH fica muito próximo de pKa; o solver também considera água e dissociação."
   },
   "desafio": {
    "question": "Na equivalência de ácido fraco com NaOH, o pH costuma ser…",
    "options": [
     "Sempre 7.",
     "Maior que 7, pela hidrólise da base conjugada.",
     "Menor que 7 porque sempre sobra ácido."
    ],
    "answer": 1,
    "explanation": "O ânion conjugado reage com água gerando OH⁻."
   }
  },
  "teoria": {
   "abertura": "Uma solução pode envolver ionização de ácidos, hidrólise, autoionização da água e complexação ao mesmo tempo.",
   "objetivos": [
    "Combinar equilíbrio com balanços de matéria e carga",
    "Escolher o cálculo apropriado a cada região da titulação"
   ],
   "prerequisitos": [
    "t_223",
    "t_228",
    "t_249"
   ],
   "secoes": [
    {
     "titulo": "Vários equilíbrios compartilham as mesmas espécies",
     "resumo": "Uma solução pode envolver ionização de ácidos, hidrólise, autoionização da água e complexação ao mesmo tempo. Resolver cada equilíbrio como se estivesse isolado pode produzir concentrações incompatíveis. O tratamento consistente combina constantes de equilíbrio com conservação de matéria e eletroneutralidade. A concentração analítica total de uma espécie distribui-se entre suas formas químicas, e a soma de cargas po…"
    },
    {
     "titulo": "Uma curva de titulação contém regiões diferentes",
     "resumo": "Ao adicionar titulante, a composição passa por regiões dominadas por processos distintos: equilíbrio inicial, neutralização parcial, tampão, equivalência e excesso. Em um ácido fraco monoprotônico, a meia-equivalência pode produzir pH próximo ao pKa sob aproximações usuais. Na equivalência, o sal formado pode sofrer hidrólise. Depois dela, o excesso do titulante geralmente domina. Usar a mesma fórmula em todos os vo…"
    },
    {
     "titulo": "Aproximações devem ser verificadas",
     "resumo": "Desprezar autoionização da água, atividade ou um termo pequeno pode simplificar o cálculo, mas a validade depende das concentrações e das constantes. Em ácidos polipróticos, etapas podem se sobrepor quando as constantes não estão suficientemente separadas. Indicadores precisam ter faixa de transição compatível com a região útil da curva. Soluções numéricas devem respeitar positividade, balanços e unidades, e uma res…"
    }
   ],
   "relacoes": [],
   "erroComum": "O pKa descreve o equilíbrio do ácido, enquanto o volume de equivalência depende dos mols iniciais e da concentração da base. Compare essas duas informações separadamente antes de atribuir todo deslocamento da curva à estequiometria."
  }
 },
 {
  "id": "t_251",
  "materia": "Química",
  "modulo": "Equilíbrio, cinética e eletroquímica",
  "nivel": "Avançado (ITA/IME)",
  "numero": 45,
  "titulo": "Cinética: ordem de reação e Arrhenius",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare ordens de reação e a dependência de k com a temperatura.",
   "ideia": "A ordem de reação é determinada experimentalmente e pode diferir de coeficientes estequiométricos. Arrhenius relaciona k com temperatura absoluta e energia de ativação.",
   "formula": "v=k[A]^n; k(T)/k(300)=exp[(E_a/R)(1/300−1/T)]",
   "hipoteses": "Exemplo hipotético: k(300 K)=0,1 nas unidades apropriadas à ordem; E_a=50 kJ/mol; leis comparadas em mesma unidade de velocidade.",
   "controles": [
    {
     "key": "order",
     "rotulo": "Ordem em A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Ordem zero"
      },
      {
       "value": "1",
       "rotulo": "Primeira ordem"
      },
      {
       "value": "2",
       "rotulo": "Segunda ordem"
      }
     ],
     "padrao": "1"
    },
    {
     "key": "a",
     "rotulo": "Concentração de A",
     "min": 0.1,
     "max": 3,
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
     },
     {
      "label": "Fator de v se [A] dobra",
      "value": 2,
      "unit": ""
     }
    ],
    "explanation": "Ordem 1: a dependência com concentração é [A]^1. Unidades de k mudam para que a velocidade mantenha unidade mol/(L·s)."
   },
   "desafio": {
    "question": "Se dobrar [A] quadruplica v com T fixa, a ordem em A é…",
    "options": [
     "0",
     "1",
     "2"
    ],
    "answer": 2,
    "explanation": "2ⁿ=4 implica n=2, no intervalo em que a lei é válida."
   }
  },
  "teoria": {
   "abertura": "Uma lei de velocidade relaciona a rapidez às concentrações e a uma constante cinética em condições definidas.",
   "objetivos": [
    "Determinar ordens a partir de razões experimentais",
    "Aplicar Arrhenius com unidades e hipóteses adequadas"
   ],
   "prerequisitos": [
    "t_225"
   ],
   "secoes": [
    {
     "titulo": "A lei de velocidade vem de evidência cinética",
     "resumo": "Uma lei de velocidade relaciona a rapidez às concentrações e a uma constante cinética em condições definidas. Os expoentes são ordens parciais e precisam ser obtidos experimentalmente ou derivados de um mecanismo justificado. Dobrar a concentração de um reagente pode dobrar, quadruplicar ou não alterar a velocidade, conforme a ordem. A ordem global é a soma dos expoentes na lei considerada, mas não corresponde neces…"
    },
    {
     "titulo": "Variações controladas revelam os expoentes",
     "resumo": "Ao comparar dois experimentos com temperatura constante e apenas uma concentração alterada, a razão entre velocidades permite inferir o expoente correspondente. A unidade de k depende da ordem global, porque a expressão precisa produzir unidades de concentração por tempo. Leis integradas descrevem a evolução temporal em condições específicas: primeira ordem apresenta decaimento exponencial e meia-vida independente d…"
    },
    {
     "titulo": "Arrhenius liga temperatura e constante cinética",
     "resumo": "A equação de Arrhenius descreve k por um fator pré-exponencial e uma dependência exponencial da energia de ativação dividida por RT. Temperatura deve ser absoluta, e energia de ativação e constante dos gases precisam usar unidades compatíveis. Um gráfico de ln k contra 1/T pode fornecer uma estimativa quando o mecanismo e os parâmetros permanecem adequadamente constantes. Aumentar temperatura não significa alterar a…"
    }
   ],
   "relacoes": [
    "k = A·exp(−Ea/RT)"
   ],
   "erroComum": "O mesmo número escrito para k não representa a mesma unidade em ordens diferentes. Derive as unidades pela lei de velocidade antes de comparar constantes; velocidade e concentração precisam resultar dimensionalmente compatíveis."
  }
 },
 {
  "id": "t_252",
  "materia": "Química",
  "modulo": "Equilíbrio, cinética e eletroquímica",
  "nivel": "Avançado (ITA/IME)",
  "numero": 46,
  "titulo": "Mecanismos de reação e catálise",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare perfis energéticos de rotas catalisada e não catalisada.",
   "ideia": "Um catalisador altera o caminho e reduz a barreira cinética, sem alterar energias dos estados inicial/final. Intermediários são mínimos locais; estados de transição são máximos.",
   "formula": "E_a=E_transição−E_reagentes; ΔH=E_produtos−E_reagentes",
   "hipoteses": "Perfil ilustrativo, não medição. Mesma reação com ΔH=−30 kJ/mol; barreira 80 sem catalisador e 45 com catalisador. Comparação de k supõe mesmo fator pré-exponencial.",
   "controles": [
    {
     "key": "cat",
     "rotulo": "Rota",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Não catalisada"
      },
      {
       "value": "1",
       "rotulo": "Catalisada"
      }
     ],
     "padrao": "0"
    },
    {
     "key": "t",
     "rotulo": "Temperatura",
     "min": 280,
     "max": 400,
     "passo": 10,
     "padrao": 300,
     "unidade": "K"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Energia de ativação",
      "value": 80,
      "unit": "kJ/mol"
     },
     {
      "label": "ΔH da reação",
      "value": -30,
      "unit": "kJ/mol"
     },
     {
      "label": "k_cat/k_sem (mesmo A)",
      "value": 1241430.318190631,
      "unit": ""
     }
    ],
    "explanation": "A catálise reduz a barreira nos dois sentidos e não muda K. O perfil é esquemático; o aumento de velocidade depende do mecanismo e do fator pré-exponencial."
   },
   "desafio": {
    "question": "Qual grandeza não muda por adicionar catalisador à mesma reação e temperatura?",
    "options": [
     "A constante de equilíbrio.",
     "A energia de ativação da rota.",
     "A velocidade de aproximação ao equilíbrio."
    ],
    "answer": 0,
    "explanation": "Catalisador muda cinética, não a diferença termodinâmica entre reagentes e produtos."
   }
  },
  "teoria": {
   "abertura": "Um mecanismo propõe uma sequência de etapas elementares cuja soma produz a transformação global.",
   "objetivos": [
    "Distinguir intermediário, catalisador e etapa elementar",
    "Relacionar mecanismos à lei de velocidade sem inferências automáticas"
   ],
   "prerequisitos": [
    "t_251"
   ],
   "secoes": [
    {
     "titulo": "A equação global pode esconder várias etapas",
     "resumo": "Um mecanismo propõe uma sequência de etapas elementares cuja soma produz a transformação global. Intermediários são formados em uma etapa e consumidos em outra, cancelando-se no balanço final. Catalisadores participam e são regenerados no ciclo ideal. A molecularidade descreve quantas entidades participam de uma etapa elementar, enquanto a ordem se refere à dependência cinética observada. Confundir esses conceitos l…"
    },
    {
     "titulo": "A etapa mais influente depende das hipóteses",
     "resumo": "Uma etapa lenta pode controlar fortemente a velocidade, mas escrever sua lei exige considerar como se formam os intermediários que nela aparecem. Aproximações de pré-equilíbrio ou estado estacionário podem relacionar essas concentrações às espécies observáveis. A lei resultante pode ter expoentes que não coincidem com a estequiometria global. Um mecanismo compatível precisa explicar tanto o balanço de átomos e carga…"
    },
    {
     "titulo": "Catálise altera barreiras sem mudar os estados finais",
     "resumo": "Um caminho catalisado pode dividir a transformação em etapas com barreiras menores. O catalisador não muda a diferença de energia livre entre os mesmos estados inicial e final nem a constante de equilíbrio na mesma temperatura. Catálise heterogênea envolve adsorção, reação superficial e dessorção, e pode sofrer limitações de difusão ou desativação. Em enzimas, saturação e especificidade acrescentam características p…"
    }
   ],
   "relacoes": [],
   "erroComum": "A coordenada de reação organiza estados ao longo de uma rota conceitual. Distâncias horizontais no desenho não fornecem duração de etapas; não interprete um pico mais à direita como uma reação obrigatoriamente mais lenta."
  }
 },
 {
  "id": "t_253",
  "materia": "Química",
  "modulo": "Equilíbrio, cinética e eletroquímica",
  "nivel": "Avançado (ITA/IME)",
  "numero": 47,
  "titulo": "Equação de Nernst e eletroquímica avançada",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Calcule o potencial não padrão da pilha de Daniell.",
   "ideia": "Nernst relaciona potencial com quociente de reação. Para Zn+Cu²⁺→Zn²⁺+Cu, sólidos puros não entram em Q; dois elétrons são transferidos.",
   "formula": "E=E°−(RT/2F)ln([Zn²⁺]/[Cu²⁺])",
   "hipoteses": "E°≈1,10 V; concentrações em lugar de atividades, sólidos puros, sem perdas ôhmicas. Dependência de E° com T negligenciada na faixa.",
   "controles": [
    {
     "key": "lz",
     "rotulo": "log₁₀ [Zn²⁺]",
     "min": -4,
     "max": 0,
     "passo": 0.5,
     "padrao": -1,
     "unidade": ""
    },
    {
     "key": "lc",
     "rotulo": "log₁₀ [Cu²⁺]",
     "min": -4,
     "max": 0,
     "passo": 0.5,
     "padrao": -1,
     "unidade": ""
    },
    {
     "key": "t",
     "rotulo": "Temperatura",
     "min": 280,
     "max": 330,
     "passo": 5,
     "padrao": 300,
     "unidade": "K"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Potencial E",
      "value": 1.1,
      "unit": "V"
     },
     {
      "label": "Quociente Q",
      "value": 1,
      "unit": ""
     },
     {
      "label": "ΔG para reação escrita",
      "value": -212.26773066400003,
      "unit": "kJ/mol"
     }
    ],
    "explanation": "Aumentar [Zn²⁺]/[Cu²⁺] reduz o potencial da reação escrita. Concentrações iguais produzem Q=1 e E=E°."
   },
   "desafio": {
    "question": "Na pilha de Daniell, aumentar Q mantendo T fixa faz E…",
    "options": [
     "Aumentar sempre.",
     "Diminuir.",
     "Ficar independente de Q."
    ],
    "answer": 1,
    "explanation": "O termo −(RT/nF)lnQ torna-se mais negativo."
   }
  },
  "teoria": {
   "abertura": "O potencial de uma célula eletroquímica expressa uma força motriz por unidade de carga e varia conforme a composição.",
   "objetivos": [
    "Aplicar Nernst com Q e número de elétrons coerentes",
    "Relacionar potencial, energia livre e equilíbrio"
   ],
   "prerequisitos": [
    "t_229",
    "t_246"
   ],
   "secoes": [
    {
     "titulo": "O potencial depende da composição",
     "resumo": "O potencial de uma célula eletroquímica expressa uma força motriz por unidade de carga e varia conforme a composição. A equação de Nernst relaciona E ao potencial padrão E° e ao quociente reacional Q. A quantidade de elétrons n vem da reação redox global balanceada. Q deve ser montado com atividades das espécies participantes; sólidos puros e líquidos puros aparecem com atividade unitária na convenção usual. Trocar …"
    },
    {
     "titulo": "Energia livre conecta eletricidade e equilíbrio",
     "resumo": "A relação ΔG=−nFE mostra que um potencial positivo para a direção escrita corresponde a variação negativa de energia livre em condições apropriadas. No equilíbrio, a força motriz é nula e Q=K. Combinando essas relações, o potencial padrão informa a constante de equilíbrio na temperatura considerada. Multiplicar a equação por um fator multiplica n e ΔG°, mas não E°. Essa diferença entre grandezas extensivas e intensi…"
    },
    {
     "titulo": "Concentração é aproximação de atividade",
     "resumo": "A forma numérica de Nernst com logaritmo decimal depende da temperatura, frequentemente fixada em 25 °C nos exercícios. Usar seu coeficiente em outra temperatura sem ajuste é incorreto. Em soluções concentradas, atividades podem diferir bastante das concentrações. A tensão medida sob corrente também pode envolver resistência interna e sobretensões, não descritas pelo potencial de equilíbrio simples. Ao interpretar u…"
    }
   ],
   "relacoes": [
    "E = E° − (RT/nF) ln Q"
   ],
   "erroComum": "Zn(s) e Cu(s) não entram como concentrações variáveis no Q adotado. Leia a equação e as fases antes de montar o quociente; modificar arbitrariamente a massa de sólido não equivale a multiplicar Q."
  }
 },
 {
  "id": "t_254",
  "materia": "Química",
  "modulo": "Equilíbrio, cinética e eletroquímica",
  "nivel": "Avançado (ITA/IME)",
  "numero": 48,
  "titulo": "Eletrólise quantitativa e células de concentração",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare deposição por carga e tensão de uma célula de concentração de cobre.",
   "ideia": "Faraday quantifica massa depositada por corrente. Numa célula Cu²⁺/Cu com atividades distintas, o gradiente de concentração gera tensão, com redução favorecida no lado mais concentrado.",
   "formula": "m=MI t/(2F); E=(RT/2F)ln(c_alta/c_baixa)",
   "hipoteses": "25 °C, Cu²⁺/Cu, eficiência 100%, atividades aproximadas por concentrações. São duas relações comparadas; o modelo não afirma que a corrente ajustada surge espontaneamente dessa célula.",
   "controles": [
    {
     "key": "ratio",
     "rotulo": "Razão c_alta/c_baixa",
     "min": 1,
     "max": 100,
     "passo": 1,
     "padrao": 10,
     "unidade": ""
    },
    {
     "key": "i",
     "rotulo": "Corrente externa imposta",
     "min": 0,
     "max": 2,
     "passo": 0.1,
     "padrao": 1,
     "unidade": "A"
    },
    {
     "key": "t",
     "rotulo": "Tempo de eletrólise",
     "min": 0,
     "max": 60,
     "passo": 1,
     "padrao": 10,
     "unidade": "min"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Tensão da célula de concentração",
      "value": 0.029579674842860754,
      "unit": "V"
     },
     {
      "label": "Deposição com fonte externa",
      "value": 0.19758236387982908,
      "unit": "g"
     },
     {
      "label": "Carga transferida",
      "value": 600,
      "unit": "C"
     }
    ],
    "explanation": "E cresce logaritmicamente com a razão de atividades; razão 1 implica E=0. A massa depositada na experiência de eletrólise cresce com a carga, não com a razão isoladamente."
   },
   "desafio": {
    "question": "Dois eletrodos de cobre com concentrações de Cu²⁺ iguais geram qual tensão ideal entre si?",
    "options": [
     "1,10 V",
     "Sempre negativa",
     "Zero"
    ],
    "answer": 2,
    "explanation": "Na célula de concentração, ln(c_alta/c_baixa)=ln1=0."
   }
  },
  "teoria": {
   "abertura": "Uma corrente elétrica mede carga por tempo, mas nem toda carga precisa produzir o composto desejado.",
   "objetivos": [
    "Calcular produto eletrolítico considerando eficiência",
    "Explicar a força motriz de células de concentração"
   ],
   "prerequisitos": [
    "t_230",
    "t_253"
   ],
   "secoes": [
    {
     "titulo": "Carga transferida e reação útil podem diferir",
     "resumo": "Uma corrente elétrica mede carga por tempo, mas nem toda carga precisa produzir o composto desejado. Reações paralelas, passivação e limitações de transporte podem reduzir a eficiência de corrente. Para calcular massa depositada, identifique a semirreação, o número de elétrons por unidade de produto e a carga efetiva usada nessa reação. Se a corrente variar, a carga é a área sob o gráfico de corrente pelo tempo, e n…"
    },
    {
     "titulo": "Concentrações diferentes podem sustentar uma célula",
     "resumo": "Uma célula de concentração pode usar eletrodos do mesmo material em ambientes com atividades diferentes. A força motriz decorre da tendência de reduzir essa diferença de potencial químico, e o potencial padrão global pode ser nulo para a combinação simétrica ideal. A equação de Nernst determina a tensão a partir da razão de atividades apropriada. A direção espontânea precisa ser deduzida com a reação escrita, evitan…"
    },
    {
     "titulo": "Separar hipóteses melhora a interpretação",
     "resumo": "Em cálculos de eletrólise, densidade e área podem ser necessárias para transformar massa em espessura de uma camada, assumindo deposição uniforme. Em células de concentração, potenciais de junção e não idealidade podem modificar medidas reais. Eficiência de corrente, rendimento de recuperação e pureza do produto descrevem perdas diferentes e não devem ser confundidos. Toda conversão deve conservar unidades: amperes …"
    }
   ],
   "relacoes": [
    "Q = ∫I(t)dt; n(produto) = ηQ/(zF)"
   ],
   "erroComum": "Conhecer a tensão ideal da célula não determina a corrente de um circuito real. Resistências e outros fatores seriam necessários; neste Lab a corrente é um parâmetro externo de uma experiência de eletrólise separada."
  }
 }
]
```
