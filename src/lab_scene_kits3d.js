/* Kits 3D por matéria: peças prontas para as cenas dos Labs, disponíveis em api.kit.
   Tudo é gerado por código a partir de números (nada de arquivos de modelo).
   Cada função aceita valores estranhos sem quebrar: números inválidos viram o padrão. */
window.ExatasKits3D = (() => {
  'use strict';
  const TAU = Math.PI * 2, DEG = Math.PI / 180;

  // ---------- utilidades puras ----------
  const num = (x, d = 0) => {const n = typeof x === 'number' ? x : parseFloat(x); return Number.isFinite(n) ? n : d;};
  const clamp = (x, a, b) => Math.min(b, Math.max(a, num(x, a)));
  const int = (x, a, b, d) => Math.round(clamp(num(x, d), a, b));
  const fmt = (x, d = 2) => {
    const n = num(x, NaN);
    if (!Number.isFinite(n)) return '—';
    return new Intl.NumberFormat('pt-BR', {maximumFractionDigits: d}).format(Object.is(n, -0) ? 0 : n);
  };
  const p3 = (p, d = [0, 0, 0]) => Array.isArray(p) ? [num(p[0], d[0]), num(p[1], d[1]), num(p[2], d[2])] : d.slice();
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => {const l = len(a); return l > 1e-12 ? mul(a, 1 / l) : [0, 1, 0];};
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const lerp = (a, b, t) => add(a, mul(sub(b, a), t));
  const v = {add, sub, mul, len, unit, dot, cross, lerp};
  function aleatorio(semente = 1) { // mulberry32: mesmo resultado a cada desenho
    let s = (num(semente, 1) * 2654435761) >>> 0 || 1;
    return () => {s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
  }

  const cores = {
    azul: '#5b8cff', ciano: '#38d6e8', verde: '#4cd486', verdeEscuro: '#2f9e5b', amarelo: '#ffd84a', laranja: '#ff9a3c',
    vermelho: '#ff5a5f', rosa: '#ff7ab8', roxo: '#a978ff', cinza: '#8fa3c7', branco: '#eef2fa', grafite: '#3a4660',
    positivo: '#ff5a5f', negativo: '#5b8cff', neutro: '#c4cad1', cobre: '#c8803d', vidro: '#9fd8ff', agua: '#38a8e8',
    x: '#ff5a5f', y: '#4cd486', z: '#5b8cff'
  };

  // Química: símbolos, raios covalentes (Å) e cores extras além do CPK do motor.
  const SIMBOLOS = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca',
    'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr', 'Nb', 'Mo',
    'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe', 'Cs', 'Ba'];
  const RAIO = {H: .31, He: .28, Li: 1.28, Be: .96, B: .84, C: .76, N: .71, O: .66, F: .57, Ne: .58, Na: 1.66, Mg: 1.41, Al: 1.21, Si: 1.11,
    P: 1.07, S: 1.05, Cl: 1.02, Ar: 1.06, K: 2.03, Ca: 1.76, Fe: 1.32, Cu: 1.32, Zn: 1.22, Br: 1.2, I: 1.39, Ag: 1.45, Cs: 2.44, Co: 1.26, Mn: 1.39};
  const COR_EXTRA = {K: '#8f40d4', Br: '#a62929', I: '#940094', Li: '#cc80ff', He: '#d9ffff', Ne: '#b3e3f5', Ar: '#80d1e3', Al: '#bfa6a6',
    Si: '#f0c8a0', Mn: '#9c7ac7', Be: '#c2ff00', Kr: '#5cb8d1', Xe: '#429eb0', Ba: '#00c900', Sr: '#00ff00', Rb: '#702eb0', Ni: '#50d050', Cr: '#8a99c7'};
  const PAULING = [[1, 's', 2], [2, 's', 2], [2, 'p', 6], [3, 's', 2], [3, 'p', 6], [4, 's', 2], [3, 'd', 10], [4, 'p', 6], [5, 's', 2], [4, 'd', 10],
    [5, 'p', 6], [6, 's', 2], [4, 'f', 14], [5, 'd', 10], [6, 'p', 6], [7, 's', 2], [5, 'f', 14], [6, 'd', 10], [7, 'p', 6]];
  const CAMADA = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];
  function distribuicao(Z) {
    let resto = int(Z, 0, 118, 1);
    const sub = [], camadas = [0, 0, 0, 0, 0, 0, 0];
    for (const [n, l, cap] of PAULING) {
      if (resto <= 0) break;
      const e = Math.min(cap, resto); resto -= e;
      sub.push(`${n}${l}${e}`); camadas[n - 1] += e;
    }
    while (camadas.length && !camadas[camadas.length - 1]) camadas.pop();
    return {subniveis: sub.join(' '), camadas, texto: camadas.map((e, i) => CAMADA[i] + e).join(' ')};
  }

  function create(api) {
    const THREE = api.THREE;
    const CPK = Object.assign({}, COR_EXTRA, api.CPK || {});

    // ---------- animação composta ----------
    // api.tick aceita uma função só; kit.anima junta várias. O motor zera api.tick a cada update.
    let lista = [], combo = null;
    function anima(f) {
      if (typeof f !== 'function') return;
      if (api.tick !== combo || !combo) {
        lista = [];
        combo = (t, dt) => {for (const g of lista) g(t, dt);};
        api.tick = combo;
      }
      lista.push(f);
      f(0, 0); // estado inicial visível mesmo sem animação (movimento reduzido)
    }

    // ---------- blocos básicos ----------
    function grupo(o = {}) {
      const g = api.group(o.parent);
      if (o.at) g.position.set(...p3(o.at));
      if (o.rot) g.rotation.set(...p3(o.rot));
      if (o.escala != null) g.scale.setScalar(clamp(o.escala, 0.01, 100));
      return g;
    }
    const rot = (texto, p, o = {}) => api.label(String(texto), p3(p), {cls: o.grande ? undefined : 'x3d-small', color: o.cor, parent: o.parent});

    // Várias cópias da mesma geometria num objeto só (conta como 1 dos 400).
    function instancias(geo, cor, itens, o = {}) {
      const lista = (itens || []).filter(Boolean);
      if (!lista.length) return null;
      const temCor = lista.some(i => i.cor);
      const m = new THREE.InstancedMesh(geo, api.mat(temCor ? '#ffffff' : cor, o), lista.length);
      const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color();
      m.definir = (i, it) => {
        P.set(...p3(it.p));
        if (it.q) Q.copy(it.q); else if (it.r) Q.setFromEuler(E.set(...p3(it.r))); else Q.identity();
        const s = it.s ?? 1;
        if (Array.isArray(s)) S.set(...p3(s, [1, 1, 1])); else S.setScalar(num(s, 1));
        m.setMatrixAt(i, M.compose(P, Q, S));
        m.instanceMatrix.needsUpdate = true;
      };
      lista.forEach((it, i) => {m.definir(i, it); if (temCor) m.setColorAt(i, C.set(it.cor || cor));});
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.userData.itens = lista;
      return api.add(m, o.parent);
    }
    // Vários bastões (cilindros de a até b) num objeto só.
    function bastoes(itens, cor, o = {}) {
      const Y = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3();
      const lista = (itens || []).map(it => {
        const a = p3(it.a), b = p3(it.b), d = sub(b, a), l = len(d);
        if (l < 1e-6) return null;
        const q = new THREE.Quaternion().setFromUnitVectors(Y, D.set(...mul(d, 1 / l)));
        const r = num(it.r, num(o.raio, 0.05));
        return {p: lerp(a, b, 0.5), q, s: [r, l, r], cor: it.cor};
      });
      return instancias(new THREE.CylinderGeometry(1, 1, 1, o.seg || 10), cor, lista, o);
    }
    // Pontos para partículas (até 2.000).
    function pontos(lista, cor, o = {}) {
      const pts = (lista || []).slice(0, 2000).map(p => new THREE.Vector3(...p3(p)));
      if (!pts.length) return null;
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const m = new THREE.Points(g, new THREE.PointsMaterial({color: cor, size: num(o.tamanho, 0.08), transparent: true, opacity: clamp(o.opacity ?? 0.9, 0, 1), depthWrite: false}));
      return api.add(m, o.parent);
    }
    // Muitos segmentos de linha num objeto só: pares [a, b].
    function segmentos(pares, cor, o = {}) {
      const arr = [];
      for (const [a, b] of pares || []) arr.push(...p3(a), ...p3(b));
      if (!arr.length) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({color: cor, transparent: o.opacity < 1, opacity: clamp(o.opacity ?? 1, 0, 1)}));
      return api.add(m, o.parent);
    }

    // ================= GERAL =================
    const geral = {
      eixos(tam = 3, o = {}) {
        const t = clamp(tam, 0.2, 50), c = p3(o.at), g = o.parent, nomes = o.rotulos || ['x', 'y', 'z'];
        [[t, 0, 0], [0, t, 0], [0, 0, t]].forEach((d, i) => {
          if (o.so && !o.so.includes('xyz'[i])) return;
          api.arrow(c, add(c, d), [cores.x, cores.y, cores.z][i], {r: 0.025, head: 0.22, parent: g});
          if (nomes[i]) rot(nomes[i], add(c, mul(d, 1.08)), {cor: [cores.x, cores.y, cores.z][i], parent: g});
        });
      },
      grade(tam = 8, div = 8, o = {}) {
        const t = clamp(tam, 0.5, 60) / 2, n = int(div, 1, 60, 8), y = num(o.y, 0), pares = [];
        for (let i = 0; i <= n; i++) {const k = -t + 2 * t * i / n; pares.push([[k, y, -t], [k, y, t]], [[-t, y, k], [t, y, k]]);}
        return segmentos(pares, o.cor || '#2a3550', {opacity: o.opacity ?? 0.7, parent: o.parent});
      },
      piso(raio = 5, o = {}) {
        const m = new THREE.Mesh(new THREE.CircleGeometry(clamp(raio, 0.2, 60), 64), api.mat(o.cor || '#1b2338', {opacity: o.opacity ?? 0.55, side: THREE.DoubleSide}));
        m.rotation.x = -Math.PI / 2; m.position.y = num(o.y, 0);
        return api.add(m, o.parent);
      },
      seta(de, para, cor = cores.amarelo, o = {}) {
        const a = p3(de), b = p3(para), s = api.arrow(a, b, cor, {r: o.raio, head: o.ponta, parent: o.parent, opacity: o.opacity});
        if (s && o.rotulo) rot(o.rotulo, add(b, mul(unit(sub(b, a)), 0.35)), {cor, parent: o.parent, grande: o.grande});
        return s;
      },
      // Vetor com componentes opcionais e rótulo com módulo.
      vetor(origem, comp, cor = cores.amarelo, o = {}) {
        const a = p3(origem), escala = num(o.escala, 1), d = mul(p3(comp), escala), b = add(a, d);
        const s = api.arrow(a, b, cor, {r: num(o.raio, 0.05), parent: o.parent});
        if (o.decompor && s) {
          const comps = [[d[0], 0, 0], [0, d[1], 0], [0, 0, d[2]]];
          comps.forEach((c, i) => {if (Math.abs(c[i]) > 1e-3) api.arrow(a, add(a, c), [cores.x, cores.y, cores.z][i], {r: 0.025, head: 0.16, opacity: 0.75, parent: o.parent});});
          api.line([b, add(a, [d[0], d[1], 0]), add(a, [d[0], 0, 0])], cores.cinza, {dashed: true, opacity: 0.7, parent: o.parent});
          if (Math.abs(d[2]) > 1e-3) api.line([b, add(a, [d[0], d[1], 0])], cores.cinza, {dashed: true, opacity: 0.7, parent: o.parent});
        }
        if (s && o.rotulo !== false) {
          const txt = o.rotulo ?? `${fmt(len(p3(comp)))}${o.unidade ? ' ' + o.unidade : ''}`;
          rot(txt, add(b, mul(unit(d), 0.4)), {cor, parent: o.parent, grande: o.grande});
        }
        return s;
      },
      trilha(lista, cor = cores.ciano, o = {}) {
        const pts = (lista || []).map(p => p3(p));
        if (pts.length < 2) return null;
        const l = api.line(pts, cor, {dashed: !!o.tracejada, opacity: o.opacity, parent: o.parent});
        const n = int(o.marcas, 0, 60, 0);
        if (n) {
          const geo = new THREE.SphereGeometry(num(o.raioMarca, 0.06), 10, 8), itens = [];
          for (let i = 0; i <= n; i++) itens.push({p: pts[Math.round(i / n * (pts.length - 1))]});
          instancias(geo, cor, itens, {parent: o.parent});
        }
        return l;
      },
      // Barra vertical proporcional a valor/max, com rótulo.
      barra(p, valor, max, cor = cores.verde, o = {}) {
        const base = p3(p), h = num(o.altura, 3), f = clamp(num(valor, 0) / (num(max, 1) || 1), 0, 1), r = num(o.raio, 0.22);
        const g = api.group(o.parent); g.position.set(...base);
        const vidro = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.15, h, 24, 1, true), api.mat(cores.cinza, {opacity: 0.18, side: THREE.DoubleSide}));
        vidro.position.y = h / 2; g.add(vidro);
        if (f > 0.001) {const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h * f, 24), api.mat(cor, {glow: o.brilho ? cor : undefined})); m.position.y = h * f / 2; g.add(m);}
        if (o.rotulo !== false) rot(`${o.rotulo ? o.rotulo + ': ' : ''}${fmt(valor)}${o.unidade ? ' ' + o.unidade : ''}`, [0, h + 0.35, 0], {cor, parent: g});
        return g;
      },
      // Linha de cota entre a e b com texto no meio (λ, d, h...).
      medida(a, b, texto, o = {}) {
        const A = p3(a), B = p3(b), d = sub(B, A);
        if (len(d) < 1e-6) return null;
        const n = unit(o.normal ? p3(o.normal) : (Math.abs(unit(d)[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), t = mul(n, num(o.tique, 0.15)), cor = o.cor || cores.branco;
        segmentos([[A, B], [add(A, t), sub(A, t)], [add(B, t), sub(B, t)]], cor, {parent: o.parent, opacity: o.opacity ?? 0.9});
        if (texto != null) rot(texto, add(lerp(A, B, 0.5), mul(n, 0.35)), {cor, parent: o.parent, grande: o.grande});
        return true;
      },
      // Arco de ângulo entre duas direções a partir de um centro.
      angulo(centro, dirA, dirB, raio = 0.8, texto, o = {}) {
        const c = p3(centro), a = unit(p3(dirA)), b = unit(p3(dirB)), th = Math.acos(clamp(dot(a, b), -1, 1)), r = clamp(raio, 0.05, 20);
        if (th < 1e-3) return null;
        let pts = [];
        if (Math.PI - th < 1e-3) {
          const n = unit(o.normal ? p3(o.normal) : cross(a, Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), w = cross(n, a);
          for (let i = 0; i <= 32; i++) {const t = i / 32 * Math.PI; pts.push(add(c, mul(add(mul(a, Math.cos(t)), mul(w, Math.sin(t))), r)));}
        } else {
          for (let i = 0; i <= 32; i++) {const t = i / 32, k1 = Math.sin((1 - t) * th) / Math.sin(th), k2 = Math.sin(t * th) / Math.sin(th); pts.push(add(c, mul(add(mul(a, k1), mul(b, k2)), r)));}
        }
        const cor = o.cor || cores.amarelo;
        api.line(pts, cor, {parent: o.parent});
        const meio = pts[16], txt = texto ?? `${fmt(th / DEG, 1)}°`;
        if (txt) rot(txt, add(c, mul(unit(sub(meio, c)), r + 0.32)), {cor, parent: o.parent});
        return th / DEG;
      },
      legenda(itens, p, o = {}) {
        const base = p3(p), dy = num(o.espaco, 0.42);
        (itens || []).slice(0, 10).forEach((it, i) => rot(it.texto, add(base, [0, -i * dy, 0]), {cor: it.cor, parent: o.parent, grande: o.grande}));
      },
      // Gráfico num painel 3D: series [{pontos:[[x,y]...], cor}], eixos x/y com faixas.
      grafico(o = {}) {
        const W = num(o.largura, 4), H = num(o.altura, 2.6), g = grupo(o);
        const series = (o.series || (o.pontos ? [{pontos: o.pontos, cor: o.cor}] : [])).filter(s => Array.isArray(s.pontos));
        const todos = series.flatMap(s => s.pontos).filter(q => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1]));
        let [x0, x1] = o.x || [Math.min(0, ...todos.map(q => +q[0])), Math.max(1, ...todos.map(q => +q[0]))];
        let [y0, y1] = o.y || [Math.min(0, ...todos.map(q => +q[1])), Math.max(1, ...todos.map(q => +q[1]))];
        x0 = num(x0, 0); x1 = num(x1, 1); y0 = num(y0, 0); y1 = num(y1, 1);
        if (x1 - x0 < 1e-9) x1 = x0 + 1; if (y1 - y0 < 1e-9) y1 = y0 + 1;
        const sx = x => (clamp(x, x0, x1) - x0) / (x1 - x0) * W - W / 2, sy = y => (clamp(y, y0, y1) - y0) / (y1 - y0) * H - H / 2;
        const fundo = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.5, H + 0.5), api.mat('#121a2c', {opacity: 0.78, side: THREE.DoubleSide}));
        fundo.position.z = -0.02; g.add(fundo);
        const z = [x0 < 0 && x1 > 0 ? sx(0) : -W / 2, y0 < 0 && y1 > 0 ? sy(0) : -H / 2];
        segmentos([[[-W / 2, z[1], 0], [W / 2, z[1], 0]], [[z[0], -H / 2, 0], [z[0], H / 2, 0]]], cores.cinza, {parent: g});
        for (const s of series) {
          const pts = s.pontos.filter(q => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).map(q => [sx(+q[0]), sy(+q[1]), 0.01]);
          if (pts.length > 1) api.line(pts, s.cor || cores.ciano, {parent: g, dashed: !!s.tracejada});
        }
        if (Array.isArray(o.marcador)) api.ball([sx(num(o.marcador[0])), sy(num(o.marcador[1])), 0.03], 0.08, o.corMarcador || cores.amarelo, {parent: g, glow: 0x553300});
        if (o.rotX) rot(o.rotX, [W / 2 + 0.2, -H / 2 - 0.3, 0], {parent: g});
        if (o.rotY) rot(o.rotY, [-W / 2, H / 2 + 0.3, 0], {parent: g});
        if (o.titulo) rot(o.titulo, [0, H / 2 + 0.55, 0], {parent: g, grande: true});
        rot(fmt(x0), [-W / 2, -H / 2 - 0.3, 0], {parent: g}); rot(fmt(x1), [W / 2, -H / 2 - 0.3, 0], {parent: g});
        rot(fmt(y1), [-W / 2 - 0.35, H / 2, 0], {parent: g});
        return {grupo: g, sx, sy};
      },
      // Partículas correndo ao longo de um caminho (corrente, sangue, seiva...).
      fluxo(lista, o = {}) {
        const pts = (lista || []).map(p => p3(p));
        if (pts.length < 2) return null;
        const seg = [], acum = [0];
        for (let i = 1; i < pts.length; i++) {seg.push(len(sub(pts[i], pts[i - 1]))); acum.push(acum[i - 1] + seg[i - 1]);}
        const total = acum[acum.length - 1] || 1, n = int(o.n, 1, 120, 16), vel = num(o.velocidade, 1);
        const em = s => {
          s = ((s % total) + total) % total;
          let i = 1; while (i < acum.length - 1 && acum[i] < s) i++;
          const t = seg[i - 1] ? (s - acum[i - 1]) / seg[i - 1] : 0;
          return lerp(pts[i - 1], pts[i], clamp(t, 0, 1));
        };
        if (o.linha !== false) api.line(pts, o.corLinha || cores.grafite, {parent: o.parent, opacity: 0.8});
        const m = instancias(new THREE.SphereGeometry(num(o.raio, 0.07), 10, 8), o.cor || cores.amarelo, Array.from({length: n}, (_, k) => ({p: em(k / n * total)})), {parent: o.parent, glow: o.brilho});
        if (m && vel) anima(t => {for (let k = 0; k < n; k++) m.definir(k, {p: em(k / n * total + t * vel)});});
        return m;
      },
      girar(obj, eixo = 'y', velocidade = 0.5) {
        if (!obj) return;
        const e = 'xyz'.includes(eixo) ? eixo : 'y', w = num(velocidade, 0.5), base = obj.rotation[e];
        anima(t => {obj.rotation[e] = base + t * w;});
      },
      pulsar(obj, amplitude = 0.08, velocidade = 2) {
        if (!obj) return;
        const a = num(amplitude, 0.08), w = num(velocidade, 2), s0 = obj.scale.x;
        anima(t => obj.scale.setScalar(s0 * (1 + a * Math.sin(t * w * TAU / 2))));
      },
      orbitar(obj, centro, raio = 2, velocidade = 1, o = {}) {
        if (!obj) return;
        const c = p3(centro), r = num(raio, 2), w = num(velocidade, 1), f0 = num(o.fase, 0);
        anima(t => {const a = f0 + t * w; obj.position.set(c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r);});
      },
      // Move um objeto ao longo de pontos em 'duracao' segundos, em laço.
      seguir(obj, lista, duracao = 3, o = {}) {
        const pts = (lista || []).map(p => p3(p));
        if (!obj || pts.length < 2) return;
        const d = clamp(duracao, 0.2, 120), pausa = num(o.pausa, 0.6);
        anima(t => {
          const f = Math.min(1, (t % (d + pausa)) / d), x = f * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x));
          obj.position.set(...lerp(pts[i], pts[i + 1], x - i));
        });
      }
    };

    // ================= FÍSICA =================
    function linhasDeCampo(cargas, o = {}) {
      const qs = (cargas || []).map(c => ({p: p3(c.p), q: num(c.q, 0)})).filter(c => c.q !== 0).slice(0, 8);
      if (!qs.length) return {pares: [], setas: []};
      const em3d = !!o.em3d, lim = num(o.limite, 6), h = 0.07, passos = int(o.passos, 20, 400, 220);
      const pos = qs.filter(c => c.q > 0), fontes = pos.length ? pos : qs, sinal = pos.length ? 1 : -1;
      const campo = p => {
        let e = [0, 0, 0];
        for (const c of qs) {const d = sub(p, c.p), r = Math.max(len(d), 0.05); e = add(e, mul(d, c.q / (r * r * r)));}
        return e;
      };
      const pares = [], setas = [];
      for (const f of fontes) {
        const n = int(Math.abs(f.q) * num(o.densidade, 12), 4, 28, 12);
        for (let k = 0; k < n; k++) {
          let d;
          if (em3d) {const y = 1 - 2 * (k + 0.5) / n, r = Math.sqrt(1 - y * y), a = k * 2.399963; d = [Math.cos(a) * r, y, Math.sin(a) * r];}
          else d = [Math.cos(k / n * TAU), Math.sin(k / n * TAU), 0];
          let p = add(f.p, mul(d, 0.22));
          for (let s = 0; s < passos; s++) {
            const e = campo(p), m = len(e);
            if (!(m > 1e-9)) break;
            const passo = mul(e, sinal * h / m);
            const meio = add(p, mul(passo, 0.5)), e2 = campo(meio), m2 = len(e2);
            const q = add(p, m2 > 1e-9 ? mul(e2, sinal * h / m2) : passo);
            pares.push([p, q]);
            if (s % 45 === 22) setas.push({p: q, dir: unit(mul(e2, sinal))});
            p = q;
            if (len(p) > lim || qs.some(c => c !== f && len(sub(p, c.p)) < 0.18)) break;
          }
        }
      }
      return {pares, setas};
    }
    function desenharCampo(cargas, o = {}) {
      const {pares, setas} = linhasDeCampo(cargas, o), cor = o.cor || cores.ciano;
      segmentos(pares, cor, {opacity: o.opacity ?? 0.75, parent: o.parent});
      const Y = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3();
      instancias(new THREE.ConeGeometry(0.07, 0.2, 10), cor, setas.map(s => ({p: s.p, q: new THREE.Quaternion().setFromUnitVectors(Y, D.set(...s.dir))})), {parent: o.parent});
      return pares.length;
    }

    const fis = {
      bloco(p, tam = 1, cor = cores.azul, o = {}) {
        const t = Array.isArray(tam) ? p3(tam, [1, 1, 1]).map(x => Math.max(0.02, Math.abs(x))) : [1, 1, 1].map(() => clamp(tam, 0.02, 40));
        const g = api.solid(new THREE.BoxGeometry(...t), cor, {opacity: o.opacity ?? 0.9, edgeColor: o.corBorda || '#ffffff', edgeOpacity: 0.6, at: p3(p), parent: o.parent});
        if (o.rot) g.rotation.set(...p3(o.rot));
        if (o.rotulo) rot(o.rotulo, [0, t[1] / 2 + 0.3, 0], {parent: g, cor: o.corRotulo});
        return g;
      },
      // Plano inclinado; devolve ponto(s, afastamento) sobre a rampa, medido a partir da base.
      rampa(anguloGraus = 30, comp = 6, o = {}) {
        const th = clamp(anguloGraus, 0, 85) * DEG, L = clamp(comp, 0.5, 40), prof = num(o.profundidade, 2);
        const c = L * Math.cos(th), h = L * Math.sin(th), base = p3(o.at, [0, 0, 0]);
        if (h > 0.02) {
          const s = new THREE.Shape(); s.moveTo(-c / 2, 0); s.lineTo(c / 2, 0); s.lineTo(-c / 2, h); s.lineTo(-c / 2, 0);
          const geo = new THREE.ExtrudeGeometry(s, {depth: prof, bevelEnabled: false}); geo.translate(0, 0, -prof / 2);
          api.solid(geo, o.cor || '#6b7a99', {opacity: 0.85, edgeColor: '#dfe6f5', edgeOpacity: 0.7, at: base, parent: o.parent});
        } else api.solid(new THREE.BoxGeometry(c, 0.06, prof), o.cor || '#6b7a99', {at: add(base, [0, -0.03, 0]), parent: o.parent});
        if (o.mostrarAngulo !== false && th > 0.01) geral.angulo(add(base, [c / 2, 0, prof / 2 + 0.01]), [-1, 0, 0], [-Math.cos(th), Math.sin(th), 0], 0.9, `${fmt(th / DEG, 1)}°`, {parent: o.parent});
        const tang = [-Math.cos(th), Math.sin(th), 0], normal = [Math.sin(th), Math.cos(th), 0];
        return {
          angulo: th / DEG, altura: h, base: c, tangente: tang, normal, rotacao: [0, 0, -th],
          ponto: (s = 0, afast = 0) => add(base, add([c / 2, 0, 0], add(mul(tang, clamp(s, 0, L)), mul(normal, num(afast, 0)))))
        };
      },
      mola(a, b, o = {}) {
        const A = p3(a), B = p3(b), d = sub(B, A), L = len(d);
        if (L < 1e-4) return null;
        const n = int(o.espiras, 2, 40, 10), r = num(o.raio, 0.25), eixo = unit(d);
        let u = cross(eixo, [0, 1, 0]); if (len(u) < 0.1) u = cross(eixo, [1, 0, 0]); u = unit(u); const w = cross(eixo, u);
        const pts = [], N = n * 20, ponta = Math.min(0.15, L * 0.1);
        pts.push(A);
        for (let i = 0; i <= N; i++) {
          const t = i / N, ang = t * n * TAU, ao = ponta + t * (L - 2 * ponta);
          pts.push(add(add(A, mul(eixo, ao)), add(mul(u, Math.cos(ang) * r), mul(w, Math.sin(ang) * r))));
        }
        pts.push(B);
        return api.line(pts, o.cor || cores.cinza, {parent: o.parent});
      },
      // Pêndulo no plano XY; anguloGraus a partir da vertical. o.animar {amplitude, periodo}.
      pendulo(pivo, comp = 3, anguloGraus = 20, o = {}) {
        const P = p3(pivo, [0, 3, 0]), L = clamp(comp, 0.2, 30), r = num(o.raio, 0.3);
        api.solid(new THREE.BoxGeometry(1.4, 0.08, 0.6), cores.grafite, {at: add(P, [0, 0.04, 0]), parent: o.parent});
        const g = api.group(o.parent); g.position.set(...P);
        const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, L, 8), api.mat(cores.cinza)); haste.position.y = -L / 2; g.add(haste);
        const massa = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), api.mat(o.cor || cores.laranja)); massa.position.y = -L; g.add(massa);
        const ang = clamp(anguloGraus, -179, 179) * DEG;
        g.rotation.z = ang;
        if (o.arco !== false && Math.abs(ang) > 0.01) {
          const pts = []; for (let i = 0; i <= 40; i++) {const a = -Math.abs(ang) + 2 * Math.abs(ang) * i / 40; pts.push(add(P, [Math.sin(a) * L, -Math.cos(a) * L, 0]));}
          api.line(pts, cores.cinza, {dashed: true, opacity: 0.6, parent: o.parent});
          api.line([P, add(P, [0, -L * 1.05, 0])], cores.cinza, {dashed: true, opacity: 0.5, parent: o.parent});
        }
        if (o.animar) {
          const A = clamp(num(o.animar.amplitude, anguloGraus), -179, 179) * DEG, T = clamp(num(o.animar.periodo, 2 * Math.PI * Math.sqrt(L / 9.8)), 0.2, 60);
          anima(t => {g.rotation.z = A * Math.cos(TAU * t / T);});
        }
        return {grupo: g, massa, posicao: add(P, [Math.sin(ang) * L, -Math.cos(ang) * L, 0])};
      },
      // Lançamento oblíquo; escala automática para caber em ~8 unidades.
      projetil(o = {}) {
        const v0 = Math.max(0, num(o.v0, 20)), th = clamp(o.angulo ?? 45, -89, 89) * DEG, g = Math.max(0.01, num(o.g, 9.8)), h0 = Math.max(0, num(o.h0, 0));
        const vx = v0 * Math.cos(th), vy = v0 * Math.sin(th);
        const tv = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g || 0, alcance = vx * tv, hmax = h0 + (vy > 0 ? vy * vy / (2 * g) : 0);
        const esc = num(o.escala, 8 / Math.max(alcance, hmax * 1.6, 1)), x0 = -4, base = p3(o.at, [0, -1.5, 0]);
        const pts = [];
        for (let i = 0; i <= 80; i++) {const t = tv * i / 80; pts.push(add(base, [x0 + vx * t * esc, (h0 + vy * t - g * t * t / 2) * esc, 0]));}
        api.line([add(base, [x0 - 0.5, 0, 0]), add(base, [x0 + Math.max(alcance * esc, 1) + 0.6, 0, 0])], cores.grafite, {parent: o.parent});
        geral.trilha(pts, o.cor || cores.ciano, {tracejada: true, marcas: o.marcas ?? 8, parent: o.parent});
        if (h0 > 0) api.solid(new THREE.BoxGeometry(0.6, h0 * esc, 0.6), '#4a5670', {at: add(base, [x0 - 0.3, h0 * esc / 2, 0]), parent: o.parent});
        if (o.vetores !== false) [0, 0.5, 1].forEach(f => {
          const t = tv * f, p = add(base, [x0 + vx * t * esc, (h0 + vy * t - g * t * t / 2) * esc, 0]), k = 1.4 / Math.max(v0, 1) * num(o.escalaVetor, 1);
          api.arrow(p, add(p, [vx * k, 0, 0]), cores.x, {r: 0.03, head: 0.18, parent: o.parent});
          if (Math.abs(vy - g * t) > 1e-3) api.arrow(p, add(p, [0, (vy - g * t) * k, 0]), cores.y, {r: 0.03, head: 0.18, parent: o.parent});
        });
        if (o.rotulos !== false) {
          geral.medida(add(base, [x0, -0.35, 0]), add(base, [x0 + alcance * esc, -0.35, 0]), `alcance ${fmt(alcance, 1)} m`, {parent: o.parent, normal: [0, 1, 0]});
          if (hmax > h0 + 1e-3) rot(`altura máx. ${fmt(hmax, 1)} m`, add(base, [x0 + vx * (vy / g) * esc, hmax * esc + 0.4, 0]), {parent: o.parent});
        }
        const bola = api.ball(pts[0], num(o.raio, 0.18), o.corBola || cores.laranja, {parent: o.parent});
        if (o.animar !== false) geral.seguir(bola, pts, clamp(tv * num(o.velocidadeAnim, 0.6), 0.6, 8));
        return {alcance, hmax, tempo: tv, pontos: pts};
      },
      // Linhas de campo de cargas pontuais: [{p:[x,y,z], q:+1}]. Plano XY, ou o.em3d.
      campoCargas(cargas, o = {}) {
        (cargas || []).slice(0, 8).forEach(c => {
          const q = num(c.q, 0); if (!q) return;
          const r = 0.18 + 0.06 * Math.min(4, Math.abs(q)), cor = q > 0 ? cores.positivo : cores.negativo;
          api.ball(p3(c.p), r, cor, {glow: q > 0 ? 0x551a1a : 0x1a2a55, parent: o.parent});
          if (o.rotulos !== false) rot(c.rotulo || `${q > 0 ? '+' : '−'}${fmt(Math.abs(q))}${o.unidade || 'q'}`, add(p3(c.p), [0, r + 0.3, 0]), {cor, parent: o.parent});
        });
        return desenharCampo(cargas, o);
      },
      campoUniforme(dir = [1, 0, 0], o = {}) {
        const d = unit(p3(dir, [1, 0, 0])), tam = num(o.tam, 4), n = int(o.n, 2, 6, 4), cor = o.cor || cores.ciano, c = p3(o.at);
        let u = cross(d, [0, 0, 1]); if (len(u) < 0.1) u = cross(d, [0, 1, 0]); u = unit(u); const w = unit(cross(d, u));
        const comp = num(o.comprimento, 1.2), itens = [];
        for (let i = 0; i < n; i++) for (let j = 0; j < (o.em3d ? n : 1); j++) {
          const p = add(c, add(mul(u, (i / (n - 1) - 0.5) * tam), mul(w, o.em3d ? (j / (n - 1) - 0.5) * tam : 0)));
          itens.push([add(p, mul(d, -comp / 2)), add(p, mul(d, comp / 2))]);
        }
        itens.forEach(([a, b]) => api.arrow(a, b, cor, {r: 0.025, head: 0.18, parent: o.parent}));
        if (o.rotulo) rot(o.rotulo, add(c, mul(u, tam / 2 + 0.5)), {cor, parent: o.parent});
        return itens.length;
      },
      // Capacitor de placas paralelas com campo entre elas.
      placas(o = {}) {
        const d = clamp(o.distancia ?? 2, 0.3, 8), lado = num(o.lado, 3), c = p3(o.at);
        api.solid(new THREE.BoxGeometry(0.08, lado, lado * 0.7), cores.positivo, {at: add(c, [-d / 2, 0, 0]), opacity: 0.8, parent: o.parent});
        api.solid(new THREE.BoxGeometry(0.08, lado, lado * 0.7), cores.negativo, {at: add(c, [d / 2, 0, 0]), opacity: 0.8, parent: o.parent});
        rot('+', add(c, [-d / 2, lado / 2 + 0.3, 0]), {cor: cores.positivo, parent: o.parent, grande: true});
        rot('−', add(c, [d / 2, lado / 2 + 0.3, 0]), {cor: cores.negativo, parent: o.parent, grande: true});
        const n = int(o.linhas, 2, 7, 5);
        for (let i = 0; i < n; i++) {const y = (i / (n - 1) - 0.5) * lado * 0.8; api.arrow(add(c, [-d / 2 + 0.1, y, 0]), add(c, [d / 2 - 0.1, y, 0]), cores.ciano, {r: 0.02, head: 0.16, opacity: 0.85, parent: o.parent});}
        if (o.rotulo !== false) rot(o.rotulo || 'E', add(c, [0, lado / 2 * 0.8 + 0.3, 0]), {cor: cores.ciano, parent: o.parent});
      },
      ima(o = {}) {
        const L = clamp(o.comprimento ?? 2.4, 0.4, 10), c = p3(o.at), g = grupo(o);
        api.solid(new THREE.BoxGeometry(L / 2, 0.6, 0.6), cores.vermelho, {at: [L / 4, 0, 0], opacity: 0.95, parent: g});
        api.solid(new THREE.BoxGeometry(L / 2, 0.6, 0.6), cores.azul, {at: [-L / 4, 0, 0], opacity: 0.95, parent: g});
        rot('N', [L / 4, 0.55, 0], {parent: g, grande: true}); rot('S', [-L / 4, 0.55, 0], {parent: g, grande: true});
        if (o.linhas !== false) desenharCampo([{p: [L / 2 - 0.15, 0, 0], q: 1}, {p: [-L / 2 + 0.15, 0, 0], q: -1}], {parent: g, cor: o.corLinhas || '#c79bff', densidade: num(o.densidade, 10), limite: num(o.limite, 5), em3d: o.em3d});
        return g;
      },
      bobina(o = {}) {
        const n = int(o.espiras, 2, 30, 10), r = num(o.raio, 0.8), L = num(o.comprimento, 4), g = grupo(o), pts = [];
        for (let i = 0; i <= n * 24; i++) {const t = i / (n * 24), a = t * n * TAU; pts.push(new THREE.Vector3(-L / 2 + t * L, Math.cos(a) * r, Math.sin(a) * r));}
        const curva = new THREE.CatmullRomCurve3(pts);
        g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, Math.min(720, n * 24), num(o.espessura, 0.05), 8, false), api.mat(o.cor || cores.cobre, {metal: 0.6, rough: 0.35})));
        const i = num(o.corrente, 0);
        if (i) {
          const s = Math.sign(i);
          for (let k = 0; k < 3; k++) {const y = (k - 1) * r * 0.45; api.arrow([-s * L * 0.45, y, 0], [s * L * 0.45, y, 0], '#c79bff', {r: 0.025, head: 0.2, parent: g});}
          rot('B', [s * L * 0.5 + s * 0.3, 0, 0], {cor: '#c79bff', parent: g});
        }
        return g;
      },
      // Fio com cargas se movendo (corrente).
      fio(lista, o = {}) {
        const pts = (lista || []).map(p => p3(p));
        if (pts.length < 2) return null;
        bastoes(pts.slice(1).map((p, i) => ({a: pts[i], b: p, r: num(o.espessura, 0.04)})), o.cor || cores.cobre, {parent: o.parent});
        const i = num(o.corrente, 1);
        if (i && o.cargas !== false) geral.fluxo(i > 0 ? pts : pts.slice().reverse(), {linha: false, n: int(o.n, 2, 80, 18), velocidade: Math.min(3, Math.abs(i)) * 0.8, cor: o.corCarga || cores.amarelo, raio: 0.06, parent: o.parent});
        return true;
      },
      // Ondas: transversal, longitudinal ou estacionária.
      onda(o = {}) {
        const tipo = o.tipo || 'transversal', A = clamp(o.amplitude ?? 0.8, 0, 5), lam = clamp(o.lambda ?? 2, 0.1, 50), f = clamp(o.frequencia ?? 0.5, 0, 20);
        const C = num(o.comprimento, 8), k = TAU / lam, w = TAU * f, base = p3(o.at), cor = o.cor || cores.ciano, N = 200;
        if (tipo === 'longitudinal') {
          const linhas = int(o.linhas, 1, 5, 3), por = int(o.particulas, 10, 60, 40), itens = [];
          for (let j = 0; j < linhas; j++) for (let i = 0; i < por; i++) itens.push({p: add(base, [-C / 2 + i / (por - 1) * C, (j - (linhas - 1) / 2) * 0.45, 0])});
          const m = instancias(new THREE.SphereGeometry(0.07, 10, 8), cor, itens, {parent: o.parent});
          const Am = Math.min(A, C / por * 1.5);
          anima(t => itens.forEach((it, i) => {const x0 = it.p[0] - base[0]; m.definir(i, {p: [it.p[0] + Am * Math.sin(k * x0 - w * t), it.p[1], it.p[2]]});}));
          if (o.rotulos !== false) geral.medida(add(base, [-C / 2, -0.9, 0]), add(base, [-C / 2 + lam, -0.9, 0]), 'λ', {parent: o.parent, normal: [0, 1, 0]});
          return m;
        }
        const est = tipo === 'estacionaria', pts = [];
        for (let i = 0; i <= N; i++) pts.push(add(base, [-C / 2 + i / N * C, 0, 0]));
        const linha = api.line(pts, cor, {parent: o.parent});
        const pos = linha.geometry.attributes.position;
        api.line([add(base, [-C / 2, 0, 0]), add(base, [C / 2, 0, 0])], cores.grafite, {dashed: true, parent: o.parent});
        anima(t => {
          for (let i = 0; i <= N; i++) {const x = i / N * C; pos.setY(i, base[1] + (est ? 2 * A * Math.sin(k * x) * Math.cos(w * t) : A * Math.sin(k * x - w * t)));}
          pos.needsUpdate = true; linha.geometry.computeBoundingSphere();
        });
        if (est && o.rotulos !== false) for (let x = 0, i = 0; x <= C + 1e-6 && i < 20; x += lam / 2, i++) {
          api.ball(add(base, [-C / 2 + x, 0, 0]), 0.07, cores.amarelo, {parent: o.parent});
          if (i < 6) rot(i % 2 ? '' : 'nó', add(base, [-C / 2 + x, -0.35, 0]), {parent: o.parent});
        }
        if (o.rotulos !== false && !est) {
          geral.medida(add(base, [-C / 2, A + 0.45, 0]), add(base, [-C / 2 + lam, A + 0.45, 0]), 'λ', {parent: o.parent, normal: [0, 1, 0]});
          geral.medida(add(base, [C / 2 + 0.3, 0, 0]), add(base, [C / 2 + 0.3, A, 0]), 'A', {parent: o.parent, normal: [1, 0, 0]});
        }
        return linha;
      },
      raio(lista, cor = cores.amarelo, o = {}) {
        const pts = (lista || []).map(p => p3(p));
        if (pts.length < 2) return null;
        api.line(pts, cor, {parent: o.parent, dashed: !!o.tracejado, opacity: o.opacity});
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i], m = lerp(a, b, 0.55), d = unit(sub(b, a));
          if (len(sub(b, a)) > 0.3) api.arrow(sub(m, mul(d, 0.12)), add(m, mul(d, 0.12)), cor, {r: 0.001, head: 0.22, parent: o.parent});
        }
        return true;
      },
      // Lente fina no eixo x (eixo óptico); tipo 'convergente' | 'divergente'.
      lente(o = {}) {
        const tipo = o.tipo === 'divergente' ? 'divergente' : 'convergente', H = num(o.altura, 3), e = num(o.espessura, 0.35), c = p3(o.at), f = num(o.focal, 2);
        // Perfil (raio ρ, eixo) girado em torno do eixo óptico: superfície da frente e de trás.
        const meia = rho => {const k = (2 * rho / H) ** 2; return tipo === 'convergente' ? 0.03 + e / 2 * (1 - k) : 0.05 + e / 2 * k;};
        const perfil = [];
        for (let i = 0; i <= 20; i++) {const rho = H / 2 * i / 20; perfil.push(new THREE.Vector2(rho, meia(rho)));}
        for (let i = 20; i >= 0; i--) {const rho = H / 2 * i / 20; perfil.push(new THREE.Vector2(rho, -meia(rho)));}
        const g = api.group(o.parent); g.position.set(...c);
        const m = new THREE.Mesh(new THREE.LatheGeometry(perfil, 48), api.mat(cores.vidro, {opacity: 0.4, side: THREE.DoubleSide}));
        m.rotation.z = -Math.PI / 2; g.add(m);
        api.line([[-6, 0, 0], [6, 0, 0]], cores.grafite, {dashed: true, parent: g});
        if (o.focos !== false && Number.isFinite(f) && Math.abs(f) > 0.05) [-1, 1].forEach(s => {
          api.ball([s * Math.abs(f), 0, 0], 0.07, cores.amarelo, {parent: g});
          rot(s > 0 ? "F'" : 'F', [s * Math.abs(f), -0.35, 0], {parent: g});
        });
        rot(tipo === 'convergente' ? 'lente convergente' : 'lente divergente', [0, H / 2 + 0.35, 0], {parent: g});
        return g;
      },
      // Espelho no plano XY de frente para +x: 'plano' | 'concavo' | 'convexo'.
      espelho(o = {}) {
        const tipo = ['plano', 'concavo', 'convexo'].includes(o.tipo) ? o.tipo : 'concavo', H = num(o.altura, 3), c = p3(o.at), R = Math.max(1, num(o.raioCurvatura, 4));
        const g = api.group(o.parent); g.position.set(...c);
        const pts = [];
        for (let i = 0; i <= 30; i++) {
          const y = -H / 2 + H * i / 30, sag = tipo === 'plano' ? 0 : R - Math.sqrt(Math.max(0, R * R - y * y));
          pts.push([tipo === 'concavo' ? -sag : sag, y, 0]);
        }
        api.line(pts, '#dfe9ff', {parent: g});
        bastoes(pts.slice(1).map((p, i) => ({a: pts[i], b: p, r: 0.05})), '#b9c7e6', {parent: g});
        api.line([[-6, 0, 0], [2, 0, 0]], cores.grafite, {dashed: true, parent: g});
        if (tipo !== 'plano') [['F', R / 2], ['C', R]].forEach(([n, d]) => {
          const x = tipo === 'concavo' ? -d : d; // a luz chega pela esquerda (−x)
          api.ball([x, 0, 0], 0.07, cores.amarelo, {parent: g}); rot(n, [x, -0.35, 0], {parent: g});
        });
        rot(`espelho ${tipo === 'concavo' ? 'côncavo' : tipo}`, [0, H / 2 + 0.35, 0], {parent: g});
        return g;
      },
      // Gás ideal: partículas numa caixa; rapidez ∝ √T. Caixa [largura, altura, profundidade].
      gas(o = {}) {
        const n = int(o.n, 1, 600, 120), cx = p3(o.caixa, [4, 3, 3]).map(x => clamp(x, 0.3, 20)), c = p3(o.at), T = Math.max(0, num(o.temperatura, 300));
        const vel = 0.9 * Math.sqrt(T / 300) * num(o.escalaVel, 1), rnd = aleatorio(o.semente || 7);
        api.solid(new THREE.BoxGeometry(...cx), cores.vidro, {opacity: 0.08, at: c, edgeOpacity: 0.6, parent: o.parent});
        const ps = [], vs = [];
        for (let i = 0; i < n; i++) {
          ps.push(cx.map((L, k) => c[k] + (rnd() - 0.5) * (L - 0.2)));
          const d = unit([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]); vs.push(mul(d, vel * (0.5 + rnd())));
        }
        const r = num(o.raio, 0.06), m = instancias(new THREE.SphereGeometry(r, 10, 8), o.cor || cores.amarelo, ps.map(p => ({p})), {parent: o.parent});
        let ultimo = 0;
        anima((t, dt) => {
          const passo = Math.min(0.05, Math.max(0, dt || t - ultimo)); ultimo = t;
          for (let i = 0; i < n; i++) {
            for (let k = 0; k < 3; k++) {
              ps[i][k] += vs[i][k] * passo;
              const lo = c[k] - cx[k] / 2 + r, hi = c[k] + cx[k] / 2 - r;
              if (ps[i][k] < lo) {ps[i][k] = lo; vs[i][k] = Math.abs(vs[i][k]);} else if (ps[i][k] > hi) {ps[i][k] = hi; vs[i][k] = -Math.abs(vs[i][k]);}
            }
            m.definir(i, {p: ps[i]});
          }
        });
        return m;
      },
      planeta(p, raio = 0.6, cor = cores.azul, o = {}) {
        const b = api.ball(p3(p), clamp(raio, 0.02, 20), cor, {glow: o.brilho, seg: 36, parent: o.parent});
        if (o.anel) {const a = new THREE.Mesh(new THREE.RingGeometry(raio * 1.4, raio * 2.1, 64), api.mat(o.corAnel || '#d9c28a', {opacity: 0.6, side: THREE.DoubleSide})); a.rotation.x = -Math.PI / 2.4; b.add(a);}
        if (o.rotulo) rot(o.rotulo, add(p3(p), [0, raio + 0.35, 0]), {parent: o.parent});
        return b;
      },
      // Órbita elíptica com foco na origem; o.corpo anima com a 2ª lei de Kepler.
      orbita(o = {}) {
        const a = clamp(o.a ?? 3, 0.2, 50), e = clamp(o.e ?? 0.3, 0, 0.97), b = a * Math.sqrt(1 - e * e), c = p3(o.at), inc = num(o.inclinacao, 0) * DEG;
        const pos = E => {const x = a * (Math.cos(E) - e), z = b * Math.sin(E); return add(c, [x, z * Math.sin(inc), z * Math.cos(inc)]);};
        const pts = []; for (let i = 0; i <= 128; i++) pts.push(pos(i / 128 * TAU));
        api.line(pts, o.cor || cores.cinza, {opacity: 0.7, parent: o.parent});
        let corpo = null;
        if (o.corpo !== false) {
          corpo = api.ball(pos(0), num(o.corpo?.raio, 0.18), o.corpo?.cor || cores.azul, {parent: o.parent});
          const T = clamp(o.periodo ?? 8, 0.5, 120);
          anima(t => {
            const M = TAU * t / T; let E = M;
            for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
            corpo.position.set(...pos(E));
          });
        }
        return {a, b, e, corpo, periélio: a * (1 - e), afélio: a * (1 + e)};
      }
    };

    // ================= QUÍMICA =================
    const corEl = el => CPK[el] || '#b0b8c8';
    const raioVis = (el, estilo) => estilo === 'esferas' ? (RAIO[el] || 1) * 0.95 : 0.16 + 0.2 * (RAIO[el] || 0.8);
    const TET = [[0, 1, 0], [0.9428, -0.3333, 0], [-0.4714, -0.3333, 0.8165], [-0.4714, -0.3333, -0.8165]];
    const dirEm = (ang, eixo, perp) => add(mul(eixo, Math.cos(ang)), mul(perp, Math.sin(ang)));

    const MOL = {
      H2: () => ({atomos: [['H', -0.37, 0, 0], ['H', 0.37, 0, 0]], ligacoes: [[0, 1, 1]]}),
      O2: () => ({atomos: [['O', -0.6, 0, 0], ['O', 0.6, 0, 0]], ligacoes: [[0, 1, 2]]}),
      N2: () => ({atomos: [['N', -0.55, 0, 0], ['N', 0.55, 0, 0]], ligacoes: [[0, 1, 3]]}),
      Cl2: () => ({atomos: [['Cl', -0.99, 0, 0], ['Cl', 0.99, 0, 0]], ligacoes: [[0, 1, 1]]}),
      HCl: () => ({atomos: [['H', -0.64, 0, 0], ['Cl', 0.64, 0, 0]], ligacoes: [[0, 1, 1]]}),
      H2O: () => {const a = 104.5 / 2 * DEG, d = 0.96; return {atomos: [['O', 0, 0, 0], ['H', Math.sin(a) * d, -Math.cos(a) * d, 0], ['H', -Math.sin(a) * d, -Math.cos(a) * d, 0]], ligacoes: [[0, 1, 1], [0, 2, 1]]};},
      CO2: () => ({atomos: [['C', 0, 0, 0], ['O', -1.16, 0, 0], ['O', 1.16, 0, 0]], ligacoes: [[0, 1, 2], [0, 2, 2]]}),
      NH3: () => {
        const ca = Math.sqrt((Math.cos(107 * DEG) + 0.5) / 1.5), sa = Math.sqrt(1 - ca * ca), d = 1.01, at = [['N', 0, 0.12, 0]];
        for (let i = 0; i < 3; i++) {const f = i * TAU / 3; at.push(['H', sa * Math.cos(f) * d, 0.12 - ca * d, sa * Math.sin(f) * d]);}
        return {atomos: at, ligacoes: [[0, 1, 1], [0, 2, 1], [0, 3, 1]]};
      },
      CH4: () => ({atomos: [['C', 0, 0, 0], ...TET.map(d => ['H', ...mul(d, 1.09)])], ligacoes: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]}),
      BF3: () => ({atomos: [['B', 0, 0, 0], ...[0, 1, 2].map(i => ['F', Math.cos(i * TAU / 3 + Math.PI / 2) * 1.31, Math.sin(i * TAU / 3 + Math.PI / 2) * 1.31, 0])], ligacoes: [[0, 1, 1], [0, 2, 1], [0, 3, 1]]}),
      C2H2: () => ({atomos: [['C', -0.6, 0, 0], ['C', 0.6, 0, 0], ['H', -1.66, 0, 0], ['H', 1.66, 0, 0]], ligacoes: [[0, 1, 3], [0, 2, 1], [1, 3, 1]]}),
      C2H4: () => {
        const a = 121.3 * DEG, d = 1.087, c = 0.667, at = [['C', -c, 0, 0], ['C', c, 0, 0]];
        [-1, 1].forEach(s => [-1, 1].forEach(u => at.push(['H', s * (c - Math.cos(a) * d), u * Math.sin(a) * d, 0])));
        return {atomos: at, ligacoes: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]]};
      },
      C2H6: () => {
        const c = 0.765, d = 1.09, ca = Math.cos(109.5 * DEG), sa = Math.sin(109.5 * DEG), at = [['C', -c, 0, 0], ['C', c, 0, 0]], lg = [[0, 1, 1]];
        [-1, 1].forEach((s, ci) => {for (let i = 0; i < 3; i++) {const f = i * TAU / 3 + (s > 0 ? Math.PI / 3 : 0); at.push(['H', s * (c - ca * d), sa * Math.cos(f) * d, sa * Math.sin(f) * d]); lg.push([ci, at.length - 1, 1]);}});
        return {atomos: at, ligacoes: lg};
      },
      C6H6: () => {
        const at = [], lg = [];
        for (let i = 0; i < 6; i++) {const a = i * TAU / 6; at.push(['C', Math.cos(a) * 1.39, Math.sin(a) * 1.39, 0]);}
        for (let i = 0; i < 6; i++) {const a = i * TAU / 6; at.push(['H', Math.cos(a) * 2.48, Math.sin(a) * 2.48, 0]); lg.push([i, (i + 1) % 6, i % 2 ? 1 : 2], [i, 6 + i, 1]);}
        return {atomos: at, ligacoes: lg, aromatico: true};
      },
      NaCl: () => ({atomos: [['Na', -1.18, 0, 0], ['Cl', 1.18, 0, 0]], ligacoes: [], ionico: true}),
      SF6: () => ({atomos: [['S', 0, 0, 0], ...[[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(d => ['F', ...mul(d, 1.56)])], ligacoes: [1, 2, 3, 4, 5, 6].map(i => [0, i, 1])}),
      PCl5: () => {
        const at = [['P', 0, 0, 0], ['Cl', 0, 2.12, 0], ['Cl', 0, -2.12, 0]];
        for (let i = 0; i < 3; i++) {const a = i * TAU / 3; at.push(['Cl', Math.cos(a) * 2.02, 0, Math.sin(a) * 2.02]);}
        return {atomos: at, ligacoes: [1, 2, 3, 4, 5].map(i => [0, i, 1])};
      }
    };
    MOL['H₂'] = MOL.H2; MOL['H₂O'] = MOL.H2O; MOL['CO₂'] = MOL.CO2; MOL['NH₃'] = MOL.NH3; MOL['CH₄'] = MOL.CH4;

    // Cadeias orgânicas em zigue-zague com função no fim (ou na posição 2 para cetona).
    function cadeiaSpec(nC = 3, funcao = 'alcano') {
      const n = int(nC, 1, 10, 3), f = String(funcao || 'alcano');
      const zz = i => [i * 1.257, (((i % 2) + 2) % 2) * 0.889, 0];
      const at = [], lg = [], ins = (el, p) => {at.push([el, ...p]); return at.length - 1;};
      for (let i = 0; i < n; i++) ins('C', zz(i));
      for (let i = 0; i + 1 < n; i++) lg.push([i, i + 1, f === 'alceno' && i === 0 ? 2 : 1]);
      const sp2 = new Set(f === 'alceno' && n > 1 ? [0, 1] : []);
      const fim = n - 1, Z = [0, 0, 1];
      const vizinhos = i => [i - 1, i + 1].filter(j => j >= 0 && j < n).map(j => unit(sub(zz(j), zz(i))));
      const livres = i => {
        const viz = vizinhos(i), virt = [];
        if (viz.length < 2) for (const j of [i - 1, i + 1]) if (j < 0 || j >= n) virt.push(unit(sub(zz(j), zz(i))));
        const plano = viz.concat(virt).slice(0, 2), bis = unit(mul(add(plano[0], plano[1] || mul(plano[0], -1)), -1));
        return {virt, fora: [add(mul(bis, Math.cos(54.75 * DEG)), mul(Z, Math.sin(54.75 * DEG))), add(mul(bis, Math.cos(54.75 * DEG)), mul(Z, -Math.sin(54.75 * DEG)))], bis};
      };
      const H = (i, d, l = 1.09) => lg.push([i, ins('H', add(zz(i), mul(d, l))), 1]);
      for (let i = 0; i < n; i++) {
        const {virt, fora, bis} = livres(i), terminal = i === fim && n > 0, ehCetona = f === 'cetona' && n >= 3 && i === 1;
        let dirsLivres = virt.slice();
        if (sp2.has(i)) {dirsLivres = dirsLivres.slice(0, 1); dirsLivres.push(bis);} else dirsLivres.push(...fora);
        if (n === 1) dirsLivres = TET.map(d => d);
        if (ehCetona) {lg.push([i, ins('O', add(zz(i), mul(bis, 1.23))), 2]); continue;}
        if (terminal && f !== 'alcano' && f !== 'alceno' && f !== 'cetona') {
          const d0 = dirsLivres.shift();
          if (f === 'alcool') {const o = ins('O', add(zz(i), mul(d0, 1.43))); lg.push([i, o, 1]); lg.push([o, ins('H', add(at[o].slice(1), mul(unit(add(d0, [0, -0.6, 0])), 0.96))), 1]);}
          else if (f === 'haleto') lg.push([i, ins('Cl', add(zz(i), mul(d0, 1.77))), 1]);
          else if (f === 'amina') {const N = ins('N', add(zz(i), mul(d0, 1.47))); lg.push([i, N, 1]); [[0, 0.75], [0, -0.75]].forEach(([, z]) => lg.push([N, ins('H', add(at[N].slice(1), unit(add(d0, [0, 0, z * 1.6])))), 1]));}
          else if (f === 'aldeido' || f === 'acido') {
            const dO = unit(add(bis, mul(d0, 0)));
            lg.push([i, ins('O', add(zz(i), mul(dO, 1.21))), 2]);
            if (f === 'acido') {const o = ins('O', add(zz(i), mul(d0, 1.34))); lg.push([i, o, 1]); lg.push([o, ins('H', add(at[o].slice(1), mul(unit(add(d0, mul(dO, -0.5))), 0.97))), 1]);}
            else H(i, d0);
            continue;
          }
        }
        dirsLivres.forEach(d => H(i, d));
      }
      return {atomos: at, ligacoes: lg};
    }

    const DOMINIOS = {
      2: [[1, 0, 0], [-1, 0, 0]],
      3: [[0, 1, 0], [Math.sin(TAU / 3), Math.cos(TAU / 3), 0], [-Math.sin(TAU / 3), Math.cos(TAU / 3), 0]],
      4: TET,
      5: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [Math.cos(TAU / 3), 0, Math.sin(TAU / 3)], [Math.cos(2 * TAU / 3), 0, Math.sin(2 * TAU / 3)]],
      6: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]
    };
    const PARES_EM = {3: [0], 4: [0, 1], 5: [2, 3, 4], 6: [0, 1]};
    const GEOMETRIA = {'2,0': ['linear', '180°'], '3,0': ['trigonal plana', '120°'], '3,1': ['angular', '≈117°'], '4,0': ['tetraédrica', '109,5°'],
      '4,1': ['piramidal', '≈107°'], '4,2': ['angular', '≈104,5°'], '5,0': ['bipirâmide trigonal', '90° e 120°'], '5,1': ['gangorra', '≈90° e ≈120°'],
      '5,2': ['forma de T', '≈90°'], '5,3': ['linear', '180°'], '6,0': ['octaédrica', '90°'], '6,1': ['pirâmide de base quadrada', '≈90°'], '6,2': ['quadrado planar', '90°']};

    const qui = {
      corEl, simbolo: Z => SIMBOLOS[int(Z, 1, SIMBOLOS.length - 1, 1)], distribuicao, raioCovalente: el => RAIO[el] || null,
      moleculas: Object.keys(MOL).filter(k => /^[A-Za-z0-9]+$/.test(k)),
      atomo(el, p, o = {}) {
        const s = String(el || 'C'), r = num(o.raio, raioVis(s, o.estilo));
        const b = api.ball(p3(p), r, corEl(s), {parent: o.parent, glow: o.brilho, opacity: o.opacity});
        if (o.rotulo !== false && o.rotulos !== false) rot(o.rotulo || s, add(p3(p), [0, r + 0.22, 0]), {parent: o.parent, cor: o.corRotulo});
        return b;
      },
      // spec: nome ('H2O', 'CH4'...) ou {atomos:[[el,x,y,z]], ligacoes:[[i,j,ordem]]} em Å.
      molecula(spec, o = {}) {
        const s = typeof spec === 'string' ? (MOL[spec] ? MOL[spec]() : null) : spec;
        if (!s || !Array.isArray(s.atomos) || !s.atomos.length) return null;
        let esc = num(o.escala, 1.4);
        const estilo = o.estilo === 'esferas' ? 'esferas' : 'bastao', g = grupo({...o, escala: undefined});
        const at = s.atomos.slice(0, 120).map(a => ({el: String(a[0]), p: p3(a.slice(1))}));
        const cen = mul(at.reduce((acc, a) => add(acc, a.p), [0, 0, 0]), 1 / at.length);
        const raioMax = Math.max(0.5, ...at.map(a => len(sub(a.p, cen))));
        if (o.ajustar !== false) esc = Math.min(esc, num(o.raioMax, 4.5) / raioMax);
        at.forEach(a => {a.p = mul(sub(a.p, cen), esc);});
        let lg = s.ligacoes;
        if (!Array.isArray(lg)) {lg = []; for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (len(sub(at[i].p, at[j].p)) < 1.2 * esc * ((RAIO[at[i].el] || 0.8) + (RAIO[at[j].el] || 0.8))) lg.push([i, j, 1]);}
        if (estilo === 'bastao') lg.forEach(([i, j, ord]) => {if (at[i] && at[j]) api.bond(at[i].p, at[j].p, int(ord, 1, 3, 1), 0.07, o.corLigacao || '#cfd6e4', {parent: g});});
        at.forEach(a => qui.atomo(a.el, a.p, {estilo, parent: g, rotulo: o.rotulos ? a.el : false, raio: estilo === 'esferas' ? raioVis(a.el, 'esferas') * esc / 1.4 : undefined}));
        if (s.aromatico && o.aromatico !== false && estilo === 'bastao') api.circle(0.9 * esc, cores.roxo, {rot: [Math.PI / 2, 0, 0], opacity: 0.7, parent: g});
        if (o.nome) rot(o.nome, [0, Math.max(...at.map(a => a.p[1])) + 0.7, 0], {parent: g, grande: true});
        return {grupo: g, atomos: at};
      },
      cadeiaSpec,
      cadeia(n, funcao, o = {}) {return qui.molecula(cadeiaSpec(n, funcao), o);},
      // Geometria molecular pela teoria VSEPR. ligantes: número ou lista de símbolos.
      vsepr(o = {}) {
        const lig = Array.isArray(o.ligantes) ? o.ligantes.slice(0, 6).map(String) : Array.from({length: int(o.ligantes, 1, 6, 4)}, () => o.ligante || 'H');
        let pares = int(o.pares, 0, 3, 0), dom = lig.length + pares;
        if (dom < 2) {dom = 2; pares = 0;}
        if (dom > 6) {pares = Math.max(0, 6 - lig.length); dom = lig.length + pares;}
        const dirs = DOMINIOS[dom], idxPar = (PARES_EM[dom] || []).slice(0, pares), livres = dirs.map((d, i) => i).filter(i => !idxPar.includes(i));
        const g = grupo(o), d = num(o.distancia, 1.7), centro = String(o.central || 'C');
        qui.atomo(centro, [0, 0, 0], {parent: g, raio: 0.42});
        lig.forEach((el, k) => {const p = mul(dirs[livres[k]], d); api.stick([0, 0, 0], p, 0.07, '#cfd6e4', {parent: g}); qui.atomo(el, p, {parent: g, raio: 0.3});});
        idxPar.forEach(i => {
          const lobo = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), api.mat(cores.roxo, {opacity: 0.32}));
          lobo.scale.set(0.7, 1.35, 0.7); lobo.position.set(...mul(dirs[i], 0.75));
          lobo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dirs[i]));
          g.add(lobo);
          api.ball(add(mul(dirs[i], 0.85), mul(unit(cross(dirs[i], [0.3, 0.2, 1])), 0.12)), 0.06, cores.amarelo, {parent: g});
          api.ball(add(mul(dirs[i], 0.85), mul(unit(cross(dirs[i], [0.3, 0.2, 1])), -0.12)), 0.06, cores.amarelo, {parent: g});
        });
        const [nome, ang] = GEOMETRIA[`${dom},${pares}`] || ['—', '—'];
        if (livres.length >= 2) geral.angulo([0, 0, 0], dirs[livres[0]], dirs[livres[1]], 0.75, ang, {parent: g});
        if (o.rotulos !== false) rot(`${nome} · ${lig.length} ligante(s), ${pares} par(es) livre(s)`, [0, d + 0.9, 0], {parent: g, grande: true});
        return {nome, angulo: ang, dominios: dom, pares};
      },
      // Orbitais atômicos (fase + azul, fase − laranja): s, px, py, pz, dxy, dxz, dyz, dx2-y2, dz2, sp, sp2, sp3.
      orbital(tipo = 's', o = {}) {
        const t = String(tipo).toLowerCase().replace(/[_\s²]/g, (m) => m === '²' ? '2' : ''), g = grupo(o), T = num(o.tamanho, 1.2);
        const mais = o.corMais || cores.azul, menos = o.corMenos || cores.laranja, op = num(o.opacity, 0.55);
        const lobo = (dir, cor, k = 1, larg = 0.55) => {
          const m = new THREE.Mesh(new THREE.SphereGeometry(T * 0.5, 28, 20), api.mat(cor, {opacity: op}));
          m.scale.set(larg, 1, larg).multiplyScalar(k); m.position.set(...mul(unit(dir), T * 0.55 * k));
          m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...unit(dir))); g.add(m); return m;
        };
        const par = (d) => {lobo(d, mais); lobo(mul(d, -1), menos);};
        const s2 = Math.SQRT1_2;
        const mapa = {
          s: () => g.add(new THREE.Mesh(new THREE.SphereGeometry(T * 0.7, 32, 24), api.mat(mais, {opacity: op}))),
          px: () => par([1, 0, 0]), py: () => par([0, 1, 0]), pz: () => par([0, 0, 1]),
          dxy: () => {lobo([s2, s2, 0], mais); lobo([-s2, -s2, 0], mais); lobo([s2, -s2, 0], menos); lobo([-s2, s2, 0], menos);},
          dxz: () => {lobo([s2, 0, s2], mais); lobo([-s2, 0, -s2], mais); lobo([s2, 0, -s2], menos); lobo([-s2, 0, s2], menos);},
          dyz: () => {lobo([0, s2, s2], mais); lobo([0, -s2, -s2], mais); lobo([0, s2, -s2], menos); lobo([0, -s2, s2], menos);},
          'dx2-y2': () => {lobo([1, 0, 0], mais); lobo([-1, 0, 0], mais); lobo([0, 1, 0], menos); lobo([0, -1, 0], menos);},
          dz2: () => {lobo([0, 1, 0], mais, 1.1, 0.5); lobo([0, -1, 0], mais, 1.1, 0.5); const anel = new THREE.Mesh(new THREE.TorusGeometry(T * 0.45, T * 0.16, 14, 40), api.mat(menos, {opacity: op})); anel.rotation.x = Math.PI / 2; g.add(anel);},
          sp: () => [[1, 0, 0], [-1, 0, 0]].forEach(d => {lobo(d, mais, 1.1, 0.6); lobo(mul(d, -1), menos, 0.35, 0.6);}),
          sp2: () => DOMINIOS[3].forEach(d => {lobo(d, mais, 1.1, 0.6); lobo(mul(d, -1), menos, 0.35, 0.6);}),
          sp3: () => TET.forEach(d => {lobo(d, mais, 1.1, 0.6); lobo(mul(d, -1), menos, 0.35, 0.6);})
        };
        (mapa[t] || mapa.s)();
        api.ball([0, 0, 0], 0.08, cores.vermelho, {parent: g});
        if (o.eixos !== false) geral.eixos(T * 1.6, {parent: g});
        if (o.rotulo !== false) rot(o.rotulo || `orbital ${mapa[t] ? tipo : 's'}`, [0, T * 1.8, 0], {parent: g, grande: true});
        return g;
      },
      // Modelo de Bohr com camadas K…Q a partir de Z; elétrons animados.
      camadas(Z = 11, o = {}) {
        const z = int(Z, 1, 56, 11), dist = distribuicao(z), g = grupo(o), r0 = num(o.raio0, 0.9), dr = num(o.passo, 0.55);
        const neutrons = int(o.neutrons, 0, 150, Math.round(z * (z > 20 ? 1.2 : 1.05)));
        if (z + neutrons <= 40) {
          const rnd = aleatorio(z), itens = [], R = 0.18 * Math.cbrt(z + neutrons);
          for (let i = 0; i < z + neutrons; i++) {const d = unit([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]); itens.push({p: mul(d, R * Math.cbrt(rnd())), cor: i < z ? cores.vermelho : cores.neutro});}
          instancias(new THREE.SphereGeometry(0.11, 12, 10), cores.vermelho, itens, {parent: g});
        } else api.ball([0, 0, 0], 0.4, cores.vermelho, {parent: g, glow: 0x551a10});
        const eletrons = [];
        dist.camadas.forEach((ne, i) => {
          const r = r0 + i * dr;
          api.circle(r, cores.cinza, {opacity: 0.45, parent: g});
          rot(`${CAMADA[i]} ${ne}`, [r + 0.05, 0.22, 0], {parent: g});
          for (let k = 0; k < ne; k++) eletrons.push({r, f: k / ne * TAU, w: 1.2 / (i + 1)});
        });
        const m = instancias(new THREE.SphereGeometry(0.075, 10, 8), CPK.e || cores.amarelo, eletrons.map(e => ({p: [e.r, 0, 0]})), {parent: g, glow: 0x665500});
        if (m) anima(t => eletrons.forEach((e, i) => m.definir(i, {p: [Math.cos(e.f + t * e.w) * e.r, 0, Math.sin(e.f + t * e.w) * e.r]})));
        if (o.rotulo !== false) rot(`${SIMBOLOS[z]} (Z = ${z}): ${dist.texto}`, [0, r0 + dist.camadas.length * dr + 0.4, 0], {parent: g, grande: true});
        return dist;
      },
      // Retículos: 'cubica', 'ccc', 'cfc', 'nacl', 'cscl'.
      cristal(tipo = 'nacl', o = {}) {
        const t = ['cubica', 'ccc', 'cfc', 'nacl', 'cscl'].includes(tipo) ? tipo : 'nacl', n = int(o.celulas, 1, 3, t === 'nacl' ? 2 : 1), a = num(o.aresta, 1.6), g = grupo(o);
        const A = [], B = [], off = -n * a / 2;
        const em = (i, j, k) => [off + i * a, off + j * a, off + k * a];
        if (t === 'nacl') {
          for (let i = 0; i <= 2 * n; i++) for (let j = 0; j <= 2 * n; j++) for (let k = 0; k <= 2 * n; k++) ((i + j + k) % 2 ? A : B).push(em(i / 2, j / 2, k / 2));
        } else {
          for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) for (let k = 0; k <= n; k++) A.push(em(i, j, k));
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
            if (t === 'ccc') A.push(em(i + 0.5, j + 0.5, k + 0.5));
            if (t === 'cscl') B.push(em(i + 0.5, j + 0.5, k + 0.5));
          }
          if (t === 'cfc') for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) for (let k = 0; k <= n; k++) {
            if (j < n && k < n) A.push(em(i, j + 0.5, k + 0.5));
            if (i < n && k < n) A.push(em(i + 0.5, j, k + 0.5));
            if (i < n && j < n) A.push(em(i + 0.5, j + 0.5, k));
          }
        }
        const [elA, elB] = t === 'nacl' ? ['Na', 'Cl'] : t === 'cscl' ? ['Cl', 'Cs'] : [o.elemento || 'Fe', null];
        const rA = t === 'nacl' ? 0.2 : t === 'cscl' ? 0.32 : 0.26, rB = t === 'nacl' ? 0.34 : 0.26;
        instancias(new THREE.SphereGeometry(rA, 18, 14), corEl(elA), A.map(p => ({p})), {parent: g});
        if (B.length) instancias(new THREE.SphereGeometry(rB, 18, 14), corEl(elB), B.map(p => ({p})), {parent: g});
        const pares = [], L = n * a;
        for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
          const u = off + i * a, w = off + j * a;
          pares.push([[off, u, w], [off + L, u, w]], [[u, off, w], [u, off + L, w]], [[u, w, off], [u, w, off + L]]);
        }
        segmentos(pares, cores.cinza, {opacity: 0.45, parent: g});
        if (o.celula !== false) segmentos([[0, 0], [1, 0], [1, 1], [0, 1]].flatMap(([x, y], i, arr) => {
          const [x2, y2] = arr[(i + 1) % 4];
          return [[em(x, y, 0), em(x2, y2, 0)], [em(x, y, 1), em(x2, y2, 1)], [em(x, y, 0), em(x, y, 1)]];
        }), cores.amarelo, {parent: g});
        if (o.rotulos !== false) {
          const nomes = {cubica: 'cúbica simples', ccc: 'cúbica de corpo centrado (CCC)', cfc: 'cúbica de faces centradas (CFC)', nacl: 'NaCl: Na⁺ e Cl⁻ alternados', cscl: 'CsCl: Cs⁺ no centro do cubo'};
          rot(nomes[t], [0, L / 2 + 0.6, 0], {parent: g, grande: true});
        }
        return {tipo: t, atomos: A.length + B.length};
      },
      // Béquer com líquido (nivel 0–1) e partículas opcionais.
      bequer(o = {}) {
        const R = num(o.raio, 1.1), H = num(o.altura, 2.6), nivel = clamp(o.nivel ?? 0.6, 0, 1), g = grupo(o);
        const vidro = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 40, 1, true), api.mat(cores.vidro, {opacity: 0.18, side: THREE.DoubleSide}));
        vidro.position.y = H / 2; g.add(vidro);
        const fundo = new THREE.Mesh(new THREE.CircleGeometry(R, 40), api.mat(cores.vidro, {opacity: 0.25, side: THREE.DoubleSide})); fundo.rotation.x = -Math.PI / 2; g.add(fundo);
        api.circle(R, '#cfe9ff', {y: H, opacity: 0.7, parent: g});
        if (nivel > 0.005) {const liq = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.97, R * 0.97, H * nivel, 40), api.mat(o.cor || cores.agua, {opacity: num(o.opacidade, 0.45)})); liq.position.y = H * nivel / 2; g.add(liq);}
        const marcas = []; for (let i = 1; i < 5; i++) marcas.push([[R * 0.72, H * i / 5, R * 0.69], [R * 0.95, H * i / 5, R * 0.3]]);
        segmentos(marcas, '#cfe9ff', {opacity: 0.6, parent: g});
        const pt = o.particulas;
        if (pt && nivel > 0.05) {
          const tipos = Array.isArray(pt) ? pt : [pt], rnd = aleatorio(3);
          tipos.slice(0, 4).forEach(tp => {
            const n = int(tp.n, 0, 150, 20), itens = [];
            for (let i = 0; i < n; i++) {const a = rnd() * TAU, r = Math.sqrt(rnd()) * R * 0.85; itens.push({p: [Math.cos(a) * r, 0.1 + rnd() * (H * nivel - 0.2), Math.sin(a) * r]});}
            const m = instancias(new THREE.SphereGeometry(num(tp.raio, 0.07), 10, 8), tp.cor || cores.amarelo, itens, {parent: g});
            if (m && o.agitar !== false) anima(t => itens.forEach((it, i) => m.definir(i, {p: [it.p[0] + 0.05 * Math.sin(t * 2 + i), it.p[1] + 0.05 * Math.cos(t * 1.7 + i * 1.3), it.p[2]]})));
            if (tp.rotulo) rot(tp.rotulo, [R + 0.4, H * nivel * 0.5 - 0.3 * tipos.indexOf(tp), 0], {cor: tp.cor, parent: g});
          });
        }
        return {grupo: g, superficie: H * nivel};
      },
      // Ligação se formando (progresso 0–1): tracejada até virar bastão.
      ligacaoParcial(a, b, progresso = 0.5, o = {}) {
        const f = clamp(progresso, 0, 1);
        if (f >= 0.98) return api.stick(p3(a), p3(b), 0.07, o.cor || '#cfd6e4', {parent: o.parent});
        return api.line([p3(a), p3(b)], o.cor || cores.amarelo, {dashed: true, opacity: 0.35 + 0.65 * f, parent: o.parent});
      },
      // Escala de pH 0–14 com marcador.
      escalaPh(valor = 7, o = {}) {
        const v0 = clamp(valor, 0, 14), g = grupo(o), W = num(o.largura, 7), w = W / 15;
        const CORES = ['#e0242b', '#ee3d2a', '#f36d22', '#f9a11b', '#fdd40e', '#e6e621', '#b5d334', '#4cb748', '#19a74f', '#14a38e', '#1b8ec9', '#2b62ad', '#3a4b9f', '#4a3b93', '#5b2a86'];
        instancias(new THREE.BoxGeometry(w * 0.95, 0.4, 0.4), '#ffffff', CORES.map((c, i) => ({p: [-W / 2 + w * (i + 0.5), 0, 0], cor: c})), {parent: g});
        [0, 7, 14].forEach(k => rot(String(k), [-W / 2 + w * (k + 0.5), -0.45, 0], {parent: g}));
        rot('ácido', [-W / 2 + w * 2, 0.6, 0], {parent: g, cor: '#f36d22'}); rot('neutro', [0, 0.6, 0], {parent: g, cor: '#4cb748'}); rot('básico', [W / 2 - w * 2, 0.6, 0], {parent: g, cor: '#4a78f0'});
        const x = -W / 2 + w * (v0 + 0.5);
        api.arrow([x, 1.3, 0], [x, 0.3, 0], cores.branco, {r: 0.04, parent: g});
        rot(`pH ${fmt(v0, 2)}`, [x, 1.6, 0], {parent: g, grande: true});
        return g;
      },
      // Diagrama de energia de reação: reagentes, complexo ativado, produtos; o.catalisador.
      energiaReacao(o = {}) {
        const hr = num(o.reagentes, 2), hp = num(o.produtos, 0.8), ea = Math.max(0.05, num(o.ativacao, 2.5)), g = grupo(o);
        const topo = Math.max(hr + ea, hp + 0.2), mn = Math.min(hr, hp, 0), sy = 3.6 / ((topo - mn) || 1), Y = y => (y - mn) * sy - 1.8;
        const curva = pico => new THREE.CatmullRomCurve3([[-4, hr], [-2.6, hr], [0, Math.max(pico, hr, hp)], [2.6, hp], [4, hp]].map(([x, y]) => new THREE.Vector3(x, Y(y), 0))).getPoints(80).map(q => [q.x, q.y, 0]);
        segmentos([[[-4.3, -1.9, 0], [4.3, -1.9, 0]], [[-4.3, -1.9, 0], [-4.3, 2.2, 0]]], cores.cinza, {parent: g});
        rot('energia', [-4.3, 2.45, 0], {parent: g}); rot('caminho da reação', [3.4, -2.2, 0], {parent: g});
        api.line(curva(hr + ea), o.cor || cores.laranja, {parent: g});
        if (o.catalisador) {api.line(curva(hr + ea * clamp(o.fatorCatalisador ?? 0.55, 0.05, 1)), cores.verde, {dashed: true, parent: g}); rot('com catalisador', [0.9, Y(hr + ea * 0.55) - 0.25, 0], {parent: g, cor: cores.verde});}
        api.arrow([-1.4, Y(hr), 0], [-1.4, Y(hr + ea), 0], cores.amarelo, {r: 0.025, head: 0.16, parent: g}); rot(`Ea = ${fmt(ea)}${o.unidade ? ' ' + o.unidade : ''}`, [-2.1, Y(hr + ea / 2), 0], {parent: g, cor: cores.amarelo});
        if (Math.abs(hp - hr) > 1e-3) {api.arrow([3.2, Y(hr), 0], [3.2, Y(hp), 0], hp < hr ? cores.azul : cores.vermelho, {r: 0.025, head: 0.16, parent: g}); api.line([[-2.6, Y(hr), 0], [3.4, Y(hr), 0]], cores.cinza, {dashed: true, opacity: 0.6, parent: g});}
        rot(`ΔH = ${fmt(hp - hr)}${o.unidade ? ' ' + o.unidade : ''} (${hp < hr ? 'exotérmica' : hp > hr ? 'endotérmica' : 'nula'})`, [3.0, Y((hr + hp) / 2) + 0.1, 0.3], {parent: g, cor: hp < hr ? cores.azul : cores.vermelho});
        rot('reagentes', [-3.3, Y(hr) + 0.3, 0], {parent: g}); rot('produtos', [3.3, Y(hp) + 0.3, 0], {parent: g}); rot('complexo ativado', [0, Y(hr + ea) + 0.35, 0], {parent: g});
        return {deltaH: hp - hr, ea};
      }
    };

    // ================= BIOLOGIA =================
    const BASE_COR = {A: cores.vermelho, T: cores.amarelo, U: '#ffb84a', C: cores.verde, G: cores.azul};
    const PAR = {A: 'T', T: 'A', C: 'G', G: 'C', U: 'A'};

    function cromossomo(p, o = {}) {
      const g = api.group(o.parent); g.position.set(...p3(p)); g.rotation.z = num(o.angulo, 0) * DEG;
      const L = num(o.comprimento, 1.2), r = num(o.raio, 0.12), dup = o.duplicado !== false, t = dup ? num(o.abertura, 14) * DEG : 0;
      const sup = L * 0.55, inf = L * 0.45, cor = o.cor || cores.rosa;
      const braco = (comp, dx, dy, rz, c) => {const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.01, comp - 2 * r), 4, 10), api.mat(c)); m.position.set(dx, dy, 0); m.rotation.z = rz; g.add(m);};
      for (const s of dup ? [-1, 1] : [0]) {
        braco(sup, s * Math.sin(t) * sup / 2 + s * r * 0.9, Math.cos(t) * sup / 2, -s * t, s === 1 && o.corTroca ? o.corTroca : cor);
        braco(inf, s * Math.sin(t) * inf / 2 + s * r * 0.9, -Math.cos(t) * inf / 2, s * t, cor);
      }
      api.ball([0, 0, 0], r * 1.05, o.corCentromero || '#ffe3f0', {parent: g});
      return g;
    }

    const bio = {
      cromossomo,
      // Célula: 'animal' | 'vegetal' | 'bacteria'. o.destaque realça uma parte.
      celula(o = {}) {
        const tipo = ['animal', 'vegetal', 'bacteria'].includes(o.tipo) ? o.tipo : 'animal', g = grupo(o), dest = o.destaque || null, rnd = aleatorio(11);
        const op = nome => !dest || dest === nome ? 1 : 0.22, brilho = nome => dest === nome ? 0x333333 : undefined;
        const rotulos = o.rotulos !== false, partes = {};
        const marca = (nome, texto, p, cor) => {partes[nome] = p; if (rotulos && (!dest || dest === nome || o.todosRotulos)) rot(texto, add(p, [0, 0.45, 0]), {parent: g, cor, grande: dest === nome});};
        if (tipo === 'bacteria') {
          const corpo = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 3.2, 8, 24), api.mat('#7ec8ff', {opacity: 0.2 * op('membrana') + 0.05})); corpo.rotation.z = Math.PI / 2; g.add(corpo);
          const parede = new THREE.Mesh(new THREE.CapsuleGeometry(1.22, 3.3, 8, 24), api.mat('#4cd486', {opacity: 0.12 * op('parede'), side: THREE.BackSide})); parede.rotation.z = Math.PI / 2; g.add(parede);
          const nuc = []; let q = [0, 0, 0]; for (let i = 0; i < 160; i++) {q = add(q, mul([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], 0.35)); q = [clamp(q[0], -1.4, 1.4), clamp(q[1], -0.6, 0.6), clamp(q[2], -0.6, 0.6)]; nuc.push(q);}
          api.line(nuc, cores.roxo, {opacity: Math.max(0.25, op('nucleoide')), parent: g});
          const pl = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 24), api.mat(cores.rosa, {opacity: op('plasmideo')})); pl.position.set(1.6, -0.5, 0.3); g.add(pl);
          instancias(new THREE.SphereGeometry(0.05, 8, 6), cores.branco, Array.from({length: 70}, () => ({p: [(rnd() - 0.5) * 4.4, (rnd() - 0.5) * 1.6, (rnd() - 0.5) * 1.6]})), {parent: g, opacity: op('ribossomo')});
          const fl = []; for (let i = 0; i <= 60; i++) fl.push([2.7 + i * 0.07, Math.sin(i * 0.45) * 0.25, 0]);
          api.line(fl, cores.cinza, {opacity: Math.max(0.3, op('flagelo')), parent: g});
          marca('nucleoide', 'nucleoide (DNA circular)', [0, 0.7, 0], cores.roxo); marca('plasmideo', 'plasmídeo', [1.6, -0.5, 0.3], cores.rosa);
          marca('ribossomo', 'ribossomos 70S', [-1.6, -0.6, 0.6], cores.branco); marca('flagelo', 'flagelo', [6.2, 0, 0], cores.cinza);
          marca('parede', 'parede celular', [-2.6, 1.1, 0], cores.verde); marca('membrana', 'membrana plasmática', [-1.4, -1.25, 0], '#7ec8ff');
          return {tipo, partes};
        }
        const veg = tipo === 'vegetal', R = 3.1;
        if (veg) {
          api.solid(new THREE.BoxGeometry(6.6, 4.4, 4.4), '#3fbf5a', {opacity: 0.1 * op('parede') + 0.02, edgeColor: '#7be39a', edgeOpacity: 0.9 * op('parede') + 0.1, parent: g});
          api.solid(new THREE.BoxGeometry(6.3, 4.1, 4.1), '#7ec8ff', {opacity: 0.06, edgeColor: '#9fd8ff', edgeOpacity: 0.35, parent: g});
          const vac = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 24), api.mat(cores.ciano, {opacity: 0.25 * op('vacuolo')})); vac.scale.set(1.5, 1, 1); vac.position.set(0.6, 0, 0); g.add(vac);
          instancias(new THREE.SphereGeometry(0.32, 18, 12), '#3fbf5a', Array.from({length: 7}, (_, i) => {const a = i / 7 * TAU; return {p: [Math.cos(a) * 2.6, Math.sin(a) * 1.5, 1.4 * Math.sin(a * 2)], s: [1.5, 0.75, 0.9], r: [0, 0, a]};}), {parent: g, opacity: op('cloroplasto'), glow: brilho('cloroplasto')});
          marca('parede', 'parede celular', [-3.3, 2.3, 0], '#7be39a'); marca('vacuolo', 'vacúolo central', [0.6, 0.2, 1.2], cores.ciano); marca('cloroplasto', 'cloroplastos', [2.6, 0.2, 0], '#3fbf5a');
        } else {
          const mem = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), api.mat('#7ec8ff', {opacity: 0.13 * op('membrana') + 0.04})); mem.scale.set(1.15, 0.85, 0.95); g.add(mem);
          marca('membrana', 'membrana plasmática', [0, R * 0.85, 0], '#7ec8ff');
          const cen = api.group(g); cen.position.set(1.4, 1.0, -0.6);
          [[0, 0, 0], [Math.PI / 2, 0, 0]].forEach((r, i) => {const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.35, 9), api.mat(cores.amarelo, {opacity: op('centriolo')})); c.rotation.set(...r); c.position.x = i * 0.2; cen.add(c);});
          marca('centriolo', 'centríolos', [1.4, 1.0, -0.6], cores.amarelo);
          instancias(new THREE.SphereGeometry(0.17, 12, 10), cores.vermelho, Array.from({length: 5}, () => ({p: [(rnd() - 0.2) * 3, (rnd() - 0.5) * 2.2, (rnd() - 0.5) * 2]})), {parent: g, opacity: op('lisossomo'), glow: brilho('lisossomo')});
          marca('lisossomo', 'lisossomos', [2.0, -0.9, 0.6], cores.vermelho);
        }
        const nx = veg ? -2.1 : -0.6, nuc = api.ball([nx, 0.1, 0], 0.95, cores.roxo, {opacity: 0.7 * op('nucleo') + 0.1, parent: g, glow: brilho('nucleo')});
        api.ball([nx + 0.25, 0.25, 0.45], 0.32, '#5a2fb0', {parent: g, opacity: op('nucleo')});
        marca('nucleo', 'núcleo', [nx, 0.6, 0], cores.roxo); partes.nucleolo = [nx + 0.25, 0.25, 0.45];
        const mito = Array.from({length: 5}, (_, i) => {const a = i / 5 * TAU + 0.4; return {p: [nx + 1.9 + Math.cos(a) * 1.3, Math.sin(a) * 1.2, Math.cos(a * 1.7) * 1.1], r: [rnd() * 3, rnd() * 3, rnd() * 3]};});
        instancias(new THREE.CapsuleGeometry(0.2, 0.55, 6, 12), cores.laranja, mito, {parent: g, opacity: op('mitocondria'), glow: brilho('mitocondria')});
        marca('mitocondria', 'mitocôndrias', mito[0].p, cores.laranja);
        const re = api.group(g); re.position.set(nx, 0.1, 0);
        for (let i = 0; i < 3; i++) {const t = new THREE.Mesh(new THREE.TorusGeometry(1.25 + i * 0.22, 0.05, 6, 40, Math.PI * 1.1), api.mat(cores.verde, {opacity: op('reticulo')})); t.rotation.set(0.3 * i, 0.5, 0.2); re.add(t);}
        instancias(new THREE.SphereGeometry(0.04, 6, 5), cores.branco, Array.from({length: 50}, (_, i) => {const a = i / 50 * Math.PI * 1.1, r = 1.27 + (i % 3) * 0.22; return {p: [nx + Math.cos(a) * r * 0.95, 0.1 + Math.sin(a) * r * 0.85, 0.35]};}), {parent: g, opacity: Math.max(op('ribossomo'), op('reticulo'))});
        marca('reticulo', 'retículo endoplasmático', [nx - 1.2, 1.2, 0.3], cores.verde);
        const gx = veg ? 0.2 : 1.2, gy = -1.2;
        instancias(new THREE.SphereGeometry(0.5, 20, 10), cores.amarelo, [0, 1, 2, 3].map(i => ({p: [gx, gy + i * 0.17, 0.6], s: [1.6 - i * 0.18, 0.12, 0.7]})), {parent: g, opacity: op('golgi'), glow: brilho('golgi')});
        marca('golgi', 'complexo golgiense', [gx, gy + 0.4, 0.6], cores.amarelo);
        instancias(new THREE.SphereGeometry(0.045, 6, 5), cores.branco, Array.from({length: 60}, () => ({p: [(rnd() - 0.5) * (veg ? 5.8 : 5.6), (rnd() - 0.5) * (veg ? 3.6 : 4), (rnd() - 0.5) * (veg ? 3.6 : 4)]})), {parent: g, opacity: op('ribossomo')});
        marca('ribossomo', 'ribossomos', [veg ? 2.4 : -2.2, -1.5, 0.8], cores.branco);
        partes.nucleo = [nx, 0.1, 0];
        return {tipo, partes, nucleo: nuc};
      },
      mitocondria(o = {}) {
        const g = grupo(o), L = num(o.comprimento, 4), R = num(o.raio, 1.1);
        const ext = new THREE.Mesh(new THREE.CapsuleGeometry(R, L - 2 * R, 10, 32), api.mat(cores.laranja, {opacity: 0.22})); ext.rotation.z = Math.PI / 2; g.add(ext);
        const inn = new THREE.Mesh(new THREE.CapsuleGeometry(R * 0.86, L - 2 * R, 10, 32), api.mat('#ffcf9a', {opacity: 0.14, side: THREE.DoubleSide})); inn.rotation.z = Math.PI / 2; g.add(inn);
        const n = int(o.cristas, 3, 12, 7), itens = [];
        for (let i = 0; i < n; i++) {const x = -L / 2 + R * 0.7 + i * (L - 1.4 * R) / (n - 1), s = i % 2 ? 1 : -1; itens.push({p: [x, s * R * 0.22, 0], s: [0.05, R * 0.95, R * 1.05]});}
        instancias(new THREE.BoxGeometry(1, 1, 1), '#ff8a3c', itens, {parent: g, opacity: 0.85});
        rot('membrana externa', [0, R + 0.35, 0], {parent: g, cor: cores.laranja}); rot('cristas (membrana interna)', [L / 2 - 0.6, -R - 0.3, 0], {parent: g, cor: '#ff8a3c'}); rot('matriz', [-L / 4, 0, R * 0.6], {parent: g});
        if (o.atp) {
          const k = int(o.atp, 1, 40, 12), pts = Array.from({length: k}, (_, i) => ({p: [-L / 2 + i / k * L, 0, 0]})), m = instancias(new THREE.SphereGeometry(0.08, 10, 8), cores.amarelo, pts, {parent: g, glow: 0x553300});
          anima(t => pts.forEach((it, i) => {const f = ((t * 0.35 + i / k) % 1); m.definir(i, {p: [it.p[0], (R + 1.4) * f, Math.sin(i) * 0.4]});}));
          rot('ATP', [0, R + 1.5, 0], {parent: g, cor: cores.amarelo});
        }
        return g;
      },
      cloroplasto(o = {}) {
        const g = grupo(o), L = num(o.comprimento, 4.2);
        const ext = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), api.mat('#3fbf5a', {opacity: 0.18})); ext.scale.set(L / 2, 1.1, 1.3); g.add(ext);
        const pilhas = int(o.granas, 2, 8, 5), itens = [];
        for (let i = 0; i < pilhas; i++) {const x = -L / 2 + 0.7 + i * (L - 1.4) / Math.max(1, pilhas - 1); for (let k = 0; k < 6; k++) itens.push({p: [x, -0.4 + k * 0.14, (i % 2) * 0.3 - 0.15]});}
        instancias(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 18), '#2f9e5b', itens, {parent: g});
        rot('granum (tilacoides empilhados)', [-L / 2 + 0.7, 0.75, 0], {parent: g, cor: '#4cd486'}); rot('estroma', [L / 4, -0.7, 0.8], {parent: g}); rot('membranas externa e interna', [0, 1.35, 0], {parent: g, cor: '#3fbf5a'});
        if (o.luz) geral.fluxo([[-L / 2 - 2, 3, 0], [-0.5, 0.4, 0]], {cor: cores.amarelo, n: 8, velocidade: 2, raio: 0.06, parent: g});
        return g;
      },
      // Dupla hélice de DNA a partir da sequência (A, T, C, G). o.abertura: fração aberta (replicação).
      dna(o = {}) {
        const seq = (String(o.sequencia || 'ATGCGTACCGTAGCTA').toUpperCase().replace(/[^ATCG]/g, '') || 'ATGC').slice(0, 40), n = seq.length;
        const g = grupo(o), R = num(o.raio, 1), passo = num(o.passo, 0.34), giro = TAU / 10.5, H = (n - 1) * passo, ab = clamp(o.abertura ?? 0, 0, 1);
        const fita = (fase, lado) => {
          const pts = [];
          for (let i = 0; i < n; i++) {
            const a = i * giro + fase, y = -H / 2 + i * passo, aberto = i >= n * (1 - ab), afast = aberto ? 0.8 + (i - n * (1 - ab)) * 0.12 : 0;
            pts.push([Math.cos(a) * R + lado * afast, y, Math.sin(a) * R]);
          }
          return pts;
        };
        const f1 = fita(0, -1), f2 = fita(Math.PI * 0.75, 1);
        [f1, f2].forEach((pts, k) => {
          if (pts.length > 1) {const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, Math.min(400, n * 8), 0.07, 8, false), api.mat(k ? '#9fb4e0' : '#e0b4c8')));}
          instancias(new THREE.SphereGeometry(0.11, 12, 10), k ? '#9fb4e0' : '#e0b4c8', pts.map(p => ({p})), {parent: g});
        });
        const pares = [];
        for (let i = 0; i < n; i++) {
          if (i >= n * (1 - ab)) continue;
          const b1 = seq[i], b2 = PAR[b1], m = lerp(f1[i], f2[i], 0.5);
          pares.push({a: f1[i], b: m, r: 0.06, cor: BASE_COR[b1]}, {a: m, b: f2[i], r: 0.06, cor: BASE_COR[b2]});
        }
        bastoes(pares, cores.branco, {parent: g});
        if (ab > 0 && o.novas !== false) {
          const ini = Math.ceil(n * (1 - ab)), soltas = [];
          for (let i = ini; i < n; i++) soltas.push({a: f1[i], b: add(f1[i], [0.5, 0, 0]), r: 0.05, cor: BASE_COR[seq[i]]}, {a: f2[i], b: add(f2[i], [-0.5, 0, 0]), r: 0.05, cor: BASE_COR[PAR[seq[i]]]});
          bastoes(soltas, cores.branco, {parent: g});
          rot('forquilha de replicação', [0, H / 2 * (1 - 2 * ab) + 0.2, R + 0.4], {parent: g, cor: cores.amarelo});
        }
        if (o.rotulos !== false) {
          geral.legenda([{texto: 'A – T', cor: BASE_COR.A}, {texto: 'C – G', cor: BASE_COR.C}], [R + 1.4, H / 2, 0], {parent: g});
          rot("5'", add(f1[0], [-0.4, -0.2, 0]), {parent: g}); rot("3'", add(f1[n - 1], [-0.4, 0.2, 0]), {parent: g});
          rot('esqueleto açúcar-fosfato', add(f2[Math.floor(n / 2)], [0.9, 0, 0]), {parent: g});
        }
        if (o.girar) geral.girar(g, 'y', num(o.girar, 0.4));
        return {grupo: g, pares: n, altura: H};
      },
      // Fita de RNA (A, U, C, G) com códons destacados.
      rna(o = {}) {
        const seq = (String(o.sequencia || 'AUGGCUUAA').toUpperCase().replace(/T/g, 'U').replace(/[^AUCG]/g, '') || 'AUG').slice(0, 45), n = seq.length, g = grupo(o), dx = num(o.espaco, 0.36);
        const pts = Array.from({length: n}, (_, i) => [-(n - 1) * dx / 2 + i * dx, 0.12 * Math.sin(i * 0.9), 0]);
        api.line(pts, '#e0b4c8', {parent: g}); instancias(new THREE.SphereGeometry(0.09, 10, 8), '#e0b4c8', pts.map(p => ({p})), {parent: g});
        bastoes(pts.map((p, i) => ({a: p, b: add(p, [0, -0.55, 0]), r: 0.055, cor: BASE_COR[seq[i]]})), cores.branco, {parent: g});
        if (o.codons !== false) for (let i = 0; i + 2 < n && i < 45; i += 3) {
          rot(seq.slice(i, i + 3), [pts[i + 1][0], -0.95, 0], {parent: g, cor: i === 0 && seq.startsWith('AUG') ? cores.verde : undefined});
          if (i) api.line([[pts[i][0] - dx / 2, 0.35, 0], [pts[i][0] - dx / 2, -0.8, 0]], cores.grafite, {dashed: true, parent: g});
        }
        return {grupo: g, codons: Math.floor(n / 3)};
      },
      // Bicamada lipídica com proteína canal e transporte animado.
      membrana(o = {}) {
        const g = grupo(o), N = int(o.lado, 5, 12, 9), d = 0.46, off = -(N - 1) * d / 2, canal = o.canal !== false && o.transporte && o.transporte !== 'difusao';
        const cabecas = [], caudas = [];
        for (const s of [1, -1]) for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) {
          const x = off + i * d, z = off + k * d;
          if (canal && Math.hypot(x, z) < 0.75) continue;
          const y = s * 0.95;
          cabecas.push({p: [x, y, z]});
          caudas.push({a: [x - 0.07, y - s * 0.15, z], b: [x - 0.07, s * 0.08, z], r: 0.03}, {a: [x + 0.07, y - s * 0.15, z], b: [x + 0.07, s * 0.12, z], r: 0.03});
        }
        instancias(new THREE.SphereGeometry(0.17, 12, 10), cores.azul, cabecas, {parent: g});
        bastoes(caudas, '#f2cf3d', {parent: g});
        if (canal) {
          const pr = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.6, 24, 1, true), api.mat(cores.roxo, {opacity: 0.55, side: THREE.DoubleSide})); g.add(pr);
          rot(o.transporte === 'bomba' ? 'bomba (proteína + ATP)' : 'proteína canal', [0.9, 1.6, 0], {parent: g, cor: cores.roxo});
        }
        if (o.rotulos !== false) {
          rot('cabeça hidrofílica', [off - 0.3, 1.3, off], {parent: g, cor: cores.azul}); rot('caudas hidrofóbicas', [off - 0.5, 0, off], {parent: g, cor: '#f2cf3d'});
          rot(o.ladoDeCima || 'meio extracelular', [0, 2.6, 0], {parent: g}); rot(o.ladoDeBaixo || 'citoplasma', [0, -2.6, 0], {parent: g});
        }
        const tr = o.transporte;
        if (tr) {
          const k = int(o.particulas, 1, 30, 10), rnd = aleatorio(5), sentido = tr === 'bomba' ? -1 : 1, cor = o.corParticula || (tr === 'bomba' ? cores.roxo : cores.verde);
          const it = Array.from({length: k}, () => ({x: canal ? (rnd() - 0.5) * 0.5 : (rnd() - 0.5) * (N - 1) * d, z: canal ? (rnd() - 0.5) * 0.5 : (rnd() - 0.5) * (N - 1) * d, f: rnd()}));
          const m = instancias(new THREE.SphereGeometry(0.1, 10, 8), cor, it.map(q => ({p: [q.x, 2.2, q.z]})), {parent: g, glow: 0x222222});
          anima(t => it.forEach((q, i) => {const f = (q.f + t * 0.18 * num(o.velocidade, 1)) % 1; m.definir(i, {p: [q.x, sentido * (2.3 - 4.6 * f), q.z]});}));
          rot({difusao: 'difusão simples', canal: 'difusão facilitada', bomba: 'transporte ativo'}[tr] || tr, [-(N - 1) * d / 2 - 0.4, -1.9, 0], {parent: g, cor, grande: true});
        }
        return g;
      },
      // Divisão celular: tipo 'mitose' | 'meiose1' | 'meiose2'; fase: interfase…citocinese.
      divisao(o = {}) {
        const tipo = ['mitose', 'meiose1', 'meiose2'].includes(o.tipo) ? o.tipo : 'mitose';
        const FASES = ['interfase', 'profase', 'prometafase', 'metafase', 'anafase', 'telofase', 'citocinese'];
        const fase = FASES.includes(o.fase) ? o.fase : 'metafase', fi = FASES.indexOf(fase), g = grupo(o);
        const npares = int(o.pares, 1, 4, 2), R = 2.7, pol = 2.5;
        const cores2 = [[cores.rosa, '#ff4fa0'], [cores.ciano, '#2aa8c8'], ['#c79bff', '#8a5cf0'], [cores.amarelo, '#e0b400']];
        const tamanho = i => 1.35 - i * 0.22;
        const lista = [];
        if (tipo === 'meiose2') for (let i = 0; i < npares; i++) lista.push({par: i, h: i % 2, comp: tamanho(i)});
        else for (let i = 0; i < npares; i++) for (let h = 0; h < 2; h++) lista.push({par: i, h, comp: tamanho(i)});
        const cor = c => cores2[c.par % 4][c.h];
        const celula = (x, rr, sx = 1) => {const m = new THREE.Mesh(new THREE.SphereGeometry(rr, 40, 28), api.mat('#7ec8ff', {opacity: 0.13})); m.position.x = x; m.scale.set(sx, 1, 1); g.add(m);};
        if (fi <= 4) celula(0, R, fase === 'anafase' ? 1.18 : 1);
        else if (fase === 'telofase') {celula(-1.45, 2.05); celula(1.45, 2.05);}
        else {celula(-2.4, 1.95); celula(2.4, 1.95);}
        const nucleo = (x, r, tracejado) => api.ball([x, 0, 0], r, cores.roxo, {opacity: tracejado ? 0.12 : 0.22, parent: g});
        const polos = fi >= 1 && fi <= 5 ? [-pol * (fase === 'profase' ? 0.6 : 1), pol * (fase === 'profase' ? 0.6 : 1)] : null;
        if (polos) polos.forEach(x => {api.ball([x * (fase === 'anafase' ? 1.15 : 1), 0, 0], 0.13, cores.amarelo, {parent: g, glow: 0x553300}); const raios = []; for (let k = 0; k < 8; k++) {const a = k / 8 * TAU; raios.push([[x, 0, 0], [x + Math.sign(x) * 0.5 * Math.abs(Math.cos(a)), 0.5 * Math.sin(a), 0.3 * Math.cos(a * 2)]]);} segmentos(raios, cores.amarelo, {opacity: 0.6, parent: g});});
        const fuso = [];
        const meio = (lista.length - 1) / 2;
        lista.forEach((c, k) => {
          const y = (k - meio) * 0.75;
          let pos = [0, y, 0], dup = true, ang = 0, extra = null;
          if (fase === 'interfase') return;
          if (fase === 'profase') pos = [(k % 2 - 0.5) * 0.9 + 0.2 * Math.sin(k), (k - meio) * 0.55, 0.3 * Math.cos(k)];
          if (fase === 'prometafase') pos = [0.35 * Math.sin(k * 2.1), (k - meio) * 0.7, 0.2];
          if (tipo === 'meiose1' && (fase === 'profase' || fase === 'prometafase' || fase === 'metafase')) {
            const yy = (c.par - (npares - 1) / 2) * 1.1;
            pos = fase === 'metafase' ? [c.h ? 0.42 : -0.42, yy, 0] : [c.h ? 0.18 : -0.18, yy, 0];
            if (o.crossing !== false) extra = cores2[c.par % 4][1 - c.h];
          }
          if (fase === 'anafase' || fase === 'telofase' || fase === 'citocinese') {
            const xP = fase === 'anafase' ? 1.7 : fase === 'telofase' ? 1.6 : 2.4;
            if (tipo === 'meiose1') {
              const s = c.h ? 1 : -1, yy = (c.par - (npares - 1) / 2) * 0.8;
              pos = [s * xP, yy, 0];
              cromossomo(pos, {comprimento: c.comp * 0.9, cor: cor(c), corTroca: o.crossing !== false ? cores2[c.par % 4][1 - c.h] : null, parent: g});
              if (fase === 'anafase') fuso.push([[s * pol * 1.15, 0, 0], pos]);
              return;
            }
            const yy = (k - meio) * (fase === 'anafase' ? 0.55 : 0.45);
            [-1, 1].forEach(s => {
              const p = [s * xP, yy, 0];
              cromossomo(p, {comprimento: c.comp * 0.9, cor: cor(c), duplicado: false, angulo: fase === 'anafase' ? s * 90 : 0, parent: g});
              if (fase === 'anafase') fuso.push([[s * pol * 1.15, 0, 0], p]);
            });
            return;
          }
          cromossomo(pos, {comprimento: c.comp, cor: cor(c), duplicado: dup, angulo: ang, corTroca: extra, parent: g});
          if (fase === 'metafase' || fase === 'prometafase') {
            if (tipo === 'meiose1') fuso.push([[pos[0] < 0 ? -pol : pol, 0, 0], pos]);
            else {fuso.push([[-pol, 0, 0], pos]); fuso.push([[pol, 0, 0], pos]);}
          }
        });
        if (fase === 'interfase') {
          nucleo(0, 1.3);
          const rnd = aleatorio(4);
          lista.forEach(c => {let q = [0, 0, 0]; const pts = []; for (let i = 0; i < 45; i++) {q = add(q, mul([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], 0.35)); q = q.map(x => clamp(x, -1, 1)); pts.push(q);} api.line(pts, cor(c), {parent: g, opacity: 0.85});});
          api.ball([1.6, 1.2, 0], 0.1, cores.amarelo, {parent: g}); api.ball([1.8, 1.25, 0], 0.1, cores.amarelo, {parent: g});
        }
        if (fase === 'profase') nucleo(0, 1.4, true);
        if (fase === 'telofase') {nucleo(-1.6, 0.95, true); nucleo(1.6, 0.95, true);}
        if (fase === 'citocinese') {nucleo(-2.4, 0.9); nucleo(2.4, 0.9);}
        if (fuso.length) segmentos(fuso, '#d8e2f5', {opacity: 0.55, parent: g});
        if (fase === 'metafase') api.line([[0, -2.2, 0], [0, 2.2, 0]], cores.amarelo, {dashed: true, opacity: 0.6, parent: g});
        if (o.rotulos !== false) {
          const nomeTipo = {mitose: 'Mitose', meiose1: 'Meiose I', meiose2: 'Meiose II'}[tipo];
          rot(`${nomeTipo} · ${fase}`, [0, 3.2, 0], {parent: g, grande: true});
          if (fase === 'metafase') rot('placa equatorial', [0, -2.5, 0], {parent: g, cor: cores.amarelo});
          if (polos) rot('fuso e centrossomos', [polos[1], 0.7, 0], {parent: g, cor: cores.amarelo});
          if (tipo === 'meiose1' && fase === 'profase' && o.crossing !== false) rot('crossing-over (permutação)', [0, -2.3, 0], {parent: g});
        }
        const ploidia = tipo === 'mitose' ? `2n = ${npares * 2}` : tipo === 'meiose1' ? `2n = ${npares * 2} → n = ${npares}` : `n = ${npares}`;
        return {tipo, fase, ploidia, cromossomos: lista.length};
      },
      neuronio(o = {}) {
        const g = grupo(o), rnd = aleatorio(9), mielina = o.mielina !== false, x0 = -3.2, x1 = 3.4;
        api.ball([x0, 0, 0], 0.65, '#c79bff', {parent: g}); api.ball([x0 - 0.1, 0.1, 0.25], 0.25, '#7b4fd6', {parent: g});
        const dend = [];
        const ramo = (a, dir, nivel, r) => {
          if (nivel > 2) return;
          const b = add(a, mul(unit(dir), 0.9 - nivel * 0.2));
          dend.push({a, b, r});
          for (let k = 0; k < 2; k++) ramo(b, add(dir, [(rnd() - 0.5) * 1.3, (rnd() - 0.5) * 1.3, (rnd() - 0.5) * 1.3]), nivel + 1, r * 0.65);
        };
        for (let i = 0; i < 6; i++) {const a = i / 6 * TAU + 0.4, d = [-Math.abs(Math.cos(a)) - 0.3, Math.sin(a), Math.cos(a) * 0.6]; ramo(add([x0, 0, 0], mul(unit(d), 0.55)), d, 0, 0.09);}
        bastoes(dend, '#c79bff', {parent: g});
        bastoes([{a: [x0 + 0.6, 0, 0], b: [x1, 0, 0], r: 0.07}], '#c79bff', {parent: g});
        const nos = [];
        if (mielina) {
          const n = int(o.bainhas, 3, 10, 6), passo = (x1 - x0 - 1) / n, itens = [];
          for (let i = 0; i < n; i++) {const x = x0 + 0.9 + i * passo + passo / 2; itens.push({p: [x, 0, 0], r: [0, 0, Math.PI / 2]}); nos.push(x0 + 0.9 + i * passo);}
          nos.push(x1 - 0.1);
          instancias(new THREE.CapsuleGeometry(0.2, Math.max(0.05, passo - 0.55), 6, 14), '#f2f2f2', itens, {parent: g, opacity: 0.9});
        }
        const term = [];
        for (let k = 0; k < 4; k++) {const d = [1, (k - 1.5) * 0.5, (k % 2 - 0.5) * 0.5]; term.push({a: [x1, 0, 0], b: add([x1, 0, 0], mul(unit(d), 0.8)), r: 0.045});}
        bastoes(term, '#c79bff', {parent: g});
        instancias(new THREE.SphereGeometry(0.12, 10, 8), '#ff7ab8', term.map(t => ({p: t.b})), {parent: g});
        if (o.rotulos !== false) {
          rot('dendritos', [x0 - 1.6, 1.1, 0], {parent: g}); rot('corpo celular', [x0, -0.95, 0], {parent: g}); rot('axônio', [0, -0.5, 0], {parent: g});
          if (mielina) {rot('bainha de mielina', [0.4, 0.55, 0], {parent: g}); rot('nódulo de Ranvier', [nos[2] ?? 0, -0.55, 0.2], {parent: g, cor: cores.amarelo});}
          rot('terminais do axônio', [x1 + 0.7, 1.0, 0], {parent: g, cor: '#ff7ab8'});
        }
        if (o.impulso !== false) {
          const pulso = api.ball([x0 + 0.6, 0, 0], 0.14, cores.amarelo, {parent: g, glow: 0x887700});
          const v = num(o.velocidade, 1), T = (x1 - x0) / (mielina ? 3 : 1.2) / Math.max(0.1, v);
          anima(t => {
            const f = (t % (T + 0.5)) / T;
            if (f > 1) {pulso.visible = false; return;}
            pulso.visible = true;
            let x = x0 + 0.6 + f * (x1 - x0 - 0.6);
            if (mielina && nos.length) x = nos.reduce((m, n) => (n <= x ? n : m), nos[0]);
            pulso.position.x = x;
          });
          rot(mielina ? 'condução saltatória' : 'condução contínua', [0, 1.6, 0], {parent: g, cor: cores.amarelo, grande: true});
        }
        return g;
      },
      virus(o = {}) {
        const tipo = o.tipo === 'bacteriofago' ? 'bacteriofago' : 'icosaedrico', g = grupo(o), cor = o.cor || '#7ad7c4';
        if (tipo === 'bacteriofago') {
          api.solid(new THREE.IcosahedronGeometry(0.9, 0), cor, {opacity: 0.55, at: [0, 1.6, 0], parent: g});
          const dna = []; for (let i = 0; i < 80; i++) dna.push([0.45 * Math.cos(i * 0.7), 1.6 + 0.5 * Math.sin(i * 0.31), 0.45 * Math.sin(i * 0.7)]);
          api.line(dna, cores.roxo, {parent: g});
          bastoes([{a: [0, 0.75, 0], b: [0, -0.9, 0], r: 0.18}], '#9fb4e0', {parent: g});
          const pernas = []; for (let k = 0; k < 6; k++) {const a = k / 6 * TAU, m = [Math.cos(a) * 0.9, -1.4, Math.sin(a) * 0.9]; pernas.push({a: [0, -0.9, 0], b: m, r: 0.035}, {a: m, b: add(m, [Math.cos(a) * 0.4, -0.7, Math.sin(a) * 0.4]), r: 0.03});}
          bastoes(pernas, '#9fb4e0', {parent: g});
          if (o.rotulos !== false) {rot('cabeça (capsídeo)', [1.2, 2.2, 0], {parent: g}); rot('material genético', [-1.3, 1.6, 0], {parent: g, cor: cores.roxo}); rot('cauda', [0.5, -0.2, 0], {parent: g}); rot('fibras da cauda', [1.4, -2.0, 0], {parent: g});}
          return g;
        }
        const geo = new THREE.IcosahedronGeometry(1.4, 0);
        api.solid(geo, cor, {opacity: 0.45, parent: g});
        const pos = geo.attributes.position, vs = [];
        for (let i = 0; i < pos.count; i++) {const p = [pos.getX(i), pos.getY(i), pos.getZ(i)]; if (!vs.some(q => len(sub(q, p)) < 1e-3)) vs.push(p);}
        bastoes(vs.map(p => ({a: p, b: mul(unit(p), 2.0), r: 0.04})), '#ff9a3c', {parent: g});
        instancias(new THREE.SphereGeometry(0.12, 10, 8), '#ff9a3c', vs.map(p => ({p: mul(unit(p), 2.05)})), {parent: g});
        const dna = []; for (let i = 0; i < 90; i++) dna.push([0.7 * Math.cos(i * 0.5) * Math.sin(i * 0.05), 0.7 * Math.sin(i * 0.37), 0.7 * Math.cos(i * 0.21)]);
        api.line(dna, cores.roxo, {parent: g});
        if (o.envelope) api.ball([0, 0, 0], 1.75, '#f2cf3d', {opacity: 0.12, parent: g});
        if (o.rotulos !== false) {rot('capsídeo (proteína)', [1.6, 1.4, 0], {parent: g, cor}); rot('espículas', [2.2, -0.4, 0], {parent: g, cor: '#ff9a3c'}); rot('material genético', [0, -0.3, 0.9], {parent: g, cor: cores.roxo}); if (o.envelope) rot('envelope lipídico', [-1.9, 1.3, 0], {parent: g, cor: '#f2cf3d'});}
        return g;
      },
      helice(o = {}) {
        const g = grupo(o), voltas = clamp(o.voltas ?? 4, 1, 12), R = num(o.raio, 0.5), passo = num(o.passo, 0.54), pts = [];
        for (let i = 0; i <= voltas * 36; i++) {const a = i / 36 * TAU; pts.push(new THREE.Vector3(Math.cos(a) * R, -voltas * passo / 2 + i / 36 * passo, Math.sin(a) * R));}
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.min(480, voltas * 36), 0.13, 8, false), api.mat(o.cor || cores.rosa)));
        if (o.rotulo !== false) rot(o.rotulo || 'α-hélice', [R + 0.5, voltas * passo / 2, 0], {parent: g});
        return g;
      },
      // Enzima e substrato (chave-fechadura). encaixe 0–1; inibidor 'competitivo' | 'nao-competitivo'; desnaturada.
      enzima(o = {}) {
        const g = grupo(o), f = clamp(o.encaixe ?? 0.5, 0, 1), des = !!o.desnaturada, inib = o.inibidor;
        const forma = new THREE.Shape(), w = 2.2, h = 1.4;
        forma.moveTo(-w, -h); forma.lineTo(w, -h); forma.lineTo(w, h);
        if (des) {forma.lineTo(0.6, h); forma.lineTo(0.2, h - 0.25); forma.lineTo(-0.5, h - 0.1);}
        else if (inib === 'nao-competitivo') {forma.lineTo(0.55, h); forma.lineTo(0.1, h - 0.45); forma.lineTo(-0.55, h);}
        else {forma.lineTo(0.55, h); forma.lineTo(0, h - 0.75); forma.lineTo(-0.55, h);}
        forma.lineTo(-w, h); forma.lineTo(-w, -h);
        const geoE = new THREE.ExtrudeGeometry(forma, {depth: 1, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2}); geoE.translate(0, 0, -0.5);
        api.solid(geoE, des ? '#8a7a9a' : cores.roxo, {opacity: 0.8, parent: g});
        const tri = new THREE.Shape(); tri.moveTo(-0.5, 0.05); tri.lineTo(0.5, 0.05); tri.lineTo(0, -0.62); tri.lineTo(-0.5, 0.05);
        const geoS = new THREE.ExtrudeGeometry(tri, {depth: 0.8, bevelEnabled: false}); geoS.translate(0, 0, -0.4);
        const yLivre = h + 1.8, yEncaixe = h + 0.05, bloqueado = des || inib === 'competitivo' || inib === 'nao-competitivo';
        const y = bloqueado ? yLivre : yLivre + (yEncaixe - yLivre) * f;
        api.solid(geoS, cores.amarelo, {opacity: 0.95, at: [bloqueado ? -1.2 : 0, y, 0], parent: g});
        if (inib === 'competitivo') {api.solid(new THREE.BoxGeometry(0.7, 0.6, 0.8), cores.vermelho, {at: [0, h + 0.05, 0], opacity: 0.9, parent: g}); rot('inibidor competitivo no sítio ativo', [0, h + 0.75, 0], {parent: g, cor: cores.vermelho});}
        if (inib === 'nao-competitivo') {api.ball([w + 0.15, 0, 0], 0.35, cores.vermelho, {parent: g}); rot('inibidor no sítio alostérico', [w + 0.4, 0.6, 0], {parent: g, cor: cores.vermelho}); rot('sítio ativo deformado', [0, h + 0.5, 0], {parent: g});}
        if (o.rotulos !== false) {
          rot(des ? 'enzima desnaturada (sítio deformado)' : 'enzima', [-w + 0.6, -h - 0.4, 0], {parent: g, cor: cores.roxo});
          rot('substrato', [bloqueado ? -1.2 : 0.9, y + 0.4, 0], {parent: g, cor: cores.amarelo});
          if (!bloqueado && f > 0.95) rot('complexo enzima-substrato', [0, h + 1.1, 0], {parent: g, grande: true});
        }
        return {encaixado: !bloqueado && f > 0.95};
      },
      // Pirâmide ecológica: niveis [{nome, valor}], da base ao topo.
      piramide(niveis, o = {}) {
        const lista = (Array.isArray(niveis) && niveis.length ? niveis : [{nome: 'produtores', valor: 1000}, {nome: 'consumidores primários', valor: 100}, {nome: 'consumidores secundários', valor: 10}]).slice(0, 7);
        const g = grupo(o), maxV = Math.max(...lista.map(n => Math.abs(num(n.valor, 0))), 1e-9), W = num(o.largura, 6), alt = 0.7;
        const tons = [cores.verdeEscuro, cores.verde, cores.amarelo, cores.laranja, cores.vermelho, cores.rosa, cores.roxo];
        lista.forEach((n, i) => {
          const w = Math.max(0.15, W * Math.abs(num(n.valor, 0)) / maxV), y = -lista.length * alt / 2 + i * alt + alt / 2;
          api.solid(new THREE.BoxGeometry(w, alt * 0.92, 1.2), n.cor || tons[i % tons.length], {at: [0, y, 0], opacity: 0.85, parent: g});
          rot(`${n.nome}: ${fmt(num(n.valor, 0))}${o.unidade ? ' ' + o.unidade : ''}`, [W / 2 + 0.4, y, 0], {parent: g, cor: n.cor || tons[i % tons.length]});
        });
        if (o.titulo) rot(o.titulo, [0, lista.length * alt / 2 + 0.5, 0], {parent: g, grande: true});
        return g;
      },
      // Quadro de Punnett: 'Aa' × 'Aa' ou 'AaBb' × 'AaBb'.
      punnett(p1 = 'Aa', p2 = 'Aa', o = {}) {
        const limpa = s => {const t = String(s || '').replace(/[^A-Za-z]/g, ''); return t.length >= 2 && t.length % 2 === 0 && t.length <= 4 ? t : 'Aa';};
        const a = limpa(p1), b = limpa(p2).length === a.length ? limpa(p2) : a;
        const genes = a.length / 2, gam = s => genes === 1 ? [s[0], s[1]] : [s[0] + s[2], s[0] + s[3], s[1] + s[2], s[1] + s[3]];
        const g1 = gam(a), g2 = gam(b), g = grupo(o), c = num(o.celula, 1), n1 = g1.length, n2 = g2.length;
        const ordena = (x, y) => (x === x.toUpperCase() ? x + y : y === y.toUpperCase() ? y + x : x + y);
        const genotipos = {}, fenotipos = {}, itens = [], PAL = [cores.verde, cores.amarelo, cores.laranja, cores.roxo];
        g1.forEach((x, i) => g2.forEach((y, j) => {
          let gt = '', fen = '';
          for (let k = 0; k < genes; k++) {const par = ordena(x[k], y[k]); gt += par; fen += /[A-Z]/.test(par) ? 'D' : 'r';}
          genotipos[gt] = (genotipos[gt] || 0) + 1; fenotipos[fen] = (fenotipos[fen] || 0) + 1;
          const cor = PAL[genes === 1 ? (fen === 'D' ? 0 : 1) : ['DD', 'Dr', 'rD', 'rr'].indexOf(fen)];
          const p = [(j - (n2 - 1) / 2) * c, -(i - (n1 - 1) / 2) * c, 0];
          itens.push({p, cor}); rot(gt, add(p, [0, 0, 0.2]), {parent: g});
        }));
        instancias(new THREE.BoxGeometry(c * 0.92, c * 0.92, 0.15), cores.branco, itens, {parent: g, opacity: 0.85});
        g2.forEach((y, j) => rot(y, [(j - (n2 - 1) / 2) * c, (n1 / 2) * c + 0.25, 0], {parent: g, cor: cores.azul, grande: true}));
        g1.forEach((x, i) => rot(x, [-(n2 / 2) * c - 0.35, -(i - (n1 - 1) / 2) * c, 0], {parent: g, cor: cores.rosa, grande: true}));
        rot(`${a} × ${b}`, [0, (n1 / 2) * c + 0.85, 0], {parent: g, grande: true});
        return {genotipos, fenotipos, total: n1 * n2};
      }
    };

    return Object.freeze({cores, anima, num, clamp, fmt, v, aleatorio, instancias, bastoes, pontos, segmentos, grupo, rotulo: rot, geral, fis, qui, bio});
  }

  return Object.freeze({create, versao: 1, distribuicao, simbolos: SIMBOLOS});
})();
