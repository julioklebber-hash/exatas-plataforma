# M3 — Integração no motor (onda 2) · arquivo dono: `src/lab_scene_engine.js`
Leia `AGENTS.md` e `design/agentes/motor/README.md`. O dono autoriza mexer **só** neste arquivo do motor.
Começa depois que o Claude ligar `lab_scene_visual3d.js` e `lab_scene_desempenho3d.js` no build.

1. Em `mount`: usar `ExatasVisual3D.configurarRenderer` e `luzes` (no lugar das 3 luzes fixas), tema vindo de
   `document.documentElement.classList` e atualizado quando o tema mudar.
2. Em `mat(...)`: aceitar `o.tipo` (`vidro`, `metal`, `plastico`, `liquido`, `emissivo`) usando `ExatasVisual3D.material`;
   sem `o.tipo`, o resultado visual atual se mantém (as cenas antigas não mudam de contrato). Aceitar `o.sombra`
   (`castShadow`/`receiveShadow`).
3. Laço de quadros: `ExatasDesempenho3D` para `pixelRatio`, pausa fora da tela/aba oculta e sombras desligadas se lento;
   ao mudar um controle, interpolar posições/valores em ~250 ms em vez de saltar (sem interpolação se movimento reduzido).
4. `release()`: liberar também luzes, mapas de sombra e o cache de materiais.
Validação: `validar_cenas.mjs` lotes 01–12 aprovados, `check_lab_scenes.js`, `check_lab_kits3d.js`, todos os testes.
