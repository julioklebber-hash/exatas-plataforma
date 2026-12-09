/* 3D scenes: atoms, orbitals, bonds and molecules. Each reacts to the Lab's own controls. */
(() => {
  'use strict';
  const S = window.EXATAS_SCENES3D, CPK = window.ExatasScenes.CPK;
  const TAU = Math.PI * 2;
  const v = (a, s = 1) => [a[0] * s, a[1] * s, a[2] * s];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const norm = a => {const l = Math.hypot(...a) || 1; return v(a, 1 / l);};
  const TET = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(norm);
  const SYM = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca'];
  const AUFBAU = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2], ['3d', 10]];

  // Shared atom drawings ---------------------------------------------------
  function bohrAtom(api, levels, from, to, o = {}) {
    const {THREE} = api, radius = n => 0.55 + n * 0.62;
    api.ball([0, 0, 0], 0.34, '#ff6b5a', {glow: 0x551a10});
    api.label('núcleo', [0, -0.62, 0], {cls: 'x3d-small'});
    for (let n = 1; n <= levels; n++) {
      const hot = n === from || n === to;
      api.circle(radius(n), hot ? '#ffd84a' : '#8fa3c7', {opacity: hot ? 1 : 0.45});
      api.label('n=' + n, [radius(n) + 0.05, 0.18, 0], {cls: 'x3d-small'});
    }
    if (!from) return;
    const e = api.ball([radius(from), 0, 0], 0.13, CPK.e, {glow: 0x665500});
    const ghost = to && to !== from ? api.ball([radius(to), 0, 0], 0.1, CPK.e, {opacity: 0.35}) : null;
    const emits = to && to < from;
    let photon = null;
    if (to && to !== from) {
      const pts = [], start = radius(Math.max(from, to)) + 0.2;
      for (let i = 0; i <= 80; i++) {const x = start + i * 0.05; pts.push([x * Math.cos(0.5), Math.sin(i * 0.55) * 0.16 + 0.6, x * Math.sin(0.5)]);}
      photon = api.line(pts, emits ? '#ff9a3c' : '#6ad4ff');
      api.label(emits ? 'fóton emitido' : 'fóton absorvido', [pts[60][0], 1.05, pts[60][2]], {color: emits ? '#ff9a3c' : '#6ad4ff'});
    }
    api.tick = t => {
      const w = 1.6 / from;
      e.position.set(Math.cos(t * w) * radius(from), 0, Math.sin(t * w) * radius(from));
      if (ghost) ghost.position.set(Math.cos(t * w + Math.PI) * radius(to), 0, Math.sin(t * w + Math.PI) * radius(to));
      if (photon) photon.material.opacity = 0.55 + 0.45 * Math.sin(t * 4), photon.material.transparent = true;
    };
    return o;
  }
  function historicAtom(api, model, from, to) {
    if (model === 'dalton') {
      api.ball([0, 0, 0], 1.7, '#7d8aa6', {rough: 0.8});
      api.label('esfera maciça e indivisível', [0, 2.3, 0]);
      return 'Dalton: o átomo como uma esfera maciça, indivisível e sem partes internas.';
    }
    if (model === 'thomson') {
      api.ball([0, 0, 0], 2, '#f08aa8', {opacity: 0.38});
      const pts = [[0.8, 0.6, 0.3], [-0.9, 0.2, 0.7], [0.1, -0.9, -0.6], [-0.3, 1.1, -0.5], [1, -0.5, -0.4], [-0.8, -0.7, 0.1], [0.3, 0.1, 1.2], [-0.2, -0.2, -1.3]];
      pts.forEach(p => api.ball(p, 0.16, '#4ea0ff'));
      api.label('massa positiva', [0, 2.4, 0]); api.label('elétrons (−)', [1.3, -1.3, 0]);
      return 'Thomson: elétrons negativos espalhados em uma massa positiva ("pudim de passas").';
    }
    if (model === 'rutherford') {
      api.ball([0, 0, 0], 0.16, '#ff6b5a', {glow: 0x551a10});
      const orbits = [[0.3, 0, 0], [1.2, 0.4, 0], [-0.7, 0, 0.9]].map((rot, i) => {
        api.circle(1.4 + i * 0.55, '#8fa3c7', {rot, opacity: 0.5});
        return {rot, r: 1.4 + i * 0.55, b: api.ball([0, 0, 0], 0.12, CPK.e, {glow: 0x665500})};
      });
      // A few alpha particles: most cross, one is deflected near the nucleus.
      [[-0.9, 1], [0.05, -1], [1.1, 1]].forEach(([y, s], i) => {
        const pts = i === 1 ? [[-5, y, 0], [-0.3, y, 0], [-3.5, y + 2.2 * s, 0]] : [[-5, y, 0], [5, y + (i ? -0.15 : 0.1), 0]];
        api.line(pts, '#7ee3a1', {dashed: true});
      });
      api.label('partículas α', [-4.6, 1.35, 0], {color: '#7ee3a1'}); api.label('núcleo pequeno e denso', [0, -0.5, 0], {cls: 'x3d-small'});
      api.tick = t => orbits.forEach((o, i) => {
        const a = t * (1.2 - i * 0.25), x = Math.cos(a) * o.r, z = Math.sin(a) * o.r;
        const p = new api.THREE.Vector3(x, 0, z).applyEuler(new api.THREE.Euler(...o.rot)); o.b.position.copy(p);
      });
      return 'Rutherford: quase toda a massa num núcleo minúsculo; a maioria das partículas α atravessa, poucas são muito desviadas.';
    }
    bohrAtom(api, 6, from, to);
    return from === to ? 'Bohr: o elétron ocupa níveis de energia permitidos. Escolha níveis diferentes para ver uma transição.'
      : `Bohr: o elétron passa de n=${from} para n=${to} e ${to < from ? 'emite' : 'absorve'} um fóton com energia igual à diferença entre os níveis.`;
  }
  S.t_209 = {title: 'Modelos atômicos em 3D', distance: 11, build: api => ({update(p) {api.caption(historicAtom(api, p.model, +p.from, +p.to));}})};
  S.t_183 = {title: 'Modelos atômicos e espectros', distance: 11, build: api => ({update(p) {api.caption(historicAtom(api, p.model, +p.n1, +p.n2));}})};
  S.t_204 = {title: 'Átomo de Bohr: níveis e transições', distance: 13, build: api => ({update(p) {
    const a = +p.n1, b = +p.n2; bohrAtom(api, Math.max(6, a, b), a, b);
    api.caption(a === b ? 'Mesmo nível: não há transição.' : `Transição n=${a} → n=${b}: ${b < a ? 'emissão' : 'absorção'} de um fóton. O raio da órbita cresce com n².`);
  }})};

  // Orbitals -----------------------------------------------------------------
  function lobe(api, dir, len, color, o = {}) {
    const {THREE} = api, g = new THREE.SphereGeometry(1, 28, 18);
    const m = new THREE.Mesh(g, api.mat(color, {opacity: o.opacity ?? 0.55}));
    m.scale.set(len * 0.32, len * 0.5, len * 0.32);
    const d = new THREE.Vector3(...norm(dir));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    m.position.copy(d.multiplyScalar(len * 0.5 + (o.offset || 0))).add(new THREE.Vector3(...(o.at || [0, 0, 0])));
    return api.add(m, o.parent);
  }
  function orbitalShape(api, kind, n, at = [0, 0, 0]) {
    const s = 0.8 + n * 0.45;
    if (kind === 's') return api.ball(at, s, '#59b7ff', {opacity: 0.35});
    if (kind === 'p') {[[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((d, i) => [1, -1].forEach(k => lobe(api, v(d, k), s * 1.2, ['#ff7a8a', '#7affb0', '#7aa8ff'][i], {at, opacity: 0.5}))); return;}
    [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0]].forEach(d => lobe(api, d, s * 1.1, '#ffb35a', {at, opacity: 0.5}));
  }
  S.t_210 = {title: 'Camadas eletrônicas e orbital em destaque', distance: 12, build: api => ({update(p) {
    const z = +p.z, e = Math.max(0, z - +p.charge);
    let left = e; const occ = {};
    for (const [o, cap] of AUFBAU) {const k = Math.min(cap, left); occ[o] = k; left -= k;}
    const shells = [1, 2, 3, 4].map(n => Object.entries(occ).filter(([o]) => +o[0] === n).reduce((s, [, k]) => s + k, 0));
    api.ball([0, 0, 0], 0.32, '#ff6b5a', {glow: 0x551a10});
    api.label(SYM[z] || 'Z=' + z, [0, 0.62, 0]);
    shells.forEach((count, i) => {
      if (!count) return;
      const r = 1.1 + i * 0.85;
      api.circle(r, '#8fa3c7', {opacity: 0.5});
      for (let k = 0; k < count; k++) {const a = k / count * TAU + i * 0.3; api.ball([Math.cos(a) * r, 0, Math.sin(a) * r], 0.11, CPK.e, {glow: 0x554400});}
      api.label(['K', 'L', 'M', 'N'][i] + ': ' + count, [r * 0.72, 0.35 + i * 0.12, -r * 0.72], {cls: 'x3d-small'});
    });
    const f = String(p.focus), n = +f[0], kind = f[1];
    orbitalShape(api, kind, n);
    api.caption(`${SYM[z] || 'Z=' + z}${+p.charge ? ' (carga ' + (+p.charge > 0 ? '+' : '') + p.charge + ')' : ''}: ${e} elétrons. Orbital ${f} em destaque (${kind === 's' ? 'esférico' : kind === 'p' ? 'três lobos duplos px, py, pz' : 'lobos em trevo'}), com ${occ[f] || 0} elétron(s).`);
  }})};

  // Bonds --------------------------------------------------------------------
  function lattice(api, a, b, n, size, jitter = 0, o = {}) {
    const h = (n - 1) / 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      const odd = (i + j + k) % 2, rnd = () => (Math.random() - 0.5) * jitter;
      api.ball([(i - h) * size + rnd(), (j - h) * size + rnd(), (k - h) * size + rnd()], odd ? b.r : a.r, odd ? b.c : a.c, o);
    }
  }
  S.t_212 = {title: 'Ligações químicas em 3D', distance: 11, build: api => ({update(p) {
    const st = +p.stage, molten = p.phase === 'molten';
    if (p.system === 'NaCl' || p.system === 'MgO') {
      const A = p.system === 'NaCl' ? {s: 'Na', c: CPK.Na, r: 0.32} : {s: 'Mg', c: CPK.Mg, r: 0.3}, B = p.system === 'NaCl' ? {s: 'Cl', c: CPK.Cl, r: 0.5} : {s: 'O', c: CPK.O, r: 0.45};
      const q = p.system === 'NaCl' ? 1 : 2;
      if (st < 2) {
        api.ball([-1.8, 0, 0], st ? A.r : A.r * 1.6, A.c); api.ball([1.8, 0, 0], st ? B.r : B.r * 0.85, B.c);
        api.label(st ? A.s + (q > 1 ? q : '') + '+' : A.s, [-1.8, 1.1, 0]); api.label(st ? B.s + (q > 1 ? q : '') + '−' : B.s, [1.8, 1.1, 0]);
        for (let i = 0; i < q; i++) {const e = api.ball([st ? 1.1 : -0.9, 0.3 - i * 0.6, 0], 0.11, CPK.e, {glow: 0x554400}); if (!st) api.arrow([-0.7, 0.3 - i * 0.6, 0], [0.9, 0.3 - i * 0.6, 0], '#ffd84a', {r: 0.025});}
        api.caption(st ? `Os íons ${A.s}${q > 1 ? q : ''}+ e ${B.s}${q > 1 ? q : ''}− se atraem eletrostaticamente.` : `${A.s} transfere ${q} elétron(s) para ${B.s}.`);
        return;
      }
      lattice(api, {c: A.c, r: A.r * 0.75}, {c: B.c, r: B.r * 0.75}, 4, 1.05, molten ? 0.55 : 0);
      api.caption(molten ? 'Fundido: os íons se movem livremente e o líquido conduz corrente.' : 'Retículo cristalino iônico: cada íon fica cercado por íons de carga oposta. No sólido os íons não se deslocam.');
      return;
    }
    if (p.system === 'H2') {
      const d = st === 0 ? 3 : st === 1 ? 1.6 : 0.95;
      api.ball([-d / 2, 0, 0], 0.45, CPK.H); api.ball([d / 2, 0, 0], 0.45, CPK.H);
      if (st === 2) {const c = api.ball([0, 0, 0], 1, '#59b7ff', {opacity: 0.3}); c.scale.set(1.55, 0.95, 0.95);}
      else [-d / 2, d / 2].forEach(x => api.ball([x, 0, 0], 0.85, '#59b7ff', {opacity: 0.22}));
      api.label('H', [-d / 2, 0.8, 0]); api.label('H', [d / 2, 0.8, 0]);
      api.caption(st === 2 ? 'Ligação covalente: o par de elétrons é compartilhado na região entre os núcleos.' : 'Os átomos se aproximam e as nuvens eletrônicas começam a se sobrepor.');
      return;
    }
    // Metallic copper: cations in a lattice and a sea of delocalized electrons.
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++) api.ball([(i - 1.5) * 1.05, (k - 1) * 1.05, (j - 1.5) * 1.05], 0.36, CPK.Cu, {metal: 0.6, rough: 0.3});
    const es = Array.from({length: 40}, () => api.ball([0, 0, 0], 0.07, CPK.e, {glow: 0x554400}));
    const seeds = es.map(() => [Math.random() * 10, Math.random() * 10, Math.random() * 10]);
    api.tick = t => es.forEach((e, i) => {const s = seeds[i], k = molten ? 1.4 : 0.8; e.position.set(Math.sin(t * k + s[0]) * 2, Math.sin(t * k * 0.8 + s[1]) * 1.3, Math.cos(t * k * 0.9 + s[2]) * 2);});
    api.caption('Ligação metálica: cátions Cu organizados e elétrons livres em movimento ("mar de elétrons"), por isso o metal conduz.');
  }})};

  // VSEPR molecules ----------------------------------------------------------
  const MOL = {
    CO2: {center: 'C', atoms: [['O', [1, 0, 0], 2], ['O', [-1, 0, 0], 2]], lp: [], name: 'Linear (180°)', polar: false, ang: 180},
    H2O: {center: 'O', atoms: [['H', [Math.sin(0.912), -Math.cos(0.912), 0]], ['H', [-Math.sin(0.912), -Math.cos(0.912), 0]]], lp: [[0.6, 0.55, 0.58], [-0.6, 0.55, -0.58]], name: 'Angular (≈104,5°)', polar: true, ang: 104.5},
    NH3: {center: 'N', atoms: [0, 1, 2].map(i => ['H', [Math.cos(i * TAU / 3) * 0.94, -0.33, Math.sin(i * TAU / 3) * 0.94]]), lp: [[0, 1, 0]], name: 'Piramidal (≈107°)', polar: true, ang: 107},
    CH4: {center: 'C', atoms: TET.map(d => ['H', d]), lp: [], name: 'Tetraédrica (109,5°)', polar: false, ang: 109.5},
    BF3: {center: 'B', atoms: [0, 1, 2].map(i => ['F', [Math.cos(i * TAU / 3), 0, Math.sin(i * TAU / 3)]]), lp: [], name: 'Trigonal plana (120°)', polar: false, ang: 120}
  };
  const EN = {H: 2.2, C: 2.55, N: 3.04, O: 3.44, F: 3.98, B: 2.04, Cl: 3.16};
  function molecule(api, m, at = [0, 0, 0], o = {}) {
    const L = o.len || 1.6;
    api.ball(at, 0.5, CPK[m.center]);
    if (!o.noLabels) api.label(m.center, add(at, [0, 0.85, 0]));
    m.atoms.forEach(([el, d, order]) => {
      const pos = add(at, v(norm(d), L));
      api.bond(at, pos, order || 1, 0.11, '#c9d1e0');
      api.ball(pos, el === 'H' ? 0.3 : 0.42, CPK[el]);
      if (!o.noLabels) api.label(el, add(pos, [0, 0.6, 0]), {cls: 'x3d-small'});
    });
    m.lp.forEach(d => lobe(api, d, 1.1, '#c69bff', {at, opacity: 0.38}));
  }
  S.t_213 = {title: 'Geometria molecular (VSEPR) e polaridade', distance: 9, build: api => ({update(p) {
    let m = MOL[p.molecule];
    if (p.molecule === 'model') {
      const half = (+p.angle) / 2 * Math.PI / 180;
      m = {center: 'A', atoms: [['B', [Math.sin(half), -Math.cos(half), 0]], ['B', [-Math.sin(half), -Math.cos(half), 0]]], lp: [], name: 'Modelo AB₂ com ângulo ' + p.angle + '°', ang: +p.angle};
      CPK.A = '#8f7bff'; CPK.B = '#ffb35a';
    }
    molecule(api, m);
    if (p.view === 'dipoles') {
      let sum = [0, 0, 0];
      m.atoms.forEach(([el, d]) => {
        const k = (EN[el] ?? 3) - (EN[m.center] ?? 2.5), dir = v(norm(d), Math.sign(k || 1) * (m.center === 'A' ? 1 : 1));
        const mag = m.center === 'A' ? 1 : Math.abs(k);
        sum = add(sum, v(dir, mag));
        if (mag > 0.05) {
          const nd = norm(d), side = v(norm(Math.abs(nd[2]) > 0.9 ? [1, 0, 0] : [nd[1], -nd[0], 0]), 0.3), toCenter = m.center !== 'A' && k < 0;
          const outer = add(v(nd, 1.3), side), inner = add(v(nd, 0.5), side);
          api.arrow(toCenter ? outer : inner, toCenter ? inner : outer, '#ff9a3c', {r: 0.03, head: 0.22});
        }
      });
      const len = Math.hypot(...sum);
      if (len > 0.08) {api.arrow([0, 0, 0], v(norm(sum), 1.2 + len), '#ff4f7b', {r: 0.06}); api.label('μ resultante', v(norm(sum), 1.6 + len), {color: '#ff4f7b'});}
      api.caption(`${m.name}. ${len > 0.08 ? 'Os dipolos não se anulam: molécula polar.' : 'Os dipolos se cancelam pela simetria: molécula apolar.'}`);
    } else api.caption(`${m.name}. Pares de elétrons (ligantes e livres, em lilás) se afastam ao máximo.`);
  }})};

  // Hybridization: two systems side by side ---------------------------------
  const HYB = [
    {name: 'Metano · sp³', dirs: TET, p: 0},
    {name: 'Eteno · sp²', dirs: [0, 1, 2].map(i => [Math.cos(i * TAU / 3), Math.sin(i * TAU / 3), 0]), p: 1},
    {name: 'Etino · sp', dirs: [[1, 0, 0], [-1, 0, 0]], p: 2},
    {name: 'Água · sp³ (2 pares livres)', dirs: TET, p: 0, lp: 2}
  ];
  function hybrid(api, h, at) {
    api.ball(at, 0.28, CPK.C);
    h.dirs.forEach((d, i) => lobe(api, d, 1.5, h.lp && i >= 4 - h.lp ? '#c69bff' : '#59b7ff', {at, opacity: 0.55, offset: -0.15}));
    const pDirs = [[0, 0, 1], [0, 1, 0]].slice(0, h.p);
    pDirs.forEach(d => [1, -1].forEach(k => lobe(api, v(d, k), 1.2, '#ff7a8a', {at, opacity: 0.45})));
    api.label(h.name, add(at, [0, -2.3, 0]));
  }
  S.t_244 = {title: 'Orbitais híbridos lado a lado', distance: 12, build: api => ({update(p) {
    const a = HYB[+p.a] || HYB[0], b = HYB[+p.b] || HYB[1];
    hybrid(api, a, [-2.6, 0.3, 0]); hybrid(api, b, [2.6, 0.3, 0]);
    api.caption('Azul: orbitais híbridos (ligações σ e pares). Vermelho: orbitais p puros, que formam ligações π. Lilás: pares de elétrons livres.');
  }})};

  // Ionic crystals: unit cells ------------------------------------------------
  function cell(api, kind, at) {
    const {THREE} = api, s = 2.2, h = s / 2, P = (x, y, z) => add(at, [x * s - h, y * s - h, z * s - h]);
    api.solid(new THREE.BoxGeometry(s, s, s), '#8fa3c7', {opacity: 0.06, at, edgeOpacity: 0.7});
    const corners = [], faces = [], edges = [], tet = [];
    for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) corners.push([x, y, z]);
    [[0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5]].forEach(f => faces.push(f));
    [[0.5, 0, 0], [0.5, 1, 0], [0.5, 0, 1], [0.5, 1, 1], [0, 0.5, 0], [1, 0.5, 0], [0, 0.5, 1], [1, 0.5, 1], [0, 0, 0.5], [1, 0, 0.5], [0, 1, 0.5], [1, 1, 0.5]].forEach(e => edges.push(e));
    for (const x of [0.25, 0.75]) for (const y of [0.25, 0.75]) for (const z of [0.25, 0.75]) tet.push([x, y, z]);
    const put = (list, el, r) => list.forEach(q => api.ball(P(...q), r, CPK[el]));
    if (kind === 0) {put([...corners, ...faces], 'Cl', 0.3); put([...edges, [0.5, 0.5, 0.5]], 'Na', 0.2); return ['NaCl · Na⁺ (lilás) e Cl⁻ (verde), coordenação 6:6'];}
    if (kind === 1) {put(corners, 'Cl', 0.32); put([[0.5, 0.5, 0.5]], 'Cs', 0.42); return ['CsCl · Cs⁺ no centro do cubo, coordenação 8:8'];}
    if (kind === 2) {put([...corners, ...faces], 'Ca', 0.3); put(tet, 'F', 0.2); return ['CaF₂ · F⁻ nos 8 interstícios tetraédricos'];}
    put([...corners, ...faces], 'S', 0.3); put(tet.filter((q, i) => [0, 3, 5, 6].includes(i)), 'Zn', 0.2); return ['ZnS · Zn²⁺ em metade dos interstícios tetraédricos'];
  }
  S.t_247 = {title: 'Células unitárias de cristais iônicos', distance: 11, build: api => ({update(p) {
    const a = cell(api, +p.a, [-2.1, 0, 0])[0], b = cell(api, +p.b, [2.1, 0, 0])[0];
    api.label('A', [-2.1, 1.7, 0]); api.label('B', [2.1, 1.7, 0]);
    api.caption('A: ' + a + '. B: ' + b + '.');
  }})};

  // Stereoisomers ------------------------------------------------------------
  function chain(api, atoms, bonds, at, scale = 1) {
    const P = atoms.map(a => add(at, v(a[1], scale)));
    bonds.forEach(([i, j, o]) => api.bond(P[i], P[j], o || 1, 0.09, '#c9d1e0'));
    atoms.forEach((a, i) => api.ball(P[i], a[0] === 'H' ? 0.22 : 0.36, CPK[a[0]] || a[0]));
    return P;
  }
  function stereo(api, k, at) {
    if (k === 0) {
      const cis = [['C', [-0.65, 0, 0]], ['C', [0.65, 0, 0]], ['C', [-1.4, 1.2, 0]], ['C', [1.4, 1.2, 0]], ['H', [-1.4, -1.1, 0]], ['H', [1.4, -1.1, 0]]];
      const trans = [['C', [-0.65, 0, 0]], ['C', [0.65, 0, 0]], ['C', [-1.4, 1.2, 0]], ['C', [1.4, -1.2, 0]], ['H', [-1.4, -1.1, 0]], ['H', [1.4, 1.1, 0]]];
      const bonds = [[0, 1, 2], [0, 2], [1, 3], [0, 4], [1, 5]];
      chain(api, cis, bonds, add(at, [0, 1.4, 0]), 0.8); chain(api, trans, bonds, add(at, [0, -1.4, 0]), 0.8);
      api.label('cis', add(at, [-2, 1.6, 0])); api.label('trans', add(at, [-2, -1.2, 0]));
      return 'but-2-eno: a dupla impede a rotação, então cis e trans são compostos diferentes.';
    }
    if (k === 1) {
      const sub = (m) => [['C', [0, 0, 0]], ['O', v(TET[0], 1.3)], ['C', v(TET[1], 1.3)], ['H', v(TET[2], 1.1)], ['C', v(TET[3], 1.3)]].map(([e, p]) => [e, [p[0] * m, p[1], p[2]]]);
      const bonds = [[0, 1], [0, 2], [0, 3], [0, 4]];
      chain(api, sub(1), bonds, add(at, [-1.5, 0, 0]), 0.9); chain(api, sub(-1), bonds, add(at, [1.5, 0, 0]), 0.9);
      api.solid(new api.THREE.PlaneGeometry(0.02, 3.2), '#9fc3ff', {opacity: 0.25, at, edges: false});
      api.line([add(at, [0, -1.8, 0]), add(at, [0, 1.8, 0])], '#9fc3ff', {dashed: true});
      api.label('espelho', add(at, [0, 2.1, 0]), {cls: 'x3d-small'});
      return 'Ácido lático: carbono quiral com 4 grupos diferentes. As duas formas são imagens especulares não sobreponíveis (enantiômeros).';
    }
    if (k === 2) {
      chain(api, [['C', [-0.65, 0, 0]], ['C', [0.65, 0, 0]], ['C', [-1.4, 1.1, 0]], ['C', [-1.4, -1.1, 0]], ['H', [1.3, 1, 0]], ['H', [1.3, -1, 0]]], [[0, 1, 2], [0, 2], [0, 3], [1, 4], [1, 5]], at, 0.9);
      return '2-metilpropeno: um carbono da dupla tem dois grupos iguais, então não existe isomeria cis/trans.';
    }
    const half = (m, y) => [['C', [0, y, 0]], ['O', [0.9 * m, y + 0.6, 0.5]], ['H', [-0.8 * m, y + 0.3, 0.6]], ['C', [0.6, y + (y > 0 ? 1.1 : -1.1), -0.4]]];
    chain(api, [...half(1, 0.6), ...half(-1, -0.6)], [[0, 4], [0, 1], [0, 2], [0, 3], [4, 5], [4, 6], [4, 7]], at, 0.95);
    api.solid(new api.THREE.PlaneGeometry(3, 0.02), '#9fc3ff', {opacity: 0.3, at, edges: false});
    return 'Ácido tartárico meso: tem dois centros quirais, mas um plano de simetria interno torna a molécula aquiral.';
  }
  S.t_237 = {title: 'Isomeria espacial em 3D', distance: 12, build: api => ({update(p) {
    const a = stereo(api, +p.a, [-3, 0, 0]), b = stereo(api, +p.b, [3, 0, 0]);
    api.label('A', [-3, 2.9, 0]); api.label('B', [3, 2.9, 0]);
    api.caption('A — ' + a + ' B — ' + b);
  }})};

  // Rings and aromaticity -----------------------------------------------------
  function ring(api, k, at) {
    const n = [6, 4, 8, 5][k], R = [1.35, 0.95, 1.7, 1.15][k], planar = k !== 2;
    const P = Array.from({length: n}, (_, i) => {const a = i / n * TAU; return add(at, [Math.cos(a) * R, planar ? 0 : (i % 2 ? 0.45 : -0.45), Math.sin(a) * R]);});
    P.forEach((q, i) => {
      api.bond(q, P[(i + 1) % n], k === 1 || k === 2 ? (i % 2 ? 2 : 1) : 1, 0.09, '#c9d1e0');
      api.ball(q, 0.3, CPK.C);
      const out = add(q, v(norm([q[0] - at[0], 0, q[2] - at[2]]), 0.85));
      api.stick(q, out, 0.06, '#c9d1e0'); api.ball(out, 0.18, CPK.H);
    });
    const aromatic = k === 0 || k === 3;
    if (aromatic) [0.45, -0.45].forEach(y => {const t = new api.THREE.Mesh(new api.THREE.TorusGeometry(R, 0.22, 16, 48), api.mat('#59b7ff', {opacity: 0.38})); t.rotation.x = Math.PI / 2; t.position.set(at[0], at[1] + y, at[2]); api.add(t);});
    return [['Benzeno', 'Ciclobutadieno', 'Ciclooctatetraeno', 'Ânion ciclopentadienila'][k], aromatic, 4 * 0 + [6, 4, 8, 6][k]];
  }
  S.t_256 = {title: 'Anéis: quem é aromático?', distance: 11, pitch: 0.75, build: api => ({update(p) {
    const A = ring(api, +p.a, [-2.4, 0, 0]), B = ring(api, +p.b, [2.4, 0, 0]);
    const t = x => `${x[0]} (${x[2]} elétrons π) ${x[1] ? 'é aromático: anel plano com nuvem π contínua (regra 4n+2)' : 'não é aromático'}`;
    api.label(A[0], [-2.4, -1.6, 0]); api.label(B[0], [2.4, -1.6, 0]);
    api.caption(t(A) + '. ' + t(B) + '.');
  }})};

  // Coordination complexes ---------------------------------------------------
  const CX = [
    {name: '[Co(NH₃)₆]³⁺ · octaédrico', m: 'Co', L: 'N', dirs: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]},
    {name: '[Fe(CN)₆]⁴⁻ · octaédrico', m: 'Fe', L: 'C', tip: 'N', dirs: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]},
    {name: '[Ag(NH₃)₂]⁺ · linear', m: 'Ag', L: 'N', dirs: [[1, 0, 0], [-1, 0, 0]]},
    {name: '[Co(en)₃]³⁺ · octaédrico quelato', m: 'Co', L: 'N', chel: true, dirs: [[1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]}
  ];
  function complex(api, c, at) {
    api.ball(at, 0.45, CPK[c.m], {metal: 0.5, rough: 0.3});
    const P = c.dirs.map(d => add(at, v(d, 1.5)));
    P.forEach(q => {api.stick(at, q, 0.06, '#9aa4b8'); api.ball(q, 0.28, CPK[c.L]); if (c.tip) {const t = add(q, v(norm([q[0] - at[0], q[1] - at[1], q[2] - at[2]]), 0.6)); api.stick(q, t, 0.06, '#c9d1e0'); api.ball(t, 0.24, CPK[c.tip]);}});
    if (c.chel) for (let i = 0; i < 6; i += 2) {const m = add(v(add(P[i], P[i + 1]), 0.5), v(norm(add(c.dirs[i], c.dirs[i + 1])), 0.7)); api.line([P[i], m, P[i + 1]], '#ffb35a'); api.ball(m, 0.16, CPK.C);}
    if (c.dirs.length === 6) {const o = new api.THREE.OctahedronGeometry(1.5); const g = api.solid(o, '#8fa3c7', {opacity: 0.08, edgeOpacity: 0.35}); g.position.set(...at);}
    api.label(c.name, add(at, [0, -2.3, 0]));
  }
  S.t_248 = {title: 'Compostos de coordenação em 3D', distance: 12, build: api => ({update(p) {
    complex(api, CX[+p.a] || CX[0], [-2.6, 0.3, 0]); complex(api, CX[+p.b] || CX[1], [2.6, 0.3, 0]);
    api.caption('O metal central recebe pares de elétrons dos ligantes. O número de ligantes e sua posição definem a geometria.');
  }})};

  // Conformations (sawhorse) -----------------------------------------------------
  S.t_257 = {title: 'Conformações do butano (C2–C3)', distance: 9, build: api => ({update(p) {
    const th = (+p.angle) * Math.PI / 180, A = [-0.8, 0, 0], B = [0.8, 0, 0];
    api.stick(A, B, 0.1, '#c9d1e0'); api.ball(A, 0.34, CPK.C); api.ball(B, 0.34, CPK.C);
    const sub = (c, sign, rot) => [0, 1, 2].map(i => {const a = i * TAU / 3 + rot; return [c[0] + sign * 0.45, c[1] + Math.cos(a) * 1.05, c[2] + Math.sin(a) * 1.05];});
    sub(A, -1, 0).forEach((q, i) => {api.stick(A, q, 0.06, '#c9d1e0'); api.ball(q, i ? 0.2 : 0.32, i ? CPK.H : '#7fb069');});
    sub(B, 1, th).forEach((q, i) => {api.stick(B, q, 0.06, '#c9d1e0'); api.ball(q, i ? 0.2 : 0.32, i ? CPK.H : '#7fb069');});
    api.label('CH₃', add(sub(A, -1, 0)[0], [0, 0.45, 0]), {color: '#7fb069'}); api.label('CH₃', add(sub(B, 1, th)[0], [0, 0.45, 0]), {color: '#7fb069'});
    const d = ((+p.angle % 360) + 360) % 360, name = Math.abs(d - 180) < 15 ? 'anti (mais estável)' : (Math.abs(d - 60) < 15 || Math.abs(d - 300) < 15) ? 'gauche' : d < 15 || d > 345 ? 'eclipsada sin (menos estável)' : (Math.abs(d - 120) < 15 || Math.abs(d - 240) < 15) ? 'eclipsada' : 'intermediária';
    api.caption(`Ângulo diedro entre os grupos CH₃: ${p.angle}° — conformação ${name}. Girar a ligação simples não muda a conectividade.`);
  }})};

  // Hydrocarbon chains ---------------------------------------------------------
  S.t_232 = {title: 'Cadeia carbônica em bolas e varetas', distance: 13, build: api => ({update(p) {
    const n = Math.max(3, Math.min(10, +p.n)), kind = +p.kind, C = [];
    if (kind === 3) for (let i = 0; i < n; i++) {const a = i / n * TAU, R = 0.75 / Math.sin(Math.PI / n); C.push([Math.cos(a) * R, (i % 2 ? 0.25 : -0.25) * (n > 4 ? 1 : 0), Math.sin(a) * R]);}
    else for (let i = 0; i < n; i++) C.push([(i - (n - 1) / 2) * 1.25, kind === 2 && (i === 1 || i === 2) ? 0 : (i % 2 ? 0.42 : -0.42), 0]);
    if (kind === 2) {C[2][1] = C[1][1]; C[0][1] = C[1][1]; C[0][0] = C[1][0] - 1.25; }
    const bondOrder = i => kind === 1 && i === 0 ? 2 : kind === 2 && i === 1 ? 3 : 1;
    const links = kind === 3 ? n : n - 1;
    for (let i = 0; i < links; i++) api.bond(C[i], C[(i + 1) % n], bondOrder(i), 0.09, '#c9d1e0');
    C.forEach((c, i) => {
      const used = kind === 3 ? 2 : (i > 0 ? bondOrder(i - 1) : 0) + (i < n - 1 ? bondOrder(i) : 0);
      const u = kind === 3 ? norm([c[0], 0, c[2]]) : [0, c[1] >= 0 ? 1 : -1, 0];
      const cands = kind === 3 ? [add(u, [0, 0.9, 0]), add(u, [0, -0.9, 0])]
        : [...(i === 0 ? [[-1, 0.3 * u[1], 0]] : []), ...(i === n - 1 ? [[1, 0.3 * u[1], 0]] : []), add(u, [0, 0, 0.95]), add(u, [0, 0, -0.95]), u];
      cands.slice(0, Math.max(0, 4 - used)).forEach(d => {const q = add(c, v(norm(d), 0.95)); api.stick(c, q, 0.05, '#c9d1e0'); api.ball(q, 0.2, CPK.H);});
      api.ball(c, 0.33, CPK.C);
    });
    const H = kind === 0 ? 2 * n + 2 : kind === 3 || kind === 1 ? 2 * n : 2 * n - 2;
    api.caption(`${['Alcano', 'Alceno', 'Alcino', 'Cicloalcano'][kind]} com ${n} carbonos: C${n}H${H}. ${['Só ligações simples (sp³, ziguezague).', 'Uma dupla ligação: carbonos sp² e trecho plano.', 'Uma tripla: carbonos sp e trecho linear.', 'Cadeia fechada em anel.'][kind]}`);
  }})};

  // Polymers --------------------------------------------------------------------
  S.t_241 = {title: 'Cadeia polimérica (trecho)', distance: 13, build: api => ({update(p) {
    const n = +p.n, k = +p.poly, show = Math.min(n, 36), colors = [['#9aa4b8', '#9aa4b8'], ['#9aa4b8', CPK.Cl], ['#e5483f', '#ffb35a']][k] || ['#9aa4b8', '#9aa4b8'];
    let prev = null;
    for (let i = 0; i < show; i++) {
      const a = i * 0.55, q = [Math.cos(a) * 1.6, (i - show / 2) * 0.22, Math.sin(a) * 1.6];
      if (prev) api.stick(prev, q, 0.07, '#c9d1e0');
      api.ball(q, 0.28, colors[i % 2]); prev = q;
    }
    api.label(['Polietileno (–CH₂–CH₂–)', 'PVC (–CH₂–CHCl–)', 'PET (poliéster)'][k] || '', [0, show * 0.11 + 0.8, 0]);
    api.caption(`Mostrando ${show} de ${n} unidades repetitivas. A cadeia real é muito mais longa e se enrola no espaço.`);
  }})};
})();
