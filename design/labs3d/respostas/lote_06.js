/* lote 06: Física, Energia e quantidade de movimento */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D;
  const VOLTA = 2 * Math.PI;

  // Uma bancada com duas guias e travessas, usada nos ensaios retilíneos.
  function trilho(api, x0, x1, y, z) {
    const {fis, segmentos, cores} = api.kit;
    const largura = x1 - x0;
    fis.bloco([(x0 + x1) / 2, y - 0.12, z], [largura, 0.23, 0.78], cores.cinza);
    const guias = [-0.31, 0.31].map(dz => [[x0, y, z + dz], [x1, y, z + dz]]);
    const travessas = Array.from({length: 13}, (_, i) => {
      const x = x0 + i * largura / 12;
      return [[x, y + 0.01, z - 0.31], [x, y + 0.01, z + 0.31]];
    });
    segmentos(guias.concat(travessas), cores.ciano, {opacity: 0.65});
  }

  function setaHorizontal(kit, x, y, z, dx, cor) {
    if (Math.abs(dx) < 0.0001) return;
    kit.geral.seta([x, y, z], [x + dx, y, z], cor, {raio: 0.033, ponta: 0.21});
  }

  function faixa(kit, x, y, largura, cor) {
    if (largura < 0.002) return;
    kit.fis.bloco([x + largura / 2, y, 0.1], [largura, 0.16, 0.24], cor);
  }

  S.t_140 = {
    title: 'Trabalho de uma força', distance: 9.4, yaw: -0.08, pitch: 0.30, spin: false,
    build: api => ({update(p, r) {
      const k = api.kit;
      const {fis, geral, cores, fmt, rotulo, anima} = k;
      const [W, paralela] = r.metrics.map(m => Math.abs(+m.value) < 1e-10 ? 0 : +m.value);
      const F = +p.F, d = +p.d, graus = +p.theta;
      const theta = graus * Math.PI / 180;
      const eixo = -0.97, inicio = -1.55, fim = inicio + d * 0.31;
      const escala = 0.048;
      const dx = escala * paralela, dy = escala * F * Math.sin(theta);
      const alcance = Math.max(-inicio - dx, fim + dx + 0.3);
      const distancia = Math.max(9.4, 2.65 * (alcance + 0.5), 3 * (dy + 0.5));
      api.frame(distancia);

      trilho(api, -3.20, 3.20, eixo, 0);
      geral.trilha([[inicio, eixo + 0.04, 0], [fim, eixo + 0.04, 0]], cores.ciano);
      const cota = -1.52;
      for (const x of [inicio, fim]) api.line([[x, eixo, 0.39], [x, cota, 0.68]], cores.ciano, {dashed: true});
      geral.medida([inicio, cota, 0.68], [fim, cota, 0.68], null, {cor: cores.ciano, tique: 0.09});
      rotulo(`d = ${fmt(d)} m`, [-0.18 * distancia, -0.194 * distancia, 0], {cor: cores.ciano});

      const bloco = fis.bloco([inicio, eixo + 0.36, 0], [0.88, 0.72, 0.74], cores.azul);
      const origem = [0, 0.25, 0.38];
      const dir = [Math.cos(theta), Math.sin(theta), 0];
      const ponta = [dx, origem[1] + dy, origem[2]];
      const guia = Math.max(1.20, dx + 0.19);
      api.line([origem, [guia, origem[1], origem[2]]], cores.ciano,
        {parent: bloco, dashed: true, dash: 0.13, gap: 0.08, opacity: 0.72});
      geral.seta([guia, origem[1], origem[2]], [guia + 0.16, origem[1], origem[2]], cores.ciano,
        {parent: bloco, raio: 0.015, ponta: 0.08});

      const raioArco = k.clamp(0.55 * F * escala, 0.30, 0.58);
      geral.angulo(origem, [1, 0, 0], dir, raioArco, '',
        {parent: bloco, normal: [0, 0, 1], cor: cores.amarelo});

      // Se os vetores são colineares, separe as setas na face do bloco para que ambas apareçam.
      const yParalela = graus === 0 || graus === 180 ? origem[1] - 0.19 : origem[1];
      const xPerpendicular = graus === 90 ? -0.19 : 0;
      const pontaParalela = [dx, yParalela, origem[2]];
      if (F > 0) {
        if (dy > 0.0001) {
          const pontaPerpendicular = [xPerpendicular, ponta[1], origem[2]];
          geral.seta([xPerpendicular, origem[1], origem[2]], pontaPerpendicular, cores.cinza,
            {parent: bloco, raio: 0.025, ponta: 0.16, opacity: 0.85});
          if (dx !== 0) api.line([pontaPerpendicular, ponta, pontaParalela], cores.cinza,
            {parent: bloco, dashed: true, dash: 0.085, gap: 0.065});
        }
        geral.seta([0, yParalela, origem[2]], pontaParalela, cores.verde,
          {parent: bloco, raio: 0.037, ponta: 0.22});
        geral.seta(origem, ponta, cores.laranja, {parent: bloco, raio: 0.050, ponta: 0.28});
      }
      const linhaValores = -0.283 * distancia;
      rotulo(`F = ${fmt(F)} N`, [-0.23 * distancia, linhaValores, 0], {cor: cores.laranja, tipo: 'valor'});
      rotulo(`θ = ${fmt(graus)}°`, [0, linhaValores, 0], {cor: cores.amarelo, tipo: 'valor'});
      rotulo(`F∥ = ${fmt(paralela)} N`, [0.23 * distancia, linhaValores, 0], {cor: cores.verde, tipo: 'valor'});

      const corTrabalho = W < 0 ? cores.vermelho : cores.ciano;
      rotulo('Trilho', [-0.24 * distancia, 0.248 * distancia, -0.32], {tipo: 'titulo'});
      rotulo(`W = ${fmt(W)} J`, [0.18 * distancia, -0.194 * distancia, 0], {cor: corTrabalho, tipo: 'destaque'});

      if (d > 0 && !api.reduceMotion) anima(t => {
        const fase = Math.min((t % 3.2) / 2.4, 1);
        bloco.position.x = inicio + (fim - inicio) * fase;
      });
      api.caption(`A seta laranja representa a força constante, a verde é a componente paralela e a cinza é a perpendicular. `
        + `W = F∥d = ${fmt(W)} J. A translação ilustra o percurso prescrito. Corpo, vetores e tempo de exibição fora de escala.`);
    }})
  };

  S.t_141 = {
    title: 'Energia cinética e potencial', distance: 11.7, yaw: -0.1, pitch: 0.12, spin: false,
    build: api => ({update(p, r) {
      const {fis, geral, cores, fmt, rotulo, anima} = api.kit;
      const [total, K, Ug, Ue] = r.metrics.map(m => +m.value);
      const m = +p.mass, v = +p.v, h = +p.height, x = +p.x;
      const lado = 0.37 + 0.25 * Math.cbrt(m / 10);
      const yBase = 0.10, topo = yBase + 0.16 * h;
      trilho(api, -3.85, -1.54, yBase, 0);
      const bloco = fis.bloco([-3.51, yBase + lado / 2, 0], lado, cores.azul);
      if (v > 0) {
        geral.seta([-3.49, 1.13, 0], [-3.49 + 1.9 * v / 15, 1.13, 0], cores.ciano, {raio: 0.035});
        anima(t => {bloco.position.x = -3.51 + ((t * v * 0.25) % 1.63);});
      }
      fis.bloco([0, yBase - 0.10, 0], [1.52, 0.20, 0.87], cores.cinza);
      api.line([[0, yBase, 0], [0, 1.80, 0]], cores.cinza, {dashed: true});
      fis.bloco([0, topo + lado / 2, 0], lado, cores.verde);
      geral.medida([0.65, yBase, 0.25], [0.65, topo, 0.25], null, {cor: cores.verde, tique: 0.10});

      const parede = 1.65, livre = 3.63, atual = livre - 1.12 * x;
      fis.bloco([(parede + livre) / 2, yBase - 0.10, 0], [2.49, 0.20, 0.87], cores.cinza);
      fis.bloco([parede - 0.09, yBase + 0.42, 0], [0.18, 0.84, 0.75], cores.cinza);
      fis.mola([parede, yBase + 0.30, 0], [atual, yBase + 0.30, 0], {espiras: 8, raio: 0.16, cor: cores.roxo});
      fis.bloco([atual + 0.19, yBase + 0.30, 0], [0.38, 0.58, 0.58], cores.roxo);
      api.line([[livre, yBase + 0.08, 0.44], [livre, 1.04, 0.44]], cores.cinza, {dashed: true});
      geral.medida([atual, 1.04, 0.44], [livre, 1.04, 0.44], null, {cor: cores.roxo, tique: 0.10});

      rotulo('Cinética', [-2.68, 3.18, 0], {cor: cores.ciano, tipo: 'titulo'});
      rotulo('Gravitacional', [0, 3.18, 0], {cor: cores.verde, tipo: 'titulo'});
      rotulo('Elástica', [2.73, 3.18, 0], {cor: cores.roxo, tipo: 'titulo'});
      rotulo(`v = ${fmt(v)} m/s`, [-2.68, 1.79, 0], {cor: cores.ciano});
      rotulo(`h = ${fmt(h)} m`, [0, 2.46, 0], {cor: cores.verde});
      rotulo(`x = ${fmt(x)} m`, [2.73, 1.79, 0], {cor: cores.roxo});
      rotulo(`m = ${fmt(m)} kg`, [0, -0.42, 0.24], {cor: cores.cinza});
      rotulo(`E total = ${fmt(total)} J`, [0, -3.52, 0.05], {cor: cores.amarelo, tipo: 'destaque'});
      const max = Math.max(15, K, Ug, Ue);
      for (const [px, valor, nome, cor] of [[-2.85, K, 'K', cores.ciano], [0, Ug, 'Uᵍ', cores.verde], [2.77, Ue, 'Uₑ', cores.roxo]]) {
        geral.barra([px, -2.47, 0.05], valor, max, cor, {altura: 1.30, raio: 0.29, rotulo: false});
        rotulo(`${nome} = ${fmt(valor)} J`, [px, -2.78, 0.05], {cor});
      }
      api.caption(`As três bancadas isolam a leitura de cada parcela da mesma configuração. `
        + `A energia total é ${fmt(total)} J e os três medidores usam a mesma escala, até ${fmt(max)} J. `
        + 'A marca tracejada da mola indica o comprimento natural. Bancadas, vetores e tempo de exibição fora de escala.');
    }})
  };

  S.t_142 = {
    title: 'Conservação da energia mecânica', distance: 10.9, yaw: -0.09, pitch: 0.12, spin: false,
    build: api => ({update(p, r) {
      const {fis, geral, cores, fmt, rotulo, anima, clamp} = api.kit;
      const [v, mecanica, dissipada] = r.metrics.map(m => +m.value);
      const [K, U] = r.bars.map(b => +b.value);
      const h0 = +p.h0, fracao = +p.fraction / 100, h = h0 * fracao, m = +p.mass;
      const inicial = mecanica + dissipada;
      const x = -2.33, piso = -1.93, escala = 3.55 / 30;
      const partida = piso + escala * h0, alvo = piso + escala * h;
      const lado = 0.46 + 0.28 * Math.cbrt(m / 10);
      fis.bloco([x, piso - 0.16, 0], [2.58, 0.30, 1.15], cores.cinza);
      api.line([[x, partida, 0], [x, piso, 0]], cores.ciano, {dashed: true, dash: 0.11, gap: 0.07});
      api.circle(0.52, cores.amarelo, {at: [x, partida, 0], n: 40});
      api.circle(0.60, cores.ciano, {at: [x, alvo, 0], n: 40});
      geral.medida([-3.48, piso, 0.28], [-3.48, partida, 0.28], null, {cor: cores.amarelo, tique: 0.10});
      geral.medida([-1.40, piso, 0.28], [-1.40, alvo, 0.28], null, {cor: cores.ciano, tique: 0.10});
      rotulo(`h₀ = ${fmt(h0)} m`, [-3.33, 2.44, 0], {cor: cores.amarelo});
      rotulo(`h = ${fmt(h)} m`, [-1.21, 2.44, 0], {cor: cores.ciano});
      rotulo(`${fmt(m)} kg · ${fmt(v)} m/s`, [x, -2.43, 0.15], {cor: cores.ciano});

      const corpo = fis.bloco([x, alvo + lado / 2, 0], lado, cores.azul);
      if (!api.reduceMotion && v > 0) {
        // Este modelo retira uma fração constante da energia liberada por metro.
        const tempo = 2 * (h0 - h) / v;
        const duracao = 1.35 * tempo;
        anima(t => {
          const progresso = clamp((t % (duracao + 1.15)) / duracao, 0, 1);
          corpo.position.y = partida + lado / 2 - (partida - alvo) * progresso ** 2;
        });
      }
      for (const [px, valor, nome, cor] of [[0.24, U, 'U', cores.verde],
        [1.64, K, 'K', cores.ciano], [3.03, dissipada, 'Diss.', cores.laranja]]) {
        const barra = geral.barra([px, -1.91, 0], valor, inicial, cor, {altura: 3.35, raio: 0.32, rotulo: false});
        rotulo(`${nome} ${fmt(valor)} J`, [0, nome === 'K' ? -1.26 : -0.49, 0],
          {parent: barra, cor, tipo: 'valor'});
      }
      rotulo('Queda', [x, 3.11, 0], {tipo: 'titulo'});
      rotulo('Balanço de energia', [1.70, 3.11, 0], {tipo: 'titulo'});
      rotulo(`E inicial = ${fmt(inicial)} J`, [1.70, 1.81, 0], {cor: cores.cinza});
      rotulo(`E mecânica = ${fmt(mecanica)} J`, [1.70, 2.48, 0], {cor: cores.amarelo, tipo: 'destaque'});
      api.caption(`No nível ciano, E mecânica = ${fmt(mecanica)} J e ${fmt(dissipada)} J foram convertidos em outras formas. `
        + `A dissipação de ${fmt(+p.diss)}% incide só sobre a energia potencial liberada. `
        + 'O topo de cada medidor corresponde à energia inicial deste ensaio. Corpo e tempo de exibição fora de escala.');
    }})
  };

  S.t_143 = {
    title: 'Potência e rendimento', distance: 10.6, yaw: -0.11, pitch: 0.14, spin: false,
    build: api => ({update(p, r) {
      const k = api.kit;
      const {fis, geral, cores, fmt, rotulo, anima} = k;
      const [P, util, perda] = r.metrics.map(m => +m.value);
      const E = +p.E, eta = +p.eta, tempo = +p.t;
      const comprimento = 2.2 + 1.54 * Math.sqrt(E / 5000);
      const wUtil = comprimento * util / E, wPerda = comprimento * perda / E;

      const entrada = [[-3.62, 0.18, 0], [-1.25, 0.18, 0]];
      const trabalho = [[-0.19, 0.42, 0], [0.69, 1.03, 0], [3.36, 1.03, 0]];
      const calor = [[-0.19, -0.13, 0], [0.69, -0.73, 0], [3.36, -0.73, 0]];
      fis.bloco([-0.72, 0.16, 0], [1.12, 1.21, 0.91], cores.cinza);
      rotulo('Máquina', [-0.79, 1.64, 0], {cor: cores.cinza, tipo: 'titulo'});
      for (const [pontos, valor, cor] of [[entrada, E, cores.azul], [trabalho, util, cores.verde], [calor, perda, cores.laranja]]) {
        geral.trilha(pontos, cor, {tracejada: valor === 0, opacity: valor === 0 ? 0.35 : 0.9});
        if (valor > 0) geral.fluxo(pontos, {n: 5, velocidade: 2.45 / Math.sqrt(tempo), cor, linha: false, raio: 0.085});
      }
      rotulo(`Entrada ${fmt(E)} J`, [-2.54, 0.88, 0], {cor: cores.azul});
      rotulo(`Útil ${fmt(util)} J`, [2.27, 1.70, 0], {cor: cores.verde});
      rotulo(`Dissipada ${fmt(perda)} J`, [2.27, -1.20, 0], {cor: cores.laranja});
      faixa(k, 0.50, -1.79, wUtil, cores.verde);
      faixa(k, 0.50 + wUtil, -1.79, wPerda, cores.laranja);
      rotulo(`η = ${fmt(eta)}%`, [2.16, -2.35, 0], {cor: cores.cinza, tipo: 'destaque'});
      rotulo(`P útil = ${fmt(P)} W`, [2.10, 2.43, 0], {cor: cores.verde, tipo: 'destaque'});

      const centro = [-2.49, -1.33, 0.05], raio = 0.65;
      api.circle(raio, cores.cinza, {at: centro, rot: [Math.PI / 2, 0, 0]});
      const sentido = a => [centro[0] + raio * Math.sin(a), centro[1] + raio * Math.cos(a), centro[2]];
      geral.trilha(Array.from({length: 33}, (_, i) => sentido(i / 32 * VOLTA * tempo / 60)), cores.amarelo);
      const ponteiro = api.group();
      ponteiro.position.set(...centro);
      geral.seta([0, 0, 0.05], [0, 0.52, 0.05], cores.amarelo, {parent: ponteiro, raio: 0.027, ponta: 0.12});
      anima(t => {ponteiro.rotation.z = -VOLTA * ((t * 4) % tempo) / 60;});
      rotulo(`Δt = ${fmt(tempo)} s`, [-2.49, -2.24, 0], {cor: cores.amarelo});
      api.caption(`Cada volta do mostrador equivale a 60 s. Para a energia útil de ${fmt(util)} J em ${fmt(tempo)} s, `
        + `a potência média útil é ${fmt(P)} W. A faixa divide a energia fornecida na proporção útil/dissipada. `
        + 'Partículas, tamanho total da faixa e velocidade de exibição fora de escala.');
    }})
  };

  S.t_144 = {
    title: 'Impulso e quantidade de movimento', distance: 11.0, yaw: -0.07, pitch: 0.09, spin: false,
    build: api => ({update(p, r) {
      const k = api.kit;
      const {fis, geral, cores, fmt, rotulo, anima} = k;
      const [I, vf, pf] = r.metrics.map(m => +m.value);
      const F = +p.F, t = +p.t, m = +p.mass, v0 = +p.v0, p0 = m * v0;
      const corImpulso = I < 0 ? cores.laranja : cores.amarelo;
      const {grupo, sx, sy} = geral.grafico({at: [-2.18, -0.12, 0], largura: 3.09, altura: 2.62,
        x: [0, 3], y: [-100, 100], series: [{pontos: [[0, 0], [0, F], [t, F], [t, 0]], cor: corImpulso}]});
      if (I !== 0) {
        api.solid(new api.THREE.PlaneGeometry(sx(t) - sx(0), Math.abs(sy(F))), corImpulso,
          {parent: grupo, at: [(sx(t) + sx(0)) / 2, sy(F) / 2, 0.004], opacity: 0.27, edges: false, mat: {basic: true}});
      }
      if (I !== 0 && !api.reduceMotion) {
        const cursor = api.line([[0, 0, 0.025], [0, sy(F), 0.025]], cores.ciano, {parent: grupo});
        const pausa = 0.8;
        anima(tempo => {cursor.position.x = sx(Math.min(t, tempo % (t + pausa)));});
      }
      rotulo('Força (N) × tempo (s)', [-2.18, 2.28, 0], {cor: cores.cinza, tipo: 'titulo'});
      rotulo('Momento linear', [1.93, 2.28, 0], {cor: cores.cinza, tipo: 'titulo'});
      rotulo('−100', [sx(0) - 0.26, sy(-100) + 0.29, 0], {parent: grupo, cor: cores.cinza, tipo: 'nota'});
      rotulo(`I = ${fmt(I)} N·s`, [-2.18, -2.60, 0], {cor: corImpulso, tipo: 'destaque'});

      const origem = 1.93, z = 0.27;
      const escala = 1.54 / Math.max(10, Math.abs(p0), Math.abs(pf), Math.abs(I));
      for (const [y, valor, nome, cor, tipo] of [[1.16, p0, 'p inicial', cores.ciano, 'valor'],
        [-0.01, I, 'I', corImpulso, 'valor'], [-1.18, pf, 'p final', cores.verde, 'destaque']]) {
        api.line([[origem - 1.62, y, z], [origem + 1.62, y, z]], cores.cinza, {opacity: 0.62});
        api.line([[origem, y - 0.13, z], [origem, y + 0.13, z]], cores.cinza);
        setaHorizontal(k, origem, y, z, valor * escala, cor);
        rotulo(`${nome} = ${fmt(valor)} ${nome === 'I' ? 'N·s' : 'kg·m/s'}`, [origem, y + 0.48, z], {cor, tipo});
      }
      const tamanho = 0.40 + 0.25 * Math.cbrt(m / 20);
      fis.bloco([0.79, -2.42, 0.20], tamanho, cores.azul);
      rotulo(`${fmt(m)} kg`, [1.42, -2.31, z], {cor: cores.ciano});
      rotulo(`${fmt(v0)} → ${fmt(vf)} m/s`, [2.39, -2.98, z], {cor: cores.verde});
      api.caption(`O cursor percorre o intervalo no gráfico de força média. A área com sinal do retângulo dá ${fmt(I)} N·s. `
        + `Nas três réguas, a direita é positiva e a mesma escala representa p inicial, I e p final, pois 1 N·s = 1 kg·m/s. `
        + 'O tamanho do corpo e a escala absoluta dos vetores são ilustrativos.');
    }})
  };

  S.t_145 = {
    title: 'Colisões elásticas e inelásticas', distance: 11.2, yaw: -0.09, pitch: 0.14, spin: false,
    build: api => ({update(p, r) {
      const k = api.kit;
      const {fis, geral, cores, fmt, rotulo, anima} = k;
      const [u1, u2, convertida, momento] = r.metrics.map(m => Math.abs(+m.value) < 1e-10 ? 0 : +m.value);
      const [Ki, Kf] = r.bars.map(b => +b.value);
      const m1 = +p.m1, m2 = +p.m2, v = +p.v, e = +p.e;
      const raio = m => 0.18 + 0.18 * Math.cbrt(m / 10);
      const r1 = raio(m1), r2 = raio(m2), contato = -0.74;
      const x1 = contato - r1, x2 = contato + r2;
      const y = 1.40, z = -0.28;
      trilho(api, -3.98, 3.98, y, z);
      api.line([[contato, y, z + 0.45], [contato, y + 0.77, z + 0.45]], cores.amarelo, {dashed: true});
      const A = fis.bloco([x1, y + 0.24, z], [2 * r1, 0.48, 0.56], cores.ciano);
      const B = fis.bloco([x2, y + 0.24, z], [2 * r2, 0.48, 0.56], cores.laranja);
      const caminho = 1.92, escala = 0.29;
      const ateContato = caminho / (escala * v);
      const depois = 3.42 / (escala * Math.max(v, Math.abs(u1), Math.abs(u2)));
      if (!api.reduceMotion) anima(t => {
        const fase = t % (ateContato + depois + 0.72);
        const posChoque = Math.min(depois, Math.max(0, fase - ateContato));
        A.position.x = x1 - escala * v * Math.max(0, ateContato - fase) + escala * u1 * posChoque;
        B.position.x = x2 + escala * u2 * posChoque;
      });
      rotulo(`m₁ = ${fmt(m1)} kg`, [-2.64, 2.42, z], {cor: cores.ciano});
      rotulo(`p total = ${fmt(momento)} kg·m/s`, [0, 3.06, z], {cor: cores.amarelo, tipo: 'destaque'});
      rotulo(`m₂ = ${fmt(m2)} kg`, [2.64, 2.42, z], {cor: cores.laranja});

      const escalaV = 1.54 / Math.max(v, Math.abs(u1), Math.abs(u2), 10);
      for (const [px, inicial, final, i, cor] of [[-2.12, v, u1, '₁', cores.ciano], [2.12, 0, u2, '₂', cores.laranja]]) {
        for (const [py, valor, nome] of [[0.44, inicial, `v${i}`], [-0.57, final, `v′${i}`]]) {
          api.line([[px - 1.50, py, 0.26], [px + 1.50, py, 0.26]], cores.cinza, {opacity: 0.63});
          api.line([[px, py - 0.12, 0.26], [px, py + 0.12, 0.26]], cores.cinza);
          setaHorizontal(k, px, py, 0.26, valor * escalaV, cor);
          rotulo(`${nome} = ${fmt(valor)} m/s`, [px, py + 0.38, 0.26], {cor});
        }
      }
      const largura = 3.71, restante = largura * Kf / Ki;
      faixa(k, -1.84, -1.43, largura, cores.cinza);
      faixa(k, -1.84, -2.22, restante, cores.verde);
      faixa(k, -1.84 + restante, -2.22, largura * convertida / Ki, cores.laranja);
      rotulo('Antes', [-2.86, -1.37, 0], {cor: cores.cinza, tipo: 'titulo'});
      rotulo('Depois', [-2.86, -2.14, 0], {cor: cores.verde, tipo: 'titulo'});
      rotulo(`${fmt(Ki)} J`, [2.84, -1.41, 0], {cor: cores.cinza, tipo: 'valor'});
      rotulo(`${fmt(Kf)} J`, [2.84, -2.12, 0], {cor: cores.verde, tipo: 'valor'});
      rotulo(`Convertida ${fmt(convertida)} J`, [1.94, -2.98, 0], {cor: cores.laranja, tipo: 'destaque'});
      api.caption(`Com e = ${fmt(e)}, o momento total é ${fmt(momento)} kg·m/s antes e depois. Na faixa inferior, o trecho laranja `
        + 'mostra a parcela da energia cinética inicial que se converte em outras formas. '
        + 'Os quatro vetores de velocidade compartilham a mesma escala do ensaio. Pista, corpos e tempo de exibição fora de escala.');
    }})
  };
})();
