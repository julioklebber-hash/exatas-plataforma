# Auditoria de design — Exatas + Labs × referência Astra (Claude, 11/12/2026)

Feita no HTML atual (com a Design 03 em andamento), computador 1366 px e celular 375 px, temas claro e escuro.
Referência: `REFERENCIA_ASTRA.md`. Arquitetura alvo: `PLANO_ASTRA.md`. Regras: `GUIA_DESIGN.md`.

## 1. Diagnóstico em uma frase
A plataforma tem conteúdo de sobra, mas **parece um painel administrativo claro e denso**: tudo é cartão branco com
borda, com o mesmo peso, muitos números zerados e nenhuma ação principal por tela. A referência faz o contrário: fundo
escuro, **uma coisa no centro de cada tela**, o resto escondido atrás do "+" e da barra do tutor.

## 2. Números (fonte: `src/*.css` e HTML gerado)
| Medida | Hoje | Meta ao fim do design |
|---|---|---|
| Arquivos de estilo | 13 CSS + 11 blocos `<style>` no `build.py` + 5 no template | tokens + componentes + navegação + 1 arquivo por tela |
| `!important` | **343** (311 só no `tema_exatas.css`, sobrescrevendo os outros 12) | ≤ 20 (só acessibilidade e movimento reduzido) |
| Cores fixas nos CSS | 95 | só no arquivo de tokens |
| Tamanhos de fonte diferentes | 109 | escala de 8 (`--fs-*`) |
| Raios diferentes | 60 | 4 (`--r-sm/md/lg/pill`) |
| Sombras diferentes | 40 | 3 |
| Famílias de fonte | Bahnschrift (2 variáveis), Inter declarada **e nunca carregada** (cai em Segoe UI), monoespaçada | Plus Jakarta Sans + mono do sistema só em rótulos |
| Setas de texto em botões | 9+ (`→ ← ↗ ▾`) | 0 (ícones SVG) |
| Controles no cabeçalho (computador) | ~16 (10 abas + Mais + busca + foco + cronômetro + tema + modo foco) | pílula com 4 destinos + "+" + barra do tutor |

O motivo de as tarefas visuais "simplificarem": o tema é uma camada de 2.697 linhas que briga com 12 arquivos antigos
por especificidade. Toda mudança visual vira caça ao `!important`.

## 3. Tela a tela
- **Visão geral:** 8 blocos empilhados (faixa de nível, chat de rotina, missões, indicadores, semana, mapa por disciplina,
  5 ciclos, histórico). Sem ação principal; "0 dias", "0%" e "—" dominam. → vira **Início** com um orbe central
  ("continuar" ou "montar meu plano"), chips de ofensiva e meta, e no máximo 3 cartões.
- **Matéria:** hero + 5 indicadores zerados + grade de módulos com 0%. Cada assunto tem **5 botões** (Etapas, Marcar,
  Questões, Estudar, Abrir Lab) e 4 etiquetas; "Estudar" abre o cronômetro, o que surpreende. → entra em **Provas ›
  Currículo**: lista limpa, assunto com uma ação ("Estudar") que abre a página do assunto.
- **Laboratórios:** frase de efeito + contadores zerados + 4 cartões de matéria + lista com filtros. Sem destaque, sem
  "novos", sem categorias por tipo, sem miniatura real da cena. → **Aplicativos** com destaque grande, desafio do dia,
  categorias por matéria/tipo e miniaturas.
- **Lab aberto:** título, 6 abas e a **previsão guiada antes da cena**; a cena só aparece depois de rolar, com fundo claro
  em degradê e controles numa coluna estreita. → **cena primeiro**, ocupando a tela; previsão vira o primeiro passo do
  painel lateral (a pedagogia fica, a ordem visual muda). Tarefa L1.
- **Questões:** 4 indicadores + 4 cartões + 3 painéis com ~10 campos antes da primeira questão. → começa com "Treino
  rápido" (1 toque) e os filtros vão para uma folha lateral.
- **Tutor IA:** um formulário longo de planejamento com rótulos em maiúsculas; não parece conversa. → conversa no centro,
  planejamento vira "Criar preparação" (Provas).
- **Plano semanal:** 7 colunas de cartões miúdos; legível, porém denso. → plano dentro da preparação, com o dia de hoje
  em destaque e a semana recolhida.
- **Preferências:** expõe parâmetros internos (horas por nível, dias de revisão espaçada). → **Eu**: metas simples
  (minutos por dia, dias da semana, prova-alvo e data); parâmetros técnicos em "Avançado".
- **Cronômetro:** painel flutuante que **não fecha com Esc** e cobre o conteúdo (bloqueia cliques nos botões de baixo).
- **Celular:** duas linhas de controles antes do conteúdo; busca cortada ("O que você quer"); botão "Tutor" flutuante
  cobrindo cartões e a barra inferior.
- **Tema escuro atual:** azul-marinho com cartões azulados e roxo forte nos botões; não é o preto "espacial" da referência.

## 4. O que está bom e fica
321 assuntos com teoria, questões e Labs ligados; previsão guiada nos Labs (boa pedagogia); gamificação já calculada
(nível, XP, ofensiva, missões, conquistas); cores por disciplina; rótulos de acessibilidade na navegação; motor 3D com
materiais físicos e sombras suaves.

## 5. Metas de aceite do design (o Claude valida por elas)
1. Cada tela tem **uma ação principal** visível sem rolar (computador e celular).
2. Lab aberto: cena visível sem rolar, ≥ 60% da largura (computador) e ≥ 55% da altura (celular).
3. Números da seção 2 dentro das metas, medidos por `tests/check_design_metricas.mjs` (tarefa A3).
4. Painéis e folhas fecham com Esc e clique fora; foco volta ao botão que abriu.
5. Contraste ≥ 4,5:1 nos dois temas; alvos ≥ 44 px; `prefers-reduced-motion` respeitado.
6. Zero texto, ícone ou ilustração copiados da referência.
