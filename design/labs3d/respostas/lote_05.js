/* lote 05: Física, Dinâmica */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D;
  const VOLTA = 2 * Math.PI;

  // Resolve M = E − e sen E. A função é crescente em toda a faixa do lab.
  function anomaliaExcentrica(media, e) {
    const m = ((media % VOLTA) + VOLTA) % VOLTA;
    let inicio = 0;
    let fim = VOLTA;
    for (let i = 0; i < 32; i++) {
      const meio = (inicio + fim) / 2;
      if (meio - e * Math.sin(meio) < m) inicio = meio;
      else fim = meio;
    }
    return (inicio + fim) / 2;
  }

  S.t_138 = {
    title: 'Gravitação e leis de Kepler',
    distance: 13.9,
    yaw: -0.12,
    pitch: 0.88,
    spin: false,
    build: api => ({
      update(p, r) {
        const {fis, geral, cores, v, fmt, anima, rotulo} = api.kit;
        const [distancia, rapidez, periodo, taxaArea, forca] = r.metrics.map(m => +m.value);
        const e = +p.ecc;
        const theta = +p.theta * Math.PI / 180;
        const a = 2.65 * (+p.a / 7) ** 0.21;
        const foco = [a * e, 0, 0];
        const centro = [0, 0, 0];
        const {b} = fis.orbita({a, e, at: foco, corpo: false, cor: cores.roxo});
        api.frame(Math.max(13.9, 3.45 * (b + 1.35)));
        const ponto = E => [a * Math.cos(E), 0, b * Math.sin(E)];
        const posicaoNoTempo = m => ponto(anomaliaExcentrica(m, e));

        // Cada setor cobre T/16, centrado em uma das extremidades do eixo maior.
        const setor = (media, cor) => {
          const arco = Array.from({length: 49}, (_, i) => posicaoNoTempo(media + (i / 48 - 0.5) * VOLTA / 16));
          const vertices = [];
          for (let i = 1; i < arco.length; i++) vertices.push(...foco, ...arco[i - 1], ...arco[i]);
          const geo = new api.THREE.BufferGeometry();
          geo.setAttribute('position', new api.THREE.Float32BufferAttribute(vertices, 3));
          api.solid(geo, cor, {edges: false, opacity: 0.24, mat: {basic: true}});
          api.line([foco, ...arco, foco], cor, {opacity: 0.78});
        };
        setor(0, cores.laranja);
        setor(Math.PI, cores.verde);

        api.line([[-a, 0, 0], [a, 0, 0]], cores.cinza, {dashed: true, opacity: 0.58});
        api.ball(centro, 0.055, cores.cinza, {seg: 12});
        fis.planeta(foco, 0.13 + 0.15 * Math.cbrt(+p.M / 10), cores.amarelo);
        rotulo('Órbita', [-2.23, 2.04, -b - 1.27], {tipo: 'titulo'});
        rotulo('Foco', [Math.min(foco[0], 0.74) - 0.35, 1.11, 0.20], {cor: cores.amarelo, tipo: 'valor'});
        geral.medida([0, 0, b + 0.26], [a, 0, b + 0.26],
          `a = ${fmt(+p.a)} × 10⁶ m`, {cor: cores.cinza, normal: [0, 0, 1]});
        rotulo(e === 0 ? 'θ = 0°' : 'Periastro', [a + 0.10, 0, -b - 0.11], {cor: cores.laranja, tipo: 'valor'});
        rotulo(e === 0 ? 'θ = 180°' : 'Apoastro', [-a + 0.27, 0, 1.11], {cor: cores.verde, tipo: 'valor'});
        rotulo(`T = ${fmt(periodo)} h`, [-1.70, 0, b + 0.72], {cor: cores.roxo, tipo: 'destaque'});
        rotulo(`dA/dt = ${fmt(taxaArea / 1e9, 3)} × 10⁹ m²/s`, [-0.45, 0.16, -b - 1.50],
          {cor: cores.ciano, tipo: 'destaque'});

        const raio = distancia / +p.a * a;
        const radial = [Math.cos(theta), 0, Math.sin(theta)];
        const selecao = v.add(foco, v.mul(radial, raio));
        const origemVetores = v.add(selecao, [0, 0.09, 0]);
        api.line([foco, selecao], cores.cinza, {dashed: true});
        api.circle(0.21, cores.ciano, {at: selecao});

        const tangente = v.unit([-Math.sin(theta), 0, e + Math.cos(theta)]);
        const compRapidez = 0.73 * Math.log1p(rapidez / 2);
        const compForca = Math.min(raio * 0.72, 0.16 + 0.22 * Math.log1p(forca / 10));
        geral.vetor(origemVetores, v.mul(tangente, compRapidez), cores.ciano, {rotulo: false, raio: 0.031});
        geral.seta(origemVetores, v.sub(origemVetores, v.mul(radial, compForca)), cores.vermelho,
          {raio: 0.026, ponta: 0.23});

        const E0 = Math.atan2(Math.sqrt(1 - e * e) * Math.sin(theta), e + Math.cos(theta));
        const mediaInicial = E0 - e * Math.sin(E0);
        const segundosNaCena = 5 * Math.cbrt(periodo);
        const satelite = fis.planeta(selecao, 0.135, cores.azul);
        anima(t => satelite.position.set(...posicaoNoTempo(mediaInicial + VOLTA * t / segundosNaCena)));

        api.caption(`O corpo no foco tem massa M = ${fmt(+p.M)} × 10²⁴ kg. `
          + `No anel ciano (θ = ${fmt(+p.theta)}°, e = ${fmt(e)}), r = ${fmt(distancia)} × 10⁶ m. `
          + `A seta ciano mostra v = ${fmt(rapidez)} km/s e a vermelha mostra a força de ${fmt(forca)} N em direção ao foco. `
          + `T = ${fmt(periodo)} h e a área varrida por segundo é ${fmt(taxaArea / 1e9, 3)} × 10⁹ m²/s. `
          + 'Tamanhos dos corpos, ampliação das distâncias, vetores e tempo de exibição fora de escala.');
      }
    })
  };

  S.t_139 = {
    title: 'Alavanca em equilíbrio e torques',
    distance: 12.3,
    yaw: -0.12,
    pitch: 0.16,
    spin: false,
    build: api => ({
      update(p, r) {
        const {fis, geral, cores, fmt, rotulo} = api.kit;
        const [forcaDireita, torque, reacao] = r.metrics.map(m => +m.value);
        const forcaEsquerda = +p.F;
        const x1 = -1.65 * +p.d1;
        const x2 = 1.65 * +p.d2;
        const frente = 0.54;

        fis.bloco([0, 0, 0], [7.25, 0.26, 0.94], cores.cinza);
        fis.bloco([0, -1.83, 0], [1.9, 0.21, 1.45], cores.cinza);
        const apoio = new api.THREE.Shape();
        apoio.moveTo(-0.71, -1.73);
        apoio.lineTo(0.71, -1.73);
        apoio.lineTo(0, -0.08);
        apoio.closePath();
        api.solid(new api.THREE.ExtrudeGeometry(apoio, {depth: 0.88, bevelEnabled: false}), cores.roxo,
          {at: [0, 0, -0.44], opacity: 1, edges: false});
        api.stick([0, 0, -0.57], [0, 0, 0.85], 0.115, cores.roxo);
        api.line([[0, 0, -1.22], [0, 0, 1.44]], cores.roxo, {dashed: true});

        for (const [x, d, indice, cor] of [[x1, +p.d1, '₁', cores.laranja], [x2, +p.d2, '₂', cores.ciano]]) {
          api.ball([x, 0, frente], 0.075, cor, {seg: 12});
          api.line([[x, 0.04, frente], [x, 0.46, frente]], cor, {dashed: true, dash: 0.09, gap: 0.05});
          geral.medida([0, 0.46, frente], [x, 0.46, frente], null, {cor, tique: 0.09});
          rotulo(`d${indice} = ${fmt(d)} m`, [Math.sign(x) * Math.max(1.65, Math.abs(x) / 2), 0.83, frente], {cor, tipo: 'valor'});
        }

        // Escala comum e comprimida para manter legíveis forças de até 4.200 N.
        const comprimento = F => 0.61 * Math.log1p(F / 30);
        const desenharCarga = (x, F, nome, cor) => {
          const ponta = -0.06 - comprimento(F);
          if (F > 0) geral.seta([x, -0.06, frente], [x, ponta, frente], cor, {raio: 0.043});
          const lado = Math.sign(x);
          rotulo(`${nome} = ${fmt(F)} N`, [lado * 2.75, -3.42, frente],
            {cor, tipo: lado > 0 ? 'destaque' : 'valor'});
        };
        desenharCarga(x1, forcaEsquerda, 'F₁', cores.laranja);
        desenharCarga(x2, forcaDireita, 'F₂', cores.ciano);
        const topo = 0.13 + comprimento(reacao);
        if (reacao > 0) geral.seta([0, 0.13, frente], [0, topo, frente], cores.verde, {raio: 0.043});
        rotulo(`R = ${fmt(reacao)} N`, [0, Math.max(1.67, topo + 0.40), frente], {cor: cores.verde});
        rotulo('Alavanca', [-2.65, 2.60, 0], {tipo: 'titulo'});
        rotulo(`|τ₁| = |τ₂| = ${fmt(torque)} N·m`, [0, -2.47, 0], {cor: cores.amarelo, tipo: 'destaque'});

        if (torque > 0) {
          const raio = 0.46 + 0.78 * Math.sqrt(torque / 400);
          const desenharTorque = (inicio, sentido, cor) => {
            const pontos = Array.from({length: 25}, (_, i) => {
              const ang = inicio + sentido * i / 24 * 1.55;
              return [raio * Math.cos(ang), raio * Math.sin(ang), 1.02];
            });
            const fim = pontos[24];
            const angFinal = inicio + sentido * 1.55;
            api.line(pontos, cor, {opacity: 0.9});
            geral.seta(fim, [fim[0] - sentido * 0.23 * Math.sin(angFinal),
              fim[1] + sentido * 0.23 * Math.cos(angFinal), fim[2]], cor, {raio: 0.026, ponta: 0.13});
          };
          desenharTorque(2.24, 1, cores.laranja);
          desenharTorque(0.90, -1, cores.ciano);
        }

        api.caption(`Na barra sem massa, F₁d₁ e F₂d₂ valem ${fmt(torque)} N·m cada. Os torques têm sentidos opostos `
          + `quando há carga. A reação de ${fmt(reacao)} N passa pelo eixo e equilibra as duas forças verticais. `
          + 'Braços na mesma escala entre si. Espessuras, setas e raios dos arcos fora de escala.');
      }
    })
  };
})();
