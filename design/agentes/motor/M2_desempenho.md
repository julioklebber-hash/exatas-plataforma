# M2 — Desempenho 3D (onda 1) · arquivo dono: `src/lab_scene_desempenho3d.js` (novo)
Leia `AGENTS.md` e `design/agentes/motor/README.md`. Só crie/edite este arquivo (+ um teste novo `tests/check_desempenho3d.js`).

Crie `window.ExatasDesempenho3D` (IIFE, sem dependências) com:
1. `perfil()` → `{celular, fraco, pixelRatio}` — celular/toque, poucos núcleos ou pouca memória = fraco;
   `pixelRatio` máx. 2 (1,5 no celular, 1 se fraco).
2. `monitor({aoFicarLento, aoRecuperar})` → `{quadro(ms), reset()}` — média móvel; acima de ~20 ms por 2 s chama
   `aoFicarLento` (ex.: desligar sombras), abaixo de ~14 ms por 5 s chama `aoRecuperar`. Sem criar objetos por quadro.
3. `vigiarVisibilidade(elemento, aoMudar)` → `{parar()}` — `IntersectionObserver` + `visibilitychange`: avisa quando o
   palco sai/volta da tela ou a aba fica oculta (para pausar o laço). Sem `IntersectionObserver`: considera sempre visível.
4. `movimentoReduzido()` — `prefers-reduced-motion`.
Teste: simula quadros lentos/rápidos e visibilidade e confere as chamadas.
Entrega: arquivo + teste passando; no fim, a API final em 5 linhas.
