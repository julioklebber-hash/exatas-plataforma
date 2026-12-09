/* Lab scenes: one 3D stage (Three.js, offline) with a 2D SVG fallback for every Lab. */
window.EXATAS_SCENES3D = window.EXATAS_SCENES3D || {};
window.EXATAS_SCENES2D = window.EXATAS_SCENES2D || {};
window.ExatasScenes = (() => {
  'use strict';
  const S3 = window.EXATAS_SCENES3D;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const modes = {};
  let glOK = null, live = null, last = null;
  const reduceMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const CPK = {H: '#eef1f5', C: '#58606e', O: '#e5483f', N: '#4a78f0', Cl: '#3fbf5a', Na: '#a066e0', F: '#9be36f', B: '#f0a080', S: '#f2cf3d',
    Cu: '#c8803d', Mg: '#5fd08a', Ca: '#8fc9ff', Cs: '#7a54c8', Zn: '#8c9bb0', Co: '#e07ab0', Fe: '#e08a3a', Ag: '#c4cad1', P: '#f08c2c', e: '#ffd84a'};

  function webgl() {
    if (glOK !== null) return glOK;
    try {
      const c = document.createElement('canvas');
      glOK = !!(window.EXATAS_THREE && typeof c.getContext === 'function' && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {glOK = false;}
    return glOK;
  }
  const has3d = id => !!S3[id] && webgl();
  function disposeTree(o) {
    o.traverse(n => {
      n.geometry?.dispose?.();
      const m = n.material;
      (Array.isArray(m) ? m : [m]).forEach(x => {x?.map?.dispose?.(); x?.dispose?.();});
    });
  }
  function release() {
    if (!live) return;
    const l = live; live = null;
    cancelAnimationFrame(l.raf); l.ro?.disconnect?.();
    try {disposeTree(l.scene); l.renderer.dispose(); l.renderer.forceContextLoss?.();} catch {}
  }
  const toggle = mode => `<div class="x3d-toggle" role="group" aria-label="Tipo de visualização"><button type="button" data-x3d-mode="3d" aria-pressed="${mode === '3d'}">3D</button><button type="button" data-x3d-mode="2d" aria-pressed="${mode === '2d'}">2D</button></div>`;
  const extras = html => {const i = html.indexOf('<div class="v-direct-controls">'); return i >= 0 ? html.slice(i) : '';};
  function bindToggle(container) {
    container.querySelectorAll('[data-x3d-mode]').forEach(b => b.onclick = () => {
      if (!last) return;
      modes[last.topicId] = b.dataset.x3dMode;
      paint(last.container, last.topicId, last.params, last.result, last.draw2d);
      container.querySelector(`[data-x3d-mode="${b.dataset.x3dMode}"]`)?.focus({preventScroll: true});
    });
  }

  // Called by the Lab engine for every state change.
  function paint(container, topicId, params, result, draw2d) {
    last = {container, topicId, params, result, draw2d};
    const spec = S3[topicId];
    if (!spec || !webgl()) {
      if (live && live.container === container) release();
      container.innerHTML = draw2d();
      return;
    }
    const mode = modes[topicId] || '3d';
    if (mode === '2d') {
      if (live) release();
      container.innerHTML = `<div class="x3d-bar x3d-bar-2d">${toggle('2d')}<span class="x3d-title">${esc(spec.title)} · desenho 2D</span></div>` + draw2d();
      bindToggle(container);
      return;
    }
    if (!live || live.topicId !== topicId || live.container !== container || !live.canvas.isConnected) {
      release();
      try {mount(container, topicId, spec);} catch (e) {
        console.error('3D indisponível', e); glOK = false; release(); container.innerHTML = draw2d(); return;
      }
    }
    live.extra.innerHTML = extras(draw2d());
    try {
      live.api.clear();
      live.inst.update(params, result || {});
      live.dirty = true;
    } catch (e) {console.error('Cena 3D ' + topicId, e);}
  }

  function mount(container, topicId, spec) {
    const THREE = window.EXATAS_THREE;
    container.innerHTML = `<div class="x3d" data-x3d="${esc(topicId)}"><div class="x3d-bar">${toggle('3d')}<span class="x3d-title">${esc(spec.title)}</span></div>
      <div class="x3d-stage" tabindex="0" role="img" aria-label="${esc(spec.title)}. Modelo tridimensional: arraste para girar; com o foco aqui, use as setas para girar e as teclas + e − para aproximar.">
        <canvas></canvas><div class="x3d-labels" aria-hidden="true"></div>
        <div class="x3d-zoom"><button type="button" data-x3d-zoom="-1" aria-label="Aproximar">+</button><button type="button" data-x3d-zoom="1" aria-label="Afastar">−</button><button type="button" data-x3d-reset aria-label="Voltar à vista inicial">⟲</button></div>
        <p class="x3d-hint">Arraste para girar</p></div>
      <p class="x3d-caption" aria-live="polite"></p></div><div class="x3d-extra"></div>`;
    const stage = container.querySelector('.x3d-stage'), canvas = stage.querySelector('canvas'), labelLayer = stage.querySelector('.x3d-labels');
    const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, preserveDrawingBuffer: false});
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1.6, 0.1, 1000);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x3a4660, 1.25));
    const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(6, 9, 8); scene.add(key);
    const fill = new THREE.DirectionalLight(0xb8c8ff, 0.55); fill.position.set(-7, -3, -5); scene.add(fill);
    const pivot = new THREE.Group(), root = new THREE.Group();
    scene.add(pivot); pivot.add(root);
    const home = {yaw: spec.yaw ?? -0.55, pitch: spec.pitch ?? 0.32, dist: spec.distance ?? 11};
    const view = {...home, touched: false};
    const labels = [];
    const tmp = new THREE.Vector3();

    const mats = new Map();
    const api = {
      THREE, root, pivot, scene, camera, view, CPK, stage,
      reduceMotion: reduceMotion(),
      mat(color, o = {}) {
        const k = [color, o.opacity, o.basic, o.rough, o.metal, o.side, o.glow, o.flat].join('|');
        if (!mats.has(k) || o.fresh) {
          const m = o.basic ? new THREE.MeshBasicMaterial({color, transparent: o.opacity < 1, opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide, depthWrite: !(o.opacity < 1)})
            : new THREE.MeshStandardMaterial({color, roughness: o.rough ?? 0.42, metalness: o.metal ?? 0.06, transparent: o.opacity < 1, opacity: o.opacity ?? 1,
              side: o.side ?? THREE.FrontSide, emissive: o.glow || 0x000000, emissiveIntensity: o.glow ? 0.6 : 0, depthWrite: !(o.opacity < 1), flatShading: !!o.flat});
          if (o.fresh) return m;
          mats.set(k, m);
        }
        return mats.get(k);
      },
      add(obj, parent) {(parent || root).add(obj); return obj;},
      group(parent) {return api.add(new THREE.Group(), parent);},
      ball(p, r, color, o = {}) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 28, Math.max(12, (o.seg || 28) * 0.7 | 0)), api.mat(color, o));
        m.position.set(p[0], p[1], p[2]); return api.add(m, o.parent);
      },
      stick(a, b, r, color, o = {}) {
        const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
        if (len < 1e-6) return null;
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, o.r2 ?? r, len, o.seg || 14, 1, !!o.open), api.mat(color, o));
        m.position.copy(A).add(B).multiplyScalar(0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
        return api.add(m, o.parent);
      },
      bond(a, b, order, r, color, o = {}) {
        if (order <= 1) return api.stick(a, b, r, color, o);
        const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize();
        let side = new THREE.Vector3(0, 0, 1).cross(d); if (side.length() < 0.1) side = new THREE.Vector3(1, 0, 0).cross(d);
        side.normalize().multiplyScalar(r * 2.2);
        const offs = order === 2 ? [-0.5, 0.5] : [-1, 0, 1];
        offs.forEach(k => api.stick(A.clone().addScaledVector(side, k).toArray(), B.clone().addScaledVector(side, k).toArray(), r * 0.7, color, o));
      },
      line(points, color, o = {}) {
        const g = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...p)));
        const m = o.dashed ? new THREE.LineDashedMaterial({color, dashSize: o.dash || 0.25, gapSize: o.gap || 0.18, transparent: o.opacity < 1, opacity: o.opacity ?? 1})
          : new THREE.LineBasicMaterial({color, transparent: o.opacity < 1, opacity: o.opacity ?? 1});
        const l = new (o.loop ? THREE.LineLoop : THREE.Line)(g, m);
        if (o.dashed) l.computeLineDistances();
        return api.add(l, o.parent);
      },
      circle(radius, color, o = {}) {
        const pts = [], n = o.n || 96;
        for (let i = 0; i < n; i++) {const a = i / n * Math.PI * 2; pts.push([Math.cos(a) * radius, 0, Math.sin(a) * radius]);}
        const l = api.line(pts, color, {...o, loop: true});
        if (o.y) l.position.y = o.y;
        if (o.rot) l.rotation.set(...o.rot);
        if (o.at) l.position.set(...o.at);
        return l;
      },
      arrow(from, to, color, o = {}) {
        const A = new THREE.Vector3(...from), B = new THREE.Vector3(...to), len = A.distanceTo(B);
        if (len < 1e-4) return null;
        const head = Math.min(len * 0.38, o.head ?? 0.34), r = o.r ?? 0.045, dir = B.clone().sub(A).normalize();
        const g = api.group(o.parent);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len - head, 12), api.mat(color, o));
        shaft.position.copy(A).addScaledVector(dir, (len - head) / 2); shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); g.add(shaft);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 2.8, head, 16), api.mat(color, o));
        cone.position.copy(B).addScaledVector(dir, -head / 2); cone.quaternion.copy(shaft.quaternion); g.add(cone);
        return g;
      },
      solid(geometry, color, o = {}) {
        const g = api.group(o.parent);
        const mesh = new THREE.Mesh(geometry, api.mat(color, {opacity: o.opacity ?? 0.55, side: THREE.DoubleSide, ...o.mat}));
        g.add(mesh);
        if (o.edges !== false) g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, o.edgeAngle ?? 20), new THREE.LineBasicMaterial({color: o.edgeColor || 0xffffff, transparent: true, opacity: o.edgeOpacity ?? 0.85})));
        if (o.at) g.position.set(...o.at);
        return g;
      },
      label(text, p, o = {}) {
        const el = document.createElement('span');
        el.className = 'x3d-label' + (o.cls ? ' ' + o.cls : '');
        el.textContent = text;
        if (o.color) el.style.setProperty('--x3d-label', o.color);
        labelLayer.appendChild(el);
        const anchor = new THREE.Object3D(); anchor.position.set(...p); (o.parent || root).add(anchor);
        labels.push({el, anchor});
        return el;
      },
      caption(text) {container.querySelector('.x3d-caption').textContent = text || '';},
      clear() {
        for (const c of [...root.children]) {root.remove(c); const keep = new Set(mats.values()); c.traverse(n => {n.geometry?.dispose?.(); (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => {if (m && !keep.has(m)) m.dispose();});});}
        labels.splice(0).forEach(l => l.el.remove());
        api.tick = null;
      },
      tick: null,
      frame(dist) {home.dist = dist; if (!view.touched) view.dist = dist;}
    };
    // Kits por matéria (api.kit.geral / fis / qui / bio), montados sobre as funções acima.
    api.kit = window.ExatasKits3D ? window.ExatasKits3D.create(api) : null;
    // Shared geometries are created per call; materials are cached per colour.
    const inst = spec.build(api) || {};
    if (typeof inst.update !== 'function') inst.update = () => {};

    let dragging = null;
    stage.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      dragging = {x: e.clientX, y: e.clientY}; view.touched = true; stage.setPointerCapture?.(e.pointerId); stage.classList.add('is-dragging');
    });
    stage.addEventListener('pointermove', e => {
      if (!dragging) return;
      view.yaw += (e.clientX - dragging.x) * 0.0085; view.pitch = Math.max(-1.45, Math.min(1.45, view.pitch + (e.clientY - dragging.y) * 0.0085));
      dragging = {x: e.clientX, y: e.clientY}; live && (live.dirty = true);
    });
    const end = () => {dragging = null; stage.classList.remove('is-dragging');};
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('wheel', e => {if (!e.ctrlKey && document.activeElement !== stage) return; e.preventDefault(); zoom(Math.sign(e.deltaY));}, {passive: false});
    stage.addEventListener('keydown', e => {
      const k = e.key, step = 0.12;
      if (k === 'ArrowLeft') view.yaw -= step; else if (k === 'ArrowRight') view.yaw += step;
      else if (k === 'ArrowUp') view.pitch = Math.max(-1.45, view.pitch - step); else if (k === 'ArrowDown') view.pitch = Math.min(1.45, view.pitch + step);
      else if (k === '+' || k === '=') zoom(-1); else if (k === '-' || k === '_') zoom(1); else return;
      e.preventDefault(); view.touched = true; live && (live.dirty = true);
    });
    function zoom(dir) {view.dist = Math.max(home.dist * 0.45, Math.min(home.dist * 2.2, view.dist * (dir > 0 ? 1.12 : 0.89))); view.touched = true; if (live) live.dirty = true;}
    stage.querySelectorAll('[data-x3d-zoom]').forEach(b => b.onclick = () => zoom(Number(b.dataset.x3dZoom)));
    stage.querySelector('[data-x3d-reset]').onclick = () => {Object.assign(view, home, {touched: false}); if (live) live.dirty = true;};
    bindToggle(container);

    const clock = new THREE.Clock();
    let w = 0, h = 0;
    function frame() {
      if (!live || live.renderer !== renderer) return;
      if (!canvas.isConnected) {release(); return;}
      live.raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
      const cw = stage.clientWidth, ch = stage.clientHeight;
      if (cw && ch && (cw !== w || ch !== h)) {w = cw; h = ch; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); live.dirty = true;}
      const animate = !api.reduceMotion;
      if (animate && !view.touched && spec.spin !== false) {view.yaw += dt * 0.12; live.dirty = true;}
      if (api.tick && animate) {api.tick(t, dt); live.dirty = true;}
      if (!live.dirty) return;
      live.dirty = false;
      pivot.rotation.set(view.pitch, view.yaw, 0, 'XYZ');
      camera.position.set(0, 0, view.dist); camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      scene.updateMatrixWorld();
      for (const l of labels) {
        l.anchor.getWorldPosition(tmp); tmp.project(camera);
        const hidden = tmp.z > 1 || tmp.z < -1;
        l.el.style.transform = `translate(-50%,-50%) translate(${(tmp.x * 0.5 + 0.5) * w}px,${(-tmp.y * 0.5 + 0.5) * h}px)`;
        l.el.style.opacity = hidden ? '0' : '';
      }
    }
    live = {topicId, container, canvas, renderer, scene, api, inst, extra: container.querySelector('.x3d-extra'), raf: 0, dirty: true};
    if (typeof ResizeObserver === 'function') {live.ro = new ResizeObserver(() => {if (live) live.dirty = true;}); live.ro.observe(stage);}
    live.raf = requestAnimationFrame(frame);
  }

  // Register 2D drawings as the Lab's own scene, keeping authored ones.
  function attach2d() {
    const R = window.EXATAS_LABS || {}, S2 = window.EXATAS_SCENES2D;
    let n = 0;
    for (const [id, draw] of Object.entries(S2)) if (R[id] && typeof draw === 'function' && (!R[id].draw || draw.override)) {R[id].draw = draw; n++;}
    return n;
  }
  return Object.freeze({paint, release, webgl, has3d, attach2d, CPK, esc, list3d: () => Object.keys(S3)});
})();
