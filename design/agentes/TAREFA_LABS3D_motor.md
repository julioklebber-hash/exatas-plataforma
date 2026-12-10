# Tarefa Labs 3D — Motor gráfico melhor (3D agora, 2D depois)

Agente: **Antigravity · "Labs 3D"**. Leia antes `AGENTS.md`, `design/labs3d/INSTRUCOES_AGENTES.md` e
`design/labs3d/CONTRATO_3D.md`. **Faça isto antes do lote 13**, para os próximos lotes já nascerem no motor novo.

**Autorização do dono (exceção à regra "Nunca 4" do AGENTS.md, só nesta tarefa):** você pode alterar o motor
`src/lab_scene_engine.js` e os kits `src/lab_scene_kits3d.js`. Continua proibido instalar pacotes e mexer no HTML gerado.
Não mexa em CSS (o agente Design está nas telas): se precisar de CSS, descreva no fim da conversa.

## O que já existe
Three.js r187 empacotado em `src/vendor_three.js` (gerado: não edite). Hoje o motor usa MeshStandardMaterial e toneMapping,
**sem** sombras, sem mapa de ambiente, sem vidro/metal físico e sem pós-processamento. `MeshPhysicalMaterial` e as sombras
do `WebGLRenderer` já estão disponíveis no pacote. `PMREMGenerator`, `RoomEnvironment` e `EffectComposer`/bloom **não**
estão: se precisar deles, liste exatamente o que falta no fim da conversa que o Claude regenera o pacote. Até lá, siga
sem eles (ex.: luz hemisférica + luz de recorte no lugar do mapa de ambiente).

## Parte 1 — 3D (foco desta tarefa)
1. **Luz de estúdio:** luz hemisférica + principal + recorte, cores e intensidades calibradas para tema claro e escuro;
   `ACESFilmic` (ou `AgX`) com exposição ajustada; espaço de cor sRGB correto em texturas e cores.
2. **Sombras suaves:** sombra da luz principal só nos objetos que importam (`castShadow`/`receiveShadow` escolhidos pelo kit),
   piso/bancada recebendo sombra, mapa de sombra pequeno (1024) e ajustado (`bias`, `normalBias`) para não tremer.
3. **Materiais físicos nos kits:** vidro (béquer, tubo, lente: `MeshPhysicalMaterial` com `transmission`/`ior`/`roughness`),
   metal (suportes, fios, ímãs: `metalness` alto), plástico, líquidos com cor e leve transparência. Um catálogo único de
   materiais no kit, reaproveitado por todas as cenas (não crie material por frame).
4. **Acabamento:** bordas mais suaves (geometrias com segmentos suficientes, `RoundedBox` feito no kit se precisar),
   antialias, rótulos sempre legíveis, câmera com amortecimento e limites para não atravessar objetos.
5. **Movimento:** transições suaves ao mudar um controle (interpolar em vez de saltar), animações a 60 fps sem
   criar objetos por frame; respeitar `prefers-reduced-motion`.
6. **Desempenho e celular:** `pixelRatio` limitado (máx. 2; 1,5 no celular), sombras desligadas automaticamente em
   aparelho fraco ou se o quadro passar de ~20 ms, pausar a renderização quando o Lab sai da tela ou a aba fica oculta,
   liberar geometrias/materiais/texturas ao fechar o Lab (sem vazamento de memória). Sem WebGL: o 2D continua funcionando.
7. **Nada muda no contrato das cenas:** as respostas dos lotes 01–12 (`design/labs3d/respostas/`) precisam continuar
   funcionando sem edição. Se algo exigir mudar o contrato, pare e descreva.

## Parte 2 — 2D (depois, em outra tarefa)
Só anote no fim da conversa o que você melhoraria em `src/lab_scene_kit.js` e `src/lab_scenes_2d_*.js` (nitidez em
telas de alta densidade, traço, cores por disciplina, animação). **Não altere o 2D agora.**

## Antes de entregar
1. `node design/labs3d/validar_cenas.mjs --lotes 01,02,03,04,05,06,07,08,09,10,11,12 --detalhes` → todos "✓ aprovado".
2. Build + `node tests\check_lab_scenes.js` + `node tests\check_lab_kits3d.js` + todos os `tests/check_*.js` + `node --test tests\*.test.mjs`.
   Testes do 3D que quebrarem por mudança **intencional** do motor podem ser adaptados (sem afrouxar comportamento);
   registre em `design/agentes/design/TESTES_ADAPTADOS.md`.
3. Prints **antes e depois** de 6 cenas variadas (vidro, metal, líquido, circuito, molécula, mecânica), claro e escuro,
   em `design/labs3d/prints_motor/`, mais 1 print no celular.
4. No fim da conversa: arquivos alterados, o que foi feito em cada item (1–7), o que falta no pacote Three.js (se algo),
   as notas para o 2D e o resultado dos testes.
