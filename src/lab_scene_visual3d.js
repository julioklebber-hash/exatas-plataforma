/* Camada visual 3D do motor de laboratórios: renderer calibrado, iluminação por tema e materiais com cache. */
window.ExatasVisual3D = (() => {
  'use strict';

  const TIPOS_VALIDOS = new Set(['padrao', 'vidro', 'metal', 'plastico', 'liquido', 'emissivo']);
  const TEMAS = Object.freeze({
    claro: Object.freeze({
      hemi: Object.freeze({ceu: 0xf6f9ff, chao: 0x6c7a94, intensidade: 0.95}),
      principal: Object.freeze({cor: 0xfffaf0, intensidade: 1.65}),
      recorte: Object.freeze({cor: 0xb8d4ff, intensidade: 0.55})
    }),
    escuro: Object.freeze({
      hemi: Object.freeze({ceu: 0xdbe8ff, chao: 0x222c44, intensidade: 0.75}),
      principal: Object.freeze({cor: 0xfff6e8, intensidade: 1.95}),
      recorte: Object.freeze({cor: 0x7aa8ff, intensidade: 0.85})
    })
  });

  const cacheMateriais = new Map();
  let ultimoShadowMapSize = 1024;
  let avisoVidroRegistradoPara = null;
  let avisoSombraRegistradoPara = null;

  function getThree() {
    const T = (typeof window !== 'undefined' && window.EXATAS_THREE) || (typeof globalThis !== 'undefined' && globalThis.EXATAS_THREE);
    if (!T) throw new Error('ExatasVisual3D: window.EXATAS_THREE indisponível.');
    return T;
  }

  function normalizarTema(tema) {
    return tema === 'escuro' || tema === 'dark' ? 'escuro' : 'claro';
  }

  function definirCor(alvo, hex) {
    if (!alvo) return;
    if (typeof alvo.setHex === 'function') alvo.setHex(hex);
    else if (typeof alvo.set === 'function') alvo.set(hex);
  }

  function normalizarCor(THREE, cor, padrao) {
    const base = cor !== undefined && cor !== null ? cor : padrao;
    if (typeof base === 'number' && Number.isFinite(base)) {
      return '#' + ((base >>> 0) & 0xffffff).toString(16).padStart(6, '0');
    }
    if (THREE && typeof THREE.Color === 'function') {
      try {
        return '#' + new THREE.Color(base).getHexString();
      } catch {}
    }
    return String(base);
  }

  function normalizarOpcoes(opcoes) {
    const o = opcoes || {};
    const norm = {};
    const aliases = {
      opacidade: 'opacity',
      rough: 'roughness',
      metal: 'metalness',
      flat: 'flatShading',
      glow: 'emissive',
      intensidade: 'emissiveIntensity'
    };
    for (const chave of Object.keys(o)) {
      if (chave === 'fresh' || o[chave] === undefined) continue;
      const destino = aliases[chave] || chave;
      if (norm[destino] === undefined || chave === destino) norm[destino] = o[chave];
    }
    return norm;
  }

  function chaveMaterial(THREE, tipo, corNorm, opNorm, usaFisico) {
    const chaves = Object.keys(opNorm).sort();
    const extras = chaves.map(k => {
      const v = opNorm[k];
      if (v && typeof v === 'object' && typeof v.getHexString === 'function') return k + ':#' + v.getHexString();
      return k + '=' + String(v);
    });
    const motorVidro = tipo === 'vidro' ? (usaFisico ? 'phys' : 'std-fallback') : 'std';
    return [tipo, corNorm, motorVidro, ...extras].join('|');
  }

  function configurarRenderer(renderer, opcoes) {
    if (!renderer) return null;
    const THREE = getThree();
    const opts = opcoes || {};
    const celular = !!opts.celular;
    const shadowMapSize = celular ? 512 : 1024;
    const temAgX = THREE.AgXToneMapping !== undefined;

    renderer.outputColorSpace = THREE.SRGBColorSpace ?? 'srgb';
    renderer.toneMapping = temAgX ? THREE.AgXToneMapping : (THREE.ACESFilmicToneMapping ?? 4);
    renderer.toneMappingExposure = typeof opts.exposicao === 'number' && Number.isFinite(opts.exposicao)
      ? opts.exposicao
      : (temAgX ? 1.05 : 1.08);

    if (renderer.shadowMap) {
      renderer.shadowMap.enabled = true;
      if (THREE.PCFSoftShadowMap !== undefined) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        delete renderer._exatasShadowFallback;
      } else if (THREE.PCFShadowMap !== undefined) {
        // Na r187 o PCFShadowMap já é a sombra suave (o PCFSoftShadowMap foi aposentado): escolha certa, sem aviso.
        renderer.shadowMap.type = THREE.PCFShadowMap;
        renderer._exatasShadowFallback = {
          tipo: 'PCFShadowMap',
          valor: THREE.PCFShadowMap,
          motivo: 'PCFSoftShadowMap ausente em EXATAS_THREE'
        };
      } else {
        if (avisoSombraRegistradoPara !== THREE) {
          avisoSombraRegistradoPara = THREE;
          if (typeof console !== 'undefined' && typeof console.warn === 'function') {
            console.warn('[ExatasVisual3D] PCFSoftShadowMap e PCFShadowMap ausentes em EXATAS_THREE; usando fallback honesto para PCFShadowMap (1) da r187.');
          }
        }
        renderer.shadowMap.type = 1;
        renderer._exatasShadowFallback = {
          tipo: 'PCFShadowMap',
          valor: 1,
          motivo: 'PCFSoftShadowMap e PCFShadowMap ausentes em EXATAS_THREE'
        };
      }
      renderer.shadowMap.autoUpdate = true;
    }

    ultimoShadowMapSize = shadowMapSize;
    renderer._exatasShadowMapSize = shadowMapSize;
    return renderer;
  }

  function luzes(scene, tema, opcoes) {
    if (!scene || typeof scene.add !== 'function') {
      throw new Error('ExatasVisual3D.luzes: scene válida é obrigatória.');
    }
    const THREE = getThree();
    const opts = opcoes || {};
    const mapSize = typeof opts.shadowMapSize === 'number' && opts.shadowMapSize > 0
      ? opts.shadowMapSize
      : (opts.celular !== undefined ? (opts.celular ? 512 : 1024) : ultimoShadowMapSize);
    const alcance = typeof opts.alcanceSombra === 'number' && Number.isFinite(opts.alcanceSombra) ? opts.alcanceSombra : 8;

    const inicial = TEMAS[normalizarTema(tema)];
    const hemi = new THREE.HemisphereLight(inicial.hemi.ceu, inicial.hemi.chao, inicial.hemi.intensidade);
    hemi.position.set(0, 12, 0);

    const principal = new THREE.DirectionalLight(inicial.principal.cor, inicial.principal.intensidade);
    principal.position.set(6, 10, 7);
    principal.castShadow = true;

    if (principal.shadow) {
      principal.shadow.bias = -0.0005;
      principal.shadow.normalBias = 0.02;
      if ('radius' in principal.shadow) principal.shadow.radius = 2.5;
      if (principal.shadow.mapSize) {
        if (typeof principal.shadow.mapSize.set === 'function') principal.shadow.mapSize.set(mapSize, mapSize);
        else {
          principal.shadow.mapSize.width = mapSize;
          principal.shadow.mapSize.height = mapSize;
        }
      }
      const cam = principal.shadow.camera;
      if (cam) {
        cam.left = -alcance;
        cam.right = alcance;
        cam.top = alcance;
        cam.bottom = -alcance;
        cam.near = 0.5;
        cam.far = 32;
        if (typeof cam.updateProjectionMatrix === 'function') cam.updateProjectionMatrix();
      }
    }

    const recorte = new THREE.DirectionalLight(inicial.recorte.cor, inicial.recorte.intensidade);
    recorte.position.set(-6.5, 4.5, -6);
    recorte.castShadow = false;

    scene.add(hemi);
    scene.add(principal);
    scene.add(recorte);

    let ativo = true;

    function atualizarTema(novoTema) {
      if (!ativo) return;
      const cfg = TEMAS[normalizarTema(novoTema)];
      definirCor(hemi.color, cfg.hemi.ceu);
      definirCor(hemi.groundColor, cfg.hemi.chao);
      hemi.intensity = cfg.hemi.intensidade;

      definirCor(principal.color, cfg.principal.cor);
      principal.intensity = cfg.principal.intensidade;

      definirCor(recorte.color, cfg.recorte.cor);
      recorte.intensity = cfg.recorte.intensidade;
    }

    function dispose() {
      if (!ativo) return;
      ativo = false;
      if (typeof scene.remove === 'function') {
        scene.remove(hemi);
        scene.remove(principal);
        scene.remove(recorte);
      }
      if (principal.shadow) {
        principal.shadow.map?.dispose?.();
        if ('map' in principal.shadow) principal.shadow.map = null;
        principal.shadow.mapPass?.dispose?.();
        if ('mapPass' in principal.shadow) principal.shadow.mapPass = null;
      }
      hemi.dispose?.();
      principal.dispose?.();
      recorte.dispose?.();
    }

    return {atualizarTema, dispose};
  }

  function material(tipo, cor, opcoes) {
    const THREE = getThree();
    const tipoNorm = TIPOS_VALIDOS.has(tipo) ? tipo : 'padrao';
    const rawOpts = opcoes || {};
    const opNorm = normalizarOpcoes(rawOpts);

    const corPadrao = tipoNorm === 'vidro' ? 0xdff2ff
      : tipoNorm === 'metal' ? 0xb8c2cc
        : tipoNorm === 'liquido' ? 0x38a8e8
          : tipoNorm === 'emissivo' ? 0xffd84a
            : tipoNorm === 'plastico' ? 0x5b8cff
              : 0xd8e0ec;

    const corFinal = cor !== undefined && cor !== null ? cor : corPadrao;
    const corNorm = normalizarCor(THREE, corFinal, corPadrao);
    const temPhysical = typeof THREE.MeshPhysicalMaterial === 'function';
    const chave = chaveMaterial(THREE, tipoNorm, corNorm, opNorm, temPhysical);

    if (!rawOpts.fresh && cacheMateriais.has(chave)) {
      return cacheMateriais.get(chave);
    }

    const side = opNorm.side ?? THREE.FrontSide ?? 0;
    const flatShading = !!opNorm.flatShading;
    let mat;

    if (tipoNorm === 'vidro') {
      if (temPhysical) {
        const opacidade = opNorm.opacity ?? 1;
        const transparente = opNorm.transparent ?? (opacidade < 1);
        mat = new THREE.MeshPhysicalMaterial({
          color: corFinal,
          transmission: opNorm.transmission ?? 0.9,
          ior: opNorm.ior ?? 1.5,
          roughness: opNorm.roughness ?? 0.08,
          metalness: opNorm.metalness ?? 0,
          thickness: opNorm.thickness ?? 0.5,
          transparent: transparente,
          opacity: opacidade,
          depthWrite: opNorm.depthWrite ?? !transparente,
          side,
          flatShading
        });
        mat.userData = Object.assign({}, mat.userData, {tipo: 'vidro', fisico: true});
      } else {
        if (avisoVidroRegistradoPara !== THREE) {
          avisoVidroRegistradoPara = THREE;
          if (typeof console !== 'undefined' && typeof console.warn === 'function') {
            console.warn('[ExatasVisual3D] MeshPhysicalMaterial ausente em EXATAS_THREE; usando MeshStandardMaterial translúcido como fallback para "vidro".');
          }
        }
        const opacidade = opNorm.opacity ?? 0.34;
        mat = new THREE.MeshStandardMaterial({
          color: corFinal,
          roughness: opNorm.roughness ?? 0.08,
          metalness: opNorm.metalness ?? 0.05,
          transparent: true,
          opacity: opacidade,
          depthWrite: opNorm.depthWrite ?? false,
          side,
          flatShading
        });
        mat.userData = Object.assign({}, mat.userData, {
          tipo: 'vidro',
          fisico: false,
          fallback: 'MeshStandardMaterial',
          motivoFallback: 'EXATAS_THREE atual não exporta MeshPhysicalMaterial'
        });
      }
    } else if (tipoNorm === 'metal') {
      const opacidade = opNorm.opacity ?? 1;
      const transparente = opNorm.transparent ?? (opacidade < 1);
      mat = new THREE.MeshStandardMaterial({
        color: corFinal,
        metalness: opNorm.metalness ?? 0.85,
        roughness: opNorm.roughness ?? 0.25,
        transparent: transparente,
        opacity: opacidade,
        depthWrite: opNorm.depthWrite ?? !transparente,
        side,
        flatShading
      });
      mat.userData = Object.assign({}, mat.userData, {tipo: 'metal'});
    } else if (tipoNorm === 'plastico') {
      const opacidade = opNorm.opacity ?? 1;
      const transparente = opNorm.transparent ?? (opacidade < 1);
      mat = new THREE.MeshStandardMaterial({
        color: corFinal,
        metalness: opNorm.metalness ?? 0.02,
        roughness: opNorm.roughness ?? 0.35,
        transparent: transparente,
        opacity: opacidade,
        depthWrite: opNorm.depthWrite ?? !transparente,
        side,
        flatShading
      });
      mat.userData = Object.assign({}, mat.userData, {tipo: 'plastico'});
    } else if (tipoNorm === 'liquido') {
      const opacidade = opNorm.opacity ?? 0.78;
      mat = new THREE.MeshStandardMaterial({
        color: corFinal,
        metalness: opNorm.metalness ?? 0.04,
        roughness: opNorm.roughness ?? 0.12,
        transparent: true,
        opacity: opacidade,
        depthWrite: opNorm.depthWrite ?? false,
        side,
        flatShading
      });
      mat.userData = Object.assign({}, mat.userData, {tipo: 'liquido'});
    } else if (tipoNorm === 'emissivo') {
      const opacidade = opNorm.opacity ?? 1;
      const transparente = opNorm.transparent ?? (opacidade < 1);
      mat = new THREE.MeshStandardMaterial({
        color: corFinal,
        emissive: opNorm.emissive !== undefined ? opNorm.emissive : corFinal,
        emissiveIntensity: opNorm.emissiveIntensity ?? 1.25,
        metalness: opNorm.metalness ?? 0.05,
        roughness: opNorm.roughness ?? 0.35,
        transparent: transparente,
        opacity: opacidade,
        depthWrite: opNorm.depthWrite ?? !transparente,
        side,
        flatShading
      });
      mat.userData = Object.assign({}, mat.userData, {tipo: 'emissivo'});
    } else {
      const opacidade = opNorm.opacity ?? 1;
      const transparente = opNorm.transparent ?? (opacidade < 1);
      mat = new THREE.MeshStandardMaterial({
        color: corFinal,
        metalness: opNorm.metalness ?? 0.06,
        roughness: opNorm.roughness ?? 0.45,
        transparent: transparente,
        opacity: opacidade,
        emissive: opNorm.emissive !== undefined ? opNorm.emissive : 0x000000,
        emissiveIntensity: opNorm.emissive !== undefined ? (opNorm.emissiveIntensity ?? 0.6) : 0,
        depthWrite: opNorm.depthWrite ?? !transparente,
        side,
        flatShading
      });
      mat.userData = Object.assign({}, mat.userData, {tipo: 'padrao'});
    }

    if (!rawOpts.fresh) cacheMateriais.set(chave, mat);
    return mat;
  }

  function limpar() {
    const total = cacheMateriais.size;
    for (const mat of cacheMateriais.values()) {
      mat.map?.dispose?.();
      mat.dispose?.();
    }
    cacheMateriais.clear();
    return total;
  }

  return Object.freeze({configurarRenderer, luzes, material, limpar});
})();
