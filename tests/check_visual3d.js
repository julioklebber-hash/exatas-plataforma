// Verifica window.ExatasVisual3D com src/vendor_three.js real e com mock pós-regeneração (MeshPhysicalMaterial + PCFSoftShadowMap + AgXToneMapping).
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const vendorCode = fs.readFileSync(path.join(ROOT, 'src', 'vendor_three.js'), 'utf8');
const visualCode = fs.readFileSync(path.join(ROOT, 'src', 'lab_scene_visual3d.js'), 'utf8');

function criarContexto(carregarVendorAntes) {
  const warnings = [];
  const ctx = {
    console: {log() {}, error() {}, warn: (...a) => warnings.push(a.join(' '))},
    Math, JSON, Object, Array, Number, String, Set, Map, Symbol, Date, RegExp, Error, TypeError,
    isFinite, parseFloat, parseInt
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  if (carregarVendorAntes) vm.runInContext(vendorCode, ctx);
  vm.runInContext(visualCode, ctx);
  if (!carregarVendorAntes) vm.runInContext(vendorCode, ctx);
  return {ctx, warnings};
}

let testes = 0;
function check(nome, fn) {
  fn();
  testes++;
}

// 1. Carregamento tardio do bundle: ExatasVisual3D lê window.EXATAS_THREE sob demanda.
const {ctx, warnings} = criarContexto(false);
const V = ctx.window.ExatasVisual3D;
const THREE = ctx.window.EXATAS_THREE;

check('API pública exportada e congelada', () => {
  assert.ok(V && typeof V === 'object');
  assert.equal(typeof V.configurarRenderer, 'function');
  assert.equal(typeof V.luzes, 'function');
  assert.equal(typeof V.material, 'function');
  assert.equal(typeof V.limpar, 'function');
});

// 2. configurarRenderer (desktop e celular) com vendor_three atual
check('configurarRenderer desktop e celular', () => {
  const mkRenderer = () => ({
    outputColorSpace: '',
    toneMapping: 0,
    toneMappingExposure: 1,
    shadowMap: {enabled: false, type: 0, autoUpdate: false}
  });

  const rDesk = mkRenderer();
  V.configurarRenderer(rDesk, {celular: false});
  assert.equal(rDesk.outputColorSpace, THREE.SRGBColorSpace);
  assert.equal(rDesk.toneMapping, THREE.AgXToneMapping ?? THREE.ACESFilmicToneMapping); // pacote regenerado já traz AgX
  assert.ok(rDesk.toneMappingExposure > 0.8 && rDesk.toneMappingExposure <= 1.5);
  assert.equal(rDesk.shadowMap.enabled, true);
  assert.equal(rDesk.shadowMap.type, 1); // fallback honesto para PCFShadowMap (1) da r187
  assert.equal(rDesk._exatasShadowFallback?.tipo, 'PCFShadowMap');
  assert.equal(rDesk._exatasShadowFallback?.valor, 1);
  assert.ok(!warnings.some(w => w.includes('PCFSoftShadowMap ausente')), 'PCFShadowMap é a sombra suave da r187: sem aviso');
  assert.equal(rDesk._exatasShadowMapSize, 1024);

  const avisosAntesMob = warnings.length;
  const rMob = mkRenderer();
  V.configurarRenderer(rMob, {celular: true});
  assert.equal(rMob.shadowMap.enabled, true);
  assert.equal(rMob.shadowMap.type, 1);
  assert.equal(warnings.length, avisosAntesMob, 'aviso de fallback de sombra deve ser emitido apenas uma vez por EXATAS_THREE');
  assert.equal(rMob._exatasShadowMapSize, 512);
});

// 3. luzes(scene, tema) para claro e escuro, atualizarTema e dispose()
check('luzes claro/escuro, câmera de sombra, atualizarTema e dispose', () => {
  const renderer = {outputColorSpace: '', toneMapping: 0, toneMappingExposure: 1, shadowMap: {enabled: false, type: 0}};
  V.configurarRenderer(renderer, {celular: false});

  const scene = new THREE.Scene();
  const ctrl = V.luzes(scene, 'claro');
  assert.equal(scene.children.length, 3);

  const hemi = scene.children.find(l => l.isHemisphereLight);
  const dirs = scene.children.filter(l => l.isDirectionalLight);
  assert.ok(hemi, 'falta HemisphereLight');
  assert.equal(dirs.length, 2, 'esperava principal + recorte');

  const principal = dirs.find(l => l.castShadow);
  const recorte = dirs.find(l => !l.castShadow);
  assert.ok(principal, 'luz principal deve projetar sombra');
  assert.ok(recorte, 'luz de recorte não deve projetar sombra');

  assert.ok(principal.shadow.bias < 0, 'bias negativo ajustado');
  assert.ok(principal.shadow.normalBias > 0, 'normalBias ajustado');
  assert.equal(principal.shadow.mapSize.x, 1024);
  assert.equal(principal.shadow.mapSize.y, 1024);
  assert.ok(principal.shadow.camera.left < 0 && principal.shadow.camera.right > 0);
  assert.ok(principal.shadow.camera.bottom < 0 && principal.shadow.camera.top > 0);
  assert.ok(principal.shadow.camera.far > principal.shadow.camera.near);

  // Simula shadow.map criado pelo WebGLRenderer para testar dispose
  let mapDisposed = false;
  principal.shadow.map = {dispose() { mapDisposed = true; }};

  const snapClaro = {
    hemiSky: hemi.color.getHex(),
    hemiGround: hemi.groundColor.getHex(),
    hemiInt: hemi.intensity,
    keyInt: principal.intensity,
    rimColor: recorte.color.getHex(),
    rimInt: recorte.intensity
  };

  ctrl.atualizarTema('escuro');
  assert.equal(scene.children.length, 3, 'atualizarTema deve reutilizar luzes existentes');
  assert.notEqual(hemi.color.getHex(), snapClaro.hemiSky);
  assert.notEqual(hemi.groundColor.getHex(), snapClaro.hemiGround);
  assert.notEqual(hemi.intensity, snapClaro.hemiInt);
  assert.notEqual(principal.intensity, snapClaro.keyInt);
  assert.notEqual(recorte.color.getHex(), snapClaro.rimColor);
  assert.notEqual(recorte.intensity, snapClaro.rimInt);

  ctrl.atualizarTema('claro');
  assert.equal(hemi.color.getHex(), snapClaro.hemiSky);
  assert.equal(principal.intensity, snapClaro.keyInt);

  ctrl.dispose();
  ctrl.dispose(); // idempotente
  assert.equal(scene.children.length, 0, 'dispose deve remover todas as luzes da cena');
  assert.equal(mapDisposed, true, 'dispose deve liberar shadow.map');
  assert.equal(principal.shadow.map, null);

  // Confere que configurarRenderer({celular: true}) propaga mapSize 512 para luzes()
  V.configurarRenderer(renderer, {celular: true});
  const ctrlMob = V.luzes(scene, 'escuro');
  const principalMob = scene.children.find(l => l.isDirectionalLight && l.castShadow);
  assert.equal(principalMob.shadow.mapSize.x, 512);
  assert.equal(principalMob.shadow.mapSize.y, 512);
  ctrlMob.dispose();
});

// 4. Todos os tipos de material, fallback explícito de vidro, cache e limpar()
check('materiais (6 tipos), fallback de vidro, cache e limpar', () => {
  const padrao = V.material('padrao', '#3d7bfd');
  const vidro = V.material('vidro', 0xaaddff);
  const metal = V.material('metal', 0xc0c8d0);
  const plastico = V.material('plastico', '#ff5a5f');
  const liquido = V.material('liquido', '#38a8e8');
  const emissivo = V.material('emissivo', '#ffd84a');
  const preto = V.material('padrao', 0x000000);

  assert.equal(padrao.color.getHex(), 0x3d7bfd);
  assert.equal(preto.color.getHex(), 0x000000);

  if (THREE.MeshPhysicalMaterial) {
    // Pacote regenerado (09/12/2026): vidro físico de verdade, sem fallback nem aviso.
    assert.equal(vidro.isMeshPhysicalMaterial, true);
    assert.ok(vidro.transmission > 0.5);
    assert.ok(vidro.ior >= 1.4 && vidro.ior <= 1.6);
    assert.ok(vidro.roughness <= 0.15);
    assert.equal(vidro.userData.fallback, undefined);
    assert.ok(!warnings.some(w => w.includes('MeshPhysicalMaterial')));
  } else {
    // Fallback explícito (pacote sem MeshPhysicalMaterial)
    assert.equal(vidro.isMeshStandardMaterial, true);
    assert.equal(vidro.transparent, true);
    assert.ok(vidro.opacity > 0 && vidro.opacity < 0.7);
    assert.ok(vidro.roughness <= 0.15);
    assert.equal(vidro.userData.fallback, 'MeshStandardMaterial');
    assert.ok(vidro.userData.motivoFallback);
    assert.ok(warnings.some(w => w.includes('MeshPhysicalMaterial')), 'fallback não deve ser silenciado');
  }

  assert.ok(metal.metalness >= 0.75);
  assert.ok(metal.roughness <= 0.35);

  assert.ok(plastico.metalness <= 0.1);
  assert.ok(plastico.roughness >= 0.25 && plastico.roughness <= 0.6);

  assert.equal(liquido.transparent, true);
  assert.ok(liquido.opacity > 0.4 && liquido.opacity < 0.95);

  assert.equal(emissivo.emissive.getHex(), 0xffd84a);
  assert.ok(emissivo.emissiveIntensity >= 1);

  // Cache: mesma chave -> mesmo objeto (inclusive normalização de cor e ordem de opções)
  assert.strictEqual(V.material('padrao', '#3d7bfd'), padrao);
  assert.strictEqual(V.material('padrao', 0x3d7bfd, {}), padrao);
  const metalAzul = V.material('metal', '#3d7bfd');
  assert.notStrictEqual(metalAzul, padrao);

  const mA = V.material('plastico', '#112233', {opacity: 0.7, side: THREE.DoubleSide});
  const mB = V.material('plastico', 0x112233, {side: THREE.DoubleSide, opacidade: 0.7});
  assert.strictEqual(mA, mB);

  const mFresh = V.material('plastico', '#112233', {opacity: 0.7, side: THREE.DoubleSide, fresh: true});
  assert.notStrictEqual(mFresh, mA);
  mFresh.dispose();

  // Espia dispose nos materiais em cache e valida limpar()
  const emCache = [padrao, vidro, metal, plastico, liquido, emissivo, preto, metalAzul, mA];
  let descartados = 0;
  for (const m of emCache) {
    const orig = m.dispose.bind(m);
    m.dispose = () => { descartados++; orig(); };
  }
  const total = V.limpar();
  assert.equal(total, emCache.length);
  assert.equal(descartados, emCache.length);
  assert.notStrictEqual(V.material('padrao', '#3d7bfd'), padrao);
  V.limpar();
});

// 5. Teste com mock pós-regeneração do bundle (MeshPhysicalMaterial + PCFSoftShadowMap + AgXToneMapping)
check('caminho completo pós-regeneração (MeshPhysicalMaterial, PCFSoftShadowMap, AgXToneMapping)', () => {
  class MockMeshPhysicalMaterial extends THREE.MeshStandardMaterial {
    constructor(params = {}) {
      const {transmission = 0, ior = 1.5, thickness = 0, ...rest} = params;
      super(rest);
      this.isMeshPhysicalMaterial = true;
      this.transmission = transmission;
      this.ior = ior;
      this.thickness = thickness;
    }
  }

  // Caso A: EXATAS_THREE com PCFShadowMap (padrão r187) + MeshPhysicalMaterial + AgXToneMapping
  ctx.window.EXATAS_THREE = Object.assign({}, THREE, {
    MeshPhysicalMaterial: MockMeshPhysicalMaterial,
    PCFShadowMap: 1,
    AgXToneMapping: 6
  });

  const rendererPcf = {outputColorSpace: '', toneMapping: 0, toneMappingExposure: 1, shadowMap: {enabled: false, type: 0}};
  V.configurarRenderer(rendererPcf, {celular: false});
  assert.equal(rendererPcf.toneMapping, 6);
  assert.equal(rendererPcf.shadowMap.type, 1);
  assert.equal(rendererPcf._exatasShadowFallback?.tipo, 'PCFShadowMap');
  assert.ok(rendererPcf.toneMappingExposure > 0.8 && rendererPcf.toneMappingExposure <= 1.5);

  // Caso B: EXATAS_THREE com PCFSoftShadowMap exportado explicitamente
  ctx.window.EXATAS_THREE = Object.assign({}, THREE, {
    MeshPhysicalMaterial: MockMeshPhysicalMaterial,
    PCFSoftShadowMap: 2,
    AgXToneMapping: 6
  });

  const renderer = {outputColorSpace: '', toneMapping: 0, toneMappingExposure: 1, shadowMap: {enabled: false, type: 0}};
  V.configurarRenderer(renderer, {celular: false});
  assert.equal(renderer.toneMapping, 6);
  assert.equal(renderer.shadowMap.type, 2);
  assert.equal(renderer._exatasShadowFallback, undefined);
  assert.ok(renderer.toneMappingExposure > 0.8 && renderer.toneMappingExposure <= 1.5);

  const vidroFisico = V.material('vidro', '#dff2ff');
  assert.equal(vidroFisico.isMeshPhysicalMaterial, true);
  assert.ok(vidroFisico.transmission >= 0.8);
  assert.equal(vidroFisico.ior, 1.5);
  assert.ok(vidroFisico.roughness <= 0.15);
  assert.ok(vidroFisico.thickness > 0);
  assert.equal(vidroFisico.userData.fisico, true);
  assert.equal(vidroFisico.userData.fallback, undefined);
  assert.strictEqual(V.material('vidro', 0xdff2ff), vidroFisico);

  V.limpar();
});

console.log(JSON.stringify({visual3d_tests: testes, passed: testes, failed: 0, warnings: warnings.length}));
