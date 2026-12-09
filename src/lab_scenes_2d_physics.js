/* 2D drawings for Physics Labs (also the 2D fallback of the 3D physics scenes). */
(() => {
  'use strict';
  const D = window.EXATAS_SCENES2D, K = window.ExatasDraw, {C, n, t, line, rect, circ, path, arrow, tag, title, foot, plot, bars} = K;
  const reg = (id, name, fn) => {D[id] = (p, r) => K.svg(name, fn(p, r || {})).replace(/ %%/g, ' %');};
  const g = 9.81, deg = x => x * Math.PI / 180, clamp = K.clamp;
  const cmp = (id, q) => {try {return window.EXATAS_LABS[id].compute(q) || {};} catch (e) {return {};}};
  const num = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v)) ? v : d;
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
  const sgn = v => v > 0 ? C.r : v < 0 ? C.b : C.mu;
  const spectral = l => {const h = clamp(270 - (l - 400) / 300 * 270, 0, 290); return l < 380 ? '#8b5cf6' : l > 720 ? '#7f1d1d' : `hsl(${n(h, 0)} 85% 52%)`;};
  const spring = (x1, y1, x2, y2, coils = 9, amp = 10, o = {}) => {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, px = -uy, py = ux;
    let d = `M${x1} ${y1}`;
    for (let i = 1; i < coils * 2; i++) {const s = i / (coils * 2), a = i % 2 ? amp : -amp; d += ` L${(x1 + ux * L * s + px * a).toFixed(1)} ${(y1 + uy * L * s + py * a).toFixed(1)}`;}
    return path(d + ` L${x2} ${y2}`, {color: o.color || C.mu, w: o.w || 2.2});
  };
  const polyArea = (P, color, op = 0.22) => P.length ? `<path d="M${P.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L')}Z" fill="${color}" opacity="${op}"/>` : '';
  const thermo = (x, y, h, frac, color, label, value) => {
    const f = clamp(frac, 0, 1);
    return rect(x - 10, y, 20, h, {fill: C.s, stroke: C.mu, rx: 10}) + circ(x, y + h + 12, 17, {fill: color, stroke: C.mu}) +
      rect(x - 5, y + h * (1 - f), 10, h * f + 6, {fill: color, rx: 4}) + t(x, y - 12, label, {size: 13, bold: true, anchor: 'middle'}) + t(x, y + h + 48, value, {size: 13, anchor: 'middle', color})
      ;
  };

  /* ---------- Mecânica ---------- */
  reg('t_134', 'Atrito: repouso ou deslizamento', (p, r) => {
    const F = +p.F, m = +p.mass, mu = +p.mu, N = m * g, lim = mu * N;
    const kin = num(K.M(cmp('t_134', {...p, F: lim + 1}), 'Atrito efetivo'), lim), slide = F > lim, fr = slide ? kin : F;
    const S = 110 / Math.max(100, N);
    let s = line(30, 300, 400, 300, {color: C.mu, w: 3}) + rect(150, 230, 110, 70, {fill: C.a, op: 0.28, stroke: C.a}) + t(205, 271, m + ' kg', {anchor: 'middle', bold: true});
    s += arrow(260, 262, 260 + F * S, 262, {color: C.o, w: 4}) + lab(266 + F * S, 256, 'F = ' + n(F) + ' N', C.o);
    s += arrow(150, 292, 150 - fr * S, 292, {color: C.r, w: 4}) + lab(Math.max(34, 146 - fr * S - 92), 318, 'atrito ' + n(fr) + ' N', C.r, {size: 12});
    s += arrow(205, 230, 205, 230 - N * S, {color: C.g, w: 3}) + lab(214, 232 - N * S * 0.6, 'N', C.g) + arrow(205, 300, 205, 300 + Math.min(80, N * S), {color: C.b, w: 3}) + lab(214, 330, 'P', C.b);
    const P = plot({x: [0, 100], y: [0, Math.max(lim, kin, 1) * 1.45], box: [450, 80, 270, 250], fns: [{f: x => x <= lim ? x : kin, color: C.r, samples: 300}], segs: [[0, lim, 100, lim, C.mu, '5 5']], pts: [{x: F, y: fr, color: slide ? C.o : C.g}], xl: 'força aplicada (N)', yl: 'atrito (N)', id: '134'});
    return title(slide ? 'Desliza: vale o atrito cinético' : 'Fica em repouso: o atrito estático equilibra F', `Limite estático μN = ${n(lim)} N · aceleração ${mv(r, 'Aceleração inicial')}`) + s + P.s +
      foot('Até o limite o atrito acompanha F; depois cai para o valor cinético e o bloco acelera.');
  });
  reg('t_140', 'Trabalho de uma força inclinada', p => {
    const F = +p.F, d = +p.d, th = +p.theta, W = F * d * Math.cos(deg(th)), L = 40 + F * 1.4, x0 = 170, y0 = 262;
    const fx = x0 + L * Math.cos(deg(th)), fy = y0 - L * Math.sin(deg(th)), dx = d / 10 * 430;
    let s = line(30, 300, 730, 300, {color: C.mu, w: 3}) + rect(120, 225, 100, 75, {fill: C.a, op: 0.28, stroke: C.a}) + rect(120 + dx, 225, 100, 75, {stroke: C.a, dash: '6 5', op: 0.7});
    s += arrow(x0, y0, fx, fy, {color: C.o, w: 4}) + lab(fx + 8, fy - 6, 'F = ' + F + ' N', C.o) + line(x0, y0, fx, y0, {color: C.o, dash: '5 4', w: 2}) + lab(fx, y0 + 22, 'F·cos θ = ' + n(F * Math.cos(deg(th))) + ' N', C.o, {size: 12, anchor: 'middle'});
    s += path(`M${x0 + 34} ${y0} A34 34 0 0 0 ${(x0 + 34 * Math.cos(deg(th))).toFixed(1)} ${(y0 - 34 * Math.sin(deg(th))).toFixed(1)}`, {color: C.mu, w: 1.5}) + t(x0 + 40, y0 - 12, th + '°', {size: 12, color: C.mu});
    if (dx > 2) s += arrow(170, 350, 170 + dx, 350, {color: C.g, w: 3}) + lab(170 + dx / 2, 372, 'd = ' + d + ' m', C.g, {anchor: 'middle'});
    const kind = Math.abs(W) < 1e-9 ? 'nulo (força perpendicular ao deslocamento ou d = 0)' : W > 0 ? 'motor (a força ajuda o movimento)' : 'resistente (a força se opõe ao movimento)';
    return title('W = F·d·cos θ = ' + n(W) + ' J', 'Trabalho ' + kind) + s + foot('Só a componente da força paralela ao deslocamento realiza trabalho.');
  });
  reg('t_141', 'Formas de energia mecânica', (p, r) => {
    const m = +p.mass, v = +p.v, h = +p.height, x = +p.x;
    const Kc = m * v * v / 2, Ug = m * g * h, Ue = num(K.M(r, 'Potencial elástica'), 50 * x * x);
    const y = 320 - h / 10 * 210;
    let s = line(30, 320, 400, 320, {color: C.mu, w: 3}) + line(150, 320, 150, y, {color: C.mu, dash: '4 4', w: 1.4}) + lab(158, (320 + y) / 2, 'h = ' + h + ' m', C.g, {size: 12});
    s += circ(150, y - 18, 18, {fill: C.a, op: 0.85}) + (v ? arrow(170, y - 18, 170 + v * 8, y - 18, {color: C.o, w: 3}) + lab(176 + v * 8, y - 24, 'v = ' + v + ' m/s', C.o, {size: 12}) : '');
    const comp = 120 - x * 80;
    s += line(260, 280, 260, 320, {w: 4}) + spring(260, 300, 260 + comp, 300, 8, 9, {color: C.p}) + rect(260 + comp, 284, 34, 32, {fill: C.p, op: 0.4, stroke: C.p}) + lab(262, 344, 'mola comprimida x = ' + x + ' m', C.p, {size: 12});
    return title('Energia mecânica = cinética + gravitacional + elástica', 'Total: ' + n(Kc + Ug + Ue) + ' J') + s +
      panel(430, 80, 300, 270) + bars([{label: 'Cinética', value: Kc, color: C.o}, {label: 'Gravit.', value: Ug, color: C.g}, {label: 'Elástica', value: Ue, color: C.p}], {box: [450, 110, 260, 200], unit: ' J', max: Math.max(Kc, Ug, Ue, 1) * 1.15});
  });
  reg('t_142', 'Queda com e sem dissipação', p => {
    const h0 = +p.h0, f = +p.fraction / 100, dd = +p.diss / 100, m = +p.mass, h = h0 * (1 - f);
    const drop = m * g * (h0 - h), Kc = drop * (1 - dd), U = m * g * h, Ed = drop * dd, v = Math.sqrt(2 * Kc / m);
    const tr = s => [60 + s * 300, 90 + 220 * (1 - Math.cos(s * Math.PI)) / 2];
    let d = ''; for (let i = 0; i <= 40; i++) {const [a, b] = tr(i / 40); d += (i ? 'L' : 'M') + a.toFixed(1) + ' ' + b.toFixed(1);}
    const [bx, by] = tr(f);
    let s = path(d, {color: C.mu, w: 4}) + circ(bx, by - 14, 14, {fill: C.a}) + t(48, 92, 'h₀ = ' + h0 + ' m', {size: 12, anchor: 'end', color: C.mu}) + t(bx + 20, by - 22, 'v = ' + n(v) + ' m/s', {size: 12, bold: true, color: C.o});
    return title('Energia que se transforma na descida', `${n(f * 100, 0)}% da altura percorrida · ${n(dd * 100, 0)}% da energia perdida vira calor/som`) + s +
      panel(420, 80, 310, 270) + bars([{label: 'Potencial', value: U, color: C.g}, {label: 'Cinética', value: Kc, color: C.o}, {label: 'Dissipada', value: Ed, color: C.r}], {box: [440, 110, 270, 200], unit: ' J', max: Math.max(m * g * h0, 1)}) +
      foot('Sem dissipação, toda a energia potencial perdida reaparece como cinética.');
  });
  reg('t_143', 'Rendimento e potência', p => {
    const E = +p.E, eta = +p.eta / 100, T = +p.t, hU = 150 * eta, hL = 150 - hU;
    let s = rect(60, 130, 220, 150, {fill: C.a, op: 0.35, rx: 4}) + lab(80, 210, 'Entrada ' + n(E) + ' J', C.a);
    s += rect(280, 120, 140, 170, {fill: C.s, stroke: C.ink, rx: 12}) + t(350, 210, 'máquina', {anchor: 'middle', bold: true});
    if (hU > 0.5) s += rect(420, 130, 280, hU, {fill: C.g, op: 0.45, rx: 4}) + lab(430, 130 + Math.max(hU / 2, 10) + 5, 'Útil ' + n(E * eta) + ' J', C.g);
    if (hL > 0.5) s += path(`M420 ${130 + hU} L520 ${130 + hU} Q600 ${130 + hU} 600 ${230 + hU} L600 380 L${600 - hL} 380 L${600 - hL} ${230 + hU} Q${600 - hL} ${130 + hU + hL} 520 ${130 + hU + hL} L420 ${130 + hU + hL}Z`, {fill: C.r, op: 0.3}) + lab(610, 360, 'Dissipada ' + n(E * (1 - eta)) + ' J', C.r);
    return title(`η = ${n(eta * 100, 0)}% · P útil = ${n(E * eta / T)} W`, `Energia útil em ${T} s dividida pelo tempo`) + s;
  });
  reg('t_144', 'Impulso e variação do momento', p => {
    const F = +p.F, dt = +p.t, m = +p.mass, v0 = +p.v0, I = F * dt, vf = v0 + I / m;
    const P = plot({x: [0, 3], y: [-110, 110], box: [70, 80, 330, 250], xl: 'tempo (s)', yl: 'força (N)', id: '144'});
    const poly = polyArea([[P.sx(0), P.sy(0)], [P.sx(0), P.sy(F)], [P.sx(dt), P.sy(F)], [P.sx(dt), P.sy(0)]], F >= 0 ? C.g : C.r, 0.35);
    const L = K.nline(460, 700, -20, 20, 240, [{v: clamp(v0, -20, 20), label: 'v₀', color: C.mu}, {v: clamp(vf, -20, 20), label: 'v', color: C.o}], {step: 5});
    return title('I = F·Δt = ' + n(I) + ' N·s = Δp', `v = v₀ + I/m = ${n(v0)} + ${n(I)}/${m} = ${n(vf)} m/s`) + P.s + poly + line(P.sx(0), P.sy(F), P.sx(dt), P.sy(F), {color: F >= 0 ? C.g : C.r, w: 3}) +
      t(P.sx(dt / 2 || 0.1), P.sy(F / 2) + 4, 'área = I', {size: 12, bold: true, anchor: 'middle'}) + panel(440, 150, 290, 140) + L.s + t(585, 180, 'velocidade (m/s)', {size: 12, anchor: 'middle', color: C.mu}) +
      foot('A área sob o gráfico F × t é o impulso: ele muda o momento p = m·v.');
  });
  reg('t_146', 'Densidade e pressão', p => {
    const m = +p.mass, V = +p.V, A = +p.A, rho = m / V * 1000, pr = m * g / (A * 1e-4), floats = rho < 1000, imm = clamp(rho / 1000, 0, 1);
    const side = 50 + V * 4, wy = 170, by = floats ? wy - side * (1 - imm) : 330 - side;
    let s = rect(60, 120, 320, 220, {stroke: C.ink, w: 2, rx: 4}) + rect(62, wy, 316, 168, {fill: C.b, op: 0.22, rx: 2}) + line(62, wy, 378, wy, {color: C.b, w: 1.5});
    s += rect(220 - side / 2, by, side, side, {fill: C.o, op: 0.55, stroke: C.o}) + t(220, by - 8, n(rho, 0) + ' kg/m³', {size: 12, bold: true, anchor: 'middle', color: C.o});
    const w = 40 + Math.sqrt(A) * 8;
    s += line(450, 330, 720, 330, {color: C.mu, w: 3}) + rect(585 - w / 2, 330 - 60, w, 60, {fill: C.a, op: 0.35, stroke: C.a}) + line(585 - w / 2, 333, 585 + w / 2, 333, {color: C.r, w: 6}) + t(585, 358, 'área A = ' + A + ' cm²', {size: 12, anchor: 'middle', color: C.r});
    s += arrow(585, 180, 585, 262, {color: C.b, w: 3}) + lab(595, 220, 'P = ' + n(m * g) + ' N', C.b, {size: 12}) + lab(585, 140, 'p = P/A = ' + n(pr, 0) + ' Pa', C.ink, {anchor: 'middle'});
    return title(floats ? 'Menos denso que a água: flutua' : 'Mais denso que a água: afunda', `ρ = m/V = ${n(rho, 0)} kg/m³ (água ≈ 1000)`) + s + foot('Mesma força sobre área menor gera pressão maior.');
  });
  reg('t_147', 'Vasos comunicantes com dois líquidos', p => {
    const r1 = +p.rho1, h1 = +p.h1, r2 = +p.rho2, h2 = r1 * h1 / r2, S = 210 / Math.max(h1, h2, 0.1), base = 320;
    const c1 = `hsl(210 70% ${clamp(70 - r1 / 40, 25, 60)}%)`, c2 = `hsl(30 80% ${clamp(70 - r2 / 40, 25, 60)}%)`;
    let s = path(`M200 80 L200 ${base + 40} Q200 370 240 370 L480 370 Q520 370 520 ${base + 40} L520 80 M260 80 L260 ${base} Q260 310 280 310 L440 310 Q460 310 460 ${base} L460 80`, {color: C.ink, w: 2.4});
    s += rect(202, base - h1 * S, 56, h1 * S + 48, {fill: c1, op: 0.7, rx: 0}) + rect(240, 312, 240, 56, {fill: c1, op: 0.7, rx: 0}) + rect(462, base, 56, 48, {fill: c1, op: 0.7, rx: 0});
    s += rect(462, base - h2 * S, 56, h2 * S, {fill: c2, op: 0.75, rx: 0}) + line(160, base, 560, base, {color: C.mu, dash: '6 5', w: 1.5}) + t(565, base + 4, 'mesmo nível: mesma pressão', {size: 11, color: C.mu});
    s += lab(190, base - h1 * S / 2, 'h₁ = ' + n(h1) + ' m', C.b, {anchor: 'end'}) + lab(530, base - h2 * S / 2, 'h₂ = ' + n(h2) + ' m', C.o);
    return title('ρ₁·h₁ = ρ₂·h₂', `${r1}·${n(h1)} = ${r2}·h₂ → h₂ = ${n(h2)} m · pressão no fundo ${n(r1 * g * h1, 0)} Pa`) + s + foot('O líquido menos denso precisa de uma coluna mais alta para equilibrar a pressão.');
  });

  /* ---------- Termologia ---------- */
  reg('t_150', 'Escalas termométricas', p => {
    const T = +p.T, dT = +p.delta, T2 = T + dT, fr = c => (c + 120) / 340;
    let s = '';
    [['Celsius', c => c, '°C', C.a, 170], ['Kelvin', c => c + 273.15, 'K', C.g, 380], ['Fahrenheit', c => 1.8 * c + 32, '°F', C.o, 590]].forEach(([nm, f, u, col, x]) => {
      s += thermo(x, 80, 240, fr(T), col, nm, n(f(T)) + ' ' + u + ' → ' + n(f(T2)) + ' ' + u);
      s += line(x - 22, 80 + 240 * (1 - clamp(fr(T2), 0, 1)), x + 22, 80 + 240 * (1 - clamp(fr(T2), 0, 1)), {color: C.r, w: 3}) + t(x + 28, 84 + 240 * (1 - clamp(fr(T2), 0, 1)), '+' + n(u === '°F' ? 1.8 * dT : dT), {size: 11, color: C.r});
    });
    return title('A mesma temperatura em três escalas', `Variação de ${dT} °C = ${dT} K = ${n(1.8 * dT)} °F`) + s;
  });
  reg('t_151', 'Dilatação térmica', (p, r) => {
    const L = +p.L, dT = +p.dT, al = {steel: 12, aluminum: 23, glass: 9}[p.material] || 12, dL = L * al * 1e-6 * dT * 1000;
    const w0 = 160 + L * 60, w1 = w0 + (Math.abs(dL) > 1e-9 ? Math.sign(dL) * 60 : 0);
    let s = rect(80, 140, w0, w0 * 0.35, {fill: C.mu, op: 0.25, stroke: C.mu}) + t(80, 130, 'antes: ' + L + ' m', {size: 12, color: C.mu});
    s += rect(80, 260, w1, w1 * 0.35, {fill: dT >= 0 ? C.r : C.b, op: 0.3, stroke: dT >= 0 ? C.r : C.b}) + t(80, 250, (dT >= 0 ? 'aquecido' : 'resfriado') + ' ΔT = ' + dT + ' K (variação ampliada)', {size: 12, color: dT >= 0 ? C.r : C.b});
    s += line(80 + w0, 120, 80 + w0, 380, {color: C.mu, dash: '4 4', w: 1.2});
    return title('ΔL = L₀·α·ΔT = ' + n(dL, 3) + ' mm', `α ≈ ${al}×10⁻⁶ /K · área ${mv(r, 'Variação aproximada da área de uma face')} · volume ${mv(r, 'Variação aproximada de volume')}`) + s +
      foot('A variação real é minúscula; o desenho exagera para mostrar o sentido da mudança.');
  });
  reg('t_152', 'Calor sensível e calor latente', (p, r) => {
    const ice = p.mode === 'ice', a = +p.amount, Q = num(K.M(r, 'Calor absorvido'), 0), Q100 = Math.max(num(K.M(cmp('t_152', {...p, amount: 100}), 'Calor absorvido'), 1), 1e-6);
    const P = plot({x: [0, 100], y: [0, Q100 * 1.1], box: [420, 80, 300, 250], fns: [{f: x => Q100 * x / 100, color: ice ? C.b : C.r}], pts: [{x: a, y: Q, label: n(Q) + ' kJ'}], xl: ice ? 'fração fundida (%)' : 'ΔT (°C)', yl: 'Q (kJ)', id: '152'});
    let s = K.beaker(110, 140, 200, 200, 0.75, C.b, {op: 0.25});
    if (ice) {const cubes = Math.round((1 - a / 100) * 9); for (let i = 0; i < cubes; i++) s += rect(130 + (i % 3) * 55, 190 + Math.floor(i / 3) * 45, 40, 36, {fill: '#e0f2fe', stroke: C.b, rx: 5});}
    else s += t(210, 250, '+' + a + ' °C', {size: 22, bold: true, anchor: 'middle', color: C.r});
    s += path('M170 380 Q180 360 175 350 Q195 362 190 380 M210 380 Q222 356 215 345 Q238 360 230 380', {color: C.o, w: 2.5});
    return title(ice ? 'Fusão: Q = m·L (a temperatura fica em 0 °C)' : 'Aquecimento: Q = m·c·ΔT', `Massa ${p.mass} kg · calor absorvido ${n(Q)} kJ`) + s + P.s;
  });
  reg('t_153', 'Curva de aquecimento da água', (p, r) => {
    const m = +p.mass, Q = +p.Q, s0 = 2.1 * 20 * m, s1 = 334 * m, s2 = 418 * m, s3 = 2260 * m;
    const T = q => q <= s0 ? -20 + q / (2.1 * m) : (q -= s0) <= s1 ? 0 : (q -= s1) <= s2 ? q / (4.18 * m) : (q -= s2) <= s3 ? 100 : 100 + (q - s3) / (2 * m);
    const P = plot({x: [0, 1500], y: [-30, 130], box: [80, 75, 620, 280], fns: [{f: T, color: C.a, samples: 500}], pts: [{x: Q, y: T(Q), label: n(T(Q), 1) + ' °C'}], xl: 'calor fornecido Q (kJ)', yl: 'T (°C)', id: '153'});
    let s = '';
    [[0, s0, 'gelo'], [s0, s0 + s1, 'fusão'], [s0 + s1, s0 + s1 + s2, 'água'], [s0 + s1 + s2, s0 + s1 + s2 + s3, 'ebulição']].forEach(([a, b, nm]) => {if (a < 1500) s += t(P.sx((a + Math.min(b, 1500)) / 2), 372, nm, {size: 11, anchor: 'middle', color: C.mu});});
    return title('Patamares: o calor muda o estado, não a temperatura', `${m} kg de gelo a −20 °C · estado: ${mv(r, 'Estado')}`) + P.s + s;
  });
  reg('t_154', 'Condução e radiação', (p, r) => {
    const rad = p.mode === 'radiation', T = +p.T, A = +p.A, k = +p.material, heat = clamp((T - 20) / 180, 0, 1);
    let s = '';
    if (!rad) {
      const th = 30 + A * 30;
      s += rect(80, 100, 150, 240, {fill: `hsl(10 80% ${70 - heat * 25}%)`, op: 0.7}) + lab(155, 225, T + ' °C', C.ink, {anchor: 'middle'}) + rect(530, 100, 150, 240, {fill: '#bfdbfe', op: 0.7}) + lab(605, 225, '20 °C', C.ink, {anchor: 'middle'});
      s += rect(230, 220 - th * 1.6, 300, th * 3.2, {fill: C.mu, op: 0.35, stroke: C.mu}) + t(380, 210 - th * 1.6, 'placa: k = ' + k + ', A = ' + A + ' m²', {size: 12, anchor: 'middle', color: C.mu});
      for (let i = 0; i < 3; i++) s += arrow(260, 190 + i * 30, 500, 190 + i * 30, {color: C.r, w: 2 + heat * 4, op: 0.8});
    } else {
      const R = 40 + A * 30;
      s += circ(380, 220, R, {fill: `hsl(10 85% ${72 - heat * 28}%)`, stroke: C.r}) + lab(380, 226, T + ' °C', C.ink, {anchor: 'middle'});
      for (let i = 0; i < 8; i++) {const a = i * Math.PI / 4, x1 = 380 + (R + 10) * Math.cos(a), y1 = 220 + (R + 10) * Math.sin(a), x2 = 380 + (R + 50 + heat * 50) * Math.cos(a), y2 = 220 + (R + 50 + heat * 50) * Math.sin(a); s += arrow(x1, y1, x2, y2, {color: C.o, w: 2.5, dash: '6 4'});}
      s += t(380, 395, 'ambiente a 20 °C', {size: 12, anchor: 'middle', color: C.mu});
    }
    return title(rad ? 'Radiação: P = εσA(T⁴ − T_amb⁴)' : 'Condução: P = k·A·ΔT/L', 'Taxa líquida: ' + mv(r, 'Taxa líquida de transferência')) + s;
  });
  reg('t_155', 'Transformações gasosas no diagrama p × V', p => {
    const mode = p.mode, T1 = +p.T1, V1 = +p.V1, k = +p.ratio, nR = 8.314, p1 = nR * T1 / V1;
    let V2 = V1, p2 = p1, W = 0;
    if (mode === 'isobar') {V2 = k * V1; W = p1 * (V2 - V1);} else if (mode === 'isochor') {p2 = k * p1;} else {V2 = k * V1; p2 = nR * T1 / V2; W = nR * T1 * Math.log(V2 / V1);}
    const ymax = Math.max(p1, p2, 1) * 1.3;
    const P = plot({x: [0, 65], y: [0, ymax], box: [80, 75, 620, 280], fns: [{f: v => nR * T1 / v, color: C.mu, dash: '5 5', domain: [1, 65]}], xl: 'V (L)', yl: 'p (kPa)', id: '155'});
    let pts = [], curve = '';
    if (mode === 'isotherm') {for (let i = 0; i <= 40; i++) {const v = V1 + (V2 - V1) * i / 40; pts.push([P.sx(v), P.sy(nR * T1 / v)]);}}
    else pts = [[P.sx(V1), P.sy(p1)], [P.sx(V2), P.sy(p2)]];
    curve = path('M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L'), {color: C.a, w: 3.4});
    const area = mode === 'isochor' ? '' : polyArea([...pts, [P.sx(V2), P.sy(0)], [P.sx(V1), P.sy(0)]], C.g, 0.25);
    const nm = {isotherm: 'Isotérmica (T constante)', isobar: 'Isobárica (p constante)', isochor: 'Isocórica (V constante)'}[mode] || 'Isotérmica';
    return title(nm, `De (${n(V1)} L; ${n(p1)} kPa) para (${n(V2)} L; ${n(p2)} kPa) · trabalho do gás ${n(W)} J`) + P.s + area + curve +
      circ(P.sx(V1), P.sy(p1), 6, {fill: C.a}) + circ(P.sx(V2), P.sy(p2), 7, {fill: C.o}) + t(P.sx(V1) + 8, P.sy(p1) - 10, '1', {bold: true}) + t(P.sx(V2) + 8, P.sy(p2) - 10, '2', {bold: true}) +
      foot('A área sob a curva no diagrama p × V é o trabalho realizado pelo gás. Linha tracejada: isoterma de T₁.');
  });
  reg('t_156', 'Primeira lei e ciclo de Carnot', p => {
    if (p.mode === 'carnot') {
      const Th = +p.hot, Tc = +p.cold, Q = +p.Q, eta = Math.max(0, 1 - Tc / Th), W = Q * eta, Qc = Q - W;
      let s = rect(230, 70, 300, 50, {fill: C.r, op: 0.3, stroke: C.r}) + lab(380, 100, 'Fonte quente ' + Th + ' K', C.ink, {anchor: 'middle'}) + rect(230, 320, 300, 50, {fill: C.b, op: 0.3, stroke: C.b}) + lab(380, 350, 'Fonte fria ' + Tc + ' K', C.ink, {anchor: 'middle'});
      s += circ(380, 220, 50, {fill: C.s, stroke: C.ink}) + t(380, 225, 'motor', {anchor: 'middle', bold: true});
      s += arrow(380, 122, 380, 168, {color: C.r, w: 3 + Q / 150}) + lab(395, 150, 'Q_q = ' + n(Q) + ' J', C.r) + arrow(380, 272, 380, 316, {color: C.b, w: 3 + Qc / 150}) + lab(395, 300, 'Q_f = ' + n(Qc) + ' J', C.b) + arrow(432, 220, 560, 220, {color: C.g, w: 3 + W / 150}) + lab(570, 225, 'W = ' + n(W) + ' J', C.g);
      return title('Carnot: η = 1 − T_f/T_q = ' + n(eta * 100, 1) + '%', 'Nenhum motor entre essas fontes pode render mais que isso') + s;
    }
    const Q = +p.Q, W = +p.W, dU = Q - W;
    let s = rect(260, 130, 240, 180, {fill: C.a, op: 0.12, stroke: C.a, rx: 14}) + lab(380, 160, 'sistema (gás)', C.a, {anchor: 'middle'});
    s += bars([{label: 'ΔU', value: dU, color: dU >= 0 ? C.p : C.b}], {box: [330, 180, 100, 100], max: 1000, unit: ' J'});
    s += arrow(80, 220, 255, 220, {color: C.r, w: 3 + Math.abs(Q) / 120}) + lab(90, 205, 'Q = ' + n(Q) + ' J entra', C.r);
    s += W >= 0 ? arrow(505, 220, 690, 220, {color: C.g, w: 3 + Math.abs(W) / 120}) + lab(520, 205, 'W = ' + n(W) + ' J sai', C.g) : arrow(690, 220, 505, 220, {color: C.g, w: 3 + Math.abs(W) / 120}) + lab(520, 205, 'W = ' + n(W) + ' J (recebido)', C.g);
    return title('ΔU = Q − W = ' + n(dU) + ' J', dU > 0 ? 'A energia interna aumenta: o gás esquenta' : dU < 0 ? 'A energia interna diminui: o gás esfria' : 'Energia interna constante') + s +
      foot('Calor que entra e não vira trabalho fica guardado como energia interna.');
  });

  /* ---------- Óptica e ondas ---------- */
  reg('t_162', 'Miopia e lupa', (p, r) => {
    if (p.mode === 'magnifier') {
      const f = +p.f, Mg = 25 / f, fx = 380 - f * 12;
      let s = line(60, 220, 720, 220, {color: C.mu, w: 1.2}) + path('M380 110 Q400 220 380 330 Q360 220 380 110', {fill: C.c, op: 0.25}) + path('M380 110 Q400 220 380 330 Q360 220 380 110', {color: C.c});
      s += arrow(fx, 220, fx, 170, {color: C.o, w: 3}) + t(fx, 160, 'objeto no foco', {size: 12, anchor: 'middle', color: C.o}) + circ(fx, 220, 4, {fill: C.ink}) + t(fx, 240, 'F', {size: 12, anchor: 'middle'});
      const sl = 50 / (380 - fx);
      s += line(fx, 170, 380, 170, {color: C.y, w: 2}) + line(380, 170, 640, 170 + sl * 260, {color: C.y, w: 2}) + line(fx, 170, 640, 170 + sl * (640 - fx), {color: C.y, w: 2, op: 0.7}) + t(520, 140, 'raios saem paralelos', {size: 11, color: C.y});
      s += path('M640 190 Q680 220 640 250', {color: C.ink, w: 2}) + t(660, 280, 'olho relaxado', {size: 12, anchor: 'middle', color: C.mu});
      return title('Lupa: M ≈ 25 cm / f = ' + n(Mg, 1) + '×', `f = ${f} cm; com o objeto no foco os raios saem paralelos`) + s;
    }
    const R = +p.R, Dp = -100 / R;
    let s = path('M560 150 Q660 150 680 220 Q660 290 560 290 Q520 220 560 150', {fill: C.s, stroke: C.ink}) + circ(675, 220, 6, {fill: C.ink}) + t(620, 320, 'olho míope', {size: 12, anchor: 'middle', color: C.mu});
    s += path('M440 140 Q425 220 440 300 L460 300 Q475 220 460 140Z', {fill: C.c, op: 0.3}) + t(450, 130, 'lente divergente', {size: 12, anchor: 'middle', color: C.c});
    const fp = 440 - clamp(R, 25, 500) * 0.7;
    for (const y of [180, 260]) s += line(60, y, 450, y, {color: C.y, w: 2}) + line(450, y, 600, y + (y - 220) * 150 / (450 - fp), {color: C.y, w: 2}) + line(fp, 220, 450, y, {color: C.y, w: 1.2, dash: '5 5'});
    s += circ(fp, 220, 5, {fill: C.r}) + t(fp, 245, 'ponto remoto ' + R + ' cm', {size: 12, anchor: 'middle', color: C.r});
    return title('Correção da miopia: D = −1/R = ' + n(Dp, 2) + ' di', 'A lente faz a luz de longe parecer vir do ponto remoto · f = ' + mv(r, 'Distância focal da correção')) + s;
  });
  reg('t_163', 'Onda progressiva', p => {
    const A = +p.A, lam = +p.lambda, f = +p.freq, T = +p.t, y = x => A * Math.sin(2 * Math.PI * (x / lam - f * T));
    const xc = lam * ((((0.25 + f * T) % 1) + 1) % 1);
    const P = plot({x: [0, 10], y: [-2.3, 2.3], box: [80, 80, 620, 270], fns: [{f: y, color: C.a, samples: 400}], pts: [{x: 0, y: y(0), color: C.o, label: 'x = 0'}], xl: 'x (m)', yl: 'y (m)', id: '163'});
    let s = '';
    if (xc + lam <= 10) s += line(P.sx(xc), P.sy(A) - 12, P.sx(xc + lam), P.sy(A) - 12, {color: C.g, w: 2}) + t(P.sx(xc + lam / 2), P.sy(A) - 18, 'λ = ' + lam + ' m', {size: 12, bold: true, anchor: 'middle', color: C.g});
    if (xc <= 10) s += arrow(P.sx(xc), P.sy(0), P.sx(xc), P.sy(A), {color: C.p, w: 2}) + t(P.sx(xc) + 6, P.sy(A / 2), 'A', {size: 12, bold: true, color: C.p});
    return title('y = A·sen[2π(x/λ − f·t)]', `v = λ·f = ${n(lam * f)} m/s · período ${n(1 / f)} s · t = ${n(T)} s`) + P.s + s;
  });
  reg('t_164', 'Superposição e reflexão', (p, r) => {
    const ph = deg(+p.phase), A = +p.A, Y = 2 * A + 0.4;
    const P = plot({x: [0, 4 * Math.PI], y: [-Y, Y], box: [70, 75, 420, 280], fns: [{f: x => A * Math.sin(x), color: C.a, w: 1.6, dash: '6 4', label: 'onda 1'}, {f: x => A * Math.sin(x + ph), color: C.o, w: 1.6, dash: '6 4', label: 'onda 2'}, {f: x => A * Math.sin(x) + A * Math.sin(x + ph), color: C.g, w: 3.2, label: 'soma'}], id: '164'});
    const inv = p.reflection !== 'free';
    let s = panel(520, 75, 210, 280) + line(700, 95, 700, 335, {w: 4}) + t(625, 100, inv ? 'extremidade fixa' : 'extremidade livre', {size: 12, anchor: 'middle', bold: true});
    s += line(540, 175, 690, 175, {color: C.mu, w: 1}) + path('M560 175 Q590 130 620 175', {color: C.a, w: 3}) + arrow(630, 160, 670, 160, {color: C.a, w: 2}) + t(545, 150, 'chega', {size: 11, color: C.mu});
    s += line(540, 285, 690, 285, {color: C.mu, w: 1}) + path(inv ? 'M600 285 Q630 330 660 285' : 'M600 285 Q630 240 660 285', {color: C.o, w: 3}) + arrow(590, 265, 550, 265, {color: C.o, w: 2}) + t(545, 315, 'volta', {size: 11, color: C.mu});
    return title('Amplitude resultante 2A·|cos(Δφ/2)| = ' + n(2 * A * Math.abs(Math.cos(ph / 2))), `Defasagem ${p.phase}° · 1º mínimo de difração em ${mv(r, 'Ângulo do primeiro mínimo')}`) + P.s + s;
  });
  reg('t_165', 'Som: timbre e nível sonoro', p => {
    const f = +p.freq, L = +p.level, h = +p.harm, T = 1000 / f;
    const P = plot({x: [0, 2.5 * T], y: [-2.2, 2.2], box: [70, 80, 420, 260], fns: [{f: x => Math.sin(2 * Math.PI * x / T), color: C.mu, dash: '5 4', w: 1.4, label: 'fundamental'}, {f: x => Math.sin(2 * Math.PI * x / T) + h * Math.sin(4 * Math.PI * x / T), color: C.a, label: 'sinal'}], xl: 'tempo (ms)', id: '165'});
    const yL = v => 350 - v / 120 * 270;
    let s = rect(590, 80, 30, 270, {fill: C.s, stroke: C.line}) + rect(590, yL(L), 30, 350 - yL(L), {fill: L > 85 ? C.r : L > 65 ? C.y : C.g, op: 0.75});
    [[30, 'sussurro'], [60, 'conversa'], [85, 'trânsito'], [110, 'show']].forEach(([v, nm]) => {s += line(585, yL(v), 625, yL(v), {color: C.mu, w: 1}) + t(632, yL(v) + 4, v + ' dB ' + nm, {size: 11, color: C.mu});});
    s += lab(605, yL(L) - 8, L + ' dB', C.ink, {anchor: 'middle'});
    return title(`f = ${f} Hz · β = ${L} dB`, `O 2º harmônico (${2 * f} Hz) com peso ${h} muda o timbre, não a altura`) + P.s + s + foot('Cada +10 dB multiplica a intensidade por 10.');
  });
  reg('t_166', 'Efeito Doppler', p => {
    const f = +p.freq, vs = +p.vs, vo = +p.vo, v = 343, fo = f * (v + vo) / (v - vs);
    let s = '';
    for (let k = 6; k >= 1; k--) {const R = 170 * k / 6, x = 330 - R * vs / v; s += circ(x, 220, R, {stroke: C.a, w: 1.8, op: 0.25 + 0.1 * (6 - k)});}
    s += circ(330, 220, 12, {fill: C.o}) + (vs ? arrow(330, 220, 330 + vs * 1.1, 220, {color: C.o, w: 3}) : '') + t(330, 252, 'fonte', {size: 12, anchor: 'middle', color: C.o});
    s += circ(660, 220, 12, {fill: C.g}) + (vo ? arrow(660, 220, 660 - vo * 1.4, 220, {color: C.g, w: 3}) : '') + t(660, 252, 'observador', {size: 12, anchor: 'middle', color: C.g});
    return title(`f′ = f·(v + v_o)/(v − v_s) = ${n(fo, 1)} Hz`, `Fonte a ${vs} m/s, observador a ${vo} m/s (positivo = aproximando) · v_som = 343 m/s`) + s +
      foot(fo > f ? 'Frentes de onda comprimidas: o observador ouve um som mais agudo.' : fo < f ? 'Frentes de onda espaçadas: o som fica mais grave.' : 'Sem movimento relativo: mesma frequência.');
  });
  reg('t_167', 'Ondas estacionárias em cordas e tubos', (p, r) => {
    const kind = p.kind, m = +p.mode, x0 = 110, x1 = 650, Ln = x1 - x0;
    const k = kind === 'closed' ? (2 * m - 1) / 2 : m, shape = kind === 'string' ? x => Math.sin(k * Math.PI * x) : x => Math.cos(k * Math.PI * x);
    let s = '';
    if (kind === 'string') s += line(x0, 140, x0, 300, {w: 4}) + line(x1, 140, x1, 300, {w: 4});
    else s += line(x0, 150, x1, 150, {w: 3}) + line(x0, 290, x1, 290, {w: 3}) + (kind === 'closed' ? line(x1, 150, x1, 290, {w: 5}) : '');
    for (const sg of [1, -1, 0.5, -0.5]) {let d = ''; for (let i = 0; i <= 200; i++) {const x = i / 200; d += (i ? 'L' : 'M') + (x0 + x * Ln).toFixed(1) + ' ' + (220 - sg * 55 * shape(x)).toFixed(1);} s += path(d, {color: Math.abs(sg) === 1 ? C.a : C.a, w: Math.abs(sg) === 1 ? 3 : 1.4, op: Math.abs(sg) === 1 ? 1 : 0.45});}
    for (let i = 0; i <= 400; i++) {const x = i / 400, y = shape(x), y2 = shape((i + 1) / 400); if (Math.abs(y) < 1e-9 || (i < 400 && y * y2 < 0)) s += circ(x0 + x * Ln, 220, 5, {fill: C.r});}
    const nm = {string: 'Corda presa nas duas pontas', open: 'Tubo aberto nas duas pontas', closed: 'Tubo aberto em uma ponta e fechado na outra'}[kind] || '';
    return title(nm, `Frequência ${mv(r, 'Frequência do modo')} · λ = ${mv(r, 'Comprimento de onda')} · L = ${p.L} m`) + s + foot('Pontos vermelhos: nós (não vibram). Nas extremidades abertas há ventres.');
  });

  /* ---------- Eletricidade ---------- */
  reg('t_169', 'Campo elétrico entre duas cargas', p => {
    const q1 = +p.q1, q2 = +p.q2, d = +p.d, fr = +p.frac / 100, k = 8.99e9, x0 = 130, x1 = 630, E = x => k * q1 * 1e-6 / (x * x) - k * q2 * 1e-6 / ((d - x) ** 2), E0 = k * 2e-6 / ((d / 2) ** 2);
    let s = line(x0, 220, x1, 220, {color: C.line, w: 1.4});
    for (let i = 1; i < 12; i++) {const x = d * i / 12, e = E(x), L = 34 * Math.tanh(Math.abs(e) / E0), px = x0 + (x1 - x0) * i / 12; if (L > 2) s += arrow(px - Math.sign(e) * L / 2, 300, px + Math.sign(e) * L / 2, 300, {color: C.mu, w: 1.6, head: 7});}
    const xp = d * fr, ep = E(xp), px = x0 + (x1 - x0) * fr, e1 = k * q1 * 1e-6 / (xp * xp), e2 = -k * q2 * 1e-6 / ((d - xp) ** 2), sc = v => 90 * Math.tanh(Math.abs(v) / E0) * Math.sign(v);
    s += arrow(px, 180, px + sc(e1), 180, {color: sgn(q1), w: 2.5}) + arrow(px, 160, px + sc(e2), 160, {color: sgn(q2), w: 2.5}) + arrow(px, 220, px + sc(ep), 220, {color: C.g, w: 4.5}) + circ(px, 220, 6, {fill: C.g}) + t(px, 250, 'P', {bold: true, anchor: 'middle'});
    for (const [x, q] of [[x0, q1], [x1, q2]]) s += circ(x, 220, 22, {fill: sgn(q), op: 0.85}) + t(x, 227, (q > 0 ? '+' : q < 0 ? '−' : '') + Math.abs(q), {size: 15, bold: true, anchor: 'middle', color: '#fff'});
    return title('E_resultante em P = ' + sci(ep) + ' N/C', `P a ${n(xp)} m da carga 1 · positivo aponta para a direita`) + s + foot('Setas finas: campo ao longo da linha. Em P: contribuição de cada carga e a soma (verde).');
  });
  reg('t_170', 'Potencial e trabalho da força elétrica', p => {
    const VA = +p.VA, VB = +p.VB, q = +p.q, W = q * (VA - VB), col = V => `hsl(${V >= 0 ? 0 : 220} 70% ${clamp(85 - Math.abs(V) / 3, 45, 90)}%)`;
    let s = '';
    for (let i = 0; i <= 6; i++) {const V = VA + (VB - VA) * i / 6, x = 180 + i * 70; s += line(x, 100, x, 330, {color: col(V), w: i % 6 ? 2 : 4, dash: i % 6 ? '6 5' : undefined});}
    s += lab(180, 90, 'V_A = ' + VA + ' V', C.ink, {anchor: 'middle'}) + lab(600, 90, 'V_B = ' + VB + ' V', C.ink, {anchor: 'middle'});
    s += circ(180, 215, 14, {fill: sgn(q)}) + t(180, 220, q > 0 ? '+' : q < 0 ? '−' : '0', {size: 14, bold: true, color: '#fff', anchor: 'middle'}) + arrow(200, 215, 580, 215, {color: C.o, w: 2.5, dash: '8 5'}) + circ(600, 215, 14, {stroke: sgn(q), w: 2});
    return title('W = q·(V_A − V_B) = ' + n(W) + ' μJ', `q = ${q} μC · ΔU = ${n(-W)} μJ`) + s +
      foot(W > 0 ? 'Trabalho positivo: o campo empurra a carga nesse sentido e a energia potencial cai.' : W < 0 ? 'Trabalho negativo: um agente externo precisa empurrar a carga.' : 'Sem diferença de potencial efetiva: trabalho nulo.');
  });
  reg('t_172', 'Resistência de um fio', (p, r) => {
    const U = +p.U, L = +p.L, A = +p.A, cu = p.mat !== 'nichrome', rho = cu ? 1.68e-8 : 1.1e-6, R = rho * L / (A * 1e-6), I = R ? U / R : 0;
    const w = 120 + L * 4.6, h = 6 + A * 12;
    let s = path(`M120 300 L120 340 L${120 + w} 340 L${120 + w} 300`, {color: C.mu, w: 2}) + K.battery(120 + w / 2, 340, {label: U + ' V'});
    s += rect(120, 220 - h / 2, w, h, {fill: cu ? '#c2410c' : '#71717a', op: 0.75, rx: h / 2}) + line(120, 220, 120, 300, {color: C.mu}) + line(120 + w, 220, 120 + w, 300, {color: C.mu});
    s += line(120, 180, 120 + w, 180, {color: C.g, w: 1.5}) + t(120 + w / 2, 172, 'L = ' + L + ' m', {size: 12, anchor: 'middle', color: C.g}) + t(120 + w + 16, 224, 'A = ' + A + ' mm²', {size: 12, color: C.p});
    if (I > 0) s += arrow(150, 108, 260, 108, {color: C.o, w: 3}) + lab(270, 113, 'I = ' + n(I) + ' A', C.o);
    return title('R = ρ·L/A = ' + sci(R) + ' Ω', `${cu ? 'Cobre' : 'Nicromo'} · potência ${mv(r, 'Potência dissipada')}`) + s + foot('Fio mais longo ou mais fino tem mais resistência; o material define ρ.');
  });
  reg('t_174', 'Gerador, receptor e resistor', p => {
    const Eg = +p.Eg, Er = +p.Er, R = +p.R, ri = +p.ri, I = Math.max(0, (Eg - Er) / (R + ri));
    let s = path('M120 120 L640 120 L640 320 L120 320Z', {color: C.mu, w: 2.2}) + rect(100, 190, 40, 70, {fill: 'var(--v-paper)', rx: 0}) + K.battery(120, 225, {label: ''}) + t(80, 230, 'ε = ' + Eg + ' V', {size: 12, anchor: 'end', bold: true});
    s += rect(330, 108, 110, 24, {fill: 'var(--v-paper)', rx: 0}) + K.resistor(330, 120, 440, 120) + t(385, 100, 'R = ' + R + ' Ω', {size: 12, anchor: 'middle', bold: true});
    s += rect(620, 190, 40, 70, {fill: 'var(--v-paper)', rx: 0}) + circ(640, 225, 26, {fill: C.s, stroke: C.ink}) + t(640, 231, 'M', {size: 16, bold: true, anchor: 'middle'}) + t(676, 230, "ε' = " + Er + ' V', {size: 12, bold: true});
    s += t(120, 290, 'r = ' + ri + ' Ω', {size: 11, color: C.mu, anchor: 'middle'}) + (I > 0 ? arrow(200, 120, 280, 120, {color: C.o, w: 3}) + lab(200, 148, 'I = ' + n(I) + ' A', C.o) : '');
    return title('I = (ε − ε′)/(R + r) = ' + n(I) + ' A', 'O gerador fornece energia; o receptor (motor) converte; os resistores dissipam') + s +
      bars([{label: 'Gerador', value: Eg * I, color: C.g}, {label: 'Receptor', value: Er * I, color: C.a}, {label: 'Dissipada', value: (R + ri) * I * I, color: C.r}], {box: [200, 200, 360, 80], unit: ' W', max: Math.max(Eg * I, 1)});
  });
  reg('t_175', 'Análise nodal', (p, r) => {
    const V1 = +p.V1, V2 = +p.V2, R1 = +p.R1, R2 = +p.R2, Vn = (V1 / R1 + V2 / R2) / (1 / R1 + 1 / R2 + 1 / 10), I1 = (V1 - Vn) / R1, I2 = (V2 - Vn) / R2, I3 = Vn / 10;
    let s = path('M120 320 L120 130 L380 130 M640 320 L640 130 L380 130 M380 130 L380 320 M100 320 L660 320', {color: C.mu, w: 2.2});
    s += rect(100, 190, 40, 70, {fill: 'var(--v-paper)', rx: 0}) + K.battery(120, 225) + t(90, 230, 'V₁ = ' + V1 + ' V', {size: 12, anchor: 'end', bold: true});
    s += rect(620, 190, 40, 70, {fill: 'var(--v-paper)', rx: 0}) + K.battery(640, 225) + t(670, 230, 'V₂ = ' + V2 + ' V', {size: 12, bold: true});
    s += rect(190, 118, 120, 24, {fill: 'var(--v-paper)', rx: 0}) + K.resistor(190, 130, 310, 130) + t(250, 108, 'R₁ = ' + R1 + ' Ω', {size: 12, anchor: 'middle'});
    s += rect(450, 118, 120, 24, {fill: 'var(--v-paper)', rx: 0}) + K.resistor(450, 130, 570, 130) + t(510, 108, 'R₂ = ' + R2 + ' Ω', {size: 12, anchor: 'middle'});
    s += rect(368, 190, 24, 90, {fill: 'var(--v-paper)', rx: 0}) + K.resistor(380, 180, 380, 290) + t(396, 240, '10 Ω', {size: 12});
    s += circ(380, 130, 8, {fill: C.o}) + lab(380, 104, 'V_n = ' + n(Vn) + ' V', C.o, {anchor: 'middle'});
    const ia = (x1, x2, y, I, label) => Math.abs(I) < 1e-9 ? t((x1 + x2) / 2, y + 22, label + ' = 0', {size: 11, anchor: 'middle', color: C.mu}) : arrow(I > 0 ? x1 : x2, y, I > 0 ? x2 : x1, y, {color: C.g, w: 2.5}) + t((x1 + x2) / 2, y + 22, label + ' = ' + n(Math.abs(I), 3) + ' A', {size: 11, anchor: 'middle', color: C.g});
    s += ia(150, 185, 160, I1, 'I₁') + ia(610, 575, 160, I2, 'I₂') + (I3 ? arrow(410, I3 > 0 ? 160 : 290, 410, I3 > 0 ? 290 : 160, {color: C.g, w: 2.5}) : '') + t(420, 300, 'I₃ = ' + n(I3, 3) + ' A', {size: 11, color: C.g});
    return title('Lei dos nós: I₁ + I₂ = I₃', `Potencial do nó ${mv(r, 'Potencial do nó', n(Vn) + ' V')}`) + s;
  });
  reg('t_176', 'Consumo de energia elétrica', p => {
    const P = +p.P, h = +p.hours, dd = +p.days, tf = +p.tariff, Ed = P * h / 1000, E = Ed * dd;
    let s = '';
    for (let i = 0; i < 30; i++) {const x = 80 + (i % 10) * 46, y = 100 + Math.floor(i / 10) * 60; s += rect(x, y, 40, 50, {fill: i < dd ? C.y : C.s, op: i < dd ? 0.55 : 1, stroke: C.line}) + t(x + 20, y + 30, String(i + 1), {size: 12, anchor: 'middle', color: i < dd ? C.ink : C.mu});}
    s += panel(560, 100, 170, 170) + t(645, 135, 'Energia', {size: 12, anchor: 'middle', color: C.mu}) + t(645, 165, n(E) + ' kWh', {size: 20, bold: true, anchor: 'middle'}) + t(645, 205, 'Custo', {size: 12, anchor: 'middle', color: C.mu}) + t(645, 237, 'R$ ' + n(E * tf), {size: 20, bold: true, anchor: 'middle', color: C.g});
    return title('E = P·t = ' + n(Ed) + ' kWh por dia', `${P} W ligados ${h} h por dia, durante ${dd} dias · tarifa R$ ${n(tf)}/kWh`) + s + foot('1 kWh = 3,6 MJ. Em ' + dd + ' dias: ' + n(E * 3.6) + ' MJ.');
  });
  reg('t_178', 'Força magnética', (p, r) => {
    const wire = p.mode === 'wire', th = deg(+p.theta), B = +p.B, F = Math.sin(th);
    let s = '';
    for (let i = 0; i < 5; i++) s += arrow(80, 110 + i * 55, 700, 110 + i * 55, {color: C.b, w: 1.4, op: 0.5, head: 8});
    s += t(705, 100, 'B = ' + B + ' T', {size: 12, anchor: 'end', color: C.b, bold: true});
    const L = 150, cx = 300, cy = 220, ex = cx + L * Math.cos(th), ey = cy - L * Math.sin(th);
    if (wire) s += line(cx - (ex - cx), cy - (ey - cy), ex, ey, {color: C.o, w: 6, op: 0.6});
    s += arrow(cx, cy, ex, ey, {color: C.o, w: 4}) + lab(ex + 8, ey - 8, wire ? 'I = ' + p.rate + ' A' : 'v', C.o);
    s += path(`M${cx + 40} ${cy} A40 40 0 0 0 ${(cx + 40 * Math.cos(th)).toFixed(1)} ${(cy - 40 * Math.sin(th)).toFixed(1)}`, {color: C.mu, w: 1.5}) + t(cx + 46, cy - 14, p.theta + '°', {size: 12, color: C.mu});
    const Rr = 12 + 20 * F;
    s += F > 1e-6 ? circ(560, 250, Rr, {fill: C.s, stroke: C.r, w: 3}) + line(560 - Rr * 0.6, 250 - Rr * 0.6, 560 + Rr * 0.6, 250 + Rr * 0.6, {color: C.r, w: 3}) + line(560 - Rr * 0.6, 250 + Rr * 0.6, 560 + Rr * 0.6, 250 - Rr * 0.6, {color: C.r, w: 3}) + lab(560, 300, 'F entra no plano', C.r, {anchor: 'middle'}) : lab(560, 255, 'F = 0 (paralelo a B)', C.r, {anchor: 'middle'});
    if (!wire) s += circ(cx, cy, 10, {fill: C.r}) + t(cx, cy + 5, '+', {color: '#fff', bold: true, anchor: 'middle'});
    return title(wire ? 'F = I·L·B·sen θ' : 'F = |q|·v·B·sen θ', 'Módulo: ' + mv(r, 'Módulo da força')) + s + foot('Regra da mão direita: a força é perpendicular a B e ao movimento; máxima em 90°, nula em 0° e 180°.');
  });
  reg('t_179', 'Campo magnético de correntes', (p, r) => {
    const mode = p.mode, R = +p.radius;
    let s = '';
    if (mode === 'loop') {
      s += path('M300 220 A80 140 0 1 1 300.1 220', {color: C.o, w: 6, op: 0.75}) + arrow(240, 220, 560, 220, {color: C.b, w: 4}) + lab(570, 225, 'B', C.b) + arrow(300, 90, 330, 84, {color: C.o, w: 3}) + t(300, 70, 'I = ' + p.I + ' A', {size: 12, bold: true, color: C.o}) + t(300, 390, 'raio ' + R + ' cm', {size: 12, anchor: 'middle', color: C.mu});
    } else if (mode === 'solenoid') {
      for (let i = 0; i < 12; i++) s += path(`M${200 + i * 30} 140 Q${215 + i * 30} 220 ${200 + i * 30} 300`, {color: C.o, w: 3});
      for (const y of [180, 220, 260]) s += arrow(170, y, 580, y, {color: C.b, w: 2.5});
      s += path('M580 180 Q700 180 700 220 Q700 330 380 330 Q60 330 60 220 Q60 180 170 180', {color: C.b, w: 1.4, dash: '6 5'}) + t(380, 120, p.turns + ' espiras por metro', {size: 12, anchor: 'middle', color: C.o});
    } else {
      for (let k = 1; k <= 5; k++) s += circ(380, 220, k * 32, {stroke: C.b, w: 2, op: 1.1 - k * 0.15}) + arrow(380 + k * 32, 226, 380 + k * 32, 214, {color: C.b, w: 2, head: 8});
      s += circ(380, 220, 14, {fill: C.o}) + circ(380, 220, 4, {fill: '#fff'}) + t(380, 205 - 14, 'I saindo', {size: 11, anchor: 'middle', color: C.o});
      const pr = clamp(R * 8, 30, 170); s += circ(380 + pr, 220, 6, {fill: C.g}) + line(380, 220, 380 + pr, 220, {color: C.g, dash: '4 4'}) + t(380 + pr / 2, 244, 'r = ' + R + ' cm', {size: 12, anchor: 'middle', color: C.g});
    }
    const nm = {wire: 'Fio longo: B = μ₀I/(2πr)', loop: 'Centro da espira: B = μ₀I/(2R)', solenoid: 'Solenoide: B = μ₀·n·I'}[mode] || '';
    return title(nm, 'B = ' + mv(r, 'Campo no ponto modelado')) + s + foot('As linhas de campo envolvem a corrente (regra da mão direita).');
  });
  reg('t_180', 'Indução eletromagnética', p => {
    const N = +p.N, A = +p.A * 1e-4, dB = +p.dB, dt = +p.dt, dPhi = A * dB, emf = -N * dPhi / dt, T = dt + 1;
    const ph = x => x < 0.5 ? 0 : x < 0.5 + dt ? dPhi * (x - 0.5) / dt : dPhi, e = x => x >= 0.5 && x < 0.5 + dt ? emf : 0;
    const ymax = Math.max(Math.abs(dPhi), 1e-6) * 1.3, emax = Math.max(Math.abs(emf), 1e-6) * 1.3;
    const P1 = plot({x: [0, T], y: [-ymax, ymax], box: [330, 70, 390, 130], fns: [{f: ph, color: C.b, samples: 400}], yl: 'Φ por espira (Wb)', id: '180a'});
    const P2 = plot({x: [0, T], y: [-emax, emax], box: [330, 240, 390, 130], fns: [{f: e, color: C.o, samples: 400}], xl: 'tempo (s)', yl: 'ε (V)', id: '180b'});
    let s = '';
    for (let i = 0; i < 6; i++) s += path(`M${80 + i * 18} 160 Q${90 + i * 18} 240 ${80 + i * 18} 320`, {color: C.o, w: 3});
    s += rect(210, 210, 70, 30, {fill: C.r, op: 0.7, rx: 3}) + rect(240, 210, 40, 30, {fill: C.b, op: 0.7, rx: 3}) + t(110, 350, N + ' espiras', {size: 12, anchor: 'middle', color: C.mu});
    return title('ε = −N·ΔΦ/Δt = ' + sci(emf) + ' V', `O fluxo varia ${sci(dPhi)} Wb por espira em ${dt} s`) + s + P1.s + P2.s + foot('Só há tensão induzida enquanto o fluxo está mudando.');
  });
  reg('t_181', 'Transformador', p => {
    const U = +p.U, k = +p.ratio, P = +p.P, U2 = U * k, I1 = P / U, I2 = U2 ? P / U2 : 0, n1 = 8, n2 = clamp(Math.round(8 * k), 1, 24);
    let s = rect(250, 100, 260, 240, {stroke: C.mu, w: 22, rx: 4, op: 0.5});
    for (let i = 0; i < n1; i++) s += path(`M230 ${130 + i * 180 / n1} Q250 ${125 + i * 180 / n1} 270 ${130 + i * 180 / n1}`, {color: C.o, w: 3});
    for (let i = 0; i < n2; i++) s += path(`M490 ${130 + i * 180 / n2} Q510 ${125 + i * 180 / n2} 530 ${130 + i * 180 / n2}`, {color: C.g, w: n2 > 14 ? 2 : 3});
    s += lab(160, 200, 'U₁ = ' + U + ' V', C.o, {anchor: 'middle'}) + t(160, 224, 'I₁ = ' + n(I1) + ' A', {size: 12, anchor: 'middle', color: C.o}) + lab(610, 200, 'U₂ = ' + n(U2) + ' V', C.g, {anchor: 'middle'}) + t(610, 224, 'I₂ = ' + n(I2) + ' A', {size: 12, anchor: 'middle', color: C.g});
    return title(`U₂/U₁ = N₂/N₁ = ${n(k)}`, k > 1 ? 'Elevador de tensão: a corrente secundária diminui' : k < 1 ? 'Abaixador de tensão: a corrente secundária aumenta' : 'Mesma tensão nos dois lados') + s + foot('Num transformador ideal a potência se conserva: U₁·I₁ = U₂·I₂ = ' + n(P) + ' W.');
  });

  /* ---------- Física moderna ---------- */
  reg('t_182', 'Efeito fotoelétrico', p => {
    const lam = +p.lambda, phi = +p.phi, Ef = 1239.84 / lam, Km = Ef - phi, col = spectral(lam);
    let s = rect(60, 300, 300, 40, {fill: C.mu, op: 0.5}) + t(210, 326, 'metal (φ = ' + phi + ' eV)', {size: 12, anchor: 'middle', bold: true});
    for (let i = 0; i < 3; i++) s += path(`M${80 + i * 70} 120 Q${100 + i * 70} 140 ${110 + i * 70} 180 Q${120 + i * 70} 220 ${140 + i * 70} 290`, {color: col, w: 3}) ;
    if (Km > 0) for (let i = 0; i < 3; i++) s += circ(160 + i * 70, 292, 6, {fill: C.b}) + arrow(160 + i * 70, 292, 200 + i * 70, 292 - 40 - Km * 25, {color: C.b, w: 2});
    s += panel(430, 80, 300, 270);
    const Y = v => 330 - v / 6.5 * 230;
    s += rect(470, Y(Ef), 70, 330 - Y(Ef), {fill: col, op: 0.7}) + t(505, Y(Ef) - 8, n(Ef) + ' eV', {size: 12, anchor: 'middle', bold: true}) + t(505, 345, 'fóton', {size: 11, anchor: 'middle', color: C.mu});
    s += rect(600, Y(phi), 70, 330 - Y(phi), {fill: C.mu, op: 0.6}) + t(635, 345, 'φ + K', {size: 11, anchor: 'middle', color: C.mu});
    if (Km > 0) s += rect(600, Y(Ef), 70, Y(phi) - Y(Ef), {fill: C.b, op: 0.6}) + t(635, Y(Ef) - 8, 'K = ' + n(Km) + ' eV', {size: 12, anchor: 'middle', bold: true, color: C.b});
    return title(Km > 0 ? 'Elétrons arrancados: K_max = hf − φ' : 'Fóton sem energia suficiente: nenhum elétron sai', `λ = ${lam} nm → E = ${n(Ef)} eV · limiar ${n(1239.84 / phi, 0)} nm`) + s + foot('Aumentar o fluxo de luz aumenta o número de elétrons, não a energia de cada um.');
  });
  reg('t_184', 'Composição relativística de velocidades', p => {
    const v = +p.v, light = p.signal === 'light', u = light ? 1 : +p.u, up = (u - v) / (1 - u * v);
    const P = plot({x: [-1, 1], y: [-2, 2], box: [80, 75, 620, 280], fns: [{f: x => (x - v) / (1 - x * v), color: C.a, label: 'relativística'}, {f: x => x - v, color: C.mu, dash: '6 5', label: 'galileana'}], segs: [[-1, 1, 1, 1, C.r, '3 4'], [-1, -1, 1, -1, C.r, '3 4']], pts: [{x: u, y: up, label: "u′ = " + n(up, 3) + 'c'}], xl: 'u / c (no referencial S)', yl: "u′ / c (no referencial que se move a v)", id: '184'});
    return title(light ? 'A luz tem velocidade c em qualquer referencial' : "u′ = (u − v)/(1 − uv/c²)", `v = ${v}c · u = ${n(u)}c · resultado ${n(up, 3)}c (Galileu daria ${n(u - v, 3)}c)`) + P.s + foot('A curva nunca ultrapassa ±c (linhas vermelhas).');
  });
  reg('t_185', 'Decaimentos radioativos na carta de nuclídeos', p => {
    const Z = +p.Z, N = +p.N, mode = p.mode, [Z2, N2] = mode === 'alpha' ? [Z - 2, N - 2] : mode === 'beta' ? [Z + 1, N - 1] : [Z, N];
    const P = plot({x: [N - 6, N + 6], y: [Z - 6, Z + 6], box: [200, 70, 360, 300], xstep: 2, ystep: 2, xl: 'nêutrons N', yl: 'prótons Z', id: '185'});
    let s = rect(P.sx(N) - 14, P.sy(Z) - 14, 28, 28, {fill: C.a, op: 0.7}) + rect(P.sx(N2) - 14, P.sy(Z2) - 14, 28, 28, {fill: C.o, op: 0.75});
    if (mode !== 'gamma') s += arrow(P.sx(N), P.sy(Z), P.sx(N2), P.sy(Z2), {color: C.ink, w: 2.5});
    else s += path(`M${P.sx(N) + 16} ${P.sy(Z) - 16} q10 -10 20 0 t20 0 t20 0`, {color: C.p, w: 2.5});
    const nm = {alpha: 'Alfa: sai um núcleo de hélio (Z −2, N −2)', beta: 'Beta menos: um nêutron vira próton (Z +1, N −1)', gamma: 'Gama: só energia, o núcleo não muda'}[mode] || '';
    return title(nm, `A = ${Z + N} → ${Z2 + N2} · Z = ${Z} → ${Z2}`) + P.s + s + t(620, 200, 'antes', {size: 12, color: C.a, bold: true}) + t(620, 220, 'depois', {size: 12, color: C.o, bold: true});
  });
  reg('t_187', 'Oscilador harmônico', (p, r) => {
    const pend = p.mode !== 'spring', L = +p.L, m = +p.mass, k = +p.K, T = pend ? 2 * Math.PI * Math.sqrt(L / g) : 2 * Math.PI * Math.sqrt(m / k);
    let s = '';
    if (pend) {const l = 60 + L * 70, a = deg(10) * 1.6; s += line(80, 80, 240, 80, {w: 4}) + line(160, 80, 160, 80 + l, {color: C.mu, dash: '4 4', w: 1}) + line(160, 80, 160 + l * Math.sin(a), 80 + l * Math.cos(a), {w: 2}) + circ(160 + l * Math.sin(a), 80 + l * Math.cos(a), 10 + m * 2, {fill: C.a}) + t(170, 80 + l / 2, 'L = ' + L + ' m', {size: 12, color: C.mu});}
    else s += line(60, 120, 60, 300, {w: 4}) + spring(60, 210, 200, 210, 9, 12, {color: C.p}) + rect(200, 185, 50, 50, {fill: C.a, op: 0.6}) + t(225, 260, m + ' kg', {size: 12, anchor: 'middle'}) + t(130, 180, 'k = ' + k + ' N/m', {size: 12, anchor: 'middle', color: C.p});
    const A = pend ? 10 : 0.1;
    const P = plot({x: [0, 3 * T], y: [-A * 1.3, A * 1.3], box: [320, 80, 400, 260], fns: [{f: x => A * Math.cos(2 * Math.PI * x / T), color: C.a}], xl: 'tempo (s)', yl: pend ? 'ângulo (°)' : 'x (m)', id: '187'});
    return title((pend ? 'Pêndulo: T ≈ 2π√(L/g)' : 'Massa-mola: T = 2π√(m/k)') + ' = ' + n(T, 3) + ' s', `Frequência ${n(1 / T, 3)} Hz · energia ${mv(r, 'Energia mecânica')}`) + s + P.s;
  });
  reg('t_188', 'Rolamento: translação e rotação', p => {
    const b = {disk: 0.5, sphere: 0.4, hoop: 1}[p.shape] || 0.5, m = +p.mass, R = +p.radius, v = +p.v, Kt = m * v * v / 2, Kr = b * Kt;
    const rad = 30 + R * 70;
    let s = line(40, 330, 400, 330, {color: C.mu, w: 3}) + (p.shape === 'hoop' ? circ(180, 330 - rad, rad, {stroke: C.a, w: 8}) : circ(180, 330 - rad, rad, {fill: C.a, op: p.shape === 'sphere' ? 0.8 : 0.5, stroke: C.a}));
    s += arrow(180, 330 - rad, 180 + 40 + v * 10, 330 - rad, {color: C.o, w: 3}) + t(190 + 40 + v * 10, 326 - rad, 'v = ' + v + ' m/s', {size: 12, color: C.o, bold: true});
    s += path(`M${180 - rad * 0.6} ${330 - rad * 1.8} A${rad * 0.8} ${rad * 0.8} 0 0 1 ${180 + rad * 0.6} ${330 - rad * 1.8}`, {color: C.p, w: 2.5}) + t(180, 320 - rad * 2.1, 'ω = ' + n(R ? v / R : 0) + ' rad/s', {size: 12, color: C.p, anchor: 'middle', bold: true});
    return title(`I = ${n(b)}·m·R² · energia total ${n(Kt + Kr)} J`, 'Quanto maior β, mais energia fica na rotação') + s + panel(430, 80, 300, 270) +
      bars([{label: 'Translação', value: Kt, color: C.o}, {label: 'Rotação', value: Kr, color: C.p}], {box: [450, 110, 260, 200], unit: ' J', max: Math.max(Kt * 2, 1)});
  });
  reg('t_189', 'Conservação do momento angular', p => {
    const r1 = +p.r1, r2 = +p.r2, w1 = +p.w1, w2 = w1 * (r1 / r2) ** 2, m = +p.mass;
    const draw = (cx, rr, w, nm) => {const R = 30 + rr * 55; return circ(cx, 220, R, {stroke: C.line, dash: '5 5'}) + circ(cx, 220, 16, {fill: C.mu}) + line(cx - R, 220, cx + R, 220, {w: 3}) + circ(cx - R, 220, 8 + m * 2, {fill: C.o}) + circ(cx + R, 220, 8 + m * 2, {fill: C.o}) +
      path(`M${cx - R * 0.7} ${220 - R * 0.85} A${R * 1.1} ${R * 1.1} 0 0 1 ${cx + R * 0.7} ${220 - R * 0.85}`, {color: C.p, w: 2 + Math.min(w, 20) / 3}) + t(cx, 370, nm + ': r = ' + rr + ' m, ω = ' + n(w) + ' rad/s', {size: 13, anchor: 'middle', bold: true});};
    return title('L = I·ω constante: braços recolhidos giram mais rápido', `ω₂ = ω₁·(r₁/r₂)² = ${n(w2)} rad/s · L = ${n(2 * m * r1 * r1 * w1)} kg·m²/s`) + draw(200, r1, w1, 'antes') + arrow(340, 220, 420, 220, {color: C.mu, w: 2}) + draw(570, r2, w2, 'depois');
  });
  reg('t_190', 'Órbita circular e velocidade de escape', (p, r) => {
    const rr = +p.r, RE = 6.371, sc = 160 / Math.max(rr, 8), vc = Math.sqrt(398600 / (rr * 1000)), ve = vc * Math.SQRT2;
    let s = circ(300, 220, RE * sc, {fill: C.b, op: 0.55}) + t(300, 225, 'Terra', {size: 12, anchor: 'middle', bold: true, color: '#fff'}) + circ(300, 220, rr * sc, {stroke: C.a, w: 2, dash: '6 5'});
    const sx = 300 + rr * sc * Math.cos(deg(-40)), sy = 220 + rr * sc * Math.sin(deg(-40));
    s += circ(sx, sy, 8, {fill: C.o}) + arrow(sx, sy, sx + 70 * Math.sin(deg(40)), sy + 70 * Math.cos(deg(40)) * 1, {color: C.o, w: 3}) + t(sx + 12, sy - 12, 'satélite', {size: 12, color: C.o});
    s += panel(530, 90, 200, 230) + t(545, 125, 'raio orbital ' + rr + ' Mm', {size: 12}) + t(545, 160, 'v circular', {size: 12, color: C.mu}) + t(545, 182, n(vc) + ' km/s', {size: 18, bold: true, color: C.a}) + t(545, 220, 'v de escape', {size: 12, color: C.mu}) + t(545, 242, n(ve) + ' km/s', {size: 18, bold: true, color: C.r}) + t(545, 280, 'período ' + mv(r, 'Período circular'), {size: 12});
    return title('v = √(GM/r) · v_escape = √2 · v', 'Quanto mais alta a órbita, mais devagar o satélite anda') + s;
  });
  reg('t_191', 'Forças fictícias', p => {
    const lin = p.mode !== 'rotating', m = +p.mass, a = +p.rate, R = +p.radius;
    let s = '';
    if (lin) {
      const F = m * a;
      s += rect(120, 180, 300, 120, {fill: C.s, stroke: C.ink, rx: 14}) + circ(180, 310, 20, {fill: C.mu}) + circ(360, 310, 20, {fill: C.mu}) + rect(250, 230, 50, 50, {fill: C.a, op: 0.6}) + t(275, 260, m + ' kg', {size: 12, anchor: 'middle'});
      if (a) s += arrow(430, 160, 430 + a * 30, 160, {color: C.g, w: 3}) + lab(430, 145, 'a = ' + a + ' m/s²', C.g) + arrow(250, 255, 250 - F * 3, 255, {color: C.r, w: 3, dash: '7 4'}) + lab(Math.max(40, 240 - F * 3), 220, 'F_fic = ' + n(F) + ' N', C.r);
      return title('Referencial acelerado: aparece −m·a', 'Dentro do vagão parece que algo empurra o bloco para trás') + s + foot('Para quem está fora (referencial inercial) não existe essa força: o bloco só tende a manter a velocidade.');
    }
    const F = m * a * a * R, Rp = 40 + R * 40;
    s += circ(300, 220, 150, {fill: C.s, stroke: C.ink}) + circ(300, 220, 6, {fill: C.ink}) + line(300, 220, 300 + Rp, 220, {color: C.mu, dash: '4 4'}) + circ(300 + Rp, 220, 12, {fill: C.a}) + t(300 + Rp / 2, 240, 'r = ' + R + ' m', {size: 12, anchor: 'middle', color: C.mu});
    if (F) s += arrow(312 + Rp, 220, 330 + Rp + Math.min(F, 200) * 0.6, 220, {color: C.r, w: 3, dash: '7 4'}) + lab(500, 200, 'F_centrífuga = ' + n(F) + ' N', C.r);
    s += path('M300 60 A160 160 0 0 1 460 220', {color: C.p, w: 2}) + t(470, 120, 'ω = ' + a + ' rad/s', {size: 12, color: C.p, bold: true});
    return title('Referencial girante: F = m·ω²·r', 'Quem gira junto sente um "puxão" para fora') + s;
  });
  reg('t_192', 'Equação da continuidade e Bernoulli', p => {
    const v1 = +p.v1, k = +p.ratio, rho = +p.rho, v2 = v1 / k, dp = rho * (v1 * v1 - v2 * v2) / 2, h1 = 120, h2 = clamp(120 * k, 40, 220);
    let s = path(`M60 ${220 - h1 / 2} L300 ${220 - h1 / 2} L400 ${220 - h2 / 2} L700 ${220 - h2 / 2} M60 ${220 + h1 / 2} L300 ${220 + h1 / 2} L400 ${220 + h2 / 2} L700 ${220 + h2 / 2}`, {color: C.ink, w: 2.5});
    s += rect(62, 220 - h1 / 2 + 2, 238, h1 - 4, {fill: C.b, op: 0.18, rx: 0}) + rect(400, 220 - h2 / 2 + 2, 298, h2 - 4, {fill: C.b, op: 0.18, rx: 0});
    s += arrow(110, 220, 110 + v1 * 25, 220, {color: C.a, w: 3}) + lab(110, 205, 'v₁ = ' + v1 + ' m/s', C.a) + arrow(480, 220, 480 + v2 * 25, 220, {color: C.o, w: 3}) + lab(480, 205, 'v₂ = ' + n(v2) + ' m/s', C.o);
    const p1h = 60, p2h = clamp(60 - dp / 100, 8, 140);
    s += rect(170, 220 - h1 / 2 - p1h, 16, p1h, {fill: C.b, op: 0.5, rx: 0}) + rect(560, 220 - h2 / 2 - p2h, 16, p2h, {fill: C.b, op: 0.5, rx: 0}) + t(200, 220 - h1 / 2 - p1h + 12, 'p₁', {size: 12, color: C.mu}) + t(590, 220 - h2 / 2 - p2h + 12, 'p₂', {size: 12, color: C.mu});
    return title(`A₁v₁ = A₂v₂ e p₂ − p₁ = ${n(dp)} Pa`, k < 1 ? 'Seção estreita: a água acelera e a pressão cai' : k > 1 ? 'Seção larga: a água desacelera e a pressão sobe' : 'Mesma seção: mesma velocidade e pressão') + s + foot('As colunas verticais indicam a pressão em cada trecho.');
  });
  reg('t_193', 'Distribuição de velocidades das moléculas', p => {
    const T = +p.T, Mm = +p.M / 1000, R = 8.314, vr = Math.sqrt(3 * R * T / Mm), a = Mm / (2 * R * T), f = v => 4 * Math.PI * (a / Math.PI) ** 1.5 * v * v * Math.exp(-a * v * v);
    const xmax = Math.max(1500, 2.6 * vr), vp = Math.sqrt(2 * R * T / Mm), ymax = f(vp) * 1.25;
    const P = plot({x: [0, xmax], y: [0, ymax], box: [80, 75, 620, 280], fns: [{f, color: C.a, samples: 300}], segs: [[vr, 0, vr, f(vr), C.o, '5 4']], pts: [{x: vr, y: f(vr), label: 'v_rms = ' + n(vr, 0) + ' m/s'}], xl: 'velocidade (m/s)', yl: 'fração de moléculas', id: '193'});
    return title('Maxwell-Boltzmann: v_rms = √(3RT/M)', `T = ${T} K · M = ${p.M} g/mol · pressão ${n(R * T / (+p.V) * 1, 1)} kPa (1 mol em ${p.V} L)`) + P.s + foot('Mais quente ou mais leve: curva mais larga e deslocada para a direita.');
  });
  reg('t_194', 'Máquina térmica real e entropia', p => {
    const Th = +p.hot, Tc = +p.cold, Q = +p.Q, fac = +p.factor / 100, ec = 1 - Tc / Th, eta = ec * fac, W = Q * eta, Qc = Q - W, S = Qc / Tc - Q / Th;
    let s = rect(230, 70, 300, 50, {fill: C.r, op: 0.3, stroke: C.r}) + lab(380, 100, 'Fonte quente ' + Th + ' K', C.ink, {anchor: 'middle'}) + rect(230, 320, 300, 50, {fill: C.b, op: 0.3, stroke: C.b}) + lab(380, 350, 'Fonte fria ' + Tc + ' K', C.ink, {anchor: 'middle'});
    s += circ(380, 220, 50, {fill: C.s, stroke: C.ink}) + t(380, 225, 'motor', {anchor: 'middle', bold: true});
    s += arrow(380, 122, 380, 168, {color: C.r, w: 3 + Q / 300}) + lab(395, 150, 'Q_q = ' + n(Q) + ' J', C.r) + arrow(380, 272, 380, 316, {color: C.b, w: 3 + Qc / 300}) + lab(395, 300, 'Q_f = ' + n(Qc) + ' J', C.b) + arrow(432, 220, 560, 220, {color: C.g, w: 3 + W / 300}) + lab(570, 225, 'W = ' + n(W) + ' J', C.g);
    s += panel(40, 150, 170, 140) + t(55, 180, 'Carnot: ' + n(ec * 100, 1) + '%', {size: 12}) + t(55, 205, 'real: ' + n(eta * 100, 1) + '%', {size: 12, bold: true}) + t(55, 240, 'ΔS fontes:', {size: 12, color: C.mu}) + t(55, 262, n(S, 3) + ' J/K', {size: 14, bold: true, color: S > 1e-9 ? C.r : C.g});
    return title('η = ' + n(eta * 100, 1) + '% (' + n(fac * 100, 0) + '% do limite de Carnot)', S > 1e-9 ? 'Processo irreversível: a entropia do universo aumenta' : 'Reversível: entropia total constante') + s;
  });
  reg('t_195', 'Equilíbrio térmico', (p, r) => {
    const mm = +p.metal, ma = +p.water, Th = +p.hot, Tc = +p.cold, cm = 0.9, ca = 4.18, Tf = num(K.M(r, 'Temperatura de equilíbrio'), (mm * cm * Th + ma * ca * Tc) / (mm * cm + ma * ca));
    const P = plot({x: [0, 5], y: [0, 100], box: [80, 75, 620, 280], fns: [{f: x => Tf + (Th - Tf) * Math.exp(-x), color: C.r, label: 'metal'}, {f: x => Tf + (Tc - Tf) * Math.exp(-x), color: C.b, label: 'água'}, {f: () => Tf, color: C.mu, dash: '6 5'}], pts: [{x: 4.6, y: Tf, label: 'T_eq = ' + n(Tf, 1) + ' °C', color: C.g}], xl: 'tempo (escala qualitativa)', yl: 'T (°C)', id: '195'});
    return title('Calor cedido = calor recebido', `${mm} kg de metal a ${Th} °C + ${ma} kg de água a ${Tc} °C`) + P.s + foot('A água tem calor específico alto: puxa o equilíbrio para perto da temperatura dela.');
  });
  reg('t_196', 'Interferência, difração e polarização', (p, r) => {
    const mode = p.mode, lam = +p.lambda, wd = +p.width, col = spectral(lam);
    if (mode === 'polar') {
      const th = deg(+p.theta), I = Math.cos(th) ** 2;
      let s = '';
      [[200, 0], [420, th]].forEach(([x, a]) => {s += circ(x, 210, 70, {fill: C.s, stroke: C.ink}) + line(x - 60 * Math.sin(a), 210 - 60 * Math.cos(a), x + 60 * Math.sin(a), 210 + 60 * Math.cos(a), {color: C.ink, w: 3});});
      s += t(200, 305, 'polarizador', {size: 12, anchor: 'middle'}) + t(420, 305, 'analisador (' + p.theta + '°)', {size: 12, anchor: 'middle'}) + rect(560, 140, 140, 140, {fill: col, op: 0.08 + 0.85 * I, stroke: C.line}) + t(630, 305, 'I/I₀ = ' + n(I * 100, 1) + '%', {size: 13, anchor: 'middle', bold: true});
      return title('Lei de Malus: I = I₀·cos²θ', 'Girar o analisador escurece a luz até apagar em 90°') + s;
    }
    const young = mode === 'young', Lm = 2, d = wd * 1e-3, yy = x => {const b = Math.PI * d * x / (lam * 1e-9 * Lm); if (young) {const env = Math.abs(b) < 1e-9 ? 1 : (Math.sin(b / 6) / (b / 6)) ** 2; return Math.cos(b) ** 2 * env;} return Math.abs(b) < 1e-9 ? 1 : (Math.sin(b) / b) ** 2;};
    const X = 0.02;
    const P = plot({x: [-X * 1000, X * 1000], y: [0, 1.1], box: [80, 200, 620, 160], fns: [{f: x => yy(x / 1000), color: col, samples: 600}], xl: 'posição na tela (mm)', yl: 'intensidade', id: '196'});
    let s = '';
    for (let i = 0; i < 124; i++) {const x = -X + 2 * X * i / 124; s += rect(80 + i * 5, 80, 5.2, 90, {fill: col, op: yy(x), rx: 0});}
    return title(young ? 'Young: franjas separadas por Δy ≈ λL/d' : 'Fenda simples: máximo central largo', `λ = ${lam} nm · ${young ? 'd' : 'a'} = ${wd} mm · tela a 2 m · ${young ? 'Δy' : 'y₁'} ≈ ${n(lam * 1e-9 * Lm / d * 1000, 2)} mm`) + s + P.s;
  });
  reg('t_197', 'Associação de duas lentes', p => {
    const f1 = +p.f1, f2 = +p.f2, po = +p.p, d = +p.d, inv = x => Math.abs(x) < 1e-9 ? Infinity : 1 / x;
    const q1 = inv(1 / f1 - 1 / po), p2 = d - q1, q2 = Number.isFinite(q1) ? inv(1 / f2 - 1 / p2) : f2, m1 = Number.isFinite(q1) ? -q1 / po : NaN, m2 = Number.isFinite(q2) && Math.abs(p2) > 1e-9 ? -q2 / p2 : NaN, mt = m1 * m2;
    const xmin = -po - 5, xmax = Math.max(d + 30, 90), sx = x => 60 + (x - xmin) / (xmax - xmin) * 640, H = 45, ax = 230;
    const img = (x, m, color, label) => Number.isFinite(x) && Number.isFinite(m) && x > xmin && x < xmax ? arrow(sx(x), ax, sx(x), ax - clamp(m * H, -150, 150), {color, w: 3}) + t(sx(x), ax - clamp(m * H, -150, 150) - 8 * Math.sign(m || 1), label, {size: 12, anchor: 'middle', color, bold: true}) : '';
    let s = line(50, ax, 720, ax, {color: C.mu, w: 1.2});
    for (const [x, f] of [[0, f1], [d, f2]]) s += path(`M${sx(x)} 90 Q${sx(x) + 14} ${ax} ${sx(x)} 370 Q${sx(x) - 14} ${ax} ${sx(x)} 90`, {fill: C.c, op: 0.25}) + line(sx(x), 90, sx(x), 370, {color: C.c, w: 1.5}) + t(sx(x), 82, 'f = ' + f, {size: 11, anchor: 'middle', color: C.c});
    s += arrow(sx(-po), ax, sx(-po), ax - H, {color: C.g, w: 3}) + t(sx(-po), ax - H - 8, 'objeto', {size: 12, anchor: 'middle', color: C.g});
    s += img(q1, m1, C.mu, 'imagem 1') + img(d + q2, mt, C.o, 'imagem final');
    return title('Imagem da lente 1 vira objeto da lente 2', `q₁ = ${Number.isFinite(q1) ? n(q1, 1) : '∞'} cm · p₂ = ${Number.isFinite(p2) ? n(p2, 1) : '∞'} cm · ampliação total ${Number.isFinite(mt) ? n(mt, 2) : '—'}`) + s +
      foot('Distâncias em cm. Imagem acima do eixo: direita; abaixo: invertida.');
  });
  reg('t_198', 'Lei de Gauss: esfera carregada', p => {
    const Q = +p.Q * 1e-6, R = +p.radius, rr = +p.r, k = 8.99e9, shell = p.kind === 'shell', E = x => x < R ? (shell ? 0 : k * Q * x / R ** 3) : k * Q / (x * x), Emax = Math.max(Math.abs(k * Q / (R * R)), 1);
    let s = circ(180, 220, R * 60, {fill: shell ? 'none' : (Q >= 0 ? C.r : C.b), op: shell ? 1 : 0.3, stroke: Q >= 0 ? C.r : C.b, w: shell ? 4 : 2}) + circ(180, 220, clamp(rr * 60, 6, 240), {stroke: C.g, w: 2, dash: '7 5'}) + t(180, 400, 'superfície gaussiana (r = ' + rr + ' m)', {size: 12, anchor: 'middle', color: C.g});
    const P = plot({x: [0, 4], y: [-Emax * 1.15, Emax * 1.15], box: [420, 80, 300, 260], fns: [{f: E, color: C.a, samples: 400}], segs: [[R, -Emax * 1.15, R, Emax * 1.15, C.mu, '4 4']], pts: [{x: rr, y: E(rr)}], xl: 'r (m)', yl: 'E (N/C)', id: '198'});
    return title('Φ = Q_int/ε₀ · E(r) = ' + sci(E(rr)) + ' N/C', shell ? 'Casca condutora: campo nulo dentro, como carga pontual fora' : 'Esfera isolante uniforme: E cresce dentro e cai com 1/r² fora') + s + P.s;
  });
  reg('t_199', 'Circuitos RC e RL', p => {
    const rl = p.mode === 'RL', U = +p.U, R = +p.R, x = +p.time, I0 = U / R, f = s => (rl ? I0 : U) * (1 - Math.exp(-s));
    const P = plot({x: [0, 5], y: [0, (rl ? I0 : U) * 1.15], box: [80, 75, 620, 280], fns: [{f, color: C.a}, {f: () => (rl ? I0 : U), color: C.mu, dash: '6 5'}], segs: [[1, 0, 1, f(1), C.g, '4 4']], pts: [{x, y: f(x), label: n(f(x), 3) + (rl ? ' A' : ' V')}], xl: 'tempo em constantes de tempo τ', yl: rl ? 'corrente (A)' : 'tensão no capacitor (V)', id: '199'});
    return title(rl ? 'RL: I = (U/R)(1 − e^(−t/τ)), τ = L/R' : 'RC: U_C = U(1 − e^(−t/τ)), τ = RC', `Em t = τ o circuito chega a 63% do valor final · τ = ${n(rl ? 100 / R : R * 0.1)} ms`) + P.s;
  });
  reg('t_200', 'Circuito RLC e ressonância', p => {
    const f = +p.freq, R = +p.R, L = +p.L / 1000, Cc = +p.C * 1e-6, U = 12, Z = x => Math.sqrt(R * R + (2 * Math.PI * x * L - 1 / (2 * Math.PI * x * Cc)) ** 2), I = x => U / Z(x), f0 = 1 / (2 * Math.PI * Math.sqrt(L * Cc));
    const P = plot({x: [10, 1000], y: [0, U / R * 1.15], box: [80, 75, 620, 280], fns: [{f: I, color: C.a, samples: 500}], segs: [[f0, 0, f0, U / R, C.g, '5 4']], pts: [{x: f, y: I(f), label: n(I(f), 3) + ' A'}], xl: 'frequência (Hz)', yl: 'corrente eficaz (A)', id: '200'});
    return title(`Z = ${n(Z(f), 1)} Ω em ${f} Hz`, `Ressonância em f₀ = 1/(2π√LC) = ${n(f0, 1)} Hz, onde Z = R e a corrente é máxima`) + P.s;
  });
  reg('t_201', 'Seletor de velocidades', p => {
    const E = +p.E, B = +p.B, v = +p.v, vs = E / B, net = E - v * B, bend = clamp(net / Math.max(E, v * B, 1) * 120, -120, 120);
    let s = rect(150, 90, 460, 14, {fill: C.r, op: 0.6}) + rect(150, 336, 460, 14, {fill: C.b, op: 0.6}) + t(380, 82, '+ + + + + + + +', {size: 12, anchor: 'middle', color: C.r}) + t(380, 368, '− − − − − − − −', {size: 12, anchor: 'middle', color: C.b});
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) s += t(200 + i * 90, 150 + j * 70, '×', {size: 16, color: C.mu, anchor: 'middle'});
    s += path(`M60 220 L150 220 Q450 220 610 ${220 + bend}`, {color: C.o, w: 3.5}) + circ(60, 220, 8, {fill: C.o}) + t(60, 245, 'v = ' + v + ' m/s', {size: 12, color: C.o, bold: true});
    s += t(680, 150, 'E ↓ ' + E + ' V/m', {size: 12, anchor: 'middle'}) + t(680, 175, 'B ⊗ ' + B + ' T', {size: 12, anchor: 'middle'});
    return title('Passa reto quem tem v = E/B = ' + n(vs) + ' m/s', Math.abs(net) < 1e-9 ? 'Força elétrica e magnética se anulam' : net > 0 ? 'Mais lenta que E/B: a força elétrica vence e desvia' : 'Mais rápida que E/B: a força magnética vence e desvia') + s;
  });
  reg('t_202', 'Onda eletromagnética', p => {
    const E = +p.E, f = +p.freq, ph = deg(+p.phase), B = E / 3e8, lam = 3e8 / (f * 1e6);
    let s = line(60, 220, 720, 220, {color: C.mu, w: 1.2}) + K.wave(60, 720, 220, 90, 220, ph, {color: C.r}) + t(70, 115, 'campo elétrico E (vertical)', {size: 12, color: C.r, bold: true});
    let d = ''; for (let x = 60; x <= 720; x += 3) {const v = Math.sin((x - 60) / 220 * Math.PI * 2 + ph); d += (x === 60 ? 'M' : 'L') + (x + 30 * v).toFixed(1) + ' ' + (220 + 30 * v).toFixed(1);}
    s += path(d, {color: C.b, w: 2.4, dash: '6 4'}) + t(70, 340, 'campo magnético B (perpendicular, em perspectiva)', {size: 12, color: C.b, bold: true}) + arrow(640, 380, 720, 380, {color: C.ink, w: 2}) + t(640, 400, 'propagação: c', {size: 11, color: C.mu});
    return title('E₀ = c·B₀ → B₀ = ' + sci(B) + ' T', `λ = c/f = ${n(lam, 3)} m · E e B oscilam em fase, perpendiculares entre si`) + s;
  });
  reg('t_203', 'Dilatação do tempo e contração do comprimento', p => {
    const b = +p.beta, tau = +p.proper, L0 = +p.length, gm = 1 / Math.sqrt(1 - b * b);
    const P = plot({x: [0, 1], y: [1, 8], box: [70, 80, 330, 270], fns: [{f: x => 1 / Math.sqrt(1 - x * x), color: C.a, domain: [0, 0.992]}], pts: [{x: b, y: gm, label: 'γ = ' + n(gm, 3)}], xl: 'β = v/c', yl: 'γ', id: '203'});
    const s = panel(430, 80, 300, 270) + t(445, 110, 'Comprimento', {size: 12, bold: true}) + rect(445, 122, L0 * 13, 22, {fill: C.mu, op: 0.4}) + t(445 + L0 * 13 + 6, 138, L0 + ' m', {size: 11}) + rect(445, 152, L0 * 13 / gm, 22, {fill: C.o, op: 0.6}) + t(445 + L0 * 13 / gm + 6, 168, n(L0 / gm) + ' m', {size: 11, color: C.o}) +
      t(445, 220, 'Tempo', {size: 12, bold: true}) + rect(445, 232, Math.min(270, tau * 26), 20, {fill: C.mu, op: 0.4}) + rect(445, 258, Math.min(270, tau * gm * 26), 20, {fill: C.p, op: 0.6}) + t(445, 300, 'próprio ' + tau + ' s → medido ' + n(tau * gm) + ' s', {size: 12, color: C.p});
    return title('γ = 1/√(1 − β²) = ' + n(gm, 3), `Δt = γΔτ e L = L₀/γ · β = ${b}`) + P.s + s;
  });
  reg('t_205', 'Dualidade onda-partícula e incerteza', (p, r) => {
    const w = +p.width, pm = +p.momentum, sig = 30 + w * 22, k = 0.18;
    let d = ''; for (let x = 60; x <= 700; x += 2) {const u = x - 380, env = Math.exp(-u * u / (2 * sig * sig)); d += (x === 60 ? 'M' : 'L') + x + ' ' + (190 - 80 * env * Math.cos(k * u)).toFixed(1);}
    let s = line(60, 190, 700, 190, {color: C.mu, w: 1}) + path(d, {color: C.a, w: 2.4}) + line(380 - sig, 290, 380 + sig, 290, {color: C.g, w: 3}) + t(380, 280, 'Δx (largura) ' + w + ' nm', {size: 12, anchor: 'middle', color: C.g, bold: true});
    const sp = 2400 / sig; s += path(`M${380 - 3 * sp} 380 Q380 ${380 - 60} ${380 + 3 * sp} 380`, {color: C.o, w: 3}) + t(380, 400, 'espalhamento do momento Δp (inverso de Δx)', {size: 11, anchor: 'middle', color: C.o});
    return title('λ = h/p = ' + mv(r, 'Comprimento de de Broglie') + ' · Δx·Δp ≥ ħ/2', `Pacote mais estreito → momento mais incerto · momento ${pm} (unidades do lab)`) + s;
  });
  reg('t_206', 'Decaimento radioativo', p => {
    const N0 = +p.N0, T = +p.half, tt = +p.t, N = x => N0 * 2 ** (-x / T);
    const segs = []; for (let k = 1; k * T <= 60 && k <= 6; k++) segs.push([k * T, 0, k * T, N(k * T), C.mu, '3 4']);
    const P = plot({x: [0, 60], y: [0, N0 * 1.08], box: [90, 75, 610, 280], fns: [{f: N, color: C.a}], segs, pts: [{x: tt, y: N(tt), label: n(N(tt), 0)}], xl: 'tempo', yl: 'núcleos restantes', id: '206'});
    return title('N = N₀·2^(−t/T½)', `Meia-vida ${T} · após ${tt}: ${n(N(tt), 0)} núcleos (${n(100 * 2 ** (-tt / T), 1)}%) · atividade ${n(Math.LN2 / T * N(tt), 1)}`) + P.s + foot('Linhas tracejadas: a cada meia-vida sobra metade.');
  });
})();
