#!/usr/bin/env node
// Validador automático das cenas 3D e do conteúdo de apoio.
//
// Roda cada cena com o three.js real da plataforma (sem navegador), com cada controle no
// mínimo, no máximo, no meio, no padrão e em combinações, e confere:
//   - nada proibido no código (import, fetch, document, timers, eval...);
//   - nenhum erro, NaN ou Infinity em posições, geometrias e rótulos;
//   - até 400 objetos por estado e até 2.000 partículas;
//   - animação (api.tick) estável por 2 s simulados;
//   - a cena muda quando os controles mudam (aviso, não erro);
//   - o JSON de apoio segue o formato do contrato e usa só chaves e faixas válidas.
//
// Uso (na pasta pkg_homolog):
//   node design/labs3d/validar_cenas.mjs                 todos os lotes em respostas/
//   node design/labs3d/validar_cenas.mjs --lotes 1-3
//   node design/labs3d/validar_cenas.mjs --arquivo caminho/cenas.js [--json caminho/apoio.json]
//   node design/labs3d/validar_cenas.mjs --kits          testa os kits (api.kit) com valores extremos
//   node design/labs3d/validar_cenas.mjs --atuais        valida as cenas 3D que já estão na plataforma
// Opções: --detalhes (lista todos os problemas), --ids t_1,t_2 (só esses assuntos)
// Sai com código 1 se houver erro.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..', '..');
const HTML = path.join(RAIZ, 'Exatas_Labs_Questoes_Integradas.html');
const LIMITE_OBJ = 400, LIMITE_PONTOS = 2000, AVISO_VERTICES = 40000;

// ---------- argumentos ----------
const argv = process.argv.slice(2);
const opt = {lotes: null, arquivo: null, json: null, kits: false, atuais: false, detalhes: false, ids: null, dir: path.join(AQUI, 'respostas'), saida: null};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--lotes') opt.lotes = argv[++i];
  else if (a === '--arquivo') opt.arquivo = argv[++i];
  else if (a === '--json') opt.json = argv[++i];
  else if (a === '--kits') opt.kits = true;
  else if (a === '--atuais') opt.atuais = true;
  else if (a === '--detalhes') opt.detalhes = true;
  else if (a === '--ids') opt.ids = new Set(String(argv[++i]).split(',').map(s => s.trim()).filter(Boolean));
  else if (a === '--dir') opt.dir = path.resolve(argv[++i]);
  else if (a === '--saida') opt.saida = path.resolve(argv[++i]);
  else if (a === '-h' || a === '--ajuda' || a === '--help') {console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 22).map(l => l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(0);}
  else {console.error(`Argumento desconhecido: ${a}`); process.exit(2);}
}

// ---------- ambiente: labs, three.js e kits da plataforma ----------
if (!fs.existsSync(HTML)) {console.error('Plataforma não construída. Rode antes: PYTHONUTF8=1 py src/build.py'); process.exit(2);}
const html = fs.readFileSync(HTML, 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const quieto = {log() {}, error() {}, warn() {}, info() {}};
const ctx = {window: {}, console: quieto, Intl, document: {createElement: () => ({getContext: () => null, style: {setProperty() {}}}), addEventListener() {}, querySelector: () => null}};
ctx.window.window = ctx.window; ctx.window.document = ctx.document; ctx.window.matchMedia = () => ({matches: false});
vm.createContext(ctx);
for (const s of scripts) {
  if (!/EXATAS_LABS|ExatasScenes|EXATAS_SCENES|EXATAS_THREE/.test(s)) continue;
  try {vm.runInContext(s, ctx, {timeout: 30000});} catch {}
}
const W = ctx.window;
const THREE = ctx.EXATAS_THREE || W.EXATAS_THREE;
const LABS = W.EXATAS_LABS || {};
const CPK = (W.ExatasScenes && W.ExatasScenes.CPK) || {};
const KITS = W.ExatasKits3D;
if (!THREE || !THREE.Mesh) {console.error('Não consegui carregar o three.js da plataforma.'); process.exit(2);}
const TOPICOS = Object.fromEntries((W.EXATAS_TOPICS || []).map(t => [t.id, t]));

// ---------- réplica da API do motor (lab_scene_engine.js) ----------
function criarApi() {
  const root = new THREE.Group(), scene = new THREE.Scene(), pivot = new THREE.Group();
  scene.add(pivot); pivot.add(root);
  const labels = [], mats = new Map();
  const api = {
    THREE, root, pivot, scene, camera: new THREE.PerspectiveCamera(38, 1.6, 0.1, 1000), view: {yaw: 0, pitch: 0, dist: 11, touched: false}, CPK,
    stage: {clientWidth: 800, clientHeight: 500}, reduceMotion: false, _caption: '',
    mat(color, o = {}) {
      const k = [color, o.opacity, o.basic, o.rough, o.metal, o.side, o.glow, o.flat].join('|');
      if (!mats.has(k) || o.fresh) {
        const m = o.basic ? new THREE.MeshBasicMaterial({color, transparent: o.opacity < 1, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide})
          : new THREE.MeshStandardMaterial({color, roughness: o.rough ?? 0.42, metalness: o.metal ?? 0.06, transparent: o.opacity < 1, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide, emissive: o.glow || 0x000000, emissiveIntensity: o.glow ? 0.6 : 0, flatShading: !!o.flat});
        if (o.fresh) return m;
        mats.set(k, m);
      }
      return mats.get(k);
    },
    add(obj, parent) {(parent || root).add(obj); return obj;},
    group(parent) {return api.add(new THREE.Group(), parent);},
    ball(p, r, color, o = {}) {const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 28, Math.max(12, (o.seg || 28) * 0.7 | 0)), api.mat(color, o)); m.position.set(p[0], p[1], p[2]); return api.add(m, o.parent);},
    stick(a, b, r, color, o = {}) {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
      if (len < 1e-6) return null;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, o.r2 ?? r, len, o.seg || 14, 1, !!o.open), api.mat(color, o));
      m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
      return api.add(m, o.parent);
    },
    bond(a, b, order, r, color, o = {}) {
      if (order <= 1) return api.stick(a, b, r, color, o);
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize();
      let side = new THREE.Vector3(0, 0, 1).cross(d); if (side.length() < 0.1) side = new THREE.Vector3(1, 0, 0).cross(d);
      side.normalize().multiplyScalar(r * 2.2);
      (order === 2 ? [-0.5, 0.5] : [-1, 0, 1]).forEach(k => api.stick(A.clone().addScaledVector(side, k).toArray(), B.clone().addScaledVector(side, k).toArray(), r * 0.7, color, o));
    },
    line(points, color, o = {}) {
      const g = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...p)));
      const m = o.dashed ? new THREE.LineDashedMaterial({color, dashSize: o.dash || 0.25, gapSize: o.gap || 0.18, transparent: o.opacity < 1, opacity: o.opacity ?? 1}) : new THREE.LineBasicMaterial({color, transparent: o.opacity < 1, opacity: o.opacity ?? 1});
      const l = new (o.loop ? THREE.LineLoop : THREE.Line)(g, m);
      if (o.dashed) l.computeLineDistances();
      return api.add(l, o.parent);
    },
    circle(radius, color, o = {}) {
      const pts = [], n = o.n || 96;
      for (let i = 0; i < n; i++) {const a = i / n * Math.PI * 2; pts.push([Math.cos(a) * radius, 0, Math.sin(a) * radius]);}
      const l = api.line(pts, color, {...o, loop: true});
      if (o.y) l.position.y = o.y; if (o.rot) l.rotation.set(...o.rot); if (o.at) l.position.set(...o.at);
      return l;
    },
    arrow(from, to, color, o = {}) {
      const A = new THREE.Vector3(...from), B = new THREE.Vector3(...to), len = A.distanceTo(B);
      if (len < 1e-4) return null;
      const head = Math.min(len * 0.38, o.head ?? 0.34), r = o.r ?? 0.045, dir = B.clone().sub(A).normalize(), g = api.group(o.parent);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len - head, 12), api.mat(color, o));
      shaft.position.copy(A).addScaledVector(dir, (len - head) / 2); shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); g.add(shaft);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 2.8, head, 16), api.mat(color, o));
      cone.position.copy(B).addScaledVector(dir, -head / 2); cone.quaternion.copy(shaft.quaternion); g.add(cone);
      return g;
    },
    solid(geometry, color, o = {}) {
      const g = api.group(o.parent);
      g.add(new THREE.Mesh(geometry, api.mat(color, {opacity: o.opacity ?? 0.55, side: THREE.DoubleSide, ...o.mat})));
      if (o.edges !== false) g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, o.edgeAngle ?? 20), new THREE.LineBasicMaterial({color: o.edgeColor || 0xffffff, transparent: true, opacity: o.edgeOpacity ?? 0.85})));
      if (o.at) g.position.set(...o.at);
      return g;
    },
    label(text, p, o = {}) {
      const anchor = new THREE.Object3D(); anchor.position.set(...p); (o.parent || root).add(anchor);
      const el = {textContent: String(text), style: {setProperty() {}}, remove() {}};
      labels.push({texto: String(text), anchor});
      return el;
    },
    caption(text) {api._caption = String(text ?? '');},
    clear() {for (const c of [...root.children]) root.remove(c); labels.splice(0); api.tick = null; api._caption = '';},
    tick: null,
    frame(dist) {api.view.dist = dist;},
    _labels: labels
  };
  api.kit = KITS ? KITS.create(api) : null;
  return api;
}

// ---------- inspeção de um estado da cena ----------
const finito = arr => {for (let i = 0; i < arr.length; i++) if (!Number.isFinite(arr[i])) return false; return true;};
const RUIM = /NaN|undefined|Infinity|\[object|null/;
function inspecionar(api) {
  const prob = [];
  let objetos = 0, pontos = 0, vertices = 0, assinatura = 0;
  api.root.updateMatrixWorld(true);
  api.root.traverse(n => {
    if (n.isMesh || n.isLine || n.isPoints || n.isSprite) objetos++;
    const pos = n.position, q = n.quaternion, s = n.scale;
    if (![pos.x, pos.y, pos.z, q.x, q.y, q.z, q.w, s.x, s.y, s.z].every(Number.isFinite)) prob.push('posição/rotação/escala inválida (NaN ou Infinity)');
    const g = n.geometry, a = g && g.attributes && g.attributes.position;
    if (a) {
      if (!finito(a.array)) prob.push(`geometria ${g.type} com NaN/Infinity`);
      if (n.isPoints) pontos += a.count;
      if (n.isLine) vertices += a.count;
      if (a.count && Number.isFinite(a.array[0])) assinatura += a.array[0] * 0.37 + a.array[Math.min(a.array.length - 1, 4)] * 0.11 + a.count;
    }
    if (n.isInstancedMesh) {if (!finito(n.instanceMatrix.array)) prob.push('instâncias com NaN/Infinity'); assinatura += n.count * 1.3 + n.instanceMatrix.array[12] * 0.7;}
    if (Number.isFinite(pos.x)) assinatura += pos.x * 0.13 + pos.y * 0.29 + pos.z * 0.07 + s.x * 0.05 + q.z * 0.03;
  });
  for (const l of api._labels) if (RUIM.test(l.texto)) prob.push(`rótulo com valor inválido: "${l.texto.slice(0, 60)}"`);
  if (api._caption && RUIM.test(api._caption)) prob.push(`legenda com valor inválido: "${api._caption.slice(0, 80)}"`);
  if (objetos > LIMITE_OBJ) prob.push(`${objetos} objetos (máximo ${LIMITE_OBJ}; use kit.instancias para repetir peças)`);
  if (pontos > LIMITE_PONTOS) prob.push(`${pontos} partículas (máximo ${LIMITE_PONTOS})`);
  if (objetos === 0) prob.push('cena vazia (nenhum objeto visível)');
  const avisos = vertices > AVISO_VERTICES ? [`${vertices} vértices de linha (pesado)`] : [];
  const txt = api._labels.map(l => l.texto).join('|') + api._caption;
  return {prob: [...new Set(prob)], avisos, objetos, assinatura: Math.round(assinatura * 1000) / 1000 + ':' + objetos + ':' + txt.length + ':' + txt.slice(0, 200)};
}

function estadosDoLab(lab) {
  const ctrls = (lab && lab.controls) || [];
  const d = Object.fromEntries(ctrls.map(c => [c.key, c.value]));
  const lista = [{nome: 'padrão', p: d}];
  for (const c of ctrls) {
    if (c.type === 'select') for (const op of c.options || []) lista.push({nome: `${c.key}=${op.value}`, p: {...d, [c.key]: op.value}, ctrl: c.key});
    else if (Number.isFinite(c.min) && Number.isFinite(c.max)) for (const [rot, v] of [['mín', c.min], ['máx', c.max], ['meio', (c.min + c.max) / 2]]) lista.push({nome: `${c.key}=${rot}`, p: {...d, [c.key]: v}, ctrl: c.key, extremo: rot});
  }
  const num = ctrls.filter(c => c.type !== 'select' && Number.isFinite(c.min));
  if (num.length > 1) {
    lista.push({nome: 'todos no mínimo', p: {...d, ...Object.fromEntries(num.map(c => [c.key, c.min]))}});
    lista.push({nome: 'todos no máximo', p: {...d, ...Object.fromEntries(num.map(c => [c.key, c.max]))}});
    lista.push({nome: 'mínimos e máximos alternados', p: {...d, ...Object.fromEntries(num.map((c, i) => [c.key, i % 2 ? c.max : c.min]))}});
  }
  return lista;
}

// ---------- validação de um arquivo de cenas ----------
const PROIBIDOS = [
  [/^\s*(import|export)\s/m, 'import/export'], [/\brequire\s*\(/, 'require()'], [/\bfetch\s*\(/, 'fetch()'], [/XMLHttpRequest|WebSocket|EventSource/, 'rede'],
  [/\bdocument\s*\./, 'document'], [/\b(localStorage|sessionStorage|indexedDB)\b/, 'armazenamento do navegador'], [/\b(setTimeout|setInterval|requestAnimationFrame)\s*\(/, 'timers (use api.tick ou kit.anima)'],
  [/\beval\s*\(|new\s+Function\s*\(/, 'eval/Function'], [/\bnavigator\s*\.|\blocation\s*\./, 'navigator/location'], [/<script|innerHTML/, 'HTML injetado']
];

function validarCodigo(codigo, nomeArquivo, idsEsperados) {
  const r = {arquivo: nomeArquivo, erros: [], avisos: [], cenas: {}};
  for (const [re, nome] of PROIBIDOS) if (re.test(codigo)) r.erros.push(`usa algo proibido: ${nome}`);
  const sctx = {window: {EXATAS_SCENES3D: {}, ExatasScenes: {CPK}}, console: quieto};
  sctx.window.window = sctx.window;
  vm.createContext(sctx);
  try {vm.runInContext(codigo, sctx, {timeout: 5000, filename: nomeArquivo});}
  catch (e) {r.erros.push(`o arquivo não roda: ${e.message}`); return r;}
  const S = sctx.window.EXATAS_SCENES3D, registrados = Object.keys(S);
  const ids = idsEsperados || registrados;
  for (const id of ids) {
    if (opt.ids && !opt.ids.has(id)) continue;
    r.cenas[id] = validarCena(id, S[id], sctx);
  }
  if (idsEsperados) for (const id of registrados) if (!idsEsperados.includes(id)) r.avisos.push(`registra ${id}, que não é deste lote`);
  return r;
}

function validarCena(id, spec, sctx) {
  const res = {erros: [], avisos: [], estados: 0, objetosMax: 0};
  const lab = LABS[id];
  if (!spec) {res.erros.push('cena não registrada em window.EXATAS_SCENES3D'); return res;}
  if (!lab) res.avisos.push('assunto sem lab na plataforma (id desconhecido?)');
  if (typeof spec.title !== 'string' || !spec.title.trim()) res.erros.push('falta title (texto)');
  if (spec.distance != null && !(Number.isFinite(spec.distance) && spec.distance >= 3 && spec.distance <= 80)) res.erros.push('distance deve ser um número entre 3 e 80');
  if (typeof spec.build !== 'function') {res.erros.push('falta build(api)'); return res;}
  const api = criarApi();
  let inst;
  sctx.__build = () => spec.build(api);
  try {inst = vm.runInContext('__build()', sctx, {timeout: 3000}) || {};} catch (e) {res.erros.push(`build falhou: ${e.message}`); return res;}
  if (typeof inst.update !== 'function') {res.erros.push('build(api) não devolveu {update(p, r)}'); return res;}
  const assin = {}, porCtrl = {};
  for (const st of estadosDoLab(lab)) {
    let r = {};
    try {r = lab ? lab.compute(JSON.parse(JSON.stringify(st.p))) || {} : {};} catch {continue;}
    api.clear();
    sctx.__up = () => inst.update(JSON.parse(JSON.stringify(st.p)), r);
    try {vm.runInContext('__up()', sctx, {timeout: 2000});}
    catch (e) {res.erros.push(`[${st.nome}] update falhou: ${e.message}`); continue;}
    res.estados++;
    let ins = inspecionar(api);
    ins.prob.forEach(p => res.erros.push(`[${st.nome}] ${p}`));
    ins.avisos.forEach(p => res.avisos.push(`[${st.nome}] ${p}`));
    res.objetosMax = Math.max(res.objetosMax, ins.objetos);
    if (typeof api.tick === 'function') {
      sctx.__tick = () => {for (let i = 1; i <= 40; i++) api.tick(i * 0.05, 0.05);};
      try {vm.runInContext('__tick()', sctx, {timeout: 2000}); const depois = inspecionar(api); depois.prob.forEach(p => res.erros.push(`[${st.nome}, animando] ${p}`));}
      catch (e) {res.erros.push(`[${st.nome}] animação (api.tick) falhou: ${e.message}`);}
    }
    assin[st.nome] = ins.assinatura;
    if (st.ctrl) (porCtrl[st.ctrl] ||= []).push(ins.assinatura);
  }
  for (const [k, lista] of Object.entries(porCtrl)) if (lista.length > 1 && new Set(lista).size === 1) res.avisos.push(`o controle "${k}" não muda nada na cena`);
  res.erros = [...new Set(res.erros)];
  return res;
}

// ---------- validação do JSON de apoio ----------
const contaPalavras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
function validarApoio(texto, ids) {
  const r = {erros: [], avisos: [], itens: {}};
  let dado;
  try {dado = JSON.parse(texto);} catch (e) {r.erros.push(`JSON inválido: ${e.message}`); return r;}
  const lista = Array.isArray(dado) ? dado : [dado], porId = {};
  for (const it of lista) if (it && it.id) porId[it.id] = it;
  for (const id of ids || Object.keys(porId)) {
    if (opt.ids && !opt.ids.has(id)) continue;
    const it = porId[id], e = [], a = [];
    r.itens[id] = {erros: e, avisos: a};
    if (!it) {e.push('falta no JSON'); continue;}
    const lab = LABS[id], ctrls = Object.fromEntries(((lab && lab.controls) || []).map(c => [c.key, c]));
    const txt = (v, nome, min = 1) => {if (typeof v !== 'string' || v.trim().length < min) e.push(`${nome} vazio ou ausente`);};
    const arr = (v, nome, mn, mx) => {if (!Array.isArray(v)) {e.push(`${nome} deve ser uma lista`); return [];} if (v.length < mn || v.length > mx) e.push(`${nome}: ${v.length} itens (esperado de ${mn} a ${mx})`); return v;};
    txt(it.titulo3d, 'titulo3d'); txt(it.escala, 'escala');
    arr(it.oQueObservar, 'oQueObservar', 3, 5).forEach((s, i) => txt(s, `oQueObservar[${i}]`, 10));
    arr(it.experimentos, 'experimentos', 3, 4).forEach((x, i) => {
      if (!x || typeof x.ajuste !== 'object' || !x.ajuste) {e.push(`experimentos[${i}].ajuste ausente`); return;}
      for (const [k, val] of Object.entries(x.ajuste)) {
        const c = ctrls[k];
        if (!c) {e.push(`experimentos[${i}] usa o controle "${k}", que não existe neste lab`); continue;}
        if (c.type === 'select') {if (!(c.options || []).some(o => String(o.value) === String(val))) e.push(`experimentos[${i}]: "${val}" não é opção de ${k}`);}
        else if (!(Number(val) >= c.min && Number(val) <= c.max)) e.push(`experimentos[${i}]: ${k}=${val} fora da faixa ${c.min}–${c.max}`);
      }
      txt(x.observe, `experimentos[${i}].observe`, 10); txt(x.porque, `experimentos[${i}].porque`, 10);
    });
    arr(it.aprofundamento, 'aprofundamento', 2, 4).forEach((x, i) => {
      txt(x && x.titulo, `aprofundamento[${i}].titulo`); txt(x && x.texto, `aprofundamento[${i}].texto`, 40);
      const n = contaPalavras(x && x.texto); if (n && (n < 70 || n > 180)) a.push(`aprofundamento[${i}] com ${n} palavras (pedido: 80 a 160)`);
    });
    arr(it.errosComuns, 'errosComuns', 2, 3).forEach((x, i) => {txt(x && x.erro, `errosComuns[${i}].erro`); txt(x && x.correcao, `errosComuns[${i}].correcao`);});
    arr(it.noMundoReal, 'noMundoReal', 2, 2).forEach((s, i) => txt(s, `noMundoReal[${i}]`, 10));
    arr(it.perguntas, 'perguntas', 3, 3).forEach((x, i) => {
      txt(x && x.pergunta, `perguntas[${i}].pergunta`, 10); txt(x && x.explicacao, `perguntas[${i}].explicacao`, 10);
      if (!Array.isArray(x && x.opcoes) || x.opcoes.length !== 4) e.push(`perguntas[${i}] precisa de 4 opções`);
      else if (new Set(x.opcoes.map(s => String(s).trim().toLowerCase())).size !== 4) e.push(`perguntas[${i}] tem opções repetidas`);
      if (!Number.isInteger(x && x.correta) || x.correta < 0 || x.correta > 3) e.push(`perguntas[${i}].correta deve ser 0, 1, 2 ou 3`);
    });
    if (!Array.isArray(it.referencias) || !it.referencias.length) a.push('sem referências');
    const tudo = JSON.stringify(it);
    if (/\b(the|and|with|which)\b/i.test(tudo.replace(/"obra":"[^"]*"/g, ''))) a.push('parece ter trechos em inglês');
    if (RUIM.test(tudo.replace(/"null"/g, ''))) a.push('contém "undefined", "NaN" ou "null" no texto');
  }
  for (const id of Object.keys(porId)) if (ids && !ids.includes(id)) r.avisos.push(`JSON traz ${id}, que não é deste lote`);
  return r;
}

// ---------- auto-teste dos kits ----------
function testarKits() {
  if (!KITS) {console.log('Kits não encontrados na plataforma (lab_scene_kits3d.js).'); return 1;}
  const casos = [
    ['geral.eixos', k => k.geral.eixos(3)], ['geral.grade', k => k.geral.grade(8, 8)], ['geral.vetor', k => k.geral.vetor([0, 0, 0], [2, 1.5, 1], '#ff0', {decompor: true, unidade: 'N'})],
    ['geral.angulo 180', k => k.geral.angulo([0, 0, 0], [1, 0, 0], [-1, 0, 0])], ['geral.medida', k => k.geral.medida([0, 0, 0], [2, 0, 0], 'd')],
    ['geral.barra', k => k.geral.barra([0, 0, 0], 7, 10, '#0f0', {rotulo: 'E', unidade: 'J'})], ['geral.grafico', k => k.geral.grafico({series: [{pontos: [[0, 0], [1, 2], [2, 1]]}], marcador: [1, 2], rotX: 't', rotY: 'x'})],
    ['geral.fluxo', k => k.geral.fluxo([[0, 0, 0], [2, 0, 0], [2, 2, 0]], {n: 12})], ['geral.trilha', k => k.geral.trilha([[0, 0, 0], [1, 1, 0], [2, 0, 0]], '#0ff', {marcas: 4})],
    ['fis.rampa', k => {const r = k.fis.rampa(30, 6); k.fis.bloco(r.ponto(3, 0.5), 1, '#58f');}], ['fis.rampa 0°', k => k.fis.rampa(0, 6)], ['fis.rampa 85°', k => k.fis.rampa(85, 6)],
    ['fis.mola', k => k.fis.mola([-2, 0, 0], [2, 0, 0], {espiras: 12})], ['fis.mola nula', k => k.fis.mola([0, 0, 0], [0, 0, 0])],
    ['fis.pendulo', k => k.fis.pendulo([0, 3, 0], 3, 25, {animar: {amplitude: 25}})], ['fis.projetil', k => k.fis.projetil({v0: 20, angulo: 50, h0: 5})],
    ['fis.projetil v0=0', k => k.fis.projetil({v0: 0, angulo: 0})], ['fis.projetil 89°', k => k.fis.projetil({v0: 300, angulo: 89})],
    ['fis.campoCargas dipolo', k => k.fis.campoCargas([{p: [-1.5, 0, 0], q: 1}, {p: [1.5, 0, 0], q: -1}])], ['fis.campoCargas 3D', k => k.fis.campoCargas([{p: [0, 0, 0], q: 2}], {em3d: true})],
    ['fis.campoCargas iguais', k => k.fis.campoCargas([{p: [-1, 0, 0], q: 1}, {p: [1, 0, 0], q: 1}])], ['fis.campoCargas vazio', k => k.fis.campoCargas([])],
    ['fis.campoUniforme', k => k.fis.campoUniforme([0, 1, 0], {em3d: true})], ['fis.placas', k => k.fis.placas({distancia: 2})], ['fis.ima', k => k.fis.ima()],
    ['fis.bobina', k => k.fis.bobina({espiras: 12, corrente: 2})], ['fis.fio', k => k.fis.fio([[-3, 0, 0], [3, 0, 0]], {corrente: -1})],
    ['fis.onda transversal', k => k.fis.onda({amplitude: 1, lambda: 2})], ['fis.onda longitudinal', k => k.fis.onda({tipo: 'longitudinal'})], ['fis.onda estacionaria', k => k.fis.onda({tipo: 'estacionaria', lambda: 3})],
    ['fis.onda λ mínimo', k => k.fis.onda({lambda: 0, frequencia: 0, amplitude: 0})], ['fis.raio', k => k.fis.raio([[-4, 1, 0], [0, 1, 0], [3, -1, 0]])],
    ['fis.lente', k => k.fis.lente({focal: 2})], ['fis.lente divergente', k => k.fis.lente({tipo: 'divergente'})], ['fis.espelho côncavo', k => k.fis.espelho({tipo: 'concavo'})],
    ['fis.espelho convexo', k => k.fis.espelho({tipo: 'convexo'})], ['fis.gas', k => k.fis.gas({n: 300, temperatura: 600})], ['fis.gas T=0', k => k.fis.gas({temperatura: 0, n: 0})],
    ['fis.planeta', k => k.fis.planeta([0, 0, 0], 0.8, '#58f', {anel: true, rotulo: 'Saturno'})], ['fis.orbita', k => k.fis.orbita({a: 3, e: 0.6})],
    ...['H2', 'O2', 'N2', 'HCl', 'H2O', 'CO2', 'NH3', 'CH4', 'BF3', 'C2H2', 'C2H4', 'C2H6', 'C6H6', 'NaCl', 'SF6', 'PCl5'].map(m => [`qui.molecula ${m}`, k => k.qui.molecula(m, {rotulos: true})]),
    ['qui.molecula esferas', k => k.qui.molecula('CH4', {estilo: 'esferas'})], ['qui.molecula inexistente', k => k.qui.molecula('XYZ')],
    ...['alcano', 'alceno', 'alcool', 'aldeido', 'cetona', 'acido', 'amina', 'haleto'].flatMap(f => [1, 3, 10].map(n => [`qui.cadeia ${f} ${n}`, k => k.qui.cadeia(n, f)])),
    ...[[2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [4, 2], [5, 0], [5, 1], [5, 2], [5, 3], [6, 0], [6, 1], [6, 2], [1, 0], [9, 3]].map(([l, p]) => [`qui.vsepr ${l}/${p}`, k => k.qui.vsepr({ligantes: l, pares: p})]),
    ...['s', 'p_x', 'py', 'pz', 'dxy', 'dxz', 'dyz', 'dx²-y²', 'dz2', 'sp', 'sp2', 'sp3', 'zz'].map(t => [`qui.orbital ${t}`, k => k.qui.orbital(t)]),
    ...[1, 6, 11, 26, 56, 0, 200].map(z => [`qui.camadas Z=${z}`, k => k.qui.camadas(z)]),
    ...['cubica', 'ccc', 'cfc', 'nacl', 'cscl'].map(t => [`qui.cristal ${t}`, k => k.qui.cristal(t, {celulas: 2})]), ['qui.cristal nacl 3', k => k.qui.cristal('nacl', {celulas: 3})],
    ['qui.bequer', k => k.qui.bequer({nivel: 0.7, particulas: [{n: 30, cor: '#f0f', rotulo: 'Na⁺'}, {n: 30, cor: '#0f0', rotulo: 'Cl⁻'}]})], ['qui.bequer vazio', k => k.qui.bequer({nivel: 0})],
    ['qui.escalaPh', k => k.qui.escalaPh(3.5)], ['qui.escalaPh fora', k => k.qui.escalaPh(-4)], ['qui.energiaReacao', k => k.qui.energiaReacao({reagentes: 2, produtos: 0.5, ativacao: 3, catalisador: true})],
    ['qui.energiaReacao endo', k => k.qui.energiaReacao({reagentes: 0, produtos: 2, ativacao: 1})], ['qui.ligacaoParcial', k => k.qui.ligacaoParcial([0, 0, 0], [1, 0, 0], 0.4)],
    ...['animal', 'vegetal', 'bacteria'].map(t => [`bio.celula ${t}`, k => k.bio.celula({tipo: t})]), ['bio.celula destaque', k => k.bio.celula({destaque: 'mitocondria'})],
    ['bio.mitocondria', k => k.bio.mitocondria({atp: 12})], ['bio.cloroplasto', k => k.bio.cloroplasto({luz: true})],
    ['bio.dna', k => k.bio.dna({sequencia: 'ATGCGTACCGTAGCTAATGC', girar: 0.3})], ['bio.dna replicação', k => k.bio.dna({abertura: 0.5})], ['bio.dna vazio', k => k.bio.dna({sequencia: 'xyz'})],
    ['bio.rna', k => k.bio.rna({sequencia: 'AUGGCUUACUAA'})], ['bio.membrana', k => k.bio.membrana()],
    ...['difusao', 'canal', 'bomba'].map(t => [`bio.membrana ${t}`, k => k.bio.membrana({transporte: t})]),
    ...['mitose', 'meiose1', 'meiose2'].flatMap(t => ['interfase', 'profase', 'prometafase', 'metafase', 'anafase', 'telofase', 'citocinese'].map(f => [`bio.divisao ${t} ${f}`, k => k.bio.divisao({tipo: t, fase: f, pares: 3})])),
    ['bio.divisao 4 pares', k => k.bio.divisao({pares: 4, fase: 'metafase'})], ['bio.cromossomo', k => k.bio.cromossomo([0, 0, 0], {duplicado: true})],
    ['bio.neuronio', k => k.bio.neuronio()], ['bio.neuronio sem mielina', k => k.bio.neuronio({mielina: false})],
    ['bio.virus', k => k.bio.virus({envelope: true})], ['bio.virus fago', k => k.bio.virus({tipo: 'bacteriofago'})], ['bio.helice', k => k.bio.helice()],
    ['bio.enzima', k => k.bio.enzima({encaixe: 1})], ['bio.enzima competitiva', k => k.bio.enzima({inibidor: 'competitivo'})], ['bio.enzima não competitiva', k => k.bio.enzima({inibidor: 'nao-competitivo'})],
    ['bio.enzima desnaturada', k => k.bio.enzima({desnaturada: true})], ['bio.piramide', k => k.bio.piramide()], ['bio.piramide invertida', k => k.bio.piramide([{nome: 'árvore', valor: 1}, {nome: 'insetos', valor: 500}])],
    ['bio.punnett', k => k.bio.punnett('Aa', 'Aa')], ['bio.punnett di-híbrido', k => k.bio.punnett('AaBb', 'AaBb')], ['bio.punnett inválido', k => k.bio.punnett('', 'zzz')],
    ['valores estranhos', k => {k.fis.bloco([NaN, 'x', undefined], 'a'); k.geral.vetor(null, [Infinity, 0, 0]); k.fis.pendulo(null, NaN, NaN); k.qui.atomo(undefined, undefined); k.geral.barra(null, NaN, 0);}]
  ];
  let falhas = 0, maxObj = 0;
  for (const [nome, f] of casos) {
    const api = criarApi(); api.clear();
    let ins;
    try {f(api.kit); ins = inspecionar(api); if (typeof api.tick === 'function') {for (let i = 1; i <= 40; i++) api.tick(i * 0.05, 0.05); const d = inspecionar(api); ins.prob.push(...d.prob.map(p => 'animando: ' + p));}}
    catch (e) {ins = {prob: [`erro: ${e.message}`], objetos: 0};}
    const prob = ins.prob.filter(p => !(/cena vazia/.test(p) && /vazio|inexistente|nula|T=0/.test(nome)));
    maxObj = Math.max(maxObj, ins.objetos);
    if (prob.length) {falhas++; console.log(`✗ ${nome}: ${[...new Set(prob)].join('; ')}`);}
    else if (opt.detalhes) console.log(`✓ ${nome} (${ins.objetos} objetos)`);
  }
  console.log(`\nKits: ${casos.length - falhas} de ${casos.length} casos ok; maior cena ${maxObj} objetos.`);
  return falhas ? 1 : 0;
}

// ---------- relatório ----------
function imprimir(titulo, rc, ra) {
  const ids = [...new Set([...Object.keys(rc ? rc.cenas : {}), ...Object.keys(ra ? ra.itens : {})])];
  let erros = (rc ? rc.erros.length : 0) + (ra ? ra.erros.length : 0), avisos = 0;
  const linhas = [];
  for (const id of ids) {
    const c = rc && rc.cenas[id], a = ra && ra.itens[id], t = TOPICOS[id];
    const ec = c ? c.erros : [], ea = a ? a.erros : [], av = [...(c ? c.avisos : []), ...(a ? a.avisos : [])];
    erros += ec.length + ea.length; avisos += av.length;
    const ok = !ec.length && !ea.length;
    linhas.push(`  ${ok ? '✓' : '✗'} ${id} ${t ? '· ' + (t.topico || t.title || '') : ''}${c ? ` · ${c.estados} estados, até ${c.objetosMax} objetos` : ''}`);
    const lim = opt.detalhes ? 999 : 4;
    ec.slice(0, lim).forEach(x => linhas.push(`      cena: ${x}`)); if (ec.length > lim) linhas.push(`      cena: … e mais ${ec.length - lim} (use --detalhes)`);
    ea.slice(0, lim).forEach(x => linhas.push(`      apoio: ${x}`)); if (ea.length > lim) linhas.push(`      apoio: … e mais ${ea.length - lim}`);
    if (opt.detalhes) av.forEach(x => linhas.push(`      aviso: ${x}`)); else if (av.length) linhas.push(`      ${av.length} aviso(s) (use --detalhes)`);
  }
  console.log(`\n${titulo}: ${erros ? `✗ ${erros} erro(s)` : '✓ aprovado'}${avisos ? `, ${avisos} aviso(s)` : ''}`);
  [...(rc ? rc.erros : []), ...(ra ? ra.erros : [])].forEach(x => console.log(`  ✗ ${x}`));
  [...(rc ? rc.avisos : []), ...(ra ? ra.avisos : [])].forEach(x => console.log(`  ! ${x}`));
  linhas.forEach(l => console.log(l));
  return erros;
}

function faixa(spec) {
  if (!spec) return null;
  const s = new Set();
  for (const p of String(spec).split(',')) {const m = p.trim().match(/^(\d+)(?:-(\d+))?$/); if (!m) continue; for (let n = +m[1]; n <= +(m[2] || m[1]); n++) s.add(String(n).padStart(2, '0'));}
  return s;
}

let codigo = 0;
const relatorio = {quando: new Date().toISOString(), lotes: {}};
if (opt.kits) codigo = testarKits();
else if (opt.atuais) {
  const arquivos = fs.readdirSync(path.join(RAIZ, 'src')).filter(f => /^lab_scenes_3d_.*\.js$/.test(f));
  for (const f of arquivos) {
    const rc = validarCodigo(fs.readFileSync(path.join(RAIZ, 'src', f), 'utf8'), f, null);
    if (imprimir(f, rc, null)) codigo = 1;
  }
} else if (opt.arquivo) {
  const rc = validarCodigo(fs.readFileSync(path.resolve(opt.arquivo), 'utf8'), path.basename(opt.arquivo), null);
  const ra = opt.json ? validarApoio(fs.readFileSync(path.resolve(opt.json), 'utf8'), Object.keys(rc.cenas)) : null;
  if (imprimir(path.basename(opt.arquivo), rc, ra)) codigo = 1;
} else {
  const indice = JSON.parse(fs.readFileSync(path.join(AQUI, 'indice_lotes.json'), 'utf8'));
  const filtro = faixa(opt.lotes);
  let algum = false;
  for (const l of indice) {
    if (filtro && !filtro.has(l.lote)) continue;
    const fjs = path.join(opt.dir, `lote_${l.lote}.js`), fjson = path.join(opt.dir, `lote_${l.lote}.json`);
    if (!fs.existsSync(fjs) && !fs.existsSync(fjson)) {if (filtro) console.log(`\nLote ${l.lote}: sem respostas em ${path.relative(RAIZ, opt.dir)}`); continue;}
    algum = true;
    const rc = fs.existsSync(fjs) ? validarCodigo(fs.readFileSync(fjs, 'utf8'), `lote_${l.lote}.js`, l.assuntos) : {erros: ['falta o arquivo .js'], avisos: [], cenas: {}};
    const ra = fs.existsSync(fjson) ? validarApoio(fs.readFileSync(fjson, 'utf8'), l.assuntos) : {erros: ['falta o arquivo .json'], avisos: [], itens: {}};
    const n = imprimir(`Lote ${l.lote} (${l.materia} · ${l.modulo})`, rc, ra);
    relatorio.lotes[l.lote] = {aprovado: !n, erros: n, cenas: rc.cenas, apoio: ra.itens, gerais: [...rc.erros, ...ra.erros]};
    if (n) codigo = 1;
  }
  if (!algum) console.log('Nenhuma resposta encontrada para validar.');
  else {
    const destino = opt.saida || path.join(opt.dir, 'validacao.json');
    fs.writeFileSync(destino, JSON.stringify(relatorio, null, 1));
    const ap = Object.values(relatorio.lotes).filter(x => x.aprovado).length;
    console.log(`\nResumo: ${ap} de ${Object.keys(relatorio.lotes).length} lote(s) aprovado(s). Relatório: ${path.relative(RAIZ, destino)}`);
  }
}
process.exit(codigo);
