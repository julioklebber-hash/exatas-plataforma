# Revisão dos estilos dos Labs

## Escopo e evidência

Inspeção do código do HTML original, do motor dos Labs e das folhas de estilo do Observatório. Esta revisão não inclui captura nem homologação visual em navegador. A visualização local foi bloqueada no ambiente de execução; não foram tentadas rotas alternativas de acesso.

Arquivos examinados:

- `src/platform_observatorio_original.html`: estilos `labs-styles` e estrutura da aplicação.
- `review/labs_current.js`: marcação do catálogo e das quatro etapas da bancada.
- `review/observatory-design.css`: tokens de tema e substituições de superfície.
- `review/labs-automation-style.css`: ajustes anteriores do plano e dos Labs.
- `src/questions.css`: estilos da integração com Questões.

## Achados comprovados no código

1. **Faixa do catálogo.** `.lab-visual-strip` possui fundo `var(--lab-surface)`, borda e preenchimento de 17 × 20 px. No tema claro, essa superfície resolve para branco. O elemento ocupa a largura do catálogo entre o destaque e o resumo. A correção mantém título e botão, removendo o painel decorativo contínuo.
2. **Barra das etapas.** `.v-tabs` possui outro fundo de superfície, borda e preenchimento ao redor de quatro botões. A correção torna esse contêiner transparente e mantém botões individuais, etapa ativa, semântica de abas e foco visível. Em telas até 600 px, as quatro etapas passam para uma grade de duas colunas.
3. **Papel da bancada.** A camada Observatório já substitui `--v-surface`, `--v-soft`, `--v-line`, `--v-ink` e `--v-muted`, mas conserva os valores próprios de `--v-paper` e `--v-tint` da versão anterior. A nova camada harmoniza esses dois fundos com o tema sem alterar as cores de destaque por matéria.
4. **Conteúdo largo e controles.** O SVG da cena usa largura mínima e rolagem interna deliberadas. Essas regras são preservadas. Os itens que o cercam recebem limites de largura e `min-width: 0` para evitar expansão do contêiner por títulos ou rótulos compridos. Nos celulares, campos de entrada passam a 16 px e os controles principais conservam área de toque de pelo menos 44 px.

## Implementação

Arquivo novo: `src/experience_polish.css`. Deve ser incluído depois dos estilos existentes, inclusive `questions.css`.

O arquivo não altera a marcação, os rótulos, os eventos, as perguntas, os cálculos ou os SVGs. Não remove eixos, curvas, vetores, grades ou traços usados na demonstração de um conceito. Não oculta a ação que leva do catálogo ao banco de questões.

## Limites da conclusão

A expressão “linha branca” não veio acompanhada de captura. Os dois elementos acima são alvos plausíveis e verificáveis pelo código, mas a correspondência exata com o elemento apontado pelo usuário depende da confirmação visual. O responsável pela integração solicitou uma captura pontual sem interromper a implementação.

Os estados de foco, quebra de layout e contraste foram ajustados por seletores e tokens; isso não equivale a uma certificação de acessibilidade ou a inspeção em dispositivo real.
