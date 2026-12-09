/* 2D drawings for Biology Labs (also the 2D fallback of the 3D biology scenes). */
(() => {
  'use strict';
  const D = window.EXATAS_SCENES2D, K = window.ExatasDraw, {C, PAL, n, t, line, rect, circ, path, arrow, title, foot, plot, bars} = K;
  const reg = (id, name, fn) => {D[id] = (p, r) => K.svg(name, fn(p, r || {})).replace(/ %%/g, ' %');};
  const clamp = K.clamp;
  const cmp = (id, q) => {try {return window.EXATAS_LABS[id].compute(q) || {};} catch (e) {return {};}};
  const num = (v, d = NaN) => (typeof v === 'number' && Number.isFinite(v)) ? v : d;
  const val = (r, label, d = NaN) => num(K.M(r, label), d);
  const mv = (r, label, d = '—') => {
    const m = (r?.metrics || []).find(x => x.label === label);
    if (!m) return d;
    return (typeof m.value === 'number' ? n(m.value, 2) : String(m.value)) + (m.unit ? ' ' + m.unit : '');
  };
  const opt = (id, key, v) => {const c = (window.EXATAS_LABS[id]?.controls || []).find(x => x.key === key); return c?.options?.find(o => String(o.value) === String(v))?.label || '';};
  const panel = (x, y, w, h) => rect(x, y, w, h, {fill: C.s, stroke: C.line, rx: 10});
  const lab = (x, y, s, color = C.ink, o = {}) => t(x, y, s, {size: 13, bold: true, color, ...o});
  const rbars = (r, box, o = {}) => {
    const b = (r.bars || []).filter(x => typeof x.value === 'number' && Number.isFinite(x.value));
    if (!b.length) return '';
    const unit = b[0].unit === '%' ? '%' : '';
    return bars(b.map((x, i) => ({label: x.label, value: x.value, color: PAL[i % PAL.length]})), {box, unit, max: Math.max(...b.map(x => x.value), 1) * 1.15, fmt: v => n(v, 1), ...o});
  };
  const chromo = (x, y, color, dup, h = 34) => dup
    ? rect(x - 7, y - h / 2, 6, h, {fill: color, rx: 3}) + rect(x + 1, y - h / 2, 6, h, {fill: color, rx: 3}) + circ(x, y, 3.5, {fill: C.ink})
    : rect(x - 3, y - h / 2, 7, h, {fill: color, rx: 3.5});
  const cell = (cx, cy, R, items) => circ(cx, cy, R, {fill: C.g, op: 0.08, stroke: C.g, w: 2}) + items;
  const chromSet = (cx, cy, list, w = 120) => {
    const per = Math.max(1, Math.ceil(Math.sqrt(list.length * 1.6))), gap = Math.min(22, w / per);
    return list.map((c, i) => chromo(cx - (per - 1) * gap / 2 + (i % per) * gap, cy - (Math.ceil(list.length / per) - 1) * 22 + Math.floor(i / per) * 44, c.color, c.dup, c.h || 30)).join('');
  };
  const mkSet = (pairs, copies, dup) => {const L = []; for (let i = 0; i < pairs; i++) for (let k = 0; k < copies; k++) L.push({color: PAL[i % PAL.length], dup, h: 36 - (i % 4) * 4}); return L;};

  /* ---------- Citologia ---------- */
  reg('t_264', 'Ciclo celular: cromossomos e DNA', (p, r) => {
    const nn = Math.round(+p.n), ph = String(p.phase);
    let s = '';
    if (ph === '0') s += cell(380, 225, 140, chromSet(380, 225, mkSet(nn, 2, false), 220));
    else if (ph === '1') s += cell(380, 225, 140, chromSet(380, 225, mkSet(nn, 2, true), 220));
    else if (ph === '2') s += path('M240 225 Q240 85 380 85 Q520 85 520 225 Q520 365 380 365 Q240 365 240 225', {fill: C.g, op: 0.08}) + path('M240 225 Q240 85 380 85 Q520 85 520 225 Q520 365 380 365 Q240 365 240 225', {color: C.g, w: 2}) + chromSet(300, 225, mkSet(nn, 2, false), 110) + chromSet(460, 225, mkSet(nn, 2, false), 110) + arrow(350, 225, 330, 225, {color: C.mu, w: 1.5}) + arrow(410, 225, 430, 225, {color: C.mu, w: 1.5});
    else s += cell(230, 225, 110, chromSet(230, 225, mkSet(nn, 2, false), 160)) + cell(530, 225, 110, chromSet(530, 225, mkSet(nn, 2, false), 160));
    return title(opt('t_264', 'phase', ph) + ` · 2n = ${2 * nn}`, `Cromossomos por célula: ${mv(r, 'Cromossomos por célula contada')} · moléculas de DNA: ${mv(r, 'Moléculas de DNA')} · conteúdo ${mv(r, 'Conteúdo de DNA')}`) + s +
      foot('Cromossomo duplicado (duas cromátides-irmãs) tem 2 moléculas de DNA, mas conta como 1 cromossomo.');
  });
  reg('t_265', 'Mitose e meiose', (p, r) => {
    const nn = Math.round(+p.n), st = String(p.step);
    let s = cell(90, 225, 60, chromSet(90, 225, mkSet(nn, 2, false), 80)) + t(90, 310, 'célula-mãe 2n', {size: 12, anchor: 'middle', color: C.mu}) + arrow(160, 225, 210, 225, {color: C.mu, w: 2});
    const cells = st === '2' ? 4 : 2, list = st === '0' ? mkSet(nn, 2, false) : mkSet(nn, 1, st === '1');
    for (let i = 0; i < cells; i++) {const x = 300 + (i % 2) * 210 + (cells === 2 ? 0 : 0), y = cells === 2 ? 225 : 140 + Math.floor(i / 2) * 170; s += cell(x + (cells === 2 ? i * 0 : 0), y, cells === 2 ? 90 : 70, chromSet(x, y, list, 110));}
    return title(opt('t_265', 'step', st), `${mv(r, 'Células resultantes')} células · ${mv(r, 'Cromossomos por célula')} cromossomos cada · DNA ${mv(r, 'DNA por célula')}`) + s +
      foot('A meiose I separa os homólogos (2n → n); a meiose II separa as cromátides-irmãs.');
  });
  reg('t_266', 'Fermentação e respiração', (p, r) => {
    const route = String(p.route), g = +p.glucose, atp = val(r, 'ATP líquido teórico', 0);
    const box = (x, y, w, s, col) => rect(x, y, w, 44, {fill: col, op: 0.18, stroke: col, rx: 10}) + t(x + w / 2, y + 27, s, {size: 13, bold: true, anchor: 'middle'});
    let s = box(40, 100, 130, 'Glicose ×' + g, C.y) + arrow(170, 122, 230, 122, {color: C.mu, w: 2}) + t(200, 112, 'glicólise', {size: 11, anchor: 'middle', color: C.mu}) + box(230, 100, 130, 'Piruvato', C.o);
    if (route === '0') s += arrow(360, 122, 420, 122, {color: C.mu, w: 2}) + box(420, 100, 130, 'Lactato', C.r);
    else if (route === '1') s += arrow(360, 122, 420, 122, {color: C.mu, w: 2}) + box(420, 100, 170, 'Etanol + CO₂', C.p);
    else s += arrow(360, 122, 420, 122, {color: C.mu, w: 2}) + box(420, 100, 130, 'Ciclo de Krebs', C.g) + arrow(485, 144, 485, 180, {color: C.mu, w: 2}) + box(400, 180, 200, 'Cadeia respiratória', C.b) + t(620, 208, '+ O₂ → H₂O', {size: 12, color: C.b, bold: true});
    s += panel(60, 250, 640, 120) + t(80, 282, 'ATP líquido', {size: 12, color: C.mu}) + t(80, 318, n(atp, 0) + ' ATP', {size: 26, bold: true, color: C.a});
    const per = g ? atp / g : 0;
    for (let i = 0; i < Math.min(32, Math.round(per)); i++) s += circ(320 + (i % 16) * 22, 290 + Math.floor(i / 16) * 26, 8, {fill: C.a, op: 0.7});
    s += t(320, 358, n(per, 0) + ' ATP por glicose', {size: 12, color: C.mu});
    return title(opt('t_266', 'route', route), `Uso de O₂: ${mv(r, 'Uso de O₂')} · produto final: ${mv(r, 'Produto orgânico final')}`) + s;
  });
  reg('t_267', 'Fotossíntese e quimiossíntese', (p, r) => {
    const photo = String(p.mode) === '0', nn = +p.n;
    let s = '';
    if (photo) {
      s += path('M380 110 Q560 150 520 290 Q380 360 240 290 Q200 150 380 110Z', {fill: C.g, op: 0.3}) + path('M380 110 Q560 150 520 290 Q380 360 240 290 Q200 150 380 110Z', {color: C.g, w: 2.5}) + t(380, 235, 'cloroplasto', {size: 14, bold: true, anchor: 'middle'});
      for (let i = 0; i < 4; i++) s += arrow(150 + i * 40, 50, 240 + i * 30, 140, {color: C.y, w: 2.5}) ;
      s += t(130, 60, 'luz', {size: 13, bold: true, color: C.y}) + arrow(60, 230, 225, 230, {color: C.mu, w: 3}) + lab(60, 215, nn + ' CO₂ + ' + nn + ' H₂O', C.mu) + arrow(535, 200, 700, 160, {color: C.b, w: 3}) + lab(560, 145, n(nn) + ' O₂', C.b) + arrow(535, 270, 700, 310, {color: C.o, w: 3}) + lab(560, 330, n(nn / 6, 2) + ' glicose', C.o);
    } else {
      s += rect(250, 150, 260, 140, {fill: C.p, op: 0.15, stroke: C.p, rx: 60}) + t(380, 225, 'bactéria nitrificante', {size: 13, bold: true, anchor: 'middle'});
      s += arrow(70, 180, 245, 200, {color: C.mu, w: 3}) + lab(70, 168, 'NH₃ / NO₂⁻ + O₂', C.mu) + arrow(515, 200, 700, 170, {color: C.y, w: 3}) + lab(560, 160, 'energia química', C.y) + arrow(515, 250, 700, 300, {color: C.o, w: 3}) + lab(560, 320, 'CO₂ → matéria orgânica', C.o);
    }
    return title(photo ? '6CO₂ + 6H₂O + luz → C₆H₁₂O₆ + 6O₂' : 'Quimiossíntese: energia da oxidação de compostos inorgânicos', `Fonte de energia: ${mv(r, 'Fonte de energia')} · glicose equivalente ${mv(r, 'Glicose equivalente')}`) + s;
  });

  /* ---------- Genética ---------- */
  const gam = v => v === '1' || v === 1 ? ['A', 'A'] : v === '0' || v === 0 ? ['a', 'a'] : ['A', 'a'];
  reg('t_268', 'Cruzamento monoíbrido', (p, r) => {
    let s = '';
    if (String(p.genes) === '0') {
      const g1 = gam(String(p.p)), g2 = gam(String(p.q)), x0 = 110, y0 = 120, c = 90;
      g1.forEach((a, i) => {s += lab(x0 - 30, y0 + c * i + c / 2 + 5, a, C.a, {anchor: 'middle', size: 16});});
      g2.forEach((b, j) => {s += lab(x0 + c * j + c / 2, y0 - 14, b, C.o, {anchor: 'middle', size: 16});});
      g1.forEach((a, i) => g2.forEach((b, j) => {const gt = [a, b].sort().join(''), col = gt === 'aa' ? C.r : gt === 'AA' ? C.g : C.b; s += rect(x0 + c * j, y0 + c * i, c - 4, c - 4, {fill: col, op: 0.25, stroke: col}) + t(x0 + c * j + c / 2 - 2, y0 + c * i + c / 2 + 6, gt, {size: 18, bold: true, anchor: 'middle'});}));
      s += t(200, 330, 'quadro de Punnett', {size: 12, anchor: 'middle', color: C.mu});
    } else s += panel(60, 100, 280, 240) + t(200, 210, 'Dois genes independentes:', {size: 13, anchor: 'middle', bold: true}) + t(200, 235, 'multiplique as probabilidades', {size: 12, anchor: 'middle', color: C.mu});
    return title(`${opt('t_268', 'p', p.p)} × ${opt('t_268', 'q', p.q)}`, `aa: ${mv(r, 'Fenótipo recessivo aa')} · Aa: ${mv(r, 'Heterozigoto Aa')}`) + s + panel(380, 80, 350, 270) + rbars(r, [400, 110, 310, 200]);
  });
  reg('t_269', 'Heredograma e risco genético', (p, r) => {
    const pA = v => ({0: 1, 1: 2 / 3, 2: 0})[String(v)] ?? 0, a = pA(p.parent), b = pA(p.partner), nn = Math.round(+p.n), risk = val(r, 'Risco de aa em um nascimento', a * b * 25) / 100;
    const person = (x, y, male, f, label) => (male ? rect(x - 22, y - 22, 44, 44, {fill: C.s, stroke: C.ink, rx: 2}) : circ(x, y, 22, {fill: C.s, stroke: C.ink})) +
      (f > 0 ? (male ? rect(x - 22, y - 22, 22, 44, {fill: C.o, op: 0.25 + 0.6 * f, rx: 0}) : path(`M${x} ${y - 22} A22 22 0 0 0 ${x} ${y + 22}Z`, {fill: C.o, op: 0.25 + 0.6 * f})) : '') + t(x, y + 42, label, {size: 12, anchor: 'middle'});
    let s = person(250, 130, true, a, 'P(Aa) = ' + n(a * 100, 0) + '%') + person(510, 130, false, b, 'P(Aa) = ' + n(b * 100, 0) + '%') + line(272, 130, 488, 130, {w: 2}) + line(380, 130, 380, 210, {w: 2});
    const w = Math.min(100, 560 / nn);
    s += line(380 - (nn - 1) * w / 2, 210, 380 + (nn - 1) * w / 2, 210, {w: 2});
    for (let i = 0; i < nn; i++) {const x = 380 - (nn - 1) * w / 2 + i * w; s += line(x, 210, x, 238, {w: 2}) + circ(x, 262, 22, {fill: C.r, op: 0.1 + 0.85 * risk, stroke: C.ink}) + t(x, 304, '?', {size: 13, anchor: 'middle', bold: true});}
    return title('Risco de aa por nascimento: ' + mv(r, 'Risco de aa em um nascimento'), `Pelo menos um afetado em ${nn}: ${mv(r, 'Ao menos um aa em n nascimentos')} · esperado ${mv(r, 'Número esperado de aa')}`) + s +
      foot('Um não afetado filho de Aa × Aa tem 2/3 de chance de ser portador (AA, Aa, Aa).');
  });
  reg('t_270', 'Diibridismo e interação gênica', (p, r) => title(opt('t_270', 'mode', p.mode), `AaBb × AaBb · ${mv(r, 'Classes fenotípicas')} classes · ${p.n} descendentes esperados`) + panel(60, 80, 640, 280) + rbars(r, [90, 110, 580, 210]) +
    foot('Os 16 encontros de gametas se agrupam em classes conforme o tipo de interação entre os genes.'));
  reg('t_271', 'Grupos sanguíneos e herança ligada ao X', (p, r) => title(opt('t_271', 'cross', p.cross), `${mv(r, 'Classes observadas')} classes · ${p.n} descendentes`) + panel(60, 80, 640, 280) + rbars(r, [90, 110, 580, 210]) +
    foot('Cada barra é a probabilidade de uma classe; a expectativa é probabilidade × número de filhos.'));
  reg('t_272', 'Ligação gênica e permutação', (p, r) => {
    const rr = +p.r, cis = String(p.phase) === '0', top = cis ? ['A', 'B'] : ['A', 'b'], bot = cis ? ['a', 'b'] : ['a', 'B'];
    let s = rect(80, 120, 260, 22, {fill: C.a, op: 0.5, rx: 11}) + rect(80, 190, 260, 22, {fill: C.o, op: 0.5, rx: 11});
    s += lab(120, 112, top[0], C.ink, {anchor: 'middle'}) + lab(120 + 40 + rr * 3.6, 112, top[1], C.ink, {anchor: 'middle'}) + lab(120, 236, bot[0], C.ink, {anchor: 'middle'}) + lab(120 + 40 + rr * 3.6, 236, bot[1], C.ink, {anchor: 'middle'});
    if (rr > 0) s += path(`M${140 + rr * 1.8} 131 C${150 + rr * 1.8} 165 ${150 + rr * 1.8} 165 ${160 + rr * 1.8} 201`, {color: C.r, w: 2, dash: '4 3'}) + path(`M${160 + rr * 1.8} 131 C${150 + rr * 1.8} 165 ${150 + rr * 1.8} 165 ${140 + rr * 1.8} 201`, {color: C.r, w: 2, dash: '4 3'});
    s += t(210, 280, 'distância ≈ ' + rr + ' cM', {size: 13, anchor: 'middle', bold: true, color: C.r}) + t(210, 302, 'quanto mais longe, mais permutação', {size: 12, anchor: 'middle', color: C.mu});
    return title(`${cis ? 'Cis (AB/ab)' : 'Trans (Ab/aB)'} · ${rr}% de recombinação`, `Recombinantes esperados: ${mv(r, 'Recombinantes esperados')} de ${p.n}`) + s + panel(380, 80, 350, 270) + rbars(r, [400, 110, 310, 200]);
  });
  const codons = s => (String(s).replace(/[^A-Z]/gi, '').match(/.{1,3}/g) || []);
  const strip = (y, list, color, label, diff = []) => t(30, y + 26, label, {size: 12, bold: true, color: C.mu}) + list.map((c, i) => rect(130 + i * 120, y, 110, 40, {fill: diff[i] ? C.r : color, op: diff[i] ? 0.35 : 0.2, stroke: diff[i] ? C.r : color, rx: 8}) + t(185 + i * 120, y + 26, c, {size: 15, bold: true, anchor: 'middle'})).join('');
  reg('t_273', 'Do DNA à proteína', (p, r) => {
    const st = +p.stage, dna = codons(K.M(r, 'DNA codificador (5′→3′)')), rna = codons(K.M(r, 'mRNA (5′→3′)')), aa = String(K.M(r, 'Produto traduzido') || '').split('→').map(x => x.trim()).filter(Boolean);
    let s = strip(100, dna, C.b, 'DNA');
    if (st >= 1) s += arrow(380, 148, 380, 182, {color: C.mu, w: 2}) + t(395, 170, 'transcrição', {size: 11, color: C.mu}) + strip(190, rna, C.o, 'mRNA');
    if (st >= 2) s += arrow(380, 238, 380, 272, {color: C.mu, w: 2}) + t(395, 260, 'tradução (ribossomo)', {size: 11, color: C.mu}) + aa.map((a, i) => circ(185 + i * 120, 300, 26, {fill: a.startsWith('Parada') ? C.r : C.g, op: 0.3, stroke: a.startsWith('Parada') ? C.r : C.g}) + t(185 + i * 120, 305, a, {size: 12, bold: true, anchor: 'middle'})).join('');
    if (st === 0) s += strip(190, dna.map(c => c.replace(/[ATCG]/g, x => ({A: 'T', T: 'A', C: 'G', G: 'C'}[x]))), C.c, 'fita molde');
    return title(['Replicação: A pareia com T, C com G', 'Transcrição: T vira U no mRNA', 'Tradução: cada códon vira um aminoácido'][st] || '', `Produto: ${mv(r, 'Produto traduzido')}`) + s;
  });
  reg('t_274', 'Mutações e efeito na proteína', (p, r) => {
    const ref = codons(K.M(cmp('t_274', {change: '0'}), 'mRNA alterado')), alt = codons(K.M(r, 'mRNA alterado')), diff = alt.map((c, i) => c !== ref[i]);
    return title('Mutação ' + mv(r, 'Tipo'), `Tradução: ${mv(r, 'Tradução')}`) + strip(110, ref, C.g, 'referência') + strip(200, alt, C.o, 'alterado', diff) +
      foot('Sinônima: mesmo aminoácido. Missense: troca um aminoácido. Nonsense: códon de parada precoce. Deleção: muda a leitura.');
  });

  /* ---------- Evolução e populações ---------- */
  reg('t_277', 'Seleção natural', (p, r) => {
    const g = +p.g, f = x => num(K.M(cmp('t_277', {...p, g: Math.round(x)}), 'Frequência final de A'));
    const Pl = plot({x: [0, 30], y: [0, 100], box: [80, 75, 620, 280], fns: [{f, color: C.g, samples: 60}], pts: [{x: g, y: f(g), label: n(f(g), 1) + '%'}], xl: 'gerações', yl: 'frequência de A (%)', id: '277'});
    return title(`Seleção contra aa (s = ${p.s})`, `A começa em ${n(+p.p * 100, 0)}% e chega a ${mv(r, 'Frequência final de A')}% em ${g} gerações`) + Pl.s + foot('A frequência sobe devagar no início e depois acelera.');
  });
  reg('t_279', 'Equilíbrio de Hardy-Weinberg', (p, r) => {
    const pp = +p.p, q = 1 - pp, N = +p.n, S = 260, x0 = 100, y0 = 90;
    let s = rect(x0, y0, S * pp, S * pp, {fill: C.g, op: 0.45, rx: 0}) + rect(x0 + S * pp, y0, S * q, S * pp, {fill: C.b, op: 0.35, rx: 0}) + rect(x0, y0 + S * pp, S * pp, S * q, {fill: C.b, op: 0.35, rx: 0}) + rect(x0 + S * pp, y0 + S * pp, S * q, S * q, {fill: C.r, op: 0.4, rx: 0});
    s += t(x0 + S * pp / 2, y0 - 8, 'A: p = ' + n(pp), {size: 12, anchor: 'middle'}) + t(x0 + S * pp + S * q / 2, y0 - 8, 'a: q = ' + n(q), {size: 12, anchor: 'middle'});
    if (pp > 0.12) s += t(x0 + S * pp / 2, y0 + S * pp / 2 + 5, 'AA', {size: 14, bold: true, anchor: 'middle'});
    if (q > 0.12) s += t(x0 + S * pp + S * q / 2, y0 + S * pp + S * q / 2 + 5, 'aa', {size: 14, bold: true, anchor: 'middle'});
    return title('p² + 2pq + q² = 1', `Heterozigotos esperados: ${mv(r, 'Heterozigotos esperados')} de ${N}`) + s + panel(420, 80, 310, 270) +
      bars([{label: 'AA', value: N * pp * pp, color: C.g}, {label: 'Aa', value: 2 * N * pp * q, color: C.b}, {label: 'aa', value: N * q * q, color: C.r}], {box: [440, 110, 270, 200], max: N * 1.05, fmt: v => n(v, 0)});
  });
  reg('t_282', 'Pirâmide de energia', p => {
    const E = +p.e, eta = +p.eta / 100, sel = Math.round(+p.n), names = ['Produtores', 'Consumidores 1ários', 'Consumidores 2ários', 'Consumidores 3ários', 'Consumidores 4ários'];
    let s = '';
    for (let k = 0; k <= 4; k++) {const e = E * eta ** k, w = 80 + 560 * (Math.log10(e) + 1) / (Math.log10(20000) + 1), y = 330 - k * 55; s += rect(380 - w / 2, y, w, 46, {fill: k === sel ? C.o : C.g, op: k === sel ? 0.6 : 0.25 + 0.1 * (4 - k), rx: 6}) + t(380, y + 28, names[k] + ': ' + n(e, e < 10 ? 2 : 0) + ' kcal', {size: 12, bold: true, anchor: 'middle'});}
    return title(`E_n = E₀·η^n = ${n(E * eta ** sel, 2)} kcal`, `Só ${p.eta}% passa de um nível ao seguinte · largura em escala logarítmica`) + s;
  });
  reg('t_286', 'Crescimento populacional', (p, r) => {
    const tt = +p.t, f = (x, m) => num(K.M(cmp('t_286', {...p, t: x, mode: m}), 'População prevista')), top = Math.max(f(20, '1'), f(Math.min(20, tt + 2), '0'), +p.n) * 1.15;
    const Pl = plot({x: [0, 20], y: [0, top], box: [80, 75, 620, 280], fns: [{f: x => f(x, '0'), color: C.r, dash: String(p.mode) === '0' ? undefined : '6 5', label: 'exponencial', samples: 80}, {f: x => f(x, '1'), color: C.g, dash: String(p.mode) === '1' ? undefined : '6 5', label: 'logístico', samples: 80}], pts: [{x: tt, y: f(tt, String(p.mode)), label: n(f(tt, String(p.mode)), 0)}], xl: 'tempo', yl: 'indivíduos', id: '286'});
    return title(String(p.mode) === '1' ? 'Logístico: o crescimento freia perto da capacidade de suporte K' : 'Exponencial: cresce sem limite', `N₀ = ${p.n} · taxa instantânea ${mv(r, 'Taxa instantânea')}`) + Pl.s;
  });
  reg('t_287', 'Diversidade de espécies', (p, r) => {
    const v = [+p.a, +p.b, +p.c, +p.d], tot = v.reduce((a, b) => a + b, 0) || 1;
    let s = K.pie(200, 225, 120, v.map((x, i) => ({value: x, color: PAL[i]})));
    v.forEach((x, i) => {s += rect(360, 110 + i * 50, 22, 22, {fill: PAL[i], rx: 4}) + t(392, 127 + i * 50, `Espécie ${'ABCD'[i]}: ${x} (${n(x / tot * 100, 1)}%)`, {size: 13});});
    return title(`Shannon H′ = ${mv(r, 'Shannon H′')} · equitabilidade J = ${mv(r, 'Equitabilidade J')}`, 'Mesmo número de espécies, mas a diversidade cai quando uma domina') + s;
  });

  /* ---------- Fisiologia ---------- */
  reg('t_300', 'Ventilação pulmonar', (p, r) => {
    const f = +p.f, vt = +p.vt, vd = +p.vd, al = Math.max(0, vt - vd);
    let s = t(80, 110, 'Cada respiração (' + vt + ' L)', {size: 13, bold: true}) + rect(80, 125, 560 * vd / 1, 40, {fill: C.mu, op: 0.5, rx: 6}) + rect(80 + 560 * vd, 125, 560 * al, 40, {fill: C.b, op: 0.5, rx: 6});
    s += t(80 + 280 * vd, 150, 'morto', {size: 11, anchor: 'middle'}) + t(80 + 560 * vd + 280 * al, 150, 'alveolar ' + n(al, 2) + ' L', {size: 12, anchor: 'middle', bold: true});
    return title(`Ventilação alveolar = f·(V_T − V_D) = ${mv(r, 'Ventilação alveolar')}`, `${f} respirações/min · ventilação minuto ${mv(r, 'Ventilação minuto')}`) + s +
      bars([{label: 'Minuto', value: f * vt, color: C.a}, {label: 'Alveolar', value: f * al, color: C.b}, {label: 'Espaço morto', value: f * vd, color: C.mu}], {box: [140, 210, 480, 130], unit: ' L/min', max: Math.max(f * vt, 1) * 1.15}) +
      foot('Respirar raso e rápido gasta mais ar no espaço morto e renova menos os alvéolos.');
  });
  reg('t_301', 'Débito cardíaco e oferta de O₂', (p, r) => {
    const fc = +p.fc, vs = +p.vs, dc = fc * vs / 1000, R = 40 + vs * 0.6;
    let s = path(`M220 ${220 + R * 0.9} C${220 - R * 1.6} ${220 - R * 0.2} ${220 - R * 0.6} ${220 - R * 1.3} 220 ${220 - R * 0.5} C${220 + R * 0.6} ${220 - R * 1.3} ${220 + R * 1.6} ${220 - R * 0.2} 220 ${220 + R * 0.9}Z`, {fill: C.r, op: 0.55});
    s += t(220, 360, fc + ' bpm · ' + vs + ' mL por batida', {size: 13, anchor: 'middle', bold: true});
    s += panel(420, 100, 300, 240) + t(440, 135, 'Débito cardíaco', {size: 12, color: C.mu}) + t(440, 168, n(dc, 2) + ' L/min', {size: 24, bold: true, color: C.r}) + t(440, 215, 'Oferta de O₂', {size: 12, color: C.mu}) + t(440, 248, mv(r, 'Oferta convectiva de O₂'), {size: 22, bold: true, color: C.b}) + t(440, 290, 'conteúdo arterial ' + p.o + ' mL O₂/L', {size: 12, color: C.mu});
    return title('DC = FC × VS', 'O coração bombeia mais sangue aumentando a frequência ou o volume de cada batida') + s;
  });
  reg('t_302', 'Filtração e reabsorção renal', (p, r) => {
    const F = val(r, 'Filtrado em 24 h', +p.gfr * 1.44), U = val(r, 'Urina no balanço', F * (1 - p.reabs / 100)), Rb = F - U, hU = clamp(U / F * 220, 2, 220);
    let s = rect(70, 100, 160, 220, {fill: C.a, op: 0.35, rx: 4}) + lab(150, 92, 'Filtrado ' + n(F, 0) + ' L/dia', C.a, {anchor: 'middle'});
    s += path(`M230 100 L420 100 Q480 100 480 160 L480 320 L${480 - (220 - hU)} 320 L${480 - (220 - hU)} ${100 + 220 - hU + 20} Q${480 - (220 - hU)} ${100 + hU} 420 ${100 + hU} L230 ${100 + hU}Z`, {fill: C.g, op: 0.25});
    s += lab(500, 300, 'Reabsorvido ' + n(Rb, 1) + ' L', C.g) + rect(230, 320 - hU, 420, hU, {fill: C.y, op: 0.6, rx: 2}) + lab(560, 340 - hU, 'Urina ' + n(U, 2) + ' L/dia', C.o);
    return title(`${p.reabs}% do filtrado volta ao sangue`, `TFG ${p.gfr} mL/min → ${n(F, 0)} L filtrados por dia, só ${n(U, 2)} L viram urina`) + s;
  });
  reg('t_303', 'Integração sináptica', (p, r) => {
    const ex = +p.ex, inh = +p.inh, V = -70 + ex - inh, Y = v => 340 - (v + 90) / 60 * 260;
    let s = panel(470, 70, 260, 300) + line(500, Y(-55), 700, Y(-55), {color: C.r, w: 2, dash: '6 5'}) + t(700, Y(-55) - 6, 'limiar −55 mV', {size: 11, anchor: 'end', color: C.r});
    s += line(500, Y(-70), 700, Y(-70), {color: C.mu, w: 1.5, dash: '3 4'}) + t(700, Y(-70) + 16, 'repouso −70 mV', {size: 11, anchor: 'end', color: C.mu});
    s += arrow(560, Y(-70), 560, Y(-70 + ex), {color: C.g, w: 4}) + arrow(620, Y(-70 + ex), 620, Y(V), {color: C.b, w: 4}) + circ(660, Y(V), 8, {fill: V >= -55 ? C.r : C.o}) + t(660, Y(V) - 14, n(V) + ' mV', {size: 12, bold: true, anchor: 'middle'});
    s += circ(200, 220, 50, {fill: C.p, op: 0.2, stroke: C.p}) + line(250, 220, 430, 220, {color: C.p, w: 6}) + t(200, 225, 'neurônio', {size: 12, anchor: 'middle', bold: true});
    s += arrow(80, 120, 160, 180, {color: C.g, w: 3}) + t(70, 110, 'EPSP +' + ex + ' mV', {size: 12, bold: true, color: C.g}) + arrow(80, 320, 160, 260, {color: C.b, w: 3}) + t(70, 345, 'IPSP −' + inh + ' mV', {size: 12, bold: true, color: C.b});
    return title(V >= -55 ? 'Soma acima do limiar: dispara potencial de ação' : 'Soma abaixo do limiar: não dispara', `Potencial integrado ${n(V)} mV · ${mv(r, 'Disparo')}`) + s;
  });
  reg('t_311', 'Transporte de água nas plantas', (p, r) => {
    const soil = +p.soil, leaf = +p.leaf, flow = val(r, 'Fluxo relativo no xilema', 0), w = 3 + clamp(flow, 0, 2) * 10;
    let s = rect(40, 300, 680, 90, {fill: C.y, op: 0.2, rx: 0}) + t(60, 380, 'solo Ψ = ' + soil + ' MPa', {size: 12, bold: true});
    s += path('M380 300 L380 120', {color: C.g, w: 18, op: 0.4}) + path('M380 300 L330 360 M380 300 L430 370 M380 300 L380 380', {color: C.g, w: 4, op: 0.5}) + path('M380 140 Q450 80 540 110 Q450 150 380 140', {fill: C.g, op: 0.5}) + path('M380 170 Q300 110 220 140 Q300 180 380 170', {fill: C.g, op: 0.5});
    s += t(560, 100, 'folha Ψ = ' + leaf + ' MPa', {size: 12, bold: true}) + t(560, 120, 'estômatos ' + n(+p.open * 100, 0) + '% abertos', {size: 12, color: C.mu});
    if (flow > 0) s += arrow(400, 290, 400, 150, {color: C.b, w}) + t(420, 230, 'fluxo ' + n(flow, 2), {size: 12, bold: true, color: C.b});
    s += arrow(540, 110, 620, 60, {color: C.b, w: 2, dash: '4 4'}) + t(630, 58, 'transpiração', {size: 11, color: C.b});
    return title('A água sobe do potencial mais alto para o mais baixo', `Gradiente solo − folha ${mv(r, 'Gradiente solo − folha')} · condutância ${mv(r, 'Condutância relativa')}${String(p.aba) === '1' ? ' (ABA fecha estômatos)' : ''}`) + s;
  });
  reg('t_315', 'Saneamento e prevenção de doenças', (p, r) => {
    const N = +p.n, s1 = N * (1 - p.s / 100), s2 = s1 * (1 - p.w / 100);
    return title(`Exposições residuais: ${n(s2, 0)} de ${N}`, `Redução combinada ${mv(r, 'Redução combinada')}% · as barreiras se multiplicam`) +
      bars([{label: 'Sem barreiras', value: N, color: C.r}, {label: 'Após controle na origem', value: s1, color: C.o}, {label: 'Após tratamento da água', value: s2, color: C.g}], {box: [100, 90, 560, 250], max: N * 1.12, fmt: v => n(v, 0)}) +
      foot('Duas barreiras de 50% não somam 100%: deixam passar 25%.');
  });
  reg('t_316', 'Cinética enzimática e inibição', (p, r) => {
    const S = +p.s, V = +p.v, I = +p.i, Km = 2, Ki = 1, al = 1 + I / Ki, f = (x, a) => V * x / (a * Km + x);
    const Pl = plot({x: [0, 20], y: [0, V * 1.1], box: [80, 75, 620, 280], fns: [{f: x => f(x, 1), color: C.mu, dash: '6 5', label: 'sem inibidor'}, {f: x => f(x, al), color: C.a, label: I ? 'com inibidor' : ''}], segs: [[0, V, 20, V, C.g, '3 4']], pts: [{x: S, y: f(S, al), label: 'v = ' + n(f(S, al), 2)}], xl: '[S]', yl: 'velocidade', id: '316'});
    return title('v = Vmax·[S]/(α·Km + [S])', `Km aparente ${mv(r, 'Km aparente')} · ${mv(r, 'Fração de Vmax')}% de Vmax · o inibidor competitivo desloca a curva, não muda Vmax`) + Pl.s;
  });
  reg('t_318', 'Migração, endogamia e distância genética', (p, r) => {
    const pm = val(r, 'A após migração', +p.p), H = val(r, 'Heterozigotos com F', 0), dd = +p.d, dj = val(r, 'Distância Jukes–Cantor', dd);
    let s = panel(30, 80, 220, 280) + t(140, 110, 'Migração', {size: 13, bold: true, anchor: 'middle'}) + bars([{label: 'antes', value: +p.p, color: C.mu}, {label: 'depois', value: pm, color: C.a}], {box: [50, 140, 180, 170], max: 1, fmt: v => n(v, 2)});
    s += panel(270, 80, 220, 280) + t(380, 110, 'Endogamia (F = ' + p.f + ')', {size: 13, bold: true, anchor: 'middle'}) + bars([{label: '2pq', value: 2 * pm * (1 - pm), color: C.mu}, {label: 'com F', value: H, color: C.o}], {box: [290, 140, 180, 170], max: 0.6, fmt: v => n(v, 3)});
    const Pl = plot({x: [0, 0.6], y: [0, 1.2], box: [540, 110, 180, 210], fns: [{f: x => -0.75 * Math.log(1 - 4 * x / 3), color: C.p, domain: [0, 0.7]}, {f: x => x, color: C.mu, dash: '4 4'}], pts: [{x: dd, y: dj}], xstep: 0.2, ystep: 0.4, id: '318'});
    s += panel(510, 80, 220, 280) + t(620, 100, 'Jukes–Cantor', {size: 13, bold: true, anchor: 'middle'}) + Pl.s;
    return title('Forças que mudam frequências e diferenças genéticas', `p′ = ${n(pm, 3)} · H = ${n(H, 3)} · distância corrigida ${n(dj, 3)}`) + s;
  });
  reg('t_320', 'Potencial de ação', (p, r) => {
    const tt = +p.t, f = x => num(K.M(cmp('t_320', {...p, t: Math.round(x * 10) / 10}), 'Potencial de membrana'));
    const Pl = plot({x: [0, 8], y: [-90, 45], box: [80, 75, 620, 280], fns: [{f, color: C.a, samples: 160}], segs: [[0, -55, 8, -55, C.r, '6 5']], pts: [{x: tt, y: f(tt), label: n(f(tt), 0) + ' mV'}], xl: 'tempo (ms)', yl: 'potencial (mV)', id: '320'});
    return title(+p.stim >= 15 ? 'Estímulo supralimiar: dispara (tudo ou nada)' : 'Estímulo sublimiar: não dispara', `Fase: ${mv(r, 'Fase')} · ${mv(r, 'Sinapse')}`) + Pl.s + foot('Linha vermelha: limiar ilustrativo de −55 mV.');
  });
  reg('t_321', 'Competição entre espécies', (p, r) => {
    const tt = +p.t, f = (x, k) => num(K.M(cmp('t_321', {...p, t: Math.round(x)}), k)), top = Math.max(f(40, 'População 1'), f(40, 'População 2'), 100) * 1.1;
    const Pl = plot({x: [0, 40], y: [0, top], box: [80, 75, 620, 280], fns: [{f: x => f(x, 'População 1'), color: C.a, label: 'espécie 1', samples: 40}, {f: x => f(x, 'População 2'), color: C.o, label: 'espécie 2', samples: 40}], segs: [[tt, 0, tt, top, C.mu, '4 4']], xl: 'tempo', yl: 'indivíduos', id: '321'});
    return title('Lotka-Volterra: competição', `α = ${p.alpha}, β = ${p.beta} · em t = ${tt}: ${mv(r, 'População 1')} e ${mv(r, 'População 2')}`) + Pl.s + foot('Com α e β grandes, uma espécie pode excluir a outra.');
  });
})();
