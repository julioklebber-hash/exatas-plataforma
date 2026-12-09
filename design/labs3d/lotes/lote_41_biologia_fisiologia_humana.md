# Lote 41 de 43: Biologia, Fisiologia humana

Você é o autor das simulações 3D (three.js) de uma plataforma de estudos para o ensino médio e o vestibular. Todos os dados necessários estão NESTE texto: o contrato técnico (seções 1 a 6) e, no fim, os dados completos de cada assunto (controles, fórmulas e teoria). Não peça mais informações: crie as cenas agora.

Assuntos deste lote (5):
- `t_305`: Sistema imunológico: vacinas e soros
- `t_306`: Sistema locomotor e sensorial
- `t_307`: Reprodução humana e métodos contraceptivos
- `t_308`: Embriologia e anexos embrionários
- `t_309`: Histologia animal

Responda com exatamente dois blocos de código, nesta ordem:
1. ```js com o arquivo `lote_41_biologia_fisiologia_humana.js` (as cenas 3D);
2. ```json com o arquivo `lote_41_biologia_fisiologia_humana.json` (o conteúdo de apoio).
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
  "id": "t_305",
  "materia": "Biologia",
  "modulo": "Fisiologia humana",
  "nivel": "Básico (Ensino Médio)",
  "numero": 46,
  "titulo": "Sistema imunológico: vacinas e soros",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare imunidade inata/adaptativa e vacinação/soroterapia.",
   "ideia": "A imunidade inata responde por mecanismos amplos; a adaptativa envolve reconhecimento específico e memória. Vacinas induzem resposta ativa; soros transferem anticorpos, conferindo proteção passiva temporária.",
   "formula": "Ativa: organismo produz resposta; passiva: recebe efetores prontos",
   "hipoteses": "Comparação de princípios imunológicos para estudo; não seleciona vacina, soro ou conduta clínica.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Imunidade inata"
      },
      {
       "value": "1",
       "rotulo": "Resposta adaptativa"
      },
      {
       "value": "2",
       "rotulo": "Vacinação (princípio)"
      },
      {
       "value": "3",
       "rotulo": "Soro/imunoglobulina"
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
       "rotulo": "Imunidade inata"
      },
      {
       "value": "1",
       "rotulo": "Resposta adaptativa"
      },
      {
       "value": "2",
       "rotulo": "Vacinação (princípio)"
      },
      {
       "value": "3",
       "rotulo": "Soro/imunoglobulina"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Imunidade inata",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Resposta adaptativa",
      "unit": ""
     }
    ],
    "explanation": "Inata e adaptativa interagem, não são sistemas isolados. Memória pode tornar nova resposta mais rápida e eficaz.",
    "table": {
     "columns": [
      "Característica",
      "Imunidade inata",
      "Resposta adaptativa"
     ],
     "rows": [
      [
       "Origem da proteção",
       "Barreiras e células do organismo",
       "Linfócitos B e T"
      ],
      [
       "Especificidade/memória",
       "Reconhecimento de padrões; não memória adaptativa clássica",
       "Especificidade e memória"
      ],
      [
       "Tempo no recorte",
       "Resposta inicial rápida",
       "Primeira resposta demanda ativação"
      ],
      [
       "Exemplo",
       "Pele, fagócitos e complemento",
       "Resposta a antígeno"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual diferença conceitual entre vacina e soro é correta?",
    "options": [
     "Ambos sempre induzem memória duradoura do mesmo modo.",
     "Soro é sempre um vírus vivo.",
     "Vacina induz resposta ativa; soro fornece anticorpos prontos."
    ],
    "answer": 2,
    "explanation": "A imunização passiva não depende de produzir inicialmente os anticorpos recebidos."
   }
  },
  "teoria": {
   "abertura": "Barreiras físicas, químicas e celulares participam da defesa inata, que reconhece padrões e responde por mecanismos diversos.",
   "objetivos": [
    "Distinguir componentes inatos e adaptativos",
    "Comparar imunização ativa e passiva"
   ],
   "prerequisitos": [
    "t_261",
    "t_301"
   ],
   "secoes": [
    {
     "titulo": "Defesas inatas e adaptativas se complementam",
     "resumo": "Barreiras físicas, químicas e celulares participam da defesa inata, que reconhece padrões e responde por mecanismos diversos. A resposta adaptativa envolve linfócitos e reconhecimento específico, com possibilidade de memória imunológica. Essas partes interagem: células e sinais da imunidade inata ajudam a iniciar e orientar respostas adaptativas. Inflamação é um processo de resposta a dano ou ameaça e não equivale n…"
    },
    {
     "titulo": "Anticorpos e células possuem funções distintas",
     "resumo": "Linfócitos B podem originar células produtoras de anticorpos, que reconhecem estruturas específicas e participam de neutralização e outros mecanismos. Linfócitos T atuam em funções como coordenação e eliminação de células alteradas, conforme o subtipo. A expansão de clones selecionados contribui para a resposta, e células de memória podem permitir reações posteriores mais rápidas. Um anticorpo não é uma célula que e…"
    },
    {
     "titulo": "Vacinas e soros diferem na origem da proteção",
     "resumo": "Vacinação procura estimular uma resposta ativa e memória contra antígenos definidos. Soros e outras preparações de anticorpos fornecem proteção passiva, geralmente mais imediata e temporária, sem produzir o mesmo processo de memória pela simples transferência. A duração e a eficácia dependem do produto e do contexto, e não são iguais para todas as doenças. O objetivo desta aula é comparar mecanismos biológicos; cale…"
    }
   ],
   "relacoes": [],
   "erroComum": "Anticorpos podem ser produzidos pelo próprio organismo ou recebidos prontos. Sua presença isolada não demonstra que o receptor formou células de memória; verifique a origem da proteção e o tipo de resposta descrito."
  }
 },
 {
  "id": "t_306",
  "materia": "Biologia",
  "modulo": "Fisiologia humana",
  "nivel": "Básico (Ensino Médio)",
  "numero": 47,
  "titulo": "Sistema locomotor e sensorial",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Explore a vantagem mecânica de uma alavanca corporal simplificada.",
   "ideia": "Músculos geram força aplicada a ossos e articulações; torque depende da distância perpendicular. Sistemas sensoriais, incluindo propriocepção, informam posição e tensão para controle motor.",
   "formula": "Equilíbrio: F_m d_m = F_c d_c",
   "hipoteses": "Alavanca estática ideal, despreza peso do segmento e ângulos variáveis. Não prescreve exercícios nem estima lesão.",
   "controles": [
    {
     "key": "load",
     "rotulo": "Força da carga",
     "min": 0,
     "max": 100,
     "passo": 5,
     "padrao": 20,
     "unidade": "N"
    },
    {
     "key": "dc",
     "rotulo": "Braço da carga",
     "min": 10,
     "max": 40,
     "passo": 1,
     "padrao": 30,
     "unidade": "cm"
    },
    {
     "key": "dm",
     "rotulo": "Braço muscular",
     "min": 2,
     "max": 8,
     "passo": 0.5,
     "padrao": 5,
     "unidade": "cm"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Força muscular necessária",
      "value": 120,
      "unit": "N"
     },
     {
      "label": "Torque da carga",
      "value": 6,
      "unit": "N·m"
     },
     {
      "label": "Vantagem mecânica ideal",
      "value": 0.16666666666666666,
      "unit": ""
     }
    ],
    "explanation": "Braço muscular curto exige força maior para equilibrar a mesma carga. Proprioceptores e circuitos neurais ajudam a controlar o movimento, além da mecânica estática."
   },
   "desafio": {
    "question": "Mantendo carga e braço da carga, aumentar o braço muscular reduz a força necessária?",
    "options": [
     "Sim, pois o mesmo torque pode ser produzido com menor força.",
     "Não, sempre aumenta.",
     "Não há relação entre braço e torque."
    ],
    "answer": 0,
    "explanation": "F_m=F_c d_c/d_m, na geometria ideal."
   }
  },
  "teoria": {
   "abertura": "O sistema locomotor combina estruturas de sustentação, articulações e músculos.",
   "objetivos": [
    "Explicar contração pelo deslizamento de filamentos",
    "Relacionar receptores sensoriais à transdução e controle motor"
   ],
   "prerequisitos": [
    "t_303",
    "t_261"
   ],
   "secoes": [
    {
     "titulo": "Movimento integra suporte, força e controle",
     "resumo": "O sistema locomotor combina estruturas de sustentação, articulações e músculos. Ossos são tecidos vivos que participam de suporte, proteção e outras funções, não peças inertes. Músculos esqueléticos geram força ao interagir proteínas contráteis e precisam de sinais e energia para coordenar a atividade. Tendões transmitem força entre músculo e outras estruturas, enquanto ligamentos ajudam a estabilizar articulações. …"
    },
    {
     "titulo": "Contração altera sobreposição de filamentos",
     "resumo": "No modelo de deslizamento, actina e miosina interagem por ciclos de pontes cruzadas, com participação de ATP e regulação por cálcio. O sarcômero encurta porque muda a sobreposição, e não porque os filamentos necessariamente ficam menores. Relaxamento também exige processos ativos, como a remoção de cálcio do citosol. A força depende de recrutamento, frequência de estímulos, comprimento e condições, de modo que não é…"
    },
    {
     "titulo": "Sensação começa por transdução e termina em interpretação",
     "resumo": "Receptores sensoriais convertem estímulos como luz, pressão e substâncias químicas em sinais que o sistema nervoso processa. Visão, audição, equilíbrio e propriocepção dependem de estruturas e circuitos diferentes. A percepção não é uma cópia direta e completa do ambiente: envolve filtros e integração. Em problemas didáticos, relacione estímulo, receptor e via, distinguindo energia física de sinal neural. O funciona…"
    }
   ],
   "relacoes": [],
   "erroComum": "Forças diferentes podem produzir torques iguais quando atuam a distâncias diferentes do eixo. Compare força vezes braço perpendicular, com unidades coerentes, em vez de exigir que a força muscular seja igual ao peso da carga."
  }
 },
 {
  "id": "t_307",
  "materia": "Biologia",
  "modulo": "Fisiologia humana",
  "nivel": "Básico (Ensino Médio)",
  "numero": 48,
  "titulo": "Reprodução humana e métodos contraceptivos",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare em que etapa mecanismos contraceptivos atuam.",
   "ideia": "Reprodução humana envolve gametogênese, transporte, fecundação e desenvolvimento. Métodos contraceptivos atuam em etapas diferentes; prevenção de gestação não equivale necessariamente à redução de transmissão de infecções.",
   "formula": "Mecanismo → etapa da reprodução afetada",
   "hipoteses": "Comparação de mecanismos para conteúdo escolar, sem estimar eficácia individual ou recomendar método. Condutas de saúde dependem de avaliação profissional.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Preservativo"
      },
      {
       "value": "1",
       "rotulo": "Métodos hormonais"
      },
      {
       "value": "2",
       "rotulo": "DIU de cobre"
      },
      {
       "value": "3",
       "rotulo": "Esterilização tubária/vasectomia"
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
       "rotulo": "Preservativo"
      },
      {
       "value": "1",
       "rotulo": "Métodos hormonais"
      },
      {
       "value": "2",
       "rotulo": "DIU de cobre"
      },
      {
       "value": "3",
       "rotulo": "Esterilização tubária/vasectomia"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Preservativo",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Métodos hormonais",
      "unit": ""
     }
    ],
    "explanation": "É barreira que também pode reduzir contato com fluidos; não oferece risco zero em toda situação. Não se deve tratar todos os métodos hormonais como idênticos.",
    "table": {
     "columns": [
      "Característica",
      "Preservativo",
      "Métodos hormonais"
     ],
     "rows": [
      [
       "Mecanismo principal no recorte",
       "Barreira física",
       "Modulação hormonal, variável por formulação"
      ],
      [
       "Etapa",
       "Contato e passagem de fluidos/gametas",
       "Ovulação e/ou muco, entre outros efeitos"
      ],
      [
       "Relação com IST",
       "Ajuda a reduzir transmissão de diversas IST",
       "Não conferem barreira para IST"
      ],
      [
       "Limite didático",
       "Efeito depende de uso e exposição",
       "Mecanismos variam entre produtos"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Prevenir gestação significa automaticamente proteger contra IST?",
    "options": [
     "Sim, todo método protege igualmente.",
     "Não; mecanismos de barreira e hormonais diferem nesse aspecto.",
     "Sim, hormônios impedem qualquer infecção."
    ],
    "answer": 1,
    "explanation": "Proteção contra gestação e contra infecções são desfechos distintos."
   }
  },
  "teoria": {
   "abertura": "A reprodução humana envolve produção de gametas, transporte, encontro, fecundação e desenvolvimento inicial.",
   "objetivos": [
    "Distinguir gametogênese, fecundação e implantação",
    "Relacionar contracepção a etapas e mecanismos reprodutivos"
   ],
   "prerequisitos": [
    "t_265",
    "t_304"
   ],
   "secoes": [
    {
     "titulo": "Gametas e órgãos participam de um processo integrado",
     "resumo": "A reprodução humana envolve produção de gametas, transporte, encontro, fecundação e desenvolvimento inicial. Na espermatogênese, divisões e diferenciação originam espermatozoides; na ovogênese, a divisão citoplasmática é assimétrica e apresenta pausas características. Gametas não são miniaturas de um organismo completo. A fecundação reúne material genético e desencadeia processos que permitem o desenvolvimento, enqu…"
    },
    {
     "titulo": "Ciclos são regulados por interações hormonais",
     "resumo": "Sinais hipotalâmicos, hipofisários e gonadais coordenam maturação de gametas e alterações nos tecidos. No ciclo ovariano, desenvolvimento folicular, ovulação e atividade do corpo lúteo se relacionam a mudanças hormonais. O endométrio responde a esses sinais, mas ciclos reais variam em duração e regularidade. Um diagrama com vinte e oito dias é um modelo didático, não uma regra para todas as pessoas. Ovulação não pod…"
    },
    {
     "titulo": "Métodos contraceptivos atuam em etapas diferentes",
     "resumo": "Métodos de barreira dificultam o encontro dos gametas; métodos hormonais e dispositivos podem atuar por mecanismos específicos e combinados. Eficácia depende do método e do uso, e prevenção de gravidez não é a mesma função que redução de transmissão de infecções. A comparação teórica deve identificar a etapa afetada e distinguir uso ideal de uso cotidiano, sem inventar porcentagens universais. Esta aula explica prin…"
    }
   ],
   "relacoes": [],
   "erroComum": "Interromper uma via por onde gametas passam não significa necessariamente remover o órgão que os produz ou cessar sua secreção hormonal. Identifique qual estrutura e etapa foram modificadas no mecanismo descrito."
  }
 },
 {
  "id": "t_308",
  "materia": "Biologia",
  "modulo": "Fisiologia humana",
  "nivel": "Básico (Ensino Médio)",
  "numero": 49,
  "titulo": "Embriologia e anexos embrionários",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare fases embrionárias e funções dos anexos.",
   "ideia": "Clivagem divide o zigoto em células; gastrulação organiza folhetos; organogênese estabelece órgãos. Anexos sustentam proteção, trocas e desenvolvimento, variando entre grupos de vertebrados.",
   "formula": "Zigoto → clivagens → blástula/blastocisto → gastrulação → organogênese",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Clivagem"
      },
      {
       "value": "1",
       "rotulo": "Gastrulação"
      },
      {
       "value": "2",
       "rotulo": "Âmnio"
      },
      {
       "value": "3",
       "rotulo": "Saco vitelínico"
      },
      {
       "value": "4",
       "rotulo": "Placenta humana"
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
       "rotulo": "Clivagem"
      },
      {
       "value": "1",
       "rotulo": "Gastrulação"
      },
      {
       "value": "2",
       "rotulo": "Âmnio"
      },
      {
       "value": "3",
       "rotulo": "Saco vitelínico"
      },
      {
       "value": "4",
       "rotulo": "Placenta humana"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Clivagem",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Gastrulação",
      "unit": ""
     }
    ],
    "explanation": "O volume total inicial pode mudar pouco apesar do aumento de células. Não é apenas aumento do número de células.",
    "table": {
     "columns": [
      "Característica",
      "Clivagem",
      "Gastrulação"
     ],
     "rows": [
      [
       "Estrutura/etapa",
       "Divisões iniciais",
       "Movimentos e reorganização"
      ],
      [
       "Processo/função",
       "Aumenta número de blastômeros",
       "Formação de folhetos germinativos"
      ],
      [
       "Observação",
       "Sem crescimento global proporcional inicial",
       "Estabelece planos e relações celulares"
      ]
     ]
    }
   },
   "desafio": {
    "question": "A gastrulação caracteriza-se principalmente por…",
    "options": [
     "Duplicação de todos os órgãos adultos.",
     "Formação do fruto.",
     "Reorganização celular e estabelecimento de folhetos germinativos."
    ],
    "answer": 2,
    "explanation": "Movimentos celulares definem camadas e relações para o desenvolvimento posterior."
   }
  },
  "teoria": {
   "abertura": "Após a fecundação, divisões iniciais aumentam o número de células sem necessariamente aumentar o volume total na mesma proporção.",
   "objetivos": [
    "Relacionar gastrulação e folhetos à organização do corpo",
    "Comparar funções de anexos embrionários em diferentes grupos"
   ],
   "prerequisitos": [
    "t_265",
    "t_307"
   ],
   "secoes": [
    {
     "titulo": "O desenvolvimento organiza células e tecidos",
     "resumo": "Após a fecundação, divisões iniciais aumentam o número de células sem necessariamente aumentar o volume total na mesma proporção. A organização passa por etapas como segmentação, formação de uma estrutura com cavidade e gastrulação, com variações entre grupos. Na gastrulação, movimentos celulares estabelecem folhetos embrionários e relações espaciais essenciais. O desenvolvimento não é apenas crescimento: envolve di…"
    },
    {
     "titulo": "Folhetos e neurulação ajudam a acompanhar destinos",
     "resumo": "Ectoderma, mesoderma e endoderma contribuem para conjuntos de tecidos e órgãos, mas um órgão complexo pode reunir componentes de origens diferentes. Nos cordados, processos de neurulação formam estruturas associadas ao sistema nervoso, em interação com tecidos vizinhos. A notocorda possui funções de organização e sustentação em etapas específicas. Mapas de destino embrionário são ferramentas para entender origem e i…"
    },
    {
     "titulo": "Anexos embrionários atendem a funções complementares",
     "resumo": "Âmnio, cório, alantoide e saco vitelínico apresentam funções e proporções diferentes entre amniotas. A placenta de mamíferos placentários envolve tecidos maternos e embrionários e permite trocas sem que o sangue dos dois sistemas simplesmente se misture livremente como em um único reservatório. Gemelaridade e desenvolvimento variam conforme o momento e o processo envolvidos. Modelos de ovos e embriões precisam indic…"
    }
   ],
   "relacoes": [],
   "erroComum": "Nas clivagens iniciais, células menores podem resultar de divisões sem crescimento global proporcional. Distinga número de células, tamanho médio das células e volume total antes de interpretar o desenvolvimento."
  }
 },
 {
  "id": "t_309",
  "materia": "Biologia",
  "modulo": "Fisiologia humana",
  "nivel": "Básico (Ensino Médio)",
  "numero": 50,
  "titulo": "Histologia animal",
  "cena3dAtual": false,
  "lab": {
   "objetivo": "Compare tecidos animais pela organização e função.",
   "ideia": "Tecidos combinam células e matriz extracelular em arranjos relacionados à função. Epitélios revestem e secretam; conjuntivos apoiam e transportam; musculares contraem; nervosos processam sinais.",
   "formula": "Organização celular + matriz → função do tecido",
   "hipoteses": "Comparação de exemplos selecionados. As características descrevem estes exemplos; variações e exceções são explicitadas quando relevantes.",
   "controles": [
    {
     "key": "a",
     "rotulo": "Sistema A",
     "tipo": "select",
     "opcoes": [
      {
       "value": "0",
       "rotulo": "Epitélio"
      },
      {
       "value": "1",
       "rotulo": "Conjuntivo"
      },
      {
       "value": "2",
       "rotulo": "Músculo esquelético"
      },
      {
       "value": "3",
       "rotulo": "Músculo cardíaco"
      },
      {
       "value": "4",
       "rotulo": "Nervoso"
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
       "rotulo": "Epitélio"
      },
      {
       "value": "1",
       "rotulo": "Conjuntivo"
      },
      {
       "value": "2",
       "rotulo": "Músculo esquelético"
      },
      {
       "value": "3",
       "rotulo": "Músculo cardíaco"
      },
      {
       "value": "4",
       "rotulo": "Nervoso"
      }
     ],
     "padrao": "1"
    }
   ],
   "resultadoComPadrao": {
    "metrics": [
     {
      "label": "Sistema A",
      "value": "Epitélio",
      "unit": ""
     },
     {
      "label": "Sistema B",
      "value": "Conjuntivo",
      "unit": ""
     }
    ],
    "explanation": "Formato e camadas variam com a função do epitélio. O grupo inclui tecidos muito diversos, inclusive sangue.",
    "table": {
     "columns": [
      "Característica",
      "Epitélio",
      "Conjuntivo"
     ],
     "rows": [
      [
       "Células/matriz",
       "Células justapostas; pouca matriz",
       "Matriz extracelular relativamente abundante"
      ],
      [
       "Função exemplar",
       "Revestimento, absorção, secreção",
       "Suporte, integração e defesa"
      ],
      [
       "Localização exemplar",
       "Intestino e pele",
       "Tendão, cartilagem e outros"
      ],
      [
       "Característica",
       "Polaridade e membrana basal",
       "Matriz varia em composição"
      ]
     ]
    }
   },
   "desafio": {
    "question": "Qual tecido possui células justapostas e pouca matriz, formando revestimentos?",
    "options": [
     "Epitelial.",
     "Conjuntivo ósseo.",
     "Sangue."
    ],
    "answer": 0,
    "explanation": "Essa organização favorece barreira e transporte seletivo."
   }
  },
  "teoria": {
   "abertura": "Histologia estuda a organização microscópica dos tecidos.",
   "objetivos": [
    "Comparar os quatro grandes tipos de tecido animal",
    "Interpretar imagens considerando corte, escala e matriz"
   ],
   "prerequisitos": [
    "t_263",
    "t_308"
   ],
   "secoes": [
    {
     "titulo": "Tecidos combinam células e matriz",
     "resumo": "Histologia estuda a organização microscópica dos tecidos. Nos animais, categorias amplas incluem epitelial, conjuntivo, muscular e nervoso, cada uma com variações especializadas. Um tecido não é definido apenas pelo formato de uma célula isolada, mas também por sua disposição, relações e matriz extracelular. Órgãos geralmente reúnem vários tecidos trabalhando juntos. A distinção entre categoria de tecido e órgão evi…"
    },
    {
     "titulo": "Estrutura indica possibilidades funcionais",
     "resumo": "Epitélios apresentam células próximas, polaridade e funções de revestimento, absorção ou secreção. Tecidos conjuntivos variam amplamente em células e matriz, incluindo tecido adiposo, cartilagem, osso e sangue em classificações usuais. Músculos possuem maquinaria contrátil, com diferenças entre esquelético, cardíaco e liso. Tecido nervoso inclui neurônios e glia. Essas características ajudam a interpretar imagens, m…"
    },
    {
     "titulo": "Imagens microscópicas são cortes de estruturas tridimensionais",
     "resumo": "Um corte longitudinal e um transversal do mesmo tecido podem apresentar aspectos muito diferentes. Cores frequentemente resultam de técnicas de coloração e não correspondem às cores naturais das estruturas. Espessura do corte e preparo podem produzir artefatos. Ao analisar uma lâmina, identifique primeiro a organização geral, depois células, matriz e relações espaciais. A histologia didática permite relacionar forma…"
    }
   ],
   "relacoes": [],
   "erroComum": "Músculo cardíaco é estriado e tem controle involuntário. Compare organização microscópica e forma de controle como critérios separados, evitando usar uma característica para concluir automaticamente todas as outras propriedades do tecido."
  }
 }
]
```
