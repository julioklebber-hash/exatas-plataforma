/* Ilustrações originais do protótipo (SVG em linha). Volume simples com
   três tons por objeto, no espírito das fotos de referência, sem copiar arte. */
window.NP_ART = (() => {
  'use strict';
  let n = 0;
  const uid = p => `${p}${++n}`;
  // Cubo isométrico: topo claro, lado esquerdo médio, lado direito escuro.
  function cube(x, y, s, top, left, right) {
    const h = s * .58;
    return `<path d="M${x} ${y} l${s} ${-h} l${s} ${h} l${-s} ${h}z" fill="${top}"/>
      <path d="M${x} ${y} l${s} ${h} v${s * 1.15} l${-s} ${-h}z" fill="${left}"/>
      <path d="M${x + s} ${y + h} l${s} ${-h} v${s * 1.15} l${-s} ${h}z" fill="${right}"/>`;
  }
  const flame = (on = true) => {
    const a = uid('fl'), b = uid('fl');
    const g1 = on ? ['#ffd84d', '#fb923c', '#ea3d1f'] : ['#6f7da0', '#4b5878', '#36425e'];
    return `<svg viewBox="0 0 96 96" class="np-metric-art" aria-hidden="true"><defs>
      <linearGradient id="${a}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${g1[2]}"/><stop offset=".6" stop-color="${g1[1]}"/><stop offset="1" stop-color="${g1[0]}"/></linearGradient>
      <linearGradient id="${b}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${g1[1]}"/><stop offset="1" stop-color="${on ? '#fff3b0' : '#9aa7c4'}"/></linearGradient></defs>
      <ellipse cx="48" cy="88" rx="22" ry="4" fill="#000" opacity=".25"/>
      <path d="M48 6c4 14 22 24 22 48a22 22 0 0 1-44 0c0-10 5-18 10-22 0 8 3 12 7 14-2-16 1-28 5-40z" fill="url(#${a})"/>
      <path d="M48 44c3 7 12 12 12 22a12 12 0 0 1-24 0c0-6 3-9 5-11 1 4 3 6 5 6-1-7 0-12 2-17z" fill="url(#${b})"/></svg>`;
  };
  const target = () => `<svg viewBox="0 0 96 96" class="np-metric-art" aria-hidden="true">
      <ellipse cx="46" cy="88" rx="24" ry="4" fill="#000" opacity=".25"/>
      <circle cx="46" cy="50" r="34" fill="#e5484d"/><circle cx="46" cy="50" r="25" fill="#f4f6fb"/>
      <circle cx="46" cy="50" r="16" fill="#e5484d"/><circle cx="46" cy="50" r="7" fill="#f4f6fb"/>
      <path d="M46 50 82 18" stroke="#3d7bfd" stroke-width="4.5" stroke-linecap="round"/>
      <path d="m76 12 10 2-4 9-8-1z" fill="#ffd84d"/></svg>`;
  const trophy = () => {
    const a = uid('tr');
    return `<svg viewBox="0 0 96 96" class="np-metric-art" aria-hidden="true"><defs>
      <linearGradient id="${a}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe58a"/><stop offset=".55" stop-color="#ffc833"/><stop offset="1" stop-color="#d89a12"/></linearGradient></defs>
      <ellipse cx="48" cy="90" rx="24" ry="4" fill="#000" opacity=".25"/>
      <path d="M26 16h44v14a22 22 0 0 1-44 0z" fill="url(#${a})"/>
      <path d="M26 20H14a12 12 0 0 0 14 16M70 20h12a12 12 0 0 1-14 16" fill="none" stroke="#e0a51c" stroke-width="5" stroke-linecap="round"/>
      <rect x="42" y="50" width="12" height="14" fill="#d89a12"/>
      <path d="M30 66h36l4 18H26z" fill="#5b4bd6"/><path d="M30 66h36l1 5H29z" fill="#7a6cf0"/>
      <path d="m48 22 3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#fff7d1"/></svg>`;
  };
  // Ícones dos cinco ciclos.
  const CYCLE = {
    nivelamento: () => `<rect x="10" y="30" width="56" height="22" rx="6" fill="#f59e0b"/><rect x="10" y="44" width="56" height="8" rx="4" fill="#c2700a"/>
      <rect x="28" y="33" width="20" height="10" rx="5" fill="#bdf4d6"/><circle cx="38" cy="38" r="3.4" fill="#1f9d63"/>
      <path d="M16 30v6M22 30v4M54 30v4M60 30v6" stroke="#fff3c4" stroke-width="2"/>`,
    basico1: () => cube(16, 30, 22, '#8fc3ff', '#3d7bfd', '#2557c4'),
    basico2: () => cube(16, 40, 18, '#c4b5fd', '#8b5cf6', '#6233c9') + cube(22, 20, 16, '#ddd5ff', '#a78bfa', '#7c5ce6'),
    construcao: () => `<g><rect x="10" y="44" width="26" height="12" rx="2" fill="#fb923c"/><rect x="38" y="44" width="26" height="12" rx="2" fill="#f97316"/>
      <rect x="22" y="30" width="26" height="12" rx="2" fill="#fdba74"/><rect x="50" y="30" width="16" height="12" rx="2" fill="#fb923c"/>
      <rect x="10" y="30" width="10" height="12" rx="2" fill="#f97316"/><rect x="30" y="16" width="26" height="12" rx="2" fill="#fed7aa"/></g>`,
    ataque: () => `<circle cx="38" cy="38" r="26" fill="#e5484d"/><circle cx="38" cy="38" r="18" fill="#ffe4e4"/><circle cx="38" cy="38" r="10" fill="#e5484d"/>
      <path d="M38 38 66 12" stroke="#ffd84d" stroke-width="4" stroke-linecap="round"/><path d="m62 8 8 1-3 7-6-1z" fill="#3d7bfd"/>`
  };
  const cycle = id => `<svg viewBox="0 0 76 76" class="np-cyc-icon" aria-hidden="true"><rect width="76" height="76" rx="18" fill="var(--surface)"/>${(CYCLE[id] || CYCLE.basico1)()}</svg>`;
  // Arte dos módulos por matéria (três variações por matéria, escolhidas pelo índice).
  const SUBJECT = {
    'Matemática': [
      () => cube(14, 30, 25, '#ddd5ff', '#a78bfa', '#6d4fd6'),
      () => `<path d="M39 10 68 62H10z" fill="#a78bfa"/><path d="M39 10 68 62H39z" fill="#6d4fd6"/><path d="M10 62h58l-6 6H16z" fill="#4c35a8"/>`,
      () => `<circle cx="39" cy="40" r="26" fill="#a78bfa"/><path d="M39 14a26 26 0 0 1 0 52z" fill="#6d4fd6"/><ellipse cx="39" cy="40" rx="26" ry="7" fill="none" stroke="#ddd5ff" stroke-width="2.5"/>`
    ],
    'Física': [
      () => `<ellipse cx="39" cy="40" rx="30" ry="11" fill="none" stroke="#fbae5c" stroke-width="3" transform="rotate(-20 39 40)"/><circle cx="39" cy="40" r="12" fill="#f97316"/><circle cx="35" cy="36" r="4" fill="#fed7aa"/><circle cx="66" cy="30" r="5" fill="#5cc8f0"/>`,
      () => `<path d="M16 12h46" stroke="#9aa7c4" stroke-width="4" stroke-linecap="round"/><path d="M39 12 52 52" stroke="#c7d0e4" stroke-width="2.5"/><circle cx="52" cy="54" r="11" fill="#fbae5c"/><circle cx="49" cy="51" r="3.5" fill="#fff1db"/>`,
      () => `<path d="M8 40c8-18 14-18 22 0s14 18 22 0 14-18 22 0" fill="none" stroke="#fbae5c" stroke-width="5" stroke-linecap="round"/><path d="M8 52c8-12 14-12 22 0s14 12 22 0 14-12 22 0" fill="none" stroke="#f97316" stroke-width="3" stroke-linecap="round" opacity=".7"/>`
    ],
    'Química': [
      () => `<path d="M30 10h18M33 10v20L16 60a6 6 0 0 0 5 9h36a6 6 0 0 0 5-9L45 30V10" fill="#d6f3fc" stroke="#5cc8f0" stroke-width="3" stroke-linejoin="round"/><path d="M22 50h34l6 10a6 6 0 0 1-5 9H21a6 6 0 0 1-5-9z" fill="#1a9ac9"/><circle cx="34" cy="58" r="3" fill="#d6f3fc"/><circle cx="44" cy="54" r="2" fill="#d6f3fc"/>`,
      () => `<path d="M24 30 39 50 56 32M39 50v14" stroke="#9aa7c4" stroke-width="3"/><circle cx="39" cy="50" r="11" fill="#1a9ac9"/><circle cx="22" cy="28" r="8" fill="#5cc8f0"/><circle cx="58" cy="30" r="8" fill="#5cc8f0"/><circle cx="39" cy="66" r="6" fill="#e5484d"/>`,
      () => cube(14, 32, 25, '#d6f3fc', '#5cc8f0', '#1a7aa0')
    ],
    'Biologia': [
      () => `<path d="M14 62C14 30 36 12 66 12c0 30-18 52-50 52z" fill="#5fdc9e"/><path d="M14 62C26 46 40 32 58 20" stroke="#1f7d4f" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      () => `<ellipse cx="39" cy="40" rx="30" ry="22" fill="#bdf4d6"/><ellipse cx="39" cy="40" rx="30" ry="22" fill="none" stroke="#5fdc9e" stroke-width="3"/><circle cx="44" cy="40" r="9" fill="#1f9d63"/><circle cx="22" cy="34" r="3" fill="#5fdc9e"/><circle cx="26" cy="50" r="2.5" fill="#5fdc9e"/>`,
      () => `<path d="M28 8c22 14-22 30 0 44s-22 30 0 18M50 8c-22 14 22 30 0 44s22 30 0 18" fill="none" stroke="#5fdc9e" stroke-width="3.5"/><path d="M31 18h16M30 34h18M31 52h16" stroke="#1f9d63" stroke-width="3"/>`
    ]
  };
  const module = (subject, i) => {
    const set = SUBJECT[subject] || SUBJECT['Matemática'];
    return `<svg viewBox="0 0 78 78" aria-hidden="true">${set[i % set.length]()}</svg>`;
  };
  return {flame, target, trophy, cycle, module};
})();
