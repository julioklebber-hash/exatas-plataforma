/* lote 11: Física, Ondulatória e acústica */
(() => {
  'use strict';
  const sobrescrito = n => String(n).replace(/-/g, '⁻').replace(/[0-9]/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const S = window.EXATAS_SCENES3D;
  const VOLTA = 2 * Math.PI;
  const RAD = Math.PI / 180;
  const amostrar = (n, ponto) => Array.from({length: n + 1}, (_, i) => ponto(i / n));
  const modulo = (x, m) => ((x % m) + m) % m;

  function cena(title, distance, pitch, desenhar, yaw = 0) {
    return {title, distance, yaw, pitch, spin: false, build: api => ({
      update(p, r) {
        const aspecto = api.stage.clientWidth / api.stage.clientHeight;
        if (aspecto > 0) api.frame(distance * Math.max(1, 1.25 / aspecto));
        desenhar(api, p, r.metrics.map(m => m.value));
      }
    })};
  }

  S.t_163 = cena('Ondas: conceitos e equação fundamental', 10.8, 0.07, (api, p, [v, T, y0]) => {
    const {fis, geral, cores: c, fmt, rotulo, anima} = api.kit;
    const A = +p.A, lambda = +p.lambda, f = +p.freq, tempo = +p.t;
    const largura = 7.6, escalaX = largura / 10, escalaY = 0.47;
    const altura = A * escalaY, esquerda = -largura / 2, direita = -esquerda;
    const selecionado = 0.98, animado = -1.43;
    const perfil = (x, t) => altura * Math.sin(VOLTA * (x / lambda - f * t));
    rotulo(`Perfil em t = ${fmt(tempo, 2)} s`, [-1.9, 3.14, 0], {tipo: 'titulo'});
    rotulo(`v = ${fmt(v, 2)} m/s`, [2.4, 3.14, 0], {tipo: 'destaque', cor: c.ciano});
    api.line([[esquerda, selecionado, 0], [direita + 0.2, selecionado, 0]], c.cinza, {dashed: true});
    api.line([[esquerda, selecionado - 1.05, 0], [esquerda, selecionado + 1.05, 0]], c.cinza);
    api.line(amostrar(200, u => [esquerda + largura * u, selecionado + perfil(10 * u, tempo), 0.025]), c.ciano);
    api.ball([esquerda, selecionado + y0 * escalaY, 0.06], 0.095, c.amarelo, {seg: 12});
    rotulo('x = 0', [esquerda, selecionado - 1.26, 0], {tipo: 'nota'});
    rotulo('10 m', [direita, selecionado - 1.26, 0], {tipo: 'nota'});
    const crista = modulo(lambda * (f * tempo + 0.25), lambda);
    const xCrista = esquerda + crista * escalaX;
    const yCrista = selecionado + altura;
    const separacao = lambda * escalaX;
    geral.medida([xCrista, yCrista + 0.21, 0], [xCrista + separacao, yCrista + 0.21, 0], null, {cor: c.verde});
    rotulo(`λ = ${fmt(lambda)} m`, [xCrista + separacao / 2, yCrista + 0.53, 0],
      {tipo: 'valor', cor: c.verde});
    geral.medida([direita + 0.18, selecionado, 0], [direita + 0.18, yCrista, 0], null, {cor: c.laranja});
    rotulo(`A = ${fmt(A)} m`, [1.65, -0.28, 0], {tipo: 'valor', cor: c.laranja});

    rotulo('Propagação', [-1.92, -0.64, 0], {tipo: 'titulo'});
    rotulo(`T = ${fmt(T, 2)} s`, [-2.20, -2.89, 0], {tipo: 'valor'});
    fis.onda({at: [0, animado, 0], amplitude: altura, lambda: separacao, frequencia: f / 5,
      comprimento: largura, cor: c.azul, rotulos: false});
    const particula = api.ball([0, animado, 0.08], 0.11, c.amarelo, {seg: 12});
    api.line([[0, animado - 1, 0], [0, animado + 1, 0]], c.cinza, {dashed: true});
    anima(t => {particula.position.y = animado + perfil(5, t / 5);});
    geral.seta([0.6, -2.77, 0], [2.95, -2.77, 0], c.azul, {raio: 0.028});
    api.caption(`O perfil ciano registra o instante escolhido. Em x = 0, y = ${fmt(y0, 2)} m. `
      + `Com f = ${fmt(f)} Hz, a onda avança a ${fmt(v, 2)} m/s. A bolinha da faixa azul só oscila na vertical. `
      + 'Escalas horizontal e vertical distintas. Propagação exibida cinco vezes mais devagar.');
  });

  S.t_164 = cena('Reflexão, refração, difração e interferência', 11.9, 0.09,
    (api, p, [resultante, minimo]) => {
      const {fis, geral, cores: c, fmt, rotulo, anima, segmentos} = api.kit;
      const fase = +p.phase * RAD, A = +p.A, razao = +p.ratio, fixa = p.reflection === 'fixed';
      const titulo = (nome, x, y) => rotulo(nome, [x, y, 0], {tipo: 'titulo'});
      titulo('Interferência', -2.36, 2.87);
      titulo('Difração', 2.36, 2.87);
      titulo('Reflexão', -2.36, -0.45);
      titulo('Refração', 2.36, -0.45);

      const yOndas = 1.42, xInicial = -4.38, faixa = 4;
      segmentos([[[xInicial, yOndas, 0], [xInicial + faixa, yOndas, 0]],
        [[xInicial, yOndas - 0.98, 0], [xInicial, yOndas + 0.98, 0]]], c.cinza);
      const h = A * 0.145;
      const onda1 = u => Math.sin(2 * VOLTA * u);
      const onda2 = u => Math.sin(2 * VOLTA * u + fase);
      const curva = (f, z, cor, tracejada = false) => api.line(
        amostrar(160, u => [xInicial + faixa * u, yOndas + h * f(u), z]), cor,
        {dashed: tracejada, dash: 0.09, gap: 0.055});
      curva(onda1, 0.018, c.ciano);
      curva(onda2, 0.035, c.roxo, true);
      curva(u => onda1(u) + onda2(u), 0.07, c.verde);
      rotulo(`A da soma = ${fmt(resultante, 2)}`, [-2.36, 0.28, 0], {tipo: 'destaque', cor: c.verde});

      const centro = [1.02, 1.43, 0], raio = 3.05, alturaFenda = 0.19 * razao;
      for (const sinal of [-1, 1]) {
        const interior = sinal * alturaFenda / 2, exterior = sinal * 1.08;
        fis.bloco([centro[0], centro[1] + (exterior + interior) / 2, 0],
          [0.15, Math.abs(exterior - interior), 0.30], c.cinza);
      }
      for (const x of [0.35, 0.58, 0.81]) {
        api.line([[x, 0.96, 0], [x, 1.90, 0]], c.ciano, {opacity: 0.8});
      }
      const pontoAngular = (theta, r) => [
        centro[0] + r * Math.cos(theta), centro[1] + r * Math.sin(theta) * 0.33, 0.035
      ];
      const arco = amostrar(180, u => {
        const theta = (u - 0.5) * Math.PI;
        const beta = Math.PI * razao * Math.sin(theta);
        const sinc = Math.abs(beta) < 1e-8 ? 1 : Math.sin(beta) / beta;
        return pontoAngular(theta, raio * sinc ** 2);
      });
      api.line(arco, c.laranja);
      api.line([centro, pontoAngular(0, raio + 0.12)], c.cinza, {dashed: true, opacity: 0.55});
      if (typeof minimo === 'number') {
        for (const sinal of [-1, 1]) {
          api.line([centro, pontoAngular(sinal * minimo * RAD, raio)], c.amarelo, {dashed: true});
        }
      }
      rotulo(typeof minimo === 'number' ? `1º mínimo: ${fmt(minimo, 1)}°` : 'Sem 1º mínimo',
        [2.52, 0.28, 0], {tipo: 'destaque', cor: c.laranja});

      const inicio = -4.37, fim = -0.39, base = -1.64;
      const suporte = fis.bloco([fim, base, -0.12], [0.13, 1.60, 0.38], c.cinza);
      if (!fixa) {
        suporte.position.x += 0.16;
        api.line([[fim, base - 0.81, 0.11], [fim, base + 0.81, 0.11]], c.cinza, {dashed: true});
      }
      api.line([[inicio, base, 0], [fim, base, 0]], c.cinza, {dashed: true});
      geral.seta([-3.72, -1.05, 0], [-2.58, -1.05, 0], c.ciano, {raio: 0.022});
      geral.seta([-2.25, -2.24, 0], [-3.37, -2.24, 0], c.laranja, {raio: 0.022});
      const perfil = api.line(amostrar(96, u => [inicio + (fim - inicio) * u, base, 0.08]), c.ciano);
      const pos = perfil.geometry.attributes.position;
      const pulso = x => Math.abs(x) < 0.56 ? 0.49 * Math.cos(Math.PI * x / 1.12) ** 2 : 0;
      api.line(amostrar(32, u => {
        const x = -3.28 + 1.12 * u;
        return [x, base + (fixa ? -1 : 1) * pulso(x + 2.72), 0.027];
      }), c.laranja, {dashed: true, dash: 0.08, gap: 0.06, opacity: 0.72});
      anima(t => {
        // A imagem refletida garante y = 0 na ponta fixa e inclinação nula na ponta livre.
        const pico = fim - 0.28 + modulo(t * 1.42 + 2.65, 6.6) - 2.85;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          pos.setY(i, base + pulso(x - pico) + (fixa ? -1 : 1) * pulso(x - 2 * fim + pico));
        }
        pos.needsUpdate = true;
        perfil.geometry.computeBoundingSphere();
      });
      rotulo(fixa ? 'Ponta fixa · inverte' : 'Ponta livre · preserva',
        [-2.36, -2.75, 0], {tipo: 'nota'});

      const ref = [2.28, -1.58, 0];
      fis.bloco([1.40, -1.58, -0.17], [1.76, 1.82, 0.13], c.azul, {opacity: 0.21});
      fis.bloco([3.29, -1.58, -0.17], [2.02, 1.82, 0.13], c.roxo, {opacity: 0.24});
      api.line([[ref[0], -2.49, 0], [ref[0], -0.64, 0]], c.cinza);
      api.line([[0.53, ref[1], 0], [4.30, ref[1], 0]], c.cinza, {dashed: true});
      const di = [Math.cos(28 * RAD), Math.sin(28 * RAD), 0];
      const dt = [Math.sqrt(1 - (di[1] * 0.52) ** 2), di[1] * 0.52, 0];
      const frente = (dir, dist, cor) => {
        const x = ref[0] + dir[0] * dist, y = ref[1] + dir[1] * dist;
        api.line([[x + dir[1] * 0.27, y - dir[0] * 0.27, 0.03],
          [x - dir[1] * 0.27, y + dir[0] * 0.27, 0.03]], cor);
      };
      for (let i = 1; i <= 4; i++) frente(di, -0.42 * i, c.ciano);
      for (let i = 1; i <= 8; i++) frente(dt, 0.42 * 0.52 * i, c.roxo);
      geral.seta([ref[0] - 1.82 * di[0], ref[1] - 1.82 * di[1], 0.08], ref, c.ciano, {raio: 0.022});
      geral.seta(ref, [ref[0] + 1.93 * dt[0], ref[1] + 1.93 * dt[1], 0.08], c.roxo, {raio: 0.022});
      rotulo('Mesma frequência', [2.43, -2.75, 0], {tipo: 'nota'});

      api.caption(`A curva verde soma as duas ondas (Δφ = ${fmt(+p.phase)}°). Na fenda (a/λ = ${fmt(razao)}), `
        + 'a curva laranja mostra intensidade relativa e os traços amarelos marcam o primeiro mínimo quando ele existe. '
        + 'Na reflexão, o perfil laranja tracejado mostra o retorno. A refração ilustra a passagem para um meio mais lento. '
        + 'Ângulos da difração comprimidos no desenho e escalas distintas entre painéis.');
    });

  S.t_165 = cena('Ondas sonoras e qualidade do som', 10.9, 0.07, (api, p, [I, f, f2]) => {
    const {geral, cores: c, fmt, rotulo} = api.kit;
    const nivel = +p.level, segundo = +p.harm, expoente = Math.floor(Math.log10(I) + 1e-9);
    const mantissa = I / 10 ** expoente;
    const sinal = ms => Math.sin(VOLTA * f * ms / 1000) + segundo * Math.sin(VOLTA * f2 * ms / 1000);
    geral.grafico({at: [0, 1.26, 0], largura: 7.15, altura: 1.85, x: [0, 10], y: [-2.2, 2.2],
      titulo: 'Sinal normalizado', series: [{pontos: amostrar(300, u => [10 * u, sinal(10 * u)]), cor: c.ciano}]});
    rotulo('Tempo (ms)', [0, 0.035, 0], {tipo: 'nota'});
    rotulo('Espectro', [-2.07, -0.68, 0], {tipo: 'titulo'});
    rotulo('Intensidade', [2.15, -0.68, 0], {tipo: 'titulo'});

    const xFrequencia = hz => -3.65 + 2.78 * hz / 2000;
    const yBase = -2.34, altura = 1.15;
    api.line([[-3.65, yBase + altura + 0.08, 0], [-3.65, yBase, 0], [-0.71, yBase, 0]], c.cinza);
    api.line([[-3.65, yBase + altura, 0], [-0.71, yBase + altura, 0]], c.cinza, {dashed: true, opacity: 0.62});
    const barra = (hz, amp, cor) => {
      const x = xFrequencia(hz);
      if (amp > 0) api.stick([x, yBase, 0], [x, yBase + amp * altura, 0], 0.05, cor);
      api.ball([x, yBase + amp * altura, 0.025], 0.061, cor, {seg: 10});
    };
    barra(f, 1, c.ciano);
    barra(f2, segundo, c.roxo);
    rotulo(`${fmt(f)} / ${fmt(f2)} Hz`, [-2.18, -2.74, 0], {tipo: 'valor', cor: c.ciano});
    const xNivel = 0.6, largura = 3.03, yNivel = -1.51;
    api.line([[xNivel, yNivel, 0], [xNivel + largura, yNivel, 0]], c.cinza);
    const xt = db => xNivel + largura * (db - 20) / 80;
    for (const db of [20, 40, 60, 80, 100]) {
      api.line([[xt(db), yNivel - 0.11, 0], [xt(db), yNivel + 0.11, 0]], c.cinza);
    }
    api.ball([xt(nivel), yNivel, 0.09], 0.13, c.laranja, {seg: 12});
    rotulo(`${fmt(nivel)} dB`, [2.15, -1.99, 0], {tipo: 'valor', cor: c.laranja});
    rotulo(`I = ${fmt(mantissa, 2)} × 10${sobrescrito(expoente)} W/m²`, [2.15, -2.68, 0],
      {tipo: 'destaque', cor: c.laranja});
    api.caption(`A janela de 10 ms contém ${fmt(f / 100, 1)} ciclos da fundamental. `
      + `No espectro (eixo horizontal de 0 a 2.000 Hz), a barra roxa tem altura relativa ${fmt(segundo, 1)}. `
      + 'O controle em dB move apenas o medidor, graduado de 20 a 100 dB. O sinal normalizado não representa a pressão em pascals.');
  });

  S.t_166 = cena('Efeito Doppler', 10.5, 0.13, (api, p, [recebida, lambdaFrente]) => {
    const {geral, cores: c, fmt, rotulo, anima, segmentos} = api.kit;
    const f = +p.freq, vs = +p.vs, vo = +p.vo, som = 343;
    const lambdaTras = (som + vs) / f;
    const escala = 0.77 * Math.sqrt(f / 500) / (som / 500);
    const passo = som * escala / f;
    const xFonte = -0.95, xObs = 2.56, y = 0.13;
    const fonte = api.group(), ouvinte = api.group();
    api.ball([0, y, 0.08], 0.18, c.ciano, {parent: fonte, seg: 16});
    api.solid(new api.THREE.BoxGeometry(0.30, 0.49, 0.36), c.roxo,
      {parent: ouvinte, at: [0, y, 0.03], opacity: 0.75, edges: false});
    const pulso = api.circle(0.25, c.amarelo, {at: [0, y, 0.23], rot: [Math.PI / 2, 0, 0], parent: ouvinte});
    const amostras = amostrar(192, u => [Math.cos(VOLTA * u), Math.sin(VOLTA * u)]);
    const pares = amostras.slice(1).map((_, i) => [[0, 0, 0], [0, 0, 0]]);
    const raios = Array.from({length: 13}, () => segmentos(pares, c.ciano, {opacity: 0.61}));
    const seta = (vel, max, cor, parent) => {
      if (vel !== 0) geral.seta([0, y, 0.25], [Math.sign(vel) * (0.33 + 0.78 * Math.abs(vel) / max), y, 0.25],
        cor, {raio: 0.035, parent});
    };
    seta(vs, 100, c.ciano, fonte);
    seta(-vo, 50, c.roxo, ouvinte);
    api.line([[-4, y, -0.09], [4.1, y, -0.09]], c.cinza, {dashed: true, opacity: 0.55});
    rotulo('Fonte', [0, -0.62, 0], {tipo: 'titulo', parent: fonte, cor: c.ciano});
    rotulo('Observador', [0, -0.62, 0], {tipo: 'titulo', parent: ouvinte, cor: c.roxo});
    rotulo(`f = ${fmt(f)} Hz`, [-2.36, 2.57, 0], {tipo: 'valor', cor: c.ciano});
    rotulo(`f′ = ${fmt(recebida, 2)} Hz`, [2.23, 2.57, 0], {tipo: 'destaque', cor: c.amarelo});
    rotulo(`λ atrás = ${fmt(lambdaTras, 3)} m`, [-2.25, -2.54, 0], {tipo: 'valor'});
    rotulo(`λ à frente = ${fmt(lambdaFrente, 3)} m`, [2.25, -2.54, 0], {tipo: 'destaque', cor: c.ciano});
    anima(t => {
      // Contamos períodos emitidos. Cada anel cresce a partir do ponto de emissão.
      const relogio = modulo(t * f / 540 + 1, 2) - 1;
      const atualFonte = xFonte + vs * escala * relogio / f;
      const atualObs = xObs - vo * escala * relogio / f;
      fonte.position.x = atualFonte;
      ouvinte.position.x = atualObs;
      const idadeRecebida = (atualObs - atualFonte) / (lambdaFrente * escala);
      const faseChegada = modulo(relogio - idadeRecebida, 1);
      pulso.scale.setScalar(1 + 0.52 * Math.exp(-7 * faseChegada));
      pulso.material.opacity = 0.22 + 0.78 * Math.exp(-7 * faseChegada);
      pulso.material.transparent = true;
      raios.forEach((anel, i) => {
        const idade = modulo(relogio, 1) + i;
        const raio = passo * idade;
        const centro = atualFonte - vs * escala * idade / f;
        anel.visible = raio > 0.045 && raio < 7.5;
        if (!anel.visible) return;
        const coordenadas = anel.geometry.attributes.position;
        const linha = amostras.map(([cos, sen]) => [centro + raio * cos, y + raio * 0.76 * sen]);
        const dentro = ([x, altura]) => Math.abs(x) < 4.18 && Math.abs(altura) < 2.05;
        for (let j = 1; j < linha.length; j++) {
          const [x, altura] = linha[j - 1], [fimX, fimY] = linha[j];
          const visivel = dentro(linha[j - 1]) && dentro(linha[j]);
          const indice = 2 * (j - 1);
          coordenadas.setXYZ(indice, visivel ? x : 0, visivel ? altura : 0, 0);
          coordenadas.setXYZ(indice + 1, visivel ? fimX : 0, visivel ? fimY : 0, 0);
        }
        coordenadas.needsUpdate = true;
        anel.geometry.computeBoundingSphere();
      });
    });
    api.caption(`No ar a 343 m/s, vₛ = ${fmt(vs)} m/s e vₒ = ${fmt(vo)} m/s, com o sinal positivo para aproximação. `
      + 'Cada frente parte de uma posição anterior da fonte. O anel amarelo pulsa quando uma frente cruza o observador. '
      + 'A animação repete um trecho curto. A altura das frentes foi comprimida e as escalas de distância e tempo foram ajustadas.');
  });

  S.t_167 = cena('Cordas vibrantes e tubos sonoros', 10.65, 0.15, (api, p, [frequenciaLab, lambdaLab, harmonicoLab]) => {
    const {fis, geral, cores: c, rotulo, fmt, anima, instancias} = api.kit;
    const corda = p.kind === 'string', aberto = p.kind === 'open', fechado = p.kind === 'closed';
    const L = +p.L, modo = Math.round(+p.mode), v = +p.v;
    const modoInteiro = modo === +p.mode;
    const harmonico = modoInteiro ? harmonicoLab : fechado ? 2 * modo - 1 : modo;
    const lambda = modoInteiro ? lambdaLab : (fechado ? 4 : 2) * L / harmonico;
    const f = modoInteiro ? frequenciaLab : v / lambda;
    const espaco = 2.46 * L, y = 1.18, esq = -espaco / 2, dir = -esq;
    const numeroDeOnda = L * VOLTA / lambda;
    const forma = u => aberto ? Math.cos(numeroDeOnda * u) : Math.sin(numeroDeOnda * u);
    const ritmo = 0.32 + 0.36 * Math.log10(1 + f / 12);
    rotulo(corda ? 'Corda fixa' : aberto ? 'Tubo aberto–aberto' : 'Tubo fechado–aberto',
      [-1.40, 2.56, 0], {tipo: 'titulo'});
    rotulo(`L = ${fmt(L)} m`, [2.53, 2.56, 0], {tipo: 'valor'});
    if (corda) {
      fis.onda({at: [0, y, 0], comprimento: espaco, lambda: espaco * lambda / L,
        amplitude: 0.25, frequencia: ritmo, tipo: 'estacionaria', rotulos: false});
      for (const lado of [esq, dir]) fis.bloco([lado, y - 0.07, -0.07], [0.13, 0.89, 0.66], c.cinza);
    } else {
      const raio = 0.41, {THREE} = api;
      const parede = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, espaco, 32, 1, true),
        api.mat(c.vidro, {opacity: 0.24, side: THREE.DoubleSide}));
      parede.rotation.z = Math.PI / 2;
      parede.position.y = y;
      api.add(parede);
      for (const x of [esq, dir]) {
        api.circle(raio, c.cinza, {at: [x, y, 0], rot: [0, 0, Math.PI / 2], n: 40});
      }
      if (fechado) api.stick([esq - 0.10, y, 0], [esq, y, 0], raio, c.cinza, {seg: 32});
      const n = 57;
      const pontos = amostrar(n - 1, u => [esq + espaco * u, y, 0]);
      const radius = Math.min(0.055, espaco / 78);
      const ar = instancias(new THREE.SphereGeometry(radius, 10, 8), c.ciano, pontos.map(p => ({p})));
      const amplitude = Math.min(0.13, 0.52 * espaco / numeroDeOnda);
      anima(t => {
        const fator = amplitude * Math.cos(VOLTA * ritmo * t);
        pontos.forEach((p, i) => ar.definir(i, {p: [p[0] + fator * forma(i / (n - 1)), y, 0]}));
      });
    }
    geral.medida([esq, 0.52, 0.25], [dir, 0.52, 0.25], null, {cor: c.cinza});

    const base = -1.26, semilargura = 3.7, A = 0.73;
    rotulo('Deslocamento modal', [-0.95, 0.08, 0], {tipo: 'titulo'});
    rotulo(`Harmônico ${fmt(harmonico)}`, [2.45, 0.08, 0], {tipo: 'valor'});
    geral.grafico({at: [0, base, 0], largura: 2 * semilargura, altura: 1.58,
      x: [0, L], y: [-1.08, 1.08], series: []});
    // O painel inferior sempre ocupa a mesma largura para tornar visíveis os modos em sistemas curtos.
    const x = u => semilargura * (2 * u - 1);
    for (const sinal of [-1, 1]) {
      api.line(amostrar(144, u => [x(u), base + sinal * A * forma(u), 0.018]),
        c.cinza, {dashed: true, dash: 0.10, gap: 0.055, opacity: 0.69});
    }
    const perfil = api.line(amostrar(144, u => [x(u), base + A * forma(u), 0.045]), c.ciano);
    const pos = perfil.geometry.attributes.position;
    anima(t => {
      const fator = A * Math.cos(VOLTA * ritmo * t);
      for (let i = 0; i < pos.count; i++) pos.setY(i, base + fator * forma(i / (pos.count - 1)));
      pos.needsUpdate = true;
      perfil.geometry.computeBoundingSphere();
    });
    for (let q = 0; q <= Math.round(2 * numeroDeOnda / Math.PI); q++) {
      const no = aberto ? q % 2 === 1 : q % 2 === 0;
      const u = q * Math.PI / (2 * numeroDeOnda);
      if (no) api.ball([x(u), base, 0.07], 0.055, c.amarelo, {seg: 10});
      else for (const sinal of [-1, 1]) api.ball([x(u), base + sinal * A, 0.07], 0.046, c.roxo, {seg: 10});
    }
    rotulo(`f = ${fmt(f, 2)} Hz`, [-1.96, -2.78, 0], {tipo: 'destaque', cor: c.ciano});
    rotulo(`λ = ${fmt(lambda, 3)} m`, [1.96, -2.78, 0], {tipo: 'destaque'});
    api.caption(`Modo ${modo}, com v = ${fmt(v)} m/s. Pontos amarelos indicam nós e pontos roxos indicam os máximos nos ventres. `
      + (corda ? 'Na corda, o movimento é transversal. ' : 'No tubo, o movimento do ar é longitudinal e o gráfico mostra seu deslocamento assinado. ')
      + 'O comprimento do sistema é proporcional a L. Amplitude e tempo de exibição fora de escala.');
  });
})();
