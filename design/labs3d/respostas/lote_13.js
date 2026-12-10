/* lote 13: Física, Eletricidade */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D;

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

  // ---------- t_174: Geradores, receptores e circuitos ----------
  S.t_174 = cena('Geradores, receptores e circuitos', 9.6, 0.20, (api, p, [iLab, pRecLab, pDissLab, pGerLab]) => {
    const {fis, geral, cores: c, fmt, clamp, rotulo} = api.kit;
    const Eg = clamp(+p.Eg, 6, 24);
    const Er = clamp(+p.Er, 0, 5);
    const R = clamp(+p.R, 1, 20);
    const ri = clamp(+p.ri, 0.1, 5);

    const denom = Math.max(R + ri, 1e-6);
    const I = Number.isFinite(+iLab) ? +iLab : Math.max(0, (Eg - Er) / denom);
    const Prec = Number.isFinite(+pRecLab) ? +pRecLab : Er * I;
    const Pdiss = Number.isFinite(+pDissLab) ? +pDissLab : I * I * (R + ri);
    const Pger = Number.isFinite(+pGerLab) ? +pGerLab : Eg * I;
    const Ur = R * I;
    const Ug = Eg - ri * I;

    rotulo('Circuito gerador-receptor', [-2.25, 2.74, 0], {tipo: 'titulo'});
    rotulo(`I = ${fmt(I, 2)} A`, [2.60, 2.74, 0], {tipo: 'destaque', cor: c.amarelo});

    const xGen = -3.35, xMot = 1.05, yTop = 1.72, yBot = -1.35;
    const xR = (xGen + xMot) / 2;

    // Caixa tracejada do gerador real (fem Eg + resistência interna r)
    api.line([
      [xGen - 0.62, -0.92, -0.06], [xGen + 0.62, -0.92, -0.06],
      [xGen + 0.62, 1.24, -0.06], [xGen - 0.62, 1.24, -0.06]
    ], c.cinza, {loop: true, dashed: true, dash: 0.12, gap: 0.08, opacity: 0.65});

    // Placas da fonte Eg (comprimento proporcional a Eg)
    const wPos = 0.34 + 0.22 * ((Eg - 6) / 18);
    const wNeg = 0.20 + 0.10 * ((Eg - 6) / 18);
    api.stick([xGen - wPos, 0.72, 0], [xGen + wPos, 0.72, 0], 0.06, c.positivo);
    api.stick([xGen - wNeg, 0.36, 0], [xGen + wNeg, 0.36, 0], 0.08, c.negativo);

    // Resistência interna total r (altura proporcional a ri)
    const hRi = 0.26 + 0.56 * (ri / 5);
    const yRi = -0.34;
    fis.bloco([xGen, yRi, 0], [0.36, hRi, 0.36], c.roxo, {opacity: 0.92});

    // Resistor externo R no ramo superior (comprimento proporcional a R, brilho com I²R)
    const compR = 0.58 + 1.32 * (R / 20);
    const glowR = I * I * R > 25 ? 0x451806 : 0;
    fis.bloco([xR, yTop, 0], [compR, 0.44, 0.44], c.laranja, {opacity: 0.92});
    if (glowR) {
      api.solid(new api.THREE.BoxGeometry(compR * 0.9, 0.36, 0.36), c.laranja,
        {at: [xR, yTop, 0], opacity: 0.28, edges: false, mat: {glow: glowR}});
    }
    api.stick([xR - compR * 0.25, yTop - 0.23, 0.23], [xR - compR * 0.25, yTop + 0.23, 0.23], 0.025, c.amarelo);
    api.stick([xR + compR * 0.25, yTop - 0.23, 0.23], [xR + compR * 0.25, yTop + 0.23, 0.23], 0.025, c.branco);

    // Receptor (motor elétrico) no ramo direito
    const yMot = 0.20;
    const temEr = Er > 0.01;
    const corMot = temEr ? c.ciano : c.cinza;
    const estator = new api.THREE.Mesh(
      new api.THREE.CylinderGeometry(0.48, 0.48, 0.56, 28),
      api.mat(corMot, {opacity: temEr ? 0.52 : 0.32, metal: 0.2, rough: 0.35})
    );
    estator.rotation.x = Math.PI / 2;
    estator.position.set(xMot, yMot, 0);
    api.add(estator);

    // Núcleo do motor (escala com Er) e rotor giratório (velocidade acompanha I)
    const rNuc = 0.14 + 0.18 * (Er / 5);
    const nuc = new api.THREE.Mesh(
      new api.THREE.CylinderGeometry(rNuc, rNuc, 0.64, 20),
      api.mat(temEr ? c.verde : c.grafite, {glow: temEr ? 0x0e4430 : 0})
    );
    nuc.rotation.x = Math.PI / 2;
    nuc.position.set(xMot, yMot, 0);
    api.add(nuc);

    const rotor = api.group();
    rotor.position.set(xMot, yMot, 0.36);
    for (let k = 0; k < 3; k++) {
      const ang = k * (2 * Math.PI / 3);
      api.stick([0, 0, 0], [0.42 * Math.cos(ang), 0.42 * Math.sin(ang), 0], 0.035,
        temEr ? c.amarelo : c.cinza, {parent: rotor});
    }
    if (I > 1e-4) {
      geral.girar(rotor, 'z', -(0.7 + 2.4 * Math.log1p(I)));
    }

    // Fios com corrente elétrica no sentido horário (do + do gerador para R e para o motor)
    const velI = I > 1e-4 ? clamp(0.32 + 0.98 * Math.log10(1 + I * 2), 0.25, 3.0) : 0;
    const nC = Math.round(clamp(6 + I * 1.4, 4, 20));
    fis.fio([[xGen, 0.72, 0], [xGen, yTop, 0], [xR - compR / 2, yTop, 0]],
      {corrente: velI, cargas: I > 1e-4, n: Math.max(4, Math.round(nC * 0.55)), espessura: 0.036});
    fis.fio([[xR + compR / 2, yTop, 0], [xMot, yTop, 0], [xMot, yMot + 0.48, 0]],
      {corrente: velI, cargas: I > 1e-4, n: Math.max(4, Math.round(nC * 0.45)), espessura: 0.036});
    fis.fio([[xMot, yMot - 0.48, 0], [xMot, yBot, 0], [xGen, yBot, 0], [xGen, yRi - hRi / 2, 0]],
      {corrente: velI, cargas: I > 1e-4, n: nC, espessura: 0.036});
    fis.fio([[xGen, yRi + hRi / 2, 0], [xGen, 0.36, 0]],
      {corrente: velI, cargas: I > 1e-4, n: 2, espessura: 0.036});

    // Seta de corrente acima do resistor externo
    if (I > 1e-4) {
      const compSeta = clamp(0.75 + 0.95 * Math.log10(1 + I), 0.75, 2.0);
      geral.seta([xR - compSeta / 2, yTop + 0.44, 0.1], [xR + compSeta / 2, yTop + 0.44, 0.1],
        c.amarelo, {raio: 0.038, ponta: 0.20});
    }

    // Rótulos do circuito
    rotulo(`ε_g = ${fmt(Eg, 0)} V · r = ${fmt(ri, 1)} Ω`, [xGen, -1.80, 0.1], {tipo: 'valor', cor: c.roxo});
    rotulo(`R = ${fmt(R, 0)} Ω · U_R = ${fmt(Ur, 2)} V`, [xR, yTop - 0.58, 0.1], {tipo: 'valor', cor: c.laranja});
    rotulo(`ε′ = ${fmt(Er, 1)} V`, [xMot, -1.80, 0.1], {tipo: 'valor', cor: temEr ? c.ciano : c.cinza});
    rotulo(`U_g = ${fmt(Ug, 2)} V`, [xGen - 0.15, 2.02, 0.1], {tipo: 'nota', cor: c.positivo});

    // Barras verticais de balanço de potência à direita (mesma escala linear)
    const maxP = Math.max(Pger * 1.12, 22);
    const yBar = -1.35, hBar = 2.75;
    geral.barra([2.25, yBar, 0], Pger, maxP, c.verde, {altura: hBar, raio: 0.20, rotulo: false});
    geral.barra([3.25, yBar, 0], Prec, maxP, c.ciano, {altura: hBar, raio: 0.20, rotulo: false});
    geral.barra([4.25, yBar, 0], Pdiss, maxP, c.vermelho, {altura: hBar, raio: 0.20, rotulo: false});

    rotulo(`P_ger = ${fmt(Pger, 2)} W`, [2.15, 2.28, 0.1], {tipo: 'destaque', cor: c.verde});
    rotulo(`P_rec = ${fmt(Prec, 2)} W`, [3.25, 1.72, 0.1], {tipo: 'valor', cor: c.ciano});
    rotulo(`P_diss = ${fmt(Pdiss, 2)} W`, [4.30, 2.28, 0.1], {tipo: 'valor', cor: c.vermelho});
    rotulo('P_ger = P_rec + P_diss', [3.25, -1.80, 0.1], {tipo: 'nota'});

    api.caption(`Gerador (ε_g = ${fmt(Eg, 0)} V, r = ${fmt(ri, 1)} Ω) alimenta R = ${fmt(R, 0)} Ω e motor (ε′ = ${fmt(Er, 1)} V) `
      + `com I = ${fmt(I, 2)} A. O gerador fornece ${fmt(Pger, 2)} W: ${fmt(Prec, 2)} W viram potência útil no receptor `
      + `e ${fmt(Pdiss, 2)} W são dissipados em R + r. Comprimentos dos resistores e altura das barras em escala relativa; rotação e cargas ilustrativas.`);
  }, -0.14);

  // ---------- t_175: Leis de Kirchhoff ----------
  S.t_175 = cena('Leis de Kirchhoff', 9.9, 0.20, (api, p, [vnLab, i1Lab, i2Lab, i3Lab]) => {
    const {fis, geral, cores: c, fmt, clamp, rotulo} = api.kit;
    const V1 = clamp(+p.V1, 0, 24);
    const V2 = clamp(+p.V2, 0, 24);
    const R1 = clamp(+p.R1, 1, 30);
    const R2 = clamp(+p.R2, 1, 30);

    const gTot = 1 / R1 + 1 / R2 + 0.1;
    const Vn = Number.isFinite(+vnLab) ? +vnLab : (V1 / R1 + V2 / R2) / gTot;
    const I1 = Number.isFinite(+i1Lab) ? +i1Lab : (V1 - Vn) / R1;
    const I2 = Number.isFinite(+i2Lab) ? +i2Lab : (V2 - Vn) / R2;
    const I3 = Number.isFinite(+i3Lab) ? +i3Lab : Vn / 10;

    rotulo('Leis de Kirchhoff (Nó e Malhas)', [-2.15, 2.76, 0], {tipo: 'titulo'});
    rotulo(`V_n = ${fmt(Vn, 2)} V`, [2.15, 2.76, 0], {tipo: 'destaque', cor: c.amarelo});

    const xL = -3.35, xN = 0, xR = 3.35;
    const yTop = 1.72, yBot = -0.35;

    // Fontes V1 (esquerda) e V2 (direita)
    const desenharFonte = (x, V) => {
      const ativa = V > 0.05;
      const wP = 0.24 + 0.20 * (V / 24);
      api.stick([x - wP, 0.82, 0], [x + wP, 0.82, 0], 0.055, ativa ? c.positivo : c.cinza);
      api.stick([x - 0.15, 0.48, 0], [x + 0.15, 0.48, 0], 0.075, ativa ? c.negativo : c.cinza);
    };
    desenharFonte(xL, V1);
    desenharFonte(xR, V2);
    rotulo(`V₁ = ${fmt(V1, 0)} V`, [xL - 0.72, 0.65, 0.1], {tipo: 'valor', cor: V1 > 0 ? c.positivo : c.cinza});
    rotulo(`V₂ = ${fmt(V2, 0)} V`, [xR + 0.72, 0.65, 0.1], {tipo: 'valor', cor: V2 > 0 ? c.positivo : c.cinza});

    // Resistores R1, R2 (comprimento proporcional à resistência) e resistor central fixo de 10 Ω
    const comp1 = 0.52 + 1.18 * (R1 / 30);
    const comp2 = 0.52 + 1.18 * (R2 / 30);
    const xR1 = (xL + xN) / 2, xR2 = (xR + xN) / 2;
    fis.bloco([xR1, yTop, 0], [comp1, 0.40, 0.40], c.laranja, {opacity: 0.92});
    fis.bloco([xR2, yTop, 0], [comp2, 0.40, 0.40], c.roxo, {opacity: 0.92});
    fis.bloco([xN, 0.68, 0], [0.38, 0.74, 0.38], c.ciano, {opacity: 0.92});

    rotulo(`R₁ = ${fmt(R1, 0)} Ω`, [xR1, yTop + 0.62, 0.1], {tipo: 'valor', cor: c.laranja});
    rotulo(`R₂ = ${fmt(R2, 0)} Ω`, [xR2, yTop + 0.62, 0.1], {tipo: 'valor', cor: c.roxo});
    rotulo('10 Ω (0 V)', [xN + 0.98, 0.56, 0.1], {tipo: 'nota', cor: c.ciano});

    // Nó central N com anel pulsante suave
    const fracVn = clamp(Vn / 24, 0, 1);
    const corNo = fracVn > 0.35 ? c.amarelo : fracVn > 0.05 ? c.laranja : c.cinza;
    api.ball([xN, yTop, 0], 0.16, corNo, {seg: 18, glow: fracVn > 0.05 ? 0x553800 : 0});
    const anel = api.circle(0.28, c.amarelo, {at: [xN, yTop, 0.04], rot: [Math.PI / 2, 0, 0]});
    geral.pulsar(anel, 0.16, 1.8);

    // Símbolo de terra (0 V) abaixo do ponto central inferior
    api.stick([xN - 0.36, yBot - 0.10, 0], [xN + 0.36, yBot - 0.10, 0], 0.025, c.cinza);
    api.stick([xN - 0.22, yBot - 0.20, 0], [xN + 0.22, yBot - 0.20, 0], 0.025, c.cinza);
    api.stick([xN - 0.10, yBot - 0.30, 0], [xN + 0.10, yBot - 0.30, 0], 0.025, c.cinza);

    // Fios dos 3 ramos e setas de corrente com sentido real (invertendo quando negativa)
    const vel = val => Math.abs(val) > 1e-4 ? clamp(0.28 + 1.0 * Math.log10(1 + Math.abs(val) * 3), 0.22, 3.0) : 0;
    const nC = val => Math.round(clamp(5 + Math.abs(val) * 3.5, 4, 18));

    // Ramo 1: sentido positivo vai da esquerda -> nó (+x)
    const v1 = vel(I1), dir1 = I1 >= 0 ? 1 : -1;
    const pts1A = [[xL, yBot, 0], [xL, 0.48, 0]];
    const pts1B = [[xL, 0.82, 0], [xL, yTop, 0], [xR1 - comp1 / 2, yTop, 0]];
    const pts1C = [[xR1 + comp1 / 2, yTop, 0], [xN, yTop, 0]];
    for (const seg of [pts1A, pts1B, pts1C]) {
      fis.fio(I1 >= 0 ? seg : seg.slice().reverse(), {
        corrente: v1, cargas: Math.abs(I1) > 1e-4, n: nC(I1),
        corCarga: I1 >= 0 ? c.verde : c.vermelho, espessura: 0.034
      });
    }
    if (Math.abs(I1) > 1e-4) {
      const len1 = clamp(0.45 + 0.85 * Math.log10(1 + Math.abs(I1) * 2), 0.45, 1.45);
      geral.seta([xR1 - dir1 * len1 / 2, yTop - 0.42, 0.1], [xR1 + dir1 * len1 / 2, yTop - 0.42, 0.1],
        I1 >= 0 ? c.verde : c.vermelho, {raio: 0.035, ponta: 0.18});
    }
    rotulo(`I₁ = ${fmt(I1, 2)} A`, [xR1, yTop - 0.78, 0.1],
      {tipo: 'valor', cor: Math.abs(I1) <= 1e-4 ? c.cinza : I1 >= 0 ? c.verde : c.vermelho});

    // Ramo 2: sentido positivo vai da direita -> nó (-x)
    const v2 = vel(I2), dir2 = I2 >= 0 ? -1 : 1;
    const pts2A = [[xR, yBot, 0], [xR, 0.48, 0]];
    const pts2B = [[xR, 0.82, 0], [xR, yTop, 0], [xR2 + comp2 / 2, yTop, 0]];
    const pts2C = [[xR2 - comp2 / 2, yTop, 0], [xN, yTop, 0]];
    for (const seg of [pts2A, pts2B, pts2C]) {
      fis.fio(I2 >= 0 ? seg : seg.slice().reverse(), {
        corrente: v2, cargas: Math.abs(I2) > 1e-4, n: nC(I2),
        corCarga: I2 >= 0 ? c.verde : c.vermelho, espessura: 0.034
      });
    }
    if (Math.abs(I2) > 1e-4) {
      const len2 = clamp(0.45 + 0.85 * Math.log10(1 + Math.abs(I2) * 2), 0.45, 1.45);
      geral.seta([xR2 - dir2 * len2 / 2, yTop - 0.42, 0.1], [xR2 + dir2 * len2 / 2, yTop - 0.42, 0.1],
        I2 >= 0 ? c.verde : c.vermelho, {raio: 0.035, ponta: 0.18});
    }
    rotulo(`I₂ = ${fmt(I2, 2)} A`, [xR2, yTop - 0.78, 0.1],
      {tipo: 'valor', cor: Math.abs(I2) <= 1e-4 ? c.cinza : I2 >= 0 ? c.verde : c.vermelho});

    // Ramo central (saindo do nó até 0 V) e barra inferior de retorno
    const v3 = vel(I3);
    fis.fio([[xN, yTop, 0], [xN, 1.05, 0]], {corrente: v3, cargas: Math.abs(I3) > 1e-4, n: 4, corCarga: c.ciano, espessura: 0.036});
    fis.fio([[xN, 0.31, 0], [xN, yBot, 0]], {corrente: v3, cargas: Math.abs(I3) > 1e-4, n: 4, corCarga: c.ciano, espessura: 0.036});
    fis.fio([[xN, yBot, 0], [xL, yBot, 0]], {corrente: v1, cargas: Math.abs(I1) > 1e-4, n: nC(I1), corCarga: I1 >= 0 ? c.verde : c.vermelho, espessura: 0.032});
    fis.fio([[xN, yBot, 0], [xR, yBot, 0]], {corrente: v2, cargas: Math.abs(I2) > 1e-4, n: nC(I2), corCarga: I2 >= 0 ? c.verde : c.vermelho, espessura: 0.032});
    if (Math.abs(I3) > 1e-4) {
      const len3 = clamp(0.42 + 0.55 * Math.log10(1 + Math.abs(I3) * 2), 0.42, 1.0);
      geral.seta([-0.46, 0.68 + len3 / 2, 0.1], [-0.46, 0.68 - len3 / 2, 0.1], c.ciano, {raio: 0.036, ponta: 0.18});
    }
    rotulo(`I₃ = ${fmt(I3, 2)} A`, [-1.15, 0.16, 0.1], {tipo: 'destaque', cor: c.ciano});

    // Painel inferior esquerdo: perfil de potenciais V1, Vn, V2 (escala 0..24 V)
    const yBar = -2.42, hBar = 1.45;
    geral.barra([-2.70, yBar, 0], V1, 24, c.laranja, {altura: hBar, raio: 0.18, rotulo: false});
    geral.barra([-1.75, yBar, 0], Vn, 24, c.amarelo, {altura: hBar, raio: 0.18, rotulo: false});
    geral.barra([-0.80, yBar, 0], V2, 24, c.roxo, {altura: hBar, raio: 0.18, rotulo: false});
    api.line([
      [-2.70, yBar + hBar * (V1 / 24), 0.22],
      [-1.75, yBar + hBar * (Vn / 24), 0.22],
      [-0.80, yBar + hBar * (V2 / 24), 0.22]
    ], c.branco, {opacity: 0.85});
    rotulo('Potenciais: V₁ · V_n · V₂', [-1.75, yBar - 0.34, 0.1], {tipo: 'nota'});

    // Painel inferior direito: módulos das correntes |I1|, |I2|, I3 (verificando I1 + I2 = I3)
    const maxI = Math.max(Math.abs(I1), Math.abs(I2), Math.abs(I3), 0.5);
    geral.barra([0.85, yBar, 0], Math.abs(I1), maxI, I1 >= 0 ? c.verde : c.vermelho, {altura: hBar, raio: 0.18, rotulo: false});
    geral.barra([1.80, yBar, 0], Math.abs(I2), maxI, I2 >= 0 ? c.verde : c.vermelho, {altura: hBar, raio: 0.18, rotulo: false});
    geral.barra([2.75, yBar, 0], Math.abs(I3), maxI, c.ciano, {altura: hBar, raio: 0.18, rotulo: false});
    rotulo('Correntes: |I₁| · |I₂| · I₃', [1.80, yBar - 0.34, 0.1], {tipo: 'nota'});

    api.caption(`Nó em V_n = ${fmt(Vn, 2)} V recebe I₁ = ${fmt(I1, 2)} A (ramo 1) e I₂ = ${fmt(I2, 2)} A (ramo 2), `
      + `escoando I₃ = ${fmt(I3, 2)} A pelo resistor de 10 Ω (I₁ + I₂ − I₃ = 0). `
      + 'Setas verdes indicam corrente entrando no nó; vermelhas indicam sentido invertido (saindo). '
      + 'Comprimentos dos resistores e barras proporcionais às grandezas; cargas ilustrativas.');
  }, -0.06);

  // ---------- t_176: Potência elétrica e consumo de energia ----------
  S.t_176 = cena('Potência elétrica e consumo de energia', 9.8, 0.28, (api, p, [eLab, custoLab, eMjLab]) => {
    const {fis, geral, cores: c, fmt, clamp, instancias, rotulo} = api.kit;
    const P = clamp(+p.P, 100, 5000);
    const hours = clamp(+p.hours, 0.5, 12);
    const days = clamp(+p.days, 1, 30);
    const tariff = clamp(+p.tariff, 0.2, 2);

    const Edia = (P / 1000) * hours;
    const E = Number.isFinite(+eLab) ? +eLab : Edia * days;
    const custo = Number.isFinite(+custoLab) ? +custoLab : E * tariff;
    const EMJ = Number.isFinite(+eMjLab) ? +eMjLab : E * 3.6;

    rotulo('Potência e consumo de energia', [-2.25, 2.76, 0], {tipo: 'titulo'});
    rotulo(`E = ${fmt(E, 2)} kWh`, [1.55, 2.76, 0], {tipo: 'destaque', cor: c.amarelo});
    rotulo(`Custo = R$ ${fmt(custo, 2)}`, [3.70, 2.76, 0], {tipo: 'destaque', cor: c.verde});

    // Bloco esquerdo: aparelho resistivo (mola térmica) + medidor giratório de kWh + relógio de uso diário
    const xAp = -2.85, yCoil = 1.60;
    const fracP = (P - 100) / 4900;
    const corCoil = fracP > 0.55 ? c.vermelho : fracP > 0.2 ? c.laranja : c.amarelo;
    fis.bloco([xAp, yCoil - 0.34, 0], [1.45, 0.16, 0.65], c.grafite);
    fis.mola([xAp - 0.62, yCoil, 0], [xAp + 0.62, yCoil, 0], {
      espiras: 10, raio: 0.14 + 0.09 * fracP, cor: corCoil
    });
    api.solid(new api.THREE.CylinderGeometry(0.08 + 0.08 * fracP, 0.08 + 0.08 * fracP, 1.15, 16), corCoil, {
      at: [xAp, yCoil, 0], opacity: 0.22 + 0.35 * fracP, edges: false,
      mat: {glow: fracP > 0.15 ? 0x551805 : 0}
    });
    // Ajuste de orientação do cilindro brilhante ao longo de X
    api.root.children[api.root.children.length - 1].rotation.z = Math.PI / 2;

    // Fio alimentando o aparelho (velocidade acompanha P)
    const velP = clamp(0.40 + 2.4 * fracP, 0.35, 2.9);
    const nFluxo = Math.round(clamp(6 + 10 * fracP, 5, 16));
    fis.fio([[xAp - 0.85, 0.50, 0], [xAp - 0.85, yCoil, 0], [xAp - 0.62, yCoil, 0]],
      {corrente: velP, cargas: true, n: nFluxo, corCarga: c.amarelo, espessura: 0.032});
    fis.fio([[xAp + 0.62, yCoil, 0], [xAp + 0.85, yCoil, 0], [xAp + 0.85, 0.50, 0]],
      {corrente: velP, cargas: true, n: nFluxo, corCarga: c.amarelo, espessura: 0.032});

    // Disco giratório do medidor de energia (rapidez proporcional a P)
    const yMed = 0.35;
    api.solid(new api.THREE.CylinderGeometry(0.68, 0.68, 0.22, 28), c.cinza,
      {at: [xAp, yMed - 0.12, 0], opacity: 0.24, edgeOpacity: 0.5});
    const disco = api.group();
    disco.position.set(xAp, yMed, 0);
    api.add(new api.THREE.Mesh(new api.THREE.CylinderGeometry(0.56, 0.56, 0.05, 28), api.mat(c.ciano, {metal: 0.3, rough: 0.3})), disco);
    api.stick([0, 0.04, 0], [0.54, 0.04, 0], 0.03, c.vermelho, {parent: disco});
    geral.girar(disco, 'y', 0.6 + 4.4 * fracP);
    rotulo(`P = ${fmt(P, 0)} W`, [xAp, yCoil + 0.52, 0.1], {tipo: 'valor', cor: corCoil});

    // Mostrador de ciclo diário de 24 h (fração iluminada = hours / 24)
    const yRel = -1.25, rRel = 0.66;
    api.circle(rRel, c.cinza, {at: [xAp, yRel, 0], rot: [Math.PI / 2, 0, 0], n: 48});
    const angUso = (hours / 24) * Math.PI * 2;
    const vertsUso = [];
    const segs = 36;
    for (let i = 0; i < segs; i++) {
      const a0 = Math.PI / 2 - (i / segs) * angUso;
      const a1 = Math.PI / 2 - ((i + 1) / segs) * angUso;
      vertsUso.push(
        xAp, yRel, 0.02,
        xAp + rRel * 0.92 * Math.cos(a0), yRel + rRel * 0.92 * Math.sin(a0), 0.02,
        xAp + rRel * 0.92 * Math.cos(a1), yRel + rRel * 0.92 * Math.sin(a1), 0.02
      );
    }
    const geoSetor = new api.THREE.BufferGeometry();
    geoSetor.setAttribute('position', new api.THREE.Float32BufferAttribute(vertsUso, 3));
    api.solid(geoSetor, c.laranja, {edges: false, opacity: 0.78, mat: {basic: true}});
    rotulo(`Uso: ${fmt(hours, 1)} h/dia`, [xAp, -2.28, 0.1], {tipo: 'valor', cor: c.laranja});

    // Grade 3D dos 30 dias no centro (altura de cada coluna ativa acompanha E_dia)
    const yBase = -1.55;
    fis.bloco([0.25, yBase - 0.06, 0], [3.35, 0.12, 2.05], c.grafite, {opacity: 1});
    const hDia = 0.28 + 2.35 * (Math.log10(1 + Edia * 4) / Math.log10(1 + 240));
    const itensDias = [];
    for (let i = 0; i < 30; i++) {
      const col = i % 6, row = Math.floor(i / 6);
      const cx = -1.00 + col * 0.50;
      const cz = -0.68 + row * 0.34;
      const ativo = i + 1 <= Math.floor(days);
      const parcial = !ativo && i < days;
      const h = ativo ? hDia : parcial ? Math.max(0.08, hDia * (days - Math.floor(days))) : 0.05;
      const cor = ativo ? c.amarelo : parcial ? c.laranja : '#35405a';
      itensDias.push({p: [cx, yBase + h / 2, cz], s: [0.36, h, 0.24], cor});
    }
    instancias(new api.THREE.BoxGeometry(1, 1, 1), c.amarelo, itensDias, {opacity: 1});
    rotulo(`E_dia = ${fmt(Edia, 2)} kWh/dia`, [0.25, yBase + hDia + 0.42, 0.1], {tipo: 'valor', cor: c.amarelo});
    rotulo(`${fmt(days, 1)} ${days === 1 ? 'dia' : 'dias'} ativos`, [0.25, -2.28, 0.1], {tipo: 'valor'});

    // Barras verticais à direita: Energia total (E), Custo total e Tarifa
    const hBar = 2.65;
    const valE = Math.log10(1 + E * 10), maxE = Math.log10(1 + 18000);
    const valC = Math.log10(1 + custo * 10), maxC = Math.log10(1 + 36000);
    geral.barra([2.55, yBase, 0], valE, maxE, c.ciano, {altura: hBar, raio: 0.20, rotulo: false});
    geral.barra([3.45, yBase, 0], valC, maxC, c.verde, {altura: hBar, raio: 0.20, rotulo: false});
    geral.barra([4.25, yBase, 0], tariff, 2.0, c.rosa, {altura: hBar, raio: 0.14, rotulo: false});

    rotulo(`${fmt(EMJ, 2)} MJ`, [2.55, 1.48, 0.1], {tipo: 'nota', cor: c.ciano});
    rotulo(`Tarifa: R$ ${fmt(tariff, 2)}/kWh`, [3.60, -2.28, 0.1], {tipo: 'valor', cor: c.rosa});

    api.caption(`Aparelho de ${fmt(P, 0)} W ligado ${fmt(hours, 1)} h/dia consome ${fmt(Edia, 2)} kWh/dia. `
      + `Em ${fmt(days, 1)} ${days === 1 ? 'dia' : 'dias'}, totaliza ${fmt(E, 2)} kWh (${fmt(EMJ, 2)} MJ), `
      + `custando R$ ${fmt(custo, 2)} à tarifa de R$ ${fmt(tariff, 2)}/kWh. `
      + 'Setor laranja mostra a fração de 24 h; colunas amarelas representam dias ativos e barras de E e custo usam escala logarítmica.');
  }, -0.18);
})();
