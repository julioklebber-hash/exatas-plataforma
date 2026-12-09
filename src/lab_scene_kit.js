/* Small SVG toolkit for the 2D Lab drawings (760 × 420 scene). */
window.ExatasDraw = (() => {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const C = {a: 'var(--v-accent)', o: 'var(--v-orange)', g: 'var(--v-green)', ink: 'var(--v-ink)', mu: 'var(--v-muted)', line: 'var(--v-line)', s: 'var(--v-surface)', soft: 'var(--v-soft)',
    r: '#e5484d', b: '#3b82f6', y: '#e0a400', p: '#c026d3', c: '#0891b2'};
  const PAL = [C.a, C.o, C.g, C.b, C.r, C.p, C.c, C.y];
  const n = (x, d = 2) => typeof x === 'number' ? new Intl.NumberFormat('pt-BR', {maximumFractionDigits: d}).format(Object.is(x, -0) ? 0 : x) : String(x ?? '—');
  const r2 = x => Math.round(x * 100) / 100;
  const at = o => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  const K = {
    C, PAL, n, esc,
    svg: (title, body, desc = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 420" role="img"><title>${esc(title)}</title>${desc ? `<desc>${esc(desc)}</desc>` : ''}<rect width="760" height="420" fill="var(--v-paper)"/>${body}</svg>`,
    t: (x, y, s, o = {}) => `<text ${at({x: r2(x), y: r2(y), fill: o.color || C.ink, 'font-size': o.size || 14, 'font-weight': o.bold ? 650 : o.weight, 'text-anchor': o.anchor, 'font-family': 'system-ui,sans-serif', opacity: o.op, transform: o.rot ? `rotate(${o.rot} ${r2(x)} ${r2(y)})` : undefined})}>${esc(s)}</text>`,
    line: (x1, y1, x2, y2, o = {}) => `<line ${at({x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2), stroke: o.color || C.ink, 'stroke-width': o.w || 2, 'stroke-dasharray': o.dash, opacity: o.op, 'stroke-linecap': 'round'})}/>`,
    rect: (x, y, w, h, o = {}) => `<rect ${at({x: r2(x), y: r2(y), width: r2(Math.max(0, w)), height: r2(Math.max(0, h)), rx: o.rx ?? 6, fill: o.fill || 'none', stroke: o.stroke, 'stroke-width': o.w || (o.stroke ? 1.5 : undefined), opacity: o.op, 'stroke-dasharray': o.dash})}/>`,
    circ: (x, y, r, o = {}) => `<circle ${at({cx: r2(x), cy: r2(y), r: r2(Math.max(0, r)), fill: o.fill || 'none', stroke: o.stroke, 'stroke-width': o.w || (o.stroke ? 2 : undefined), opacity: o.op, 'stroke-dasharray': o.dash})}/>`,
    path: (d, o = {}) => `<path ${at({d, fill: o.fill || 'none', stroke: o.color || o.stroke, 'stroke-width': o.w || 2, opacity: o.op, 'stroke-dasharray': o.dash, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'})}/>`,
    arrow(x1, y1, x2, y2, o = {}) {
      const a = Math.atan2(y2 - y1, x2 - x1), h = o.head || 10, c = o.color || C.ink, len = Math.hypot(x2 - x1, y2 - y1);
      if (len < 1) return '';
      return K.line(x1, y1, x2 - Math.cos(a) * h * 0.6, y2 - Math.sin(a) * h * 0.6, {...o, color: c}) +
        `<path d="M${r2(x2)} ${r2(y2)} L${r2(x2 - h * Math.cos(a - 0.42))} ${r2(y2 - h * Math.sin(a - 0.42))} L${r2(x2 - h * Math.cos(a + 0.42))} ${r2(y2 - h * Math.sin(a + 0.42))}Z" fill="${c}" ${o.op ? `opacity="${o.op}"` : ''}/>`;
    },
    tag: (x, y, s, o = {}) => {const w = String(s).length * (o.size || 13) * 0.58 + 16; return K.rect(x - (o.anchor === 'middle' ? w / 2 : 0), y - 16, w, 24, {fill: o.fill || C.s, stroke: o.stroke || C.line, rx: 8}) + K.t(x + (o.anchor === 'middle' ? 0 : 8), y + 1, s, {size: o.size || 13, color: o.color, anchor: o.anchor, bold: o.bold});},
    title: (s, sub) => K.t(30, 34, s, {size: 16, bold: true}) + (sub ? K.t(30, 56, sub, {size: 12, color: C.mu}) : ''),
    foot: s => K.t(30, 404, s, {size: 12, color: C.mu}),
    // Cartesian plot inside a box.
    plot(o) {
      const [X, Y, W, H] = o.box || [70, 40, 640, 330], [x0, x1] = o.x, [y0, y1] = o.y;
      const sx = x => X + (x - x0) / (x1 - x0) * W, sy = y => Y + H - (y - y0) / (y1 - y0) * H;
      let s = K.rect(X, Y, W, H, {fill: C.s, stroke: C.line, rx: 8});
      const step = v => {const raw = v / 8, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;};
      const gx = o.xstep || step(x1 - x0), gy = o.ystep || step(y1 - y0);
      for (let v = Math.ceil(x0 / gx) * gx; v <= x1 + 1e-9; v += gx) s += K.line(sx(v), Y, sx(v), Y + H, {color: C.line, w: 1}) + K.t(sx(v), Y + H + 16, n(v), {size: 10, color: C.mu, anchor: 'middle'});
      for (let v = Math.ceil(y0 / gy) * gy; v <= y1 + 1e-9; v += gy) s += K.line(X, sy(v), X + W, sy(v), {color: C.line, w: 1}) + K.t(X - 6, sy(v) + 4, n(v), {size: 10, color: C.mu, anchor: 'end'});
      if (x0 < 0 && x1 > 0) s += K.line(sx(0), Y, sx(0), Y + H, {color: C.mu, w: 1.4});
      if (y0 < 0 && y1 > 0) s += K.line(X, sy(0), X + W, sy(0), {color: C.mu, w: 1.4});
      for (const [i, f] of (o.fns || []).entries()) {
        const [a, b] = f.domain || [x0, x1], N = f.samples || 240; let d = '', pen = false;
        for (let k = 0; k <= N; k++) {
          const x = a + (b - a) * k / N, y = f.f(x);
          if (!Number.isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0)) {pen = false; continue;}
          const yy = Math.max(Y - 4, Math.min(Y + H + 4, sy(y)));
          d += (pen ? 'L' : 'M') + r2(sx(x)) + ' ' + r2(yy); pen = true;
        }
        s += `<clipPath id="pc${o.id || 'p'}${i}"><rect x="${X}" y="${Y}" width="${W}" height="${H}"/></clipPath>` + `<g clip-path="url(#pc${o.id || 'p'}${i})">` + K.path(d, {color: f.color || PAL[i], w: f.w || 2.6, dash: f.dash}) + '</g>';
        if (f.label) s += K.t(X + W - 8, Y + 18 + i * 18, f.label, {size: 12, color: f.color || PAL[i], anchor: 'end', bold: true});
      }
      for (const g of o.segs || []) s += K.line(sx(g[0]), sy(g[1]), sx(g[2]), sy(g[3]), {color: g[4] || C.o, dash: g[5], w: 1.8});
      for (const p of o.pts || []) if (Number.isFinite(p.x) && Number.isFinite(p.y) && p.y >= y0 && p.y <= y1 && p.x >= x0 && p.x <= x1) s += K.circ(sx(p.x), sy(p.y), p.r || 6, {fill: p.color || C.o, stroke: C.s, w: 2}) + (p.label ? K.t(sx(p.x) + 9, sy(p.y) - 9, p.label, {size: 12, color: p.color || C.o, bold: true}) : '');
      if (o.xl) s += K.t(X + W, Y + H + 32, o.xl, {size: 11, color: C.mu, anchor: 'end'});
      if (o.yl) s += K.t(X, Y - 8, o.yl, {size: 11, color: C.mu});
      return {s, sx, sy};
    },
    // Vertical bar chart.
    bars(items, o = {}) {
      const [X, Y, W, H] = o.box || [70, 70, 620, 290], vals = items.map(i => i.value), max = o.max ?? Math.max(...vals, 0), min = Math.min(0, ...vals), span = max - min || 1;
      const bw = W / items.length * 0.62, y0 = Y + H - (-min) / span * H;
      let s = K.line(X, y0, X + W, y0, {color: C.mu, w: 1.4});
      items.forEach((it, i) => {
        const cx = X + (i + 0.5) * W / items.length, y = Y + H - (it.value - min) / span * H;
        s += K.rect(cx - bw / 2, Math.min(y, y0), bw, Math.abs(y0 - y), {fill: it.color || PAL[i % PAL.length], rx: 5}) +
          K.t(cx, Math.min(y, y0) - 8, (o.fmt || n)(it.value) + (it.unit || o.unit || ''), {size: 12, anchor: 'middle', bold: true}) +
          K.t(cx, Y + H + 20, it.label, {size: 11, anchor: 'middle', color: C.mu});
      });
      return s;
    },
    // Pie / circle partition.
    pie(cx, cy, r, parts) {
      const tot = parts.reduce((a, p) => a + Math.max(0, p.value), 0) || 1; let a0 = -Math.PI / 2, s = '';
      parts.forEach((p, i) => {
        const a1 = a0 + Math.max(0, p.value) / tot * Math.PI * 2;
        if (p.value / tot >= 0.9999) s += K.circ(cx, cy, r, {fill: p.color || PAL[i]});
        else if (p.value > 0) s += `<path d="M${cx} ${cy} L${r2(cx + r * Math.cos(a0))} ${r2(cy + r * Math.sin(a0))} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${r2(cx + r * Math.cos(a1))} ${r2(cy + r * Math.sin(a1))}Z" fill="${p.color || PAL[i]}" stroke="var(--v-paper)" stroke-width="2"/>`;
        a0 = a1;
      });
      return s;
    },
    // Number line with marks.
    nline(x0, x1, min, max, y, marks = [], o = {}) {
      const sx = v => x0 + (v - min) / (max - min) * (x1 - x0);
      let s = K.arrow(x0 - 10, y, x1 + 20, y, {color: C.mu, w: 1.6});
      const st = o.step || Math.max(1, Math.round((max - min) / 10));
      for (let v = Math.ceil(min / st) * st; v <= max; v += st) s += K.line(sx(v), y - 6, sx(v), y + 6, {color: C.mu, w: 1.2}) + K.t(sx(v), y + 22, o.lab ? o.lab(v) : n(v), {size: 11, anchor: 'middle', color: C.mu});
      for (const m of marks) s += K.circ(sx(m.v), y, 7, {fill: m.open ? C.s : (m.color || C.o), stroke: m.color || C.o, w: 2.5}) + (m.label ? K.t(sx(m.v), y - 16, m.label, {size: 12, anchor: 'middle', bold: true, color: m.color || C.o}) : '');
      return {s, sx};
    },
    beaker(x, y, w, h, level, color, o = {}) {
      const lv = Math.max(0, Math.min(1, level));
      return K.rect(x + 3, y + h * (1 - lv), w - 6, h * lv - 3, {fill: color, op: o.op ?? 0.55, rx: 4}) +
        K.path(`M${x} ${y} L${x} ${y + h - 8} Q${x} ${y + h} ${x + 8} ${y + h} L${x + w - 8} ${y + h} Q${x + w} ${y + h} ${x + w} ${y + h - 8} L${x + w} ${y}`, {color: C.ink, w: 2.2}) + (o.label ? K.t(x + w / 2, y + h + 20, o.label, {size: 12, anchor: 'middle'}) : '');
    },
    grid(cols, rows, x, y, size, fill) {let s = ''; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {const k = i * cols + j; s += K.rect(x + j * size, y + i * size, size - 3, size - 3, {fill: fill(k, i, j), rx: 3});} return s;},
    dots(count, x, y, w, h, color, r = 5, seed = 1) {let s = '', z = seed * 9301 + 49297; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < count; i++) s += K.circ(x + rnd() * w, y + rnd() * h, r, {fill: color}); return s;},
    // Resistor zigzag between two points (horizontal or vertical).
    resistor(x1, y1, x2, y2, o = {}) {
      const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, px = -uy, py = ux, a = L * 0.25, b = L * 0.75; let d = `M${r2(x1)} ${r2(y1)} L${r2(x1 + ux * a)} ${r2(y1 + uy * a)}`;
      for (let i = 1; i <= 6; i++) {const t = a + (b - a) * i / 6 - (b - a) / 12, s = i % 2 ? 9 : -9; d += ` L${r2(x1 + ux * t + px * s)} ${r2(y1 + uy * t + py * s)}`;}
      d += ` L${r2(x1 + ux * b)} ${r2(y1 + uy * b)} L${r2(x2)} ${r2(y2)}`; return K.path(d, {color: o.color || C.ink, w: 2.2});
    },
    battery(x, y, o = {}) {return K.line(x - 6, y - 18, x - 6, y + 18, {w: 3}) + K.line(x + 6, y - 10, x + 6, y + 10, {w: 5}) + (o.label ? K.t(x, y - 26, o.label, {size: 12, anchor: 'middle', bold: true}) : '');},
    wave(x0, x1, y, amp, lam, phase = 0, o = {}) {let d = ''; for (let x = x0; x <= x1; x += 2) d += (x === x0 ? 'M' : 'L') + x + ' ' + r2(y - amp * Math.sin((x - x0) / lam * Math.PI * 2 + phase)); return K.path(d, {color: o.color || C.a, w: o.w || 2.6, dash: o.dash});},
    M: (r, label) => (r?.metrics || []).find(m => m.label === label)?.value,
    clamp: (x, a, b) => Math.max(a, Math.min(b, x)),
    fact: k => {let f = 1; for (let i = 2; i <= k; i++) f *= i; return f;},
    comb: (a, b) => b < 0 || b > a ? 0 : K.fact(a) / (K.fact(b) * K.fact(a - b)),
    gcd: (a, b) => {a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) [a, b] = [b, a % b]; return a;}
  };
  return K;
})();
