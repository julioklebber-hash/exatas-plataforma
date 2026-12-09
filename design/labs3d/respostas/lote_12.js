/* lote 12: Física, Eletricidade */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D;
  const K_COULOMB = 8.9875517923e9;
  const EPS0 = 8.8541878128e-12;
  const amostrar = (n, ponto) => Array.from({length: n + 1}, (_, i) => ponto(i / n));

  function cena(title, distance, pitch, desenhar, yaw = 0) {
    return {
      title, distance, yaw, pitch, spin: false,
      build: api => ({
        update(p, r) {
          const aspecto = api.stage.clientWidth / api.stage.clientHeight;
          if (aspecto > 0) api.frame(distance * Math.max(1, 1.25 / aspecto));
          desenhar(api, p, (r.metrics || []).map(m => m.value));
        }
      })
    };
  }

  function sinalCarga(q, fmt, unidade = 'μC') {
    if (q === 0) return `0 ${unidade}`;
    return `${q > 0 ? '+' : '−'}${fmt(Math.abs(q), 1)} ${unidade}`;
  }

  function corCarga(q, c) {
    return q > 0 ? c.positivo : q < 0 ? c.negativo : c.neutro;
  }

  function raioCarga(q) {
    return q === 0 ? 0.2 : 0.18 + 0.06 * Math.min(4, Math.abs(q));
  }

  // ---------- t_168: Carga elétrica e Lei de Coulomb ----------
  S.t_168 = cena('Carga elétrica e Lei de Coulomb', 10.6, 0.10, (api, p, [forcaLab, interacaoLab]) => {
    const {fis, geral, cores: c, fmt, clamp, rotulo} = api.kit;
    const q1 = clamp(+p.q1, -5, 5), q2 = clamp(+p.q2, -5, 5), r = clamp(+p.r, 0.1, 3);
    const F = Number.isFinite(+forcaLab) ? +forcaLab : K_COULOMB * Math.abs(q1 * q2) * 1e-12 / (r * r);
    const interacao = typeof interacaoLab === 'string' && interacaoLab
      ? interacaoLab : (q1 * q2 === 0 ? 'Sem força neste modelo' : q1 * q2 > 0 ? 'Repulsiva' : 'Atrativa');

    const yC = 1.48;
    // Separação cresce linearmente com r, com mínimo para manter esferas e setas legíveis em r = 0,1 m.
    const sep = 0.85 + 1.50 * r;
    const x1 = -sep / 2, x2 = sep / 2;
    const r1 = raioCarga(q1), r2 = raioCarga(q2);

    rotulo('Lei de Coulomb', [-2.65, 3.12, 0], {tipo: 'titulo'});
    rotulo(`|F| = ${fmt(F, F >= 1 ? 2 : 3)} N · ${q1 * q2 === 0 ? 'Nula' : interacao}`,
      [1.75, 3.12, 0], {tipo: 'destaque', cor: q1 * q2 === 0 ? c.cinza : c.amarelo});

    // Campo elétrico das cargas ativas via kit.fis.campoCargas
    const cargasAtivas = [];
    if (q1 !== 0) cargasAtivas.push({p: [x1, yC, 0], q: q1});
    if (q2 !== 0) cargasAtivas.push({p: [x2, yC, 0], q: q2});
    if (cargasAtivas.length) {
      fis.campoCargas(cargasAtivas, {densidade: 3, limite: 4.9, passos: 160, rotulos: false, opacity: 0.42});
    }
    if (q1 === 0) api.ball([x1, yC, 0], r1, c.neutro, {seg: 20});
    if (q2 === 0) api.ball([x2, yC, 0], r2, c.neutro, {seg: 20});

    // Linha de ação entre centros
    api.line([[x1 - 1.6, yC, -0.05], [x2 + 1.6, yC, -0.05]], c.cinza, {dashed: true, opacity: 0.45});

    // Rótulos de q1 e q2 junto às cargas, com afastamento lateral mínimo se r for muito pequeno
    const offX = sep < 1.8 ? 0.55 : 0;
    rotulo(`q₁ = ${sinalCarga(q1, fmt)}`, [x1 - offX, yC + r1 + 0.50, 0.1], {tipo: 'valor', cor: corCarga(q1, c)});
    rotulo(`q₂ = ${sinalCarga(q2, fmt)}`, [x2 + offX, yC + r2 + 0.50, 0.1], {tipo: 'valor', cor: corCarga(q2, c)});

    // Setas de força aplicadas nos corpos (par ação-reação de mesmo módulo)
    if (F > 0 && q1 * q2 !== 0) {
      const atrativa = q1 * q2 < 0;
      const compBruto = 0.55 + 0.45 * Math.log10(1 + F * 20);
      const comp = atrativa ? Math.min(compBruto, Math.max(0.32, sep / 2 - Math.max(r1, r2) * 0.5)) : Math.min(compBruto, 1.85);
      const dir1 = atrativa ? 1 : -1;
      const dir2 = -dir1;
      const zF = 0.24;
      geral.seta([x1, yC, zF], [x1 + dir1 * comp, yC, zF], c.amarelo, {raio: 0.052, ponta: 0.26});
      geral.seta([x2, yC, zF], [x2 + dir2 * comp, yC, zF], c.amarelo, {raio: 0.052, ponta: 0.26});
    }

    // Cota da separação r
    const yMed = yC - 0.78;
    api.line([[x1, yC - r1, 0.05], [x1, yMed, 0.05]], c.cinza, {dashed: true, opacity: 0.5});
    api.line([[x2, yC - r2, 0.05], [x2, yMed, 0.05]], c.cinza, {dashed: true, opacity: 0.5});
    geral.medida([x1, yMed, 0.08], [x2, yMed, 0.08], null, {cor: c.cinza, tique: 0.10});
    rotulo(`r = ${fmt(r, 1)} m`, [0, yMed - 0.34, 0.08], {tipo: 'valor'});

    // Painel inferior: curva F(r) proporcional a 1/r²
    const yMax = Math.max(F * 1.45, 0.4);
    const yMin = F === 0 ? -0.1 : 0;
    const pontos = [];
    for (let i = 0; i <= 120; i++) {
      const ri = 0.1 + 2.9 * i / 120;
      const fi = K_COULOMB * Math.abs(q1 * q2) * 1e-12 / (ri * ri);
      if (fi <= yMax) pontos.push([ri, fi]);
    }
    if (pontos.length < 2) pontos.push([0.1, F], [3, F]);
    geral.grafico({
      at: [0, -1.86, 0], largura: 6.4, altura: 1.42,
      x: [0.1, 3], y: [yMin, yMax],
      series: [{pontos, cor: c.ciano}],
      marcador: [r, F], corMarcador: c.amarelo,
      titulo: 'Dependência |F(r)| ∝ 1/r²'
    });
    rotulo('r (m)', [0, -2.86, 0], {tipo: 'nota'});

    api.caption(`Com q₁ = ${sinalCarga(q1, fmt)}, q₂ = ${sinalCarga(q2, fmt)} e r = ${fmt(r, 1)} m, `
      + `a força elétrica tem módulo ${fmt(F, F >= 1 ? 2 : 3)} N (${interacao.toLowerCase()}). `
      + 'As duas setas amarelas têm o mesmo comprimento, ilustrando ação e reação. '
      + 'Tamanhos das esferas, separação mínima e comprimento das setas fora de escala.');
  });

  // ---------- t_169: Campo elétrico (Superposição) ----------
  S.t_169 = cena('Campo elétrico por superposição', 11.0, 0.10, (api, p, [eResLab, e1Lab, e2Lab]) => {
    const {fis, geral, cores: c, fmt, clamp, anima, rotulo} = api.kit;
    const q1 = clamp(+p.q1, -5, 5), q2 = clamp(+p.q2, -5, 5);
    const d = clamp(+p.d, 1, 5), frac = clamp(+p.frac, 10, 90);
    const xReal = d * frac / 100;
    const E1 = Number.isFinite(+e1Lab) ? +e1Lab : K_COULOMB * q1 * 1e-6 / (xReal * xReal);
    const E2 = Number.isFinite(+e2Lab) ? +e2Lab : -K_COULOMB * q2 * 1e-6 / ((d - xReal) * (d - xReal));
    const Eres = Number.isFinite(+eResLab) ? +eResLab : E1 + E2;

    const yC = 1.25;
    // Separação visual diretamente proporcional a d (de 1 m a 5 m -> 1,40 a 7,00 unidades)
    const sep = 1.38 * d;
    const x1 = -sep / 2, x2 = sep / 2;
    const xP = x1 + sep * (frac / 100);
    const r1 = raioCarga(q1), r2 = raioCarga(q2);

    rotulo('Superposição de campos elétricos', [-2.25, 3.05, 0], {tipo: 'titulo'});
    const fmtE = val => Math.abs(val) >= 1000 ? `${fmt(val / 1000, 2)} kN/C` : `${fmt(val, 1)} N/C`;
    rotulo(`E_x = ${fmtE(Eres)}`, [2.35, 3.05, 0], {tipo: 'destaque', cor: c.amarelo});

    // Linhas de campo das fontes ativas
    const fontes = [];
    if (q1 !== 0) fontes.push({p: [x1, yC, 0], q: q1});
    if (q2 !== 0) fontes.push({p: [x2, yC, 0], q: q2});
    if (fontes.length) {
      fis.campoCargas(fontes, {densidade: 3, limite: 5.1, passos: 150, rotulos: false, opacity: 0.36});
    }
    if (q1 === 0) api.ball([x1, yC, 0], r1, c.neutro, {seg: 20});
    if (q2 === 0) api.ball([x2, yC, 0], r2, c.neutro, {seg: 20});

    // Eixo entre as cargas
    api.line([[x1, yC, 0.04], [x2, yC, 0.04]], c.cinza, {dashed: true, opacity: 0.6});

    // Ponto de observação P com anel pulsante suave
    api.ball([xP, yC, 0.14], 0.10, c.amarelo, {seg: 16});
    const anel = api.circle(0.22, c.amarelo, {at: [xP, yC, 0.14], rot: [Math.PI / 2, 0, 0]});
    anima(t => { anel.scale.setScalar(1 + 0.18 * Math.sin(t * 3.2)); });
    api.line([[xP, yC - 0.60, 0.14], [xP, yC + 0.60, 0.14]], c.cinza, {dashed: true, dash: 0.08, gap: 0.06, opacity: 0.65});

    // Vetores E1, E2 e Eres aplicados na vertical do ponto P (sem sobreposição entre eles)
    const compE = val => Math.abs(val) < 1e-2 ? 0 : Math.sign(val) * Math.min(2.05, 0.28 + 0.36 * Math.log10(1 + Math.abs(val) / 1000));
    const l1 = compE(E1), l2 = compE(E2), lR = compE(Eres);
    if (l1) geral.seta([xP, yC + 0.44, 0.20], [xP + l1, yC + 0.44, 0.20], c.laranja, {raio: 0.036, ponta: 0.20});
    if (l2) geral.seta([xP, yC - 0.44, 0.20], [xP + l2, yC - 0.44, 0.20], c.roxo, {raio: 0.036, ponta: 0.20});
    if (lR) geral.seta([xP, yC, 0.24], [xP + lR, yC, 0.24], c.amarelo, {raio: 0.052, ponta: 0.26});

    // Rótulos das cargas e das contribuições (bem espaçados)
    const offC = sep < 2.2 ? 0.55 : 0;
    rotulo(`q₁ = ${sinalCarga(q1, fmt)}`, [x1 - offC, yC + r1 + 0.48, 0.1], {tipo: 'valor', cor: corCarga(q1, c)});
    rotulo(`q₂ = ${sinalCarga(q2, fmt)}`, [x2 + offC, yC + r2 + 0.48, 0.1], {tipo: 'valor', cor: corCarga(q2, c)});
    rotulo(`E₁ = ${fmtE(E1)}`, [-2.55, 0.18, 0.1], {tipo: 'valor', cor: c.laranja});
    rotulo(`E₂ = ${fmtE(E2)}`, [2.55, 0.18, 0.1], {tipo: 'valor', cor: c.roxo});

    // Cotas x e d
    geral.medida([x1, yC - 0.78, 0.08], [x2, yC - 0.78, 0.08], null, {cor: c.cinza, tique: 0.09});
    rotulo(`x = ${fmt(xReal, 2)} m · d = ${fmt(d, 1)} m`, [0, yC - 1.08, 0.08], {tipo: 'nota'});

    // Gráfico inferior: perfil E_x(fração) entre 10% e 90%
    const calcEx = f => {
      const xf = d * f / 100;
      return (K_COULOMB * q1 * 1e-6 / (xf * xf) - K_COULOMB * q2 * 1e-6 / ((d - xf) * (d - xf))) / 1000;
    };
    const amostras = amostrar(96, u => {
      const f = 10 + 80 * u;
      return [f, calcEx(f)];
    });
    const atualK = Eres / 1000;
    // Escala Y cobre a curva central com folga e sempre inclui o ponto atual e o zero
    const centrais = amostras.filter(([f]) => f >= 20 && f <= 80).map(([, e]) => e);
    const limBase = Math.max(Math.abs(atualK) * 1.35, ...centrais.map(Math.abs), 5);
    const yLim = Math.min(Math.max(limBase, 5), Math.max(Math.abs(atualK) * 1.4, 250));
    const serie = amostras.filter(([, e]) => Math.abs(e) <= yLim);
    geral.grafico({
      at: [0, -1.86, 0], largura: 6.6, altura: 1.40,
      x: [10, 90], y: [-yLim, yLim],
      series: [{pontos: serie.length > 1 ? serie : [[10, 0], [90, 0]], cor: c.ciano}],
      marcador: [frac, clamp(atualK, -yLim, yLim)], corMarcador: c.amarelo,
      titulo: 'Perfil de E_x (kN/C) entre as cargas'
    });
    rotulo('Posição (%)', [0, -2.86, 0], {tipo: 'nota'});

    api.caption(`Em x = ${fmt(xReal, 2)} m (${fmt(frac, 0)}% de d = ${fmt(d, 1)} m), `
      + `E₁ = ${fmtE(E1)} (laranja) e E₂ = ${fmtE(E2)} (roxo) somam E_x = ${fmtE(Eres)} (amarelo). `
      + 'A separação entre as esferas cresce proporcionalmente a d; tamanhos e comprimentos dos vetores fora de escala.');
  });

  // ---------- t_170: Potencial elétrico e trabalho da força elétrica ----------
  S.t_170 = cena('Potencial elétrico e trabalho da força', 11.2, 0.24, (api, p, [wLab, dULab, dVLab]) => {
    const {fis, geral, cores: c, fmt, clamp, anima, rotulo} = api.kit;
    const VA = clamp(+p.VA, -100, 100), VB = clamp(+p.VB, -100, 100), q = clamp(+p.q, -10, 10);
    const dV = Number.isFinite(+dVLab) ? +dVLab : VB - VA;
    const Wel = Number.isFinite(+wLab) ? +wLab : q * (VA - VB);
    const dU = Number.isFinite(+dULab) ? +dULab : q * (VB - VA);

    const corPotencial = V => {
      const f = clamp(V / 100, -1, 1);
      if (Math.abs(f) < 0.05) return c.cinza;
      const col = new api.THREE.Color(c.cinza);
      col.lerp(new api.THREE.Color(f > 0 ? c.positivo : c.negativo), Math.abs(f));
      return '#' + col.getHexString();
    };

    const xA = -2.65, xB = 2.65, yBase = 1.28;
    const hA = (VA / 100) * 1.05, hB = (VB / 100) * 1.05;

    rotulo('Potencial e trabalho elétrico', [-2.25, 3.12, 0], {tipo: 'titulo'});
    rotulo(`W_el = ${fmt(Wel, 1)} μJ`, [2.15, 3.12, 0], {tipo: 'destaque', cor: Wel > 0 ? c.verde : Wel < 0 ? c.laranja : c.cinza});

    // Planos equipotenciais A, B e 3 intermediários (cor indica potencial)
    for (let i = 0; i <= 4; i++) {
      const u = i / 4;
      const x = xA + (xB - xA) * u;
      const Vi = VA + (VB - VA) * u;
      const extremo = i === 0 || i === 4;
      api.solid(new api.THREE.BoxGeometry(extremo ? 0.09 : 0.03, 2.35, 1.55), corPotencial(Vi),
        {at: [x, yBase, 0], opacity: extremo ? 0.52 : 0.18, edgeOpacity: extremo ? 0.75 : 0.25});
    }

    // Faixa inclinada de potencial V(x) unindo A e B
    api.line([[xA, yBase + hA, 0.80], [xB, yBase + hB, 0.80]], c.amarelo);
    api.ball([xA, yBase + hA, 0.80], 0.08, corPotencial(VA), {seg: 12});
    api.ball([xB, yBase + hB, 0.80], 0.08, corPotencial(VB), {seg: 12});

    // Campo elétrico uniforme entre A e B (aponta sempre do maior para o menor potencial)
    if (Math.abs(VA - VB) > 1e-6) {
      const dirE = VA > VB ? [1, 0, 0] : [-1, 0, 0];
      fis.campoUniforme(dirE, {at: [0, yBase, -0.30], tam: 1.5, n: 3, comprimento: 2.2, cor: c.ciano});
    }

    // Trajetória de deslocamento A -> B e grupo animado da carga de prova com força aplicada
    api.line([[xA, yBase, 0.25], [xB, yBase, 0.25]], c.cinza, {dashed: true, opacity: 0.75});
    const cargaGrupo = api.group();
    const rQ = q === 0 ? 0.16 : 0.16 + 0.018 * Math.abs(q);
    api.ball([0, 0, 0], rQ, corCarga(q, c), {parent: cargaGrupo, glow: q > 0 ? 0x551a1a : q < 0 ? 0x1a2a55 : 0});

    // Seta da força elétrica F_el = qE aplicada na carga (acompanha a carga!)
    const fSinal = q * (VA - VB); // > 0 aponta para +x (mesmo sentido do deslocamento A->B)
    if (Math.abs(fSinal) > 1e-6) {
      const compF = 0.55 + 0.85 * Math.min(1, Math.abs(fSinal) / 1000);
      const dirF = Math.sign(fSinal);
      geral.seta([0, 0, 0.18], [dirF * compF, 0, 0.18], c.amarelo, {raio: 0.048, ponta: 0.24, parent: cargaGrupo});
    }
    anima(t => {
      const u = Math.min(1, (t % 3.2) / 2.6);
      cargaGrupo.position.set(xA + (xB - xA) * u, yBase + (hA + (hB - hA) * u) * 0.25, 0.25);
    });

    rotulo(`V_A = ${fmt(VA, 0)} V`, [xA, yBase + 1.45, 0.1], {tipo: 'valor', cor: corPotencial(VA)});
    rotulo(`V_B = ${fmt(VB, 0)} V`, [xB, yBase + 1.45, 0.1], {tipo: 'valor', cor: corPotencial(VB)});
    rotulo(`q = ${sinalCarga(q, fmt)} · ΔV = ${fmt(dV, 0)} V`, [2.60, -0.42, 0.1], {tipo: 'valor', cor: corCarga(q, c)});
    rotulo(`ΔU = ${fmt(dU, 1)} μJ`, [2.60, -1.25, 0.1], {tipo: 'destaque', cor: dU > 0 ? c.laranja : dU < 0 ? c.verde : c.cinza});

    // Gráfico de energia potencial U(x) = q·V(x) ao longo do percurso A -> B
    const UA = q * VA, UB = q * VB;
    const limU = Math.max(Math.abs(UA), Math.abs(UB), 50) * 1.25;
    geral.grafico({
      at: [-1.15, -1.86, 0], largura: 4.8, altura: 1.38,
      x: [0, 1], y: [-limU, limU],
      series: [{pontos: [[0, UA], [1, UB]], cor: c.roxo}],
      marcador: [1, UB], corMarcador: c.amarelo,
      titulo: 'Energia potencial U(x) (μJ)'
    });
    rotulo('A → B', [-1.15, -2.85, 0], {tipo: 'nota'});

    api.caption(`Ao deslocar q = ${sinalCarga(q, fmt)} de V_A = ${fmt(VA, 0)} V até V_B = ${fmt(VB, 0)} V, `
      + `a força elétrica realiza W_el = ${fmt(Wel, 1)} μJ e a energia potencial varia ΔU = ${fmt(dU, 1)} μJ. `
      + (Math.abs(VA - VB) > 0 ? 'O campo ciano aponta sempre para o menor potencial; a seta amarela mostra qE na carga. ' : 'Com V_A = V_B, o campo e o trabalho são nulos. ')
      + 'Distância entre os planos e escala da força fora de escala.');
  }, -0.20);

  // ---------- t_171: Capacitores ----------
  S.t_171 = cena('Capacitor de placas paralelas', 10.9, 0.26, (api, p, [cLab, qLab, eLab]) => {
    const {fis, geral, cores: c, fmt, clamp, instancias, aleatorio, rotulo} = api.kit;
    const A = clamp(+p.A, 10, 100), d = clamp(+p.d, 0.1, 2), U = clamp(+p.U, 0, 100), er = clamp(+p.er, 1, 10);
    const C_SI = EPS0 * er * A * 1e-4 / (d * 1e-3);
    const C_nF = Number.isFinite(+cLab) ? +cLab : C_SI * 1e9;
    const Q_nC = Number.isFinite(+qLab) ? +qLab : C_SI * U * 1e9;
    const E_uJ = Number.isFinite(+eLab) ? +eLab : 0.5 * C_SI * U * U * 1e6;

    const xCap = -1.15, yCap = 0.72;
    // Lado cresce com sqrt(A) -> área visual exatamente proporcional a A; separação cresce linearmente com d.
    const lado = 1.15 * Math.sqrt(A / 10);
    const prof = lado * 0.7;
    const sep = 0.58 + 1.42 * d;

    rotulo('Capacitor de placas paralelas', [-2.05, 3.12, 0], {tipo: 'titulo'});
    rotulo(`C = ${fmt(C_nF, 3)} nF`, [2.55, 3.12, 0], {tipo: 'destaque', cor: c.ciano});

    // Placas e campo elétrico (usa kit.fis.placas quando carregado; placas neutras se U = 0)
    if (U > 0) {
      const nLinhas = Math.round(clamp(2 + (U / 100) * 5, 2, 7));
      fis.placas({at: [xCap, yCap, 0], distancia: sep, lado, linhas: nLinhas, rotulo: false});
    } else {
      api.solid(new api.THREE.BoxGeometry(0.08, lado, prof), c.cinza, {at: [xCap - sep / 2, yCap, 0], opacity: 0.75});
      api.solid(new api.THREE.BoxGeometry(0.08, lado, prof), c.cinza, {at: [xCap + sep / 2, yCap, 0], opacity: 0.75});
    }

    // Cargas distribuídas nas faces internas das placas (quantidade proporcional a Q)
    if (U > 0 && Q_nC > 0) {
      const grade = Math.round(clamp(2 + Math.sqrt(Q_nC) * 0.7, 2, 6));
      const itens = [];
      for (let i = 0; i < grade; i++) {
        for (let j = 0; j < grade; j++) {
          const yy = yCap + ((i + 0.5) / grade - 0.5) * lado * 0.82;
          const zz = ((j + 0.5) / grade - 0.5) * prof * 0.82;
          itens.push({p: [xCap - sep / 2 + 0.06, yy, zz], cor: c.positivo});
          itens.push({p: [xCap + sep / 2 - 0.06, yy, zz], cor: c.negativo});
        }
      }
      instancias(new api.THREE.SphereGeometry(0.055, 10, 8), '#ffffff', itens);
    }

    // Dielétrico entre as placas quando er > 1, com dipolos polarizados
    if (er > 1.001) {
      const opDiel = 0.14 + 0.30 * ((er - 1) / 9);
      const largD = Math.max(0.24, sep - 0.22);
      api.solid(new api.THREE.BoxGeometry(largD, lado * 0.94, prof * 0.94), c.roxo,
        {at: [xCap, yCap, 0], opacity: opDiel, edgeOpacity: 0.45});
      const rnd = aleatorio(42);
      const nDip = Math.round(clamp(4 + er * 2, 6, 20));
      const dipolos = [];
      for (let k = 0; k < nDip; k++) {
        const cx = xCap + (rnd() - 0.5) * (largD - 0.24);
        const cy = yCap + (rnd() - 0.5) * lado * 0.76;
        const cz = (rnd() - 0.5) * prof * 0.70;
        const ang = U > 0 ? 0 : rnd() * Math.PI * 2;
        const dx = 0.07 * Math.cos(ang), dy = 0.07 * Math.sin(ang);
        // Extremidade negativa voltada à placa positiva (-x) quando polarizado
        dipolos.push({p: [cx - dx, cy - dy, cz], cor: c.negativo});
        dipolos.push({p: [cx + dx, cy + dy, cz], cor: c.positivo});
      }
      instancias(new api.THREE.SphereGeometry(0.048, 8, 6), '#ffffff', dipolos);
    }

    // Conexão elétrica à fonte de tensão U abaixo das placas
    const yFio = yCap - lado / 2 - 0.65;
    fis.fio([
      [xCap - sep / 2, yCap - lado / 2, 0],
      [xCap - sep / 2, yFio, 0],
      [xCap - 0.22, yFio, 0]
    ], {corrente: 0, cargas: false, espessura: 0.035});
    fis.fio([
      [xCap + sep / 2, yCap - lado / 2, 0],
      [xCap + sep / 2, yFio, 0],
      [xCap + 0.22, yFio, 0]
    ], {corrente: 0, cargas: false, espessura: 0.035});
    api.stick([xCap - 0.22, yFio - 0.26, 0], [xCap - 0.22, yFio + 0.26, 0], 0.055, U > 0 ? c.positivo : c.cinza);
    api.stick([xCap + 0.22, yFio - 0.14, 0], [xCap + 0.22, yFio + 0.14, 0], 0.075, U > 0 ? c.negativo : c.cinza);

    // Cotas geométricas A e d posicionadas abaixo dos fios, sem sobreposição
    geral.medida([xCap - sep / 2, yFio - 0.42, 0.25], [xCap + sep / 2, yFio - 0.42, 0.25],
      null, {cor: c.cinza, tique: 0.08});
    rotulo(`d = ${fmt(d, 1)} mm · A = ${fmt(A, 0)} cm²`, [xCap, yFio - 0.78, 0.25], {tipo: 'valor'});
    rotulo(`U = ${fmt(U, 0)} V · εᵣ = ${fmt(er, 1)}${er <= 1.001 ? ' (vácuo)' : ' (dielétrico)'}`,
      [xCap, yFio - 1.38, 0.1], {tipo: 'valor', cor: er > 1.001 ? c.roxo : c.cinza});

    // Medidores verticais de carga Q e energia armazenada E à direita (escala log para boa leitura em toda a faixa)
    const maxQLog = Math.log10(1 + 885.4 * 5), maxELog = Math.log10(1 + 44.3 * 200);
    geral.barra([2.05, -1.65, 0], Math.log10(1 + Math.max(0, Q_nC) * 5), maxQLog, c.verde,
      {altura: 2.75, raio: 0.22, rotulo: false});
    rotulo(`Q = ${fmt(Q_nC, 2)} nC`, [2.05, 1.48, 0], {tipo: 'valor', cor: c.verde});
    geral.barra([3.95, -1.65, 0], Math.log10(1 + Math.max(0, E_uJ) * 200), maxELog, c.amarelo,
      {altura: 2.75, raio: 0.22, rotulo: false});
    rotulo(`E = ${fmt(E_uJ, 3)} μJ`, [3.95, 1.48, 0], {tipo: 'destaque', cor: c.amarelo});

    api.caption(`Placas de área A = ${fmt(A, 0)} cm² separadas por d = ${fmt(d, 1)} mm com εᵣ = ${fmt(er, 1)} `
      + `formam C = ${fmt(C_nF, 3)} nF. Sob U = ${fmt(U, 0)} V, cada placa armazena Q = ${fmt(Q_nC, 2)} nC `
      + `e o campo guarda E = ${fmt(E_uJ, 3)} μJ. `
      + 'Área das placas proporcional a A e distância proporcional a d; barras em escala logarítmica e dipolos ilustrativos.');
  }, -0.34);

  // ---------- t_172: Corrente elétrica e resistência (Leis de Ohm) ----------
  S.t_172 = cena('Corrente elétrica e Leis de Ohm', 10.9, 0.16, (api, p, [iLab, rLab, pLab]) => {
    const {fis, geral, cores: c, fmt, clamp, instancias, aleatorio, anima, rotulo} = api.kit;
    const U = clamp(+p.U, 0, 24), L = clamp(+p.L, 1, 100), A = clamp(+p.A, 0.1, 2);
    const cobre = p.mat !== 'nichrome';
    const rho = cobre ? 1.68e-8 : 1.10e-6;
    const R = Number.isFinite(+rLab) ? +rLab : rho * L / (A * 1e-6);
    const I = Number.isFinite(+iLab) ? +iLab : U / R;
    const P = Number.isFinite(+pLab) ? +pLab : U * U / R;

    const yFio = 1.48;
    // Comprimento cresce linearmente com L; área da seção circular cresce exatamente com A (raio ∝ √A)
    const comp = 1.05 + 5.15 * (L / 100);
    const raio = 0.17 * Math.sqrt(A / 0.1);
    const xE = -comp / 2, xD = comp / 2;
    const corMat = cobre ? c.cobre : '#9aa7c4';

    rotulo(cobre ? 'Fio de cobre (baixa ρ)' : 'Fio de nicromo (alta ρ)', [-2.20, 3.12, 0], {tipo: 'titulo'});
    rotulo(`I = ${fmt(I, 2)} A`, [2.55, 3.12, 0], {tipo: 'destaque', cor: c.amarelo});

    // Casca cilíndrica do fio + anéis das seções extremas
    const casca = new api.THREE.Mesh(
      new api.THREE.CylinderGeometry(raio, raio, comp, 28, 1, true),
      api.mat(corMat, {opacity: 0.28, side: api.THREE.DoubleSide, glow: P > 40 ? 0x3b1205 : 0})
    );
    casca.rotation.z = Math.PI / 2;
    casca.position.y = yFio;
    api.add(casca);
    for (const x of [xE, xD]) {
      api.circle(raio, corMat, {at: [x, yFio, 0], rot: [0, 0, Math.PI / 2], n: 36});
    }

    // Centros espalhadores da rede cristalina (muito mais densos no nicromo)
    const rnd = aleatorio(cobre ? 17 : 83);
    const nIons = Math.round(clamp((cobre ? 8 : 34) * (comp / 3.5) * Math.sqrt(A / 0.5), 4, 70));
    const ions = [];
    for (let k = 0; k < nIons; k++) {
      const ang = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * raio * 0.78;
      ions.push({p: [xE + 0.15 + rnd() * (comp - 0.30), yFio + Math.cos(ang) * rr, Math.sin(ang) * rr]});
    }
    instancias(new api.THREE.SphereGeometry(0.052, 8, 6), cobre ? c.laranja : c.roxo, ions);

    // Elétrons livres dentro do fio (derivam de − para +, sentido oposto à corrente convencional)
    const nEl = Math.round(clamp(12 + comp * 5, 14, 48));
    const baseEl = Array.from({length: nEl}, () => {
      const ang = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * raio * 0.72;
      return {u: rnd(), y: yFio + Math.cos(ang) * rr, z: Math.sin(ang) * rr, fase: rnd() * 6.28};
    });
    const elMesh = instancias(new api.THREE.SphereGeometry(0.048, 8, 6), c.ciano,
      baseEl.map(b => ({p: [xE + b.u * comp, b.y, b.z]})));
    const velDeriva = U > 0 ? 0.16 + 0.52 * Math.log10(1 + I) : 0;
    if (elMesh) {
      anima(t => {
        for (let k = 0; k < nEl; k++) {
          const b = baseEl[k];
          const u = ((b.u - t * velDeriva / Math.max(comp, 1)) % 1 + 1) % 1;
          const ag = 0.025 * Math.sin(t * 9 + b.fase);
          elMesh.definir(k, {p: [xE + u * comp, b.y + ag, b.z]});
        }
      });
    }

    // Fios externos ligando o condutor à fonte U (sentido convencional de + para −)
    const yLoop = yFio - Math.max(raio + 0.45, 0.95);
    const xExt = Math.max(xD + 0.65, 2.25);
    const velConv = U > 0 ? Math.min(3, 0.35 + Math.log10(1 + I)) : 0;
    fis.fio([
      [-0.25, yLoop, 0], [-xExt, yLoop, 0], [-xExt, yFio, 0], [xE, yFio, 0]
    ], {corrente: velConv, cargas: U > 0, n: 10, espessura: 0.032});
    fis.fio([
      [xD, yFio, 0], [xExt, yFio, 0], [xExt, yLoop, 0], [0.25, yLoop, 0]
    ], {corrente: velConv, cargas: U > 0, n: 10, espessura: 0.032});
    api.stick([-0.25, yLoop - 0.24, 0], [-0.25, yLoop + 0.24, 0], 0.05, U > 0 ? c.positivo : c.cinza);
    api.stick([0.25, yLoop - 0.14, 0], [0.25, yLoop + 0.14, 0], 0.065, U > 0 ? c.negativo : c.cinza);

    // Seta indicando sentido convencional da corrente acima do condutor
    if (U > 0) {
      geral.seta([-0.85, yFio + raio + 0.28, 0.1], [0.85, yFio + raio + 0.28, 0.1], c.amarelo, {raio: 0.036, ponta: 0.20});
    }

    // Cota de comprimento L e rótulos (R e P afastados nas laterais, longe do título do gráfico)
    geral.medida([xE, yFio + raio + 0.50, 0], [xD, yFio + raio + 0.50, 0], null, {cor: c.cinza, tique: 0.08});
    rotulo(`L = ${fmt(L, 0)} m · A = ${fmt(A, 1)} mm²`, [0, yFio + raio + 0.78, 0], {tipo: 'valor'});
    rotulo(`U = ${fmt(U, 0)} V`, [0, yLoop - 0.36, 0.1], {tipo: 'valor', cor: c.positivo});
    rotulo(`R = ${fmt(R, R >= 10 ? 2 : 3)} Ω`, [-3.15, -0.15, 0], {tipo: 'destaque', cor: c.ciano});
    rotulo(`P = ${fmt(P, P >= 10 ? 1 : 2)} W`, [3.15, -0.15, 0], {tipo: 'valor', cor: c.laranja});

    // Gráfico inferior: curva característica I(U) = U / R (1ª Lei de Ohm)
    const iMax24 = 24 / R;
    const yMax = Math.max(iMax24 * 1.18, 0.2);
    geral.grafico({
      at: [0, -1.96, 0], largura: 6.2, altura: 1.36,
      x: [0, 24], y: [0, yMax],
      series: [{pontos: [[0, 0], [24, iMax24]], cor: c.ciano}],
      marcador: [U, I], corMarcador: c.amarelo,
      titulo: 'Curva ôhmica I(U) = U / R (A)'
    });
    rotulo('U (V)', [0, -2.92, 0], {tipo: 'nota'});

    api.caption(`${cobre ? 'Cobre' : 'Nicromo'} com L = ${fmt(L, 0)} m e A = ${fmt(A, 1)} mm² tem R = ${fmt(R, R >= 10 ? 2 : 3)} Ω. `
      + `Sob U = ${fmt(U, 0)} V, circula I = ${fmt(I, 2)} A e dissipa-se P = ${fmt(P, P >= 10 ? 1 : 2)} W. `
      + 'Bolinhas ciano mostram elétrons derivando no sentido oposto à corrente convencional amarela. '
      + 'Seção transversal proporcional a A e comprimento proporcional a L; escala microscópica e velocidades ilustrativas.');
  }, -0.16);

  // ---------- t_173: Associação de resistores ----------
  S.t_173 = cena('Associação de resistores', 11.1, 0.14, (api, p, [reqLab, iTotLab, u1Lab, i1Lab]) => {
    const {fis, geral, cores: c, fmt, clamp, rotulo} = api.kit;
    const serie = p.mode !== 'parallel';
    const R1 = clamp(+p.R1, 1, 100), R2 = clamp(+p.R2, 1, 100), U = clamp(+p.U, 0, 24);
    const Req = Number.isFinite(+reqLab) ? +reqLab : (serie ? R1 + R2 : R1 * R2 / (R1 + R2));
    const Itot = Number.isFinite(+iTotLab) ? +iTotLab : U / Req;
    const U1 = Number.isFinite(+u1Lab) ? +u1Lab : (serie ? Itot * R1 : U);
    const I1 = Number.isFinite(+i1Lab) ? +i1Lab : (serie ? Itot : U / R1);
    const U2 = serie ? U - U1 : U;
    const I2 = serie ? Itot : U / R2;

    rotulo(serie ? 'Associação em série' : 'Associação em paralelo', [-2.25, 3.05, 0], {tipo: 'titulo'});
    rotulo(`R_eq = ${fmt(Req, 2)} Ω`, [1.55, 3.05, 0], {tipo: 'destaque', cor: c.ciano});
    rotulo(`I_total = ${fmt(Itot, 2)} A`, [3.75, 3.05, 0], {tipo: 'destaque', cor: c.amarelo});

    // Helper para desenhar resistor 3D com comprimento proporcional à resistência
    const resistor3D = (cx, cy, R, cor) => {
      const comp = 0.65 + 0.90 * (R / 100);
      fis.bloco([cx, cy, 0], [comp, 0.44, 0.44], cor, {opacity: 0.92});
      api.stick([cx - comp * 0.25, cy - 0.23, 0.23], [cx - comp * 0.25, cy + 0.23, 0.23], 0.025, c.amarelo);
      api.stick([cx + comp * 0.25, cy - 0.23, 0.23], [cx + comp * 0.25, cy + 0.23, 0.23], 0.025, c.branco);
      return comp;
    };

    const velI = val => U > 0 && val > 0 ? clamp(0.28 + 0.95 * Math.log10(1 + val * 2), 0.25, 3.0) : 0;
    const nCargas = (val, base = 10) => Math.round(clamp(base + val * 1.4, 4, 24));

    const xFonte = -3.85, yTop = 1.35, yBot = -1.35;
    // Fonte de tensão U à esquerda
    api.stick([xFonte - 0.28, 0.24, 0], [xFonte + 0.28, 0.24, 0], 0.055, U > 0 ? c.positivo : c.cinza);
    api.stick([xFonte - 0.15, -0.24, 0], [xFonte + 0.15, -0.24, 0], 0.075, U > 0 ? c.negativo : c.cinza);
    rotulo(`U = ${fmt(U, 0)} V`, [xFonte - 0.10, -0.78, 0.1], {tipo: 'valor', cor: c.positivo});

    if (serie) {
      const xR1 = -1.65, xR2 = 0.65, xDir = 2.05;
      const c1 = resistor3D(xR1, yTop, R1, c.laranja);
      const c2 = resistor3D(xR2, yTop, R2, c.roxo);
      const v = velI(Itot);
      const nc = nCargas(Itot, 12);
      // Caminho único fechado (corrente idêntica em R1 e R2)
      fis.fio([[xFonte, 0.24, 0], [xFonte, yTop, 0], [xR1 - c1 / 2, yTop, 0]],
        {corrente: v, cargas: U > 0, n: Math.max(4, Math.round(nc * 0.5)), espessura: 0.035});
      fis.fio([[xR1 + c1 / 2, yTop, 0], [xR2 - c2 / 2, yTop, 0]],
        {corrente: v, cargas: U > 0, n: 4, espessura: 0.035});
      fis.fio([[xR2 + c2 / 2, yTop, 0], [xDir, yTop, 0], [xDir, yBot, 0], [xFonte, yBot, 0], [xFonte, -0.24, 0]],
        {corrente: v, cargas: U > 0, n: nc, espessura: 0.035});

      rotulo(`R₁ = ${fmt(R1, 0)} Ω`, [xR1, yTop + 0.68, 0.1], {tipo: 'valor', cor: c.laranja});
      rotulo(`U₁ = ${fmt(U1, 2)} V · I₁ = ${fmt(I1, 2)} A`, [xR1, yTop - 0.68, 0.1], {tipo: 'nota', cor: c.laranja});
      rotulo(`R₂ = ${fmt(R2, 0)} Ω`, [xR2, yTop + 0.68, 0.1], {tipo: 'valor', cor: c.roxo});
      rotulo(`U₂ = ${fmt(U2, 2)} V · I₂ = ${fmt(I2, 2)} A`, [xR2, yTop - 0.68, 0.1], {tipo: 'nota', cor: c.roxo});
    } else {
      const xNoA = -2.35, xNoB = 1.65, xMid = -0.35;
      const yR1 = 1.35, yR2 = -0.65;
      const c1 = resistor3D(xMid, yR1, R1, c.laranja);
      const c2 = resistor3D(xMid, yR2, R2, c.roxo);
      const vTot = velI(Itot), v1 = velI(I1), v2 = velI(I2);

      // Nós A e B em destaque
      api.ball([xNoA, 0.35, 0], 0.12, c.ciano, {seg: 14});
      api.ball([xNoB, 0.35, 0], 0.12, c.ciano, {seg: 14});

      // Trecho principal com corrente total
      fis.fio([[xFonte, 0.24, 0], [xFonte, 0.35, 0], [xNoA, 0.35, 0]],
        {corrente: vTot, cargas: U > 0, n: nCargas(Itot, 6), espessura: 0.04});
      fis.fio([[xNoB, 0.35, 0], [xNoB, yBot, 0], [xFonte, yBot, 0], [xFonte, -0.24, 0]],
        {corrente: vTot, cargas: U > 0, n: nCargas(Itot, 12), espessura: 0.04});

      // Ramo 1 (superior, R1)
      fis.fio([[xNoA, 0.35, 0], [xNoA, yR1, 0], [xMid - c1 / 2, yR1, 0]],
        {corrente: v1, cargas: U > 0, n: nCargas(I1, 5), corCarga: c.laranja, espessura: 0.032});
      fis.fio([[xMid + c1 / 2, yR1, 0], [xNoB, yR1, 0], [xNoB, 0.35, 0]],
        {corrente: v1, cargas: U > 0, n: nCargas(I1, 5), corCarga: c.laranja, espessura: 0.032});

      // Ramo 2 (inferior, R2)
      fis.fio([[xNoA, 0.35, 0], [xNoA, yR2, 0], [xMid - c2 / 2, yR2, 0]],
        {corrente: v2, cargas: U > 0, n: nCargas(I2, 5), corCarga: c.roxo, espessura: 0.032});
      fis.fio([[xMid + c2 / 2, yR2, 0], [xNoB, yR2, 0], [xNoB, 0.35, 0]],
        {corrente: v2, cargas: U > 0, n: nCargas(I2, 5), corCarga: c.roxo, espessura: 0.032});

      rotulo(`R₁ = ${fmt(R1, 0)} Ω`, [xMid, yR1 + 0.62, 0.1], {tipo: 'valor', cor: c.laranja});
      rotulo(`U₁ = ${fmt(U1, 1)} V · I₁ = ${fmt(I1, 2)} A`, [xMid, yR1 - 0.56, 0.1], {tipo: 'nota', cor: c.laranja});
      rotulo(`R₂ = ${fmt(R2, 0)} Ω`, [xMid, yR2 + 0.62, 0.1], {tipo: 'valor', cor: c.roxo});
      rotulo(`U₂ = ${fmt(U2, 1)} V · I₂ = ${fmt(I2, 2)} A`, [xMid, yR2 - 0.56, 0.1], {tipo: 'nota', cor: c.roxo});
    }

    // Comparativo visual das resistências (R1, R2 e R_eq) à direita, na mesma escala
    const maxR = Math.max(R1, R2, Req, 10);
    const yBar = -1.55, hBar = 2.65;
    geral.barra([2.75, yBar, 0], R1, maxR, c.laranja, {altura: hBar, raio: 0.18, rotulo: false});
    geral.barra([3.55, yBar, 0], R2, maxR, c.roxo, {altura: hBar, raio: 0.18, rotulo: false});
    geral.barra([4.35, yBar, 0], Req, maxR, c.ciano, {altura: hBar, raio: 0.18, rotulo: false});
    rotulo('R₁ · R₂ · R_eq', [3.55, yBar - 0.38, 0.1], {tipo: 'nota'});

    api.caption(serie
      ? `Em série, R₁ = ${fmt(R1, 0)} Ω e R₂ = ${fmt(R2, 0)} Ω compartilham a corrente I = ${fmt(Itot, 2)} A e somam R_eq = ${fmt(Req, 2)} Ω `
        + `(U₁ = ${fmt(U1, 2)} V e U₂ = ${fmt(U2, 2)} V). Comprimento dos resistores e altura das barras proporcionais à resistência; velocidade das cargas ilustrativa.`
      : `Em paralelo, R₁ = ${fmt(R1, 0)} Ω e R₂ = ${fmt(R2, 0)} Ω recebem a mesma tensão U = ${fmt(U, 0)} V entre os nós ciano, `
        + `dividindo a corrente (I₁ = ${fmt(I1, 2)} A, I₂ = ${fmt(I2, 2)} A, I_total = ${fmt(Itot, 2)} A) com R_eq = ${fmt(Req, 2)} Ω menor que ambos. `
        + 'Comprimento dos resistores e barras proporcionais à resistência; velocidade das cargas ilustrativa.');
  }, -0.06);
})();
