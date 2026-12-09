/* lote 04: Física, Dinâmica */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D;
  const G = 9.81;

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

  function molaPontosX(x0, x1, y, z, voltas, raio) {
    const pts = [];
    const n = Math.max(20, Math.round(voltas) * 10);
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const x = x0 + (x1 - x0) * f;
      const ang = f * voltas * Math.PI * 2;
      const amp = (i === 0 || i === n) ? 0 : raio;
      pts.push([x, y + Math.sin(ang) * amp, z + Math.cos(ang) * amp]);
    }
    return pts;
  }

  function molaPontosY(x, y0, y1, z, voltas, raio) {
    const pts = [];
    const n = Math.max(18, Math.round(voltas) * 10);
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const y = y0 + (y1 - y0) * f;
      const ang = f * voltas * Math.PI * 2;
      const amp = (i === 0 || i === n) ? 0 : raio;
      pts.push([x + Math.cos(ang) * amp, y, z + Math.sin(ang) * amp]);
    }
    return pts;
  }

  function criarArea2D(api, pts2D, yZero, zPos, cor, opacidade) {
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
     t_132 — Leis de Newton
     ========================================================================= */
  S['t_132'] = {
    title: 'Leis de Newton: resultante, inércia e ação-reação',
    distance: 12,
    yaw: -0.32,
    pitch: 0.28,
    spin: false,
    build: api => ({
      update(p, resultado) {
        const T = api.THREE;
        const fd = clamp(num(p.fd, 40), 0, 100);
        const fe = clamp(num(p.fe, 10), 0, 100);
        const mass = clamp(num(p.mass, 5), 1, 20);

        const fres = fd - fe;
        const acc = fres / mass;

        const zTrack = 0.85;
        const yTrack = -0.95;
        api.solid(new T.BoxGeometry(9.0, 0.18, 1.35), PAL.cinza, {
          at: [0, yTrack - 0.09, zTrack],
          opacity: 0.3
        });
        safeStick(api, [-4.3, yTrack + 0.01, zTrack - 0.34], [4.3, yTrack + 0.01, zTrack - 0.34], 0.022, PAL.cinza);
        safeStick(api, [-4.3, yTrack + 0.01, zTrack + 0.34], [4.3, yTrack + 0.01, zTrack + 0.34], 0.022, PAL.cinza);

        const nRef = 5;
        for (let k = 0; k < nRef; k++) {
          const u = k / (nRef - 1);
          let xk;
          if (Math.abs(acc) < 1e-3) {
            xk = -2.4 + 4.8 * u;
          } else {
            const sgn = acc > 0 ? 1 : -1;
            xk = -sgn * 2.6 + sgn * 5.2 * (u * u);
          }
          api.ball([xk, yTrack + 0.06, zTrack + 0.48], 0.055, Math.abs(acc) < 1e-3 ? PAL.ciano : PAL.amarelo, { opacity: 0.75 });
        }

        const lado = clamp(0.56 + Math.pow(mass, 1 / 3) * 0.24, 0.68, 1.25);
        const yCentro = yTrack + 0.04 + lado * 0.5;
        const bloco = api.group();

        api.solid(new T.BoxGeometry(lado, lado, lado), PAL.roxo, {
          parent: bloco,
          at: [0, yCentro, zTrack],
          opacity: 0.88
        });

        const rodaGeo = new T.CylinderGeometry(0.08, 0.08, 0.06, 12);
        rodaGeo.rotateX(Math.PI / 2);
        const rx = lado * 0.32, rz = lado * 0.44;
        api.solid(rodaGeo, PAL.cinza, { parent: bloco, at: [-rx, yTrack + 0.08, zTrack - rz], edges: false });
        api.solid(rodaGeo, PAL.cinza, { parent: bloco, at: [rx, yTrack + 0.08, zTrack - rz], edges: false });
        api.solid(rodaGeo, PAL.cinza, { parent: bloco, at: [-rx, yTrack + 0.08, zTrack + rz], edges: false });
        api.solid(rodaGeo, PAL.cinza, { parent: bloco, at: [rx, yTrack + 0.08, zTrack + rz], edges: false });

        const scF = 2.1 / 100;
        if (fd > 0.1) {
          const lenD = Math.max(0.4, fd * scF);
          api.line(molaPontosX(lado * 0.5, lado * 0.5 + 0.45, yCentro, zTrack, 4, 0.075), PAL.azul, { parent: bloco });
          safeArrow(api, [lado * 0.5 + 0.45, yCentro, zTrack], [lado * 0.5 + 0.45 + lenD, yCentro, zTrack], PAL.azul, { parent: bloco });
        }
        if (fe > 0.1) {
          const lenE = Math.max(0.4, fe * scF);
          api.line(molaPontosX(-lado * 0.5, -lado * 0.5 - 0.45, yCentro, zTrack, 4, 0.075), PAL.vermelho, { parent: bloco });
          safeArrow(api, [-lado * 0.5 - 0.45, yCentro, zTrack], [-lado * 0.5 - 0.45 - lenE, yCentro, zTrack], PAL.vermelho, { parent: bloco });
        }

        const yVecTop = yCentro + lado * 0.5 + 0.36;
        if (Math.abs(fres) > 0.1) {
          const sgn = fres > 0 ? 1 : -1;
          const lenRes = Math.max(0.45, Math.abs(fres) * scF);
          safeArrow(api, [0, yVecTop, zTrack], [sgn * lenRes, yVecTop, zTrack], PAL.laranja, { parent: bloco });
          const lenA = clamp(0.45 + Math.log10(1 + Math.abs(acc)) * 0.95, 0.45, 2.0);
          safeArrow(api, [0, yVecTop + 0.36, zTrack], [sgn * lenA, yVecTop + 0.36, zTrack], PAL.verde, { parent: bloco });
        }

        const [aceleracaoLab, resultanteLab] = resultado.metrics;
        api.label('Forças no bloco', [0, -2.55, zTrack], { cls: 'x3d-titulo' });
        api.label(`m = ${fmt(mass, 1)} kg`, [0, yTrack - 0.52, zTrack + 0.45], { color: PAL.roxo, cls: 'x3d-valor' });
        api.label(`F_d = ${fmt(fd, 0)} N`, [2.5, yCentro - 0.51, zTrack + 0.55], { color: PAL.azul, cls: 'x3d-valor' });
        api.label(`F_e = ${fmt(fe, 0)} N`, [-2.5, yCentro - 0.51, zTrack + 0.55], { color: PAL.vermelho, cls: 'x3d-valor' });
        api.label(`ΣF = ${fmt(resultanteLab.value, 1)} N`, [-1.84, yVecTop + 1.17, zTrack], { color: PAL.laranja, cls: 'x3d-valor x3d-destaque' });
        api.label(`a = ${fmt(aceleracaoLab.value, 2)} m/s²`, [1.84, yVecTop + 1.17, zTrack], { color: PAL.verde, cls: 'x3d-valor x3d-destaque' });

        const z3 = -2.1;
        const y3 = 2.25;
        api.solid(new T.BoxGeometry(4.6, 1.4, 0.08), PAL.cinza, { at: [0, y3, z3 - 0.25], opacity: 0.16, edges: true });
        api.solid(new T.BoxGeometry(0.55, 0.55, 0.55), PAL.azul, { at: [-0.95, y3 - 0.1, z3], opacity: 0.85 });
        api.solid(new T.BoxGeometry(0.55, 0.55, 0.55), PAL.verde, { at: [0.95, y3 - 0.1, z3], opacity: 0.85 });
        safeArrow(api, [0.95, y3 - 0.1, z3 + 0.34], [1.9, y3 - 0.1, z3 + 0.34], PAL.azul);
        safeArrow(api, [-0.95, y3 - 0.1, z3 + 0.34], [-1.9, y3 - 0.1, z3 + 0.34], PAL.verde);
        api.label('Ação e reação', [0, y3 + 1.12, z3], { color: PAL.amarelo, cls: 'x3d-titulo' });
        api.label('F_BA', [-2.45, y3 + 0.32, z3 + 0.2], { color: PAL.verde, cls: 'x3d-valor' });
        api.label('F_AB', [2.30, y3 + 0.41, z3 + 0.2], { color: PAL.azul, cls: 'x3d-valor' });

        if (!api.reduceMotion) {
          if (Math.abs(acc) < 1e-3) {
            api.tick = t => {
              const u = (t % 4.0) / 4.0;
              bloco.position.x = -2.2 + 4.4 * u;
            };
          } else {
            const sgn = acc > 0 ? 1 : -1;
            const periodo = clamp(3.4 - Math.log10(1 + Math.abs(acc)) * 1.15, 1.2, 3.4);
            api.tick = t => {
              const u = (t % periodo) / periodo;
              bloco.position.x = -sgn * 2.5 + sgn * 5.0 * (u * u);
            };
          }
        }

        const estado = Math.abs(fres) < 1e-3
          ? 'resultante nula (1ª Lei: aceleração zero, mantendo repouso ou MU)'
          : `aceleração a = ${fmt(acc, 2)} m/s² no sentido ${fres > 0 ? 'positivo (direita)' : 'negativo (esquerda)'}`;
        api.caption(`Leis de Newton: F_d = ${fmt(fd, 0)} N, F_e = ${fmt(fe, 0)} N, m = ${fmt(mass, 1)} kg → ΣF = ${fmt(fres, 1)} N e ${estado}. Ao fundo, o par ação-reação atua sempre em corpos diferentes. Escala ilustrativa.`);
      }
    })
  };

  /* =========================================================================
     t_133 — Força peso, normal e tração
     ========================================================================= */
  S['t_133'] = {
    title: 'Peso, normal e tração com aceleração vertical',
    distance: 11.8,
    yaw: -0.35,
    pitch: 0.22,
    spin: false,
    build: api => ({
      update(p, resultado) {
        const T = api.THREE;
        const mass = clamp(num(p.mass, 20), 1, 100);
        const a = clamp(num(p.a, 2), -8, 8);
        const support = p.support === 'rope' ? 'rope' : 'normal';

        const peso = mass * G;
        const fres = mass * a;
        const sust = Math.max(0, peso + fres);
        const nomeSust = support === 'rope' ? 'Tração T' : 'Normal N';
        const simbSust = support === 'rope' ? 'T' : 'N';

        const maxForca = Math.max(peso, sust, 100);
        const scF = 2.0 / maxForca;
        const lenP = clamp(peso * scF, 0.45, 2.1);
        const lenSust = clamp(sust * scF, 0.2, 2.4);

        const lado = clamp(0.55 + Math.pow(mass, 1 / 3) * 0.18, 0.65, 1.35);

        const xSys = -0.75;
        safeStick(api, [xSys - 1.55, -2.8, -0.8], [xSys - 1.55, 2.8, -0.8], 0.04, PAL.cinza);
        safeStick(api, [xSys + 1.55, -2.8, -0.8], [xSys + 1.55, 2.8, -0.8], 0.04, PAL.cinza);
        const marcasAndar = [];
        for (let k = -2; k <= 2; k++) {
          const ym = k * 1.1;
          const m = api.solid(new T.BoxGeometry(2.9, 0.05, 0.06), PAL.cinza, {
            at: [xSys, ym, -0.82],
            opacity: 0.35,
            edges: false
          });
          marcasAndar.push({ obj: m, y0: ym });
        }

        const conjunto = api.group();
        conjunto.position.set(xSys, 0, 0);

        if (support === 'normal') {
          const wCab = 2.4, dCab = 1.8;
          api.solid(new T.BoxGeometry(wCab, 0.14, dCab), PAL.cinza, { parent: conjunto, at: [0, -1.28, 0], opacity: 0.7 });
          api.solid(new T.BoxGeometry(wCab, 0.12, dCab), PAL.cinza, { parent: conjunto, at: [0, 1.38, 0], opacity: 0.55 });
          const pCoords = [[-1.12, -0.82], [1.12, -0.82], [-1.12, 0.82], [1.12, 0.82]];
          for (let i = 0; i < pCoords.length; i++) {
            safeStick(api, [pCoords[i][0], -1.22, pCoords[i][1]], [pCoords[i][0], 1.32, pCoords[i][1]], 0.03, PAL.cinza, { parent: conjunto });
          }
          safeStick(api, [0, 1.44, 0], [0, 3.0, 0], 0.045, PAL.cinza, { parent: conjunto });

          const comp = clamp(0.18 - 0.06 * ((sust / Math.max(peso, 1)) - 1), 0.08, 0.24);
          api.solid(new T.BoxGeometry(1.45, 0.08, 1.15), PAL.amarelo, { parent: conjunto, at: [0, -1.2 + comp, 0], opacity: 0.85 });
          api.line(molaPontosY(-0.42, -1.2, -1.2 + comp, 0, 3, 0.06), PAL.amarelo, { parent: conjunto });
          api.line(molaPontosY(0.42, -1.2, -1.2 + comp, 0, 3, 0.06), PAL.amarelo, { parent: conjunto });

          const yBloco = -1.16 + comp + lado * 0.5;
          api.solid(new T.BoxGeometry(lado, lado, lado), PAL.azul, { parent: conjunto, at: [0, yBloco, 0], opacity: 0.86 });

          safeArrow(api, [-0.14, yBloco, 0.12], [-0.14, yBloco - lenP, 0.12], PAL.vermelho, { parent: conjunto });
          safeArrow(api, [0.14, yBloco - lado * 0.5, 0.12], [0.14, yBloco - lado * 0.5 + lenSust, 0.12], PAL.verde, { parent: conjunto });
        } else {
          api.solid(new T.BoxGeometry(2.6, 0.18, 0.9), PAL.cinza, { at: [xSys, 2.75, 0], opacity: 0.65 });
          const poliaGeo = new T.CylinderGeometry(0.28, 0.28, 0.16, 20);
          poliaGeo.rotateX(Math.PI / 2);
          api.solid(poliaGeo, PAL.amarelo, { at: [xSys, 2.38, 0], opacity: 0.85 });

          const yBloco = -0.35;
          api.solid(new T.BoxGeometry(lado, lado, lado), PAL.roxo, { parent: conjunto, at: [0, yBloco, 0], opacity: 0.88 });
          const yTopoBloco = yBloco + lado * 0.5;
          safeStick(api, [0, yTopoBloco, 0], [0, yTopoBloco + 0.45, 0], 0.032, PAL.amarelo, { parent: conjunto });
          api.line(molaPontosY(0, yTopoBloco + 0.45, yTopoBloco + 1.15, 0, 5, 0.09), PAL.verde, { parent: conjunto });
          safeStick(api, [0, yTopoBloco + 1.15, 0], [0, 2.4, 0], 0.032, PAL.amarelo, { parent: conjunto });

          safeArrow(api, [-0.16, yBloco, 0.14], [-0.16, yBloco - lenP, 0.14], PAL.vermelho, { parent: conjunto });
          safeArrow(api, [0.16, yTopoBloco, 0.14], [0.16, yTopoBloco + lenSust, 0.14], PAL.verde, { parent: conjunto });
        }

        if (Math.abs(a) > 0.05) {
          const sgnA = a > 0 ? 1 : -1;
          const lenA = clamp(0.45 + (Math.abs(a) / 8) * 1.45, 0.45, 1.9);
          safeArrow(api, [xSys - 1.95, 0, 0.2], [xSys - 1.95, sgnA * lenA, 0.2], PAL.ciano);
          api.label(`a = ${fmt(a, 1)} m/s²`, [xSys - 2.14, sgnA * (lenA + 0.53), 0.2], { color: PAL.ciano, cls: 'x3d-valor' });
        } else {
          api.label('a = 0 m/s²', [xSys - 2.15, 0.25, 0.2], { color: PAL.ciano, cls: 'x3d-valor' });
        }

        const xBar = 2.65;
        const yBar0 = -1.6;
        const hMaxBar = 2.9;
        const hP = clamp((peso / maxForca) * hMaxBar, 0.15, hMaxBar);
        const hS = clamp((sust / maxForca) * hMaxBar, 0.15, hMaxBar);
        api.solid(new T.BoxGeometry(2.3, 0.08, 0.9), PAL.cinza, { at: [xBar, yBar0 - 0.04, 0], opacity: 0.4 });
        api.solid(new T.BoxGeometry(0.55, hP, 0.55), PAL.vermelho, { at: [xBar - 0.52, yBar0 + hP * 0.5, 0], opacity: 0.85 });
        api.solid(new T.BoxGeometry(0.55, hS, 0.55), PAL.verde, { at: [xBar + 0.52, yBar0 + hS * 0.5, 0], opacity: 0.85 });

        const [sustentacaoLab, , resultanteLab] = resultado.metrics;
        api.label('Forças verticais', [xBar - 0.25, 3.10, 0], { cls: 'x3d-titulo' });
        api.label(`P = ${fmt(peso, 1)} N`, [xBar - 0.68, yBar0 + hP + 0.38, 0.1], { color: PAL.vermelho, cls: 'x3d-valor' });
        api.label(`${simbSust} = ${fmt(sustentacaoLab.value, 1)} N`, [xBar + 0.29, 2.35, 0.1], { color: PAL.verde, cls: 'x3d-valor x3d-destaque' });
        api.label(`ΣF = ${fmt(resultanteLab.value, 1)} N`, [xBar, yBar0 - 0.57, 0.1], { color: PAL.laranja, cls: 'x3d-valor x3d-destaque' });
        api.label(`m = ${fmt(mass, 0)} kg`, [xSys + 0.60, -2.70, 0.2], { color: PAL.azul, cls: 'x3d-valor' });

        if (!api.reduceMotion && Math.abs(a) > 0.05) {
          const sgnA = a > 0 ? 1 : -1;
          const periodo = clamp(3.0 - (Math.abs(a) / 8) * 1.4, 1.3, 3.0);
          api.tick = t => {
            const u = (t % periodo) / periodo;
            conjunto.position.y = sgnA * 0.45 * Math.sin(u * Math.PI);
            const shift = -sgnA * (u * u) * 2.2;
            for (let i = 0; i < marcasAndar.length; i++) {
              const yy = ((((marcasAndar[i].y0 + shift + 2.75) % 5.5) + 5.5) % 5.5) - 2.75;
              marcasAndar[i].obj.position.y = yy;
            }
          };
        }

        const rel = Math.abs(a) < 1e-3
          ? `${simbSust} = P (peso aparente igual ao real)`
          : (a > 0 ? `${simbSust} > P (peso aparente aumentado)` : `${simbSust} < P (peso aparente reduzido)`);
        api.caption(`${nomeSust} com m = ${fmt(mass, 0)} kg e a = ${fmt(a, 1)} m/s²: P = ${fmt(peso, 1)} N, ${simbSust} = ${fmt(sust, 1)} N e ΣF = ${fmt(fres, 1)} N — ${rel}. Dimensões em escala ilustrativa.`);
      }
    })
  };

  /* =========================================================================
     t_134 — Força de atrito
     ========================================================================= */
  S['t_134'] = {
    title: 'Atrito estático e cinético: curva f_at × F',
    distance: 12.2,
    yaw: -0.32,
    pitch: 0.26,
    spin: false,
    build: api => ({
      update(p, resultado) {
        const T = api.THREE;
        const F = clamp(num(p.F, 20), 0, 100);
        const mass = clamp(num(p.mass, 5), 1, 20);
        const mu = clamp(num(p.mu, 0.5), 0, 1);

        const N = mass * G;
        const fMax = mu * N;
        const fk = 0.8 * fMax;
        const desliza = F > fMax + 1e-9;
        const fat = desliza ? fk : F;
        const fres = desliza ? (F - fk) : 0;
        const acc = fres / mass;

        const zTrack = 1.15;
        const yTrack = -1.25;

        api.solid(new T.BoxGeometry(8.8, 0.18, 1.3), PAL.cinza, { at: [0, yTrack - 0.09, zTrack], opacity: 0.34 });
        if (mu > 0.01) {
          const nDentes = clamp(Math.round(6 + mu * 14), 6, 20);
          const hDente = 0.02 + mu * 0.055;
          const denteGeo = new T.ConeGeometry(0.06, hDente, 4);
          for (let i = 0; i < nDentes; i++) {
            const xd = -3.8 + (7.6 * i) / (nDentes - 1);
            api.solid(denteGeo, PAL.laranja, { at: [xd, yTrack + hDente * 0.5, zTrack + 0.42], opacity: 0.65, edges: false });
          }
        }

        const lado = clamp(0.55 + Math.pow(mass, 1 / 3) * 0.22, 0.68, 1.18);
        const yCentro = yTrack + lado * 0.5;
        const bloco = api.group();
        api.solid(new T.BoxGeometry(lado, lado, lado), desliza ? PAL.laranja : PAL.azul, {
          parent: bloco,
          at: [0, yCentro, zTrack],
          opacity: 0.88
        });

        const scF = 2.0 / 100;
        if (F > 0.1) {
          const lenF = clamp(0.35 + F * scF, 0.35, 2.35);
          safeArrow(api, [lado * 0.5, yCentro, zTrack], [lado * 0.5 + lenF, yCentro, zTrack], PAL.azul, { parent: bloco });
        }
        if (fat > 0.1) {
          const lenAt = clamp(0.35 + fat * scF, 0.35, 2.35);
          safeArrow(
            api,
            [0, yTrack + 0.08, zTrack + 0.32],
            [-lenAt, yTrack + 0.08, zTrack + 0.32],
            desliza ? PAL.vermelho : PAL.amarelo,
            { parent: bloco }
          );
        }
        const lenNP = clamp(0.55 + (N / 200) * 1.0, 0.55, 1.55);
        safeArrow(api, [-0.15, yCentro + lado * 0.5, zTrack], [-0.15, yCentro + lado * 0.5 + lenNP, zTrack], PAL.verde, { parent: bloco });
        safeArrow(api, [0.15, yCentro, zTrack], [0.15, yCentro - lenNP, zTrack], PAL.roxo, { parent: bloco });

        const [aceleracaoLab, atritoLab] = resultado.metrics;
        api.label(`F = ${fmt(F, 0)} N`, [2.35, yCentro + 0.54, zTrack], { color: PAL.azul, cls: 'x3d-valor' });
        api.label(`f_at = ${fmt(atritoLab.value, 1)} N`, [-2.45, yTrack - 0.69, zTrack + 0.30], { color: desliza ? PAL.vermelho : PAL.amarelo, cls: 'x3d-valor x3d-destaque' });
        api.label(`a = ${fmt(aceleracaoLab.value, 2)} m/s²`, [1.75, yTrack - 0.69, zTrack + 0.30], {
          color: desliza ? PAL.vermelho : PAL.verde, cls: 'x3d-valor x3d-destaque'
        });

        // Gráfico 3D f_at × F
        const xG0 = -3.8, xG1 = 0.7;
        const yG0 = 0.35, yG1 = 2.65;
        const zG = -1.95;
        const maxAxis = Math.max(100, fMax * 1.15);
        const mapFX = val => xG0 + clamp(val / maxAxis, 0, 1) * (xG1 - xG0);
        const mapFY = val => yG0 + clamp(val / maxAxis, 0, 1) * (yG1 - yG0);

        api.solid(new T.BoxGeometry(5.1, 2.8, 0.06), PAL.cinza, { at: [-1.55, 1.5, zG - 0.08], opacity: 0.14, edges: true });
        safeArrow(api, [xG0, yG0, zG], [xG1 + 0.25, yG0, zG], PAL.cinza);
        safeArrow(api, [xG0, yG0, zG], [xG0, yG1 + 0.25, zG], PAL.cinza);
        api.label('Atrito (N)', [-2.5, yG1 + 0.72, zG], { color: PAL.cinza, cls: 'x3d-titulo' });
        api.label('F (N)', [xG1 + 0.52, yG0 - 0.37, zG], { color: PAL.cinza, cls: 'x3d-small' });

        if (fMax > 0.1) {
          api.line([[mapFX(0), mapFY(0), zG + 0.04], [mapFX(fMax), mapFY(fMax), zG + 0.04]], PAL.amarelo);
          api.line([[mapFX(fMax), mapFY(fMax), zG + 0.04], [mapFX(fMax), mapFY(fk), zG + 0.04]], PAL.cinza, { dashed: true });
          api.line([[mapFX(fMax), mapFY(fk), zG + 0.04], [mapFX(maxAxis), mapFY(fk), zG + 0.04]], PAL.vermelho);
          api.label(`μ_s·N = ${fmt(fMax, 1)} N`, [-2.00, 2.56, zG + 0.08], {
            color: PAL.amarelo,
            cls: 'x3d-small'
          });
        } else {
          api.line([[mapFX(0), mapFY(0), zG + 0.04], [mapFX(maxAxis), mapFY(0), zG + 0.04]], PAL.cinza);
        }
        api.ball([mapFX(F), mapFY(fat), zG + 0.08], 0.12, desliza ? PAL.vermelho : PAL.verde, { glow: desliza ? 0xef5350 : 0x5fdc9e });

        // Lupa microscópica das asperezas
        const xMic = 2.75, yMic = 1.45, zMic = -1.75;
        api.circle(1.18, PAL.ciano, { at: [xMic, yMic, zMic], rot: [Math.PI / 2, 0, 0] });
        const ampMic = 0.04 + mu * 0.22;
        const ptsBase = [];
        const ptsTopo = [];
        for (let i = 0; i <= 12; i++) {
          const xi = xMic - 0.85 + (1.7 * i) / 12;
          const zigue = (i % 2 === 0 ? 1 : -1) * ampMic;
          ptsBase.push([xi, yMic - 0.14 + zigue * 0.5, zMic]);
          ptsTopo.push([xi, yMic + 0.14 + zigue * 0.5, zMic]);
        }
        api.line(ptsBase, PAL.cinza);
        const topoMic = api.group();
        api.line(ptsTopo, desliza ? PAL.vermelho : PAL.amarelo, { parent: topoMic });
        api.label('Asperezas', [xMic, yMic + 1.50, zMic], { color: PAL.ciano, cls: 'x3d-titulo' });

        if (!api.reduceMotion) {
          if (desliza) {
            const periodo = clamp(3.0 - Math.log10(1 + acc) * 0.9, 1.1, 3.0);
            api.tick = t => {
              const u = (t % periodo) / periodo;
              bloco.position.x = -2.2 + 4.4 * (u * u);
              topoMic.position.x = Math.sin(t * 14) * 0.12;
            };
          } else if (F > 0.1 && fMax > 0.1) {
            const tensao = clamp(F / fMax, 0, 1);
            api.tick = t => {
              bloco.position.x = 0.04 * tensao * Math.sin(t * 16);
              topoMic.position.x = 0.05 * tensao;
            };
          }
        }

        const desc = desliza
          ? `F superou o limite estático (${fmt(fMax, 1)} N): entra em atrito cinético f_c = ${fmt(fk, 1)} N com aceleração a = ${fmt(acc, 2)} m/s².`
          : `F não supera o limite estático (${fmt(fMax, 1)} N): o bloco permanece em repouso com atrito estático f_e = ${fmt(fat, 1)} N (a = 0).`;
        api.caption(`Atrito (m = ${fmt(mass, 0)} kg, μ_s = ${fmt(mu, 2)}, μ_k = ${fmt(0.8 * mu, 2)}): ${desc} Asperezas fora de escala.`);
      }
    })
  };

  /* =========================================================================
     t_135 — Plano inclinado e sistemas de blocos
     ========================================================================= */
  S['t_135'] = {
    title: 'Plano inclinado e Máquina de Atwood',
    distance: 12.2,
    yaw: -0.32,
    pitch: 0.22,
    spin: false,
    build: api => ({
      update(p, resultado) {
        const T = api.THREE;
        const mode = p.mode === 'atwood' ? 'atwood' : 'incline';
        const thetaDeg = clamp(num(p.theta, 30), 0, 70);
        const mu = clamp(num(p.mu, 0.2), 0, 0.6);
        const ratio = clamp(num(p.ratio, 2), 0.5, 4);

        if (mode === 'incline') {
          const rad = (thetaDeg * Math.PI) / 180;
          const sinT = Math.sin(rad);
          const cosT = Math.cos(rad);
          const a = G * (sinT - mu * cosT);

          const L = 6.2;
          const xDir = 3.1;
          const yBase = -2.1;
          const xEsq = xDir - L * cosT;
          const yTopo = yBase + L * sinT;

          api.solid(new T.BoxGeometry(8.8, 0.14, 2.4), PAL.cinza, { at: [0, yBase - 0.07, 0], opacity: 0.3 });

          if (thetaDeg > 0.5) {
            const shape = new T.Shape();
            shape.moveTo(xEsq, yBase);
            shape.lineTo(xDir, yBase);
            shape.lineTo(xEsq, yTopo);
            shape.closePath();
            const extGeo = new T.ExtrudeGeometry(shape, { depth: 1.5, bevelEnabled: false });
            extGeo.translate(0, 0, -0.75);
            api.solid(extGeo, PAL.cinza, { opacity: 0.36 });

            const rArc = 1.1;
            const arcPts = [];
            for (let i = 0; i <= 16; i++) {
              const ang = (rad * i) / 16;
              arcPts.push([xDir - Math.cos(ang) * rArc, yBase + Math.sin(ang) * rArc, 0.78]);
            }
            api.line(arcPts, PAL.amarelo);
          } else {
            api.solid(new T.BoxGeometry(L, 0.14, 1.5), PAL.cinza, { at: [0, yBase + 0.07, 0], opacity: 0.4 });
          }

          const uPar = [cosT, -sinT];
          const uPerp = [sinT, cosT];
          const sMid = L * 0.42;
          const lado = 0.72;
          const blocoGrupo = api.group();

          const posSobreRampa = s => [
            xEsq + uPar[0] * s + uPerp[0] * (lado * 0.5 + (thetaDeg <= 0.5 ? 0.14 : 0)),
            yTopo + uPar[1] * s + uPerp[1] * (lado * 0.5 + (thetaDeg <= 0.5 ? 0.14 : 0)),
            0
          ];

          const c0 = posSobreRampa(sMid);
          blocoGrupo.position.set(c0[0], c0[1], 0);

          const corpo = api.group(blocoGrupo);
          corpo.rotation.z = -rad;
          api.solid(new T.BoxGeometry(lado, lado, lado), PAL.roxo, { parent: corpo, at: [0, 0, 0], opacity: 0.9 });

          const sc = 1.75;
          safeArrow(api, [0, 0, 0.08], [0, -sc, 0.08], PAL.roxo, { parent: blocoGrupo });
          const pPerpVec = [-uPerp[0] * sc * cosT, -uPerp[1] * sc * cosT, 0.12];
          safeArrow(api, [0, 0, 0.12], pPerpVec, PAL.ciano, { parent: blocoGrupo });
          safeArrow(api, [0, 0, 0.12], [-pPerpVec[0], -pPerpVec[1], 0.12], PAL.verde, { parent: blocoGrupo });
          const pParVec = [uPar[0] * sc * sinT, uPar[1] * sc * sinT, 0.12];
          if (sinT > 0.02) {
            safeArrow(api, [0, 0, 0.12], pParVec, PAL.azul, { parent: blocoGrupo });
            api.line([[0, -sc, 0.08], pParVec], PAL.cinza, { parent: blocoGrupo, dashed: true });
            api.line([[0, -sc, 0.08], pPerpVec], PAL.cinza, { parent: blocoGrupo, dashed: true });
          }
          if (mu > 0.005) {
            const lenAt = sc * mu * cosT;
            safeArrow(api, [0, 0, 0.16], [-uPar[0] * lenAt, -uPar[1] * lenAt, 0.16], PAL.vermelho, { parent: blocoGrupo });
          }
          if (Math.abs(a) > 0.05) {
            const offTop = [uPerp[0] * 0.72, uPerp[1] * 0.72, 0.16];
            const lenA = clamp((a / G) * 1.8, -1.8, 1.8);
            safeArrow(api, offTop, [offTop[0] + uPar[0] * lenA, offTop[1] + uPar[1] * lenA, 0.16], PAL.laranja, { parent: blocoGrupo });
          }

          api.label('Rampa', [-2.66, 3.28, -0.7], { cls: 'x3d-titulo' });
          api.label(`θ = ${fmt(thetaDeg, 0)}°`, [-3.31, -0.68, 0], { color: PAL.amarelo, cls: 'x3d-valor' });
          api.label('P = mg', [-3.13, 2.42, 0], { color: PAL.roxo, cls: 'x3d-valor' });
          api.label('N = P⊥', [-3.13, 1.67, 0], { color: PAL.verde, cls: 'x3d-valor' });
          api.label('P∥', [-3.31, 0.92, 0], { color: PAL.azul, cls: 'x3d-valor' });
          api.label(`μ = ${fmt(mu, 2)}`, [-3.31, 0.15, 0], { color: PAL.vermelho, cls: 'x3d-valor' });
          const rampaAlta = thetaDeg >= 48;
          api.label(`a = ${fmt(resultado.metrics[0].value, 2)} m/s²`,
            rampaAlta ? [0.83, -3.33, 0] : [2.14, 2.85, -0.45], { color: PAL.laranja, cls: 'x3d-valor x3d-destaque' });
          api.label(`Polia · m₂/m₁ = ${fmt(ratio, 1)}`, [0.51, 3.65, -0.50], { color: PAL.cinza, cls: 'x3d-small' });

          if (!api.reduceMotion) {
            const sMin = 0.8, sMax = L - 0.8;
            const span = sMax - sMin;
            const periodo = clamp(3.2 - Math.min(Math.abs(a), 9) * 0.18, 1.4, 3.2);
            api.tick = t => {
              const u = (t % periodo) / periodo;
              let s;
              if (a > 0.08) s = sMin + span * (u * u);
              else if (a < -0.08) s = sMin + span * (2 * u - u * u);
              else s = sMin + span * u;
              const pos = posSobreRampa(s);
              blocoGrupo.position.set(pos[0], pos[1], 0);
            };
          }

          const sit = a > 0.05 ? 'acelera rampa abaixo' : (a < -0.05 ? 'desacelera durante a descida (f_c > P∥)' : 'desce com velocidade constante (P∥ ≈ f_c)');
          api.caption(`Plano inclinado (θ = ${fmt(thetaDeg, 0)}°, μ = ${fmt(mu, 2)}): a = g(sen θ − μ cos θ) = ${fmt(a, 2)} m/s² — o corpo ${sit}. Note que a independe da massa. Vetores proporcionais a mg.`);
        } else {
          const m1 = 1;
          const m2 = ratio;
          const a = G * (m2 - m1) / (m1 + m2);
          const Tforca = (2 * m1 * m2 * G) / (m1 + m2);
          const P1 = m1 * G;
          const P2 = m2 * G;

          const yPolia = 2.0;
          const rPolia = 0.92;
          api.solid(new T.BoxGeometry(3.8, 0.18, 0.9), PAL.cinza, { at: [0, yPolia + 0.95, 0], opacity: 0.6 });
          safeStick(api, [0, yPolia + 0.88, -0.18], [0, yPolia, -0.18], 0.07, PAL.cinza);
          safeStick(api, [0, yPolia + 0.88, 0.18], [0, yPolia, 0.18], 0.07, PAL.cinza);

          const polia = api.group();
          polia.position.set(0, yPolia, 0);
          const discoGeo = new T.CylinderGeometry(rPolia, rPolia, 0.18, 28);
          discoGeo.rotateX(Math.PI / 2);
          api.solid(discoGeo, PAL.amarelo, { parent: polia, opacity: 0.78 });
          safeStick(api, [-rPolia * 0.82, 0, 0.11], [rPolia * 0.82, 0, 0.11], 0.03, PAL.cinza, { parent: polia });
          safeStick(api, [0, -rPolia * 0.82, 0.11], [0, rPolia * 0.82, 0.11], 0.03, PAL.cinza, { parent: polia });

          const fioTopo = [];
          for (let i = 0; i <= 18; i++) {
            const ang = (Math.PI * i) / 18;
            fioTopo.push([Math.cos(ang) * rPolia, yPolia + Math.sin(ang) * rPolia, 0]);
          }
          api.line(fioTopo, PAL.amarelo);

          const s1 = 0.62;
          const s2 = clamp(0.62 * Math.pow(ratio, 1 / 3), 0.48, 1.05);
          const yMid = -0.35;

          const b1 = api.group();
          b1.position.set(-rPolia, yMid, 0);
          api.solid(new T.BoxGeometry(s1, s1, s1), PAL.azul, { parent: b1, opacity: 0.9 });

          const b2 = api.group();
          b2.position.set(rPolia, yMid, 0);
          api.solid(new T.BoxGeometry(s2, s2, s2), PAL.roxo, { parent: b2, opacity: 0.9 });

          const fioGeo = new T.CylinderGeometry(0.025, 0.025, 1, 8);
          fioGeo.translate(0, -0.5, 0);
          const fio1 = api.add(new T.Mesh(fioGeo, api.mat(PAL.amarelo)));
          fio1.position.set(-rPolia, yPolia, 0);
          const fio2 = api.add(new T.Mesh(fioGeo, api.mat(PAL.amarelo)));
          fio2.position.set(rPolia, yPolia, 0);

          const atualizarFios = (y1, y2) => {
            fio1.scale.y = Math.max(0.1, yPolia - (y1 + s1 * 0.5));
            fio2.scale.y = Math.max(0.1, yPolia - (y2 + s2 * 0.5));
          };
          atualizarFios(yMid, yMid);

          const maxF = Math.max(P1, P2, Tforca);
          const scF = 1.65 / maxF;
          safeArrow(api, [0, -s1 * 0.5, 0.14], [0, -s1 * 0.5 - P1 * scF, 0.14], PAL.vermelho, { parent: b1 });
          safeArrow(api, [0, s1 * 0.5, 0.14], [0, s1 * 0.5 + Tforca * scF, 0.14], PAL.verde, { parent: b1 });
          safeArrow(api, [0, -s2 * 0.5, 0.14], [0, -s2 * 0.5 - P2 * scF, 0.14], PAL.vermelho, { parent: b2 });
          safeArrow(api, [0, s2 * 0.5, 0.14], [0, s2 * 0.5 + Tforca * scF, 0.14], PAL.verde, { parent: b2 });

          if (Math.abs(a) > 0.05) {
            const sgn = a > 0 ? 1 : -1;
            const lenA = clamp(0.45 + (Math.abs(a) / G) * 1.4, 0.45, 1.85);
            safeArrow(api, [-rPolia - 1.1, yMid, 0], [-rPolia - 1.1, yMid + sgn * lenA, 0], PAL.laranja);
            safeArrow(api, [rPolia + 1.1, yMid, 0], [rPolia + 1.1, yMid - sgn * lenA, 0], PAL.laranja);
          }

          api.label('Máquina de Atwood', [0, yPolia + 1.39, 0], { cls: 'x3d-titulo' });
          api.label('m₁ (1×)', [-rPolia - 1.17, yMid + 1.65, 0.15], { color: PAL.azul, cls: 'x3d-valor' });
          api.label(`m₂ (${fmt(ratio, 1)}×)`, [rPolia + 1.17, yMid + 1.65, 0.15], { color: PAL.roxo, cls: 'x3d-valor' });
          api.label(`T = ${fmt(Tforca / G, 2)}·m₁g`, [-1.88, -3.40, 0.15], { color: PAL.verde, cls: 'x3d-valor' });
          api.label(`a = ${fmt(resultado.metrics[0].value, 2)} m/s²`, [1.82, -3.40, 0.15], { color: PAL.laranja, cls: 'x3d-valor x3d-destaque' });

          if (!api.reduceMotion && Math.abs(a) > 0.05) {
            const sgn = a > 0 ? 1 : -1;
            const amp = 1.05;
            const periodo = clamp(3.2 - (Math.abs(a) / G) * 1.6, 1.4, 3.2);
            api.tick = t => {
              const u = (t % periodo) / periodo;
              const dy = sgn * amp * (2 * u * u - 1);
              const y1 = yMid + dy;
              const y2 = yMid - dy;
              b1.position.y = y1;
              b2.position.y = y2;
              atualizarFios(y1, y2);
              polia.rotation.z = -dy / rPolia;
            };
          }

          const dirTxt = Math.abs(a) < 0.05
            ? 'equilíbrio (m₂ = m₁, a = 0)'
            : (a > 0 ? 'm₂ desce e m₁ sobe' : 'm₁ desce e m₂ sobe');
          api.caption(`Máquina de Atwood (m₂/m₁ = ${fmt(ratio, 1)}): a = ${fmt(a, 2)} m/s², tração T = ${fmt(Tforca / G, 2)}·m₁g — ${dirTxt}. Fio inextensível impõe mesmo módulo de aceleração aos dois blocos.`);
        }
      }
    })
  };

  /* =========================================================================
     t_136 — Força elástica (Lei de Hooke)
     ========================================================================= */
  S['t_136'] = {
    title: 'Lei de Hooke: força restauradora e energia elástica',
    distance: 11.8,
    yaw: -0.28,
    pitch: 0.24,
    spin: false,
    build: api => ({
      update(p, resultado) {
        const T = api.THREE;
        const K = clamp(num(p.K, 100), 10, 500);
        const x = clamp(num(p.x, 0.1), -0.5, 0.5);

        const F = -K * x;
        const U = 0.5 * K * x * x;

        const zMain = 1.15;
        const yFloor = -1.35;
        const xParede = -3.8;
        const xEq = -0.35;
        const scX = 4.4;
        const xBloco = xEq + x * scX;

        api.solid(new T.BoxGeometry(8.6, 0.16, 1.3), PAL.cinza, { at: [0, yFloor - 0.08, zMain], opacity: 0.3 });
        api.solid(new T.BoxGeometry(0.26, 1.65, 1.3), PAL.cinza, { at: [xParede, yFloor + 0.82, zMain], opacity: 0.65 });

        api.line([[xEq, yFloor + 0.02, zMain - 0.55], [xEq, yFloor + 1.55, zMain - 0.55]], PAL.verde, { dashed: true });
        safeStick(api, [xEq, yFloor + 0.02, zMain - 0.55], [xEq, yFloor + 0.02, zMain + 0.55], 0.02, PAL.verde);
        api.label('Equilíbrio', [-2.66, yFloor - 0.81, zMain], { color: PAL.verde, cls: 'x3d-valor' });

        const yCentro = yFloor + 0.48;
        const lado = 0.78;
        const corMola = K >= 300 ? PAL.roxo : (K >= 150 ? PAL.azul : PAL.ciano);
        const raioMola = clamp(0.18 + (K / 500) * 0.14, 0.18, 0.32);
        api.line(molaPontosX(xParede + 0.14, xBloco - lado * 0.5, yCentro, zMain, 9, raioMola), corMola);

        api.solid(new T.BoxGeometry(lado, lado, lado), PAL.azul, { at: [xBloco, yCentro, zMain], opacity: 0.88 });

        if (Math.abs(x) > 0.005) {
          safeArrow(api, [xEq, yFloor + 0.12, zMain + 0.48], [xBloco, yFloor + 0.12, zMain + 0.48], PAL.ciano);
          const lenF = clamp(0.4 + Math.log10(1 + Math.abs(F)) * 0.85, 0.45, 2.3);
          const sgnF = F > 0 ? 1 : -1;
          safeArrow(api, [xBloco, yCentro + 0.62, zMain], [xBloco + sgnF * lenF, yCentro + 0.62, zMain], PAL.laranja);
        }

        api.label(`x = ${fmt(x, 2)} m`, [0.13, yFloor - 0.81, zMain], { color: PAL.ciano, cls: 'x3d-valor' });
        const [forcaLab, energiaLab] = resultado.metrics;
        api.label(`F = ${fmt(forcaLab.value, 1)} N`, [clamp(xBloco, -3.2, 3.2), yCentro + 1.19, zMain], { color: PAL.laranja, cls: 'x3d-valor x3d-destaque' });
        api.label(`k = ${fmt(K, 0)} N/m`, [-2.57, yCentro, zMain + 0.52], { color: corMola, cls: 'x3d-valor' });

        // Gráfico F × x
        const zG = -1.9;
        const xF0 = -2.25, yF0 = 1.35;
        const halfGX = 1.6, halfGY = 1.2;
        api.solid(new T.BoxGeometry(3.6, 2.8, 0.06), PAL.cinza, { at: [xF0, yF0, zG - 0.08], opacity: 0.14, edges: true });
        safeArrow(api, [xF0 - halfGX, yF0, zG], [xF0 + halfGX + 0.2, yF0, zG], PAL.cinza);
        safeArrow(api, [xF0, yF0 - halfGY, zG], [xF0, yF0 + halfGY + 0.2, zG], PAL.cinza);
        const maxFRef = Math.max(K * 0.5, 50);
        const mapXF = xv => xF0 + (xv / 0.5) * (halfGX - 0.12);
        const mapYF = fv => yF0 + clamp(fv / maxFRef, -1, 1) * (halfGY - 0.12);

        api.line([[mapXF(-0.5), mapYF(K * 0.5), zG + 0.04], [mapXF(0.5), mapYF(-K * 0.5), zG + 0.04]], PAL.laranja);
        if (Math.abs(x) > 0.005) {
          criarArea2D(api, [[mapXF(0), yF0], [mapXF(x), mapYF(F)]], yF0, zG + 0.02, PAL.amarelo, 0.34);
        }
        api.ball([mapXF(x), mapYF(F), zG + 0.08], 0.1, PAL.amarelo, { glow: 0xffd84d });
        api.label('Força (N)', [xF0, yF0 + halfGY + 0.73, zG], { color: PAL.laranja, cls: 'x3d-titulo' });

        // Parábola U(x) = kx²/2
        const xU0 = 2.15, yU0 = 0.3;
        const hUG = 2.2;
        api.solid(new T.BoxGeometry(3.6, 2.8, 0.06), PAL.cinza, { at: [xU0, yF0, zG - 0.08], opacity: 0.14, edges: true });
        safeArrow(api, [xU0 - halfGX, yU0, zG], [xU0 + halfGX + 0.2, yU0, zG], PAL.cinza);
        safeArrow(api, [xU0, yU0, zG], [xU0, yU0 + hUG + 0.2, zG], PAL.cinza);

        const maxURef = Math.max(0.5 * K * 0.25, 1);
        const mapXU = xv => xU0 + (xv / 0.5) * (halfGX - 0.12);
        const mapYU = uv => yU0 + clamp(uv / maxURef, 0, 1) * (hUG - 0.1);
        const uPts = [];
        for (let i = 0; i <= 28; i++) {
          const xv = -0.5 + (1.0 * i) / 28;
          uPts.push([mapXU(xv), mapYU(0.5 * K * xv * xv), zG + 0.04]);
        }
        api.line(uPts, PAL.amarelo);
        api.ball([mapXU(x), mapYU(U), zG + 0.08], 0.11, PAL.verde, { glow: 0x5fdc9e });
        api.label('Energia (J)', [xU0, 3.54, zG], { color: PAL.amarelo, cls: 'x3d-titulo' });
        api.label(`U = ${fmt(energiaLab.value, 2)} J`, [xU0, 2.78, zG], { color: PAL.amarelo, cls: 'x3d-valor x3d-destaque' });

        if (!api.reduceMotion && Math.abs(x) > 0.01) {
          const zMhs = 2.1;
          api.line([[xEq - Math.abs(x) * scX, yFloor + 0.06, zMhs], [xEq + Math.abs(x) * scX, yFloor + 0.06, zMhs]], PAL.cinza, { dashed: true });
          const ghost = api.ball([xBloco, yFloor + 0.16, zMhs], 0.13, PAL.verde, { opacity: 0.78 });
          const omegaVis = clamp(1.2 + Math.sqrt(K) * 0.18, 1.5, 5.5);
          api.tick = t => {
            ghost.position.x = xEq + x * scX * Math.cos(omegaVis * t);
          };
          api.label('MHS', [2.70, yFloor - 0.64, zMhs], { color: PAL.verde, cls: 'x3d-titulo' });
        }

        const estado = Math.abs(x) < 1e-4
          ? 'em comprimento natural (F = 0, U = 0)'
          : (x > 0 ? 'alongada (força puxa para a esquerda)' : 'comprimida (força empurra para a direita)');
        api.caption(`Lei de Hooke (k = ${fmt(K, 0)} N/m, x = ${fmt(x, 2)} m): mola ${estado}, com F = ${fmt(F, 1)} N e energia elástica U = ${fmt(U, 2)} J. Tanto compressão quanto alongamento armazenam U > 0. Escala adaptativa.`);
      }
    })
  };

  /* =========================================================================
     t_137 — Resultante centrípeta
     ========================================================================= */
  S['t_137'] = {
    title: 'Resultante centrípeta em trajetória circular',
    distance: 11.8,
    yaw: -0.13,
    pitch: 0.46,
    spin: false,
    build: api => ({
      update(p, resultado) {
        const T = api.THREE;
        const mass = clamp(num(p.mass, 10), 1, 100);
        const v = clamp(num(p.v, 5), 0, 20);
        const r = clamp(num(p.r, 5), 1, 30);

        const ac = (v * v) / r;
        const fc = mass * ac;
        const peso = mass * G;
        const omega = v / r;

        const rVis = 1.2 + ((r - 1) / 29) * 2.4;
        const yPlano = -0.55;

        api.solid(new T.CylinderGeometry(rVis + 0.35, rVis + 0.35, 0.08, 48), PAL.cinza, {
          at: [0, yPlano - 0.05, 0],
          opacity: 0.16,
          edges: false
        });
        api.circle(rVis, PAL.azul, { at: [0, yPlano + 0.01, 0], n: 64 });

        api.solid(new T.CylinderGeometry(0.14, 0.18, 0.48, 16), PAL.amarelo, {
          at: [0, yPlano + 0.22, 0],
          opacity: 0.85
        });

        const rotor = api.group();
        rotor.position.set(0, yPlano, 0);

        const raioCorpo = clamp(0.18 + Math.pow(mass, 1 / 3) * 0.06, 0.22, 0.46);
        const yC = raioCorpo + 0.02;

        const corFio = fc > 1000 ? PAL.vermelho : (fc > 100 ? PAL.laranja : PAL.amarelo);
        safeStick(api, [0, yC, 0], [rVis, yC, 0], clamp(0.022 + Math.log10(1 + fc) * 0.012, 0.022, 0.07), corFio, { parent: rotor });

        api.ball([rVis, yC, 0], raioCorpo, PAL.roxo, { parent: rotor, glow: 0xa78bfa });

        const lenPN = clamp(0.55 + Math.log10(1 + peso) * 0.28, 0.55, 1.35);
        safeArrow(api, [rVis, yC, 0], [rVis, yC - lenPN, 0], PAL.cinza, { parent: rotor });
        safeArrow(api, [rVis, yC, 0], [rVis, yC + lenPN, 0], PAL.verde, { parent: rotor });

        if (v > 0.05) {
          const lenV = clamp(0.55 + (v / 20) * 1.9, 0.55, 2.45);
          safeArrow(api, [rVis, yC, 0], [rVis, yC, -lenV], PAL.ciano, { parent: rotor });
          const q = 0.24;
          api.line([[rVis - q, yC, 0], [rVis - q, yC, -q], [rVis, yC, -q]], PAL.amarelo, { parent: rotor });
        }

        if (fc > 0.05) {
          const lenFc = clamp(0.5 + Math.log10(1 + fc) * 0.52, 0.5, Math.min(rVis - 0.22, 2.3));
          safeArrow(api, [rVis, yC + 0.08, 0], [rVis - lenFc, yC + 0.08, 0], PAL.vermelho, { parent: rotor });
          const lenAc = clamp(0.4 + Math.log10(1 + ac) * 0.42, 0.4, Math.min(rVis - 0.3, 1.8));
          safeArrow(api, [rVis, yC - 0.08, 0], [rVis - lenAc, yC - 0.08, 0], PAL.laranja, { parent: rotor });
        }

        const xMed = 4.35;
        const zMed = -1.6;
        const hMax = 2.8;
        const fracFc = fc > 0 ? clamp(Math.log10(1 + fc) / Math.log10(40001), 0.05, 1) : 0;
        const hFc = fracFc * hMax;
        api.solid(new T.CylinderGeometry(0.3, 0.3, hMax, 16), PAL.cinza, {
          at: [xMed, yPlano + hMax * 0.5, zMed],
          opacity: 0.18
        });
        if (hFc > 0.04) {
          api.solid(new T.CylinderGeometry(0.24, 0.24, hFc, 16), PAL.vermelho, {
            at: [xMed, yPlano + hFc * 0.5, zMed],
            opacity: 0.88,
            edges: false
          });
        }

        const [forcaLab, aceleracaoLab] = resultado.metrics;
        api.label('Trajetória circular', [0.05, 3.27, -0.25], { cls: 'x3d-titulo' });
        api.label(`F_c = ${fmt(forcaLab.value, 1)} N`, [2.57, 2.39, -0.55], { color: PAL.vermelho, cls: 'x3d-valor x3d-destaque' });
        api.label(`a_c = ${fmt(aceleracaoLab.value, 2)} m/s²`, [-2.49, 2.39, -0.55], { color: PAL.laranja, cls: 'x3d-valor x3d-destaque' });
        api.label(`v = ${fmt(v, 1)} m/s`, [-2.78, yPlano - 0.70, 1.80], { color: PAL.ciano, cls: 'x3d-valor' });
        api.label(`m = ${fmt(mass, 0)} kg | r = ${fmt(r, 0)} m`, [0, yPlano - 0.52, Math.min(rVis + 0.55, 3.65)], { color: PAL.roxo, cls: 'x3d-small' });

        if (!api.reduceMotion && v > 0.05) {
          const omegaVis = clamp(omega * 0.85, 0.35, 4.5);
          api.tick = t => {
            rotor.rotation.y = omegaVis * t;
          };
        }

        const desc = v < 1e-3
          ? 'com v = 0, não há curva em andamento e a resultante centrípeta necessária é nula (F_c = 0 N).'
          : `F_c = mv²/r = ${fmt(fc, 1)} N e a_c = ${fmt(ac, 2)} m/s². Na vertical N = P = ${fmt(peso, 1)} N se cancelam; o fio fornece toda a resultante radial.`;
        api.caption(`Resultante centrípeta (m = ${fmt(mass, 0)} kg, v = ${fmt(v, 1)} m/s, r = ${fmt(r, 0)} m): ${desc} Vetores e coluna em escala logarítmica.`);
      }
    })
  };
})();
