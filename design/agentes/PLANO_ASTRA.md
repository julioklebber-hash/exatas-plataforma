# Plano "nova Exatas" — app de estudos no nível do Astra AI (decisão do dono, 10/12/2026)

Substitui a ordem do `PLANO_FASE2.md`. Base: `REFERENCIA_ASTRA.md` (o que eles têm) + `GUIA_DESIGN.md` (como desenhar).
**Ideias, estrutura e clima visual: sim. Cópia de textos, ícones, ilustrações, imagens, marca ou nomes de recursos deles: não.**
Continua fora: ranking/placar entre alunos, foto do aluno (avatar com a inicial pode), mascote, videoaulas.

## Arquitetura nova (o que o aluno vê)
| Destino | O que tem | De onde vem hoje |
|---|---|---|
| **Início** | saudação, orbe "Comece aqui" (abre criar preparação), chips de ofensiva e meta diária, continuar de onde parou, missões | Painel/Visão geral + Estudo+ |
| **Provas** | criar preparação (prova oficial ou **material do aluno** + data) → plano até a data com % de domínio; currículo (Mat., Fís., Quí., Bio. → módulos → assuntos); provas oficiais (ENEM por área; vestibulares na Etapa C) | Plano semanal, Tutor IA (plano), Matérias, Roteiro |
| **Aplicativos** | os Labs como apps: categorias por matéria e tipo, destaques, novos, busca; Lab aberto com painel de atividade, "Perguntar ao tutor", régua de escala; desafio do dia | Laboratórios |
| **Eu** | meta diária (min) com a semana, ofensiva, XP, tempo de estudo, lições concluídas, gráfico de 3 meses, conquistas, preferências | Preferências + gamificação |
| **"+"** (botão fixo) | enviar ao tutor (câmera, fotos, arquivos, questão); criar preparação; criar lição (aula guiada, lousa, questionário, flashcards, V/F, lacunas, aula oral); teste-se (simulado escrito); apps | novo |
| **Barra do tutor** (fixa) | "Pergunte ao tutor" sempre visível acima da navegação | Tutor IA + botão T |

Navegação: **pílula embaixo** (Início, Provas, Aplicativos, Eu) + "+" + barra do tutor, no celular e no computador (no
computador, conteúdo em coluna central larga). Substitui o menu no topo. **Tema escuro "espacial" é o padrão.**

## Ondas (cada item = uma tarefa pequena com arquivo dono; teamwork em paralelo dentro da onda)
**Onda 1 — fundação** (tarefas prontas em `design/agentes/astra/`)
- A1 Tema escuro espacial + fonte Plus Jakarta Sans (`A1_tema.md`)
- A2 Navegação nova: pílula, "+" e barra do tutor (`A2_navegacao.md`)
- (em paralelo, já em curso) motor 3D onda 2 e entrega do lote 14 (Antigravity). Lote 15 cancelado em 11/12.

**Onda L — Labs no padrão novo** (`astra/L_lab_modelo.md`, depois da onda 2 do motor e da A2): tela do Lab aberto,
modos Explorar/Identificar/Desafio, cenas-modelo t_213 e t_263. Lotes novos pausados até a aprovação.

**Onda 2 — telas** (o Claude escreve depois de validar a onda 1)
- B1 Início · B2 Provas (catálogo, detalhe da prova, criar preparação) · B3 Aplicativos + Lab aberto · B4 Eu · B5 menu "+"

**Onda 3 — funções sem custo de IA**
- C1 **Envio de material** local: PDF (texto via pdf.js, Apache-2.0), TXT/MD e imagens guardados no navegador
  (IndexedDB); o texto é ligado aos 321 assuntos por palavras-chave e vira preparação com plano
- C2 Formatos de lição do nosso conteúdo: flashcards, V/F e lacunas (gerados da teoria e das questões), aula oral (voz do
  navegador), **lousa** (motor 2D desenhando os passos da resolução)
- C3 **Simulado escrito** estilo ENEM: cronômetro, sem tutor, nota por área e pontos fracos
- C4 **% de domínio** por assunto e previsão até a data da prova

**Onda 4 — IA e contas** (cada item precisa de aprovação do dono: Supabase, Gemini, custo)
- D1 Ler foto e PDF escaneado com IA (visão) · D2 gerar quiz/flashcards do material do aluno com IA · D3 tutor por voz ·
  D4 contas e sincronização entre aparelhos · D5 modelos 3D detalhados para os Labs (licença livre ou gerados)

**Etapa de provas oficiais** (já planejada): ENEM 2023 piloto → vestibulares (`TAREFA_QUESTOES_01/02`).

## Tarefas antigas
- `TAREFA_DESIGN_03_telas.md`: terminar e entregar **só o bloco em andamento**; o resto é refeito na onda 2.
- `TAREFA_DESIGN_04_visual.md`: **substituída** (fonte → A1; setas e transições → onda 2; layout → arquitetura nova).
