/* lote 09: Física, Termologia */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D;
  const escalaEnergia = 0.0011;

  function transferencia(k, origem, direcao, energia, cor) {
    if (energia === 0) return;
    const comprimento = Math.abs(energia) * escalaEnergia;
    const destino = k.v.add(origem, k.v.mul(direcao, Math.sign(energia) * comprimento));
    k.geral.seta(origem, destino, cor, {raio: 0.035, ponta: Math.min(0.21, comprimento * 0.48)});
  }

  function processo(api, quente, fria, calor, trabalho, variacao) {
    const k = api.kit;
    const {cores: c, fis, geral, fmt, rotulo} = k;
    const x = -1.9;
    fis.gas({at: [x, -0.27, 0], caixa: [2.14, 1.23, 1.35], n: 50, cor: c.ciano});
    fis.bloco([x, 0.42, 0], [2.17, 0.15, 1.39], c.cinza);
    fis.bloco([x, -0.96, 0], [2.29, 0.15, 1.52], c.cinza);
    api.stick([x, 0.49, 0], [x, 0.94, 0], 0.13, c.cinza);
    fis.bloco([x, 0.94, 0], [0.65, 0.13, 0.48], c.cinza);
    rotulo('Sistema: gás', [x, 1.96, 0.18], {cor: c.ciano, tipo: 'titulo'});

    // As setas têm a mesma escala. W cruza a fronteira no êmbolo.
    const entrada = [x, -1.05, 0.52];
    transferencia(k, k.v.add(entrada, [0, -calor * escalaEnergia, 0]), [0, 1, 0], calor, c.laranja);
    const fronteira = [x, 0.99, 0];
    const inicioW = k.v.add(fronteira, [0, Math.max(0, -trabalho) * escalaEnergia, 0]);
    transferencia(k, inicioW, [0, 1, 0], trabalho, c.verde);
    rotulo(`Q = ${fmt(calor)} J`, [x + 0.95, -1.89, 0.48], {cor: c.laranja, tipo: 'valor'});
    rotulo(`W = ${fmt(trabalho)} J`, [x + 0.92, 1.02, 0.2], {cor: c.verde, tipo: 'valor'});

    const zero = -0.47;
    const corU = variacao < 0 ? c.vermelho : c.roxo;
    const barra = geral.barra([0.37, zero, 0], Math.abs(variacao), 1500, corU,
      {altura: 1.48, raio: 0.25, rotulo: false});
    if (variacao < 0) barra.rotation.z = Math.PI;
    api.line([[0.03, zero, 0.32], [0.71, zero, 0.32]], c.cinza);
    rotulo('0 J', [0.9, zero, 0.32], {cor: c.cinza, tipo: 'nota'});
    rotulo(`ΔU = ${fmt(variacao)} J`, [0.37, 2.13, 0.22], {cor: corU, tipo: 'destaque'});

    for (const [pos, T, cor, nome, y] of [[1.76, quente, c.laranja, 'Tq', -1.62], [2.81, fria, c.azul, 'Tf', -2.24]]) {
      geral.barra([pos, -1.35, 0], T, 1000, cor, {altura: 2.25, raio: 0.17, rotulo: false});
      rotulo(`${nome} = ${fmt(T)} K`, [pos, y, 0.2], {cor, tipo: 'valor'});
    }
    rotulo('Fontes de Carnot', [2.25, 1.52, 0.1], {cor: c.cinza, tipo: 'titulo'});

    api.caption(`ΔU = Q − W = ${fmt(variacao)} J. W positivo transfere energia do gás para fora, `
      + 'e W negativo transfere energia ao gás. Os termômetros antecipam os ajustes de Carnot. '
      + 'Dimensões e agitação do gás fora de escala.');
  }

  function ciclo(api, quente, fria, calor, rendimento, trabalho, rejeitado, variacao) {
    const k = api.kit;
    const {cores: c, fis, geral, fmt, rotulo, anima} = k;
    const x = -2.25;
    for (const [y, T, cor, nome] of [[1.74, quente, c.laranja, 'Quente'], [-1.74, fria, c.azul, 'Fria']]) {
      fis.bloco([x, y, 0], [2.25, 0.37, 0.86], cor);
      rotulo(`${nome} · ${fmt(T)} K`, [x, y < 0 ? y - 0.28 : y, 0.49], {cor, tipo: 'valor'});
    }
    api.stick([x, -0.41, 0], [x, 0.41, 0], 0.6, c.cinza, {seg: 32});
    api.stick([x, 0.33, 0], [x, 0.44, 0], 0.63, c.roxo, {seg: 32});
    api.stick([x, -0.44, 0], [x, -0.33, 0], 0.63, c.cinza, {seg: 32});
    api.stick([x + 0.46, 0, 0], [x + 0.67, 0, 0], 0.13, c.verde);
    rotulo('Máquina', [x, 0, 0.65], {cor: c.cinza, tipo: 'titulo'});

    const z = 0.14;
    api.line([[x, 1.55, z], [x, 0.44, z]], c.laranja, {opacity: 0.42});
    api.line([[x, -0.44, z], [x, -1.55, z]], c.azul, {opacity: 0.42});
    transferencia(k, [x, 0.44 + calor * escalaEnergia, z], [0, -1, 0], calor, c.laranja);
    transferencia(k, [x, -0.44, z], [0, -1, 0], rejeitado, c.azul);
    transferencia(k, [x + 0.67, 0, z], [1, 0, 0], trabalho, c.verde);
    rotulo(`Qq = ${fmt(calor)} J`, [x + 0.96, 1.03, 0.28], {cor: c.laranja, tipo: 'valor'});
    rotulo(`Qf = ${fmt(rejeitado)} J`, [x + 1.33, -1.29, 0.28], {cor: c.ciano, tipo: 'valor'});
    rotulo(`W = ${fmt(trabalho)} J`, [x + 1.22, -0.67, 0.24], {cor: c.verde, tipo: 'destaque'});
    rotulo('Fontes de Carnot', [x, 2.28, 0.2], {cor: c.cinza, tipo: 'titulo'});

    // S tem uma origem arbitrária. A largura do ciclo é Qq/Tq.
    const entropia = calor / quente;
    const inicio = 0.2 * entropia;
    const fim = inicio + entropia;
    const pontos = [[inicio, quente], [fim, quente], [fim, fria], [inicio, fria]];
    const fechado = [...pontos, pontos[0]];
    const margemT = Math.max(20, Math.round((quente - fria) * 0.23));
    const coresEtapas = [c.laranja, c.roxo, c.ciano, c.roxo];
    const grafico = geral.grafico({
      at: [1.66, -0.02, 0], largura: 2.58, altura: 2.72,
      x: [0, entropia > 0 ? 1.4 * entropia : 1], y: [fria - margemT, quente + margemT],
      series: calor > 0 ? pontos.map((ponto, i) => ({pontos: [ponto, fechado[i + 1]], cor: coresEtapas[i]})) : []
    });
    const {grupo, sx, sy} = grafico;
    rotulo('Ciclo T (K) × S (J/K)', [0.03, 2.27, 0], {parent: grupo, cor: c.ciano, tipo: 'titulo'});
    rotulo(`η Carnot = ${fmt(rendimento)}%`, [-0.16, -2.23, 0],
      {parent: grupo, cor: c.verde, tipo: 'destaque'});
    if (calor > 0) {
      api.solid(new api.THREE.PlaneGeometry(sx(fim) - sx(inicio), sy(quente) - sy(fria)), c.verde,
        {parent: grupo, at: [(sx(inicio) + sx(fim)) / 2, (sy(quente) + sy(fria)) / 2, 0],
          opacity: 0.2, edges: false, mat: {basic: true}});
      const trajeto = fechado.map(([s, T]) => [sx(s), sy(T), 0.08]);
      for (let i = 0; i < pontos.length; i++) {
        const a = k.v.lerp(trajeto[i], trajeto[i + 1], 0.42);
        const b = k.v.lerp(trajeto[i], trajeto[i + 1], 0.58);
        geral.seta(a, b, coresEtapas[i], {parent: grupo, raio: 0.023, ponta: 0.13});
      }
      const marcador = api.ball(trajeto[0], 0.073, c.amarelo, {parent: grupo});
      anima(t => {
        const fase = (t / 1.7) % 4;
        const etapa = Math.floor(fase);
        marcador.position.set(...k.v.lerp(trajeto[etapa], trajeto[etapa + 1], fase - etapa));
      });
    }

    api.caption(`Por ciclo, Qq = ${fmt(calor)} J, Qf = ${fmt(rejeitado)} J, W = ${fmt(trabalho)} J `
      + `e ΔU = ${fmt(variacao)} J. O limite reversível é ${fmt(rendimento)}%. `
      + (calor > 0
        ? `No gráfico, a expansão começa na isoterma quente. As adiabáticas conservam S. A largura vale ${fmt(entropia, 3)} J/K e a área sombreada representa W. `
        : 'Com Qq = 0, o ciclo tem largura nula em entropia e as transferências se anulam. ')
      + 'Máquina, fontes e tempo da animação fora de escala.');
  }

  S.t_156 = {
    title: 'Primeira lei e ciclo de Carnot',
    distance: 8.3,
    yaw: -0.11,
    pitch: 0.12,
    spin: false,
    build: api => ({
      update(p, r) {
        const valores = r.metrics.map(m => +m.value);
        const quente = +p.hot;
        const fria = +p.cold;
        if (p.mode === 'carnot') {
          const [rendimento, trabalho, rejeitado, variacao] = valores;
          ciclo(api, quente, fria, +p.Q, rendimento, trabalho, rejeitado, variacao);
        } else {
          const [variacao, calor, trabalho] = valores;
          processo(api, quente, fria, calor, trabalho, variacao);
        }
      }
    })
  };
})();
