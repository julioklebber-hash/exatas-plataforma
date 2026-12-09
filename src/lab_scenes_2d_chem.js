/* 2D drawings for Chemistry Labs (also the 2D fallback of the 3D chemistry scenes). */
(() => {
  'use strict';
  const D = window.EXATAS_SCENES2D, K = window.ExatasDraw, {C, n, t, line, rect, circ, path, arrow, title, foot, plot, bars} = K;
  const reg = (id, name, fn) => {D[id] = (p, r) => K.svg(name, fn(p, r || {})).replace(/ %%/g, ' %');};
  const clamp = K.clamp;
  const cmp = (id, q) => {try {return window.EXATAS_LABS[id].compute(q) || {};} catch (e) {return {};}};
  const num = (v, d = NaN) => (typeof v === 'number' && Number.isFinite(v)) ? v : d;
  const val = (r, label, d = NaN) => num(K.M(r, label), d);
  const sci = x => {
    if (!Number.isFinite(x)) return '—';
    if (x === 0) return '0';
    const e = Math.floor(Math.log10(Math.abs(x)));
    return Math.abs(e) < 4 ? n(x, 3) : n(x / 10 ** e, 2) + '×10^' + e;
  };
  const mv = (r, label, d = '—') => {
    const m = (r?.metrics || []).find(x => x.label === label);
    if (!m) return d;
    return (typeof m.value === 'number' ? sci(m.value) : String(m.value)) + (m.unit ? ' ' + m.unit : '');
  };
  const panel = (x, y, w, h) => rect(x, y, w, h, {fill: C.s, stroke: C.line, rx: 10});
  const lab = (x, y, s, color = C.ink, o = {}) => t(x, y, s, {size: 13, bold: true, color, ...o});
  const ion = (x, y, s, color, R = 13) => circ(x, y, R, {fill: color, op: 0.85}) + t(x, y + 4, s, {size: 10, bold: true, anchor: 'middle', color: '#fff'});
  const scatter = (count, x, y, w, h, fn, seed = 3) => {let s = '', z = seed * 7919 + 13; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < count; i++) s += fn(x + rnd() * w, y + rnd() * h, i); return s;};
  const pHcolor = (ph, ind) => {
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const mix = (a, b, f) => {const k = clamp(f, 0, 1), A = rgb(a), B = rgb(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')';};
    if (ind === '1') return mix('#f8fafc', '#db2777', (ph - 8.2) / 1.8);
    if (ind === '2') return mix('#dc2626', '#facc15', (ph - 3.1) / 1.3);
    const f = (ph - 6) / 1.6;
    return f < 0.5 ? mix('#eab308', '#22c55e', f * 2) : mix('#22c55e', '#2563eb', (f - 0.5) * 2);
  };
  const zig = (N, x0, y0, dx = 60, dy = 32) => Array.from({length: N}, (_, i) => [x0 + i * dx, y0 + (i % 2 ? -dy : dy) / 2]);
  const bondLine = (a, b, order, color = C.ink) => {
    const [x1, y1] = a, [x2, y2] = b, L = Math.hypot(x2 - x1, y2 - y1) || 1, px = -(y2 - y1) / L * 5, py = (x2 - x1) / L * 5;
    if (order === 1) return line(x1, y1, x2, y2, {color, w: 3});
    if (order === 2) return line(x1 + px, y1 + py, x2 + px, y2 + py, {color, w: 3}) + line(x1 - px, y1 - py, x2 - px, y2 - py, {color, w: 3});
    return line(x1, y1, x2, y2, {color, w: 3}) + line(x1 + px * 1.6, y1 + py * 1.6, x2 + px * 1.6, y2 + py * 1.6, {color, w: 3}) + line(x1 - px * 1.6, y1 - py * 1.6, x2 - px * 1.6, y2 - py * 1.6, {color, w: 3});
  };

  reg('t_217', 'Pilha de Daniell em um béquer: Zn + Cu²⁺', (p, r) => {
    const zn = +p.zn, cu = +p.cu, ev = Math.min(zn, cu), zLeft = zn - ev, cLeft = cu - ev;
    let s = K.beaker(150, 120, 460, 240, 0.85, C.b, {op: 0.18 + 0.12 * clamp(cLeft / 5, 0, 1)});
    const zh = 40 + clamp(zLeft / 5, 0, 1) * 180;
    s += rect(240, 90, 36, 50 + zh, {fill: '#94a3b8', stroke: C.ink}) + t(258, 80, 'Zn', {size: 13, bold: true, anchor: 'middle'});
    s += rect(240, 140 + zh - 6, 36, Math.min(60, ev * 14), {fill: '#c2410c', op: 0.85}) ;
    s += scatter(Math.round(cLeft * 6), 320, 180, 260, 150, (x, y) => ion(x, y, 'Cu²⁺', '#0ea5e9', 12));
    s += scatter(Math.round(ev * 6), 320, 180, 260, 150, (x, y) => ion(x, y, 'Zn²⁺', '#64748b', 12), 7);
    s += arrow(290, 120, 360, 120, {color: C.y, w: 2.5}) + t(370, 124, ev * 2 + ' mol e⁻ transferidos', {size: 12, color: C.y, bold: true});
    return title('Zn(s) + Cu²⁺ → Zn²⁺ + Cu(s)', `Reage o menor entre Zn (${zn} mol) e Cu²⁺ (${cu} mol): ${n(ev)} mol · Cu depositado ${mv(r, 'Cu depositado')}`) + s +
      foot('O zinco se oxida (perde 2 e⁻); o cobre se deposita como metal avermelhado e a solução azul clareia.');
  });
  reg('t_218', 'Quantidade de matéria', (p, r) => {
    const sub = String(p.sub), m = +p.mass, M = [18.015, 44.01, 180.156][+sub] || 18.015, nn = m / M;
    let mol = '';
    if (sub === '1') mol = ion(150, 200, 'O', '#ef4444', 18) + ion(190, 200, 'C', '#334155', 20) + ion(230, 200, 'O', '#ef4444', 18);
    else if (sub === '2') {for (let i = 0; i < 6; i++) {const a = i * Math.PI / 3; mol += ion(190 + 42 * Math.cos(a), 200 + 42 * Math.sin(a), i === 5 ? 'O' : 'C', i === 5 ? '#ef4444' : '#334155', 15);}}
    else mol = ion(190, 200, 'O', '#ef4444', 22) + ion(160, 228, 'H', '#94a3b8', 13) + ion(220, 228, 'H', '#94a3b8', 13);
    const name = ['Água H₂O', 'CO₂', 'Glicose C₆H₁₂O₆'][+sub] || 'Água';
    let s = panel(60, 90, 260, 250) + mol + t(190, 300, name, {size: 14, bold: true, anchor: 'middle'}) + t(190, 322, 'M = ' + n(M, 3) + ' g/mol', {size: 12, anchor: 'middle', color: C.mu});
    s += arrow(340, 215, 400, 215, {color: C.mu, w: 2}) + panel(420, 90, 300, 250) + t(440, 125, 'massa', {size: 12, color: C.mu}) + t(440, 150, m + ' g', {size: 20, bold: true}) + t(440, 190, 'quantidade de matéria', {size: 12, color: C.mu}) + t(440, 215, n(nn, 3) + ' mol', {size: 20, bold: true, color: C.a}) + t(440, 255, 'moléculas', {size: 12, color: C.mu}) + t(440, 280, sci(nn * 6.022e23), {size: 18, bold: true, color: C.o});
    return title('n = m/M · N = n·N_A', `${m} g ÷ ${n(M, 3)} g/mol = ${n(nn, 3)} mol · átomos ${mv(r, 'Átomos totais')}`) + s + foot('1 mol = 6,022×10²³ entidades.');
  });
  reg('t_219', 'Reagente limitante e rendimento', (p, r) => {
    const h = +p.h, o = +p.o, th = val(r, 'Água teórica', Math.min(h, 2 * o)), ob = val(r, 'Água obtida', th * p.eta / 100), lim = h <= 2 * o ? 'H₂' : 'O₂';
    return title('2 H₂ + O₂ → 2 H₂O', `Limitante: ${lim} · rendimento ${p.eta}% → ${n(ob)} mol de água (${mv(r, 'Massa obtida')})`) +
      bars([{label: 'H₂ disponível', value: h, color: '#94a3b8'}, {label: 'O₂ disponível', value: o, color: C.r}, {label: 'H₂O teórica', value: th, color: C.b}, {label: 'H₂O obtida', value: ob, color: C.g}], {box: [90, 90, 580, 250], unit: ' mol', max: Math.max(h, o, th, 1) * 1.15}) +
      foot('Cada O₂ consome 2 H₂: quem acaba primeiro limita a quantidade de água.');
  });
  reg('t_220', 'Gás ideal: pV = nRT', (p, r) => {
    const nn = +p.n, T = +p.t, V = +p.v, P = 0.082057 * nn * T / V, w = 60 + V * 12;
    let s = rect(60, 120, 400, 200, {stroke: C.ink, w: 2.4, rx: 4}) + rect(60 + w, 118, 14, 204, {fill: C.mu, rx: 2}) + line(74 + w, 220, 470, 220, {color: C.mu, w: 5});
    s += scatter(Math.round(nn * 14), 70, 130, w - 20, 180, (x, y) => circ(x, y, 5, {fill: `hsl(${clamp(240 - (T - 200) / 2, 0, 240)} 80% 55%)`}));
    s += t(60 + w / 2, 345, 'V = ' + V + ' L', {size: 13, bold: true, anchor: 'middle'});
    const Pl = plot({x: [0, 31], y: [0, Math.max(0.082057 * 3 * 600 / 1, 5) / 4], box: [510, 90, 210, 230], fns: [{f: v => 0.082057 * nn * T / v, color: C.a, domain: [0.5, 31]}], pts: [{x: V, y: P}], xl: 'V (L)', yl: 'p (atm)', id: '220'});
    return title('p = nRT/V = ' + n(P, 3) + ' atm', `${nn} mol a ${T} K: mais partículas ou mais calor → mais choques na parede`) + s + Pl.s;
  });
  reg('t_221', 'Diluição', (p, r) => {
    const nn = +p.n, V = +p.v, f = +p.factor, c1 = V ? nn / V : 0, V2 = V * f, c2 = c1 / f, dots = Math.round(nn * 40);
    let s = K.beaker(110, 120, 160, 220, clamp(V / 5, 0.08, 1), C.a, {op: 0.15 + 0.6 * clamp(c1, 0, 1), label: n(V) + ' L · ' + n(c1, 3) + ' mol/L'});
    const lv1 = clamp(V / 5, 0.08, 1);
    s += scatter(dots, 120, 120 + 220 * (1 - lv1) + 6, 140, 220 * lv1 - 14, (x, y) => circ(x, y, 3.5, {fill: C.o}));
    s += arrow(300, 230, 400, 230, {color: C.mu, w: 2}) + t(350, 218, '+ água', {size: 12, anchor: 'middle', color: C.b});
    const lv2 = clamp(V2 / 50, 0.08, 1);
    s += K.beaker(440, 80, 240, 260, lv2, C.a, {op: 0.15 + 0.6 * clamp(c2, 0, 1), label: n(V2) + ' L · ' + n(c2, 3) + ' mol/L'});
    s += scatter(dots, 450, 80 + 260 * (1 - lv2) + 6, 220, 260 * lv2 - 14, (x, y) => circ(x, y, 3.5, {fill: C.o}), 5);
    return title('c₁·V₁ = c₂·V₂', `Diluir ${f}× mantém os ${n(nn, 2)} mol de soluto e divide a concentração por ${f} · ${mv(r, 'Concentração final em massa')}`) + s;
  });
  reg('t_222', 'Propriedades coligativas', (p, r) => {
    const b = +p.b, i = +p.i, Tf = -1.86 * i * b, Tb = 100 + 0.512 * i * b;
    const L1 = K.nline(90, 330, -3, 1, 200, [{v: 0, label: '0 °C', color: C.mu, open: true}, {v: clamp(Tf, -3, 1), label: n(Tf, 3) + ' °C', color: C.b}], {step: 1});
    const L2 = K.nline(430, 670, 99.5, 101, 200, [{v: 100, label: '100 °C', color: C.mu, open: true}, {v: clamp(Tb, 99.5, 101), label: n(Tb, 3) + ' °C', color: C.r}], {step: 0.5});
    let s = t(210, 150, 'Congelamento (desce)', {size: 13, bold: true, anchor: 'middle', color: C.b}) + L1.s + t(550, 150, 'Ebulição (sobe)', {size: 13, bold: true, anchor: 'middle', color: C.r}) + L2.s;
    s += panel(200, 270, 360, 90) + t(380, 295, 'cada unidade dissolvida libera ' + i + ' partícula' + (i > 1 ? 's' : ''), {size: 12, anchor: 'middle', color: C.mu});
    for (let k = 0; k < i; k++) s += circ(330 + k * 40, 330, 12, {fill: [C.o, C.g, C.p][k]});
    return title('ΔT = i·K·b', `b = ${b} mol/kg, i = ${i} · pressão osmótica ${mv(r, 'Pressão osmótica aproximada')}`) + s + foot('O efeito depende do número de partículas, não da natureza do soluto.');
  });
  reg('t_223', 'Mistura e titulação', (p, r) => {
    if (String(p.mode) === '0') {
      const c = +p.c, v = +p.v;
      return title('Mistura de soluções de NaCl', `Concentração final ${mv(r, 'Concentração da mistura')} · soluto ${mv(r, 'Soluto total')}`) +
        K.beaker(110, 140, 160, 200, 0.6, C.a, {op: 0.4, label: 'solução 1'}) + t(330, 250, '+', {size: 30, anchor: 'middle'}) + K.beaker(380, 140, 120, 200, clamp(v / 60, 0.05, 1), C.a, {op: 0.15 + c, label: v + ' mL de ' + c + ' mol/L'}) +
        foot('c_mistura = (c₁V₁ + c₂V₂)/(V₁ + V₂): a concentração final fica entre as duas.');
    }
    const f = x => num(K.M(cmp('t_223', {...p, v: x}), 'pH'));
    const Pl = plot({x: [0, 60], y: [0, 14], box: [80, 75, 620, 280], fns: [{f, color: C.a, samples: 240}], segs: [[0, 7, 60, 7, C.mu, '4 4']], pts: [{x: +p.v, y: f(+p.v), label: 'pH ' + n(f(+p.v), 2)}], xl: 'volume de NaOH adicionado (mL)', yl: 'pH', id: '223'});
    return title('Curva de titulação HCl × NaOH', `Equivalência em ${mv(r, 'Volume de equivalência')} · etapa: ${mv(r, 'Etapa')}`) + Pl.s + foot('Perto da equivalência uma gota muda o pH bruscamente.');
  });
  reg('t_224', 'Lei de Hess: diagrama de entalpia', (p, r) => {
    const nn = +p.n, rev = String(p.dir) === '1', h1 = -110.5 * nn, h2 = -283 * nn, tot = h1 + h2, low = Math.min(tot, -10), Y = v => 90 + (0 - v) / (-low || 1) * 260;
    const lev = (y, x1, x2, txt, col) => line(x1, y, x2, y, {color: col, w: 4}) + t(x2 + 10, y + 4, txt, {size: 13, bold: true, color: col});
    let s = lev(Y(0), 120, 300, 'C + O₂ (0 kJ)', C.ink) + lev(Y(h1), 300, 450, 'CO + ½O₂ (' + n(h1) + ' kJ)', C.o) + lev(Y(tot), 120, 300, 'CO₂ (' + n(tot) + ' kJ)', C.a);
    const ar = (x, a, b, col) => Math.abs(a - b) < 0.5 ? '' : rev ? arrow(x, Y(b), x, Y(a), {color: col, w: 3}) : arrow(x, Y(a), x, Y(b), {color: col, w: 3});
    s += ar(170, 0, tot, C.a) + ar(330, 0, h1, C.o) + ar(410, h1, tot, C.g);
    return title(`ΔH global = ${n(rev ? -tot : tot)} kJ (${rev ? 'reverso' : 'formação de CO₂'})`, `Caminho direto ou em duas etapas: a soma é a mesma · ${nn} mol de C`) + s + foot(rev ? 'Inverter o processo troca o sinal de cada ΔH.' : 'ΔH₁ + ΔH₂ = ' + n(h1) + ' + ' + n(h2) + ' = ' + n(tot) + ' kJ');
  });
  reg('t_225', 'Velocidade de reação e temperatura', (p, r) => {
    const v = val(r, 'Velocidade inicial', 0), kk = T => val(cmp('t_225', {...p, t: T}), 'Constante k', 0), top = Math.max(kk(360), kk(+p.t)) * 1.1 || 1;
    const Pl = plot({x: [280, 360], y: [0, top], box: [80, 80, 400, 270], fns: [{f: kk, color: C.o, samples: 80}], pts: [{x: +p.t, y: kk(+p.t), label: 'k = ' + n(kk(+p.t), 3)}], xl: 'temperatura (K)', yl: 'constante k (s⁻¹)', id: '225'});
    let s = panel(510, 80, 220, 270) + t(620, 110, '[A] = ' + p.a + ' mol/L', {size: 13, anchor: 'middle', bold: true});
    s += scatter(Math.round(+p.a * 12), 525, 130, 190, 150, (x, y, i) => circ(x, y, 5, {fill: C.a}) + (i % 3 === 0 ? arrow(x, y, x + 8 + (+p.t - 280) / 6, y - 4, {color: C.mu, w: 1.2, head: 5}) : ''));
    s += t(620, 320, 'v = ' + n(v, 3) + ' mol/(L·s)', {size: 13, anchor: 'middle', bold: true, color: C.o});
    return title('v = k·[A], com k crescendo com T', String(p.cat) === '1' ? 'Catalisador: mesmo [A], velocidade 5× maior' : 'Sem catalisador') + Pl.s + s;
  });
  reg('t_226', 'Equilíbrio químico A ⇌ B', (p, r) => {
    const a = +p.a, b = +p.b, Kc = +p.k, tot = a + b, Be = Kc * tot / (1 + Kc), Ae = tot - Be, Q = a ? b / a : Infinity;
    const Pl = plot({x: [0, 5], y: [0, tot * 1.15], box: [80, 80, 400, 270], fns: [{f: x => Ae + (a - Ae) * Math.exp(-x), color: C.a, label: '[A]'}, {f: x => Be + (b - Be) * Math.exp(-x), color: C.o, label: '[B]'}], xl: 'tempo', yl: 'mol/L', id: '226'});
    const dir = Math.abs(Q - Kc) < 1e-9 ? 'Já está em equilíbrio' : Q < Kc ? 'Q < K: a reação avança para B' : 'Q > K: a reação volta para A';
    return title('K = [B]/[A] = ' + n(Kc), `Q inicial = ${Number.isFinite(Q) ? n(Q) : '∞'} · ${dir}`) + Pl.s + panel(510, 80, 220, 270) +
      bars([{label: 'A eq', value: Ae, color: C.a}, {label: 'B eq', value: Be, color: C.o}], {box: [530, 120, 180, 190], max: tot * 1.1, fmt: x => n(x, 2)});
  });
  reg('t_227', 'Escala de pH e indicadores', (p, r) => {
    const ph = +p.ph, ind = String(p.ind);
    let s = '';
    for (let i = 0; i < 14; i++) s += rect(80 + i * 43, 110, 43, 50, {fill: `hsl(${i * 18} 75% 52%)`, rx: 0, op: 0.85}) + t(101 + i * 43, 180, String(i), {size: 11, anchor: 'middle', color: C.mu});
    s += t(80, 100, 'ácido', {size: 12, color: C.r}) + t(682, 100, 'básico', {size: 12, color: C.p, anchor: 'end'}) + arrow(80 + ph * 43, 200, 80 + ph * 43, 166, {color: C.ink, w: 3}) + t(80 + ph * 43, 218, 'pH ' + ph, {size: 13, anchor: 'middle', bold: true});
    s += K.beaker(300, 240, 160, 140, 0.8, pHcolor(ph, ind), {op: 0.9});
    const nm = ['Azul de bromotimol', 'Fenolftaleína', 'Alaranjado de metila'][+ind] || '';
    s += t(490, 300, nm, {size: 13, bold: true}) + t(490, 322, 'cor: ' + mv(r, 'Cor indicativa'), {size: 12, color: C.mu});
    return title(`[H₃O⁺] = ${sci(10 ** -ph)} mol/L · pOH = ${n(14 - ph)}`, 'Cada unidade de pH muda a acidez em 10×') + s;
  });
  reg('t_228', 'Tampão e hidrólise de sal', (p, r) => {
    if (String(p.mode) === '1') {
      const ph = val(r, 'pH do sal isolado', 7);
      return title('Sal de ácido fraco: solução básica', `A⁻ + H₂O ⇌ HA + OH⁻ · pH ≈ ${n(ph, 2)}`) + K.nline(90, 670, 0, 14, 220, [{v: 7, label: 'neutro', color: C.mu, open: true}, {v: clamp(ph, 0, 14), label: 'pH ' + n(ph, 2), color: C.p}], {step: 1}).s +
        foot('O ânion do ácido fraco captura H⁺ da água e libera OH⁻.');
    }
    const HA = val(r, 'HA após adição', +p.acid), A = val(r, 'A⁻ após adição', +p.base), ph = val(r, 'pH aproximado', 4.76);
    return title('pH = pKa + log([A⁻]/[HA]) = ' + n(ph, 2), `Adicionando ${p.h} unidades de H⁺: A⁻ vira HA e o pH quase não muda`) +
      bars([{label: 'HA', value: HA, color: C.r}, {label: 'A⁻', value: A, color: C.b}], {box: [120, 100, 300, 240], max: 110, fmt: x => n(x, 0)}) +
      K.nline(470, 700, 3, 7, 220, [{v: clamp(ph, 3, 7), label: n(ph, 2), color: C.p}], {step: 1}).s + t(585, 180, 'pH do tampão', {size: 12, anchor: 'middle', color: C.mu});
  });
  reg('t_229', 'Pilha galvânica', (p, r) => {
    const E = [-0.76, 0.34, 0.8, -2.37], N = ['Zn', 'Cu', 'Ag', 'Mg'], a = +p.a, b = +p.b, an = E[a] <= E[b] ? a : b, ca = an === a ? b : a, emf = E[ca] - E[an];
    let s = K.beaker(90, 170, 200, 180, 0.75, '#94a3b8', {op: 0.3, label: 'ânodo: ' + N[an] + ' (oxida)'}) + K.beaker(470, 170, 200, 180, 0.75, '#0ea5e9', {op: 0.3, label: 'cátodo: ' + N[ca] + ' (reduz)'});
    s += rect(170, 130, 40, 190, {fill: '#94a3b8', stroke: C.ink}) + rect(550, 130, 40, 190, {fill: ca === 1 ? '#c2410c' : '#cbd5e1', stroke: C.ink});
    s += path('M250 230 L250 180 Q380 140 510 180 L510 230', {color: C.mu, w: 16, op: 0.35}) + t(380, 175, 'ponte salina', {size: 11, anchor: 'middle', color: C.mu});
    s += path('M190 130 L190 90 L570 90 L570 130', {color: C.ink, w: 2}) + circ(380, 90, 22, {fill: C.s, stroke: C.ink}) + t(380, 95, 'V', {bold: true, anchor: 'middle'}) + arrow(230, 78, 330, 78, {color: C.y, w: 2.5}) + t(280, 70, 'e⁻', {size: 13, bold: true, color: C.y, anchor: 'middle'});
    return title(a === b ? 'Mesmo par nos dois lados: E° = 0' : `E° = E°cátodo − E°ânodo = ${n(emf, 2)} V`, `${N[an]} (${n(E[an], 2)} V) → ${N[ca]} (${n(E[ca], 2)} V) · ΔG° = −nFE°`) + s;
  });
  reg('t_230', 'Eletrólise e deposição', (p, r) => {
    const m = val(r, 'Massa depositada', 0), ag = String(p.metal) === '1';
    let s = K.beaker(170, 150, 420, 210, 0.8, ag ? '#cbd5e1' : '#0ea5e9', {op: 0.3}) + rect(230, 100, 30, 220, {fill: '#475569'}) + rect(500, 100, 30, 220, {fill: '#475569'});
    const th = clamp(m * 4, 0, 26);
    s += rect(500 - th / 2, 170, 30 + th, 150, {fill: ag ? '#e2e8f0' : '#c2410c', op: 0.9}) + t(245, 90, '+ ânodo', {size: 12, anchor: 'middle'}) + t(515, 90, '− cátodo', {size: 12, anchor: 'middle'});
    s += path('M245 100 L245 60 L515 60 L515 100', {color: C.ink, w: 2}) + rect(355, 45, 50, 30, {fill: C.s, stroke: C.ink}) + t(380, 65, p.i + ' A', {size: 12, anchor: 'middle', bold: true}) + arrow(420, 52, 490, 52, {color: C.y, w: 2}) + t(455, 40, 'e⁻', {size: 12, color: C.y, bold: true, anchor: 'middle'});
    return title('m = M·I·t/(z·F) = ' + n(m, 3) + ' g de ' + (ag ? 'prata' : 'cobre'), `Carga ${mv(r, 'Carga')} · ${mv(r, 'Mols de elétrons')} de elétrons · eficiência ${p.eta}%`) + s;
  });
  reg('t_231', 'Meia-vida', p => {
    const N0 = +p.n, T = +p.half, tt = +p.t, frac = 2 ** (-tt / T);
    let s = '';
    const alive = Math.round(frac * 100);
    for (let i = 0; i < 100; i++) s += circ(470 + (i % 10) * 25, 100 + Math.floor(i / 10) * 25, 9, {fill: i < alive ? C.a : C.line});
    const Pl = plot({x: [0, 50], y: [0, N0 * 1.08], box: [70, 80, 340, 270], fns: [{f: x => N0 * 2 ** (-x / T), color: C.a}], pts: [{x: tt, y: N0 * frac, label: n(N0 * frac, 0)}], xl: 'tempo', yl: 'núcleos', id: '231'});
    return title('N = N₀·2^(−t/t½)', `${n(tt / T, 2)} meias-vidas → restam ${n(frac * 100, 1)}% (${n(N0 * frac, 0)} de ${N0})`) + Pl.s + s + t(582, 365, 'cada ponto = 1% da amostra', {size: 11, anchor: 'middle', color: C.mu});
  });
  reg('t_232', 'Hidrocarbonetos: fórmula geral', (p, r) => {
    const N = Math.max(3, Math.round(+p.n)), kind = String(p.kind);
    let s = '', P;
    if (kind === '3') {P = Array.from({length: N}, (_, i) => [380 + 110 * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / N), 220 + 110 * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / N)]); P.forEach((q, i) => {s += bondLine(q, P[(i + 1) % N], 1);});}
    else {P = zig(N, 380 - (N - 1) * 32, 220, 64, 44); for (let i = 0; i < N - 1; i++) s += bondLine(P[i], P[i + 1], i === 0 && kind !== '0' ? (kind === '1' ? 2 : 3) : 1);}
    P.forEach(q => {s += circ(q[0], q[1], 15, {fill: '#334155'}) + t(q[0], q[1] + 5, 'C', {size: 13, bold: true, anchor: 'middle', color: '#fff'});});
    const nm = {0: 'Alcano: CₙH₂ₙ₊₂', 1: 'Alceno: CₙH₂ₙ', 2: 'Alcino: CₙH₂ₙ₋₂', 3: 'Cicloalcano: CₙH₂ₙ'}[kind] || '';
    return title(nm + ' → ' + mv(r, 'Fórmula molecular'), `Esqueleto de ${N} carbonos (hidrogênios omitidos) · massa molar ${mv(r, 'Massa molar aproximada')}`) + s +
      foot('Cada ligação dupla ou anel tira 2 hidrogênios; a tripla tira 4.');
  });
  reg('t_235', 'Nomenclatura de cadeias insaturadas', (p, r0) => {
    const N = Math.max(3, Math.round(+p.n)), bond = +p.bond, pos = clamp(Math.round(+p.pos), 1, N - 1), P = zig(N, 380 - (N - 1) * 36, 230, 72, 50), r = Number.isInteger(+p.n) ? r0 : cmp('t_235', {...p, n: N});
    let s = '';
    for (let i = 0; i < N - 1; i++) s += bondLine(P[i], P[i + 1], bond && i === pos - 1 ? bond + 1 : 1, bond && i === pos - 1 ? C.o : C.ink);
    P.forEach((q, i) => {s += circ(q[0], q[1], 16, {fill: '#334155'}) + t(q[0], q[1] + 5, 'C', {size: 13, bold: true, anchor: 'middle', color: '#fff'}) + t(q[0], q[1] + (i % 2 ? -26 : 36), String(i + 1), {size: 12, anchor: 'middle', color: C.a, bold: true});});
    return title(mv(r, 'Nome no recorte'), `Fórmula ${mv(r, 'Fórmula')} · numeração começa pela ponta mais perto da insaturação (locante ${mv(r, 'Locante mínimo')})`) + s +
      foot('Prefixo (nº de C) + posição da insaturação + sufixo: -ano, -eno, -ino.');
  });
  reg('t_241', 'Polímeros: unidade repetitiva', (p, r) => {
    const nn = +p.n, poly = String(p.poly), col = [C.a, C.g, C.o][+poly] || C.a, show = Math.min(6, nn);
    let s = '';
    for (let i = 0; i < show; i++) s += rect(70 + i * 105, 170, 95, 70, {fill: col, op: 0.25, stroke: col, rx: 12}) + t(117 + i * 105, 212, ['C₂H₄', 'C₂H₃Cl', 'C₁₀H₈O₄'][+poly] || '', {size: 12, anchor: 'middle', bold: true}) + (i < show - 1 ? line(165 + i * 105, 205, 175 + i * 105, 205, {w: 3}) : '');
    s += t(80 + show * 105, 212, '… × ' + nn, {size: 18, bold: true}) + t(380, 290, 'unidade: ' + mv(r, 'Unidade repetitiva'), {size: 13, anchor: 'middle'}) + t(380, 315, 'formação por ' + mv(r, 'Tipo de formação').toLowerCase(), {size: 12, anchor: 'middle', color: C.mu});
    const nm = ['Polietileno', 'PVC', 'PET'][+poly] || '';
    return title(nm + ': M ≈ n·M_unidade = ' + mv(r, 'Massa molar aproximada'), `${nn} unidades repetitivas encadeadas`) + s;
  });
  reg('t_243', 'Efluente e diluição no rio', (p, r) => {
    const res = val(r, 'Carga residual', 0), rem = val(r, 'Carga removida', 0), cm = val(r, 'Concentração após mistura', 0);
    let s = rect(60, 120, 150, 90, {fill: C.mu, op: 0.25, stroke: C.mu}) + t(135, 170, 'indústria', {size: 13, anchor: 'middle', bold: true});
    s += arrow(210, 165, 290, 165, {color: C.o, w: 6}) + rect(290, 120, 150, 90, {fill: C.g, op: 0.2, stroke: C.g}) + t(365, 160, 'tratamento', {size: 13, anchor: 'middle', bold: true}) + t(365, 182, 'remove ' + p.eta + '%', {size: 12, anchor: 'middle', color: C.g});
    s += path('M40 300 Q380 260 720 300 L720 360 Q380 320 40 360Z', {fill: C.b, op: 0.3}) + t(80, 345, 'rio: ' + p.r + ' L/s', {size: 12, color: C.b, bold: true}) + arrow(440, 165, 520, 290, {color: C.o, w: 2 + 6 * clamp(res / Math.max(res + rem, 1), 0, 1)});
    return title('Concentração no rio após mistura: ' + n(cm, 3) + ' mg/L', `Carga residual ${n(res)} mg/s · removida ${n(rem)} mg/s`) + s +
      bars([{label: 'removida', value: rem, color: C.g}, {label: 'lançada', value: res, color: C.r}], {box: [560, 90, 170, 130], fmt: x => n(x, 0), max: Math.max(rem, res, 1) * 1.2});
  });
  reg('t_246', 'Espontaneidade: ΔG = ΔH − TΔS', (p, r) => {
    const H = +p.h, S = +p.s / 1000, T = +p.t, G = x => H - x * S, lo = Math.min(G(200), G(800), -10), hi = Math.max(G(200), G(800), 10);
    const T0 = S ? H / S : NaN;
    const Pl = plot({x: [200, 800], y: [lo * 1.1, hi * 1.1], box: [80, 75, 620, 280], fns: [{f: G, color: C.a}], pts: [{x: T, y: G(T), label: 'ΔG = ' + n(G(T), 1) + ' kJ', color: G(T) < 0 ? C.g : C.r}], xl: 'temperatura (K)', yl: 'ΔG (kJ)', id: '246'});
    return title(G(T) < 0 ? 'ΔG < 0: espontânea no sentido direto' : G(T) > 0 ? 'ΔG > 0: o sentido inverso é favorecido' : 'ΔG = 0: equilíbrio', `ΔH = ${H} kJ · ΔS = ${p.s} J/K${Number.isFinite(T0) && T0 > 0 ? ' · troca de sinal em ' + n(T0, 0) + ' K' : ''}`) + Pl.s + foot('Abaixo do eixo zero a reação é espontânea.');
  });
  reg('t_249', 'Produto de solubilidade e íon comum', (p, r) => {
    const lc = +p.logc, la = +p.loga, lK = Math.log10(1.8e-10);
    const Pl = plot({x: [-8, -1], y: [-8, -1], box: [200, 70, 340, 290], fns: [{f: x => lK - x, color: C.r, label: '[Ag⁺][Cl⁻] = Kps'}], pts: [{x: lc, y: la, label: 'mistura', color: lc + la > lK ? C.o : C.g}], xl: 'log [Cl⁻]', yl: 'log [Ag⁺]', id: '249'});
    const P2 = polyArea => '';
    return title(lc + la > lK ? 'Q > Kps: AgCl precipita' : 'Q ≤ Kps: tudo dissolvido', `Q = 10^${n(lc + la, 1)} · solubilidade com Cl⁻ comum ${mv(r, 'Solubilidade no meio com Cl⁻')}`) + Pl.s + P2() +
      t(560, 120, 'acima da linha:', {size: 12, color: C.o, bold: true}) + t(560, 140, 'precipitação', {size: 12, color: C.o}) + t(560, 320, 'abaixo:', {size: 12, color: C.g, bold: true}) + t(560, 340, 'solução insaturada', {size: 12, color: C.g});
  });
  reg('t_250', 'Titulação de ácido fraco', (p, r) => {
    const f = x => num(K.M(cmp('t_250', {...p, v: x}), 'pH')), v = +p.v, pka = +p.pka;
    const Pl = plot({x: [0, 50], y: [0, 14], box: [80, 75, 620, 280], fns: [{f, color: C.a, samples: 250}], segs: [[0, pka, 12.5, pka, C.g, '4 4'], [12.5, 0, 12.5, pka, C.g, '4 4']], pts: [{x: v, y: f(v), label: 'pH ' + n(f(v), 2)}], xl: 'NaOH adicionado (mL)', yl: 'pH', id: '250'});
    return title('Ácido fraco + NaOH: região tampão e equivalência', `Na meia-equivalência (12,5 mL) pH = pKa = ${n(pka, 2)} · equivalência em ${mv(r, 'Volume de equivalência')}`) + Pl.s;
  });
  reg('t_251', 'Ordem de reação', (p, r) => {
    const ord = +p.order, a = +p.a, kk = val(r, 'Constante k', 0.1), v = x => kk * x ** ord;
    const Pl = plot({x: [0, 3], y: [0, Math.max(v(3), 0.01) * 1.1], box: [80, 75, 620, 280], fns: [{f: v, color: C.o}], pts: [{x: a, y: v(a), label: 'v = ' + n(v(a), 3)}, {x: Math.min(3, 2 * a), y: v(Math.min(3, 2 * a)), color: C.p, label: '[A] dobrado'}], xl: '[A] (mol/L)', yl: 'velocidade', id: '251'});
    return title(`v = k·[A]^${ord}`, `Dobrar [A] multiplica a velocidade por ${2 ** ord} · k = ${n(kk, 3)} a ${p.t} K`) + Pl.s;
  });
  reg('t_252', 'Diagrama de energia e catalisador', (p, r) => {
    const Ea = val(cmp('t_252', {...p, cat: '0'}), 'Energia de ativação', 80), Ec = val(cmp('t_252', {...p, cat: '1'}), 'Energia de ativação', 45), dH = val(r, 'ΔH da reação', -30), cat = String(p.cat) === '1';
    const prof = E => x => x < 0.2 ? 0 : x > 0.8 ? dH : (x < 0.5 ? E * Math.sin((x - 0.2) / 0.3 * Math.PI / 2) ** 2 : dH + (E - dH) * Math.cos((x - 0.5) / 0.3 * Math.PI / 2) ** 2);
    const Pl = plot({x: [0, 1], y: [Math.min(dH, 0) - 20, Ea + 20], box: [80, 75, 620, 280], fns: [{f: prof(Ea), color: cat ? C.mu : C.r, dash: cat ? '6 5' : undefined, label: 'sem catalisador'}, {f: prof(Ec), color: cat ? C.g : C.mu, dash: cat ? undefined : '6 5', label: 'catalisada'}], segs: [[0.5, 0, 0.5, cat ? Ec : Ea, C.o, '3 3']], xl: 'caminho da reação', yl: 'energia (kJ/mol)', id: '252'});
    return title(`Eₐ = ${n(cat ? Ec : Ea)} kJ/mol · ΔH = ${n(dH)} kJ/mol`, 'O catalisador baixa a barreira, mas não muda ΔH') + Pl.s;
  });
  reg('t_253', 'Equação de Nernst', (p, r) => {
    const T = +p.t, lq = +p.lz - +p.lc, E = x => 1.10 - 8.314 * T / (2 * 96485) * Math.log(10) * x;
    const Pl = plot({x: [-4, 4], y: [0.95, 1.25], box: [80, 75, 620, 280], fns: [{f: E, color: C.a}], pts: [{x: lq, y: E(lq), label: 'E = ' + n(E(lq), 3) + ' V'}], xl: 'log Q = log([Zn²⁺]/[Cu²⁺])', yl: 'E (V)', id: '253'});
    return title('E = E° − (RT/2F)·ln Q', `Q = ${sci(10 ** lq)} · ΔG ${mv(r, 'ΔG para reação escrita')}`) + Pl.s + foot('Mais produto (Zn²⁺) ou menos reagente (Cu²⁺): a pilha perde tensão.');
  });
  reg('t_254', 'Pilha de concentração', (p, r) => {
    const ratio = +p.ratio;
    let s = K.beaker(100, 160, 200, 180, 0.75, '#0ea5e9', {op: 0.15, label: 'diluída'}) + K.beaker(460, 160, 200, 180, 0.75, '#0ea5e9', {op: 0.15 + 0.6 * clamp(Math.log10(ratio) / 2, 0, 1), label: ratio + '× mais concentrada'});
    s += rect(180, 120, 40, 190, {fill: '#c2410c', stroke: C.ink}) + rect(540, 120, 40, 190, {fill: '#c2410c', stroke: C.ink}) + path('M240 230 L240 190 Q380 150 520 190 L520 230', {color: C.mu, w: 14, op: 0.35});
    s += path('M200 120 L200 80 L560 80 L560 120', {color: C.ink, w: 2}) + circ(380, 80, 22, {fill: C.s, stroke: C.ink}) + t(380, 85, 'V', {bold: true, anchor: 'middle'});
    return title('E = (RT/2F)·ln(c_alta/c_baixa) = ' + mv(r, 'Tensão da célula de concentração'), `Mesmo metal nos dois lados; a diferença de concentração gera tensão · deposição com fonte externa ${mv(r, 'Deposição com fonte externa')}`) + s;
  });
})();
