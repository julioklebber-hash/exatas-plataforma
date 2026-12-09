/* lote 03: Física, Cinemática */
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

  function wrap(x, halfSpan) {
    const span = halfSpan * 2;
    return ((((x + halfSpan) % span) + span) % span) - halfSpan;
  }

  function criarCarro(api, corCorpo, corCabine, pai) {
    const T = api.THREE;
    const g = api.group(pai);
    api.solid(new T.BoxGeometry(0.76, 0.24, 0.44), corCorpo, { parent: g, at: [0, 0.21, 0] });
    api.solid(new T.BoxGeometry(0.38, 0.16, 0.36), corCabine, { parent: g, at: [-0.05, 0.4, 0], opacity: 0.88 });
    // Faróis na frente (+X) para tornar o sentido visível
    api.solid(new T.BoxGeometry(0.05, 0.08, 0.1), PAL.amarelo, { parent: g, at: [0.39, 0.22, -0.13], edges: false });
    api.solid(new T.BoxGeometry(0.05, 0.08, 0.1), PAL.amarelo, { parent: g, at: [0.39, 0.22, 0.13], edges: false });
    const rodaGeo = new T.CylinderGeometry(0.095, 0.095, 0.07, 12);
    rodaGeo.rotateX(Math.PI / 2);
    const posRodas = [
      [-0.24, 0.095, -0.23],
      [0.24, 0.095, -0.23],
      [-0.24, 0.095, 0.23],
      [0.24, 0.095, 0.23]
    ];
    for (let i = 0; i < posRodas.length; i++) {
      api.solid(rodaGeo, PAL.cinza, { parent: g, at: posRodas[i], edges: false });
    }
    return g;
  }

  /* =========================================================================
     t_131 — Velocidade relativa e composição de movimentos
     ========================================================================= */
  S['t_131'] = {
    title: 'Velocidade relativa entre dois referenciais',
    distance: 12.2,
    yaw: -0.35,
    pitch: 0.38,
    spin: false,
    build: api => ({
      update(p) {
        const T = api.THREE;
        const vA = clamp(num(p.vA, 15), -30, 30);
        const vB = clamp(num(p.vB, 5), -30, 30);
        const dir = p.direction === 'perp' ? 'perp' : 'parallel';

        const vRelX = dir === 'parallel' ? (vA - vB) : vA;
        const vRelY = dir === 'parallel' ? 0 : (-vB);
        const vRelMag = Math.sqrt(vRelX * vRelX + vRelY * vRelY);

        if (dir === 'parallel') {
          // -----------------------------------------------------------------
          // MODO MESMO EIXO: dois palcos sincronizados (Solo vs Referencial B)
          // -----------------------------------------------------------------
          const halfSpan = 4.0;
          const ySolo = -0.75;
          const zSolo = 1.45;
          const zRefB = -1.55;

          // 1) Palco da frente: Referencial do Solo
          api.solid(new T.BoxGeometry(8.6, 0.14, 1.8), PAL.cinza, { at: [0, ySolo - 0.07, zSolo], opacity: 0.28 });
          for (let x = -3.6; x <= 3.61; x += 0.9) {
            safeStick(api, [x - 0.22, ySolo + 0.01, zSolo], [x + 0.22, ySolo + 0.01, zSolo], 0.018, PAL.amarelo);
          }
          // Postes fixos no solo
          const posteGeo = new T.CylinderGeometry(0.03, 0.03, 0.55, 8);
          for (let k = -2; k <= 2; k++) {
            api.solid(posteGeo, PAL.cinza, { at: [k * 1.9, ySolo + 0.28, zSolo - 0.96], opacity: 0.75, edges: false });
          }
          api.label('Referencial do solo (postes fixos)', [-2.75, ySolo + 0.92, zSolo - 0.98], {
            color: PAL.cinza,
            cls: 'x3d-small'
          });

          const scVec = 1.7 / 30;
          const carroA = criarCarro(api, PAL.azul, PAL.ciano);
          carroA.position.set(-0.6, ySolo, zSolo - 0.42);
          if (vA < 0) carroA.rotation.y = Math.PI;

          const carroB = criarCarro(api, PAL.verde, PAL.ciano);
          carroB.position.set(0.5, ySolo, zSolo + 0.42);
          if (vB < 0) carroB.rotation.y = Math.PI;

          // Vetores v_A/solo e v_B/solo presos aos carros
          if (Math.abs(vA) > 0.2) {
            const lenA = Math.max(0.35, Math.abs(vA) * scVec);
            safeArrow(api, [0.42, 0.26, 0], [0.42 + lenA, 0.26, 0], PAL.azul, { parent: carroA });
          }
          if (Math.abs(vB) > 0.2) {
            const lenB = Math.max(0.35, Math.abs(vB) * scVec);
            safeArrow(api, [0.42, 0.26, 0], [0.42 + lenB, 0.26, 0], PAL.verde, { parent: carroB });
          }
          api.label(`v_A = ${fmt(vA, 1)} m/s`, [-2.8, ySolo + 0.72, zSolo + 0.95], { color: PAL.azul, cls: 'x3d-small' });
          api.label(`v_B = ${fmt(vB, 1)} m/s`, [2.6, ySolo + 0.72, zSolo + 0.95], { color: PAL.verde, cls: 'x3d-small' });

          // 2) Palco de trás: Referencial do Carro B (B parado em x = 0; solo anda a -vB)
          api.solid(new T.BoxGeometry(8.6, 0.14, 1.8), PAL.roxo, { at: [0, ySolo - 0.07, zRefB], opacity: 0.2 });
          const grupoSoloMov = api.group();
          const postesMov = [];
          const faixasMov = [];
          for (let k = -2; k <= 2; k++) {
            const px = k * 1.6;
            const pm = api.solid(posteGeo, PAL.roxo, {
              parent: grupoSoloMov,
              at: [px, ySolo + 0.28, zRefB - 0.96],
              opacity: 0.75,
              edges: false
            });
            postesMov.push({ obj: pm, x0: px });
            const fm = api.solid(new T.BoxGeometry(0.42, 0.02, 0.07), PAL.amarelo, {
              parent: grupoSoloMov,
              at: [px, ySolo + 0.01, zRefB],
              edges: false
            });
            faixasMov.push({ obj: fm, x0: px });
          }

          const carroBRel = criarCarro(api, PAL.verde, PAL.ciano);
          carroBRel.position.set(0, ySolo, zRefB + 0.42);
          // Anel de observador em torno de B (em repouso neste referencial)
          api.circle(0.58, PAL.verde, { at: [0, ySolo + 0.04, zRefB + 0.42] });

          const carroARel = criarCarro(api, PAL.azul, PAL.laranja);
          carroARel.position.set(0, ySolo, zRefB - 0.42);
          if (vRelX < 0) carroARel.rotation.y = Math.PI;
          if (Math.abs(vRelX) > 0.2) {
            const lenRel = clamp(Math.abs(vRelX) * (1.7 / 30), 0.38, 2.5);
            safeArrow(api, [0.42, 0.26, 0], [0.42 + lenRel, 0.26, 0], PAL.laranja, { parent: carroARel });
          }

          api.label('Referencial de B (B parado em 0)', [-2.75, ySolo + 0.92, zRefB - 0.98], {
            color: PAL.roxo,
            cls: 'x3d-small'
          });
          api.label(`Solo visto por B: ${fmt(-vB, 1)} m/s`, [2.5, ySolo + 0.82, zRefB + 0.95], {
            color: PAL.roxo,
            cls: 'x3d-small'
          });

          // 3) Diagrama vetorial 1D acima do palco traseiro: v_A + (-v_B) = v_A/B
          const yDiag = 1.65;
          const zDiag = -1.55;
          const scDiag = 3.2 / Math.max(Math.abs(vA), Math.abs(vB), Math.abs(vRelX), 15);
          safeStick(api, [-3.8, yDiag, zDiag], [3.8, yDiag, zDiag], 0.02, PAL.cinza);
          api.ball([0, yDiag, zDiag], 0.08, PAL.cinza);

          const xVA = vA * scDiag;
          const xVRel = vRelX * scDiag;
          if (Math.abs(vA) > 0.1) {
            safeArrow(api, [0, yDiag + 0.36, zDiag], [xVA, yDiag + 0.36, zDiag], PAL.azul);
          }
          if (Math.abs(vB) > 0.1) {
            safeArrow(api, [xVA, yDiag + 0.06, zDiag], [xVRel, yDiag + 0.06, zDiag], PAL.roxo);
          }
          if (Math.abs(vRelX) > 0.1) {
            safeArrow(api, [0, yDiag - 0.32, zDiag], [xVRel, yDiag - 0.32, zDiag], PAL.laranja);
          }
          api.label(`v_A/B = v_A − v_B = ${fmt(vRelX, 1)} m/s`, [0, yDiag + 0.95, zDiag], { color: PAL.laranja });

          // Animação proporcional às velocidades reais
          if (!api.reduceMotion) {
            const escAnim = 0.085;
            api.tick = t => {
              carroA.position.x = wrap(-0.6 + vA * escAnim * t, halfSpan);
              carroB.position.x = wrap(0.5 + vB * escAnim * t, halfSpan);
              carroARel.position.x = wrap(vRelX * escAnim * t, halfSpan);
              const shiftSolo = -vB * escAnim * t;
              for (let i = 0; i < postesMov.length; i++) {
                postesMov[i].obj.position.x = wrap(postesMov[i].x0 + shiftSolo, halfSpan);
                faixasMov[i].obj.position.x = wrap(faixasMov[i].x0 + shiftSolo, halfSpan);
              }
            };
          }

          const relDesc = Math.abs(vRelX) < 1e-3
            ? 'repouso relativo (os dois carros mantêm distância constante)'
            : (vRelX > 0 ? 'A avança no sentido positivo em relação a B' : 'A recua no sentido negativo em relação a B');
          api.caption(`Mesmo eixo: v_A = ${fmt(vA, 1)} m/s e v_B = ${fmt(vB, 1)} m/s → v_A/B = ${fmt(vRelX, 1)} m/s (|v_A/B| = ${fmt(vRelMag, 1)} m/s), indicando ${relDesc}. Comprimentos em escala ilustrativa.`);
        } else {
          // -----------------------------------------------------------------
          // MODO EIXOS PERPENDICULARES: cruzamento (esq.) + diagrama vetorial (dir.)
          // Convenção no plano horizontal XZ: eixo x -> +X, eixo y -> -Z
          // -----------------------------------------------------------------
          const yChao = -0.85;
          const xC = -2.15;
          const zC = 0.15;
          const halfVia = 2.45;

          // 1) Cruzamento perpendicular no Referencial do Solo (esquerda)
          api.solid(new T.BoxGeometry(halfVia * 2 + 0.2, 0.12, 1.05), PAL.cinza, { at: [xC, yChao - 0.06, zC], opacity: 0.28 });
          api.solid(new T.BoxGeometry(1.05, 0.12, halfVia * 2 + 0.2), PAL.cinza, { at: [xC, yChao - 0.06, zC], opacity: 0.28 });
          // Eixos x (+X) e y (-Z) do cruzamento
          safeArrow(api, [xC - halfVia, yChao + 0.02, zC], [xC + halfVia + 0.35, yChao + 0.02, zC], PAL.cinza);
          safeArrow(api, [xC, yChao + 0.02, zC + halfVia], [xC, yChao + 0.02, zC - halfVia - 0.35], PAL.cinza);
          api.label('x', [xC + halfVia + 0.55, yChao + 0.15, zC], { color: PAL.cinza, cls: 'x3d-small' });
          api.label('y', [xC + 0.25, yChao + 0.15, zC - halfVia - 0.5], { color: PAL.cinza, cls: 'x3d-small' });
          api.label('Referencial do solo', [xC, yChao + 1.55, zC - halfVia], { color: PAL.cinza, cls: 'x3d-small' });

          const scCarVec = 1.25 / 30;
          const carroA = criarCarro(api, PAL.azul, PAL.ciano);
          carroA.position.set(xC - 1.1, yChao, zC);
          if (vA < 0) carroA.rotation.y = Math.PI;
          if (Math.abs(vA) > 0.2) {
            safeArrow(api, [0.42, 0.26, 0], [0.42 + Math.max(0.32, Math.abs(vA) * scCarVec), 0.26, 0], PAL.azul, { parent: carroA });
          }

          const carroB = criarCarro(api, PAL.verde, PAL.ciano);
          carroB.position.set(xC, yChao, zC + 1.1);
          carroB.rotation.y = vB >= 0 ? Math.PI / 2 : -Math.PI / 2;
          if (Math.abs(vB) > 0.2) {
            safeArrow(api, [0.42, 0.26, 0], [0.42 + Math.max(0.32, Math.abs(vB) * scCarVec), 0.26, 0], PAL.verde, { parent: carroB });
          }

          api.label(`v_A = (${fmt(vA, 0)}; 0) m/s`, [xC - 1.35, yChao + 0.85, zC + 0.72], { color: PAL.azul, cls: 'x3d-small' });
          api.label(`v_B = (0; ${fmt(vB, 0)}) m/s`, [xC + 0.85, yChao + 0.85, zC + 1.45], { color: PAL.verde, cls: 'x3d-small' });

          // 2) Palco direito: Diagrama Vetorial & Referencial de B (v_A/B = v_A - v_B)
          const xD = 2.65;
          const zD = 0.15;
          const yD = -0.35;
          const rBase = 2.35;
          api.solid(new T.BoxGeometry(rBase * 2 + 0.4, 0.1, rBase * 2 + 0.4), PAL.roxo, {
            at: [xD, yD - 0.06, zD],
            opacity: 0.16,
            edges: true
          });
          safeArrow(api, [xD - rBase, yD + 0.02, zD], [xD + rBase + 0.25, yD + 0.02, zD], PAL.cinza);
          safeArrow(api, [xD, yD + 0.02, zD + rBase], [xD, yD + 0.02, zD - rBase - 0.25], PAL.cinza);
          api.ball([xD, yD + 0.08, zD], 0.14, PAL.verde, { glow: 0x5fdc9e });
          api.circle(0.36, PAL.verde, { at: [xD, yD + 0.03, zD] });

          const maxComp = Math.max(Math.abs(vA), Math.abs(vB), 10);
          const scV = 2.0 / maxComp;
          const p0 = [xD, yD + 0.12, zD];
          const pVA = [xD + vA * scV, yD + 0.12, zD];
          const pVB = [xD, yD + 0.12, zD - vB * scV];
          const pRel = [xD + vRelX * scV, yD + 0.12, zD - vRelY * scV];

          // v_A (azul), v_B (verde, na origem), -v_B (roxo, da ponta de v_A) e resultante v_A/B (laranja)
          if (Math.abs(vA) > 0.1) safeArrow(api, p0, pVA, PAL.azul);
          if (Math.abs(vB) > 0.1) {
            safeArrow(api, p0, pVB, PAL.verde);
            safeArrow(api, pVA, pRel, PAL.roxo);
            // Projeção no eixo y (-Z) para destacar v_rel,y = -vB
            api.line([p0, [xD, yD + 0.12, pRel[2]], pRel], PAL.roxo, { dashed: true });
          }
          if (vRelMag > 0.1) {
            safeArrow(api, p0, pRel, PAL.laranja);
          }

          // Símbolo de ângulo reto entre v_A e -v_B quando ambos são não nulos
          if (Math.abs(vA) > 0.5 && Math.abs(vB) > 0.5) {
            const q = 0.24;
            const sgnX = vA > 0 ? -1 : 1;
            const sgnZ = (-vB) > 0 ? -1 : 1; // em Z, y positivo é -Z
            api.line([
              [pVA[0] + sgnX * q, yD + 0.13, zD],
              [pVA[0] + sgnX * q, yD + 0.13, zD + sgnZ * q],
              [pVA[0], yD + 0.13, zD + sgnZ * q]
            ], PAL.amarelo);
          }

          // Partícula-sombra de A se deslocando na direção de v_A/B vista por B
          const ghostA = api.ball([pRel[0], yD + 0.18, pRel[2]], 0.12, PAL.laranja, { glow: 0xfbae5c });

          api.label('Referencial de B: v_A/B = v_A − v_B', [xD, yD + 1.55, zD - rBase], { color: PAL.laranja });
          api.label(`|v_A/B| = ${fmt(vRelMag, 2)} m/s`, [xD, yD + 1.05, zD - rBase + 0.45], { color: PAL.amarelo, cls: 'x3d-small' });
          api.label(`v_rel,x = ${fmt(vRelX, 1)} | v_rel,y = ${fmt(vRelY, 1)} m/s`, [xD, yD + 0.35, zD + rBase + 0.35], {
            color: PAL.roxo,
            cls: 'x3d-small'
          });

          if (!api.reduceMotion) {
            const escAnim = 0.065;
            api.tick = t => {
              carroA.position.x = xC + wrap(-1.1 + vA * escAnim * t, halfVia - 0.25);
              carroB.position.z = zC + wrap(1.1 - vB * escAnim * t, halfVia - 0.25);
              if (vRelMag > 0.1) {
                const u = (t % 2.4) / 2.4;
                ghostA.position.set(
                  xD + (pRel[0] - xD) * u,
                  yD + 0.18,
                  zD + (pRel[2] - zD) * u
                );
              }
            };
          }

          const angDeg = vRelMag > 1e-4 ? (Math.atan2(vRelY, vRelX) * 180) / Math.PI : 0;
          api.caption(`Eixos perpendiculares: v_A = (${fmt(vA, 1)}; 0) e v_B = (0; ${fmt(vB, 1)}) m/s → v_A/B = (${fmt(vRelX, 1)}; ${fmt(vRelY, 1)}) m/s, módulo ${fmt(vRelMag, 2)} m/s (direção ${fmt(angDeg, 0)}°). A subtração vetorial soma v_A com −v_B. Vetores em escala relativa.`);
        }
      }
    })
  };
})();