/* 2D drawings for Mathematics Labs that only had metric cards. */
(() => {
  'use strict';
  const D = window.EXATAS_SCENES2D, K = window.ExatasDraw, {C, n, t, line, rect, circ, path, arrow, tag, title, foot, plot, bars} = K;
  const reg = (id, name, fn) => {D[id] = (p, r) => K.svg(name, fn(p, r || {}));};
  const range = (v, pad = 0.15) => {const lo = Math.min(...v), hi = Math.max(...v), s = (hi - lo) || Math.abs(hi) || 1; return [lo - s * pad, hi + s * pad];};
  const deg = x => x * Math.PI / 180;
  const fnPlot = (o, f, color, label) => plot({...o, fns: [{f, color, label}, ...(o.fns || [])]});

  reg('t_11', 'Aumento e desconto em sequência', p => {
    const a = +p.price, b = a * (1 + p.up / 100), c = b * (1 - p.down / 100);
    return title('Preço depois de cada etapa', `+${p.up}% e depois −${p.down}%: variação total ${n((c / a - 1) * 100)}%`) +
      bars([{label: 'Inicial', value: a}, {label: `Após +${p.up}%`, value: b, color: C.o}, {label: `Após −${p.down}%`, value: c, color: C.g}], {unit: ' R$', box: [90, 90, 580, 270]}) +
      foot('Os percentuais se aplicam sobre bases diferentes: por isso +x% e −x% não se anulam.');
  });
  reg('t_12', 'Juros simples: crescimento linear', p => {
    const Cc = +p.capital, i = p.rate / 100, T = +p.time, f = x => Cc * (1 + i * x), top = f(36) * 1.08 || Cc * 1.2;
    return title('Montante M(t) = C(1 + i·t)', `Em ${T} meses: M = R$ ${n(f(T))}, juros R$ ${n(f(T) - Cc)}`) +
      plot({x: [0, 36], y: [0, Math.max(top, Cc * 1.1)], box: [80, 75, 620, 290], fns: [{f, color: C.a}, {f: () => Cc, color: C.mu, dash: '6 5'}], pts: [{x: T, y: f(T), label: 'R$ ' + n(f(T))}], xl: 'meses', yl: 'R$'}).s;
  });
  reg('t_13', 'Notação científica na reta das potências de 10', p => {
    const a = +p.a, e = +p.n, v = Math.log10(a) + e, ord = a < Math.sqrt(10) ? e : e + 1;
    const L = K.nline(60, 690, -8, 10, 230, [{v, label: `${n(a)} × 10^${e}`}, {v: ord, label: 'ordem 10^' + ord, color: C.g, open: true}], {step: 2, lab: x => '10^' + x});
    return title('Onde o número fica entre as potências de 10', `${n(a)} × 10^${e}: mantissa entre 1 e 10, expoente ${e}`) + L.s +
      foot(`Ordem de grandeza: compare a mantissa com √10 ≈ 3,16. Aqui a ordem é 10^${ord}.`);
  });
  reg('t_14', 'Valor numérico de 2x² − 3xy + y²', p => {
    const x = +p.x, y = +p.y, A = 2 * x * x, B = -3 * x * y, Cc = y * y;
    return title(`E = 2x² − 3xy + y² com x = ${x} e y = ${y}`, 'Cada termo contribui com um valor; o resultado é a soma') +
      bars([{label: '2x²', value: A}, {label: '−3xy', value: B, color: C.o}, {label: 'y²', value: Cc, color: C.g}, {label: 'E (soma)', value: A + B + Cc, color: C.p}], {box: [90, 90, 580, 260]});
  });
  reg('t_15', 'Equação do 1º grau: onde a reta corta o eixo', p => {
    const a = +p.a, b = +p.b, x = a ? -b / a : NaN;
    return title(`${a}x + (${b}) = 0`, a ? `Solução x = −b/a = ${n(x)}` : (b ? 'a = 0 e b ≠ 0: sem solução' : 'a = 0 e b = 0: todo x é solução')) +
      plot({x: [-10, 10], y: [-20, 20], box: [80, 75, 620, 290], fns: [{f: z => a * z + b, color: C.a, label: 'y = ax + b'}], pts: a ? [{x, y: 0, label: 'x = ' + n(x)}] : []}).s;
  });
  reg('t_16', 'Inequação do 1º grau na reta', p => {
    const a = +p.a, b = +p.b, x = +p.x, z = a ? -b / a : null, ok = a * x + b > 0;
    const L = K.nline(70, 690, -10, 10, 220, [], {step: 2});
    let s = '';
    if (a) {const from = a > 0 ? z : -10, to = a > 0 ? 10 : z; s += line(L.sx(K.clamp(from, -10, 10)), 220, L.sx(K.clamp(to, -10, 10)), 220, {color: C.g, w: 9, op: 0.7}) + circ(L.sx(K.clamp(z, -10, 10)), 220, 8, {fill: C.s, stroke: C.g, w: 3});}
    s += circ(L.sx(x), 220, 7, {fill: ok ? C.g : C.r}) + t(L.sx(x), 196, 'x = ' + x, {size: 12, anchor: 'middle', bold: true, color: ok ? C.g : C.r});
    return title(`${a}x + (${b}) > 0`, a ? `Solução: x ${a > 0 ? '>' : '<'} ${n(z)}${a < 0 ? ' (o sinal inverte ao dividir por a < 0)' : ''}` : 'a = 0: depende só de b') + L.s + s +
      foot(`Teste: ${a}·${x} + (${b}) = ${n(a * x + b)} → ${ok ? 'satisfaz' : 'não satisfaz'}.`);
  });
  reg('t_17', 'Sistema 2×2: duas retas e o ponto comum', p => {
    const S = +p.sum, Dd = +p.diff, x = (S + Dd) / 2, y = (S - Dd) / 2, R = Math.max(12, Math.abs(x) + 4, Math.abs(y) + 4);
    return title('x + y = S  e  x − y = D', `Solução: x = ${n(x)}, y = ${n(y)}`) +
      plot({x: [-R, R], y: [-R, R], box: [190, 70, 380, 300], fns: [{f: z => S - z, color: C.a, label: 'x + y = ' + S}, {f: z => z - Dd, color: C.o, label: 'x − y = ' + Dd}], pts: [{x, y, label: `(${n(x)}, ${n(y)})`, color: C.g}]}).s;
  });
  reg('t_19', 'Simplificação com restrição', p => {
    const a = +p.a, x = +p.x;
    return title(`(x² − ${a}²)/(x − ${a}) = x + ${a}, com x ≠ ${a}`, x === a ? `Em x = ${a} a fração não existe (0/0)` : `Em x = ${x}: valor ${n(x + a)}`) +
      plot({x: [-9, 9], y: [-14, 14], box: [80, 75, 620, 290], fns: [{f: z => Math.abs(z - a) < 0.04 ? NaN : z + a, color: C.a}], pts: [{x, y: x + a, color: x === a ? C.r : C.o, label: x === a ? 'não definido' : n(x + a)}]}).s +
      circ(80 + (a + 9) / 18 * 620, 75 + 290 - (2 * a + 14) / 28 * 290, 7, {fill: 'var(--v-paper)', stroke: C.a, w: 3});
  });
  reg('t_20', 'Parábola, raízes e vértice', p => {
    const a = +p.a, b = +p.b, c = +p.c, d = b * b - 4 * a * c, xv = -b / (2 * a), yv = -d / (4 * a), pts = [{x: xv, y: yv, label: 'V', color: C.p}];
    if (d >= 0) [(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)].forEach(x => pts.push({x, y: 0, label: n(x), color: C.g}));
    const X = Math.max(8, Math.abs(xv) + 6), Y = Math.max(12, Math.abs(yv) + 4, Math.abs(c) + 2);
    return title(`${a}x² + ${b}x + ${c} = 0`, `Δ = ${n(d)} → ${d > 0 ? 'duas raízes reais' : d === 0 ? 'raiz dupla' : 'sem raízes reais'}`) +
      plot({x: [-X, X], y: [-Y, Y], box: [80, 75, 620, 290], fns: [{f: x => a * x * x + b * x + c, color: C.a}], pts}).s +
      foot(`Soma = −b/a = ${n(-b / a)} · Produto = c/a = ${n(c / a)}`);
  });
  reg('t_22', 'Função: entrada, regra e saída', p => {
    const k = +p.k, b = +p.b, x = +p.x;
    return title(`y = ${k}x + ${b}`, b ? 'Parcela fixa diferente de zero: não é proporcional (a reta não passa pela origem)' : 'b = 0: y é proporcional a x') +
      plot({x: [0, 10], y: [0, 60], box: [80, 75, 620, 290], fns: [{f: z => k * z + b, color: C.a, label: 'y = kx + b'}, {f: z => k * z, color: C.mu, dash: '6 5', label: 'y = kx'}], pts: [{x, y: k * x + b, label: `(${x}, ${n(k * x + b)})`}]}).s;
  });
  reg('t_32', 'Prisma ou cilindro em perspectiva', p => {
    const a = +p.a, h = +p.h, sq = p.shape === 'square', s = 150 / Math.max(a, h / 1.4), W = a * s * (sq ? 1 : 2), H = h * s * 0.9, x = 380 - W / 2, y = 330 - H;
    const top = sq ? path(`M${x} ${y} L${x + W} ${y} L${x + W + 40} ${y - 30} L${x + 40} ${y - 30}Z`, {fill: C.soft, color: C.ink}) : `<ellipse cx="${380}" cy="${y}" rx="${W / 2}" ry="18" fill="${C.soft}" stroke="${C.ink}" stroke-width="2"/>`;
    const bottom = sq ? path(`M${x} ${y + H} L${x + W} ${y + H} L${x + W + 40} ${y + H - 30}`, {color: C.ink}) + rect(x, y + H - 6, W, 6, {fill: C.o, rx: 2}) : `<ellipse cx="${380}" cy="${y + H}" rx="${W / 2}" ry="18" fill="${C.o}" opacity="0.55" stroke="${C.ink}" stroke-width="2"/>`;
    const side = sq ? rect(x, y, W, H, {stroke: C.ink, fill: 'color-mix(in srgb,var(--v-accent) 12%,transparent)', rx: 0}) + line(x + W, y, x + W + 40, y - 30) + line(x + W, y + H, x + W + 40, y + H - 30) + line(x + W + 40, y - 30, x + W + 40, y + H - 30) : rect(x, y, W, H, {fill: 'color-mix(in srgb,var(--v-accent) 12%,transparent)', rx: 0}) + line(x, y, x, y + H) + line(x + W, y, x + W, y + H);
    const Ab = sq ? a * a : Math.PI * a * a;
    return title('V = área da base × altura', `Base ${sq ? 'quadrada de lado' : 'circular de raio'} ${a} cm · altura ${h} cm`) + side + bottom + top +
      t(x + W + 60, y + H / 2, 'h = ' + h, {bold: true}) + tag(40, 120, `A base = ${n(Ab)} cm²`) + tag(40, 156, `V = ${n(Ab * h)} cm³ = ${n(Ab * h / 1000, 3)} L`, {color: C.a});
  });
  reg('t_33', 'Gráfico de barras dos livros lidos', p => title('Livros lidos por semana', `Total: ${+p.a + +p.b + +p.c} livros`) + bars([{label: 'Semana 1', value: +p.a}, {label: 'Semana 2', value: +p.b}, {label: 'Semana 3', value: +p.c}], {max: 20, box: [100, 80, 560, 270]}));
  reg('t_34', 'Média, moda e mediana no diagrama de pontos', p => {
    const data = [+p.a, +p.b, 5, 5, 8], sorted = [...data].sort((x, y) => x - y), mean = data.reduce((s, x) => s + x, 0) / 5, med = sorted[2];
    const L = K.nline(70, 690, 0, 30, 300, [], {step: 5}); let s = L.s, seen = {};
    data.forEach(v => {const k = seen[v] = (seen[v] || 0) + 1; s += circ(L.sx(v), 300 - 22 * k, 9, {fill: C.a});});
    s += path(`M${L.sx(mean)} 330 l-9 14 h18Z`, {fill: C.o}) + t(L.sx(mean), 362, 'média ' + n(mean), {anchor: 'middle', color: C.o, bold: true, size: 12});
    s += line(L.sx(med), 150, L.sx(med), 300, {color: C.g, dash: '5 5'}) + t(L.sx(med), 142, 'mediana ' + med, {anchor: 'middle', color: C.g, bold: true, size: 12});
    return title('Dados: ' + data.join(', '), 'Cada bolinha é um valor. A pilha mais alta é a moda.') + s;
  });
  reg('t_35', 'Combinações de camisetas e calças', p => {
    const a = +p.shirts, b = +p.pants, sz = Math.min(44, 300 / Math.max(a, b));
    let s = '';
    for (let i = 0; i < a; i++) s += rect(170, 90 + i * sz, sz * 0.9, sz * 0.8, {fill: K.PAL[i % 8], rx: 6});
    for (let j = 0; j < b; j++) s += rect(230 + j * sz, 50, sz * 0.8, sz * 0.9 * 0.6, {fill: C.mu, rx: 4, op: 0.7});
    s += K.grid(b, a, 230, 90, sz, (k, i) => `color-mix(in srgb,${K.PAL[i % 8]} 35%,transparent)`);
    return title(`${a} camisetas × ${b} calças = ${a * b} trajes`, 'Cada célula da tabela é um traje diferente') + s + t(110, 100, 'camisetas', {size: 12, color: C.mu}) + t(230, 40, 'calças', {size: 12, color: C.mu});
  });
  reg('t_36', 'Sorteio de uma urna', p => {
    const R = +p.red, B = +p.blue, T = R + B; let s = path('M120 110 Q120 360 250 360 Q380 360 380 110', {color: C.ink, w: 3});
    for (let i = 0; i < T; i++) s += circ(150 + (i % 8) * 29, 340 - Math.floor(i / 8) * 29, 12, {fill: i < R ? C.r : C.b});
    return title(`${R} vermelhas e ${B} azuis`, `P(vermelha) = ${R}/${T} = ${n(R / T * 100)}%`) + s + K.pie(560, 230, 110, [{value: R, color: C.r}, {value: B, color: C.b}]) + t(560, 380, 'casos favoráveis ÷ casos possíveis', {anchor: 'middle', size: 12, color: C.mu});
  });
  reg('t_37', 'Diagrama de Venn: A e B dentro de U', p => {
    const a = +p.a, b = +p.b, op = p.op, inA = k => k <= a, inB = k => k >= b;
    const res = k => op === 'union' ? inA(k) || inB(k) : op === 'inter' ? inA(k) && inB(k) : op === 'diff' ? inA(k) && !inB(k) : !inA(k);
    let s = rect(60, 70, 640, 310, {stroke: C.line, fill: C.s}) + circ(300, 225, 120, {fill: 'color-mix(in srgb,var(--v-accent) 14%,transparent)', stroke: C.a, w: 2.5}) + circ(460, 225, 120, {fill: 'color-mix(in srgb,var(--v-orange) 14%,transparent)', stroke: C.o, w: 2.5});
    const pos = {A: [], AB: [], B: [], U: []};
    for (let k = 1; k <= 10; k++) pos[inA(k) && inB(k) ? 'AB' : inA(k) ? 'A' : inB(k) ? 'B' : 'U'].push(k);
    const place = (list, x, y, cols) => list.forEach((k, i) => {const X = x + (i % cols) * 30, Y = y + Math.floor(i / cols) * 30; s += circ(X, Y - 5, 13, {fill: res(k) ? C.g : 'none', op: 0.85}) + t(X, Y, k, {anchor: 'middle', bold: res(k), color: res(k) ? '#fff' : C.ink});});
    place(pos.A, 215, 200, 3); place(pos.AB, 365, 200, 2); place(pos.B, 505, 200, 3); place(pos.U, 90, 110, 1);
    return title({union: 'A ∪ B', inter: 'A ∩ B', diff: 'A − B', comp: 'Complementar de A'}[op] + ' em verde', `A = {1,…,${a}}  B = {${b},…,10}  U = {1,…,10}`) + s + t(250, 95, 'A', {bold: true, color: C.a}) + t(520, 95, 'B', {bold: true, color: C.o});
  });
  reg('t_38', 'Intervalo na reta real', p => {
    const a = +p.a, b = +p.b, x = +p.x, L = K.nline(70, 690, -5, 5, 220, [], {step: 1}), lo = p.ends !== 'open', hi = p.ends === 'closed';
    const inside = (x > a || (lo && x === a)) && (x < b || (hi && x === b));
    return title(`${lo ? '[' : '('}${a}, ${b}${hi ? ']' : ')'}`, 'Bolinha cheia: extremo incluído; vazia: excluído') + L.s +
      line(L.sx(a), 220, L.sx(b), 220, {color: C.a, w: 9, op: 0.7}) + circ(L.sx(a), 220, 9, {fill: lo ? C.a : C.s, stroke: C.a, w: 3}) + circ(L.sx(b), 220, 9, {fill: hi ? C.a : C.s, stroke: C.a, w: 3}) +
      circ(L.sx(x), 170, 7, {fill: inside ? C.g : C.r}) + line(L.sx(x), 177, L.sx(x), 212, {color: inside ? C.g : C.r, dash: '4 4'}) + t(L.sx(x), 152, `x = ${x}: ${inside ? 'pertence' : 'não pertence'}`, {anchor: 'middle', bold: true, color: inside ? C.g : C.r, size: 12});
  });
  reg('t_39', 'Domínio, contradomínio e imagem de f(x) = x²', p => {
    const N = +p.n, ex = +p.extra, dom = []; for (let i = -N; i <= N; i++) dom.push(i);
    const cod = []; for (let i = 0; i <= N * N + ex; i++) cod.push(i);
    const img = new Set(dom.map(x => x * x)), dy = Math.min(26, 300 / dom.length), cy = Math.min(26, 300 / Math.ceil(cod.length / 2));
    let s = `<ellipse cx="190" cy="230" rx="80" ry="160" fill="${C.soft}" stroke="${C.a}" stroke-width="2"/><ellipse cx="560" cy="230" rx="130" ry="160" fill="${C.soft}" stroke="${C.o}" stroke-width="2"/>`;
    const cpos = v => [520 + (v % 2) * 70, 230 - (Math.ceil(cod.length / 2) - 1) * cy / 2 + Math.floor(v / 2) * cy];
    dom.forEach((x, i) => {const y = 230 - (dom.length - 1) * dy / 2 + i * dy, [X, Y] = cpos(x * x); s += line(205, y - 4, X - 12, Y - 4, {color: C.mu, w: 1.2, op: 0.7}) + t(190, y, x, {anchor: 'middle', size: 12});});
    cod.forEach(v => {const [X, Y] = cpos(v); s += t(X, Y, v, {anchor: 'middle', size: 11, bold: img.has(v), color: img.has(v) ? C.g : C.mu});});
    return title('Cada x do domínio leva a um único x²', `Imagem (verde): ${img.size} elementos · contradomínio: ${cod.length}`) + s + t(190, 410, 'Domínio', {anchor: 'middle', size: 12}) + t(560, 410, 'Contradomínio', {anchor: 'middle', size: 12});
  });
  reg('t_40', 'Função afim: inclinação e intercepto', p => {
    const a = +p.a, b = +p.b, x = +p.x, z = a ? -b / a : NaN, f = v => a * v + b;
    const P = plot({x: [-6, 6], y: [-20, 20], box: [80, 75, 620, 290], fns: [{f, color: C.a}], pts: [{x, y: f(x), label: `f(${x}) = ${n(f(x))}`}, {x: 0, y: b, color: C.p, label: 'b'}, ...(a ? [{x: z, y: 0, color: C.g, label: 'zero'}] : [])], segs: [[x, f(x), x + 1, f(x), C.g, '5 4'], [x + 1, f(x), x + 1, f(x + 1), C.g, '5 4']]});
    return title(`f(x) = ${a}x + ${b}`, `Cada +1 em x muda f em a = ${a} (${a > 0 ? 'crescente' : a < 0 ? 'decrescente' : 'constante'})`) + P.s;
  });
  reg('t_41', 'Parábola na forma canônica', p => {
    const a = +p.a, h = +p.h, k = +p.k, f = x => a * (x - h) ** 2 + k;
    return title(`f(x) = ${a}(x − ${h})² + ${k}`, `Vértice (${h}, ${k}) · ${a > 0 ? 'mínimo' : 'máximo'} · eixo x = ${h}`) +
      plot({x: [-8, 8], y: [-12, 12], box: [80, 75, 620, 290], fns: [{f, color: C.a}], segs: [[h, -12, h, 12, C.p, '6 5']], pts: [{x: h, y: k, label: 'V', color: C.p}, {x: 0, y: f(0), label: 'f(0) = ' + n(f(0))}]}).s;
  });
  reg('t_42', 'Função modular: o gráfico em V', p => {
    const a = +p.a, h = +p.h, k = +p.k;
    return title(`f(x) = ${a}|x − ${h}| + ${k}`, `Vértice do V em (${h}, ${k})`) + plot({x: [-8, 8], y: [-6, 14], box: [80, 75, 620, 290], fns: [{f: x => a * Math.abs(x - h) + k, color: C.a}, {f: x => a * (x - h) + k, color: C.mu, dash: '5 5', domain: [-8, h]}], pts: [{x: h, y: k, label: 'vértice', color: C.p}]}).s;
  });
  reg('t_43', 'Composição de funções como máquinas', p => {
    const a = +p.a, b = +p.b, x = +p.x, f = v => a * v + b, g = v => v * v;
    const box = (X, Y, lab, c) => rect(X, Y, 120, 56, {fill: `color-mix(in srgb,${c} 18%,transparent)`, stroke: c, rx: 12}) + t(X + 60, Y + 34, lab, {anchor: 'middle', bold: true});
    const row = (Y, first, second, v1, v2, lab) => t(40, Y + 34, 'x = ' + x, {bold: true}) + arrow(120, Y + 28, 168, Y + 28) + box(170, Y, first[0], first[1]) + arrow(292, Y + 28, 340, Y + 28) + t(316, Y + 18, n(v1), {anchor: 'middle', size: 12}) + box(342, Y, second[0], second[1]) + arrow(464, Y + 28, 512, Y + 28) + t(520, Y + 34, lab + ' = ' + n(v2), {bold: true, color: C.a});
    return title(`f(x) = ${a}x + ${b}   g(x) = x²`, 'A ordem importa: f(g(x)) ≠ g(f(x))') +
      row(90, ['g', C.o], ['f', C.a], g(x), f(g(x)), 'f(g(x))') + row(190, ['f', C.a], ['g', C.o], f(x), g(f(x)), 'g(f(x))') +
      t(40, 320, `Inversa: f⁻¹(y) = (y − ${b})/${a}. f⁻¹(f(${x})) = ${n((f(x) - b) / a)} — a inversa desfaz f.`, {size: 13});
  });
  reg('t_44', 'Função exponencial', p => {
    const b = +p.b, x = +p.x;
    return title(`f(x) = ${b}^x`, b > 1 ? 'b > 1: crescente; cada +1 em x multiplica por b' : '0 < b < 1: decrescente') + plot({x: [-5, 5], y: [0, 12], box: [80, 75, 620, 290], fns: [{f: v => b ** v, color: C.a}], pts: [{x, y: b ** x, label: n(b ** x, 3)}, {x: 0, y: 1, color: C.p, label: '(0, 1)'}]}).s;
  });
  reg('t_45', 'Logaritmo do produto', p => {
    const b = +p.b, x = +p.x, y = +p.y, L = v => Math.log(v) / Math.log(b), X = Math.max(18, x * y * 1.05);
    return title(`log_${b}(${n(x)}·${n(y)}) = log_${b} ${n(x)} + log_${b} ${n(y)}`, `${n(L(x), 3)} + ${n(L(y), 3)} = ${n(L(x * y), 3)}`) +
      plot({x: [0, X], y: range([L(0.5), L(X), 0]), box: [80, 75, 620, 290], fns: [{f: v => v > 0 ? L(v) : NaN, color: C.a}], pts: [{x, y: L(x), label: 'x', color: C.o}, {x: y, y: L(y), label: 'y', color: C.g}, {x: x * y, y: L(x * y), label: 'xy', color: C.p}]}).s;
  });
  reg('t_46', 'Inequação logarítmica', p => {
    const b = +p.b, c = +p.c, x = +p.x, L = v => Math.log(v) / Math.log(b), front = b ** c, ok = L(x) > c, X = Math.max(18, front * 1.3);
    const P = plot({x: [0, X], y: [-4, 5], box: [80, 75, 620, 290], fns: [{f: v => v > 0 ? L(v) : NaN, color: C.a, label: 'log_b x'}, {f: () => c, color: C.o, dash: '6 5', label: 'y = c'}], pts: [{x: front, y: c, color: C.p, label: 'x = b^c'}, {x, y: L(x), color: ok ? C.g : C.r, label: ok ? 'satisfaz' : 'não satisfaz'}]});
    return title(`log_${b} x > ${c}`, `Solução: x ${b > 1 ? '>' : '<'} ${n(front, 3)}${b < 1 ? ' (base < 1 inverte o sentido)' : ''}${b < 1 ? ', com x > 0' : ''}`) + P.s;
  });
  const seqPlot = (vals, nn, label, color) => {const ks = vals.map((_, i) => i + 1); return plot({x: [0, vals.length + 1], y: range([...vals, 0]), box: [80, 75, 620, 290], xstep: Math.max(1, Math.ceil(vals.length / 10)), pts: vals.map((v, i) => ({x: i + 1, y: v, r: i + 1 === nn ? 8 : 5, color: i + 1 === nn ? C.o : C.a, label: i + 1 === nn ? label : ''})), xl: 'n'}).s;};
  reg('t_47', 'Progressão aritmética', p => {
    const a = +p.first, r = +p.r, N = +p.n, vals = Array.from({length: Math.max(N, 10)}, (_, i) => a + i * r);
    return title(`a₁ = ${a}, r = ${r}`, `aₙ = ${n(a + (N - 1) * r)} · soma até n = ${n(N * (2 * a + (N - 1) * r) / 2)} · pontos alinhados (crescimento linear)`) + seqPlot(vals, N, 'a' + N, C.a);
  });
  reg('t_48', 'Progressão geométrica', p => {
    const a = +p.first, q = +p.q, N = +p.n, vals = Array.from({length: 12}, (_, i) => a * q ** i);
    return title(`a₁ = ${a}, q = ${q}`, `aₙ = ${n(a * q ** (N - 1), 3)} · ${Math.abs(q) > 1 ? 'cresce em módulo' : Math.abs(q) < 1 ? 'tende a zero' : 'módulo constante'}${q < 0 ? ', alternando sinal' : ''}`) + seqPlot(vals, N, 'a' + N, C.a);
  });
  reg('t_49', 'Somas parciais e soma infinita', p => {
    const a = +p.a, r = +p.r, N = +p.n, pg = p.type === 'pg', S = k => pg ? (Math.abs(r - 1) < 1e-9 ? a * k : a * (1 - r ** k) / (1 - r)) : k * (2 * a + (k - 1) * r) / 2;
    const vals = Array.from({length: Math.max(N, 12)}, (_, i) => S(i + 1)), lim = pg && Math.abs(r) < 1 ? a / (1 - r) : null;
    const P = plot({x: [0, vals.length + 1], y: range([...vals, 0, lim ?? 0]), box: [80, 75, 620, 290], pts: vals.map((v, i) => ({x: i + 1, y: v, r: i + 1 === N ? 8 : 4, color: i + 1 === N ? C.o : C.a})), fns: lim !== null ? [{f: () => lim, color: C.g, dash: '6 5', label: 'limite ' + n(lim, 3)}] : [], xl: 'número de termos'});
    return title(`${pg ? 'PG' : 'PA'}: S_${N} = ${n(S(N), 4)}`, lim !== null ? '|q| < 1: as somas se aproximam de a/(1 − q)' : pg ? '|q| ≥ 1: a soma infinita não converge' : 'PA não constante: a soma cresce sem limite') + P.s;
  });
  reg('t_51', 'Funções trigonométricas', p => {
    const A = +p.A, k = +p.k, ph = deg(+p.phase), fn = p.fn, f = x => A * (fn === 'sin' ? Math.sin(k * x + ph) : fn === 'cos' ? Math.cos(k * x + ph) : Math.tan(k * x + ph));
    const per = (fn === 'tan' ? Math.PI : 2 * Math.PI) / k;
    return title(`f(x) = ${A}·${{sin: 'sen', cos: 'cos', tan: 'tg'}[fn]}(${k}x ${+p.phase >= 0 ? '+' : '−'} ${Math.abs(+p.phase)}°)`, `Período = ${n(per, 3)} rad · amplitude ${fn === 'tan' ? 'não definida' : A}`) +
      plot({x: [0, 4 * Math.PI], y: [-4, 4], box: [80, 75, 620, 290], xstep: Math.PI / 2, fns: [{f: x => fn === 'tan' && Math.abs(Math.cos(k * x + ph)) < 0.04 ? NaN : f(x), color: C.a}], segs: [[0, 0, per, 0, C.o]], pts: [{x: 0, y: f(0), label: 'x = 0'}]}).s + foot('Eixo x em radianos (marcas a cada π/2). O traço laranja mostra um período.');
  });
  const mat = (X, Y, M, lab, color = C.ink) => {const rows = M.length, cols = M[0].length, w = cols * 54 + 20, h = rows * 40 + 10;
    let s = path(`M${X + 10} ${Y} h-10 v${h} h10`, {color}) + path(`M${X + w - 10} ${Y} h10 v${h} h-10`, {color});
    M.forEach((row, i) => row.forEach((v, j) => {s += t(X + 37 + j * 54, Y + 32 + i * 40, n(v), {anchor: 'middle', size: 16, color});}));
    return s + (lab ? t(X + w / 2, Y - 12, lab, {anchor: 'middle', bold: true, color}) : '');};
  reg('t_54', 'Operações com matrizes', p => {
    const a = +p.a, b = +p.b, A = [[a, 1], [0, b]], B = [[1, 0], [1, 1]], mul = (X, Y) => X.map((r, i) => Y[0].map((_, j) => r.reduce((s, v, k) => s + v * Y[k][j], 0)));
    const R = p.op === 'sum' ? A.map((r, i) => r.map((v, j) => v + B[i][j])) : p.op === 'ab' ? mul(A, B) : mul(B, A);
    const [L1, L2] = p.op === 'ba' ? ['B', 'A'] : ['A', 'B'];
    return title({sum: 'A + B: soma termo a termo', ab: 'A·B: linha de A × coluna de B', ba: 'B·A: a ordem muda o resultado'}[p.op], `Traço do resultado = ${n(R[0][0] + R[1][1])}`) +
      mat(70, 150, p.op === 'ba' ? B : A, L1, C.a) + t(230, 205, p.op === 'sum' ? '+' : '·', {size: 26}) + mat(260, 150, p.op === 'ba' ? A : B, L2, C.o) + t(420, 205, '=', {size: 26}) + mat(460, 150, R, 'Resultado', C.g);
  });
  reg('t_55', 'Determinante: produtos das diagonais', p => {
    const a = +p.a, d = +p.d, three = String(p.size) === '3', M = three ? [[a, 1, 0], [2, d, 1], [0, 3, 1]] : [[a, 2], [3, d]], det = three ? a * d - 3 * a - 2 : a * d - 6;
    let s = mat(250, 120, M, '', C.ink);
    if (three) s += mat(250, 120, M.map(r => [...r, r[0], r[1]]), '', C.ink).replace(/<path[^>]*\/>/g, '') + t(500, 110, 'Sarrus: repita as 2 primeiras colunas', {size: 12, color: C.mu});
    s += line(270, 140, 270 + (three ? 3 : 2) * 54, 140 + (three ? 3 : 2) * 40, {color: C.g, w: 3, op: 0.6}) + line(270 + (three ? 3 : 2) * 54, 140, 270, 140 + (three ? 3 : 2) * 40, {color: C.r, w: 3, op: 0.6});
    return title(`det = ${n(det)}`, three ? 'Soma das diagonais principais (verde) menos as secundárias (vermelho)' : 'ad − bc: diagonal principal menos a secundária') + s + foot(det ? 'det ≠ 0: a matriz é invertível.' : 'det = 0: a matriz não tem inversa.');
  });
  const twoLines = (f1, f2, l1, l2, P) => plot({x: [-10, 10], y: [-10, 10], box: [190, 70, 380, 300], fns: [{f: f1, color: C.a, label: l1}, {f: f2, color: C.o, label: l2}], pts: P ? [{...P, color: C.g}] : []}).s;
  reg('t_56', 'Sistema linear: interseção das retas', p => {
    const s = +p.s, tt = +p.t, x = (s + tt) / 3, y = s - x;
    return title('x + y = s  e  2x − y = t', `Somando as equações: 3x = s + t → x = ${n(x)}, y = ${n(y)}`) + twoLines(z => s - z, z => 2 * z - tt, 'x + y = ' + s, '2x − y = ' + tt, {x, y, label: `(${n(x)}, ${n(y)})`});
  });
  reg('t_57', 'Discussão de um sistema', p => {
    const k = +p.k, b = +p.b, det = k - 1;
    const cls = det ? 'possível e determinado (retas concorrentes)' : b === 2 ? 'possível e indeterminado (retas coincidentes)' : 'impossível (retas paralelas)';
    const y = det ? (b - 2) / det : NaN, x = 2 - y;
    return title(`x + y = 2  e  x + ${k}y = ${b}`, `det = ${n(det)}: ${cls}`) + twoLines(z => 2 - z, z => k ? (b - z) / k : NaN, 'x + y = 2', `x + ${k}y = ${b}`, det ? {x, y, label: `(${n(x)}, ${n(y)})`} : null) +
      (k === 0 ? t(380, 400, `Com k = 0 a segunda reta é vertical: x = ${b}`, {anchor: 'middle', size: 12, color: C.mu}) : '');
  });
  reg('t_58', 'Princípio fundamental da contagem', p => {
    const N = +p.n, k = +p.k, rep = p.repeat === 'yes', w = Math.min(100, 600 / k);
    let s = '', total = 1;
    for (let i = 0; i < k; i++) {const c = rep ? N : N - i; total *= Math.max(0, c); s += rect(80 + i * w, 150, w - 12, 80, {fill: C.soft, stroke: C.a, rx: 10}) + t(80 + i * w + (w - 12) / 2, 200, c, {anchor: 'middle', size: 22, bold: true}) + (i < k - 1 ? t(80 + (i + 1) * w - 6, 196, '×', {anchor: 'middle', size: 16, color: C.mu}) : '');}
    return title(`${k} posições com ${N} símbolos ${rep ? 'com' : 'sem'} repetição`, 'Cada caixa mostra quantas escolhas restam naquela posição') + s + tag(80, 290, `Total = ${n(total)} senhas`, {color: C.a, bold: true, size: 15});
  });
  reg('t_59', 'Arranjos e combinações', p => {
    const N = +p.n, k = Math.min(+p.k, N), A = K.fact(N) / K.fact(N - k), Cc = A / K.fact(k);
    let s = '';
    for (let i = 0; i < N; i++) s += circ(110 + i * 58, 170, 22, {fill: i < k ? C.a : C.soft, stroke: C.a}) + t(110 + i * 58, 176, String.fromCharCode(65 + i), {anchor: 'middle', bold: true, color: i < k ? '#fff' : C.ink});
    return title(`Escolher ${k} de ${n(N)} objetos`, 'Arranjo: a ordem importa. Combinação: só o grupo importa.') + s +
      tag(80, 260, `Arranjos A(${N},${k}) = ${n(A)}`, {size: 14}) + tag(80, 300, `Combinações C(${N},${k}) = A ÷ ${k}! = ${n(Cc)}`, {size: 14, color: C.a}) + tag(80, 340, `Permutações de todos = ${N}! = ${n(K.fact(N))}`, {size: 14});
  });
  reg('t_60', 'Anagramas com letras repetidas', p => {
    const a = +p.a, b = +p.b, c = +p.c, word = 'A'.repeat(a) + 'B'.repeat(b) + 'C'.repeat(c), T = a + b + c, w = Math.min(60, 640 / Math.max(T, 1));
    const P = K.fact(T) / (K.fact(a) * K.fact(b) * K.fact(c));
    return title(`${T}! / (${a}!·${b}!·${c}!) = ${n(P)} sequências`, 'Trocar duas letras iguais não cria sequência nova') + [...word].map((ch, i) => rect(60 + i * w, 160, w - 8, w - 8, {fill: {A: C.a, B: C.o, C: C.g}[ch], rx: 8}) + t(60 + i * w + (w - 8) / 2, 160 + (w - 8) / 2 + 7, ch, {anchor: 'middle', bold: true, color: '#fff', size: 18})).join('');
  });
  reg('t_61', 'Espaço amostral de dois dados', p => {
    const S = +p.s, T = +p.target, sz = Math.min(40, 300 / S); let fav = 0;
    const g = K.grid(S, S, 230, 70, sz, (k, i, j) => {const hit = i + j + 2 === T; if (hit) fav++; return hit ? C.o : C.soft;});
    let lab = ''; for (let i = 0; i < S; i++) lab += t(230 + i * sz + sz / 2 - 2, 62, i + 1, {anchor: 'middle', size: 11, color: C.mu}) + t(218, 70 + i * sz + sz / 2 + 2, i + 1, {anchor: 'end', size: 11, color: C.mu});
    return title(`Soma ${T} com dados de ${S} faces`, `${fav} casos favoráveis em ${S * S}: P = ${n(fav / (S * S) * 100)}%`) + g + lab;
  });
  reg('t_62', 'Árvore de probabilidades', p => {
    const R = +p.r, B = +p.b, T = R + B, rep = p.replace === 'yes', p1 = R / T, p2 = rep ? R / T : (R - 1) / (T - 1), q2 = rep ? B / T : B / (T - 1);
    const node = (x, y, lab, c) => circ(x, y, 18, {fill: c}) + t(x, y + 5, lab, {anchor: 'middle', bold: true, color: '#fff', size: 13});
    let s = node(90, 210, '•', C.mu) + line(108, 205, 262, 125) + line(108, 215, 262, 295) + t(170, 150, n(p1, 3), {size: 12}) + t(170, 285, n(B / T, 3), {size: 12}) + node(280, 120, 'V', C.r) + node(280, 300, 'A', C.b);
    s += line(298, 115, 452, 70) + line(298, 125, 452, 170) + t(370, 82, n(p2, 3), {size: 12}) + t(370, 160, n(1 - p2, 3), {size: 12}) + node(470, 65, 'V', C.r) + node(470, 175, 'A', C.b);
    s += t(500, 70, `P(V,V) = ${n(p1 * p2 * 100)}%`, {bold: true, color: C.r});
    return title(`${R} vermelhas, ${B} azuis, ${rep ? 'com' : 'sem'} reposição`, rep ? 'Com reposição os sorteios são independentes' : 'Sem reposição o 2º sorteio depende do 1º') + s + foot('P(V₁ e V₂) = P(V₁) · P(V₂ | V₁): multiplique ao longo do ramo.');
  });
  reg('t_63', 'Triângulo de Pascal e binômio', p => {
    const N = +p.n, a = +p.a, b = +p.b; let s = '';
    for (let row = 0; row <= N; row++) for (let k = 0; k <= row; k++) {const x = 380 + (k - row / 2) * 62, y = 80 + row * 36; s += circ(x, y - 5, 16, {fill: row === N ? C.a : C.soft}) + t(x, y, K.comb(row, k), {anchor: 'middle', size: 12, bold: row === N, color: row === N ? '#fff' : C.ink});}
    return title(`(${a} + ${b})^${N} = ${n((a + b) ** N)}`, `A linha ${N} dá os coeficientes C(${N},k) de aⁿ⁻ᵏbᵏ`) + s;
  });
  reg('t_66', 'Tronco de pirâmide em corte', p => {
    const L = +p.side, r = +p.ratio, h = +p.h, s = 240 / Math.max(L, h), W = L * s, w = W * r, H = h * s, y = 340, cx = 380;
    return title('V = (h/3)(B + b + √(Bb))', r ? 'Corte de uma pirâmide paralelo à base' : 'Razão 0: pirâmide completa') +
      path(`M${cx - W / 2} ${y} L${cx + W / 2} ${y} L${cx + w / 2} ${y - H} L${cx - w / 2} ${y - H}Z`, {fill: 'color-mix(in srgb,var(--v-accent) 18%,transparent)', color: C.a}) +
      (r < 1 ? path(`M${cx - w / 2} ${y - H} L${cx} ${y - H / (1 - r)} L${cx + w / 2} ${y - H}`, {color: C.mu, dash: '5 5'}) : '') + line(cx, y, cx, y - H, {color: C.o, dash: '5 4'}) + t(cx + 8, y - H / 2, 'h = ' + h, {bold: true, color: C.o}) +
      t(cx, y + 22, 'lado ' + L, {anchor: 'middle'}) + tag(40, 110, 'V = ' + n(h / 3 * (L * L + (L * r) ** 2 + L * L * r)) + ' cm³', {color: C.a});
  });
  reg('t_67', 'Cilindro e cone: vista lateral', p => {
    const r = +p.r, h = +p.h, s = 220 / Math.max(2 * r, h), W = 2 * r * s, H = h * s, y = 340;
    return title('O cone tem 1/3 do volume do cilindro', `Geratriz g = √(r² + h²) = ${n(Math.hypot(r, h))} cm`) +
      rect(200 - W / 2, y - H, W, H, {fill: 'color-mix(in srgb,var(--v-accent) 18%,transparent)', stroke: C.a, rx: 0}) + path(`M${540 - W / 2} ${y} L${540 + W / 2} ${y} L540 ${y - H}Z`, {fill: 'color-mix(in srgb,var(--v-orange) 22%,transparent)', color: C.o}) +
      line(540, y - H, 540 + W / 2, y, {color: C.r, w: 3}) + t(200, y + 22, `cilindro: ${n(Math.PI * r * r * h)} cm³`, {anchor: 'middle'}) + t(540, y + 22, `cone: ${n(Math.PI * r * r * h / 3)} cm³`, {anchor: 'middle'});
  });
  reg('t_69', 'Contagem de vértices, arestas e faces', p => {
    const N = Math.round(+p.n), pyr = p.shape === 'pyramid', V = pyr ? N + 1 : 2 * N, A = pyr ? 2 * N : 3 * N, F = pyr ? N + 1 : N + 2;
    const poly = Array.from({length: N}, (_, i) => [200 + Math.cos(i / N * Math.PI * 2 - Math.PI / 2) * 110, 230 + Math.sin(i / N * Math.PI * 2 - Math.PI / 2) * 110]);
    return title(`${pyr ? 'Pirâmide' : 'Prisma'} de base com ${N} lados`, 'Base vista de cima') + path('M' + poly.map(q => q.join(' ')).join(' L') + 'Z', {fill: C.soft, color: C.a}) + poly.map(q => circ(q[0], q[1], 5, {fill: C.o})).join('') +
      bars([{label: 'Vértices', value: V}, {label: 'Arestas', value: A, color: C.o}, {label: 'Faces', value: F, color: C.g}], {box: [380, 90, 340, 250]}) + foot(`V − A + F = ${V} − ${A} + ${F} = ${V - A + F} (relação de Euler)`);
  });
  reg('t_70', 'Esfera e cubo em corte', p => {
    const a = +p.a, out = p.mode === 'out', s = out ? 150 / a : 220 / a, W = a * s;
    return title(out ? 'Corte pela diagonal: a esfera passa pelos vértices' : 'Corte pelo meio: a esfera toca as faces', `Raio = ${n(out ? a * Math.sqrt(3) / 2 : a / 2)} cm`) +
      (out ? rect(380 - W * Math.SQRT2 / 2, 230 - W / 2, W * Math.SQRT2, W, {stroke: C.a, fill: C.soft, rx: 0}) + circ(380, 230, W * Math.sqrt(3) / 2, {stroke: C.o, w: 3}) + line(380 - W * Math.SQRT2 / 2, 230 + W / 2, 380 + W * Math.SQRT2 / 2, 230 - W / 2, {color: C.r, dash: '5 4'})
        : rect(380 - W / 2, 230 - W / 2, W, W, {stroke: C.a, fill: C.soft, rx: 0}) + circ(380, 230, W / 2, {stroke: C.o, w: 3}));
  });
  reg('t_72', 'Posição relativa de duas retas', p => {
    const a1 = +p.a1, b1 = +p.b1, a2 = +p.a2, b2 = +p.b2, par = a1 === a2, x = par ? NaN : (b2 - b1) / (a1 - a2);
    const pos = par ? (b1 === b2 ? 'coincidentes' : 'paralelas') : a1 * a2 === -1 ? 'perpendiculares' : 'concorrentes';
    return title(`y = ${a1}x + ${b1}  e  y = ${a2}x + ${b2}`, 'Retas ' + pos + (par ? '' : ` · interseção (${n(x)}, ${n(a1 * x + b1)})`)) + twoLines(z => a1 * z + b1, z => a2 * z + b2, 'r₁', 'r₂', par ? null : {x, y: a1 * x + b1, label: 'P'});
  });
  reg('t_75', 'Dispersão em torno da média', p => {
    const data = [+p.a, 5, 5, 5, +p.b], m = data.reduce((s, x) => s + x, 0) / 5, sample = p.type === 'sample', v = data.reduce((s, x) => s + (x - m) ** 2, 0) / (sample ? 4 : 5);
    const L = K.nline(70, 690, 0, 20, 300, [], {step: 2}); let s = L.s, seen = {};
    data.forEach(x => {const k = seen[x] = (seen[x] || 0) + 1, y = 300 - 24 * k; s += line(L.sx(m), y, L.sx(x), y, {color: C.o, w: 3, op: 0.7}) + circ(L.sx(x), y, 9, {fill: C.a});});
    s += line(L.sx(m), 120, L.sx(m), 300, {color: C.g, dash: '6 5'}) + t(L.sx(m), 112, 'média ' + n(m), {anchor: 'middle', bold: true, color: C.g});
    return title(`Variância ${sample ? 'amostral (÷4)' : 'populacional (÷5)'} = ${n(v)}`, `Desvio padrão = ${n(Math.sqrt(v), 3)} · os traços laranja são os desvios`) + s;
  });
  reg('t_77', 'Juros compostos × simples', p => {
    const Cc = +p.C, i = p.i / 100, N = +p.n, comp = x => Cc * (1 + i) ** x, sim = x => Cc * (1 + i * x);
    return title(`Em ${N} meses: composto R$ ${n(comp(N))} · simples R$ ${n(sim(N))}`, 'Juros sobre juros: a curva composta acelera') +
      plot({x: [0, 48], y: [0, Math.max(comp(48), Cc * 1.2) * 1.05], box: [80, 75, 620, 290], fns: [{f: comp, color: C.a, label: 'composto'}, {f: sim, color: C.o, label: 'simples', dash: '6 5'}], pts: [{x: N, y: comp(N)}], xl: 'meses', yl: 'R$'}).s;
  });
  reg('t_78', 'À vista ou parcelado', p => {
    const P = +p.P, d = p.d / 100, i = p.i / 100, N = +p.n, vista = P * (1 - d), pmt = i ? P * i / (1 - (1 + i) ** -N) : P / N;
    let s = bars([{label: 'À vista', value: vista, color: C.g}, {label: `${N}× de R$ ${n(pmt)}`, value: pmt * N, color: C.o}], {unit: '', box: [90, 90, 300, 260], fmt: v => 'R$ ' + n(v)});
    const w = Math.min(14, 300 / N); for (let k = 0; k < N; k++) s += rect(430 + (k % 20) * (w + 2), 120 + Math.floor(k / 20) * 40, w, 30, {fill: C.o, op: 0.75, rx: 2});
    return title('Comparando o desembolso total', `Diferença: R$ ${n(pmt * N - vista)}`) + s + t(430, 100, 'cada barra = uma prestação', {size: 12, color: C.mu});
  });
  reg('t_79', 'Dispositivo de Briot-Ruffini', p => {
    const co = [1, +p.a, +p.b, +p.c], r = +p.r, out = [co[0]]; for (let k = 1; k < 4; k++) out.push(co[k] + out[k - 1] * r);
    let s = line(140, 120, 140, 260, {w: 2.4}) + line(110, 200, 620, 200, {w: 2.4}) + t(120, 180, r, {anchor: 'middle', size: 20, bold: true, color: C.o});
    co.forEach((v, k) => {s += t(200 + k * 110, 170, n(v), {anchor: 'middle', size: 20}) + t(200 + k * 110, 240, n(out[k]), {anchor: 'middle', size: 20, bold: true, color: k === 3 ? C.r : C.a}); if (k) s += arrow(200 + (k - 1) * 110 + 20, 235, 200 + k * 110 - 18, 188, {color: C.mu, w: 1.2, head: 7});});
    return title(`x³ + ${co[1]}x² + ${co[2]}x + ${co[3]} dividido por (x − ${r})`, `Quociente x² + ${n(out[1])}x + ${n(out[2])} · resto ${n(out[3])}${out[3] === 0 ? ' → r é raiz' : ''}`) + s + foot('Baixe o 1º coeficiente; multiplique por r e some ao próximo.');
  });
  reg('t_80', 'Teorema do resto', p => {
    const k = +p.k, r = +p.r, P = x => x ** 3 - 4 * x + k;
    return title(`P(x) = x³ − 4x + ${k}`, `Resto da divisão por (x − ${r}) = P(${r}) = ${n(P(r))}${P(r) === 0 ? ': r é raiz' : ''}`) + plot({x: [-4, 4], y: [-20, 20], box: [80, 75, 620, 290], fns: [{f: P, color: C.a}], pts: [{x: r, y: P(r), label: `P(${r}) = ${n(P(r))}`, color: P(r) ? C.o : C.g}]}).s;
  });
  reg('t_81', 'Raízes e relações de Girard', p => {
    const r = [+p.r1, +p.r2, +p.r3], P = x => (x - r[0]) * (x - r[1]) * (x - r[2]), S1 = r[0] + r[1] + r[2], S2 = r[0] * r[1] + r[0] * r[2] + r[1] * r[2], S3 = r[0] * r[1] * r[2];
    return title(`P(x) = x³ − ${S1}x² + ${S2}x − ${S3}`, `S₁ = ${S1} · S₂ = ${S2} · S₃ = ${S3}`) + plot({x: [-6, 6], y: [-40, 40], box: [80, 75, 620, 290], fns: [{f: P, color: C.a}], pts: r.map((x, i) => ({x, y: 0, color: C.g, label: 'r' + (i + 1)}))}).s;
  });
  reg('t_84', 'Quadro de sinais', p => {
    const a = +p.a, b = +p.b, x = +p.x, quot = p.mode === 'quot', f = v => quot ? (v - a) / (v - b) : (v - a) * (v - b), val = f(x), ok = Number.isFinite(val) && val >= 0;
    const P = plot({x: [-8, 8], y: [-10, 10], box: [80, 60, 620, 230], fns: [{f: v => quot && Math.abs(v - b) < 0.05 ? NaN : f(v), color: C.a}], pts: [{x, y: val, color: ok ? C.g : C.r, label: ok ? 'satisfaz' : 'não satisfaz'}]});
    const L = K.nline(80, 700, -8, 8, 345, [{v: a, label: 'a'}, {v: b, label: 'b', open: quot}], {step: 2});
    const seg = (x0, x1, pos) => line(L.sx(x0), 345, L.sx(x1), 345, {color: pos ? C.g : C.r, w: 7, op: 0.55});
    return title(quot ? `(x − ${a})/(x − ${b}) ≥ 0` : `(x − ${a})(x − ${b}) ≥ 0`, `Solução: x ≤ ${a} ou x ${quot ? '>' : '≥'} ${b}${quot ? ' (b excluído: anula o denominador)' : ''}`) + P.s + seg(-8, a, true) + seg(a, b, false) + seg(b, 8, true) + L.s;
  });
  reg('t_85', 'Inequações modulares, exponenciais e logarítmicas', p => {
    const k = +p.k, x = +p.x, m = p.mode, f = v => m === 'mod' ? Math.abs(v) : m === 'exp' ? 2 ** v : (v > 0 ? Math.log2(v) : NaN), ok = f(x) <= k;
    const sol = m === 'mod' ? `−${n(k)} ≤ x ≤ ${n(k)}` : m === 'exp' ? `x ≤ log₂ ${n(k)} = ${n(Math.log2(k), 3)}` : `0 < x ≤ 2^${n(k)} = ${n(2 ** k, 3)}`;
    return title({mod: '|x| ≤ k', exp: '2ˣ ≤ k', log: 'log₂ x ≤ k'}[m] + ` com k = ${n(k)}`, 'Solução: ' + sol) +
      plot({x: [-5, 8], y: [-3, 10], box: [80, 75, 620, 290], fns: [{f, color: C.a, label: 'lado esquerdo'}, {f: () => k, color: C.o, dash: '6 5', label: 'k'}], pts: [{x, y: f(x), color: ok ? C.g : C.r, label: ok ? 'satisfaz' : 'não satisfaz'}]}).s;
  });
  const unit = (cx, cy, R, angs) => {let s = circ(cx, cy, R, {stroke: C.line, w: 2}) + line(cx - R - 20, cy, cx + R + 20, cy, {color: C.mu, w: 1}) + line(cx, cy - R - 20, cx, cy + R + 20, {color: C.mu, w: 1});
    angs.forEach(([a, c, lab]) => {const x = cx + Math.cos(deg(a)) * R, y = cy - Math.sin(deg(a)) * R; s += line(cx, cy, x, y, {color: c, w: 2.6}) + circ(x, y, 6, {fill: c}) + t(x + (x > cx ? 10 : -10), y - 8, lab, {anchor: x > cx ? 'start' : 'end', bold: true, color: c, size: 13});}); return s;};
  reg('t_86', 'Fórmulas de adição no ciclo', p => {
    const a = +p.a, b = +p.b, s = Math.sin(deg(a + b));
    return title(`sen(${a}° + ${b}°) = ${n(s, 4)}`, `sen a·cos b + cos a·sen b = ${n(Math.sin(deg(a)) * Math.cos(deg(b)) + Math.cos(deg(a)) * Math.sin(deg(b)), 4)}`) +
      unit(260, 235, 140, [[a, C.a, 'a'], [b, C.o, 'b'], [a + b, C.g, 'a + b']]) + tag(470, 170, `cos 2a = ${n(Math.cos(deg(2 * a)), 4)}`) + tag(470, 210, `sen(a/2) = ${n(Math.sin(deg(a / 2)), 4)}`) + tag(470, 250, `sen(a+b) = ${n(s, 4)}`, {color: C.g});
  });
  reg('t_87', 'Soma de senos em produto', p => {
    const a = +p.a, b = +p.b, sum = Math.sin(deg(a)) + Math.sin(deg(b)), prod = 2 * Math.sin(deg((a + b) / 2)) * Math.cos(deg((a - b) / 2));
    return title(`sen ${a}° + sen ${b}° = ${n(sum, 4)}`, `2·sen((a+b)/2)·cos((a−b)/2) = ${n(prod, 4)}`) + unit(260, 235, 140, [[a, C.a, 'a'], [b, C.o, 'b'], [(a + b) / 2, C.g, '(a+b)/2']]) +
      t(470, 200, 'A média dos ângulos e a metade', {size: 13}) + t(470, 222, 'da diferença geram o produto.', {size: 13});
  });
  reg('t_88', 'Equação trigonométrica sen x = c', p => {
    const c = +p.c, x = +p.x, s1 = Math.asin(c) * 180 / Math.PI, sols = [((s1 % 360) + 360) % 360, 180 - s1].map(v => ((v % 360) + 360) % 360), ok = Math.sin(deg(x)) >= c;
    return title(`sen x = ${c} em [0°, 360°)`, 'Soluções: ' + [...new Set(sols.map(v => Math.round(v * 10) / 10))].map(v => n(v) + '°').join(' e ')) +
      plot({x: [0, 360], y: [-1.3, 1.3], box: [80, 75, 620, 290], xstep: 45, fns: [{f: v => Math.sin(deg(v)), color: C.a}, {f: () => c, color: C.o, dash: '6 5'}], pts: [...sols.map(v => ({x: v, y: c, color: C.g})), {x, y: Math.sin(deg(x)), color: ok ? C.p : C.r, label: `x = ${x}°`}], xl: 'graus'}).s;
  });
  reg('t_89', 'Funções trigonométricas inversas', p => {
    const u = +p.u, th = +p.theta, as = Math.asin(u) * 180 / Math.PI, back = Math.asin(Math.sin(deg(th))) * 180 / Math.PI;
    return title(`arcsen ${u} = ${n(as)}°`, `arcsen(sen ${th}°) = ${n(back)}° ${Math.abs(back - th) < 0.01 ? '(igual a θ)' : '(diferente de θ: o arcsen devolve um ângulo entre −90° e 90°)'}`) +
      plot({x: [-1, 1], y: [-100, 190], box: [80, 75, 620, 290], xstep: 0.25, ystep: 30, fns: [{f: v => Math.asin(v) * 180 / Math.PI, color: C.a, label: 'arcsen'}, {f: v => Math.acos(v) * 180 / Math.PI, color: C.o, label: 'arccos'}], pts: [{x: u, y: as, color: C.a}, {x: u, y: Math.acos(u) * 180 / Math.PI, color: C.o}]}).s;
  });
  reg('t_96', 'Permutação circular', p => {
    const N = +p.n, k = +p.k; let s = circ(260, 230, 110, {fill: C.soft, stroke: C.line});
    for (let i = 0; i < N; i++) {const a = i / N * Math.PI * 2 - Math.PI / 2; s += circ(260 + Math.cos(a) * 140, 230 + Math.sin(a) * 140, 20, {fill: K.PAL[i % 8]}) + t(260 + Math.cos(a) * 140, 236, i + 1, {anchor: 'middle', bold: true, color: '#fff'});}
    return title(`${N} pessoas em volta da mesa: (${N} − 1)! = ${n(K.fact(N - 1))}`, 'Girar todos juntos não cria uma ordem nova') + s +
      tag(450, 200, `${k} objetos iguais em ${N} categorias:`) + tag(450, 240, `C(${N + k - 1}, ${k}) = ${n(K.comb(N + k - 1, k))}`, {color: C.a});
  });
  reg('t_97', 'Inclusão-exclusão', p => {
    const oA = +p.onlyA, b = +p.both, oB = +p.onlyB, ne = +p.neither;
    return title(`|A ∪ B| = |A| + |B| − |A ∩ B| = ${oA + b} + ${b + oB} − ${b} = ${oA + b + oB}`, 'A interseção seria contada duas vezes') +
      rect(60, 70, 640, 310, {stroke: C.line, fill: C.s}) + circ(300, 225, 120, {fill: 'color-mix(in srgb,var(--v-accent) 16%,transparent)', stroke: C.a, w: 2.5}) + circ(460, 225, 120, {fill: 'color-mix(in srgb,var(--v-orange) 16%,transparent)', stroke: C.o, w: 2.5}) +
      t(240, 232, oA, {anchor: 'middle', size: 26, bold: true}) + t(380, 232, b, {anchor: 'middle', size: 26, bold: true, color: C.p}) + t(520, 232, oB, {anchor: 'middle', size: 26, bold: true}) + t(110, 360, 'fora: ' + ne, {size: 14}) + t(250, 95, 'A', {bold: true, color: C.a}) + t(520, 95, 'B', {bold: true, color: C.o});
  });
  reg('t_98', 'Distribuição binomial', p => {
    const N = +p.n, pr = +p.p, k = +p.k, items = Array.from({length: N + 1}, (_, i) => ({label: String(i), value: K.comb(N, i) * pr ** i * (1 - pr) ** (N - i) * 100, color: i === k ? C.o : C.a}));
    return title(`P(X = ${k}) = ${n(items[k] ? items[k].value : 0)}%`, `n = ${N}, p = ${pr} · média np = ${n(N * pr)}`) + bars(items, {box: [70, 90, 620, 270], fmt: v => v >= 1 ? n(v, 1) : ''}) + foot('Barras: probabilidade (%) de cada número de sucessos.');
  });
  reg('t_100', 'Algoritmo de Euclides', p => {
    let a = Math.round(+p.a), b = Math.round(+p.b); const rows = [];
    if (a < b) [a, b] = [b, a];
    while (b && rows.length < 9) {rows.push([a, b, Math.floor(a / b), a % b]); [a, b] = [b, a % b];}
    return title('MDC = ' + a, 'Divida o maior pelo menor e continue com o resto até zerar') + rows.map(([x, y, q, rr], i) => t(80, 100 + i * 32, `${x} = ${q} × ${y} + ${rr}`, {size: 16, color: rr ? C.ink : C.g, bold: !rr})).join('') +
      (rows.length ? bars(rows.map((r, i) => ({label: 'passo ' + (i + 1), value: r[3], color: r[3] ? C.a : C.g})), {box: [430, 90, 290, 260]}) : '');
  });
  const clock = (cx, cy, R, m, marks) => {let s = circ(cx, cy, R, {stroke: C.line, w: 2});
    for (let i = 0; i < m; i++) {const a = i / m * Math.PI * 2 - Math.PI / 2, mk = marks.filter(q => q.v === i); s += circ(cx + Math.cos(a) * R, cy + Math.sin(a) * R, mk.length ? 15 : 11, {fill: mk.length ? mk[0].color : C.soft}) + t(cx + Math.cos(a) * R, cy + Math.sin(a) * R + 4, i, {anchor: 'middle', size: 11, bold: !!mk.length, color: mk.length ? '#fff' : C.ink});}
    return s;};
  reg('t_101', 'Relógio modular', p => {
    const m = +p.m, a = +p.a, b = +p.b, ra = ((a % m) + m) % m, rb = ((b % m) + m) % m;
    return title(`${a} ≡ ${ra} e ${b} ≡ ${rb} (mod ${m})`, ra === rb ? 'Mesmo resto: são congruentes' : 'Restos diferentes: não são congruentes') + clock(270, 235, 140, m, [{v: ra, color: C.a}, {v: rb, color: rb === ra ? C.g : C.o}]) +
      tag(470, 200, `(a + b) mod ${m} = ${((a + b) % m + m) % m}`);
  });
  reg('t_102', 'Soluções inteiras de ax + by = c', p => {
    const a = +p.a, b = +p.b, c = +p.c, tt = +p.t, d = K.gcd(a, b), ok = c % d === 0;
    let x0 = NaN, y0 = NaN; if (ok) for (let x = -60; x <= 60; x++) if ((c - a * x) % b === 0) {x0 = x; y0 = (c - a * x) / b; break;}
    const pts = ok ? [-3, -2, -1, 0, 1, 2, 3].map(k => ({x: x0 + b / d * k, y: y0 - a / d * k, r: k === tt ? 8 : 5, color: k === tt ? C.o : C.g, label: k === tt ? `(${x0 + b / d * k}, ${y0 - a / d * k})` : ''})) : [];
    const X = ok ? Math.max(10, ...pts.map(q => Math.abs(q.x))) + 2 : 10, Y = ok ? Math.max(10, ...pts.map(q => Math.abs(q.y))) + 2 : 10;
    return title(`${a}x + ${b}y = ${c}`, ok ? `MDC(${a}, ${b}) = ${d} divide ${c}: infinitas soluções inteiras, espaçadas igualmente` : `MDC(${a}, ${b}) = ${d} não divide ${c}: sem solução inteira`) + plot({x: [-X, X], y: [-Y, Y], box: [80, 75, 620, 290], fns: [{f: x => (c - a * x) / b, color: C.a}], pts}).s;
  });
  reg('t_103', 'Potências modulares e Euler', p => {
    const a = +p.a, m = +p.m, phi = Array.from({length: m}, (_, i) => i).filter(i => i && K.gcd(i, m) === 1).length || 1, seq = []; let v = 1;
    for (let k = 1; k <= Math.min(phi, 16); k++) {v = v * a % m; seq.push(v);}
    return title(`φ(${m}) = ${phi} · MDC(${a}, ${m}) = ${K.gcd(a, m)}`, `Potências de ${a} mod ${m}: ${seq.join(', ')}`) + clock(270, 235, 140, m, seq.map((q, i) => ({v: q, color: i === seq.length - 1 ? C.o : C.a}))) +
      t(470, 220, K.gcd(a, m) === 1 ? `a^φ(m) ≡ ${seq[seq.length - 1]} (mod ${m})` : 'a e m não são primos entre si', {bold: true, color: C.o});
  });
  reg('t_104', 'Casa dos pombos', p => {
    const N = +p.N, k = +p.k, base = Math.floor(N / k), extra = N % k;
    return title(`${N} objetos em ${k} caixas`, `Alguma caixa recebe pelo menos ⌈${N}/${k}⌉ = ${Math.ceil(N / k)}`) + bars(Array.from({length: k}, (_, i) => ({label: 'cx ' + (i + 1), value: base + (i < extra ? 1 : 0), color: i < extra ? C.o : C.a})), {box: [70, 90, 620, 260]});
  });
  reg('t_105', 'Indução: o próximo degrau', p => {
    const N = Math.min(+p.n, 30), sz = Math.min(18, 300 / (N + 1)); let s = '';
    for (let i = 1; i <= N + 1; i++) for (let j = 0; j < i; j++) s += rect(80 + j * sz, 360 - i * sz, sz - 2, sz - 2, {fill: i === N + 1 ? C.o : C.a, rx: 2, op: i === N + 1 ? 0.9 : 0.75});
    const step = {base: 'Base: para n = 1, 1 = 1·2/2.', step: `Passo: S(${N}+1) = S(${N}) + (${N}+1).`, example: `Exemplo: 1 + … + ${N} = ${N * (N + 1) / 2}.`}[p.proof] || '';
    return title(`1 + 2 + … + ${N} = ${N}(${N} + 1)/2 = ${N * (N + 1) / 2}`, 'A nova linha (laranja) leva de n para n + 1') + s + tag(420, 150, step, {size: 13});
  });
  reg('t_106', 'Média aritmética × média geométrica', p => {
    const a = +p.a, b = +p.b, s = 420 / (a + b), R = (a + b) / 2 * s, cx = 380, y = 340, xp = cx - R + a * s, hgt = Math.sqrt(a * b) * s;
    return title(`(a + b)/2 = ${n((a + b) / 2)} ≥ √(ab) = ${n(Math.sqrt(a * b))}`, 'No semicírculo de diâmetro a + b: raio = média aritmética; altura = média geométrica') +
      path(`M${cx - R} ${y} A${R} ${R} 0 0 1 ${cx + R} ${y}`, {color: C.a}) + line(cx - R, y, cx + R, y) + line(xp, y, xp, y - hgt, {color: C.o, w: 3}) + line(cx, y, cx, y - R, {color: C.g, w: 3, dash: '6 5'}) +
      t(cx - R + a * s / 2, y + 22, 'a', {anchor: 'middle', bold: true}) + t(xp + (b * s) / 2, y + 22, 'b', {anchor: 'middle', bold: true}) + t(xp + 8, y - hgt / 2, '√ab', {color: C.o, bold: true}) + t(cx + 8, y - R + 20, '(a+b)/2', {color: C.g, bold: true}) +
      foot(`Igualdade só quando a = b. Cauchy–Schwarz: folga = ${n((a * a + b * b) * ((+p.c) ** 2 + (+p.d) ** 2) - (a * +p.c + b * +p.d) ** 2)}`);
  });
  reg('t_107', 'Testando uma equação funcional', p => {
    const k = +p.k, x = +p.x, y = +p.y, f = v => p.candidate === 'linear' ? k * v : p.candidate === 'affine' ? k * v + 1 : v * v, D = f(x + y) - f(x) - f(y);
    return title(`f(x + y) = ${n(f(x + y))}  ·  f(x) + f(y) = ${n(f(x) + f(y))}`, D === 0 ? 'Defeito zero neste teste' : `Defeito ${n(D)}: f não satisfaz f(x + y) = f(x) + f(y)`) +
      plot({x: [-8, 8], y: [-20, 20], box: [80, 75, 620, 290], fns: [{f, color: C.a}], pts: [{x, y: f(x), label: 'x'}, {x: y, y: f(y), label: 'y', color: C.g}, {x: x + y, y: f(x + y), label: 'x+y', color: C.p}]}).s;
  });
  reg('t_108', 'Recorrência: cada termo soma os dois anteriores', p => {
    const u = [+p.A, +p.B]; for (let i = 2; i <= +p.n; i++) u.push(u[i - 1] + u[i - 2]);
    return title(`u${p.n} = ${n(u[+p.n])}`, u[+p.n - 1] ? `Razão uₙ/uₙ₋₁ = ${n(u[+p.n] / u[+p.n - 1], 4)} (tende a φ ≈ 1,618)` : 'Com termos iniciais nulos a sequência fica toda zero') + bars(u.map((v, i) => ({label: String(i), value: v, color: i >= u.length - 1 ? C.o : C.a})), {box: [60, 90, 650, 260], fmt: v => u.length > 12 ? '' : n(v)});
  });
  reg('t_109', 'Soma telescópica', p => {
    const N = +p.n, S = k => 1 - 1 / (k + 1);
    return title(`Σ 1/[k(k+1)] até ${N} = 1 − 1/${N + 1} = ${n(S(N), 4)}`, 'Os termos se cancelam aos pares; a soma se aproxima de 1') +
      plot({x: [0, 31], y: [0, 1.1], box: [80, 75, 620, 290], ystep: 0.1, fns: [{f: () => 1, color: C.g, dash: '6 5', label: 'limite 1'}], pts: Array.from({length: 30}, (_, i) => ({x: i + 1, y: S(i + 1), r: i + 1 === N ? 8 : 4, color: i + 1 === N ? C.o : C.a}))}).s;
  });
  reg('t_110', 'Raízes no plano complexo', (p, res) => {
    const r = +p.r, b = +p.b, L = 4;
    const P = plot({x: [-L, L], y: [-L, L], box: [80, 70, 300, 300], xstep: 1, ystep: 1, pts: [{x: r, y: 0, label: n(r), color: C.a}, {x: 0, y: b, label: n(b) + 'i', color: C.o}, {x: 0, y: -b, label: '−' + n(b) + 'i', color: C.o}], xl: 'Re', yl: 'Im'});
    const y0 = +p.y0, yp = +p.yp, c2 = K.M(res, 'Coeficiente quadrático de Q');
    const ym = Number.isFinite(c2) ? 2 * (c2 + y0) - yp : y0, A = (yp + ym) / 2 - y0, B = (yp - ym) / 2, Q = x => A * x * x + B * x + y0;
    const P2 = plot({id: 'q', x: [-2, 2], y: [-6, 6], box: [430, 70, 290, 300], xstep: 1, fns: [{f: Q, color: C.g}], pts: [{x: -1, y: ym}, {x: 0, y: y0}, {x: 1, y: yp}]});
    return title('P(x) = (x − r)(x² + b²): raízes complexas vêm em pares conjugados', 'À direita: a parábola Q que passa pelos três pontos (interpolação)') + P.s + P2.s;
  });
  reg('t_114', 'Quadrilátero inscrito na circunferência', p => {
    const A = +p.A, cx = 230, cy = 230, R = 140, pt = d => [cx + Math.cos(deg(d)) * R, cy - Math.sin(deg(d)) * R];
    const [pa, pb, pc, pd] = [pt(270), pt(90 + A), pt(90), pt(90 - A)];
    const a = +p.a, c = +p.c, b = +p.b, d = a + c - b;
    return title(`Inscritível: A + C = 180° → C = ${180 - A}°`, `Circunscritível (Pitot): a + c = b + d → d = ${n(d)}${d > 0 ? '' : ' (inválido)'}`) + circ(cx, cy, R, {stroke: C.line, w: 2}) +
      path(`M${pa} L${pb} L${pc} L${pd}Z`.replace(/,/g, ' '), {fill: 'color-mix(in srgb,var(--v-accent) 15%,transparent)', color: C.a}) +
      [[pa, 'A ' + A + '°'], [pb, 'B'], [pc, 'C ' + (180 - A) + '°'], [pd, 'D']].map(([q, l]) => circ(q[0], q[1], 5, {fill: C.o}) + t(q[0] + 8, q[1] + (q[1] > cy ? 18 : -8), l, {bold: true})).join('') +
      tag(430, 170, `a + c = ${a + c}`) + tag(430, 210, `b + d = ${n(b + d)}`, {color: C.a});
  });
  reg('t_116', 'Projeção do ponto no plano xy', p => {
    const x = +p.x, y = +p.y, z = +p.z;
    return title(`P(${x}, ${y}, ${z})`, `Distância à origem √(x² + y² + z²) = ${n(Math.hypot(x, y, z))} · ao eixo z = ${n(Math.hypot(x, y))}`) +
      plot({x: [-6, 6], y: [-6, 6], box: [190, 70, 380, 300], xstep: 1, ystep: 1, pts: [{x, y, label: `(${x}, ${y})`}], segs: [[0, 0, x, y, C.g]]}).s + t(600, 200, 'vista de cima', {size: 12, color: C.mu}) + t(600, 220, `altura z = ${z}`, {bold: true});
  });
  reg('t_118', 'Posto e discussão do sistema', p => {
    const k = +p.k, b1 = +p.b1, b2 = +p.b2, det = k - 1, y = det ? (b2 - b1) / det : NaN, x = b1 - y;
    const cls = det ? 'solução única' : b1 === b2 ? 'infinitas soluções' : 'sem solução';
    return title(`x + y = ${b1}  e  x + ${k}y = ${b2}`, `det = ${n(det)} · posto(A) = ${det ? 2 : 1} · ${cls}`) + twoLines(z => b1 - z, z => k ? (b2 - z) / k : NaN, 'L1', 'L2', det ? {x, y, label: `(${n(x)}, ${n(y)})`} : null);
  });
  reg('t_119', 'Matriz triangular: autovalores na diagonal', p => {
    const a = +p.a, b = +p.b, c = +p.c, L = K.nline(420, 700, -6, 6, 300, [{v: a, label: 'a'}, {v: b, label: 'b', color: C.g}, {v: c, label: 'c', color: C.p}], {step: 2});
    return title(`det = abc = ${n(a * b * c)} · traço = ${n(a + b + c)}`, 'Em uma matriz triangular os autovalores são os números da diagonal') + mat(80, 140, [[a, 1, 0], [0, b, 1], [0, 0, c]], 'A', C.a) + L.s + t(420, 250, 'autovalores', {size: 12, color: C.mu});
  });
  reg('t_120', 'Limite e continuidade em x = 1', p => {
    const h = 10 ** -+p.digits, k = +p.k, cont = k === 2;
    return title(`lim (x → 1) = 2 · f(1) = ${k}`, cont ? 'f(1) igual ao limite: contínua em 1' : 'f(1) diferente do limite: descontínua em 1') +
      plot({x: [-1, 3], y: [-1, 5], box: [80, 75, 620, 290], xstep: 0.5, fns: [{f: x => Math.abs(x - 1) < 0.01 ? NaN : x + 1, color: C.a}], pts: [{x: 1, y: k, color: cont ? C.g : C.r, label: 'f(1) = ' + k}, {x: 1 - Math.max(h, 0.05), y: 2 - Math.max(h, 0.05), color: C.o, label: 'f(1 − h)'}, {x: 1 + Math.max(h, 0.05), y: 2 + Math.max(h, 0.05), color: C.o, label: 'f(1 + h)'}]}).s + foot(`h = 10^−${p.digits}: f(1 − h) = ${n(2 - h, 7)} e f(1 + h) = ${n(2 + h, 7)}`);
  });
  reg('t_121', 'Derivada e integral de x²', p => {
    const x = +p.x, h = +p.h, b = +p.b, N = +p.n, f = v => v * v, dx = b / N;
    const P = plot({x: [-3.5, 4.5], y: [-1, 16], box: [80, 75, 620, 290], fns: [{f, color: C.a}, {f: v => f(x) + 2 * x * (v - x), color: C.g, label: 'tangente'}, {f: v => f(x) + (f(x + h) - f(x)) / h * (v - x), color: C.o, dash: '6 5', label: 'secante'}], pts: [{x, y: f(x), color: C.g}]});
    let rects = ''; for (let i = 1; i <= N; i++) {const xr = i * dx, y1 = P.sy(f(xr)), y0 = P.sy(0); rects += rect(P.sx(xr - dx), y1, P.sx(xr) - P.sx(xr - dx), y0 - y1, {fill: C.p, op: 0.22, rx: 0});}
    return title(`f′(${x}) = ${n(2 * x)} · secante ${n((f(x + h) - f(x)) / h, 3)}`, `∫₀^${b} x² dx = ${n(b ** 3 / 3, 3)} · soma de Riemann (${N} retângulos) = ${n(Array.from({length: N}, (_, i) => f((i + 1) * dx) * dx).reduce((s, v) => s + v, 0), 3)}`) + P.s + rects;
  });
})();
