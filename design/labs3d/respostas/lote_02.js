/* lote 02: Física, Cinemática */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D;

  const PAL = {
    azul: '#3d7bfd',
    roxo: '#a78bfa',
    laranja: '#fbae5c',
    ciano: '#5cc8f0',
    verde: '#5fdc9e',
    amarelo: '#ffd84d',
    vermelho: '#ef5350',
    cinza: '#8fa3c7'
  };

  function num(v, def) {
    const n = Number(v);
    return Number.isFinite(n) ? n : def;
  }

  function clamp(x, lo, hi) {
    return x < lo ? lo : x > hi ? hi : x;
  }

  function fmt(x, dec) {
    if (!Number.isFinite(x)) return '0';
    const d = dec == null ? 2 : dec;
    const lim = Math.pow(10, -d - 2);
    const v = Math.abs(x) < lim ? 0 : x;
    return v.toLocaleString('pt-BR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: d
    });
  }

  function dist3(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  function safeArrow(api, a, b, cor, o) {
    if (dist3(a, b) < 1e-3) return null;
    return api.arrow(a, b, cor, o);
  }

  function safeStick(api, a, b, r, cor, o) {
    if (dist3(a, b) < 1e-3) return null;
    return api.stick(a, b, r, cor, o);
  }

  function criarCarrinho(api, corCorpo, corCabine, pai) {
    const T = api.THREE;
    const g = api.group(pai);
    api.solid(new T.BoxGeometry(0.72, 0.24, 0.42), corCorpo, { parent: g, at: [0, 0.22, 0] });
    api.solid(new T.BoxGeometry(0.36, 0.16, 0.36), corCabine, { parent: g, at: [-0.04, 0.41, 0], opacity: 0.88 });
    const rodaGeo = new T.CylinderGeometry(0.095, 0.095, 0.07, 12);
    rodaGeo.rotateX(Math.PI / 2);
    const rPos = [
      [-0.22, 0.1, -0.22],
      [0.22, 0.1, -0.22],
      [-0.22, 0.1, 0.22],
      [0.22, 0.1, 0.22]
    ];
    for (let i = 0; i < rPos.length; i++) {
      api.solid(rodaGeo, PAL.cinza, { parent: g, at: rPos[i], edges: false });
    }
    return g;
  }

  function criarAreaPoligono(api, pts2D, yZero, zPos, cor, opacidade) {
    const T = api.THREE;
    if (pts2D.length < 2) return null;
    const verts = [];
    for (let i = 0; i < pts2D.length - 1; i++) {
      const x0 = pts2D[i][0], y0 = pts2D[i][1];
      const x1 = pts2D[i + 1][0], y1 = pts2D[i + 1][1];
      verts.push(
        x0, yZero, zPos,
        x1, yZero, zPos,
        x1, y1, zPos,
        x0, yZero, zPos,
        x1, y1, zPos,
        x0, y0, zPos
      );
    }
    if (!verts.length) return null;
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(verts), 3));
    geo.computeVertexNormals();
    return api.add(new T.Mesh(geo, api.mat(cor, { opacity: opacidade == null ? 0.28 : opacidade, side: T.DoubleSide })));
  }

  /* =========================================================================
     t_125 — Movimento uniforme (MU)
     ========================================================================= */
  S['t_125'] = {
    title: 'Movimento uniforme (MU) e gráfico s × t',
    distance: 12,
    yaw: -0.32,
    pitch: 0.26,
    spin: false,
    build: api => ({
      update(p) {
        const T = api.THREE;
        const s0 = clamp(num(p.s0, 0), -30, 30);
        const v = clamp(num(p.v, 5), -15, 15);
        const tSel = clamp(num(p.t, 3), 0, 10);

        const sAtual = s0 + v * tSel;
        const ds = v * tSel;
        const dist = Math.abs(ds);
        const sFim10 = s0 + v * 10;

        const maxS = Math.max(Math.abs(s0), Math.abs(sAtual), 20);
        const halfTrack = 4.2;
        const mapS = val => clamp((val / maxS) * halfTrack, -halfTrack, halfTrack);

        const zTrack = 1.25;
        const yTrack = -1.15;

        // Pista 3D
        api.solid(new T.BoxGeometry(9.0, 0.16, 1.1), PAL.cinza, { at: [0, yTrack - 0.08, zTrack], opacity: 0.3 });
        safeStick(api, [-4.35, yTrack + 0.01, zTrack - 0.28], [4.35, yTrack + 0.01, zTrack - 0.28], 0.02, PAL.cinza);
        safeStick(api, [-4.35, yTrack + 0.01, zTrack + 0.28], [4.35, yTrack + 0.01, zTrack + 0.28], 0.02, PAL.cinza);

        // Marco da origem (0 m)
        safeStick(api, [0, yTrack, zTrack - 0.52], [0, yTrack + 0.45, zTrack - 0.52], 0.03, PAL.cinza);
        api.label('0 m', [0, yTrack - 0.35, zTrack + 0.58], { color: PAL.cinza, cls: 'x3d-small' });

        // Marco de s0
        const xS0 = mapS(s0);
        const xS = mapS(sAtual);
        safeStick(api, [xS0, yTrack, zTrack - 0.46], [xS0, yTrack + 0.62, zTrack - 0.46], 0.035, PAL.verde);
        api.ball([xS0, yTrack + 0.66, zTrack - 0.46], 0.08, PAL.verde);
        api.label(`s₀ = ${fmt(s0, 1)} m`, [xS0, yTrack + 0.96, zTrack - 0.46], { color: PAL.verde, cls: 'x3d-small' });

        // Marcas estroboscópicas igualmente espaçadas (1 s)
        const nMarcas = Math.floor(tSel);
        for (let k = 1; k <= nMarcas; k++) {
          const xk = mapS(s0 + v * k);
          api.ball([xk, yTrack + 0.06, zTrack], 0.055, PAL.amarelo, { opacity: 0.85 });
        }

        // Vetor deslocamento Δs
        if (Math.abs(xS - xS0) > 0.06) {
          safeArrow(api, [xS0, yTrack - 0.36, zTrack + 0.35], [xS, yTrack - 0.36, zTrack + 0.35], PAL.laranja);
          api.label(`Δs = ${fmt(ds, 1)} m`, [(xS0 + xS) * 0.5, yTrack - 0.66, zTrack + 0.35], {
            color: PAL.laranja,
            cls: 'x3d-small'
          });
        }

        // Carrinho e vetor velocidade v
        const carro = criarCarrinho(api, PAL.azul, PAL.ciano);
        carro.position.set(xS, yTrack, zTrack);
        if (Math.abs(v) > 1e-3) {
          const sgn = v > 0 ? 1 : -1;
          const lenV = clamp(0.45 + (Math.abs(v) / 15) * 1.4, 0.45, 1.85);
          safeArrow(api, [sgn * 0.38, 0.25, 0], [sgn * (0.38 + lenV), 0.25, 0], PAL.ciano, { parent: carro });
        }
        api.label(`s(${fmt(tSel, 1)} s) = ${fmt(sAtual, 1)} m`, [clamp(xS, -3.6, 3.6), yTrack + 1.05, zTrack + 0.2], {
          color: PAL.azul
        });
        api.label(`v = ${fmt(v, 1)} m/s`, [clamp(xS, -3.5, 3.5), yTrack + 1.48, zTrack + 0.2], {
          color: PAL.ciano,
          cls: 'x3d-small'
        });

        // Gráfico 3D s × t ao fundo
        const zG = -1.95;
        const xG0 = -3.4, xG1 = 3.4;
        const yGZero = 1.05;
        const hG = 1.65;
        const maxSG = Math.max(Math.abs(s0), Math.abs(sFim10), Math.abs(sAtual), 20);
        const mapTG = tau => xG0 + (tau / 10) * (xG1 - xG0);
        const mapSG = val => yGZero + clamp(val / maxSG, -1, 1) * hG;

        api.solid(new T.BoxGeometry(7.4, hG * 2 + 0.5, 0.06), PAL.cinza, {
          at: [0, yGZero, zG - 0.08],
          opacity: 0.14,
          edges: true
        });
        safeArrow(api, [xG0, yGZero, zG], [xG1 + 0.35, yGZero, zG], PAL.cinza);
        safeArrow(api, [xG0, yGZero - hG, zG], [xG0, yGZero + hG + 0.3, zG], PAL.cinza);
        api.label('t (s)', [xG1 + 0.55, yGZero - 0.15, zG], { color: PAL.cinza, cls: 'x3d-small' });
        api.label('s (m)', [xG0 - 0.1, yGZero + hG + 0.5, zG], { color: PAL.cinza, cls: 'x3d-small' });

        api.line([[mapTG(0), mapSG(s0), zG + 0.02], [mapTG(10), mapSG(sFim10), zG + 0.02]], PAL.cinza, { dashed: true });
        if (tSel > 0.02) {
          api.line([[mapTG(0), mapSG(s0), zG + 0.05], [mapTG(tSel), mapSG(sAtual), zG + 0.05]], PAL.azul);
          api.line([
            [mapTG(0), mapSG(s0), zG + 0.04],
            [mapTG(tSel), mapSG(s0), zG + 0.04],
            [mapTG(tSel), mapSG(sAtual), zG + 0.04]
          ], PAL.laranja, { dashed: true });
        }
        const pontoG = api.ball([mapTG(tSel), mapSG(sAtual), zG + 0.08], 0.11, PAL.amarelo, { glow: 0xffd84d });

        if (!api.reduceMotion && tSel > 0.05) {
          const periodo = clamp(1.6 + tSel * 0.25, 1.8, 4.2);
          api.tick = t => {
            const u = (t % periodo) / periodo;
            const tau = u * tSel;
            const sTau = s0 + v * tau;
            carro.position.x = mapS(sTau);
            pontoG.position.set(mapTG(tau), mapSG(sTau), zG + 0.08);
          };
        }

        const tipo = v === 0 ? 'repouso' : (v > 0 ? 'movimento progressivo (v > 0)' : 'movimento retrógrado (v < 0)');
        api.caption(`MU em ${tipo}: s(${fmt(tSel, 1)} s) = ${fmt(sAtual, 1)} m, Δs = ${fmt(ds, 1)} m, distância = ${fmt(dist, 1)} m. Espaçamentos iguais a cada segundo confirmam v constante. Escala adaptativa.`);
      }
    })
  };

  /* =========================================================================
     t_126 — Movimento uniformemente variado (MUV)
     ========================================================================= */
  S['t_126'] = {
    title: 'Movimento uniformemente variado (MUV)',
    distance: 12,
    yaw: -0.32,
    pitch: 0.26,
    spin: false,
    build: api => ({
      update(p) {
        const T = api.THREE;
        const v0 = clamp(num(p.v0, 3), -10, 10);
        const a = clamp(num(p.a, 2), -5, 5);
        const tSel = clamp(num(p.t, 2), 0, 10);

        const vAtual = v0 + a * tSel;
        const sAtual = v0 * tSel + 0.5 * a * tSel * tSel;
        const hasInv = Math.abs(a) > 1e-4 && (-v0 / a) > 1e-3 && (-v0 / a) < tSel - 1e-3;
        const tInv = hasInv ? (-v0 / a) : null;
        const sInv = hasInv ? (v0 * tInv + 0.5 * a * tInv * tInv) : 0;
        const distTotal = hasInv ? (Math.abs(sInv) + Math.abs(sAtual - sInv)) : Math.abs(sAtual);

        const maxS = Math.max(Math.abs(sAtual), Math.abs(sInv), 12);
        const halfTrack = 4.2;
        const mapS = val => clamp((val / maxS) * halfTrack, -halfTrack, halfTrack);

        const zTrack = 1.25;
        const yTrack = -1.2;

        // Pista 3D
        api.solid(new T.BoxGeometry(9.0, 0.16, 1.15), PAL.cinza, { at: [0, yTrack - 0.08, zTrack], opacity: 0.3 });
        safeStick(api, [-4.35, yTrack + 0.01, zTrack - 0.3], [4.35, yTrack + 0.01, zTrack - 0.3], 0.02, PAL.cinza);
        safeStick(api, [-4.35, yTrack + 0.01, zTrack + 0.3], [4.35, yTrack + 0.01, zTrack + 0.3], 0.02, PAL.cinza);

        safeStick(api, [0, yTrack, zTrack - 0.48], [0, yTrack + 0.52, zTrack - 0.48], 0.03, PAL.cinza);
        api.label('s₀ = 0 m', [0, yTrack - 0.36, zTrack + 0.58], { color: PAL.cinza, cls: 'x3d-small' });

        // Marcas estroboscópicas quadráticas
        const nStrob = clamp(Math.round(Math.max(4, tSel)), 4, 10);
        for (let k = 1; k <= nStrob; k++) {
          const tau = (tSel * k) / nStrob;
          const sTau = v0 * tau + 0.5 * a * tau * tau;
          api.ball([mapS(sTau), yTrack + 0.06, zTrack + (hasInv && tau > tInv ? 0.16 : -0.12)], 0.055, PAL.amarelo, { opacity: 0.8 });
        }

        // Marco de inversão de sentido (v = 0)
        if (hasInv) {
          const xInv = mapS(sInv);
          safeStick(api, [xInv, yTrack, zTrack - 0.45], [xInv, yTrack + 0.8, zTrack - 0.45], 0.035, PAL.vermelho);
          api.ball([xInv, yTrack + 0.84, zTrack - 0.45], 0.09, PAL.vermelho);
          api.label(`Inversão (v=0) em t=${fmt(tInv, 2)} s`, [clamp(xInv, -3.2, 3.2), yTrack + 1.15, zTrack - 0.48], {
            color: PAL.vermelho,
            cls: 'x3d-small'
          });
        }

        // Carrinho + vetores v (ciano) e a (laranja)
        const xS = mapS(sAtual);
        const carro = criarCarrinho(api, PAL.roxo, PAL.azul);
        carro.position.set(xS, yTrack, zTrack);

        if (Math.abs(vAtual) > 0.08) {
          const sgn = vAtual > 0 ? 1 : -1;
          const len = clamp(0.35 + (Math.abs(vAtual) / 40) * 1.8, 0.35, 2.0);
          safeArrow(api, [sgn * 0.36, 0.26, 0], [sgn * (0.36 + len), 0.26, 0], PAL.ciano, { parent: carro });
        }
        if (Math.abs(a) > 1e-3) {
          const sgnA = a > 0 ? 1 : -1;
          const lenA = clamp(0.4 + (Math.abs(a) / 5) * 1.3, 0.4, 1.7);
          safeArrow(api, [0, 0.72, 0], [sgnA * lenA, 0.72, 0], PAL.laranja, { parent: carro });
        }

        api.label(`s = ${fmt(sAtual, 1)} m`, [clamp(xS, -3.5, 3.5), yTrack + 1.15, zTrack + 0.25], { color: PAL.roxo });
        api.label(`v = ${fmt(vAtual, 1)} m/s | a = ${fmt(a, 1)} m/s²`, [clamp(xS, -3.2, 3.2), yTrack + 1.56, zTrack + 0.25], {
          color: PAL.ciano,
          cls: 'x3d-small'
        });

        // Gráfico 3D v × t com área orientada
        const zG = -1.95;
        const xG0 = -3.4, xG1 = 3.4;
        const yGZero = 1.05;
        const hG = 1.55;
        const vFim10 = v0 + a * 10;
        const maxVG = Math.max(Math.abs(v0), Math.abs(vAtual), Math.abs(vFim10), 10);
        const mapTG = tau => xG0 + (tau / 10) * (xG1 - xG0);
        const mapVG = val => yGZero + clamp(val / maxVG, -1, 1) * hG;

        api.solid(new T.BoxGeometry(7.4, hG * 2 + 0.45, 0.06), PAL.cinza, {
          at: [0, yGZero, zG - 0.08],
          opacity: 0.14,
          edges: true
        });
        safeArrow(api, [xG0, yGZero, zG], [xG1 + 0.35, yGZero, zG], PAL.cinza);
        safeArrow(api, [xG0, yGZero - hG, zG], [xG0, yGZero + hG + 0.3, zG], PAL.cinza);
        api.label('t (s)', [xG1 + 0.55, yGZero - 0.15, zG], { color: PAL.cinza, cls: 'x3d-small' });
        api.label('v (m/s)', [xG0 - 0.1, yGZero + hG + 0.5, zG], { color: PAL.cinza, cls: 'x3d-small' });

        api.line([[mapTG(0), mapVG(v0), zG + 0.02], [mapTG(10), mapVG(vFim10), zG + 0.02]], PAL.cinza, { dashed: true });
        if (tSel > 0.02) {
          api.line([[mapTG(0), mapVG(v0), zG + 0.06], [mapTG(tSel), mapVG(vAtual), zG + 0.06]], PAL.ciano);
          if (hasInv) {
            criarAreaPoligono(api, [[mapTG(0), mapVG(v0)], [mapTG(tInv), yGZero]], yGZero, zG + 0.03, v0 >= 0 ? PAL.verde : PAL.vermelho, 0.32);
            criarAreaPoligono(api, [[mapTG(tInv), yGZero], [mapTG(tSel), mapVG(vAtual)]], yGZero, zG + 0.03, vAtual >= 0 ? PAL.verde : PAL.vermelho, 0.32);
          } else {
            const corArea = (v0 + vAtual) >= 0 ? PAL.verde : PAL.vermelho;
            criarAreaPoligono(api, [[mapTG(0), mapVG(v0)], [mapTG(tSel), mapVG(vAtual)]], yGZero, zG + 0.03, corArea, 0.32);
          }
        }
        const pontoG = api.ball([mapTG(tSel), mapVG(vAtual), zG + 0.08], 0.11, PAL.amarelo, { glow: 0xffd84d });

        if (!api.reduceMotion && tSel > 0.05) {
          const periodo = clamp(1.8 + tSel * 0.24, 2.0, 4.4);
          api.tick = t => {
            const u = (t % periodo) / periodo;
            const tau = u * tSel;
            const sTau = v0 * tau + 0.5 * a * tau * tau;
            const vTau = v0 + a * tau;
            carro.position.x = mapS(sTau);
            pontoG.position.set(mapTG(tau), mapVG(vTau), zG + 0.08);
          };
        }

        const regime = Math.abs(a) < 1e-3
          ? 'movimento uniforme (a = 0)'
          : (vAtual * a > 0 ? 'acelerado (v e a com mesmo sinal)' : (vAtual * a < 0 ? 'retardado (v e a com sinais opostos)' : 'instante de inversão (v = 0)'));
        api.caption(`MUV (${regime}): em t = ${fmt(tSel, 1)} s, s = ${fmt(sAtual, 1)} m, v = ${fmt(vAtual, 1)} m/s e distância percorrida = ${fmt(distTotal, 1)} m. A área sombreada sob v(t) equivale ao deslocamento. Escala adaptativa.`);
      }
    })
  };

  /* =========================================================================
     t_127 — Queda livre e lançamento vertical
     ========================================================================= */
  S['t_127'] = {
    title: 'Queda livre e lançamento vertical',
    distance: 11.5,
    yaw: -0.35,
    pitch: 0.22,
    spin: false,
    build: api => ({
      update(p) {
        const T = api.THREE;
        const g = 9.81;
        const h0 = clamp(num(p.h0, 20), 1, 60);
        const v0 = clamp(num(p.v0, 0), 0, 30);
        const pct = clamp(num(p.pct, 50), 0, 100);

        const tTotal = (v0 + Math.sqrt(v0 * v0 + 2 * g * h0)) / g;
        const tAtual = (pct / 100) * tTotal;
        const yAtual = Math.max(0, h0 + v0 * tAtual - 0.5 * g * tAtual * tAtual);
        const vyAtual = v0 - g * tAtual;
        const tSubida = v0 / g;
        const hMax = h0 + (v0 * v0) / (2 * g);

        const ySolo = -2.5;
        const alturaVis = 5.0;
        const scY = alturaVis / Math.max(hMax, 1);
        const mapY = h => ySolo + clamp(h, 0, hMax * 1.05) * scY;

        // Solo e torre de lançamento
        api.solid(new T.BoxGeometry(6.8, 0.16, 3.6), PAL.cinza, { at: [0, ySolo - 0.08, 0], opacity: 0.35 });

        const h0Vis = h0 * scY;
        const xTorre = -1.75;
        api.solid(new T.BoxGeometry(0.95, h0Vis, 0.95), PAL.cinza, {
          at: [xTorre, ySolo + h0Vis * 0.5, 0],
          opacity: 0.42
        });
        api.solid(new T.BoxGeometry(1.55, 0.12, 0.72), PAL.roxo, {
          at: [xTorre + 0.5, mapY(h0) - 0.06, 0],
          opacity: 0.75
        });
        api.label(`h₀ = ${fmt(h0, 1)} m`, [xTorre - 0.85, mapY(h0), 0], { color: PAL.roxo, cls: 'x3d-small' });

        // Régua vertical
        const xRegua = -3.1;
        safeStick(api, [xRegua, ySolo, 0], [xRegua, mapY(hMax) + 0.25, 0], 0.03, PAL.cinza);
        for (let k = 0; k <= 4; k++) {
          const yk = mapY((hMax * k) / 4);
          safeStick(api, [xRegua - 0.12, yk, 0], [xRegua + 0.12, yk, 0], 0.02, PAL.cinza);
        }
        api.label(`h_máx = ${fmt(hMax, 1)} m`, [xRegua, mapY(hMax) + 0.45, 0], { color: PAL.amarelo, cls: 'x3d-small' });
        api.line([[-3.0, mapY(hMax), 0], [2.2, mapY(hMax), 0]], PAL.amarelo, { dashed: true });

        // Trajetória (subida e descida levemente separadas em X para leitura)
        const xSub = -0.35;
        const xDesc = v0 > 0.2 ? 0.25 : 0;
        const xParaT = tau => {
          if (v0 <= 0.2) return 0;
          if (tau <= tSubida) return xSub;
          const u = clamp((tau - tSubida) / Math.max(tTotal - tSubida, 1e-4), 0, 1);
          return xSub + (xDesc - xSub) * Math.min(1, u * 4);
        };

        const trPts = [];
        for (let i = 0; i <= 36; i++) {
          const tau = (tTotal * i) / 36;
          const h = Math.max(0, h0 + v0 * tau - 0.5 * g * tau * tau);
          trPts.push([xParaT(tau), mapY(h), 0]);
        }
        api.line(trPts, PAL.cinza, { dashed: true });

        // Estroboscópio (8 intervalos iguais de tempo)
        for (let k = 1; k < 8; k++) {
          const tau = (tTotal * k) / 8;
          const h = Math.max(0, h0 + v0 * tau - 0.5 * g * tau * tau);
          api.ball([xParaT(tau), mapY(h), 0], 0.075, tau < tSubida ? PAL.verde : PAL.laranja, { opacity: 0.55 });
        }

        // Corpo na fração selecionada (pct)
        const xAtual = xParaT(tAtual);
        const yPos = mapY(yAtual);
        api.ball([xAtual, yPos, 0], 0.24, PAL.azul, { glow: 0x3d7bfd });

        if (Math.abs(vyAtual) > 0.15) {
          const sgnV = vyAtual > 0 ? 1 : -1;
          const lenV = clamp(0.35 + (Math.abs(vyAtual) / 35) * 1.6, 0.35, 1.85);
          safeArrow(api, [xAtual, yPos, 0.05], [xAtual, yPos + sgnV * lenV, 0.05], PAL.ciano);
        }
        safeArrow(api, [xAtual + 0.42, yPos + 0.35, 0], [xAtual + 0.42, yPos - 0.65, 0], PAL.vermelho);
        api.label('g = 9,81 m/s²', [xAtual + 1.25, yPos - 0.2, 0], { color: PAL.vermelho, cls: 'x3d-small' });

        api.label(`y = ${fmt(yAtual, 1)} m`, [xAtual - 1.05, yPos + 0.25, 0.15], { color: PAL.azul });
        api.label(`vy = ${fmt(vyAtual, 1)} m/s`, [xAtual - 1.05, yPos - 0.2, 0.15], { color: PAL.ciano, cls: 'x3d-small' });
        api.label(`t = ${fmt(tAtual, 2)} s / ${fmt(tTotal, 2)} s`, [1.55, ySolo + 0.35, 0], { color: PAL.verde, cls: 'x3d-small' });

        // Pista paralela animada em tempo contínuo
        const xLive = 1.85;
        safeStick(api, [xLive, ySolo, 0], [xLive, mapY(hMax), 0], 0.018, PAL.cinza);
        const liveBall = api.ball([xLive, mapY(h0), 0], 0.16, PAL.verde, { opacity: 0.85 });
        api.label('Voo contínuo', [xLive, mapY(hMax) + 0.35, 0], { color: PAL.verde, cls: 'x3d-small' });

        if (api.reduceMotion) {
          liveBall.position.y = yPos;
        } else {
          const periodo = clamp(tTotal, 1.2, 5.0);
          api.tick = t => {
            const tau = ((t % periodo) / periodo) * tTotal;
            const h = Math.max(0, h0 + v0 * tau - 0.5 * g * tau * tau);
            liveBall.position.y = mapY(h);
          };
        }

        const fase = v0 > 0.1 && Math.abs(vyAtual) < 0.35
          ? 'no ponto mais alto (vy ≈ 0, mas g continua para baixo)'
          : (vyAtual > 0 ? 'em subida desacelerada' : 'em descida acelerada');
        api.caption(`Fração ${fmt(pct, 0)}% do voo (t = ${fmt(tAtual, 2)} s de ${fmt(tTotal, 2)} s): corpo ${fase}, y = ${fmt(yAtual, 1)} m, vy = ${fmt(vyAtual, 1)} m/s, h_máx = ${fmt(hMax, 1)} m. Escala vertical adaptativa.`);
      }
    })
  };

  /* =========================================================================
     t_128 — Gráficos do movimento
     ========================================================================= */
  S['t_128'] = {
    title: 'Gráficos s×t, v×t e a×t: inclinação e área',
    distance: 12.2,
    yaw: -0.28,
    pitch: 0.24,
    spin: false,
    build: api => ({
      update(p) {
        const T = api.THREE;
        const v0 = clamp(num(p.v0, -4), -10, 10);
        const a = clamp(num(p.a, 2), -3, 3);
        const tFim = clamp(num(p.t, 5), 1, 10);
        const view = (p.view === 'v' || p.view === 'a') ? p.view : 's';

        const vf = v0 + a * tFim;
        const ds = v0 * tFim + 0.5 * a * tFim * tFim;
        const dv = a * tFim;

        const x0 = -3.4, x1 = 3.4;
        const yMid = 0.75;
        const halfH = 1.75;
        const zMain = 0.25;
        const mapT = tau => x0 + (tau / tFim) * (x1 - x0);

        api.solid(new T.BoxGeometry(7.6, halfH * 2 + 0.65, 0.08), PAL.cinza, {
          at: [0, yMid, zMain - 0.1],
          opacity: 0.14,
          edges: true
        });
        safeArrow(api, [x0, yMid, zMain], [x1 + 0.35, yMid, zMain], PAL.cinza);
        safeArrow(api, [x0, yMid - halfH, zMain], [x0, yMid + halfH + 0.3, zMain], PAL.cinza);
        api.label(`t = ${fmt(tFim, 1)} s`, [x1, yMid - 0.32, zMain], { color: PAL.cinza, cls: 'x3d-small' });

        const fnVal = tau => {
          if (view === 's') return v0 * tau + 0.5 * a * tau * tau;
          if (view === 'v') return v0 + a * tau;
          return a;
        };

        let maxAbsY = 1;
        const nSamples = 40;
        for (let i = 0; i <= nSamples; i++) {
          maxAbsY = Math.max(maxAbsY, Math.abs(fnVal((tFim * i) / nSamples)));
        }
        maxAbsY = Math.max(maxAbsY, view === 'a' ? 3.5 : 5);
        const mapY = val => yMid + clamp(val / maxAbsY, -1, 1) * halfH;

        const corAtiva = view === 's' ? PAL.azul : (view === 'v' ? PAL.ciano : PAL.laranja);
        const unidY = view === 's' ? 's (m)' : (view === 'v' ? 'v (m/s)' : 'a (m/s²)');
        api.label(unidY, [x0 - 0.1, yMid + halfH + 0.5, zMain], { color: corAtiva });

        const curvePts = [];
        for (let i = 0; i <= nSamples; i++) {
          const tau = (tFim * i) / nSamples;
          curvePts.push([mapT(tau), mapY(fnVal(tau)), zMain + 0.06]);
        }
        api.line(curvePts, corAtiva);

        if (view === 's') {
          const dTau = tFim * 0.25;
          const tA = Math.max(0, tFim - dTau);
          const sA = ds - vf * (tFim - tA);
          api.line([[mapT(tA), mapY(sA), zMain + 0.08], [mapT(tFim), mapY(ds), zMain + 0.08]], PAL.ciano);
          api.label(`Inclinação tangente = v(${fmt(tFim, 0)} s) = ${fmt(vf, 1)} m/s`, [0.3, yMid + halfH + 0.35, zMain], {
            color: PAL.ciano,
            cls: 'x3d-small'
          });
          api.label(`s(${fmt(tFim, 0)} s) = ${fmt(ds, 1)} m`, [x1 - 0.3, clamp(mapY(ds) + 0.32, yMid - halfH, yMid + halfH + 0.1), zMain + 0.1], {
            color: PAL.azul,
            cls: 'x3d-small'
          });
        } else if (view === 'v') {
          const hasZero = Math.abs(a) > 1e-4 && (-v0 / a) > 1e-3 && (-v0 / a) < tFim - 1e-3;
          if (hasZero) {
            const tZ = -v0 / a;
            criarAreaPoligono(api, [[mapT(0), mapY(v0)], [mapT(tZ), yMid]], yMid, zMain + 0.03, v0 >= 0 ? PAL.verde : PAL.vermelho, 0.32);
            criarAreaPoligono(api, [[mapT(tZ), yMid], [mapT(tFim), mapY(vf)]], yMid, zMain + 0.03, vf >= 0 ? PAL.verde : PAL.vermelho, 0.32);
            api.ball([mapT(tZ), yMid, zMain + 0.09], 0.09, PAL.amarelo);
            api.label(`v=0 em ${fmt(tZ, 2)} s`, [mapT(tZ), yMid - 0.35, zMain + 0.1], { color: PAL.amarelo, cls: 'x3d-small' });
          } else {
            const corArea = (v0 + vf) >= 0 ? PAL.verde : PAL.vermelho;
            criarAreaPoligono(api, [[mapT(0), mapY(v0)], [mapT(tFim), mapY(vf)]], yMid, zMain + 0.03, corArea, 0.32);
          }
          api.label(`Área orientada = Δs = ${fmt(ds, 1)} m`, [0.3, yMid + halfH + 0.35, zMain], {
            color: ds >= 0 ? PAL.verde : PAL.vermelho,
            cls: 'x3d-small'
          });
          api.label(`Inclinação = a = ${fmt(a, 1)} m/s²`, [x1 - 0.5, clamp(mapY(vf) + 0.32, yMid - halfH, yMid + halfH), zMain + 0.1], {
            color: PAL.laranja,
            cls: 'x3d-small'
          });
        } else {
          if (Math.abs(a) > 1e-3) {
            criarAreaPoligono(api, [[mapT(0), mapY(a)], [mapT(tFim), mapY(a)]], yMid, zMain + 0.03, a > 0 ? PAL.verde : PAL.vermelho, 0.32);
          }
          api.label(`Área = Δv = ${fmt(dv, 1)} m/s (v: ${fmt(v0, 1)} → ${fmt(vf, 1)})`, [0.3, yMid + halfH + 0.35, zMain], {
            color: PAL.laranja,
            cls: 'x3d-small'
          });
        }

        // Painel secundário ao fundo
        const zBack = -1.75;
        const secTipo = view === 's' ? 'v' : (view === 'v' ? 's' : 'v');
        const secFn = tau => (secTipo === 's' ? v0 * tau + 0.5 * a * tau * tau : v0 + a * tau);
        let maxSec = 5;
        for (let i = 0; i <= 20; i++) maxSec = Math.max(maxSec, Math.abs(secFn((tFim * i) / 20)));
        const mapSecY = val => yMid + clamp(val / maxSec, -1, 1) * (halfH * 0.78);
        const secPts = [];
        for (let i = 0; i <= 24; i++) {
          const tau = (tFim * i) / 24;
          secPts.push([mapT(tau), mapSecY(secFn(tau)), zBack]);
        }
        api.line([[x0, yMid, zBack], [x1, yMid, zBack]], PAL.cinza, { dashed: true });
        api.line(secPts, secTipo === 's' ? PAL.azul : PAL.ciano);
        api.label(`Fundo: ${secTipo === 's' ? 's(t)' : 'v(t)'}`, [x1 - 0.5, yMid + halfH * 0.85, zBack], {
          color: PAL.cinza,
          cls: 'x3d-small'
        });

        // Trilho físico 1D sincronizado
        const yRail = -2.15;
        const zRail = 1.15;
        let maxSRail = Math.max(Math.abs(ds), 8);
        if (Math.abs(a) > 1e-4) {
          const tInv = -v0 / a;
          if (tInv > 0 && tInv < tFim) maxSRail = Math.max(maxSRail, Math.abs(v0 * tInv + 0.5 * a * tInv * tInv));
        }
        const mapSRail = val => clamp((val / maxSRail) * 3.6, -3.6, 3.6);
        api.solid(new T.BoxGeometry(7.8, 0.14, 0.65), PAL.cinza, { at: [0, yRail - 0.07, zRail], opacity: 0.3 });
        safeStick(api, [0, yRail, zRail - 0.3], [0, yRail + 0.35, zRail - 0.3], 0.025, PAL.cinza);
        const movel = api.ball([mapSRail(ds), yRail + 0.16, zRail], 0.18, PAL.roxo, { glow: 0xa78bfa });
        api.label('Movimento real na reta (s)', [0, yRail - 0.42, zRail], { color: PAL.roxo, cls: 'x3d-small' });

        const cursor = api.ball([mapT(tFim), mapY(fnVal(tFim)), zMain + 0.1], 0.12, PAL.amarelo, { glow: 0xffd84d });

        if (!api.reduceMotion) {
          const periodo = clamp(2.0 + tFim * 0.22, 2.2, 4.4);
          api.tick = t => {
            const u = (t % periodo) / periodo;
            const tau = u * tFim;
            cursor.position.set(mapT(tau), mapY(fnVal(tau)), zMain + 0.1);
            const sTau = v0 * tau + 0.5 * a * tau * tau;
            movel.position.x = mapSRail(sTau);
          };
        }

        const nomeGraf = view === 's' ? 's × t (posição)' : (view === 'v' ? 'v × t (velocidade)' : 'a × t (aceleração)');
        api.caption(`Gráfico ${nomeGraf} em [0, ${fmt(tFim, 1)} s] com v₀ = ${fmt(v0, 1)} m/s e a = ${fmt(a, 1)} m/s²: Δs = ${fmt(ds, 1)} m, v_final = ${fmt(vf, 1)} m/s. Eixos em escala adaptativa.`);
      }
    })
  };

  /* =========================================================================
     t_129 — Lançamento horizontal e oblíquo
     ========================================================================= */
  S['t_129'] = {
    title: 'Lançamento horizontal e oblíquo com projeções',
    distance: 12.2,
    yaw: -0.28,
    pitch: 0.24,
    spin: false,
    build: api => ({
      update(p) {
        const T = api.THREE;
        const g = 9.81;
        const v0 = clamp(num(p.v, 20), 1, 40);
        const thetaDeg = clamp(num(p.theta, 45), 0, 90);
        const h0 = clamp(num(p.h0, 0), 0, 30);

        const rad = (thetaDeg * Math.PI) / 180;
        const vx = v0 * Math.cos(rad);
        const vy0 = v0 * Math.sin(rad);
        const disc = Math.max(0, vy0 * vy0 + 2 * g * h0);
        const tVoo = (vy0 + Math.sqrt(disc)) / g;
        const alcance = vx * tVoo;
        const tSubida = vy0 / g;
        const hMax = h0 + (vy0 * vy0) / (2 * g);
        const xApex = vx * tSubida;

        const spanX = Math.max(alcance, 6);
        const spanY = Math.max(hMax, 4);
        const sc = Math.min(7.4 / spanX, 4.4 / spanY);
        const xBase = -3.7;
        const ySolo = -2.2;
        const mapX = x => xBase + x * sc;
        const mapY = y => ySolo + Math.max(0, y) * sc;

        // Solo
        api.solid(new T.BoxGeometry(8.8, 0.16, 2.8), PAL.cinza, { at: [0, ySolo - 0.08, 0], opacity: 0.32 });

        // Plataforma se h0 > 0
        if (h0 > 0.05) {
          const h0Vis = h0 * sc;
          api.solid(new T.BoxGeometry(0.85, h0Vis, 0.9), PAL.cinza, {
            at: [xBase - 0.35, ySolo + h0Vis * 0.5, 0],
            opacity: 0.45
          });
          api.label(`h₀ = ${fmt(h0, 1)} m`, [xBase - 0.95, mapY(h0), 0], { color: PAL.cinza, cls: 'x3d-small' });
        }

        // Lançador orientado em θ
        const lenCano = 0.65;
        safeStick(
          api,
          [xBase, mapY(h0), 0],
          [xBase + Math.cos(rad) * lenCano, mapY(h0) + Math.sin(rad) * lenCano, 0],
          0.075,
          PAL.amarelo
        );
        api.ball([xBase, mapY(h0), 0], 0.12, PAL.amarelo);

        // Eixos de projeção X (MU) e Y (MUV)
        safeStick(api, [xBase, ySolo, 0.55], [mapX(Math.max(alcance, 1)), ySolo, 0.55], 0.025, PAL.verde);
        safeStick(api, [xBase - 0.55, ySolo, 0], [xBase - 0.55, mapY(Math.max(hMax, 1)) + 0.25, 0], 0.025, PAL.roxo);

        if (tVoo > 1e-3) {
          const pts = [];
          for (let i = 0; i <= 44; i++) {
            const tau = (tVoo * i) / 44;
            const xt = vx * tau;
            const yt = Math.max(0, h0 + vy0 * tau - 0.5 * g * tau * tau);
            pts.push([mapX(xt), mapY(yt), 0]);
          }
          api.line(pts, PAL.azul);

          for (let k = 1; k < 8; k++) {
            const tau = (tVoo * k) / 8;
            const xt = vx * tau;
            const yt = Math.max(0, h0 + vy0 * tau - 0.5 * g * tau * tau);
            api.ball([mapX(xt), mapY(yt), 0], 0.06, PAL.ciano, { opacity: 0.6 });
          }

          if (vy0 > 0.2) {
            api.ball([mapX(xApex), mapY(hMax), 0], 0.1, PAL.amarelo);
            api.line([[xBase - 0.55, mapY(hMax), 0], [mapX(xApex), mapY(hMax), 0]], PAL.amarelo, { dashed: true });
            api.label(`h_máx = ${fmt(hMax, 1)} m`, [mapX(xApex), mapY(hMax) + 0.42, 0], {
              color: PAL.amarelo,
              cls: 'x3d-small'
            });
          }

          if (alcance > 0.1) {
            api.ball([mapX(alcance), ySolo + 0.05, 0], 0.11, PAL.laranja);
            safeArrow(api, [xBase, ySolo - 0.42, 0.4], [mapX(alcance), ySolo - 0.42, 0.4], PAL.laranja);
            api.label(`Alcance = ${fmt(alcance, 1)} m`, [(xBase + mapX(alcance)) * 0.5, ySolo - 0.72, 0.4], {
              color: PAL.laranja
            });
          }
        }

        // Projétil e sombras independentes em X e Y
        const tPose = tVoo > 1e-3 ? tVoo * 0.35 : 0;
        const xPose = vx * tPose;
        const yPose = Math.max(0, h0 + vy0 * tPose - 0.5 * g * tPose * tPose);

        const proj = api.ball([mapX(xPose), mapY(yPose), 0], 0.17, PAL.laranja, { glow: 0xfbae5c });
        const sombraX = api.ball([mapX(xPose), ySolo + 0.06, 0.55], 0.11, PAL.verde);
        const sombraY = api.ball([xBase - 0.55, mapY(yPose), 0], 0.11, PAL.roxo);

        const lenSc = 1.4 / Math.max(v0, 1);
        if (vx > 0.2) safeArrow(api, [xBase, mapY(h0), 0.12], [xBase + vx * lenSc, mapY(h0), 0.12], PAL.verde);
        if (vy0 > 0.2) safeArrow(api, [xBase, mapY(h0), 0.12], [xBase, mapY(h0) + vy0 * lenSc, 0.12], PAL.roxo);

        api.label(`vx = ${fmt(vx, 1)} m/s (MU)`, [xBase + 1.4, ySolo + 0.35, 0.7], { color: PAL.verde, cls: 'x3d-small' });
        api.label(`vy₀ = ${fmt(vy0, 1)} m/s (MUV)`, [xBase - 1.35, mapY(h0) + 0.85, 0.1], { color: PAL.roxo, cls: 'x3d-small' });
        api.label(`t_voo = ${fmt(tVoo, 2)} s`, [2.6, 2.0, 0], { color: PAL.ciano, cls: 'x3d-small' });

        safeArrow(api, [3.1, 1.4, 0], [3.1, 0.45, 0], PAL.vermelho);
        api.label('g', [3.35, 0.9, 0], { color: PAL.vermelho, cls: 'x3d-small' });

        if (!api.reduceMotion && tVoo > 0.05) {
          const periodo = clamp(tVoo * 0.9, 1.4, 4.8);
          api.tick = t => {
            const tau = ((t % periodo) / periodo) * tVoo;
            const xt = vx * tau;
            const yt = Math.max(0, h0 + vy0 * tau - 0.5 * g * tau * tau);
            proj.position.set(mapX(xt), mapY(yt), 0);
            sombraX.position.x = mapX(xt);
            sombraY.position.y = mapY(yt);
          };
        }

        const modo = thetaDeg === 0
          ? (h0 === 0 ? 'lançamento rasante no solo (t_voo = 0 s)' : 'lançamento horizontal')
          : (thetaDeg === 90 ? 'lançamento vertical puro' : `lançamento oblíquo a ${fmt(thetaDeg, 0)}°`);
        api.caption(`${modo}: v₀ = ${fmt(v0, 1)} m/s, h₀ = ${fmt(h0, 1)} m → alcance = ${fmt(alcance, 1)} m, h_máx = ${fmt(hMax, 1)} m, t_voo = ${fmt(tVoo, 2)} s. A esfera verde executa MU em X e a roxa executa MUV em Y. Escala proporcional X/Y.`);
      }
    })
  };

  /* =========================================================================
     t_130 — Movimento circular uniforme (MCU)
     ========================================================================= */
  S['t_130'] = {
    title: 'Movimento circular uniforme: v, ω e a_c',
    distance: 11.2,
    yaw: -0.45,
    pitch: 0.48,
    spin: false,
    build: api => ({
      update(p) {
        const T = api.THREE;
        const r = clamp(num(p.r, 2), 0.5, 10);
        const freq = clamp(num(p.freq, 0.5), 0.1, 3);
        const tSel = clamp(num(p.t, 1), 0, 10);

        const omega = 2 * Math.PI * freq;
        const v = omega * r;
        const periodo = 1 / freq;
        const thetaAcc = omega * tSel;
        const ac = omega * omega * r;
        const voltas = thetaAcc / (2 * Math.PI);

        const rVis = 1.1 + ((r - 0.5) / 9.5) * 2.5;
        const yPlano = -0.35;

        // Disco rígido e circunferências (r e r/2)
        api.solid(new T.CylinderGeometry(rVis, rVis, 0.06, 48), PAL.cinza, {
          at: [0, yPlano - 0.04, 0],
          opacity: 0.16,
          edges: false
        });
        api.circle(rVis, PAL.azul, { at: [0, yPlano, 0], n: 64 });
        const rMeio = rVis * 0.5;
        api.circle(rMeio, PAL.cinza, { at: [0, yPlano, 0], n: 48 });

        safeStick(api, [0, yPlano, 0], [rVis + 0.35, yPlano, 0], 0.018, PAL.cinza);
        api.ball([0, yPlano, 0], 0.14, PAL.cinza);

        // Vetor velocidade angular ω (eixo +Y)
        const lenOmega = clamp(0.65 + (freq / 3) * 1.8, 0.65, 2.45);
        safeArrow(api, [0, yPlano, 0], [0, yPlano + lenOmega, 0], PAL.roxo);
        api.label(`ω = ${fmt(omega, 2)} rad/s`, [0.35, yPlano + lenOmega + 0.22, 0], { color: PAL.roxo });

        // Arco do ângulo (mod 2π)
        const angMod = thetaAcc % (2 * Math.PI);
        if (angMod > 0.05) {
          const nArc = Math.max(8, Math.round((angMod / (Math.PI * 2)) * 36));
          const rArc = Math.min(0.85, rVis * 0.42);
          const arcPts = [];
          for (let i = 0; i <= nArc; i++) {
            const a = (angMod * i) / nArc;
            arcPts.push([Math.cos(a) * rArc, yPlano + 0.03, -Math.sin(a) * rArc]);
          }
          api.line(arcPts, PAL.amarelo);
        }

        // Conjunto girante (braço radial, pontos em r e r/2, vetores v e a_c)
        const rotor = api.group();
        rotor.position.set(0, yPlano, 0);

        safeStick(api, [0, 0, 0], [rVis, 0, 0], 0.035, PAL.cinza, { parent: rotor });
        api.ball([rVis, 0, 0], 0.2, PAL.azul, { parent: rotor, glow: 0x3d7bfd });
        api.ball([rMeio, 0, 0], 0.11, PAL.verde, { parent: rotor, opacity: 0.85 });

        const lenV = clamp(0.6 + Math.log10(1 + v) * 0.95, 0.65, 2.4);
        safeArrow(api, [rVis, 0.06, 0], [rVis, 0.06, -lenV], PAL.ciano, { parent: rotor });
        safeArrow(api, [rMeio, 0.06, 0], [rMeio, 0.06, -lenV * 0.5], PAL.verde, { parent: rotor });

        const q = 0.22;
        api.line([[rVis - q, 0.06, 0], [rVis - q, 0.06, -q], [rVis, 0.06, -q]], PAL.amarelo, { parent: rotor });

        const lenAc = clamp(0.55 + Math.log10(1 + ac) * 0.72, 0.55, Math.min(rVis - 0.2, 2.3));
        safeArrow(api, [rVis, 0.06, 0], [rVis - lenAc, 0.06, 0], PAL.vermelho, { parent: rotor });

        rotor.rotation.y = thetaAcc;

        const c0 = Math.cos(thetaAcc), s0 = Math.sin(thetaAcc);
        const px = rVis * c0, pz = -rVis * s0;
        api.label(`v = ${fmt(v, 2)} m/s`, [px * 1.18, yPlano + 0.65, pz * 1.18], { color: PAL.ciano });
        api.label(`a_c = ${fmt(ac, 2)} m/s²`, [px * 0.55, yPlano + 0.42, pz * 0.55], { color: PAL.vermelho, cls: 'x3d-small' });
        api.label(`r = ${fmt(r, 1)} m | T = ${fmt(periodo, 2)} s`, [0, yPlano - 0.55, rVis + 0.55], {
          color: PAL.azul,
          cls: 'x3d-small'
        });
        api.label(`θ(${fmt(tSel, 1)} s) = ${fmt(thetaAcc, 2)} rad (${fmt(voltas, 2)} voltas)`, [0, yPlano + 2.55, -rVis * 0.4], {
          color: PAL.amarelo,
          cls: 'x3d-small'
        });

        if (!api.reduceMotion) {
          const omegaVis = omega * 0.45;
          api.tick = t => {
            rotor.rotation.y = thetaAcc + omegaVis * t;
          };
        }

        api.caption(`MCU com r = ${fmt(r, 1)} m e f = ${fmt(freq, 1)} Hz (T = ${fmt(periodo, 2)} s): ω = ${fmt(omega, 2)} rad/s, v = ${fmt(v, 2)} m/s e a_c = ${fmt(ac, 2)} m/s². O ponto verde a r/2 gira com o mesmo ω e metade de v. Vetores em escala logarítmica.`);
      }
    })
  };
})();