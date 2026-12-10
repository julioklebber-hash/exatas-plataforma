# M1 — Visual 3D (onda 1) · arquivo dono: `src/lab_scene_visual3d.js` (novo)
Leia `AGENTS.md` e `design/agentes/motor/README.md`. Só crie/edite este arquivo (+ um teste novo `tests/check_visual3d.js`).

Crie `window.ExatasVisual3D` (IIFE, sem dependências, `THREE = window.EXATAS_THREE` lido na hora de usar) com:
1. `configurarRenderer(renderer, {celular})` — sRGB, `ACESFilmic` ou `AgX` com exposição calibrada, sombras `PCFSoft`
   ligadas, mapa 1024 (512 no celular).
2. `luzes(scene, tema)` → `{atualizarTema(tema), dispose()}` — hemisférica + principal (com sombra, `bias`/`normalBias`
   ajustados, câmera de sombra enquadrando a bancada) + recorte; valores diferentes para `'claro'` e `'escuro'`.
3. `material(tipo, cor, opcoes)` com cache — tipos: `padrao`, `vidro` (`MeshPhysicalMaterial`, `transmission`, `ior` 1.5,
   `roughness` baixo, `thickness`), `metal`, `plastico`, `liquido` (cor + leve transparência), `emissivo` (brilho próprio).
   Mesma chave → mesmo objeto. `limpar()` libera o cache.
Teste: carrega `src/vendor_three.js` + o arquivo num contexto Node e confere tipos, cache e os dois temas.
Entrega: arquivo + teste passando; no fim, a API final em 5 linhas.
