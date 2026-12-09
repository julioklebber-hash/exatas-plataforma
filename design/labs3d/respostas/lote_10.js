/* Lote 10 — Física, óptica geométrica. */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D;
  const DEG = Math.PI / 180;
  const YZ = [0, 0, Math.PI / 2];

  function disco(api, x, raio, cor, opacidade) {
    const geo = new api.THREE.CircleGeometry(raio, 64);
    geo.rotateY(Math.PI / 2);
    api.solid(geo, cor, {at: [x, 0, 0], edges: false, opacity: opacidade, mat: {basic: true}});
  }

  function anel(api, x, interno, externo, cor, opacidade) {
    const geo = new api.THREE.RingGeometry(interno, externo, 64);
    geo.rotateY(Math.PI / 2);
    api.solid(geo, cor, {at: [x, 0, 0], edges: false, opacity: opacidade, mat: {basic: true}});
  }

  function tracejo(api, pontos, cor) {
    api.line(pontos, cor, {dashed: true, dash: 0.13, gap: 0.09, opacity: 0.85});
  }

  function raioComSentido(api, de, para, cor, opacidade = 1) {
    const {fis, geral, v} = api.kit;
    fis.raio([de, para], cor, {opacity: opacidade});
    geral.seta(v.lerp(de, para, 0.48), v.lerp(de, para, 0.59), cor,
      {raio: 0.024, ponta: 0.17, opacity: opacidade});
  }

  // Os kits ópticos ainda desenham rótulos e eixos próprios mesmo com rotulos: false.
  function elementoOptico(api, tipo, opcoes) {
    const rotular = api.label;
    api.label = () => {};
    try {
      const grupo = api.kit.fis[tipo](opcoes);
      const eixo = grupo.children.find(obj => obj.isLine && obj.material.isLineDashedMaterial);
      if (eixo) eixo.visible = false;
      return grupo;
    } finally {
      api.label = rotular;
    }
  }

  S.t_157 = {
    title: 'Sombra e penumbra',
    distance: 11, yaw: 0.50, pitch: 0.15, spin: false,
    build: api => ({
      update(p, r) {
        const {fis, geral, cores, fmt, rotulo} = api.kit;
        const [sombra, externo, penumbra] = r.metrics.map(m => m.value);
        const fonte = -4.35;
        const tela = 4.05;
        const obstaculo = fonte + (tela - fonte) * (+p.d / (+p.d + +p.L));
        // Uma escala para as distâncias axiais e outra para todos os raios.
        const radial = 0.25 / (1 + +p.L / +p.d);
        const rf = +p.src * radial, ro = +p.obj * radial;
        const rs = sombra * radial, re = externo * radial;
        const raioTela = Math.max(1.47, re + 0.23);
        api.line([[fonte, 0, 0], [tela, 0, 0]], cores.cinza, {dashed: true, opacity: 0.55});

        if (rf > 0) {
          disco(api, fonte, rf, cores.amarelo, 0.92);
          api.circle(rf, cores.amarelo, {at: [fonte, 0, 0], rot: YZ});
        } else api.ball([fonte, 0, 0], 0.075, cores.amarelo, {glow: 0xffc849});
        disco(api, obstaculo, ro, cores.grafite, 1);
        api.circle(ro, cores.cinza, {at: [obstaculo, 0, 0], rot: YZ});
        disco(api, tela + 0.025, raioTela, cores.cinza, 0.31);
        api.circle(raioTela, cores.cinza, {at: [tela, 0, 0], rot: YZ});
        if (re > rs) {
          anel(api, tela, rs, re, cores.roxo, 0.84);
          api.circle(re, cores.laranja, {at: [tela - 0.012, 0, 0], rot: YZ});
        }
        if (rs > 0) disco(api, tela - 0.014, rs, cores.grafite, 1);

        for (const lado of [-1, 1]) {
          fis.raio([[fonte, -lado * rf, 0], [obstaculo, lado * ro, 0], [tela, lado * re, 0]], cores.laranja);
          // O limite interno continua após cruzar o eixo quando a umbra termina.
          if (rf > 0) {
            const limite = ro + (ro - rf) * (+p.L / +p.d);
            fis.raio([[fonte, lado * rf, 0], [obstaculo, lado * ro, 0], [tela, lado * limite, 0]], cores.amarelo);
          }
        }
        rotulo(rf ? `Fonte · ${fmt(+p.src)} cm` : 'Fonte pontual', [fonte + 1.1, -Math.max(0.76, rf + 0.44), 0],
          {cor: cores.amarelo, tipo: 'titulo'});
        const xObstaculo = Math.min(1.35, obstaculo);
        rotulo(`Obstáculo · ${fmt(+p.obj)} cm`, [xObstaculo, ro + 0.65, 0], {cor: cores.cinza, tipo: 'titulo'});
        rotulo('Tela', [tela, raioTela + 0.73, 0], {tipo: 'titulo'});
        const yResultados = -raioTela - 0.19;
        rotulo(`Raio da sombra: ${fmt(sombra)} cm`, [tela - 0.72, yResultados, 0],
          {cor: cores.cinza, tipo: 'destaque'});
        const raioExtra = raioTela - 1.47;
        const separacao = 0.8 + 0.31 * raioExtra;
        rotulo(`Penumbra radial: ${fmt(penumbra)} cm`, [tela - 0.72, yResultados - separacao, 0],
          {cor: cores.roxo, tipo: 'destaque'});
        const yCotas = Math.max(ro + 1.11, raioTela + 0.14);
        for (const [a, b, letra, distancia] of [[fonte, obstaculo, 'd', +p.d], [obstaculo, tela, 'L', +p.L]]) {
          geral.medida([a, yCotas, 0], [b, yCotas, 0], null);
          const meio = (a + b) / 2;
          const xCota = letra === 'd' ? api.kit.clamp(meio - 0.34 * raioExtra, -2.9, -0.93) :
            Math.min(1.1, meio - 0.9 * raioExtra);
          rotulo(`${letra} = ${fmt(distancia)} cm`, [xCota, yCotas + 0.27, 0], {tipo: 'nota'});
        }
        api.frame(11 + 3.35 * raioExtra);
        api.caption(`Na tela, o raio da sombra completa é ${fmt(sombra)} cm e o limite externo fica a ${fmt(externo)} cm do eixo. `
          + `A faixa de penumbra mede ${fmt(penumbra)} cm na direção radial. `
          + (rf === 0 ? 'Com fonte pontual, os limites coincidem. ' : sombra > 0 ?
            'Os raios amarelos delimitam a sombra completa. ' : 'A sombra completa termina antes da tela ou em seu centro. ')
          + 'Distâncias axiais e radiais em escalas distintas.');
      }
    })
  };

  S.t_158 = {
    title: 'Reflexão e imagem no espelho plano',
    distance: 10.25, yaw: -0.16, pitch: 0.08, spin: false,
    build: api => ({
      update(p, r) {
        const {geral, cores, fmt, rotulo} = api.kit;
        const [refletido, imagem, separacao] = r.metrics.map(m => m.value);
        const x = 0.46 * +p.distance;
        const i = +p.theta * DEG, j = refletido * DEG;
        const ponto = [0, -0.55, 0];
        const de = [-Math.cos(i), -Math.sin(i), 0], para = [-Math.cos(j), Math.sin(j), 0];
        const alcance = Math.min(4.3, 1.61 / Math.max(0.01, Math.sin(i)));
        const deslocar = v => [v[0] * alcance, ponto[1] + v[1] * alcance, 0];
        elementoOptico(api, 'espelho', {tipo: 'plano', at: ponto, altura: 3.8});
        api.solid(new api.THREE.BoxGeometry(0.065, 4.35, 2.15), cores.vidro,
          {at: [0.045, 0, 0], opacity: 0.26, edgeColor: cores.ciano});
        tracejo(api, [[-4.28, ponto[1], 0], [2.55, ponto[1], 0]], cores.cinza);
        raioComSentido(api, deslocar(de), ponto, cores.laranja);
        raioComSentido(api, ponto, i === 0 ? [-2.95, ponto[1], 0] : deslocar(para), cores.ciano);
        geral.angulo(ponto, [-1, 0, 0], de, 1.04, false, {cor: cores.laranja});
        geral.angulo(ponto, [-1, 0, 0], para, 1.04, false, {cor: cores.ciano});
        rotulo(`i = ${fmt(+p.theta)}°`, [-2.45, -2.09, 0.28], {cor: cores.laranja, tipo: 'valor'});
        rotulo(`r = ${fmt(refletido)}°`, [-2.35, 1.09, 0.28], {cor: cores.ciano, tipo: 'destaque'});
        rotulo('Normal', [1.75, -0.9, 0], {cor: cores.cinza, tipo: 'valor'});
        rotulo('Espelho plano', [0, -2.54, 0.42], {cor: cores.cinza, tipo: 'titulo'});

        tracejo(api, [[-x, 1.37, 0], [x, 1.37, 0]], cores.cinza);
        geral.seta([-x, 1.37, 0], [-x, 2.07, 0], cores.laranja, {raio: 0.056, ponta: 0.21});
        geral.seta([x, 1.37, 0], [x, 2.07, 0], cores.roxo, {raio: 0.056, ponta: 0.21, opacity: 0.7});
        const xRotulo = Math.min(3.08, Math.max(1.31, x));
        rotulo('Objeto', [-xRotulo, 2.38, 0], {cor: cores.laranja, tipo: 'valor'});
        rotulo('Imagem virtual', [xRotulo, 2.38, 0], {cor: cores.roxo, tipo: 'valor'});
        rotulo(`p′ = ${fmt(imagem).replace('-', '−')} m`, [xRotulo, 0.85, 0], {cor: cores.roxo, tipo: 'destaque'});
        api.caption(`No raio de teste, incidência e reflexão medem ${fmt(refletido)}° com a normal. `
          + `As duas setas têm a mesma altura e ficam a ${fmt(+p.distance)} m do espelho, em lados opostos (p′ = ${fmt(imagem)} m). `
          + `Entre elas há ${fmt(separacao)} m. Alturas, espessura do espelho e comprimento do raio de teste fora de escala.`);
      }
    })
  };

  // Traça um raio no plano paraxial até a borda útil do diagrama.
  function fimRaio(x0, y0, rumo, inclinacao, limiteX, limiteY, ate = limiteX) {
    const limiteVertical = inclinacao === 0 ? limiteX :
      Math.max(0, ((inclinacao > 0 ? limiteY : -limiteY) - y0) / inclinacao);
    const d = Math.min(limiteX, limiteVertical, ate);
    return [x0 + rumo * d, y0 + inclinacao * d, 0];
  }

  function cenaParaxial(espelho) {
    return api => ({
      update(p, r) {
        const {fis, geral, cores, fmt, rotulo} = api.kit;
        const [q, aumento, natureza, vergencia] = r.metrics.map(m => m.value);
        const finita = Number.isFinite(q);
        const positiva = p.type === 'conv';
        const rumo = espelho ? -1 : 1;
        const base = Math.max(+p.p, 2 * +p.f);
        const escala = 4.45 / Math.max(base, finita ? Math.min(Math.abs(q), 1.65 * base) : 0);
        const dist = +p.p * escala;
        const f = (positiva ? 1 : -1) * +p.f * escala;
        const qi = finita ? q * escala : 0;
        const visivel = finita && Math.abs(qi) <= 4.46;
        const altura = Math.min(0.93, 0.35 * dist + 0.17, visivel ? 1.62 / Math.max(1, Math.abs(aumento)) : 0.93);
        const nome = espelho ? (positiva ? 'Espelho côncavo' : 'Espelho convexo') :
          (positiva ? 'Lente convergente' : 'Lente divergente');

        if (espelho) {
          const R = 2 * Math.abs(f);
          const abertura = Math.min(1.31, 0.85 * R);
          const escalaKit = Math.min(1, R);
          const perfil = elementoOptico(api, 'espelho', {tipo: positiva ? 'concavo' : 'convexo',
            raioCurvatura: R / escalaKit, altura: 2 * abertura / escalaKit});
          perfil.scale.setScalar(escalaKit);
          // O kit põe F e C no eixo. Compense apenas o tamanho dos marcadores.
          for (const ponto of perfil.children) {
            if (ponto.isMesh && ponto.geometry.type === 'SphereGeometry') ponto.scale.setScalar(1 / escalaKit);
          }
          const calota = new api.THREE.SphereGeometry(R, 44, 16, 0, 2 * Math.PI, 0, Math.asin(abertura / R));
          calota.rotateZ(positiva ? -Math.PI / 2 : Math.PI / 2);
          api.solid(calota, cores.vidro, {at: [positiva ? -R : R, 0, 0], edges: false, opacity: 0.30});
        } else {
          elementoOptico(api, 'lente', {tipo: positiva ? 'convergente' : 'divergente', focal: f, altura: 2.65,
            espessura: 0.43, focos: false});
        }
        tracejo(api, [[-5.35, 0, 0], [5.35, 0, 0]], cores.cinza);
        const pontos = [[rumo * f, espelho ? 'F' : 'F′', cores.amarelo]];
        if (!espelho) pontos.push([-f, 'F', cores.amarelo]);
        if (espelho) pontos.push([2 * rumo * f, 'C', cores.amarelo]);
        for (const [x, letra, cor] of pontos) {
          if (!espelho) api.ball([x, 0, 0], 0.065, cor, {seg: 12});
          const afastado = letra === 'C' || (letra === 'F′' && Math.abs(f) < 0.55);
          const y = afastado ? -1.04 : -0.32;
          if (afastado) api.line([[x, -0.1, 0], [x, y + 0.18, 0]], cor, {opacity: 0.55});
          rotulo(letra, [x, y, 0.06], {cor, tipo: 'valor'});
        }
        rotulo(nome, [0, 3.36, 0], {cor: cores.ciano, tipo: 'titulo'});
        rotulo('Objeto', [Math.max(-4.18, -dist - 0.18), altura + 0.33, 0.15], {cor: cores.laranja, tipo: 'valor'});
        geral.seta([-dist, 0, 0], [-dist, altura, 0], cores.laranja, {raio: 0.047, ponta: 0.22});

        // Raio paralelo e raio no vértice (ou no centro óptico da lente).
        const topo = [-dist, altura, 0];
        const xi = rumo * qi;
        for (const [y, cor] of [[altura, cores.amarelo], [0, cores.ciano]]) {
          const encontro = [0, y, 0];
          const inclinacao = y === 0 ? -altura / dist : -altura / f;
          const fim = fimRaio(0, y, rumo, inclinacao, 5.33, 2.05);
          if (visivel && q > 0) {
            fis.raio([topo, encontro, [xi, altura * aumento, 0], fim], cor);
          } else {
            fis.raio([topo, encontro, fim], cor);
          }
          if (finita && q < 0) {
            const tras = fimRaio(0, y, -rumo, -inclinacao, 5.33, 2.05, Math.abs(qi));
            tracejo(api, [encontro, tras], cor);
          }
        }
        const resultado = finita ? `p′ = ${fmt(q, 2).replace('-', '−')} cm · A = ${fmt(aumento, 2).replace('-', '−')}` :
          'Imagem no infinito';
        if (visivel) {
          const y = altura * aumento;
          geral.seta([xi, 0, 0], [xi, y, 0], cores.verde, {raio: 0.038, ponta: 0.21, opacity: q > 0 ? 1 : 0.66});
          api.ball([xi, y, 0], 0.047, cores.verde, {seg: 12});
          const xTexto = api.kit.clamp(xi, -2.73, 2.73);
          const yTexto = q > 0 ? -1.94 : Math.max(1.88, y + 0.31);
          const lado = q > 0 ? -1 : 1;
          api.line([[xi, y + lado * 0.1, 0.03], [xTexto, yTexto - lado * 0.24, 0.08]],
            cores.verde, {opacity: 0.48});
          rotulo(q > 0 ? 'Imagem real' : 'Imagem virtual', [xTexto, yTexto, 0.1],
            {cor: cores.verde, tipo: 'valor'});
          rotulo(resultado, [xTexto, yTexto + lado * 0.73, 0.1],
            {cor: cores.verde, tipo: 'destaque'});
        } else {
          const xTexto = finita && q < 0 ? -rumo * 2.72 : rumo * 2.72;
          rotulo(finita ? 'Imagem além do quadro' : 'Raios paralelos',
            [xTexto, -1.98, 0], {cor: cores.verde, tipo: 'valor'});
          rotulo(resultado, [xTexto, -2.72, 0], {cor: cores.verde, tipo: 'destaque'});
        }
        const detalhe = finita ? `${natureza}. p′ = ${fmt(q, 2)} cm e A = ${fmt(aumento, 2)}.` :
          'O objeto está no foco. Os raios emergem paralelos e a imagem fica no infinito.';
        const adicional = espelho ? `R = ${fmt(2 * +p.f)} cm.` : `V = ${fmt(vergencia, 2)} di.`;
        api.caption(`p = ${fmt(+p.p)} cm, f = ${fmt(positiva ? +p.f : -p.f)} cm. ${adicional} ${detalhe} `
          + (finita && !visivel ? 'Prolongue os raios além do quadro para localizar a imagem. ' : '')
          + 'Construção paraxial no plano do elemento. Abertura, espessura e altura do objeto fora de escala.');
      }
    });
  }

  S.t_159 = {title: 'Imagens em espelhos esféricos', distance: 11, yaw: -0.15, pitch: 0.08,
    spin: false, build: cenaParaxial(true)};

  S.t_160 = {
    title: 'Refração e reflexão total interna',
    distance: 10.65, yaw: -0.13, pitch: 0.14, spin: false,
    build: api => ({
      update(p, r) {
        const {geral, cores, fmt, rotulo} = api.kit;
        const [refratado, critico, velocidade] = r.metrics.map(m => m.value);
        const total = !Number.isFinite(refratado);
        const i = +p.theta * DEG;
        const ponto = [0, 0, 0];
        const normal1 = [0, 1, 0], normal2 = [0, -1, 0];
        const de = [-Math.sin(i), Math.cos(i), 0];
        const refletido = [Math.sin(i), Math.cos(i), 0];
        const raio = (d, t = 1) => {
          const alcance = Math.min(3.9 / Math.max(0.01, Math.abs(d[0])),
            2.25 / Math.max(0.01, Math.abs(d[1])));
          return [d[0] * alcance * t, d[1] * alcance * t, 0];
        };

        for (const [sinal, n, cor] of [[1, +p.n1, cores.roxo], [-1, +p.n2, cores.azul]]) {
          api.solid(new api.THREE.BoxGeometry(9.15, 2.65, 2.2), cor,
            {at: [0, sinal * 1.325, 0], opacity: 0.06 + 0.06 * (n - 1), edges: false});
          const meio = sinal > 0 ? '1 · n₁' : '2 · n₂';
          rotulo(`Meio ${meio} = ${fmt(n, 2)}`, [sinal > 0 ? -2.95 : 2.83, sinal * 1.79, 0.43],
            {cor, tipo: 'titulo'});
          // Marcas igualmente espaçadas em cada régua mostram λ ∝ 1/n.
          const z = 1.14, y = sinal * 1.26, x0 = sinal > 0 ? 2.05 : -4.1;
          const marcas = Array.from({length: Math.floor(2.05 * n / 0.66) + 1}, (_, j) => {
            const x = x0 + j * 0.66 / n;
            return [[x, y - 0.105, z], [x, y + 0.105, z]];
          });
          api.kit.segmentos(marcas, cor);
          rotulo(sinal > 0 ? 'Passos de λ₁' : 'Passos de λ₂', [x0 + 1.04, y + sinal * 0.31, z],
            {cor, tipo: 'nota'});
        }
        api.solid(new api.THREE.BoxGeometry(9.15, 0.014, 2.2), cores.cinza, {opacity: 0.22, edgeColor: cores.cinza});
        tracejo(api, [[0, -2.36, 0], [0, 2.36, 0]], cores.cinza);
        raioComSentido(api, raio(de), ponto, cores.laranja);
        geral.angulo(ponto, normal1, de, 0.77, false, {cor: cores.laranja});
        rotulo('Normal', [0, 2.81, 0.06], {cor: cores.cinza, tipo: 'valor'});
        rotulo(`θ₁ = ${fmt(+p.theta)}°`, [-1.68, 2.72, 0.14], {cor: cores.laranja, tipo: 'valor'});
        rotulo('Interface', [-3.57, 0.26, 0.61], {cor: cores.cinza, tipo: 'titulo'});

        if (total || +p.n1 !== +p.n2) {
          raioComSentido(api, ponto, raio(refletido, total ? 1 : 0.66), total ? cores.amarelo : cores.cinza,
            total ? 1 : 0.55);
        }
        if (total) {
          geral.angulo(ponto, normal1, refletido, 0.77, false, {cor: cores.amarelo});
          rotulo('Reflexão total', [2.5, 2.52, 0.14], {cor: cores.amarelo, tipo: 'valor'});
          rotulo(`θc = ${fmt(critico, 2)}°`, [-1.67, -0.4, 0.3], {cor: cores.amarelo, tipo: 'destaque'});
        } else {
          const t = refratado * DEG;
          const transmitido = [Math.sin(t), -Math.cos(t), 0];
          raioComSentido(api, ponto, raio(transmitido), cores.ciano);
          geral.angulo(ponto, normal2, transmitido, 0.77, false, {cor: cores.ciano});
          rotulo(`θ₂ = ${fmt(refratado, 2)}°`, [-1.67, -0.4, 0.3], {cor: cores.ciano, tipo: 'destaque'});
        }
        const limite = Number.isFinite(critico) ? `Ângulo crítico de ${fmt(critico, 2)}°.` :
          'Nesse sentido de incidência, o ângulo crítico é indefinido.';
        api.caption((total ? 'Acima do ângulo crítico, toda a luz retorna ao meio incidente.' :
          `A luz transmitida faz ${fmt(refratado, 2)}° com a normal. A intensidade das setas é ilustrativa.`)
          + ` ${limite} A frequência se conserva. No meio 2, v = ${fmt(velocidade / 1e8, 3)} × 10⁸ m/s.`);
      }
    })
  };

  S.t_161 = {title: 'Imagens em lentes esféricas', distance: 11, yaw: -0.15, pitch: 0.08,
    spin: false, build: cenaParaxial(false)};

  S.t_162 = {
    title: 'Correção da miopia e lupa',
    distance: 11.3, yaw: -0.11, pitch: 0.08, spin: false,
    build: api => ({
      update(p, r) {
        const {fis, geral, cores, fmt, rotulo} = api.kit;
        const miopia = p.mode === 'myopia';
        const [resultado] = r.metrics.map(m => m.value);
        const yOlho = 1.35, yLupa = -1.39;
        const xCorrecao = 0.28, xOlho = 1.77, retina = 3.85;
        const remoto = 4.87 * +p.R / 500;
        const xRemoto = xCorrecao - remoto;
        const corOlho = miopia ? cores.ciano : cores.cinza;
        const corLupa = miopia ? cores.cinza : cores.ciano;
        api.line([[-5.4, 0.03, 0], [5.4, 0.03, 0]], cores.cinza, {opacity: 0.55});
        elementoOptico(api, 'lente', {tipo: 'divergente', at: [xCorrecao, yOlho, 0], altura: 1.23, espessura: 0.3,
          focos: false});
        elementoOptico(api, 'lente', {at: [xOlho, yOlho, 0], altura: 1.49, espessura: 0.34, focos: false});
        // Contorno seccionado e fundo curvo da retina.
        const concha = new api.THREE.SphereGeometry(1, 44, 20, 0, 2 * Math.PI, 0.24, Math.PI - 0.46);
        concha.scale(1.26, 0.82, 0.79);
        api.solid(concha, cores.vidro, {at: [retina - 1.26, yOlho, 0], opacity: 0.15, edges: false});
        const curvaRetina = Array.from({length: 33}, (_, j) => {
          const a = (j / 16 - 1) * 0.94;
          return [retina - 1.26 + 1.26 * Math.cos(a), yOlho + 0.82 * Math.sin(a), 0];
        });
        api.line(curvaRetina, cores.roxo);
        api.ball([retina, yOlho, 0], 0.064, cores.verde, {seg: 12});
        api.ball([xRemoto, yOlho, 0], 0.068, cores.laranja, {seg: 12});
        const b = retina - xOlho;
        const focoSem = xOlho + 1 / (1 / b + 1 / (xOlho - xRemoto));
        for (const lado of [-1, 1]) {
          const h = lado * Math.min(0.265, 0.69 * remoto / (xOlho - xRemoto));
          const antes = [xCorrecao, yOlho + h, 0];
          const entradaOlho = [xOlho, yOlho + h * (xOlho - xRemoto) / remoto, 0];
          fis.raio([[-5.4, yOlho + h, 0], antes, entradaOlho, [retina, yOlho, 0]], cores.amarelo);
          tracejo(api, [[xRemoto, yOlho, 0], antes], cores.laranja);
          tracejo(api, [[xOlho, yOlho + h, 0], [focoSem, yOlho, 0]], cores.roxo);
        }
        api.ball([focoSem, yOlho, 0], 0.042, cores.roxo, {seg: 12});
        const vergencia = miopia ? resultado : -100 / +p.R;
        rotulo('Miopia', [-3.82, 2.55, 0], {cor: corOlho, tipo: 'titulo'});
        rotulo(`V = ${fmt(vergencia, 2).replace('-', '−')} di`, [xCorrecao + 2.54, yOlho + 1.64, 0],
          {cor: corOlho, tipo: 'destaque'});
        rotulo(`R = ${fmt(+p.R)} cm`, [Math.max(-4.02, xRemoto), 0.66, 0.12],
          {cor: cores.laranja, tipo: 'valor'});
        rotulo('Retina', [retina + 0.17, yOlho - 0.88, 0.18], {cor: cores.roxo, tipo: 'valor'});
        rotulo('Lente corretiva', [xCorrecao, yOlho + 0.91, 0], {cor: cores.ciano, tipo: 'titulo'});

        const xLupa = 0.28;
        const f = 4.85 * +p.f / 20;
        const xObjeto = xLupa - f;
        const h = Math.min(0.29, 0.42 * f);
        elementoOptico(api, 'lente', {tipo: 'convergente', at: [xLupa, yLupa, 0], altura: 1.4, espessura: 0.31,
          focos: false});
        geral.seta([xObjeto, yLupa, 0], [xObjeto, yLupa + h, 0], cores.laranja, {raio: 0.043, ponta: 0.14});
        api.ball([xObjeto, yLupa, 0], 0.055, cores.laranja, {seg: 12});
        const fim = Math.min(4.86, xLupa + 1.03 * f / h);
        for (const [passagem, cor] of [[h, cores.amarelo], [0, cores.ciano]]) {
          fis.raio([[xObjeto, yLupa + h, 0], [xLupa, yLupa + passagem, 0],
            [fim, yLupa + passagem - h * (fim - xLupa) / f, 0]], cor);
        }
        const aumento = miopia ? 25 / +p.f : resultado;
        rotulo('Lupa', [-3.82, -0.49, 0], {cor: corLupa, tipo: 'titulo'});
        rotulo(`Aumento: ${fmt(aumento, 2)}×`, [xLupa + 1.9, yLupa - 1.18, 0],
          {cor: corLupa, tipo: 'destaque'});
        rotulo('Objeto no foco', [Math.max(-3.57, xObjeto), yLupa - 0.51, 0.12],
          {cor: cores.laranja, tipo: 'valor'});
        rotulo(`f = ${fmt(+p.f)} cm`, [xLupa, yLupa + 0.92, 0], {cor: cores.ciano, tipo: 'valor'});
        rotulo('Raios paralelos', [3.22, yLupa + 0.51, 0], {cor: cores.ciano, tipo: 'valor'});
        api.caption((miopia ? `Para R = ${fmt(+p.R)} cm, a correção ideal vale ${fmt(resultado, 2)} di. `
          + 'O traço roxo marca o foco anterior à retina sem a correção. Os prolongamentos laranja chegam ao ponto remoto.' :
          `Com f = ${fmt(+p.f)} cm, a lupa dá ampliação angular de ${fmt(resultado, 2)}× em relação à observação a 25 cm. `
          + 'Com o objeto no foco, os raios de um mesmo ponto saem paralelos.')
          + ' Distâncias e dimensões anatômicas fora de escala.');
      }
    })
  };
})();
