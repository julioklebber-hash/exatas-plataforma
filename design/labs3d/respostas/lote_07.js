/* lote 07: Física, Hidrostática */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D;

  function tubo(api, x, base, topo, raio) {
    const {cores} = api.kit;
    api.stick([x, base, 0], [x, topo, 0], raio, cores.vidro,
      {open: true, seg: 40, opacity: 0.22, side: api.THREE.DoubleSide});
    api.circle(raio, cores.cinza, {at: [x, topo, 0], n: 48});
  }

  function ligacao(api, x1, x2, y) {
    const {cores} = api.kit;
    api.stick([x1, y, 0], [x2, y, 0], 0.17, cores.azul, {opacity: 0.72});
    api.stick([x1, y, 0], [x2, y, 0], 0.22, cores.vidro, {opacity: 0.27, open: true});
  }

  S.t_146 = {
    title: 'Densidade e pressão',
    distance: 10.1,
    yaw: -0.19,
    pitch: 0.23,
    spin: false,
    build: api => ({
      update(p, r) {
        const {fis, geral, cores, fmt, rotulo, instancias, aleatorio} = api.kit;
        const [densidade, pressao] = r.metrics.map(m => +m.value);
        const massa = +p.mass, volume = +p.V, area = +p.A;
        const lado = 0.90 * Math.cbrt(volume);
        const largura = 0.102 * Math.sqrt(area);
        const esquerda = -1.79, direita = 1.79, bancada = -1.13;
        const centro = bancada + lado / 2;

        fis.bloco([0, bancada - 0.15, 0], [6.5, 0.30, 2.65], cores.cinza);
        api.solid(new api.THREE.BoxGeometry(lado, lado, lado), cores.azul,
          {at: [esquerda, centro, 0], opacity: 0.25, edgeColor: cores.ciano});
        const sorteio = aleatorio(146);
        const coordenada = () => (sorteio() - 0.5) * lado * 0.86;
        instancias(new api.THREE.SphereGeometry(0.048, 10, 8), cores.ciano,
          Array.from({length: Math.round(massa * 4)}, () => ({
            p: [esquerda + coordenada(), centro + coordenada(), coordenada()]
          })));
        rotulo('Densidade', [esquerda, 2.52, 0], {cor: cores.ciano, tipo: 'titulo'});
        rotulo(`ρ = ${fmt(densidade)} kg/m³`, [esquerda, bancada + lado + 0.51, 0.32],
          {cor: cores.ciano, tipo: 'destaque'});
        rotulo(`m = ${fmt(massa)} kg · V = ${fmt(volume)} L`, [esquerda, bancada - 0.53, 1.37],
          {cor: cores.ciano, tipo: 'valor'});

        const contato = bancada + 0.025;
        fis.bloco([direita, contato, 0], [largura, 0.05, largura], cores.laranja);
        fis.bloco([direita, contato + 0.115, 0], [largura, 0.18, largura], cores.azul);
        api.stick([direita, contato + 0.18, 0], [direita, 0.81, 0], 0.11, cores.cinza);
        fis.bloco([direita, 0.73, 0], [0.92, 0.43, 0.77], cores.azul);
        const frenteCarga = 0.34;
        const comp = 0.32 + 1.46 * massa / 50;
        geral.seta([direita, 0.95 + comp, frenteCarga], [direita, 0.95, frenteCarga],
          cores.vermelho, {raio: 0.036});
        rotulo('Pressão no apoio', [direita - 0.18, 2.93, -0.15], {cor: cores.laranja, tipo: 'titulo'});
        rotulo(`P = ${fmt(pressao * area * 1e-4)} N`, [direita + 0.56, 0.32, frenteCarga],
          {cor: cores.vermelho, tipo: 'valor'});
        geral.medida([direita - largura / 2, contato, 1.20], [direita + largura / 2, contato, 1.20],
          null, {cor: cores.laranja, tique: 0.065});
        rotulo(`A = ${fmt(area)} cm²`, [direita, bancada - 0.53, 1.37], {cor: cores.laranja, tipo: 'valor'});
        rotulo(`p = ${fmt(pressao / 1000, 3)} kPa`, [direita, -0.47, 0.85],
          {cor: cores.laranja, tipo: 'destaque'});

        api.caption('À esquerda, os pontos representam porções iguais de massa no volume da amostra. '
          + 'À direita, a mesma massa está apoiada na sapata laranja, com pressão média p = P/A. '
          + 'A amostra e a sapata têm escalas próprias. Pontos, suporte e seta fora de escala.');
      }
    })
  };

  S.t_147 = {
    title: 'Teorema de Stevin e vasos comunicantes',
    distance: 9.4,
    yaw: -0.14,
    pitch: 0.18,
    spin: false,
    build: api => ({
      update(p, r) {
        const {fis, geral, cores, fmt, rotulo} = api.kit;
        const [pressao, h2] = r.metrics.map(m => +m.value);
        const h1 = +p.h1, maior = Math.max(h1, h2);
        // As duas colunas sempre usam a mesma escala vertical.
        const escala = 0.78 * Math.log1p(7 * maior) / maior;
        const base = -1.88, referencia = -1.51, raio = 0.49;
        const x1 = -1.88, x2 = 1.88;
        fis.bloco([0, base - 0.14, 0], [5.88, 0.26, 1.64], cores.cinza);
        ligacao(api, x1, x2, base + 0.19);

        for (const [x, altura, rho, cor, indice, lado] of [
          [x1, h1, +p.rho1, cores.ciano, '₁', -1],
          [x2, h2, +p.rho2, cores.laranja, '₂', 1]
        ]) {
          const nivel = referencia + altura * escala;
          tubo(api, x, base, Math.max(0.78, nivel + 0.38), raio);
          api.stick([x, base, 0], [x, referencia, 0], raio * 0.93, cores.ciano, {opacity: 0.53});
          api.stick([x, referencia, 0], [x, nivel, 0], raio * 0.93, cor, {opacity: 0.57, seg: 40});
          api.circle(raio * 0.94, cor, {at: [x, nivel, 0], n: 48});
          const cota = x + lado * 0.80;
          geral.medida([cota, referencia, 0.40], [cota, nivel, 0.40], null, {cor, tique: 0.09});
          const yRotulo = Math.max(-0.45, nivel + 0.41);
          rotulo(`h${indice} = ${fmt(altura, 2)} m`, [x, yRotulo, 0.57],
            {cor, tipo: lado > 0 ? 'destaque' : 'valor'});
          rotulo(`ρ${indice} = ${fmt(rho)} kg/m³`, [x, base - 0.36, 0.91], {cor, tipo: 'valor'});
        }
        api.line([[x1, referencia, 0.51], [x2, referencia, 0.51]], cores.amarelo,
          {dashed: true, dash: 0.13, gap: 0.08});
        api.ball([x1, referencia, 0.51], 0.062, cores.amarelo, {seg: 12});
        api.ball([x2, referencia, 0.51], 0.062, cores.amarelo, {seg: 12});
        rotulo('Vasos comunicantes', [0, 2.52, 0], {tipo: 'titulo'});
        rotulo(`Δp = ${fmt(pressao / 1000, 3)} kPa`, [0, referencia + 0.48, 0.51],
          {cor: cores.amarelo, tipo: 'destaque'});

        api.caption('As superfícies estão abertas ao ar. No nível amarelo, que passa pela interface '
          + 'entre os líquidos no ramo direito, os dois lados têm a mesma pressão acima da atmosférica (ρ₁gh₁ = ρ₂gh₂). '
          + (+p.rho2 > +p.rho1 ? 'Neste ajuste, o líquido de cima é mais denso. A interface desenhada representa um balanço idealizado. ' : '')
          + 'Alturas na mesma escala em cada ajuste. Larguras e conexão fora de escala.');
      }
    })
  };

  S.t_148 = {
    title: 'Princípio de Pascal',
    distance: 10.3,
    yaw: -0.16,
    pitch: 0.24,
    spin: false,
    build: api => ({
      update(p, r) {
        const {fis, geral, cores, fmt, rotulo, anima} = api.kit;
        const [f2, d2, trabalho] = r.metrics.map(m => +m.value);
        const f1 = +p.F1, d1 = +p.d1, razao = +p.ratio;
        const x1 = -1.86, x2 = 1.70, base = -1.84, partida = -0.20;
        const raio1 = 0.28, raio2 = raio1 * Math.sqrt(razao);
        const curso = 0.049;
        const comp = f => f > 0 ? 0.36 + 0.46 * Math.log1p(f / 60) : 0;
        fis.bloco([0, base - 0.15, 0], [6.65, 0.30, 2.95], cores.cinza);
        ligacao(api, x1, x2, base + 0.22);

        const lados = [];
        for (const [x, raio, f, deslocamento, cor, indice, sentido] of [
          [x1, raio1, f1, d1, cores.laranja, '₁', -1],
          [x2, raio2, f2, d2, cores.verde, '₂', 1]
        ]) {
          const topo = partida + (sentido > 0 ? curso * d2 : 0) + 0.27;
          tubo(api, x, base, topo, raio);
          api.circle(raio + 0.045, cores.amarelo, {at: [x, partida, 0], n: 48});
          const liquido = api.stick([x, base, 0], [x, base + 1, 0], raio * 0.97, cores.azul,
            {opacity: 0.53, seg: 40});
          const pistao = api.group();
          api.stick([0, 0, 0], [0, 0.15, 0], raio * 0.99, cores.cinza, {parent: pistao, seg: 40});
          api.stick([0, 0.13, 0], [0, 0.45, 0], 0.108, cores.cinza, {parent: pistao});
          api.stick([0, 0.45, 0], [0, 0.53, 0], raio, cores.cinza, {parent: pistao, seg: 40});

          const z = raio * 0.74, y = 0.53;
          if (sentido < 0) {
            geral.seta([0, y + comp(f), z], [0, y, z], cor, {raio: 0.035, parent: pistao});
          } else {
            geral.seta([0, y, z], [0, y + comp(f), z], cor, {raio: 0.035, parent: pistao});
          }
          rotulo(`F${indice} = ${fmt(f)} N`, [x + sentido * 0.96, -0.07, 0.30],
            {cor, tipo: sentido > 0 ? 'destaque' : 'valor'});
          geral.medida([x, partida, raio + 0.28], [x, partida + sentido * deslocamento * curso, raio + 0.28],
            null, {cor, tique: 0.095});
          rotulo(`d${indice} = ${fmt(deslocamento, 2)} cm`, [x, base - 0.30, 1.50],
            {cor, tipo: sentido > 0 ? 'destaque' : 'valor'});
          lados.push({liquido, pistao, x, cursoFinal: sentido * deslocamento * curso});
        }
        rotulo('Êmbolo menor', [x1, 2.60, 0], {cor: cores.laranja, tipo: 'titulo'});
        rotulo('Êmbolo maior', [x2, 2.60, 0], {cor: cores.verde, tipo: 'titulo'});
        rotulo(`A₂/A₁ = ${fmt(razao)}`, [0, 0.46, 0], {cor: cores.ciano, tipo: 'valor'});
        rotulo(`W = ${fmt(trabalho)} J`, [0, base + 0.68, 0.42], {cor: cores.ciano, tipo: 'valor'});

        const cursoNaCena = fracao => {
          for (const {liquido, pistao, x, cursoFinal} of lados) {
            const y = partida + cursoFinal * fracao;
            pistao.position.set(x, y, 0);
            liquido.position.y = (base + y) / 2;
            liquido.scale.y = y - base;
          }
        };
        cursoNaCena(1);
        if (d1 > 0 && !api.reduceMotion) {
          let tempo = 0;
          anima((t, dt) => {
            if (tempo >= 1.05) return;
            tempo += dt;
            cursoNaCena(Math.min(tempo / 1.05, 1));
          });
        }

        api.caption('Os anéis amarelos marcam a partida. O volume que sai do cilindro esquerdo entra no direito. '
          + 'A pressão adicional é transmitida pelo fluido e o modelo despreza a diferença de altura durante o curso. '
          + 'Áreas e cursos preservam suas razões. Dimensões do aparelho e escala comprimida das setas fora de escala.');
      }
    })
  };

  S.t_149 = {
    title: 'Princípio de Arquimedes (empuxo)',
    distance: 9.7,
    yaw: -0.16,
    pitch: 0.19,
    spin: false,
    build: api => ({
      update(p, r) {
        const {fis, qui, geral, cores, fmt, rotulo} = api.kit;
        const [empuxo, peso, resultante] = r.metrics.map(m => +m.value);
        const volume = +p.V, submersa = +p.sub / 100;
        const lado = 0.78 * Math.cbrt(volume);
        const imersa = lado * submersa;
        const x = -1.32, base = -1.91, nivel = -0.02;
        const corFluido = cores.agua;
        const opacidade = 0.21 + (+p.fluid - 600) / 4000;
        fis.bloco([0, base - 0.13, 0], [6.6, 0.26, 3.55], cores.cinza);
        qui.bequer({at: [x, base, 0], raio: 1.57, altura: 2.46, nivel: (nivel - base) / 2.46,
          cor: corFluido, opacidade});
        api.circle(1.53, cores.ciano, {at: [x, nivel, 0], n: 64});
        const corpo = api.group();
        corpo.position.set(x, nivel - imersa + lado / 2, 0);
        fis.bloco([0, 0, 0], lado, cores.laranja, {parent: corpo});
        const z = lado / 2 + 0.025;
        const comp = f => 0.24 + 0.42 * Math.log1p(f / 8);
        const xSeta = lado * 0.21;
        const yEmpuxo = -(lado - imersa) / 2;
        if (empuxo > 0) {
          geral.seta([-xSeta, yEmpuxo, z], [-xSeta, yEmpuxo + comp(empuxo), z],
            cores.verde, {raio: 0.037, parent: corpo});
        }
        geral.seta([xSeta, 0, z], [xSeta, -comp(peso), z], cores.vermelho,
          {raio: 0.037, parent: corpo});
        rotulo('Corpo no fluido', [x - 0.58, 2.89, 0], {tipo: 'titulo'});
        rotulo(`E = ${fmt(empuxo, 2)} N`, [x - 1.32, 0.75, 0.32],
          {cor: cores.verde, tipo: 'destaque'});
        rotulo(`P = ${fmt(peso, 2)} N`, [0.04, -0.48, 0.87], {cor: cores.vermelho, tipo: 'valor'});
        rotulo(`ρc = ${fmt(+p.rho)} kg/m³`, [x + 0.22, 2.22, 0],
          {cor: cores.laranja, tipo: 'valor'});
        rotulo(`ρf = ${fmt(+p.fluid)} kg/m³`, [x - 0.74, base - 0.34, 1.40], {cor: cores.ciano, tipo: 'valor'});

        const direita = 1.92, alturaBase = base + 0.15;
        fis.bloco([direita, base + 0.075, 0], [2.16, 0.15, 2.10], cores.azul);
        api.solid(new api.THREE.BoxGeometry(lado, lado, lado), cores.cinza,
          {at: [direita, alturaBase + lado / 2, 0], opacity: 0.06, edgeColor: cores.cinza});
        if (imersa > 0) {
          api.solid(new api.THREE.BoxGeometry(lado, imersa, lado), corFluido,
            {at: [direita, alturaBase + imersa / 2, 0], opacity: opacidade + 0.25, edgeColor: cores.ciano});
        }
        rotulo('Líquido deslocado', [direita, 1.54, 0], {cor: cores.ciano, tipo: 'titulo'});
        rotulo(`V = ${fmt(submersa * volume, 3)} L`, [direita, 0.92, 0], {cor: cores.ciano, tipo: 'valor'});
        rotulo(`Imersão: ${fmt(+p.sub)}%`, [direita, base - 0.34, 1.12], {cor: cores.ciano, tipo: 'valor'});

        const tendencia = Math.abs(resultante) < 1e-9 ? 'equilíbrio vertical'
          : resultante > 0 ? 'tendência de subir' : 'tendência de descer';
        rotulo(`E − P = ${fmt(resultante, 2)} N`, [0.48, -1.19, 0.60],
          {cor: cores.amarelo, tipo: 'destaque'});
        api.caption(`À direita, o líquido deslocado ocupa ${fmt(+p.sub)}% do volume do cubo. `
          + `E = ${fmt(empuxo, 3)} N e P = ${fmt(peso, 3)} N. `
          + `Na posição imposta, E − P = ${fmt(resultante, 3)} N (${tendencia}, considerando só essas forças). `
          + 'Setas com comprimentos comprimidos, deslocadas para os lados do eixo do cubo para facilitar a leitura. Recipiente e setas fora de escala.');
      }
    })
  };
})();
