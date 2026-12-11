# A3 — Componentes, ícones e métricas de design · onda 1 · **Codex (terminal)**
> **Prints de referência:** `design/agentes/astra/prints_referencia/` (ver `LEIA.md` de lá). Entregue com print seu × print da referência lado a lado.
Leia `AGENTS.md`, `design/agentes/GUIA_DESIGN.md`, `design/agentes/AUDITORIA_DESIGN_ASTRA.md` e `PLANO_ASTRA.md`.
Donos (só arquivos novos): `src/componentes_exatas.css`, `src/icones_exatas.js`, `design/vitrine_componentes.html`,
`tests/check_componentes.js`, `tests/check_design_metricas.mjs`. **Não mexa** em `tema_exatas.css` (A1), `build.py` (A2)
nem em telas existentes. Use só as variáveis do tema (`--lx-*`, `--c-*`, `--fs-*`, `--sp-*`, `--r-*`, `--sh-*`); a A1
muda os valores, os nomes ficam. **Cada componente copia as medidas de `design/agentes/astra/ESPEC_VISUAL_ASTRA.md`** (alturas de 40/44/48/52 px,
raios, preenchimentos, tamanhos de texto, orbe 340/132/104 px, barra do tutor 340 × 60).

## 1. Métricas (faça primeiro)
`tests/check_design_metricas.mjs` lê `src/*.css` e o HTML gerado e imprime: `!important`, cores fixas fora do arquivo de
tokens, tamanhos de fonte, raios e sombras distintos, famílias de fonte, setas de texto (`→ ← ↗ ▾`) em rótulos de
botão/link, blocos `<style>`. Compara com as metas da seção 2 da auditoria. Por enquanto **só relata** (sai com 0);
a opção `--estrito` falha acima da meta (vira obrigatório no fim do design).

## 2. Ícones
`src/icones_exatas.js` (`window.ExatasIcones.svg(nome, {tamanho, rotulo})`) com um conjunto **Lucide** (ISC, pode
instalar `lucide-static` com versão fixa) recortado para ~40 ícones: navegação (início, provas, aplicativos, eu, mais,
fechar, voltar, avançar, menu), ações (enviar, câmera, imagem, arquivo, microfone, buscar, filtro, favoritar, compartilhar
desativado), estudo (livro, lousa, cartões, questionário, verdadeiro/falso, cronômetro, alvo, raio/ofensiva, estrela,
troféu, gráfico, calendário), Labs (átomo, frasco, ímã, lente, célula, girar, ampliar, reduzir, redefinir) e estado
(ok, erro, aviso, info, cadeado). Traço 1,75, `currentColor`, `aria-hidden` por padrão.

## 3. Componentes (`src/componentes_exatas.css`, prefixo `.x-`)
Botão principal em pílula (degradê azul-violeta só nele), secundário, fantasma e só-ícone; cartão (raio 24) e cartão de
destaque com brilho; chip/etiqueta; rótulo pequeno em maiúsculas espaçadas (mono do sistema) sobre número grande
(`tabular-nums`); anel e barra de progresso; campo de texto e busca; abas segmentadas; lista com ícone, título, apoio e
ação; folha que sobe de baixo (com fundo escurecido); aviso (toast); estado vazio com ícone, frase e uma ação;
esqueleto de carregamento; orbe luminoso (botão central do Início, com pulso parado em `prefers-reduced-motion`).
Estados: hover, foco visível, pressionado, desabilitado, carregando. Alvos ≥ 44 px.

## 4. Vitrine
`design/vitrine_componentes.html` carrega `src/tema_exatas.css`, `src/componentes_exatas.css` e `src/icones_exatas.js` e
mostra todos os componentes e ícones nos temas escuro e claro, computador e celular. Prints em
`design/agentes/design/prints/astra/A3/`.

## Entrega
`tests/check_componentes.js` (cada componente existe, cada ícone gera SVG válido com `aria-hidden`, a vitrine abre sem
erro). Build e todos os testes passando. Relatório: arquivos, pacote instalado e licença, números atuais das métricas.
A ligação no `build.py` é feita pela A2 (inclui estes dois arquivos se existirem).
