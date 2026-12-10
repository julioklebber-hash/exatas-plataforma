# M4 — Kits com materiais reais (onda 3) · arquivo dono: `src/lab_scene_kits3d.js`
Leia `AGENTS.md` e `design/agentes/motor/README.md`. O dono autoriza mexer **só** neste arquivo dos kits.

1. Peças de laboratório usam `tipo`: béquer, tubo, balão, lente, prisma → `vidro`; suportes, fios, ímãs, molas, eletrodos →
   `metal`; soluções → `liquido`; lâmpada/LED aceso → `emissivo`. Mesma API para quem chama o kit.
2. Sombra só onde ajuda: peças principais com `sombra: 'projeta'`, bancada/piso `sombra: 'recebe'`; partículas, rótulos
   e setas sem sombra.
3. Acabamento: cilindros/esferas com segmentos suficientes (sem facetas visíveis), cantos arredondados em caixas grandes.
4. Nada de material ou geometria criado por quadro.
Validação: lotes 01–12 aprovados sem editar respostas, `check_lab_kits3d.js` e todos os testes.
