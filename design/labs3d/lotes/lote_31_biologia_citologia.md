# Lote 31 de 43: Biologia, Citologia

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (6):
- `t_260`: Origem da vida e níveis de organização
- `t_261`: Composição química da célula
- `t_262`: Membrana plasmática e transporte (já tem cena 3D: refaça mais densa)
- `t_263`: Organelas celulares (já tem cena 3D: refaça mais densa)
- `t_264`: Núcleo, cromossomos e ciclo celular (já tem cena 3D: refaça mais densa)
- `t_265`: Mitose e meiose

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_31_biologia_citologia.js` (as cenas 3D);
2. ```json com o arquivo `lote_31_biologia_citologia.json` (o conteúdo de apoio).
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
  "id": "t_260",
  "materia": "Biologia",
  "modulo": "Citologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 1,
  "titulo": "Origem da vida e níveis de organização",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare níveis de organização e o que experimentos sobre a origem da vida investigam.",
   "ideia": "Níveis biológicos organizam fenômenos de moléculas a biosfera. Evidências de síntese abiótica de moléculas não equivalem à criação de vida completa. Biogênese descreve a origem de organismos em condições observadas, sem resolver por si só a origem primordial.",
   "formula": "Molécula → organela → célula → organismo → população → ecossistema",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Moléculas prebióticas"
      },
      {
       "value": "1",
       "rotulo": "Protocélula hipotética"
      },
      {
       "value": "2",
       "rotulo": "Célula"
      },
      {
       "value": "3",
       "rotulo": "Organismo"
      },
      {
       "value": "4",
       "rotulo": "Ecossistema"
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
       "rotulo": "Moléculas prebióticas"
      },
      {
       "value": "1",
       "rotulo": "Protocélula hipotética"
      },
      {
       "value": "2",
       "rotulo": "Célula"
      },
      {
       "value": "3",
       "rotulo": "Organismo"
      },
      {
       "value": "4",
       "rotulo": "Ecossistema"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Moléculas prebióticas",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Protocélula hipotética",
      "unit": ""
     }
    ],
    "explanation": "Experimentos do tipo Miller investigam possibilidades químicas em atmosferas modeladas. Membranas simples ajudam a investigar separação entre meio interno e externo.",
    "table": {
     "columns": [
      "Característica",
      "Moléculas prebióticas",
      "Protocélula hipotética"
     ],
     "rows": [
      [
       "Escala",
       "Molecular",
       "Compartimento"
      ],
      [
       "Exemplo",
       "Síntese abiótica de compostos orgânicos",
       "Vesícula lipídica com moléculas"
      ],
      [
       "Questão investigável",
       "Quais moléculas podem surgir sob certas condições?",
       "Compartimentalização e retenção"
      ],
      [
       "Limite da inferência",
       "Não demonstra uma célula viva completa",
       "Não equivale a organismo moderno"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Obter aminoácidos em condições abióticas demonstra diretamente…",
    "options": [
     "Produção de moléculas orgânicas nessas condições.",
     "Criação de todos os seres vivos atuais.",
     "Formação garantida de célula completa."
    ],
    "answer": 0,
    "explanation": "O resultado sustenta uma etapa química possível, com escopo mais restrito que a origem completa da vida."
   }
  },
  "teoria": {
   "abertura": "A vida é estudada em níveis que vão de moléculas e células a organismos, populações e ecossistemas.",
   "objetivos": [
    "Distinguir níveis de organização e propriedades emergentes",
    "Avaliar evidências sobre origem da vida sem ampliar indevidamente conclusões"
   ],
   "prerequisitos": [
    "t_242"
   ],
   "secoes": [
    {
     "titulo": "A organização biológica conecta diferentes escalas",
     "resumo": "A vida é estudada em níveis que vão de moléculas e células a organismos, populações e ecossistemas. Cada nível permite formular perguntas diferentes e pode apresentar propriedades que dependem da interação entre suas partes. Uma molécula participa de processos vitais sem ser, por si, um organismo. A célula reúne compartimentalização, metabolismo e informação hereditária de maneira integrada. Reconhecer essas escalas…"
    },
    {
     "titulo": "Investigar a origem exige separar hipóteses e evidências",
     "resumo": "Experimentos de síntese abiótica e formação de vesículas mostram que certas etapas químicas e de compartimentalização podem ocorrer em condições específicas. Isso não equivale a produzir toda a primeira forma de vida. Hipóteses sobre a origem discutem fontes de energia, ambientes, moléculas capazes de armazenar informação e mecanismos de reprodução. A biogênese observada em condições atuais não resolve, por si, quai…"
    },
    {
     "titulo": "Uma reconstrução histórica permanece limitada pelos dados",
     "resumo": "A atmosfera e os ambientes antigos não são conhecidos em todos os detalhes, e diferentes cenários podem explicar etapas complementares. Uma hipótese científica precisa produzir consequências investigáveis e ser compatível com evidências químicas, geológicas e biológicas. A presença de moléculas orgânicas em meteoritos não demonstra a existência de organismos extraterrestres. O raciocínio correto distingue o que foi …"
    }
   ],
   "relacoes": [],
   "erroComum": "Encontrar um componente associado à vida não demonstra todas as propriedades de uma célula. Declare o que foi observado e quais funções ainda não foram investigadas antes de ampliar a conclusão do experimento."
  }
 },
 {
  "id": "t_261",
  "materia": "Biologia",
  "modulo": "Citologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 2,
  "titulo": "Composição química da célula",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Relacione componentes celulares a suas funções e propriedades químicas.",
   "ideia": "Água, sais, carboidratos, lipídios, proteínas e ácidos nucleicos têm propriedades distintas. Estrutura, distribuição de cargas e conectividade determinam funções; nenhum componente explica sozinho a célula.",
   "formula": "Estrutura molecular e interação com água → função celular",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Água"
      },
      {
       "value": "1",
       "rotulo": "Íons"
      },
      {
       "value": "2",
       "rotulo": "Carboidratos"
      },
      {
       "value": "3",
       "rotulo": "Lipídios"
      },
      {
       "value": "4",
       "rotulo": "Proteínas"
      },
      {
       "value": "5",
       "rotulo": "Ácidos nucleicos"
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
       "rotulo": "Água"
      },
      {
       "value": "1",
       "rotulo": "Íons"
      },
      {
       "value": "2",
       "rotulo": "Carboidratos"
      },
      {
       "value": "3",
       "rotulo": "Lipídios"
      },
      {
       "value": "4",
       "rotulo": "Proteínas"
      },
      {
       "value": "5",
       "rotulo": "Ácidos nucleicos"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Água",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Íons",
      "unit": ""
     }
    ],
    "explanation": "Ligações de hidrogênio contribuem para propriedades térmicas e coesão. Na⁺, K⁺ e Ca²⁺ participam de gradientes e sinais distintos.",
    "table": {
     "columns": [
      "Característica",
      "Água",
      "Íons"
     ],
     "rows": [
      [
       "Característica",
       "Molécula polar e solvente",
       "Espécies com carga"
      ],
      [
       "Função exemplar",
       "Meio de reações e transporte",
       "Gradientes, sinalização e cofatores"
      ],
      [
       "Localização/processo",
       "Citosol e fluidos",
       "Membranas e soluções"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual componente forma a base estrutural anfipática da bicamada?",
    "options": [
     "Glicogênio",
     "Fosfolipídios",
     "Íons sódio isolados"
    ],
    "answer": 1,
    "explanation": "Cabeças polares e caudas apolares organizam-se em bicamada em meio aquoso."
   }
  },
  "teoria": {
   "abertura": "A composição química celular inclui água, sais minerais, carboidratos, lipídios, proteínas e ácidos nucleicos em proporções variáveis.",
   "objetivos": [
    "Relacionar classes de biomoléculas às funções celulares",
    "Interpretar composição considerando tecido e base de medida"
   ],
   "prerequisitos": [
    "t_242"
   ],
   "secoes": [
    {
     "titulo": "A célula reúne água, íons e moléculas orgânicas",
     "resumo": "A composição química celular inclui água, sais minerais, carboidratos, lipídios, proteínas e ácidos nucleicos em proporções variáveis. A água funciona como meio de muitas reações e participa diretamente de processos como hidrólise. Íons contribuem para gradientes elétricos, equilíbrio osmótico e atividade de proteínas. As classes orgânicas não possuem funções exclusivas: carboidratos podem armazenar energia ou compo…"
    },
    {
     "titulo": "Estrutura molecular permite organização celular",
     "resumo": "Fosfolipídios possuem regiões com afinidades diferentes por água e podem formar bicamadas. Proteínas dependem de sequência e conformação para interagir com outras moléculas, e alterações de ambiente podem modificar sua atividade. Ácidos nucleicos são cadeias de nucleotídeos e armazenam ou participam da expressão de informação. Essas moléculas se associam em estruturas funcionais; uma membrana, por exemplo, não é ape…"
    },
    {
     "titulo": "Proporções e funções dependem do contexto",
     "resumo": "Células de tecidos diferentes e organismos distintos podem ter composições muito diferentes. Uma célula de reserva lipídica e uma fibra muscular não apresentam a mesma distribuição de moléculas. O percentual de água também varia com tecido, condição e estágio de desenvolvimento. Ao interpretar uma tabela de composição, confira se as porcentagens se referem à massa úmida ou seca. Não é correto somar valores de bases …"
    }
   ],
   "relacoes": [],
   "erroComum": "Proteínas podem exercer papéis diferentes, e lipídios também não servem apenas como reserva. Compare exemplos e relações estruturais antes de associar uma classe inteira a uma função única e invariável em toda célula."
  }
 },
 {
  "id": "t_262",
  "materia": "Biologia",
  "modulo": "Citologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 3,
  "titulo": "Membrana plasmática e transporte",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Altere gradientes e permeabilidade para observar transporte pela membrana.",
   "ideia": "Difusão líquida acompanha gradiente químico; osmose depende de diferença de potencial da água. Transporte ativo pode se opor ao gradiente usando energia. Modelo simplificado separa direção e permeabilidade.",
   "formula": "Fluxo difusivo proporcional a P(C_ext−C_int)",
   "hipoteses": "Fluxos em unidades relativas, membrana ideal de área fixa. Para osmose, soluto é impermeante e pressões são iguais. Não representa previsão clínica de volume celular.",
   "controles": [
    {
     "key": "ext",
     "rotulo": "Soluto externo",
     "min": 0,
     "max": 10,
     "passo": 0.5,
     "padrao": 2,
     "unidade": "un. de concentração"
    },
    {
     "key": "inside",
     "rotulo": "Soluto interno",
     "min": 0,
     "max": 10,
     "passo": 0.5,
     "padrao": 5,
     "unidade": "un. de concentração"
    },
    {
     "key": "perm",
     "rotulo": "Permeabilidade relativa",
     "min": 0,
     "max": 1,
     "passo": 0.1,
     "padrao": 0.5,
     "unidade": ""
    },
    {
     "key": "mode",
     "rotulo": "Mecanismo",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Difusão do soluto"
      },
      {
       "value": "1",
       "rotulo": "Osmose (água)"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Fluxo líquido relativo",
      "value": -1.5,
      "unit": "positivo = entrada"
     },
     {
      "label": "Direção",
      "value": "Para fora",
      "unit": ""
     }
    ],
    "explanation": "O soluto difunde do meio de maior concentração para o menor; reduzir a permeabilidade reduz a velocidade, não inverte o gradiente.",
    "bars": [
     {
      "label": "Concentração externa",
      "value": 2,
      "unit": "unidades"
     },
     {
      "label": "Concentração interna",
      "value": 5,
      "unit": "unidades"
     }
    ]
   },
   "desafio": {
    "question": "Com pressões iguais e soluto impermeante, água tende a se deslocar para…",
    "options": [
     "O lado sempre externo.",
     "O lado de menor concentração de soluto.",
     "O lado de maior concentração efetiva de soluto."
    ],
    "answer": 2,
    "explanation": "No modelo osmótico, esse lado tem menor potencial químico da água."
   }
  },
  "teoria": {
   "abertura": "A membrana plasmática delimita a célula e regula trocas com o meio.",
   "objetivos": [
    "Distinguir difusão, osmose e transporte ativo",
    "Relacionar permeabilidade e gradiente à direção do fluxo"
   ],
   "prerequisitos": [
    "t_261"
   ],
   "secoes": [
    {
     "titulo": "A membrana é uma fronteira seletiva",
     "resumo": "A membrana plasmática delimita a célula e regula trocas com o meio. Sua bicamada lipídica apresenta um interior hidrofóbico que dificulta a passagem de muitos íons e moléculas polares, enquanto proteínas oferecem caminhos seletivos e mecanismos de transporte. O modelo de mosaico fluido descreve mobilidade e diversidade dos componentes, sem pressupor que todos se movam livremente ou sejam distribuídos de forma simétr…"
    },
    {
     "titulo": "Gradientes orientam fluxos passivos e ativos",
     "resumo": "Difusão simples e facilitada ocorrem a favor do gradiente relevante, sem acoplamento direto obrigatório à hidrólise de ATP. Para íons, o gradiente eletroquímico inclui diferença de concentração e de potencial elétrico. Transporte ativo pode mover uma substância contra esse gradiente usando energia diretamente ou acoplada ao movimento de outra espécie. Osmose descreve o fluxo de água associado a diferenças de potenci…"
    },
    {
     "titulo": "Direção do fluxo exige hipóteses explícitas",
     "resumo": "Comparar apenas concentrações totais de solutos pode falhar quando alguns atravessam a membrana. Tonicidade depende do efeito de solutos efetivamente não permeantes sobre o volume celular, enquanto osmolaridade conta partículas por volume. Células vegetais podem desenvolver pressão de turgor devido à parede, alterando o equilíbrio. Um modelo de fluxo proporcional à diferença de concentração é uma aproximação para de…"
    }
   ],
   "relacoes": [
    "J ≈ P(Cext − Cint)"
   ],
   "erroComum": "Um resultado de fluxo líquido zero pode indicar compensação entre movimentos opostos, não imobilidade de todas as partículas. Leia também permeabilidade e gradiente para distinguir equilíbrio de uma barreira fechada no modelo."
  }
 },
 {
  "id": "t_263",
  "materia": "Biologia",
  "modulo": "Citologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 4,
  "titulo": "Organelas celulares",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Compare organelas pela estrutura, função e destino dos produtos.",
   "ideia": "Células eucarióticas compartimentalizam processos. Proteínas secretadas passam tipicamente por ribossomos no RER, vesículas e Golgi; mitocôndrias e cloroplastos têm funções energéticas específicas.",
   "formula": "Compartimento → processo → produto/destino",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Ribossomo"
      },
      {
       "value": "1",
       "rotulo": "Retículo rugoso"
      },
      {
       "value": "2",
       "rotulo": "Complexo de Golgi"
      },
      {
       "value": "3",
       "rotulo": "Mitocôndria"
      },
      {
       "value": "4",
       "rotulo": "Cloroplasto"
      },
      {
       "value": "5",
       "rotulo": "Lisossomo"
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
       "rotulo": "Ribossomo"
      },
      {
       "value": "1",
       "rotulo": "Retículo rugoso"
      },
      {
       "value": "2",
       "rotulo": "Complexo de Golgi"
      },
      {
       "value": "3",
       "rotulo": "Mitocôndria"
      },
      {
       "value": "4",
       "rotulo": "Cloroplasto"
      },
      {
       "value": "5",
       "rotulo": "Lisossomo"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Ribossomo",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Retículo rugoso",
      "unit": ""
     }
    ],
    "explanation": "Ribossomos livres ou associados ao RER sintetizam proteínas com destinos diferentes. O peptídeo sinal pode direcionar a proteína nascente ao retículo.",
    "table": {
     "columns": [
      "Característica",
      "Ribossomo",
      "Retículo rugoso"
     ],
     "rows": [
      [
       "Estrutura",
       "RNA e proteínas; sem membrana",
       "Membranas com ribossomos"
      ],
      [
       "Processo central",
       "Tradução",
       "Síntese/processamento inicial"
      ],
      [
       "Produto/destino",
       "Polipeptídio",
       "Proteínas secretadas ou de membrana"
      ],
      [
       "Presença típica",
       "Procariontes e eucariontes",
       "Eucariontes"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual sequência é típica de uma proteína destinada à secreção?",
    "options": [
     "RER → Golgi → vesícula → exterior.",
     "Núcleo → mitocôndria → DNA.",
     "Lisossomo → cromossomo → parede."
    ],
    "answer": 0,
    "explanation": "O sistema de endomembranas organiza processamento e secreção."
   }
  },
  "teoria": {
   "abertura": "Células eucarióticas possuem organelas e compartimentos que separam reações e criam ambientes internos diferentes.",
   "objetivos": [
    "Relacionar organelas a processos integrados",
    "Explicar endereçamento proteico e evidências de endossimbiose"
   ],
   "prerequisitos": [
    "t_261",
    "t_262"
   ],
   "secoes": [
    {
     "titulo": "Compartimentos permitem especialização",
     "resumo": "Células eucarióticas possuem organelas e compartimentos que separam reações e criam ambientes internos diferentes. O citosol abriga muitas transformações metabólicas e não é apenas um líquido de preenchimento. Ribossomos sintetizam proteínas; retículo endoplasmático e complexo golgiense participam da produção, modificação e distribuição de moléculas. Lisossomos atuam na degradação intracelular em condições apropriad…"
    },
    {
     "titulo": "Destino das proteínas depende de sinais",
     "resumo": "Proteínas destinadas à secreção ou a certos compartimentos seguem vias de endereçamento específicas. A síntese associada ao retículo, o transporte em vesículas e as modificações no Golgi contribuem para esse percurso. Outras proteínas permanecem no citosol ou são direcionadas a núcleo, mitocôndrias e outros locais. Não é correto afirmar que todo ribossomo produz sempre um tipo fixo de proteína por estar livre ou ass…"
    },
    {
     "titulo": "Energia e estrutura têm histórias evolutivas",
     "resumo": "Mitocôndrias e cloroplastos possuem características compatíveis com origem endossimbiótica, como material genético próprio e sistemas de expressão relacionados aos bacterianos. Isso não significa independência completa da célula, pois muitos genes e proteínas necessários estão no núcleo ou são importados. O citoesqueleto organiza forma, transporte e movimentos, além de participar da divisão. Células de diferentes te…"
    }
   ],
   "relacoes": [],
   "erroComum": "Modificar e encaminhar proteínas não é o mesmo que montar a cadeia de aminoácidos. Diferencie a função dos ribossomos da atuação do Golgi, para não transformar toda etapa de processamento em síntese proteica."
  }
 },
 {
  "id": "t_264",
  "materia": "Biologia",
  "modulo": "Citologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 5,
  "titulo": "Núcleo, cromossomos e ciclo celular",
  "cena3dAtual": true,
  "lab": {
   "objetivo": "Acompanhe cromossomos, cromátides e quantidade de DNA no ciclo celular.",
   "ideia": "A duplicação em S aumenta DNA e cromátides, mas não o número de cromossomos contado por centrômeros. A segregação na anáfase separa cromátides, que passam a ser cromossomos.",
   "formula": "G1: 2n e 2C; G2: 2n e 4C; após mitose: 2n e 2C por célula",
   "hipoteses": "Célula diploide sem alterações cromossômicas. Na anáfase a contagem é da célula ainda não dividida, não de cada polo.",
   "controles": [
    {
     "key": "n",
     "rotulo": "Número haploide n",
     "min": 1,
     "max": 12,
     "passo": 1,
     "padrao": 3,
     "unidade": ""
    },
    {
     "key": "phase",
     "rotulo": "Etapa",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "G1"
      },
      {
       "value": "1",
       "rotulo": "G2 / metáfase"
      },
      {
       "value": "2",
       "rotulo": "Anáfase antes de citocinese"
      },
      {
       "value": "3",
       "rotulo": "Cada célula filha"
      }
     ],
     "padrao": "0"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Cromossomos por célula contada",
      "value": 6,
      "unit": ""
     },
     {
      "label": "Moléculas de DNA",
      "value": 6,
      "unit": ""
     },
     {
      "label": "Conteúdo de DNA",
      "value": 2,
      "unit": "C"
     }
    ],
    "explanation": "Cromossomos não duplicados contêm uma molécula de DNA por cromossomo.",
    "table": {
     "columns": [
      "Critério",
      "Contagem"
     ],
     "rows": [
      [
       "Centrômeros",
       6
      ],
      [
       "Moléculas de DNA",
       6
      ],
      [
       "Referência da contagem",
       "Uma célula"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Após a fase S, antes da separação de cromátides, o número de cromossomos…",
    "options": [
     "Dobra obrigatoriamente.",
     "Mantém-se, embora o DNA duplique.",
     "Cai à metade."
    ],
    "answer": 1,
    "explanation": "Cromossomos são contados por centrômeros; replicação gera cromátides irmãs."
   }
  },
  "teoria": {
   "abertura": "No núcleo eucariótico, o DNA associa-se a proteínas e forma cromatina.",
   "objetivos": [
    "Distinguir cromossomos, cromátides e quantidade de DNA",
    "Relacionar fases do ciclo à replicação e segregação"
   ],
   "prerequisitos": [
    "t_263"
   ],
   "secoes": [
    {
     "titulo": "Cromossomos são DNA organizado com proteínas",
     "resumo": "No núcleo eucariótico, o DNA associa-se a proteínas e forma cromatina. O grau de compactação varia conforme atividade e etapa do ciclo celular. Um cromossomo não existe apenas quando aparece condensado em forma de bastão durante a divisão. Após a replicação, cada cromossomo possui duas cromátides irmãs unidas até a separação. Contar cromossomos depende do critério de centrômeros, enquanto contar moléculas de DNA exi…"
    },
    {
     "titulo": "O ciclo alterna crescimento, cópia e divisão",
     "resumo": "A intérfase inclui G1, S e G2. Em S, o DNA é replicado; em outras etapas, a célula cresce, regula sua atividade e prepara componentes necessários. A fase de divisão envolve segregação do material genético e, frequentemente, citocinese. Pontos de controle verificam condições como integridade do DNA e ligação adequada ao fuso. A progressão não é um relógio idêntico em todos os tecidos: células podem permanecer fora do…"
    },
    {
     "titulo": "Quantidade de DNA não é sinônimo de ploidia",
     "resumo": "Uma célula diploide continua diploide depois de replicar o DNA, porque não ganhou novos conjuntos de cromossomos homólogos independentes. Sua quantidade de DNA dobrou, mas cada cromossomo passou a ter cromátides irmãs. Cromossomos homólogos carregam conjuntos correspondentes de genes, enquanto cromátides irmãs resultam da cópia de um cromossomo. Separar esses conceitos é essencial para interpretar gráficos do ciclo.…"
    }
   ],
   "relacoes": [],
   "erroComum": "Na anáfase, contar a célula inteira e contar um polo produz respostas diferentes. Declare a unidade observada antes de comparar valores com uma célula filha; números sem essa referência podem parecer contraditórios."
  }
 },
 {
  "id": "t_265",
  "materia": "Biologia",
  "modulo": "Citologia",
  "nivel": "Básico (Ensino Médio)",
  "numero": 6,
  "titulo": "Mitose e meiose",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare produtos de mitose, meiose I e meiose II.",
   "ideia": "Mitose conserva ploidia; meiose I separa homólogos e reduz ploidia; meiose II separa cromátides. Uma replicação antecede as duas divisões meióticas.",
   "formula": "Mitose: 2n→2n; meiose: 2n→n",
   "hipoteses": "Célula inicial diploide; produtos simétricos no modelo de contagem, diferente da citocinese desigual da ovogênese.",
   "controles": [
    {
     "key": "n",
     "rotulo": "Número haploide n",
     "min": 1,
     "max": 12,
     "passo": 1,
     "padrao": 3,
     "unidade": ""
    },
    {
     "key": "step",
     "rotulo": "Processo/etapa",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Após mitose"
      },
      {
       "value": "1",
       "rotulo": "Após meiose I"
      },
      {
       "value": "2",
       "rotulo": "Após meiose II"
      }
     ],
     "padrao": "2"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Células resultantes",
      "value": 4,
      "unit": ""
     },
     {
      "label": "Cromossomos por célula",
      "value": 3,
      "unit": ""
     },
     {
      "label": "DNA por célula",
      "value": 1,
      "unit": "C"
     }
    ],
    "explanation": "Quatro produtos haploides possuem cromossomos não duplicados; recombinação e segregação podem gerar diversidade.",
    "table": {
     "columns": [
      "Propriedade",
      "Resultado"
     ],
     "rows": [
      [
       "Ploidia",
       "n"
      ],
      [
       "Cromátides por cromossomo",
       1
      ],
      [
       "Divisões concluídas",
       2
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual evento caracteriza a divisão reducional da meiose?",
    "options": [
     "Separação de cromátides na meiose II.",
     "Duplicação do DNA em S.",
     "Separação de cromossomos homólogos na meiose I."
    ],
    "answer": 2,
    "explanation": "A separação de homólogos reduz de dois conjuntos para um por célula."
   }
  },
  "teoria": {
   "abertura": "Na mitose, cromossomos replicados são organizados e suas cromátides irmãs são separadas para núcleos filhos.",
   "objetivos": [
    "Comparar mitose e meiose pela estrutura separada",
    "Acompanhar ploidia e quantidade de DNA em cada divisão"
   ],
   "prerequisitos": [
    "t_264"
   ],
   "secoes": [
    {
     "titulo": "Mitose conserva conjuntos cromossômicos",
     "resumo": "Na mitose, cromossomos replicados são organizados e suas cromátides irmãs são separadas para núcleos filhos. Em condições usuais, cada núcleo recebe um conjunto equivalente ao da célula antes da replicação, preservando a ploidia. A citocinese divide o citoplasma e pode ocorrer de modo diferente em células animais e vegetais. Mitose participa de crescimento, renovação e reprodução assexuada, mas não deve ser confundi…"
    },
    {
     "titulo": "Meiose combina redução e recombinação",
     "resumo": "A meiose envolve uma replicação do DNA seguida de duas divisões. Na primeira, homólogos se emparelham e podem trocar segmentos por recombinação; depois, os homólogos são separados. Na segunda divisão, separam-se cromátides irmãs. A segregação independente de pares e o crossing-over contribuem para diversidade genética. O resultado típico reduz a ploidia, mas a utilização das células resultantes depende do ciclo de v…"
    },
    {
     "titulo": "Eventos semelhantes precisam ser localizados corretamente",
     "resumo": "A separação de homólogos ocorre na meiose I, enquanto a de cromátides ocorre na mitose e na meiose II. Não há nova fase S entre as duas divisões meióticas. A quantidade de DNA e o número de cromossomos devem ser acompanhados em cada etapa, observando o que está sendo contado. Falhas de segregação podem gerar células com números cromossômicos alterados. Diagramas simplificados mostram poucos cromossomos para facilita…"
    }
   ],
   "relacoes": [],
   "erroComum": "Um cromossomo com duas cromátides não transforma uma célula haploide em diploide. Ploidia conta conjuntos de homólogos; duplicação descreve o estado de cada cromossomo. Verifique essas duas propriedades separadamente."
  }
 }
]
```
