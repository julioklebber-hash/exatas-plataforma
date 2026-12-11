# Onda 2 do design — telas novas (começa depois que A1, A2, A3 e L1 forem validados pelo Claude)
> **Prints de referência:** `design/agentes/astra/prints_referencia/` (ver `LEIA.md` de lá). Entregue com print seu × print da referência lado a lado.
Um agente por tela, em paralelo. Cada um é dono **só** de `src/telas/<tela>.css` e `src/telas/<tela>.js` (entram sozinhos
no build pela pasta) e registra a tela com `window.ExatasTelas.registrar(...)` (A2). Use os componentes `.x-*` e os
ícones da A3; nada de cor, raio ou tamanho fixo fora dos tokens. Os dados vêm das funções que já existem (gamificação,
progresso, plano, questões, Labs): **leia, não duplique**. Se precisar mudar um arquivo antigo, peça no relatório.
**Régua: `ESPEC_VISUAL_ASTRA.md` §3–§5 — composição, medidas e proporções o mais idênticas possível.** Apoio:
`AUDITORIA_DESIGN_ASTRA.md`, `REFERENCIA_ASTRA.md` §5, `GUIA_DESIGN.md`. Textos, ícones e ilustrações são nossos.

- **B1 Início** (`inicio`): igual à espec — acima da dobra **só** a saudação e o **orbe central**, que abre a próxima
  ação real ("continuar <assunto>" ou "montar meu plano" no primeiro uso). Ofensiva e meta: no pé do trilho (computador)
  e em chips no topo (celular). Missões e "continuar de onde parou" só abaixo da dobra, no máximo 2 cartões.
- **B2 Provas** (`provas`): "Criar preparação" (prova-alvo + data → plano até a data) em destaque; "Comece por": seus
  arquivos (em breve, onda 3), currículo (Mat., Fís., Quí., Bio. → módulos → assunto), provas oficiais (ENEM por área agora;
  vestibulares na Etapa C). Detalhe da prova em folha: tópicos numerados, nº de questões, o que inclui, "Começar".
  Página do assunto: teoria, Lab, questões e revisão como **passos de uma trilha**, uma ação por vez.
- **B3 Aplicativos** (`aplicativos`): destaque grande com miniatura real do Lab, desafio do dia (+XP, placar **pessoal**),
  novos, categorias por matéria e por tipo (simulação, jogo, ferramenta), busca. Cartões com miniatura gerada da cena.
- **B4 Eu** (`eu`): avatar com a inicial, meta diária em minutos com a semana (S T Q Q S S D), ofensiva, XP e nível,
  tempo de estudo, lições concluídas, gráfico de 3 meses, conquistas; preferências simples; parâmetros técnicos em
  "Avançado".
- **B5 Tutor** (`tutor`): conversa no centro, sugestões de pergunta ligadas ao assunto atual, anexar (em breve);
  planejamento sai daqui e vai para "Criar preparação".
- **B6 Questões** (`questoes`): "Treino rápido" com 1 toque; questão em foco (enunciado grande, alternativas como
  cartões, confirmar, resolução comentada); filtros e pastas numa folha lateral; histórico em "Eu".

Entrega de cada tela: prints (escuro, claro, celular, computador, estado vazio e com dados) em
`design/agentes/design/prints/astra/B<n>/`, build e todos os testes passando, testes da tela nova, relatório.

## Codex na onda 2
- **C-QA:** a cada tela entregue, rodar `check_design_metricas.mjs`, conferir as metas §5 da auditoria (ação principal sem
  rolar, Esc, contraste, alvos) e escrever `design/agentes/design/QA_ONDA2.md` com o que falhou. Não corrige telas dos outros.
- **C-Limpeza** (depois das 6 telas): apagar telas e CSS antigos que ficaram sem uso, baixar `!important` e ligar o modo
  `--estrito` das métricas. Dono: os 12 CSS antigos e os blocos `<style>` (o `build.py` volta a ser dele nessa etapa).
