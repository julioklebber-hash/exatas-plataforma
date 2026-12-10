# Cenas de referência — QA visual do motor 3D (`Antes`, Onda 1)

Capturas realizadas antes das mudanças do motor novo (`M1`–`M4`), servindo de linha de base para a comparação **Depois** (Onda 4) em `design/labs3d/prints_motor/depois/`.

## 6 cenas principais

| # | Categoria | ID | Título | Origem / Lote | Ângulo de câmera (inicial) | Arquivos em `antes/` (1280×800) |
|---|---|---|---|---|---|---|
| 1 | **Vidro** | `t_161` | Imagens em lentes esféricas (`Lentes esféricas`) | `design/labs3d/vitrine.html?lote=10` (Lote 10) | `yaw: -0.15`, `pitch: 0.08`, `distance: 11`, `spin: false` | `01_vidro_t161_claro.png` · `01_vidro_t161_escuro.png` |
| 2 | **Metal** | `t_151` | Dilatação térmica de um cubo (`Dilatação térmica`) | `design/labs3d/vitrine.html?lote=08` (Lote 08) | `yaw: -0.18`, `pitch: 0.19`, `distance: 10.1`, `spin: false` | `02_metal_t151_claro.png` · `02_metal_t151_escuro.png` |
| 3 | **Líquido** | `t_149` | Princípio de Arquimedes (empuxo) | `design/labs3d/vitrine.html?lote=07` (Lote 07) | `yaw: -0.16`, `pitch: 0.19`, `distance: 9.7`, `spin: false` | `03_liquido_t149_claro.png` · `03_liquido_t149_escuro.png` |
| 4 | **Circuito** | `t_173` | Associação de resistores (série) | `design/labs3d/vitrine.html?lote=12` (Lote 12) | `yaw: -0.06`, `pitch: 0.14`, `distance: 11.1`, `spin: false` | `04_circuito_t173_claro.png` · `04_circuito_t173_escuro.png` |
| 5 | **Molécula** | `t_213` | Geometria molecular (VSEPR) e polaridade (`H₂O`) | `Exatas_Labs_Questoes_Integradas.html?lab=t_213` (Química) | `yaw: -0.55`, `pitch: 0.32`, `distance: 9` (auto-rotação travada no ângulo inicial) | `05_molecula_t213_claro.png` · `05_molecula_t213_escuro.png` |
| 6 | **Mecânica** | `t_135` | Plano inclinado e Máquina de Atwood (`Rampa`) | `design/labs3d/vitrine.html?lote=04` (Lote 04) | `yaw: -0.32`, `pitch: 0.22`, `distance: 12.2`, `spin: false` | `06_mecanica_t135_claro.png` · `06_mecanica_t135_escuro.png` |

## Cenas complementares e captura no celular

| Tipo | ID | Título | Origem / Lote | Ângulo / Viewport | Arquivo(s) em `antes/` |
|---|---|---|---|---|---|
| **Molécula (complemento lotes 01–12)** | `t_155` | Transformações de um gás ideal (`Gases ideais e transformações gasosas`) | `design/labs3d/vitrine.html?lote=08` (Lote 08) | `yaw: 0`, `pitch: 0.10`, `distance: 10.75`, `spin: false` (1280×800) | `05b_molecula_gas_t155_claro.png` · `05b_molecula_gas_t155_escuro.png` |
| **Celular** | `t_213` | Geometria molecular (VSEPR) e polaridade (`H₂O`) | `Exatas_Labs_Questoes_Integradas.html?lab=t_213` | `390×844` (`deviceScaleFactor: 2`, `mobile: true`), tema escuro, ângulo inicial | `07_celular_t213_escuro.png` |

## Observações metodológicas e transparência

1. **Escolha de "Molécula" (`t_213` + `t_155`)**: Todos os lotes `01`–`12` em `design/labs3d/respostas/` são de Física e não contêm estruturas moleculares químicas (que pertencem aos lotes `21`–`30` de Química). Por isso:
   - A cena **`t_213`** (VSEPR, `H₂O` com dipolos e pares livres) foi capturada diretamente no HTML gerado (`Exatas_Labs_Questoes_Integradas.html`) como cena principal da categoria **molécula**.
   - Em complemento, capturamos também **`t_155`** (*Transformações de um gás ideal*, Lote 08), que é a cena dos lotes 01–12 com agitação de partículas/moléculas em recipientes de vidro, garantindo cobertura completa tanto de Química molecular quanto dos lotes 01–12.
2. **Mesmo ângulo entre claro e escuro**:
   - Na vitrine (`vitrine.html?lote=NN`), cada cena foi carregada com seus controles no valor padrão; após capturar o tema **escuro** (padrão da vitrine), o tema **claro** foi aplicado em memória via DOM/CSS (removendo a classe `dark` de `<html>`, adicionando `light` e aplicando as variáveis claras de `src/tema_exatas.css` em `#palco` e `body`) **sem recarregar a página nem alterar a câmera**.
   - Em `Exatas_Labs_Questoes_Integradas.html?lab=t_213`, como a cena tem rotação automática (`spin !== false`), foi disparado um clique sem arraste (`pointerdown` + `pointerup` no centro de `.x3d-stage`) para marcar `view.touched = true` no ângulo inicial (`yaw: -0.55`, `pitch: 0.32`) antes de capturar escuro e alternar para claro via `#btnToggleTheme`.
3. **Captura no celular (`390×844`)**:
   - `design/labs3d/vitrine.html` não possui `<meta name="viewport">`, o que faria a largura móvel cair em ~980px com zoom reduzido. Por isso, o print de celular foi capturado em `Exatas_Labs_Questoes_Integradas.html?lab=t_213`, que possui `viewport` responsivo e ativa corretamente o layout de 390px, barra inferior e palco 4:3.
4. **Ambiente de captura e notas visuais da linha de base ("Antes")**:
   - Microsoft Edge headless (`--headless=new --enable-webgl --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`) via CDP.
   - Todas as 15 imagens foram conferidas visualmente: o canvas WebGL renderizou em todas (nenhuma tela preta ou travada no carregamento).
   - Observação já visível na linha de base em `t_173` (`04_circuito_t173_*.png`): há leve encosto/sobreposição de rótulos (`R_eq = 30 Ω` tocando `I_total = 0,4 A` e `U₁ = 4 V · I₁ = 0,4 A` tocando `U₂ = 8 V · I₂ = 0,4 A`), e iluminação/materiais ainda usam `MeshStandardMaterial` sem sombras projetadas ou `MeshPhysicalMaterial` de vidro/metal.
