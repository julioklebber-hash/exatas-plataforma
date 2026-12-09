/* 3D scenes: solids (Mathematics), fields and motion (Physics), cells and molecules of life (Biology). */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D, CPK = window.ExatasScenes.CPK;
  const TAU = Math.PI * 2, fmt = x => new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 2}).format(x);
  const SOLID = '#6fa8ff', SECOND = '#ffb35a', CUT = '#ff5c8a';
  const fit = (...dims) => 4.2 / Math.max(...dims.map(Math.abs), 0.001);

  // ---------------------------------------------------------------- Geometry
  function axes(api, L = 4, o = {}) {
    [[L, 0, 0, '#ff6b6b', 'x'], [0, L, 0, '#7be08f', o.zUp ? 'z' : 'y'], [0, 0, L, '#6aa8ff', o.zUp ? 'y' : 'z']].forEach(([x, y, z, c, n]) => {
      api.line([[-x * 0.4, -y * 0.4, -z * 0.4], [x, y, z]], c, {opacity: 0.8}); api.label(n, [x * 1.06, y * 1.06, z * 1.06], {color: c});
    });
  }
  S.t_65 = {title: 'Paralelepípedo e diagonal espacial', build: api => ({update(p) {
    const {THREE} = api, a = +p.a, b = +p.b, c = +p.c, k = fit(a, b, c) * 0.9, A = a * k, B = c * k, C = b * k;
    api.solid(new THREE.BoxGeometry(A, B, C), SOLID, {opacity: 0.32});
    api.line([[-A / 2, -B / 2, -C / 2], [A / 2, B / 2, C / 2]], CUT); api.line([[-A / 2, -B / 2, -C / 2], [A / 2, -B / 2, C / 2]], SECOND, {dashed: true});
    api.label('a = ' + a, [0, -B / 2 - 0.35, C / 2]); api.label('b = ' + b, [A / 2 + 0.4, -B / 2, 0]); api.label('c = ' + c, [A / 2 + 0.3, 0, C / 2]);
    const d = Math.hypot(a, b, c); api.label('D = ' + fmt(d), [0.2, 0.3, 0], {color: CUT});
    api.caption(`V = a·b·c = ${fmt(a * b * c)}. A diagonal espacial D = √(a² + b² + c²) = ${fmt(d)} usa duas vezes Pitágoras: primeiro a diagonal da base (laranja), depois a altura.`);
  }})};
  S.t_32 = {title: 'Prisma ou cilindro: volume = área da base × altura', build: api => ({update(p) {
    const {THREE} = api, a = +p.a, h = +p.h, k = fit(a * 2, h) * 0.95, sq = p.shape === 'square';
    const g = sq ? new THREE.BoxGeometry(a * k, h * k, a * k) : new THREE.CylinderGeometry(a * k, a * k, h * k, 56);
    api.solid(g, SOLID, {opacity: 0.35, edgeAngle: 30});
    const base = sq ? new THREE.BoxGeometry(a * k, 0.04, a * k) : new THREE.CylinderGeometry(a * k, a * k, 0.04, 56);
    const m = new THREE.Mesh(base, api.mat(SECOND, {opacity: 0.85})); m.position.y = -h * k / 2; api.add(m);
    api.label(sq ? 'lado ' + a + ' cm' : 'raio ' + a + ' cm', [a * k * 0.6, -h * k / 2 - 0.3, 0]); api.label('h = ' + h + ' cm', [a * k + 0.3, 0, 0]);
    const Ab = sq ? a * a : Math.PI * a * a;
    api.caption(`Área da base (laranja) = ${fmt(Ab)} cm². Volume = ${fmt(Ab)} × ${h} = ${fmt(Ab * h)} cm³ = ${fmt(Ab * h / 1000)} L.`);
  }})};
  S.t_66 = {title: 'Pirâmide e tronco de pirâmide', build: api => ({update(p) {
    const {THREE} = api, L = +p.side, r = +p.ratio, h = +p.h, k = fit(L * 1.2, h);
    const g = new THREE.CylinderGeometry(L * r * k / Math.SQRT2, L * k / Math.SQRT2, h * k, 4, 1); g.rotateY(Math.PI / 4);
    api.solid(g, SOLID, {opacity: 0.38});
    if (r > 0) {const ghost = new THREE.CylinderGeometry(0, L * r * k / Math.SQRT2, h * k * r / (1 - r || 1), 4); ghost.rotateY(Math.PI / 4); ghost.translate(0, h * k / 2 + h * k * r / (1 - r || 1) / 2, 0); if (r < 1) api.solid(ghost, '#8fa3c7', {opacity: 0.08, edgeOpacity: 0.3});}
    api.line([[0, -h * k / 2, 0], [0, h * k / 2, 0]], CUT, {dashed: true}); api.label('h = ' + h, [0.3, 0, 0], {color: CUT});
    const B = L * L, b = (L * r) ** 2, V = h / 3 * (B + b + Math.sqrt(B * b));
    api.caption(r === 0 ? `Pirâmide: V = (1/3)·B·h = ${fmt(V)} cm³.` : `Tronco: V = (h/3)(B + b + √(Bb)) = ${fmt(V)} cm³, com B = ${fmt(B)} e b = ${fmt(b)} cm². Em cinza, a pirâmide que foi cortada.`);
  }})};
  S.t_67 = {title: 'Cilindro e cone de mesmo raio e altura', build: api => ({update(p) {
    const {THREE} = api, r = +p.r, h = +p.h, k = fit(r * 4.4, h);
    api.solid(new THREE.CylinderGeometry(r * k, r * k, h * k, 48), SOLID, {opacity: 0.33, at: [-r * k * 1.15, 0, 0], edgeAngle: 30});
    api.solid(new THREE.ConeGeometry(r * k, h * k, 48), SECOND, {opacity: 0.4, at: [r * k * 1.15, 0, 0], edgeAngle: 30});
    api.line([[r * k * 1.15, h * k / 2, 0], [r * k * 2.15, -h * k / 2, 0]], CUT); api.label('g = ' + fmt(Math.hypot(r, h)), [r * k * 1.9, 0.2, 0], {color: CUT});
    api.caption(`O cone ocupa 1/3 do cilindro: ${fmt(Math.PI * r * r * h / 3)} cm³ contra ${fmt(Math.PI * r * r * h)} cm³. Geratriz g = √(r² + h²).`);
  }})};
  S.t_68 = {title: 'Esfera e seção plana', build: api => ({update(p) {
    const {THREE} = api, R = +p.R, f = +p.fraction, k = 2.6 / R, y = f * R * k, rs = Math.sqrt(Math.max(0, 1 - f * f)) * R * k;
    api.solid(new THREE.SphereGeometry(R * k, 48, 32), SOLID, {opacity: 0.25, edges: false});
    api.circle(R * k, '#9fc3ff', {opacity: 0.5});
    if (rs > 0.01) {const d = new THREE.Mesh(new THREE.CircleGeometry(rs, 64), api.mat(CUT, {opacity: 0.6, side: THREE.DoubleSide})); d.rotation.x = -Math.PI / 2; d.position.y = y; api.add(d);}
    api.line([[0, 0, 0], [0, y, 0], [rs, y, 0], [0, 0, 0]], SECOND); api.label('d', [0.25, y / 2, 0]); api.label('r', [rs / 2, y + 0.25, 0]); api.label('R', [rs / 2 - 0.3, y / 2, 0]);
    api.caption(`Seção a distância d = ${fmt(Math.abs(f * R))} do centro: r² = R² − d², r = ${fmt(rs / k)}. Área da seção = ${fmt(Math.PI * (rs / k) ** 2)}. Esfera: V = 4πR³/3 = ${fmt(4 / 3 * Math.PI * R ** 3)}.`);
  }})};
  S.t_69 = {title: 'Prismas, pirâmides e a relação de Euler', build: api => ({update(p) {
    const {THREE} = api, n = Math.round(+p.n), pyr = p.shape === 'pyramid';
    const g = new THREE.CylinderGeometry(pyr ? 0 : 1.8, 1.8, 3, n, 1); api.solid(g, SOLID, {opacity: 0.35});
    for (let i = 0; i < n; i++) {const a = i / n * TAU; api.ball([Math.sin(a) * 1.8, -1.5, Math.cos(a) * 1.8], 0.08, SECOND); if (!pyr) api.ball([Math.sin(a) * 1.8, 1.5, Math.cos(a) * 1.8], 0.08, SECOND);}
    if (pyr) api.ball([0, 1.5, 0], 0.08, SECOND);
    const V = pyr ? n + 1 : 2 * n, A = pyr ? 2 * n : 3 * n, F = pyr ? n + 1 : n + 2;
    api.caption(`${pyr ? 'Pirâmide' : 'Prisma'} de base com ${n} lados: V = ${V} vértices, A = ${A} arestas, F = ${F} faces. V − A + F = ${V - A + F}.`);
  }})};
  S.t_70 = {title: 'Esfera inscrita e circunscrita ao cubo', build: api => ({update(p) {
    const {THREE} = api, a = +p.a, k = 3 / a, out = p.mode === 'out', R = out ? a * Math.sqrt(3) / 2 : a / 2;
    api.solid(new THREE.BoxGeometry(a * k, a * k, a * k), SOLID, {opacity: 0.2});
    api.solid(new THREE.SphereGeometry(R * k, 48, 32), SECOND, {opacity: 0.3, edges: false});
    api.line(out ? [[-a * k / 2, -a * k / 2, -a * k / 2], [a * k / 2, a * k / 2, a * k / 2]] : [[0, 0, 0], [a * k / 2, 0, 0]], CUT); api.label('R = ' + fmt(R), [0.3, 0.3, 0], {color: CUT});
    api.caption(out ? `Circunscrita: passa pelos 8 vértices; o diâmetro é a diagonal do cubo, R = a√3/2 = ${fmt(R)} cm.` : `Inscrita: toca as 6 faces; o diâmetro é a aresta, R = a/2 = ${fmt(R)} cm.`);
  }})};
  S.t_115 = {title: 'Princípio de Cavalieri', build: api => ({update(p) {
    const {THREE} = api, b = +p.b, h = +p.h, s = +p.shift, f = +p.fraction, k = 3.6 / Math.max(h, b * 2 + s);
    const right = new THREE.BoxGeometry(b * k, h * k, b * k);
    api.solid(right, SOLID, {opacity: 0.32, at: [-b * k - 0.4, 0, 0]});
    const obl = new THREE.BoxGeometry(b * k, h * k, b * k), pos = obl.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) + (pos.getY(i) / (h * k) + 0.5) * s * k);
    obl.computeVertexNormals(); api.solid(obl, SECOND, {opacity: 0.32, at: [b * k * 0.4, 0, 0]});
    const y = (f - 0.5) * h * k;
    [[-b * k - 0.4, 0], [b * k * 0.4 + f * s * k, 0]].forEach(([x]) => {const m = new THREE.Mesh(new THREE.PlaneGeometry(b * k, b * k), api.mat(CUT, {opacity: 0.6, side: THREE.DoubleSide})); m.rotation.x = -Math.PI / 2; m.position.set(x, y, 0); api.add(m);});
    api.caption(`As duas seções na mesma altura têm a mesma área (${fmt(b * b)}). Por Cavalieri, o prisma reto e o oblíquo têm o mesmo volume: ${fmt(b * b * h)}.`);
  }})};
  S.t_116 = {title: 'Ponto, plano x + y + z = d e distâncias', distance: 13, build: api => ({update(p) {
    const {THREE} = api, x = +p.x, y = +p.y, z = +p.z, d = +p.d, k = 0.55, P = [x * k, z * k, y * k];
    axes(api, 3.6, {zUp: true});
    const g = new THREE.BufferGeometry(), S6 = 6, pts = [];
    for (const [u, w] of [[-S6, -S6], [S6, -S6], [S6, S6], [-S6, S6]]) {const zz = d - u - w; pts.push(u * k, zz * k, w * k);}
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
    api.add(new THREE.Mesh(g, api.mat('#6fa8ff', {opacity: 0.25, side: THREE.DoubleSide})));
    api.ball(P, 0.12, SECOND); api.label(`P(${x}, ${y}, ${z})`, [P[0], P[1] + 0.4, P[2]]);
    const t = (x + y + z - d) / 3, F = [(x - t) * k, (z - t) * k, (y - t) * k];
    api.line([P, F], CUT); api.ball(F, 0.07, CUT); api.line([P, [0, P[1], 0]], '#7be08f', {dashed: true});
    const dist = Math.abs(x + y + z - d) / Math.sqrt(3);
    api.caption(`Distância ao plano (rosa) = |x + y + z − d| / √3 = ${fmt(dist)}. Distância ao eixo z (verde) = √(x² + y²) = ${fmt(Math.hypot(x, y))}. À origem: ${fmt(Math.hypot(x, y, z))}.`);
  }})};
  S.t_117 = {title: 'Elipsoide e seção plana', build: api => ({update(p) {
    const {THREE} = api, a = +p.a, b = +p.b, c = +p.c, f = +p.fraction, k = 3 / Math.max(a, b, c);
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), api.mat(SOLID, {opacity: 0.3})); m.scale.set(a * k, c * k, b * k); api.add(m);
    const s = Math.sqrt(Math.max(0, 1 - f * f));
    if (s > 0.01) {const e = new THREE.Mesh(new THREE.CircleGeometry(1, 64), api.mat(CUT, {opacity: 0.6, side: THREE.DoubleSide})); e.rotation.x = -Math.PI / 2; e.scale.set(a * k * s, b * k * s, 1); e.position.y = f * c * k; api.add(e);}
    api.label('a', [a * k + 0.2, 0, 0]); api.label('c', [0, c * k + 0.2, 0]); api.label('b', [0, 0, b * k + 0.2]);
    api.caption(`Elipsoide x²/a² + y²/b² + z²/c² = 1. A seção em z = ${fmt(f * c)} é uma elipse de semieixos ${fmt(a * s)} e ${fmt(b * s)}. Volume = 4πabc/3 = ${fmt(4 / 3 * Math.PI * a * b * c)}.`);
  }})};

  // ---------------------------------------------------------------- Physics
  S.t_190 = {title: 'Satélite em órbita circular', distance: 14, build: api => ({update(p) {
    const r = +p.r, k = 4.6 / 50, R = 6.37 * k * 3.2, orbit = Math.max(R + 0.2, r * k * 3.2 * 0.62 + R * 0.4);
    const earth = api.ball([0, 0, 0], R, '#3b7dd8', {rough: 0.7}); api.ball([0, 0, 0], R * 1.04, '#9fd0ff', {opacity: 0.18});
    api.circle(orbit, '#ffd84a', {opacity: 0.7});
    const sat = api.group(); api.ball([0, 0, 0], 0.13, '#e6e9ef', {parent: sat, metal: 0.5}); api.stick([-0.35, 0, 0], [0.35, 0, 0], 0.03, '#4a78f0', {parent: sat});
    const vArrow = api.group(sat); api.arrow([0, 0, 0], [0, 0, -0.9], '#7be08f', {parent: vArrow, r: 0.03});
    const fArrow = api.group(sat); api.arrow([0, 0, 0], [-0.7, 0, 0], '#ff5c8a', {parent: fArrow, r: 0.03});
    api.label('Terra', [0, -R - 0.35, 0]);
    const vc = Math.sqrt(3.986e14 / (r * 1e6)), T = TAU * r * 1e6 / vc;
    const w = 1.2 * Math.sqrt((6.5 / r) ** 3);
    api.tick = t => {const a = t * w; sat.position.set(Math.cos(a) * orbit, 0, Math.sin(a) * orbit); sat.rotation.y = -a; earth.rotation.y = t * 0.2;};
    sat.position.set(orbit, 0, 0);
    api.caption(`r = ${fmt(r)}×10⁶ m: v = √(GM/r) = ${fmt(vc / 1000)} km/s, período ${fmt(T / 3600)} h. Seta verde: velocidade (tangente). Seta rosa: força gravitacional (para o centro). Mais longe, mais lento.`);
  }})};
  S.t_179 = {title: 'Campo magnético de fio, espira e solenoide', distance: 12, build: api => ({update(p) {
    const I = +p.I, mode = p.mode, s = 0.35 + I / 20 * 0.65;
    if (mode === 'wire') {
      api.stick([0, -3, 0], [0, 3, 0], 0.07, '#c8803d', {metal: 0.6}); api.arrow([0, 2.2, 0], [0, 3.1, 0], '#ffd84a', {r: 0.05}); api.label('I = ' + I + ' A', [0.4, 2.8, 0]);
      [0.7, 1.3, 2, 2.8].forEach((r, i) => [-1.5, 0, 1.5].forEach(y => api.circle(r, '#6ad4ff', {y, opacity: s * (1 - i * 0.18)})));
      const r = 0.6 + +p.radius / 20 * 2.4; api.ball([r, 0, 0], 0.1, SECOND); api.arrow([r, 0, 0], [r, 0, -0.9 * s - 0.3], SECOND, {r: 0.035}); api.label('B', [r + 0.2, 0.3, -0.8]);
      api.caption(`Fio longo: linhas de campo circulares em volta do fio (regra da mão direita). B = μ₀I/(2πr): ${fmt(2e-7 * I / (+p.radius / 100) * 1e6)} μT a ${p.radius} cm.`);
      return;
    }
    if (mode === 'loop') {
      api.circle(1.6, '#c8803d', {rot: [Math.PI / 2, 0, 0]}); const t = new api.THREE.Mesh(new api.THREE.TorusGeometry(1.6, 0.06, 12, 64), api.mat('#c8803d', {metal: 0.6})); api.add(t);
      for (const side of [-1, 1]) for (const w of [0.5, 0.9, 1.3]) {const pts = []; for (let i = 0; i <= 80; i++) {const a = i / 80 * TAU; pts.push([side * (1.6 - w * (1 - Math.cos(a)) * 0.5) * 0 + side * 1.6 + side * w * Math.cos(a) * 0.9 - side * w * 0.9, w * 1.6 * Math.sin(a) * 0.9, 0]);} api.line(pts, '#6ad4ff', {opacity: s});}
      api.arrow([0, 0, -2], [0, 0, 2.4], SECOND, {r: 0.05}); api.label('B no centro', [0.3, 0.3, 2.2]);
      api.caption(`Espira circular: no centro, B = μ₀I/(2R) = ${fmt(2 * Math.PI * 1e-7 * I / (+p.radius / 100) * 1e6)} μT, perpendicular ao plano da espira.`);
      return;
    }
    const pts = []; for (let i = 0; i <= 600; i++) {const a = i / 600 * TAU * 12; pts.push([Math.cos(a) * 1.1, i / 600 * 5 - 2.5, Math.sin(a) * 1.1]);}
    api.line(pts, '#c8803d');
    [-0.6, 0, 0.6].forEach(x => [-0.5, 0.5].forEach(z => api.arrow([x, -3, z], [x, 3.1, z], '#6ad4ff', {r: 0.02, opacity: s})));
    api.label('B uniforme dentro', [1.5, 0, 0]);
    api.caption(`Solenoide: campo praticamente uniforme no interior, B = μ₀nI = ${fmt(4 * Math.PI * 1e-7 * +p.turns * I * 1000)} mT.`);
  }})};
  S.t_178 = {title: 'Força magnética: F perpendicular a v e a B', distance: 10, build: api => ({update(p) {
    const B = +p.B, th = +p.theta * Math.PI / 180, rate = +p.rate, wire = p.mode === 'wire';
    for (let x = -2; x <= 2; x++) for (let y = -1; y <= 1; y++) api.arrow([x * 1.1, y * 1.1, -1.6], [x * 1.1, y * 1.1, -1.6 + 0.4 + B * 0.6], '#6ad4ff', {r: 0.02, opacity: 0.7});
    api.label('B', [2.6, 1.3, -0.6], {color: '#6ad4ff'});
    const vdir = [Math.sin(th), 0, Math.cos(th)], vlen = 0.6 + rate / 20 * 1.6;
    if (wire) {api.stick([-vdir[0] * 2.5, 0, -vdir[2] * 2.5], [vdir[0] * 2.5, 0, vdir[2] * 2.5], 0.05, '#c8803d', {metal: 0.6});}
    else api.ball([0, 0, 0], 0.2, '#ff6b5a');
    api.arrow([0, 0, 0], [vdir[0] * vlen, 0, vdir[2] * vlen], '#ffd84a', {r: 0.04}); api.label(wire ? 'I' : 'v', [vdir[0] * vlen + 0.2, 0.25, vdir[2] * vlen]);
    const F = B * rate * Math.sin(th), fl = Math.min(2.4, Math.abs(F) * 0.25 + (F ? 0.3 : 0));
    if (fl > 0.01) {api.arrow([0, 0, 0], [0, fl, 0], '#ff5c8a', {r: 0.05}); api.label('F', [0.2, fl + 0.2, 0], {color: '#ff5c8a'});}
    api.caption(`F = ${wire ? 'B·I·L·sen θ' : 'q·v·B·sen θ'}. Com θ = ${p.theta}°, ${Math.abs(Math.sin(th)) < 0.01 ? 'v paralela a B: não há força.' : 'F (rosa) é perpendicular ao plano formado por ' + (wire ? 'I' : 'v') + ' e B.'}`);
  }})};
  S.t_202 = {title: 'Onda eletromagnética: E ⟂ B ⟂ propagação', distance: 12, yaw: -0.9, build: api => ({update(p) {
    const E = +p.E, f = +p.freq, lam = 3e8 / (f * 1e6), A = 0.4 + E / 100 * 1.4, ph0 = +p.phase * Math.PI / 180;
    api.arrow([-4.2, 0, 0], [4.6, 0, 0], '#c9d1e0', {r: 0.02}); api.label('propagação', [4.4, -0.35, 0]);
    const kWave = TAU / (1.2 + (1000 - f) / 900 * 3.2), N = 40, {THREE} = api, unit = new THREE.CylinderGeometry(0.02, 0.02, 1, 6);
    const make = (color, flat) => Array.from({length: N + 1}, () => {const m = new THREE.Mesh(unit, api.mat(color)); if (flat) m.rotation.x = Math.PI / 2; return api.add(m);});
    const eBars = make('#ff6b6b', false), bBars = make('#6aa8ff', true);
    const set = t => {
      for (let i = 0; i <= N; i++) {
        const x = -4 + i * 8 / N, s = Math.sin(kWave * x - t * 2 + ph0), y = A * s, z = A * 0.8 * s;
        eBars[i].position.set(x, y / 2, 0); eBars[i].scale.set(1, Math.max(0.01, Math.abs(y)), 1);
        bBars[i].position.set(x, 0, z / 2); bBars[i].scale.set(1, Math.max(0.01, Math.abs(z)), 1);
      }
    };
    set(0); api.tick = t => set(t);
    api.label('E', [0, A + 0.3, 0], {color: '#ff6b6b'}); api.label('B', [0, 0.25, A + 0.3], {color: '#6aa8ff'});
    api.caption(`E (vermelho) e B (azul) oscilam em fase, perpendiculares entre si e à direção de propagação. f = ${f} MHz, λ = c/f = ${fmt(lam)} m, B₀ = E₀/c.`);
  }})};
  S.t_201 = {title: 'Seletor de velocidades: E e B cruzados', distance: 12, build: api => ({update(p) {
    const E = +p.E, B = +p.B, v = +p.v * 1000, net = E - v * B;
    [1.6, -1.6].forEach((y, i) => {const m = new api.THREE.Mesh(new api.THREE.BoxGeometry(7, 0.08, 2.4), api.mat(i ? '#4a78f0' : '#ff6b5a', {opacity: 0.6})); m.position.y = y; api.add(m); api.label(i ? '−' : '+', [-3.8, y, 0]);});
    for (let x = -3; x <= 3; x += 1.5) api.arrow([x, 1.4, 0.8], [x, 1.4 - 0.4 - E / 10000 * 1.8, 0.8], '#ffd84a', {r: 0.02});
    for (let x = -3; x <= 3; x += 1) for (const y of [-0.8, 0, 0.8]) api.ball([x, y, -1], 0.05, '#6ad4ff');
    api.label('E', [3.4, 0.6, 0.8], {color: '#ffd84a'}); api.label('B (saindo)', [3.4, -0.6, -1], {color: '#6ad4ff'});
    const curv = Math.max(-1, Math.min(1, net / (Math.max(E, v * B) || 1))), pts = [];
    for (let i = 0; i <= 60; i++) {const x = -4 + i * 8 / 60, u = (x + 4) / 8; pts.push([x, Math.max(-1.5, Math.min(1.5, -curv * 1.6 * u * u)), 0]);}
    api.line(pts, '#ff5c8a'); const pr = api.ball(pts[0], 0.14, '#ff5c8a', {glow: 0x551122});
    api.tick = t => {const i = Math.floor((t * 20) % 61); pr.position.set(...pts[Math.min(60, i)]);};
    api.caption(Math.abs(net) < 1e-6 * E || Math.abs(net) / (E || 1) < 0.02 ? `v = E/B = ${fmt(E / B / 1000)} km/s: forças elétrica e magnética se anulam e o próton segue reto.` : `v ≠ E/B (${fmt(E / B / 1000)} km/s): a força ${net > 0 ? 'elétrica' : 'magnética'} vence e o próton é desviado.`);
  }})};
  S.t_193 = {title: 'Moléculas de gás numa caixa', distance: 12, build: api => ({update(p) {
    const T = +p.T, M = +p.M, V = +p.V, L = 1.4 + Math.cbrt(V / 50) * 2.4, h = L / 2;
    api.solid(new api.THREE.BoxGeometry(L, L, L), '#8fa3c7', {opacity: 0.05});
    const vrms = Math.sqrt(3 * 8.314 * T / (M / 1000)), speed = vrms / 600 * 1.4;
    const mol = Array.from({length: 46}, () => ({b: api.ball([0, 0, 0], 0.09 + M / 44 * 0.06, '#59b7ff'), p: [Math.random() * L - h, Math.random() * L - h, Math.random() * L - h], v: [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5].map(x => x * 2)}));
    mol.forEach(m => m.b.position.set(...m.p));
    api.tick = (t, dt) => mol.forEach(m => {for (let i = 0; i < 3; i++) {m.p[i] += m.v[i] * speed * dt; if (Math.abs(m.p[i]) > h - 0.1) {m.v[i] *= -1; m.p[i] = Math.sign(m.p[i]) * (h - 0.1);}} m.b.position.set(...m.p);});
    api.caption(`v_qm = √(3RT/M) = ${fmt(vrms)} m/s. Mais temperatura ou menor massa molar: moléculas mais rápidas. Menor volume: mais choques por área, maior pressão (${fmt(8.314 * T / (V / 1000) / 1000)} kPa).`);
  }})};
  S.t_189 = {title: 'Conservação do momento angular', distance: 10, pitch: 0.6, build: api => ({update(p) {
    const r1 = +p.r1, r2 = +p.r2, w1 = +p.w1, w2 = w1 * (r1 / r2) ** 2, k = 1.4;
    api.stick([0, -1.5, 0], [0, 1.5, 0], 0.05, '#9aa4b8');
    const g = api.group(); api.stick([-r2 * k, 0, 0], [r2 * k, 0, 0], 0.035, '#c9d1e0', {parent: g});
    [-1, 1].forEach(s => api.ball([s * r2 * k, 0, 0], 0.16 + +p.mass * 0.03, SECOND, {parent: g}));
    api.circle(r1 * k, '#8fa3c7', {opacity: 0.35, dashed: false}); api.circle(r2 * k, SECOND, {opacity: 0.7});
    api.label('raio inicial', [r1 * k, 0.3, 0], {cls: 'x3d-small'});
    api.tick = t => {g.rotation.y = t * Math.min(8, w2) * 0.6;};
    api.caption(`L = I·ω se conserva: r ${r2 < r1 ? 'diminui' : 'aumenta'} de ${r1} m para ${r2} m e ω vai de ${fmt(w1)} para ${fmt(w2)} rad/s (fator (r₁/r₂)² = ${fmt((r1 / r2) ** 2)}).`);
  }})};

  // ---------------------------------------------------------------- Biology
  const ORG = ['Ribossomo', 'Retículo rugoso', 'Complexo de Golgi', 'Mitocôndria', 'Cloroplasto', 'Lisossomo'];
  const ORG_ROLE = ['síntese de proteínas', 'produz e transporta proteínas de membrana e de secreção', 'modifica, empacota e envia proteínas', 'respiração celular e produção de ATP', 'fotossíntese (células vegetais)', 'digestão intracelular'];
  S.t_263 = {title: 'Célula em 3D: organelas em destaque', distance: 11, build: api => ({update(p) {
    const {THREE} = api, A = +p.a, B = +p.b, hi = i => i === A || i === B, op = i => hi(i) ? 1 : 0.28;
    api.ball([0, 0, 0], 3.3, '#9fc3ff', {opacity: 0.12});
    api.ball([0, 0.2, 0], 1.05, '#8f7bff', {opacity: 0.75}); api.ball([0.2, 0.4, 0.3], 0.35, '#5b46c9'); api.label('núcleo', [0, 1.45, 0], {cls: 'x3d-small'});
    const where = [];
    // 0 ribosomes
    for (let i = 0; i < 46; i++) {const a = i * 2.4, r = 1.6 + (i % 5) * 0.28; api.ball([Math.cos(a) * r, Math.sin(i) * 1.2, Math.sin(a) * r], 0.05, '#ffd84a', {opacity: op(0)});}
    where[0] = [2.2, 1.1, 0.3];
    // 1 rough ER: curved sheets around the nucleus
    for (let i = 0; i < 4; i++) {const t = new THREE.Mesh(new THREE.TorusGeometry(1.35 + i * 0.22, 0.06, 8, 40, 2.2), api.mat('#5fb6a8', {opacity: op(1)})); t.rotation.set(Math.PI / 2, 0, 2.4 + i * 0.1); api.add(t); for (let j = 0; j < 10; j++) {const a = 2.4 + j * 0.22; api.ball([Math.cos(a) * (1.42 + i * 0.22), 0.06, -Math.sin(a) * (1.42 + i * 0.22)], 0.035, '#ffd84a', {opacity: op(1)});}}
    where[1] = [-1.4, 0.3, -1];
    // 2 Golgi stack
    for (let i = 0; i < 5; i++) {const d = new THREE.Mesh(new THREE.CylinderGeometry(0.75 - i * 0.06, 0.75 - i * 0.06, 0.08, 32), api.mat('#ff9fbf', {opacity: op(2)})); d.position.set(1.2, -1.2 + i * 0.17, -1.4); d.rotation.z = 0.3; api.add(d);}
    where[2] = [1.2, -0.6, -1.4];
    // 3 mitochondria
    [[-1.9, -0.8, 1], [1.8, 0.4, 1.4], [-0.6, -1.9, -0.4]].forEach((q, i) => {const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.6, 8, 16), api.mat('#ff8a4a', {opacity: op(3)})); m.position.set(...q); m.rotation.set(i, i * 0.7, 1.2); api.add(m);});
    where[3] = [-1.9, -0.8, 1];
    // 4 chloroplasts (plant cell)
    [[0.6, 1.9, 1.2], [-1.6, 1.4, 0.6]].forEach((q, i) => {const c = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), api.mat('#4caf50', {opacity: op(4)})); c.scale.set(1.4, 0.55, 0.9); c.position.set(...q); c.rotation.z = i; api.add(c);});
    where[4] = [0.6, 1.9, 1.2];
    // 5 lysosomes
    [[0.9, -1.6, 1.5], [-2.2, 0.6, -0.6], [2.4, -0.6, -0.2]].forEach(q => api.ball(q, 0.18, '#d94fff', {opacity: op(5)}));
    where[5] = [0.9, -1.6, 1.5];
    [A, B].forEach((i, k) => api.label((k ? 'B: ' : 'A: ') + ORG[i], [where[i][0], where[i][1] + 0.55, where[i][2]], {color: k ? '#ffb35a' : '#7be08f'}));
    api.caption(`A — ${ORG[A]}: ${ORG_ROLE[A]}. B — ${ORG[B]}: ${ORG_ROLE[B]}. As demais organelas aparecem esmaecidas.`);
  }})};
  const BASE = {A: '#ff6b6b', T: '#ffd84a', G: '#7be08f', C: '#6aa8ff', U: '#ff9a3c'}, PAIR = {A: 'T', T: 'A', G: 'C', C: 'G'};
  const SEQS = ['ATGGAATTTTGA', 'ATGGAGTTTTGA', 'ATGGTATTTTGA'];
  S.t_273 = {title: 'DNA: replicação, transcrição e tradução', distance: 12, yaw: -0.2, pitch: 0.15, build: api => ({update(p) {
    const seq = SEQS[+p.seq] || SEQS[0], stage = +p.stage, n = seq.length, R = 1, rise = 0.55, x0 = -(n - 1) * rise / 2;
    const P = (i, s, open = 0) => {const a = i * 0.6 + s * Math.PI, x = x0 + i * rise; return [x, Math.cos(a) * R + s * open * 0 + (s ? -1 : 1) * open, Math.sin(a) * R];};
    for (let i = 0; i < n; i++) {
      const open = stage === 0 ? Math.max(0, (i - n * 0.55)) * 0.35 : stage === 1 && i >= 3 && i <= 8 ? 0.7 : 0;
      const a = P(i, 0, open), b = P(i, 1, open), base = seq[i];
      api.ball(a, 0.14, '#c9d1e0'); api.ball(b, 0.14, '#c9d1e0');
      if (i) {api.stick(P(i - 1, 0, open), a, 0.05, '#9aa4b8'); api.stick(P(i - 1, 1, open), b, 0.05, '#9aa4b8');}
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      if (!open) {api.stick(a, mid, 0.07, BASE[base]); api.stick(mid, b, 0.07, BASE[PAIR[base]]);}
      else {
        api.stick(a, [a[0], a[1] - 0.4, a[2] * 0.6], 0.07, BASE[base]); api.stick(b, [b[0], b[1] + 0.4, b[2] * 0.6], 0.07, BASE[PAIR[base]]);
        if (stage === 0) {api.ball([b[0], b[1] + 0.75, b[2] * 0.6], 0.1, BASE[base], {opacity: 0.8});}
        if (stage === 1) {const r = base === 'T' ? 'U' : base; api.ball([b[0], b[1] + 0.95, b[2] * 0.5], 0.13, BASE[r], {glow: 0x221100}); }
      }
    }
    if (stage === 2) {
      const codons = seq.match(/.{3}/g), AA = {ATG: 'Met', GAA: 'Glu', GAG: 'Glu', GTA: 'Val', TTT: 'Phe', TGA: 'fim', TAA: 'fim'};
      api.ball([x0 + 2 * rise, -2.1, 0], 0.75, '#8f7bff', {opacity: 0.45}); api.label('ribossomo', [x0 + 2 * rise, -3.05, 0], {cls: 'x3d-small'});
      codons.forEach((c, i) => {const aa = AA[c] || '?'; if (aa === 'fim') return; api.ball([x0 + i * 1.1, -1.6 + i * 0.05, 1.5], 0.3, ['#ff9a3c', '#7be08f', '#6aa8ff', '#ffd84a'][i]); api.label(aa, [x0 + i * 1.1, -1.05, 1.5], {cls: 'x3d-small'}); if (i) api.stick([x0 + (i - 1) * 1.1, -1.6, 1.5], [x0 + i * 1.1, -1.6, 1.5], 0.05, '#c9d1e0');});
    }
    api.label('A', [x0 - 1.1, 1.2, 0], {color: BASE.A}); api.label('T', [x0 - 0.6, 1.2, 0], {color: BASE.T}); api.label('G', [x0 - 1.1, 0.8, 0], {color: BASE.G}); api.label('C', [x0 - 0.6, 0.8, 0], {color: BASE.C});
    api.caption([`Replicação: a dupla-hélice se abre e cada fita serve de molde (A–T, G–C) para uma fita nova. Sequência: ${seq.match(/.{3}/g).join(' ')}.`,
      'Transcrição: um trecho se abre e o RNA (bolas brilhantes) é montado com U no lugar de T.',
      'Tradução: o ribossomo lê o RNA de três em três bases (códons) e une os aminoácidos até o códon de parada.'][stage]);
  }})};
  S.t_262 = {title: 'Membrana plasmática: bicamada e transporte', distance: 12, pitch: 0.25, build: api => ({update(p) {
    const ext = +p.ext, ins = +p.inside, perm = +p.perm, osm = String(p.mode) === '1';
    for (let x = -3; x <= 3.01; x += 0.5) for (let z = -1.5; z <= 1.51; z += 0.5) {
      if (Math.abs(x) < 0.4 && Math.abs(z) < 0.4) continue;
      [1, -1].forEach(s => {api.ball([x, s * 0.75, z], 0.17, '#ff9fbf'); api.stick([x, s * 0.6, z], [x, s * 0.12, z], 0.025, '#ffd8a8');});
    }
    const ch = new api.THREE.Mesh(new api.THREE.CylinderGeometry(0.35, 0.35, 1.8, 20, 1, true), api.mat('#8f7bff', {opacity: 0.8, side: api.THREE.DoubleSide})); api.add(ch);
    api.label('meio externo', [-3.4, 2.4, 0], {cls: 'x3d-small'}); api.label('citoplasma', [-3.4, -2.4, 0], {cls: 'x3d-small'}); api.label(osm ? 'aquaporina' : 'canal', [0.5, 1.1, 0], {cls: 'x3d-small'});
    const parts = [];
    const spawn = (count, sign) => {for (let i = 0; i < count * 3; i++) parts.push({b: api.ball([0, 0, 0], osm ? 0.08 : 0.11, osm ? '#6ad4ff' : '#ffd84a'), x: Math.random() * 6 - 3, y: sign * (1.3 + Math.random() * 1.3), z: Math.random() * 3 - 1.5, s: sign});};
    spawn(osm ? Math.max(1, 10 - ext) : ext, 1); spawn(osm ? Math.max(1, 10 - ins) : ins, -1);
    parts.forEach(q => q.b.position.set(q.x, q.y, q.z));
    const net = osm ? ext - ins : ins - ext, dirOut = net > 0, flux = Math.abs(net) * perm;
    if (flux > 0.01) {api.arrow(dirOut ? [0.9, -1.8, 0] : [0.9, 1.8, 0], dirOut ? [0.9, 1.8, 0] : [0.9, -1.8, 0], '#7be08f', {r: 0.05});}
    api.tick = t => parts.forEach((q, i) => q.b.position.set(q.x + Math.sin(t + i) * 0.15, q.y + Math.cos(t * 1.3 + i) * 0.1, q.z));
    api.caption(osm ? `Osmose: a água passa para o lado com MAIS soluto (${net > 0 ? 'para fora' : net < 0 ? 'para dentro' : 'sem fluxo líquido'}).` : `Difusão: o soluto vai de onde está mais concentrado para onde está menos (${net > 0 ? 'para fora' : net < 0 ? 'para dentro' : 'equilíbrio'}). Permeabilidade ${perm}: fluxo relativo ${fmt(flux)}.`);
  }})};
  S.t_264 = {title: 'Cromossomos ao longo do ciclo celular', distance: 12, build: api => ({update(p) {
    const n = Math.round(+p.n), ph = +p.phase, cols = ['#ff6b6b', '#7be08f', '#6aa8ff', '#ffd84a', '#ff9fbf', '#8f7bff', '#ff9a3c', '#5fb6a8', '#c69bff', '#9be36f', '#f2cf3d', '#59b7ff'];
    const chrom = (at, c, len, doubled, rot = 0) => {
      const g = api.group(); g.position.set(...at); g.rotation.z = rot;
      const arm = dx => {const m = new api.THREE.Mesh(new api.THREE.CapsuleGeometry(0.09, len, 6, 12), api.mat(c)); m.position.x = dx; g.add(m);};
      if (doubled) {arm(-0.11); arm(0.11); api.ball([0, 0, 0], 0.11, '#ffffff', {parent: g});} else arm(0);
    };
    const cell = (at, R) => api.ball(at, R, '#9fc3ff', {opacity: 0.12});
    if (ph === 3) {
      [-2.1, 2.1].forEach(x => {cell([x, 0, 0], 1.9); for (let i = 0; i < 2 * n; i++) chrom([x + Math.cos(i * 2.4) * 0.9, Math.sin(i * 2.4) * 0.9, (i % 3 - 1) * 0.4], cols[i % n % 12], 0.45, false, i);});
      api.caption(`Cada célula filha recebe 2n = ${2 * n} cromossomos de uma cromátide, iguais aos da célula-mãe.`); return;
    }
    cell([0, 0, 0], 3);
    for (let i = 0; i < 2 * n; i++) {
      const c = cols[i % n % 12];
      if (ph === 0) chrom([Math.cos(i * 2.4) * 1.6, Math.sin(i * 1.7) * 1.4, Math.sin(i * 2.4) * 1.2], c, 0.7, false, i);
      else if (ph === 1) chrom([0, (i - n + 0.5) * Math.min(0.38, 4.6 / (2 * n)), 0], c, 0.6, true, Math.PI / 2);
      else [-1, 1].forEach(s => chrom([s * 1.8, (i - n + 0.5) * Math.min(0.38, 4.6 / (2 * n)), 0], c, 0.5, false, Math.PI / 2));
    }
    if (ph >= 1) [-2.8, 2.8].forEach(x => {api.ball([x, 0, 0], 0.12, '#ffffff'); for (let i = -3; i <= 3; i++) api.line([[x, 0, 0], [0, i * 0.5, 0]], '#c9d1e0', {opacity: 0.35});});
    api.caption([`G1: 2n = ${2 * n} cromossomos descondensados, cada um com uma cromátide.`, `G2/metáfase: ${2 * n} cromossomos duplicados (duas cromátides unidas pelo centrômero) alinhados no equador.`, `Anáfase: as cromátides-irmãs se separam e vão para os polos (${2 * n} para cada lado).`][ph]);
  }})};
  const VIR = ['Bacteriófago (DNA)', 'Vírus influenza', 'Retrovírus (HIV)', 'Coronavírus'];
  function virus(api, k, at) {
    const {THREE} = api;
    if (k === 0) {
      api.solid(new THREE.IcosahedronGeometry(0.9), '#8fa3c7', {opacity: 0.7, at: [at[0], at[1] + 1.2, at[2]], mat: {flat: true}});
      api.stick([at[0], at[1] + 0.3, at[2]], [at[0], at[1] - 1, at[2]], 0.16, '#9aa4b8');
      for (let i = 0; i < 6; i++) {const a = i / 6 * TAU, foot = [at[0] + Math.cos(a) * 1.1, at[1] - 1.9, at[2] + Math.sin(a) * 1.1]; api.line([[at[0], at[1] - 1, at[2]], [foot[0] * 0.5 + at[0] * 0.5, at[1] - 1.2, foot[2] * 0.5 + at[2] * 0.5], foot], '#c9d1e0');}
      return 'cápsula icosaédrica com DNA, cauda e fibras que injetam o material genético na bactéria';
    }
    api.ball(at, 1.25, k === 2 ? '#ffb35a' : '#ff9fbf', {opacity: 0.85});
    const n = k === 3 ? 26 : 34;
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, d = [Math.cos(a) * r, y, Math.sin(a) * r];
      const base = [at[0] + d[0] * 1.25, at[1] + d[1] * 1.25, at[2] + d[2] * 1.25], tip = [at[0] + d[0] * 1.6, at[1] + d[1] * 1.6, at[2] + d[2] * 1.6];
      api.stick(base, tip, 0.04, k === 3 ? '#ff6b5a' : i % 3 ? '#7be08f' : '#6aa8ff');
      if (k === 3) api.ball(tip, 0.1, '#ff6b5a');
    }
    if (k === 2) {const c = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.2, 24), api.mat('#8f7bff', {opacity: 0.9})); c.position.set(...at); c.rotation.z = 0.5; api.add(c);}
    return ['', 'envelope com espículas de hemaglutinina e neuraminidase; RNA segmentado', 'envelope e capsídeo cônico com RNA e transcriptase reversa', 'envelope com espículas S em forma de coroa; RNA'][k];
  }
  S.t_289 = {title: 'Vírus lado a lado', distance: 12, build: api => ({update(p) {
    const A = +p.a, B = +p.b, a = virus(api, A, [-2.6, 0, 0]), b = virus(api, B, [2.6, 0, 0]);
    api.label('A: ' + VIR[A], [-2.6, 2.6, 0]); api.label('B: ' + VIR[B], [2.6, 2.6, 0]);
    api.caption(`A — ${VIR[A]}: ${a}. B — ${VIR[B]}: ${b}.`);
  }})};
})();
