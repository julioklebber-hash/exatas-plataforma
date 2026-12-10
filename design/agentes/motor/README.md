# Motor 3D novo — fluxo de agentes em ondas

Tarefas pequenas: **uma tarefa = um arquivo dono**. Agentes da mesma onda trabalham em paralelo (arquivos diferentes).
A onda seguinte só começa quando o Claude revisar e aprovar a anterior. O 2D vem depois, no mesmo formato.

| Onda | Agente (Antigravity) | Tarefa | Arquivo dono |
|---|---|---|---|
| 1 | Motor·Visual | `M1_visual.md` | `src/lab_scene_visual3d.js` (novo) |
| 1 | Motor·Desempenho | `M2_desempenho.md` | `src/lab_scene_desempenho3d.js` (novo) |
| 1 | Motor·QA | `M5_qa.md` (parte "antes") | `design/labs3d/prints_motor/antes/` |
| 1 | Labs 3D | lote 13 (`design/agentes/TAREFA_LABS3D_lote13.md`) | `design/labs3d/respostas/` |
| — | Claude | liga os 2 arquivos novos no `src/build.py` | `src/build.py` |
| 2 | Motor·Integração | `M3_integracao.md` | `src/lab_scene_engine.js` |
| 3 | Motor·Kits | `M4_kits.md` | `src/lab_scene_kits3d.js` |
| 4 | Motor·QA | `M5_qa.md` (parte "depois") | `design/labs3d/prints_motor/depois/` + relatório |

Regras comuns: Three.js vem de `window.EXATAS_THREE` (r187, `src/vendor_three.js`, gerado por
`design/labs3d/gerar_vendor_three.mjs`: não edite). Desde 09/12 o pacote traz `MeshPhysicalMaterial`, `PCFShadowMap` (na r187
é a sombra suave), `AgXToneMapping`, `NeutralToneMapping`, `PMREMGenerator` e `RoomEnvironment`. **Não** traz
`EffectComposer`/bloom (se precisar, escreva no fim da conversa). Onda 1 aprovada e ligada no build (09/12).
O contrato das cenas não muda: as respostas dos lotes 01–12 têm de funcionar sem edição.
