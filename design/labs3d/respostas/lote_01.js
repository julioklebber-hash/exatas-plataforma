/* lote 01: Física, Introdução e vetores */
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

  function fmtFix(x, dec) {
    if (!Number.isFinite(x)) return '0';
    const v = Math.abs(x) < 1e-12 ? 0 : x;
    return v.toLocaleString('pt-BR', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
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

  function criarMolaPontos(x0, x1, y, z, voltas, raio) {
    const pts = [];
    const n = Math.max(16, Math.round(voltas) * 10);
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const x = x0 + (x1 - x0) * f;
      const ang = f * voltas * Math.PI * 2;
      const amp = (i === 0 || i === n) ? 0 : raio;
      pts.push([x, y + Math.sin(ang) * amp, z + Math.cos(ang) * amp]);
    }
    return pts;
  }

  function desenharMatrizDimensional(api, expM, expL, expT, formulaDim) {
    const T = api.THREE;
    const zBase = -2.35;
    const yZero = 0.55;
    api.solid(new T.BoxGeometry(3.8, 0.08, 0.9), PAL.cinza, {
      at: [0, yZero, zBase],
      opacity: 0.35,
      edges: true
    });

    const dims = [
      { nome: 'M', unid: 'kg', exp: expM, x: -1.2, cor: PAL.roxo },
      { nome: 'L', unid: 'm', exp: expL, x: 0, cor: PAL.azul },
      { nome: 'T', unid: 's', exp: expT, x: 1.2, cor: PAL.verde }
    ];
    const cuboGeom = new T.BoxGeometry(0.46, 0.42, 0.46);
    const zeroGeom = new T.BoxGeometry(0.44, 0.08, 0.44);

    for (let i = 0; i < dims.length; i++) {
      const d = dims[i];
      if (d.exp === 0) {
        api.solid(zeroGeom, PAL.cinza, {
          at: [d.x, yZero + 0.08, zBase],
          opacity: 0.45
        });
      } else {
        const sinal = d.exp > 0 ? 1 : -1;
        const qtd = Math.abs(d.exp);
        for (let k = 0; k < qtd; k++) {
          const cy = yZero + sinal * (0.28 + k * 0.48);
          api.solid(cuboGeom, d.cor, { at: [d.x, cy, zBase], opacity: 0.88 });
        }
      }
      const txtExp = d.exp === 0 ? '0' : (d.exp > 0 ? `+${d.exp}` : `${d.exp}`);
      const yLbl = d.exp >= 0
        ? yZero + 0.32 + Math.abs(d.exp) * 0.48
        : yZero - 0.36 - Math.abs(d.exp) * 0.48;
      api.label(`${d.nome}${txtExp} (${d.unid})`, [d.x, yLbl, zBase], {
        color: d.cor,
        cls: 'x3d-small'
      });
    }
    api.label(`Dimensão: ${formulaDim}`, [0, yZero + 1.85, zBase], { color: PAL.amarelo });
  }

  /* =========================================================================
     t_122 — Grandezas, unidades (SI) e análise dimensional
     ========================================================================= */
  S['t_122'] = {
    title: 'Grandezas do SI e análise dimensional',
    distance: 11.5,
    yaw: -0.35,
    pitch: 0.28,
    spin: false,
    build: api => ({
      update(p) {
        const T = api.THREE;
        const mode = (p.mode === 'force' || p.mode === 'energy') ? p.mode : 'speed';
        const a = clamp(num(p.a, 10), 1, 100);
        const b = clamp(num(p.b, 2), 1, 20);
        const zTrack = 0.75;

        // Bancada e trilho
        api.solid(new T.BoxGeometry(9.2, 0.22, 1.5), PAL.cinza, {
          at: [0, -0.78, zTrack],
          opacity: 0.32
        });
        safeStick(api, [-4.3, -0.62, zTrack - 0.32], [4.3, -0.62, zTrack - 0.32], 0.03, PAL.cinza);
        safeStick(api, [-4.3, -0.62, zTrack + 0.32], [4.3, -0.62, zTrack + 0.32], 0.03, PAL.cinza);

        for (let i = -4; i <= 4; i++) {
          safeStick(api, [i, -0.66, zTrack + 0.48], [i, -0.66, zTrack + 0.68], 0.015, PAL.cinza);
        }

        if (mode === 'speed') {
          const v = a / b;
          const vKmh = v * 3.6;
          desenharMatrizDimensional(api, 0, 1, -1, '[v] = L·T⁻¹');

          const comprVis = 2.0 + ((a - 1) / 99) * 5.6;
          const xIni = -comprVis * 0.5;
          const xFim = comprVis * 0.5;

          // Pórticos inicial e final
          safeStick(api, [xIni, -0.66, zTrack - 0.48], [xIni, 0.55, zTrack - 0.48], 0.04, PAL.verde);
          safeStick(api, [xIni, -0.66, zTrack + 0.48], [xIni, 0.55, zTrack + 0.48], 0.04, PAL.verde);
          safeStick(api, [xIni, 0.55, zTrack - 0.48], [xIni, 0.55, zTrack + 0.48], 0.035, PAL.verde);

          safeStick(api, [xFim, -0.66, zTrack - 0.48], [xFim, 0.55, zTrack - 0.48], 0.04, PAL.laranja);
          safeStick(api, [xFim, -0.66, zTrack + 0.48], [xFim, 0.55, zTrack + 0.48], 0.04, PAL.laranja);
          safeStick(api, [xFim, 0.55, zTrack - 0.48], [xFim, 0.55, zTrack + 0.48], 0.035, PAL.laranja);

          // Cota Δs
          safeArrow(api, [0, -1.12, zTrack + 0.4], [xFim, -1.12, zTrack + 0.4], PAL.azul);
          safeArrow(api, [0, -1.12, zTrack + 0.4], [xIni, -1.12, zTrack + 0.4], PAL.azul);
          api.label(`Δs = ${fmt(a, 1)} m`, [0, -1.42, zTrack + 0.4], { color: PAL.azul });

          // Subdivisões temporais iguais
          const nPassos = clamp(Math.round(b), 1, 10);
          for (let k = 1; k < nPassos; k++) {
            const xk = xIni + (comprVis * k) / nPassos;
            api.ball([xk, -0.58, zTrack], 0.055, PAL.ciano, { opacity: 0.75 });
          }

          // Carrinho
          const carro = api.group();
          api.solid(new T.BoxGeometry(0.78, 0.28, 0.48), PAL.azul, {
            parent: carro,
            at: [0, -0.36, zTrack]
          });
          api.solid(new T.BoxGeometry(0.42, 0.2, 0.42), PAL.ciano, {
            parent: carro,
            at: [-0.04, -0.14, zTrack],
            opacity: 0.85
          });
          const rodaGeo = new T.CylinderGeometry(0.11, 0.11, 0.08, 14);
          rodaGeo.rotateX(Math.PI / 2);
          const posRodas = [
            [-0.24, -0.52, zTrack - 0.25],
            [0.24, -0.52, zTrack - 0.25],
            [-0.24, -0.52, zTrack + 0.25],
            [0.24, -0.52, zTrack + 0.25]
          ];
          for (let i = 0; i < posRodas.length; i++) {
            api.solid(rodaGeo, PAL.cinza, { parent: carro, at: posRodas[i], edges: false });
          }

          const lenV = clamp(0.6 + Math.log10(1 + v) * 1.1, 0.65, 2.2);
          safeArrow(api, [0.42, -0.32, zTrack], [0.42 + lenV, -0.32, zTrack], PAL.ciano, { parent: carro });

          // Cronômetro 3D
          api.circle(0.36, PAL.verde, { at: [xFim, 1.05, zTrack], rot: [Math.PI / 2, 0, 0] });
          const ponteiro = api.group();
          ponteiro.position.set(xFim, 1.05, zTrack);
          safeStick(api, [0, 0, 0.03], [0, 0.28, 0.03], 0.025, PAL.amarelo, { parent: ponteiro });

          api.label(`v = ${fmt(v, 2)} m/s (${fmt(vKmh, 1)} km/h)`, [0, 0.52, zTrack], { color: PAL.ciano });
          api.label(`Δt = ${fmt(b, 1)} s`, [xFim, 1.56, zTrack], { color: PAL.verde, cls: 'x3d-small' });

          const periodo = clamp(1.2 + b * 0.22, 1.4, 5.5);
          if (api.reduceMotion) {
            carro.position.x = xIni + comprVis * 0.5;
            ponteiro.rotation.z = -Math.PI;
          } else {
            api.tick = t => {
              const u = (t % periodo) / periodo;
              carro.position.x = xIni + comprVis * u;
              ponteiro.rotation.z = -u * Math.PI * 2;
            };
          }

          api.caption(`Velocidade média: Δs = ${fmt(a, 1)} m em Δt = ${fmt(b, 1)} s resulta em v = ${fmt(v, 2)} m/s (${fmt(vKmh, 1)} km/h), dimensão L·T⁻¹. Comprimento da pista fora de escala real.`);
        } else if (mode === 'force') {
          const F = a * b;
          const Fkgf = F / 9.80665;
          desenharMatrizDimensional(api, 1, 1, -2, '[F] = M·L·T⁻²');

          const lado = clamp(0.45 + Math.pow(a, 1 / 3) * 0.16, 0.55, 1.22);
          const xIni = -3.4;
          const percurso = 4.6;

          // Marcadores estroboscópicos quadráticos (MRUV)
          for (let k = 0; k <= 4; k++) {
            const u = k / 4;
            const xk = xIni + percurso * u * u;
            api.ball([xk, -0.59, zTrack + 0.36], 0.055, PAL.verde, { opacity: 0.7 });
          }

          const bloco = api.group();
          const yCentro = -0.64 + lado * 0.5;
          api.solid(new T.BoxGeometry(lado, lado, lado), PAL.roxo, {
            parent: bloco,
            at: [0, yCentro, zTrack],
            opacity: 0.88
          });

          const lenF = clamp(0.75 + Math.log10(1 + F) * 0.85, 0.8, 3.0);
          const molaPts = criarMolaPontos(lado * 0.5, lado * 0.5 + 0.65, yCentro, zTrack, 5, 0.1);
          api.line(molaPts, PAL.amarelo, { parent: bloco });
          safeArrow(
            api,
            [lado * 0.5 + 0.65, yCentro, zTrack],
            [lado * 0.5 + 0.65 + lenF, yCentro, zTrack],
            PAL.laranja,
            { parent: bloco }
          );

          const lenA = clamp(0.5 + (b / 20) * 1.9, 0.55, 2.4);
          safeArrow(
            api,
            [0, yCentro + lado * 0.5 + 0.32, zTrack],
            [lenA, yCentro + lado * 0.5 + 0.32, zTrack],
            PAL.verde,
            { parent: bloco }
          );

          api.label(`m = ${fmt(a, 1)} kg`, [-2.8, 0.85, zTrack], { color: PAL.roxo });
          api.label(`a = ${fmt(b, 1)} m/s²`, [0, 1.25, zTrack], { color: PAL.verde });
          api.label(`F = ${fmt(F, 1)} N (${fmt(Fkgf, 1)} kgf)`, [2.2, 0.65, zTrack], { color: PAL.laranja });

          const periodo = clamp(3.6 - (b / 20) * 1.8, 1.4, 3.6);
          if (api.reduceMotion) {
            bloco.position.x = -1.2;
          } else {
            api.tick = t => {
              const u = (t % periodo) / periodo;
              bloco.position.x = xIni + percurso * u * u;
            };
          }

          api.caption(`Segunda Lei de Newton: massa m = ${fmt(a, 1)} kg sob aceleração a = ${fmt(b, 1)} m/s² exige F = ${fmt(F, 1)} N (${fmt(Fkgf, 1)} kgf), dimensão M·L·T⁻². Vetores e bloco fora de escala real.`);
        } else {
          const E = 0.5 * a * b * b;
          const Ekj = E / 1000;
          desenharMatrizDimensional(api, 1, 2, -2, '[E] = M·L²·T⁻²');

          const lado = clamp(0.45 + Math.pow(a, 1 / 3) * 0.15, 0.52, 1.15);
          const yCentro = -0.64 + lado * 0.5;
          const xParede = 2.1;

          // Parede e mola amortecedora
          api.solid(new T.BoxGeometry(0.24, 1.35, 1.1), PAL.cinza, {
            at: [xParede, 0.0, zTrack],
            opacity: 0.75
          });
          const molaGrupo = api.group();
          molaGrupo.position.set(xParede - 0.12, yCentro, zTrack);
          api.line(criarMolaPontos(-1.1, 0, 0, 0, 6, 0.16), PAL.amarelo, { parent: molaGrupo });

          // Bloco em movimento
          const bloco = api.group();
          api.solid(new T.BoxGeometry(lado, lado, lado), PAL.roxo, {
            parent: bloco,
            at: [0, yCentro, zTrack],
            opacity: 0.88
          });
          const lenV = clamp(0.5 + (b / 20) * 1.9, 0.55, 2.4);
          safeArrow(api, [lado * 0.5, yCentro, zTrack], [lado * 0.5 + lenV, yCentro, zTrack], PAL.ciano, { parent: bloco });

          // Coluna de energia cinética (escala logarítmica)
          const xMed = 3.55;
          const hMax = 2.6;
          const fracE = clamp(Math.log10(1 + E) / Math.log10(20001), 0.08, 1);
          const hAtual = fracE * hMax;
          api.solid(new T.CylinderGeometry(0.32, 0.32, hMax, 18), PAL.cinza, {
            at: [xMed, -0.66 + hMax * 0.5, zTrack],
            opacity: 0.18
          });
          const barraE = api.solid(new T.CylinderGeometry(0.25, 0.25, hAtual, 18), PAL.laranja, {
            at: [xMed, -0.66 + hAtual * 0.5, zTrack],
            opacity: 0.9,
            edges: false
          });

          api.label(`m = ${fmt(a, 1)} kg`, [-2.8, 0.8, zTrack], { color: PAL.roxo, cls: 'x3d-small' });
          api.label(`v = ${fmt(b, 1)} m/s`, [-1.2, 1.1, zTrack], { color: PAL.ciano });
          api.label(`Ec = ${E >= 1000 ? fmt(Ekj, 2) + ' kJ' : fmt(E, 1) + ' J'}`, [xMed, -0.66 + hMax + 0.38, zTrack], { color: PAL.laranja });

          const xIni = -3.5;
          const xContato = xParede - 1.22 - lado * 0.5;
          const compMax = clamp(0.18 + fracE * 0.52, 0.2, 0.72);
          const periodo = clamp(3.4 - (b / 20) * 1.6, 1.4, 3.4);

          if (api.reduceMotion) {
            bloco.position.x = xContato + compMax * 0.5;
            molaGrupo.scale.x = 1 - (compMax * 0.5) / 1.1;
          } else {
            api.tick = t => {
              const u = (t % periodo) / periodo;
              if (u < 0.65) {
                const f = u / 0.65;
                bloco.position.x = xIni + (xContato - xIni) * f;
                molaGrupo.scale.x = 1;
                barraE.scale.y = 1;
                barraE.position.y = -0.66 + hAtual * 0.5;
              } else {
                const f = Math.sin(((u - 0.65) / 0.35) * Math.PI);
                const dx = compMax * f;
                bloco.position.x = xContato + dx;
                molaGrupo.scale.x = clamp(1 - dx / 1.1, 0.28, 1);
                const sy = 1 + 0.12 * f;
                barraE.scale.y = sy;
                barraE.position.y = -0.66 + (hAtual * sy) * 0.5;
              }
            };
          }

          api.caption(`Energia cinética: m = ${fmt(a, 1)} kg e v = ${fmt(b, 1)} m/s geram Ec = ${fmt(E, 1)} J (${fmt(Ekj, 3)} kJ), dimensão M·L²·T⁻². Dobrar v quadruplica Ec. Coluna em escala logarítmica.`);
        }
      }
    })
  };

  /* =========================================================================
     t_123 — Notação científica e algarismos significativos
     ========================================================================= */
  function arredondarSig(mantissa, expInt, sig) {
    const casas = Math.max(0, sig - 1);
    const fator = Math.pow(10, casas);
    let mArr = Math.round(mantissa * fator) / fator;
    let nArr = expInt;
    if (mArr >= 10) {
      mArr = mArr / 10;
      nArr = expInt + 1;
    }
    const passo = Math.pow(10, -casas);
    return { mArr, nArr, casas, passo };
  }

  function refEscala(n) {
    if (n <= -8) return 'escala atômica (~nm)';
    if (n <= -5) return 'escala celular (~µm)';
    if (n <= -2) return 'escala milimétrica (~mm)';
    if (n <= 1) return 'escala humana (~m)';
    if (n <= 4) return 'escala geográfica (~km)';
    if (n <= 7) return 'escala planetária (~Mm)';
    return 'escala astronômica (~Gm)';
  }

  S['t_123'] = {
    title: 'Notação científica e precisão da medida',
    distance: 11.8,
    yaw: -0.22,
    pitch: 0.25,
    spin: false,
    build: api => ({
      update(p) {
        const T = api.THREE;
        const a = clamp(num(p.a, 3.141), 1, 9.999);
        const n = clamp(Math.round(num(p.n, 3)), -9, 9);
        const sig = clamp(Math.round(num(p.sig, 3)), 1, 5);

        const res = arredondarSig(a, n, sig);
        const mArr = res.mArr;
        const nArr = res.nArr;
        const casas = res.casas;
        const passo = res.passo;

        const mArrNaBaseN = mArr * Math.pow(10, nArr - n);
        const erroMantissa = Math.abs(a - mArrNaBaseN);
        const erroAbs = erroMantissa * Math.pow(10, n);

        // 1) Eixo logarítmico de potências (10^-9 a 10^9)
        const zEscala = -2.35;
        const yEscala = 1.65;
        const xMinE = -4.5, xMaxE = 4.5;
        const mapN = k => xMinE + ((k + 9) / 18) * (xMaxE - xMinE);

        safeStick(api, [xMinE, yEscala, zEscala], [xMaxE, yEscala, zEscala], 0.04, PAL.cinza);
        for (let k = -9; k <= 9; k++) {
          const xk = mapN(k);
          const grande = k % 3 === 0;
          const h = grande ? 0.34 : 0.16;
          safeStick(
            api,
            [xk, yEscala - h * 0.5, zEscala],
            [xk, yEscala + h * 0.5, zEscala],
            grande ? 0.028 : 0.014,
            grande ? PAL.ciano : PAL.cinza
          );
        }

        const xExp = mapN(n);
        const farol = api.ball([xExp, yEscala, zEscala], 0.19, PAL.roxo, { glow: 0xa78bfa });
        api.label('10⁻⁹', [mapN(-9), yEscala + 0.45, zEscala], { color: PAL.cinza, cls: 'x3d-small' });
        api.label('10⁹', [mapN(9), yEscala + 0.45, zEscala], { color: PAL.cinza, cls: 'x3d-small' });
        api.label(`Escala: 10^${n} (${refEscala(n)})`, [clamp(xExp, -3.0, 3.0), yEscala + 0.82, zEscala], { color: PAL.roxo });

        // 2) Régua linear da mantissa [1, 10]
        const zRegua = 0.25;
        const yRegua = -0.35;
        const xR0 = -4.5, xR1 = 4.5;
        const mapM = m => xR0 + ((clamp(m, 1, 10) - 1) / 9) * (xR1 - xR0);

        const xExpProx = mapN(Math.min(9, n + 1));
        api.line([[xExp, yEscala - 0.12, zEscala], [xR0, yRegua + 0.15, zRegua]], PAL.roxo, { dashed: true });
        api.line([[xExpProx, yEscala - 0.12, zEscala], [xR1, yRegua + 0.15, zRegua]], PAL.roxo, { dashed: true });

        api.solid(new T.BoxGeometry(9.2, 0.22, 0.75), PAL.cinza, {
          at: [0, yRegua, zRegua],
          opacity: 0.35
        });

        for (let m = 1; m <= 10; m++) {
          const xm = mapM(m);
          safeStick(api, [xm, yRegua + 0.11, zRegua - 0.28], [xm, yRegua + 0.11, zRegua + 0.34], 0.022, PAL.cinza);
          if (m < 10) {
            const xMeio = mapM(m + 0.5);
            safeStick(api, [xMeio, yRegua + 0.11, zRegua], [xMeio, yRegua + 0.11, zRegua + 0.32], 0.012, PAL.cinza);
          }
        }
        api.label('1', [mapM(1), yRegua - 0.32, zRegua + 0.42], { color: PAL.cinza, cls: 'x3d-small' });
        api.label('10', [mapM(10), yRegua - 0.32, zRegua + 0.42], { color: PAL.cinza, cls: 'x3d-small' });

        // Ponteiro exato (azul) e arredondado (laranja) com faixa de incerteza (amarela)
        const xExato = mapM(a);
        safeStick(api, [xExato, yRegua + 0.12, zRegua], [xExato, yRegua + 0.92, zRegua], 0.032, PAL.azul);
        api.ball([xExato, yRegua + 0.95, zRegua], 0.11, PAL.azul);

        const xArr = mapM(mArrNaBaseN);
        const meiaFaixaVis = clamp(((passo * 0.5) / 9) * 9.0, 0.04, 1.0);
        const faixa = api.solid(new T.BoxGeometry(meiaFaixaVis * 2, 0.28, 0.82), PAL.amarelo, {
          at: [xArr, yRegua + 0.12, zRegua],
          opacity: 0.34
        });
        safeArrow(api, [xArr, yRegua + 1.45, zRegua + 0.15], [xArr, yRegua + 0.28, zRegua + 0.15], PAL.laranja);

        api.label(`Exato: ${fmtFix(a, 3)}×10^${n}`, [clamp(xExato, -3.5, 3.5), yRegua + 1.22, zRegua - 0.35], {
          color: PAL.azul,
          cls: 'x3d-small'
        });
        api.label(`Arredondado: ${fmtFix(mArr, casas)}×10^${nArr}`, [clamp(xArr, -3.4, 3.4), yRegua + 1.72, zRegua + 0.2], {
          color: PAL.laranja
        });

        // 3) Lupa de ampliação do erro de arredondamento
        const xLupa = 3.1;
        const yLupa = -2.15;
        const zLupa = 1.15;
        api.circle(1.25, PAL.ciano, { at: [xLupa, yLupa, zLupa], rot: [Math.PI / 2, 0, 0] });
        safeStick(api, [xLupa - 1.05, yLupa, zLupa], [xLupa + 1.05, yLupa, zLupa], 0.022, PAL.cinza);

        const escalaLupa = 0.62 / Math.max(passo, 1e-6);
        for (let k = -1; k <= 1; k++) {
          const xk = xLupa + k * 0.62;
          safeStick(api, [xk, yLupa - 0.18, zLupa], [xk, yLupa + 0.18, zLupa], 0.022, PAL.laranja);
        }
        api.solid(new T.BoxGeometry(0.62, 0.28, 0.12), PAL.amarelo, {
          at: [xLupa, yLupa, zLupa - 0.04],
          opacity: 0.38
        });
        const dxLupa = clamp((a - mArrNaBaseN) * escalaLupa, -0.95, 0.95);
        api.ball([xLupa + dxLupa, yLupa, zLupa + 0.06], 0.09, PAL.azul);
        if (Math.abs(dxLupa) > 0.03) {
          safeArrow(api, [xLupa, yLupa - 0.36, zLupa + 0.06], [xLupa + dxLupa, yLupa - 0.36, zLupa + 0.06], PAL.vermelho);
        }
        api.label(`Zoom do erro: ${erroAbs === 0 ? '0' : erroAbs.toExponential(2).replace('.', ',')}`, [xLupa, yLupa - 1.48, zLupa], {
          color: PAL.vermelho,
          cls: 'x3d-small'
        });

        // 4) Blocos dos algarismos significativos (verdes = corretos, amarelo = duvidoso)
        const strDigitos = mArr.toFixed(casas).replace('.', '').slice(0, sig);
        const xDigIni = -3.6;
        const yDig = -2.15;
        const zDig = 1.15;
        const blocoGeo = new T.BoxGeometry(0.55, 0.55, 0.35);
        let ultimoBloco = null;
        for (let i = 0; i < sig; i++) {
          const isUltimo = i === sig - 1;
          const cor = isUltimo ? PAL.amarelo : PAL.verde;
          const bx = xDigIni + i * 0.72;
          const mesh = api.solid(blocoGeo, cor, { at: [bx, yDig, zDig], opacity: 0.88 });
          if (isUltimo) ultimoBloco = mesh;
        }
        const xCentroDig = xDigIni + (sig - 1) * 0.36;
        api.label(`Dígitos: ${strDigitos.split('').join(' · ')}`, [xCentroDig, yDig + 0.56, zDig], {
          color: PAL.amarelo,
          cls: 'x3d-small'
        });
        api.label(`${sig} alg. signif. (último é duvidoso)`, [xCentroDig, yDig - 0.62, zDig], {
          color: PAL.verde,
          cls: 'x3d-small'
        });

        if (!api.reduceMotion) {
          api.tick = t => {
            const pulse = 1 + 0.12 * Math.sin(t * 3.2);
            farol.scale.set(pulse, pulse, pulse);
            if (ultimoBloco) {
              const s = 1 + 0.07 * Math.sin(t * 4.0);
              ultimoBloco.scale.set(s, s, s);
            }
            faixa.scale.y = 1 + 0.1 * Math.sin(t * 2.5);
          };
        }

        api.caption(`Medida ${fmtFix(a, 3)} × 10^${n} arredondada para ${sig} algarismo(s) significativo(s): ${fmtFix(mArr, casas)} × 10^${nArr}. Erro absoluto: ${erroAbs === 0 ? '0' : erroAbs.toExponential(2).replace('.', ',')}. Eixo de potências em escala logarítmica.`);
      }
    })
  };

  /* =========================================================================
     t_124 — Vetores: soma, decomposição e produto escalar
     ========================================================================= */
  S['t_124'] = {
    title: 'Soma vetorial, decomposição e produto escalar',
    distance: 11.5,
    yaw: -0.32,
    pitch: 0.26,
    spin: false,
    build: api => ({
      update(p) {
        const T = api.THREE;
        const A = clamp(num(p.A, 8), 0, 20);
        const B = clamp(num(p.B, 6), 0, 20);
        const thetaDeg = clamp(num(p.theta, 60), 0, 360);
        const rad = (thetaDeg * Math.PI) / 180;

        const Bx = B * Math.cos(rad);
        const By = B * Math.sin(rad);
        const Rx = A + Bx;
        const Ry = By;
        const R = Math.sqrt(Rx * Rx + Ry * Ry);
        const dot = A * Bx;

        const maxCoord = Math.max(A, B, R, Math.abs(Rx), Math.abs(Ry), 4);
        const sc = 3.8 / maxCoord;

        // Grade cartesiana XY
        const lim = 4.3;
        for (let g = -4; g <= 4; g++) {
          if (g === 0) continue;
          api.line([[-lim, g, -0.04], [lim, g, -0.04]], PAL.cinza, { opacity: 0.25 });
          api.line([[g, -lim, -0.04], [g, lim, -0.04]], PAL.cinza, { opacity: 0.25 });
        }
        safeArrow(api, [-lim, 0, -0.02], [lim + 0.3, 0, -0.02], PAL.cinza);
        safeArrow(api, [0, -lim, -0.02], [0, lim + 0.3, -0.02], PAL.cinza);
        api.label('x', [lim + 0.5, -0.2, 0], { color: PAL.cinza, cls: 'x3d-small' });
        api.label('y', [0.22, lim + 0.45, 0], { color: PAL.cinza, cls: 'x3d-small' });
        api.ball([0, 0, 0], 0.08, PAL.cinza);

        const pA = [A * sc, 0, 0];
        const pB = [Bx * sc, By * sc, 0];
        const pR = [Rx * sc, Ry * sc, 0];

        // Vetor A
        if (A > 1e-4) {
          safeArrow(api, [0, 0, 0], pA, PAL.azul);
          api.label(`A = ${fmt(A, 1)}`, [pA[0] * 0.5, -0.42, 0.1], { color: PAL.azul });
        }

        // Vetor B e projeções Bx, By
        if (B > 1e-4) {
          safeArrow(api, [0, 0, 0], pB, PAL.verde);
          const offBx = Bx >= 0 ? -0.35 : 0.35;
          const offBy = By >= 0 ? 0.35 : -0.35;
          api.label(`B = ${fmt(B, 1)}`, [pB[0] * 0.55 + offBx * 0.4, pB[1] * 0.55 + offBy * 0.5, 0.12], { color: PAL.verde });

          if (Math.abs(Bx) > 1e-3) {
            safeArrow(api, [0, 0, 0.12], [pB[0], 0, 0.12], PAL.ciano);
            api.line([pB, [pB[0], 0, 0.12]], PAL.ciano, { dashed: true });
            api.label(`Bx = ${fmt(Bx, 2)}`, [pB[0] * 0.5, By >= 0 ? -0.78 : 0.42, 0.14], {
              color: PAL.ciano,
              cls: 'x3d-small'
            });
          }
          if (Math.abs(By) > 1e-3) {
            safeArrow(api, [0, 0, 0.12], [0, pB[1], 0.12], PAL.roxo);
            api.line([pB, [0, pB[1], 0.12]], PAL.roxo, { dashed: true });
            api.label(`By = ${fmt(By, 2)}`, [Bx >= 0 ? -0.85 : 0.85, pB[1] * 0.5, 0.14], {
              color: PAL.roxo,
              cls: 'x3d-small'
            });
          }
        }

        // Paralelogramo e resultante R = A + B
        if (A > 1e-4 && B > 1e-4) {
          api.line([pA, pR], PAL.verde, { dashed: true });
          api.line([pB, pR], PAL.azul, { dashed: true });

          if (Math.abs(By) > 1e-3) {
            const quadGeo = new T.BufferGeometry();
            const verts = new Float32Array([
              0, 0, -0.01,
              pA[0], pA[1], -0.01,
              pR[0], pR[1], -0.01,
              0, 0, -0.01,
              pR[0], pR[1], -0.01,
              pB[0], pB[1], -0.01
            ]);
            quadGeo.setAttribute('position', new T.BufferAttribute(verts, 3));
            quadGeo.computeVertexNormals();
            api.add(new T.Mesh(quadGeo, api.mat(PAL.laranja, { opacity: 0.12, side: T.DoubleSide })));
          }
        }

        if (R > 1e-4) {
          safeArrow(api, [0, 0, 0.04], [pR[0], pR[1], 0.04], PAL.laranja);
          api.label(`R = ${fmt(R, 2)}`, [pR[0] * 1.06, pR[1] * 1.06 + 0.25, 0.12], { color: PAL.laranja });
        }

        // Arco do ângulo θ ou símbolo de 90°
        if (A > 1e-4 && B > 1e-4 && thetaDeg > 0) {
          const rArc = Math.min(0.95, Math.min(A, B) * sc * 0.45);
          if (Math.abs(Math.cos(rad)) < 0.02 && rArc > 0.15) {
            const sgnY = Math.sin(rad) >= 0 ? 1 : -1;
            const q = Math.min(0.45, rArc);
            api.line([[q, 0, 0.06], [q, sgnY * q, 0.06], [0, sgnY * q, 0.06]], PAL.amarelo);
          } else if (rArc > 0.12) {
            const segs = Math.max(8, Math.round(thetaDeg / 8));
            const arcPts = [];
            for (let i = 0; i <= segs; i++) {
              const aAng = (rad * i) / segs;
              arcPts.push([Math.cos(aAng) * rArc, Math.sin(aAng) * rArc, 0.06]);
            }
            api.line(arcPts, PAL.amarelo);
          }
          const midAng = rad * 0.5;
          const rLbl = Math.max(0.75, rArc + 0.35);
          api.label(`θ = ${fmt(thetaDeg, 0)}°`, [Math.cos(midAng) * rLbl, Math.sin(midAng) * rLbl, 0.12], {
            color: PAL.amarelo,
            cls: 'x3d-small'
          });
        }

        // Coluna do produto escalar A·B
        const xDot = -3.7;
        const zDot = -1.55;
        const hMaxDot = 2.6;
        const hDot = clamp((dot / 400) * hMaxDot, -hMaxDot, hMaxDot);
        const corDot = Math.abs(dot) < 1e-3 ? PAL.cinza : (dot > 0 ? PAL.verde : PAL.vermelho);
        api.solid(new T.BoxGeometry(0.95, 0.06, 0.95), PAL.cinza, { at: [xDot, 0, zDot], opacity: 0.45 });
        if (Math.abs(hDot) > 0.04) {
          api.solid(new T.BoxGeometry(0.48, Math.abs(hDot), 0.48), corDot, {
            at: [xDot, hDot * 0.5, zDot],
            opacity: 0.88
          });
        }
        api.label(`A·B = ${fmt(dot, 2)}`, [xDot, hDot >= 0 ? Math.max(0.45, hDot + 0.38) : Math.min(-0.45, hDot - 0.38), zDot], {
          color: corDot
        });

        // Animação ponta-cauda de B deslizando até a ponta de A
        if (!api.reduceMotion && A > 1e-4 && B > 1e-4) {
          const ghostB = api.group();
          safeArrow(api, [0, 0, 0.18], [pB[0], pB[1], 0.18], PAL.verde, { parent: ghostB });
          api.tick = t => {
            const ciclo = (t % 3.6) / 3.6;
            const u = ciclo < 0.5 ? (ciclo / 0.5) : 1;
            const suave = u * u * (3 - 2 * u);
            ghostB.position.set(pA[0] * suave, pA[1] * suave, 0);
          };
        }

        const estadoDot = Math.abs(dot) < 1e-3
          ? 'nulo (vetores perpendiculares ou nulos)'
          : (dot > 0 ? 'positivo (ângulo agudo)' : 'negativo (ângulo obtuso)');
        api.caption(`Soma vetorial |A + B| = ${fmt(R, 2)} com Bx = ${fmt(Bx, 2)} e By = ${fmt(By, 2)}. O produto escalar A·B = ${fmt(dot, 2)} é ${estadoDot}. Vetores em escala relativa.`);
      }
    })
  };
})();