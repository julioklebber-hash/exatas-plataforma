/* lote 08: Física, Termologia */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D;
  const materiais = {
    steel: ['Aço', 12, 'cinza'],
    aluminum: ['Alumínio', 23, 'roxo'],
    glass: ['Vidro', 9, 'ciano']
  };

  function cena(title, distance, yaw, pitch, desenhar) {
    return {title, distance, yaw, pitch, spin: false, build: api => ({
      update(p, r) {desenhar(api, p, r.metrics.map(m => m.value));}
    })};
  }

  function corTermica(api, fracao) {
    const {azul, vermelho} = api.kit.cores;
    const {Color} = api.THREE;
    return '#' + new Color(azul).lerp(new Color(vermelho), api.kit.clamp(fracao, 0, 1)).getHexString();
  }

  // Recipiente com o estado macroscópico da amostra. As frações são de massa.
  function amostra(api, x, escala, liquido, gelo, vapor, cor) {
    const {qui, fis, cores, geral} = api.kit;
    const fundo = -1.65;
    const {grupo, superficie} = qui.bequer({at: [x, fundo, 0], nivel: 0.59 * liquido,
      raio: 0.9, altura: 2.65, escala, cor, opacidade: 0.63});
    if (gelo > 0) {
      const lado = 1.19 * Math.cbrt(gelo);
      const y = Math.max(lado / 2, superficie + 0.34 * lado);
      fis.bloco([-0.04, y, 0], lado, cores.ciano, {parent: grupo, rot: [0, 0.32, 0], opacity: 0.85});
    }
    if (vapor > 0) {
      const n = Math.max(1, Math.round(46 * vapor));
      fis.gas({parent: grupo, at: [0, 2.98, 0], caixa: [1.48, 1.13, 1.28], temperatura: 373.15,
        n, raio: 0.045, cor: cores.ciano, semente: 19});
      [-0.33, 0.29].forEach(z => geral.fluxo([[0, 0.07, z], [0, superficie, z]],
        {parent: grupo, linha: false, n: 4, velocidade: 0.48, raio: 0.035, cor: cores.ciano}));
    }
  }

  S.t_150 = cena('Temperatura e escalas termométricas', 10.8, -0.08, 0.02, (api, p, valores) => {
    const {geral, fis, cores, fmt, rotulo, segmentos} = api.kit;
    const [kelvinInicial, fahrenheitInicial, kelvinFinal, deltaF] = valores;
    const inicial = +p.T;
    const delta = +p.delta;
    const altura = 3.24;
    const base = -1.53;
    const nivel = t => base + altura * (t + 110) / 420;
    const escalas = [
      {x: -2.35, nome: 'Celsius', unidade: '°C', antes: inicial, depois: inicial + delta, converter: t => t},
      {x: 0, nome: 'Fahrenheit', unidade: '°F', antes: fahrenheitInicial, depois: fahrenheitInicial + deltaF, converter: t => (t - 32) / 1.8},
      {x: 2.35, nome: 'Kelvin', unidade: 'K', antes: kelvinInicial, depois: kelvinFinal, converter: t => t - 273.15}
    ];
    for (const {x, nome, unidade, antes, depois, converter} of escalas) {
      fis.bloco([x, base + altura / 2, -0.23], [1.15, altura + 0.15, 0.14], cores.cinza, {opacity: 0.25});
      geral.barra([x, base, 0], inicial + delta + 110, 420, cores.laranja, {altura, raio: 0.11, rotulo: false});
      api.stick([x, base, 0], [x, nivel(inicial), 0], 0.124, cores.ciano);
      api.ball([x, base - 0.05, 0], 0.19, cores.ciano, {seg: 16});
      const marcas = [];
      for (let t = -200; t <= 600; t += 20) {
        const y = nivel(converter(t));
        if (y > base && y < base + altura) marcas.push([[x + 0.21, y, 0.02], [x + (t % 100 ? 0.38 : 0.55), y, 0.02]]);
      }
      segmentos(marcas, cores.cinza);
      rotulo(nome, [x, 2.18, 0], {tipo: 'titulo'});
      rotulo(`${fmt(antes)} ${unidade}`, [x, -1.89, 0], {cor: cores.ciano, tipo: 'valor'});
      rotulo(`${fmt(depois)} ${unidade}`, [x, -2.53, 0], {cor: cores.laranja, tipo: 'valor'});
    }
    for (const [t, cor] of [[inicial, cores.ciano], [inicial + delta, cores.laranja]]) {
      const y = nivel(t);
      api.line([[-2.94, y, -0.02], [3.03, y, -0.02]], cor, {dashed: true, dash: 0.09, gap: 0.07, opacity: 0.68});
    }
    rotulo(`ΔT = ${fmt(kelvinFinal - kelvinInicial)} K = ${fmt(deltaF)} °F`, [0, -3.27, 0],
      {cor: cores.amarelo, tipo: 'destaque'});
    api.caption(`Da marca inicial ciano à final laranja, o aquecimento ocupa a mesma altura nas três colunas: ΔT = ${fmt(delta)} °C = ${fmt(delta)} K = ${fmt(deltaF)} °F. Os termômetros estão fora de escala física.`);
  });

  S.t_151 = cena('Dilatação térmica de um cubo', 10.1, -0.18, 0.19, (api, p, [dL, dA, dV]) => {
    const {fis, geral, cores, fmt, rotulo, segmentos} = api.kit;
    const [material, alpha, tom] = materiais[p.material];
    const cor = cores[tom];
    const L = +p.L;
    const inicial = 1.81 + L * 0.25;
    const final = inicial * (1 + 90 * dL / (1000 * L));
    const y = 0.28;
    for (const [x, lado, titulo, corCubo] of [[-2.05, inicial, 'Cubo inicial', cores.cinza], [1.8, final, 'Cubo final', cor]]) {
      const h = lado / 2;
      fis.bloco([x, y, 0], lado, corCubo, {opacity: 0.8});
      const face = [];
      for (const i of [-1, 0, 1]) {
        const s = i * lado / 4;
        face.push([[x - h, y + s, h + 0.006], [x + h, y + s, h + 0.006]],
          [[x + s, y - h, h + 0.006], [x + s, y + h, h + 0.006]]);
      }
      segmentos(face, cores.amarelo, {opacity: 0.75});
      rotulo(titulo, [x, y + h + 0.75, 0], {tipo: 'titulo'});
    }
    if (dL !== 0) api.solid(new api.THREE.BoxGeometry(inicial, inicial, inicial), cores.cinza,
      {at: [1.8, y, 0], opacity: 0, edgeColor: cores.cinza});
    geral.medida([-2.05 - inicial / 2, -1.85, 0.5], [-2.05 + inicial / 2, -1.85, 0.5],
      `L₀ = ${fmt(L)} m`, {normal: [0, -1, 0], cor: cores.cinza});
    rotulo(`ΔL = ${fmt(dL, 4)} mm`, [1.8, -1.48, 0.65], {cor, tipo: 'destaque'});
    rotulo(`ΔA ≈ ${fmt(dA, 4)} cm²`, [1.8, -2.06, 0.65], {cor: cores.amarelo, tipo: 'valor'});
    rotulo(`ΔV ≈ ${fmt(dV, 3)} cm³`, [1.8, -2.64, 0.65], {cor, tipo: 'destaque'});
    api.caption(`${material}, com α ≈ ${alpha} × 10⁻⁶ K⁻¹ e ΔT = ${fmt(+p.dT)} °C. A malha amarela acompanha uma face e o contorno cinza marca o tamanho inicial. Cubos fora de escala, com deformação relativa ampliada 90 vezes.`);
  });

  S.t_152 = cena('Calor sensível e calor latente', 9.9, -0.12, 0.16, (api, p, [Q]) => {
    const {geral, cores, fmt, rotulo} = api.kit;
    const fusao = p.mode === 'ice';
    const massa = +p.mass;
    const ajuste = +p.amount;
    const fracao = ajuste / 100;
    const escala = 0.7 + 0.58 * Math.cbrt(massa / 5);
    const cor = fusao ? cores.azul : corTermica(api, fracao);
    const x = -2.58;
    amostra(api, x, escala, fusao ? fracao : 1, fusao ? 1 - fracao : 0, 0, cor);
    rotulo(fusao ? 'Fusão a 0 °C' : 'Água líquida', [x, 2.48, 0], {tipo: 'titulo'});
    rotulo(`${fmt(massa)} kg`, [x, -1.87, 0], {cor: cores.ciano, tipo: 'valor'});
    rotulo(fusao ? `${fmt(ajuste)}% fundido` : `ΔT = ${fmt(ajuste)} °C`, [x, -2.56, 0], {cor, tipo: 'valor'});
    const limite = massa * (fusao ? 334 : 418);
    geral.grafico({at: [1.67, 0.21, 0], largura: 3.35, altura: 3.04, x: [0, 100], y: [0, limite],
      pontos: [[0, 0], [100, limite]], cor, marcador: [ajuste, Q], titulo: 'Calor absorvido (kJ)'});
    rotulo(fusao ? 'Fusão (%)' : 'ΔT (°C)', [1.67, -1.84, 0], {tipo: 'nota'});
    rotulo(`Q = ${fmt(Q)} kJ`, [1.67, -2.53, 0], {cor, tipo: 'destaque'});
    api.caption(fusao
      ? `Q = ${fmt(Q)} kJ. A energia funde ${fmt(massa * fracao)} kg do gelo a 0 °C e pressão constante. O béquer e a amostra estão fora de escala física.`
      : `Q = ${fmt(Q)} kJ para elevar a temperatura de ${fmt(massa)} kg de água líquida em ${fmt(ajuste)} °C. A cor indica ΔT. O béquer e a amostra estão fora de escala física.`);
  });

  S.t_153 = cena('Curva de aquecimento da água', 11.05, -0.12, 0.13, (api, p, [T, estado, percentual]) => {
    const {geral, cores, fmt, rotulo} = api.kit;
    const massa = +p.mass;
    const Q = +p.Q;
    const fracao = percentual / 100;
    const fervendo = estado === 'Mistura de água e vapor';
    const gelo = fervendo ? 0 : 1 - fracao;
    const liquido = fervendo ? 1 - fracao : fracao;
    const vapor = fervendo ? fracao : 0;
    const x = -2.75;
    amostra(api, x, 0.76 + 0.31 * Math.cbrt(massa / 3), liquido, gelo, vapor, cores.agua);
    rotulo('Amostra de água', [x, 2.51, 0], {tipo: 'titulo'});
    rotulo(`T = ${fmt(T)} °C`, [x, -1.99, 0.3], {tipo: 'destaque', cor: cores.ciano});
    rotulo(estado, [x, -2.69, 0.3], {tipo: 'valor'});

    const fases = [[0, -20], [42 * massa, 0], [376 * massa, 0], [794 * massa, 100], [3050 * massa, 100]];
    const inicioVaporizacao = fases[3][0];
    const limiteQ = Math.max(1500, Math.ceil(inicioVaporizacao / 250) * 250 + 500);
    const tons = [cores.ciano, cores.roxo, cores.laranja, cores.azul];
    const series = fases.slice(0, -1).map(([q0, t0], i) => {
      const [q1, t1] = fases[i + 1];
      return {cor: tons[i], pontos: [[q0, t0], [Math.min(q1, limiteQ), t1]]};
    });
    const {grupo, sx, sy} = geral.grafico({at: [1.65, 0.18, 0], largura: 3.85, altura: 3.36,
      x: [0, limiteQ], y: [-30, 120],
      series, marcador: [Q, T], titulo: 'Temperatura (°C)'});
    const borda = sx(0);
    for (const temperatura of [0, 100]) {
      const y = sy(temperatura);
      api.line([[borda - 0.14, y, 0], [borda, y, 0]], cores.cinza, {parent: grupo});
      rotulo(`${fmt(temperatura)} °C`, [borda + 0.24, y - 0.13, 0], {parent: grupo, tipo: 'nota'});
    }
    api.line([[borda, sy(100), 0], [sx(inicioVaporizacao), sy(100), 0]], cores.cinza,
      {parent: grupo, dashed: true, opacity: 0.55});
    const meioFusao = (fases[1][0] + fases[2][0]) / 2;
    const meioVaporizacao = (inicioVaporizacao + Math.min(fases[4][0], limiteQ)) / 2;
    rotulo('Fusão', [Math.max(borda + 0.92, sx(meioFusao) + 0.22), sy(0) + 0.56, 0],
      {parent: grupo, cor: tons[1], tipo: 'valor'});
    rotulo('Vaporização', [sx(meioVaporizacao) - 0.29, sy(100) - 0.48, 0],
      {parent: grupo, cor: tons[3], tipo: 'valor'});
    rotulo('Q acumulado (kJ)', [1.65, -2.19, 0], {tipo: 'nota'});
    const transicao = fervendo ? ` ${fmt(percentual)}% vaporizado.`
      : estado === 'Mistura de gelo e água' ? ` ${fmt(percentual)}% fundido.` : '';
    api.caption(`O ponto amarelo marca ${fmt(Q)} kJ absorvidos por ${fmt(massa)} kg de água, inicialmente gelo a −20 °C, a 1 atm.${transicao} A amostra, o recipiente e o movimento das partículas estão fora de escala.`);
  });

  S.t_154 = cena('Condução e radiação térmica', 10.05, -0.17, 0.18, (api, p, [potencia, parametro]) => {
    const {geral, fis, cores, fmt, rotulo} = api.kit;
    const radiacao = p.mode === 'radiation';
    const T = +p.T;
    const A = +p.A;
    const lado = 3.16 * Math.sqrt(A / 2);
    const altura = 1.23 * lado;
    const profundidade = lado / 1.23;
    const centroY = 0.24;
    const material = +p.material;
    const quente = corTermica(api, (T - 20) / 180);
    const bordaQuente = radiacao ? -2.55 : -2.32;
    const bordaFria = radiacao ? 2.55 : 2.04;
    fis.bloco([bordaQuente - 0.14, centroY, 0], [0.28, altura, profundidade], quente, {opacity: 0.92});
    fis.bloco([bordaFria + 0.14, centroY, 0], [0.28, altura, profundidade], cores.azul, {opacity: 0.85});
    rotulo(radiacao ? 'Radiação' : 'Condução', [-0.32, 2.99, -0.26], {tipo: 'titulo'});
    rotulo(`${fmt(T)} °C`, [bordaQuente, centroY + altura / 2 + 0.64, 0], {cor: quente, tipo: 'valor'});
    rotulo(radiacao ? 'Ar · 20 °C' : 'Face · 20 °C', [bordaFria - 0.18, centroY + altura / 2 + 0.64, 0],
      {cor: cores.ciano, tipo: 'valor'});

    if (radiacao) {
      const emissao = ((T + 273.15) / 473.15) ** 4;
      const ambiente = (293.15 / 473.15) ** 4;
      for (const [a, b, y, cor, intensidade] of [
        [bordaQuente, bordaFria, centroY + altura * 0.32, cores.laranja, emissao],
        [bordaFria, bordaQuente, centroY - altura * 0.32, cores.ciano, ambiente]
      ]) {
        const curva = Array.from({length: 65}, (_, i) => {
          const f = i / 72;
          return [a + (b - a) * f, y + 0.08 * Math.sin(f * 12 * Math.PI), 0];
        });
        geral.fluxo(curva, {n: 3 + Math.round(19 * parametro * intensidade), cor,
          corLinha: cor, velocidade: 1.45, raio: 0.055});
        geral.seta(curva[64], [b, y, 0], cor, {raio: 0.033, ponta: 0.21});
      }
    } else {
      const n = 14;
      const w = (bordaFria - bordaQuente) / n;
      const fatias = Array.from({length: n}, (_, i) => ({p: [bordaQuente + w * (i + 0.5), centroY, 0],
        cor: corTermica(api, (T - 20) / 180 * (1 - (i + 0.5) / n))}));
      api.kit.instancias(new api.THREE.BoxGeometry(w * 0.98, altura, profundidade), cores.branco, fatias);
    }

    if (potencia > 0) {
      const maxPotencia = radiacao ? 2 * 5.670374419e-8 * (473.15 ** 4 - 293.15 ** 4) : 720000;
      const tamanho = 0.6 + 3.8 * Math.sqrt(potencia / maxPotencia);
      const ySeta = radiacao ? -1.52 : -0.82;
      const zSeta = radiacao ? 0.18 : profundidade / 2 + 0.15;
      geral.seta([-tamanho / 2, ySeta, zSeta], [tamanho / 2, ySeta, zSeta], cores.amarelo, {raio: 0.045, ponta: 0.25});
    }
    rotulo(`P líquida = ${fmt(potencia)} W`, [0, -2.05, 0.55], {cor: cores.amarelo, tipo: 'destaque'});
    rotulo(`A = ${fmt(A)} m²`, [-2.46, -3.04, 0.2]);
    rotulo(radiacao ? `ε = ${fmt(parametro)}` : `k = ${fmt(parametro)} W/(m·K)`, [2.00, -2.90, 0.2]);
    geral.barra([3.13, -1.18, 0.1], material, 100, cores.roxo, {altura: 1.78, raio: 0.09, rotulo: false});
    api.caption(radiacao
      ? 'A trilha laranja representa a emissão da superfície. A trilha ciano representa a radiação do ambiente que ela absorve. A seta amarela indica o saldo e a barra roxa indica a emissividade. Placas, ondas e setas fora de escala.'
      : 'A cor acompanha a queda de temperatura pela placa de 5 cm em regime estacionário. A seta amarela indica a transferência líquida e a barra roxa indica a condutividade. Placa e comprimento da seta fora de escala.');
  });

  S.t_155 = cena('Transformações de um gás ideal', 10.75, 0, 0.10, (api, p, [P2, T2, V2, W]) => {
    const {fis, geral, cores, fmt, rotulo} = api.kit;
    const T1 = +p.T1;
    const V1 = +p.V1;
    const isoT = p.mode === 'isotherm';
    const isoV = p.mode === 'isochor';
    const P1 = isoT ? P2 * V2 / V1 : isoV ? P2 * T1 / T2 : P2;
    const nome = isoT ? 'Isotérmica' : isoV ? 'Isocórica' : 'Isobárica';
    const fundo = -1.43;
    const alturaMaxima = 2.95;
    const alturaPorLitro = alturaMaxima / Math.max(15, V1, V2);
    for (const [x, volume, T, pressao, nomeEstado] of [[-3.22, V1, T1, P1, 'Inicial'], [-1.1, V2, T2, P2, 'Final']]) {
      const altura = alturaPorLitro * volume;
      const topo = fundo + altura;
      const cor = corTermica(api, (T - 100) / 900);
      fis.gas({at: [x, fundo + altura / 2, 0], n: 64, caixa: [1.48, altura, 1.36],
        temperatura: T, raio: 0.061, cor, escalaVel: 1.45});
      fis.bloco([x, fundo - 0.085, 0], [1.56, 0.17, 1.44], cores.cinza);
      fis.bloco([x, topo + 0.06, 0], [1.53, 0.12, 1.41], cores.cinza);
      api.stick([x, topo + 0.12, 0], [x, topo + 0.49, 0], 0.085, cores.cinza);
      for (const lateral of [-0.74, 0.74]) {
        api.stick([x + lateral, fundo, -0.66], [x + lateral, fundo + alturaMaxima + 0.29, -0.66], 0.029, cores.cinza);
      }
      rotulo(nomeEstado, [x, 2.49, 0], {tipo: 'titulo'});
      rotulo(`${fmt(volume)} L`, [x, -1.82, 0], {tipo: 'valor'});
      rotulo(`${fmt(pressao, 1)} kPa`, [x, -2.51, 0],
        {cor: cores.ciano, tipo: nomeEstado === 'Final' ? 'destaque' : 'valor'});
    }
    const maxV = Math.ceil(Math.max(V1, V2) / 5) * 5;
    const maxP = Math.ceil(Math.max(P1, P2) / 50) * 50;
    const pontos = Array.from({length: 33}, (_, i) => {
      const s = i / 32;
      const v = V1 + s * (V2 - V1);
      return [v, isoT ? P1 * V1 / v : P1 + s * (P2 - P1)];
    });
    const grafico = geral.grafico({at: [2.06, 0.20, 0], largura: 2.88, altura: 3.00,
      x: [0, maxV], y: [0, maxP], pontos, cor: cores.ciano, marcador: [V2, P2]});
    rotulo('Pressão (kPa)', [2.16, 2.45, 0], {tipo: 'titulo'});
    if (W !== 0) {
      const vertices = [];
      const y0 = grafico.sy(0);
      for (let i = 1; i < pontos.length; i++) {
        const [va, pa] = pontos[i - 1];
        const [vb, pb] = pontos[i];
        const a = [grafico.sx(va), grafico.sy(pa), 0];
        const b = [grafico.sx(vb), grafico.sy(pb), 0];
        const baseA = [a[0], y0, 0];
        const baseB = [b[0], y0, 0];
        vertices.push(...baseA, ...a, ...b, ...baseA, ...b, ...baseB);
      }
      const area = new api.THREE.BufferGeometry();
      area.setAttribute('position', new api.THREE.Float32BufferAttribute(vertices, 3));
      api.solid(area, W > 0 ? cores.verde : cores.laranja,
        {parent: grafico.grupo, opacity: 0.34, edges: false, mat: {basic: true}});
    }
    if (V1 !== V2 || Math.abs(P1 - P2) > 1e-8) {
      api.circle(0.095, cores.ciano, {at: [grafico.sx(V1), grafico.sy(P1), 0.05],
        rot: [Math.PI / 2, 0, 0], parent: grafico.grupo, n: 24});
    }
    rotulo('Volume (L)', [2.06, -1.99, 0], {tipo: 'nota'});
    rotulo(`W = ${fmt(W)} J`, [2.06, -2.61, 0], {cor: cores.amarelo, tipo: 'destaque'});
    api.caption(`${nome} de 1 mol de gás ideal, de ${fmt(T1)} K a ${fmt(T2)} K. A altura do gás sob cada êmbolo é proporcional ao volume. No gráfico, o anel ciano marca o início e o ponto amarelo marca o fim. A área sombreada dá o módulo de W. Êmbolos e partículas fora de escala.`);
  });
})();
