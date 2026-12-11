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

Navegação (medidas em `astra/ESPEC_VISUAL_ASTRA.md`): computador com **trilho lateral de 80 px** e coluna de 1064 px;
celular com **pílula embaixo** + "+"; barra do tutor fixa embaixo nos dois. **Fidelidade máxima ao app da Astra (dono, 11/12).** Substitui o menu no topo. **Tema escuro "espacial" é o padrão.**

## Foco total no design (dono, 11/12/2026)
Todos os agentes do Antigravity e o Codex trabalham **só no design** até as metas da `AUDITORIA_DESIGN_ASTRA.md` (§5)
serem cumpridas. Motor 3D (M3 em diante), L2–L5 e lotes de Labs ficam pausados; o que estiver em andamento é entregue
como está para validação.

## Ondas (cada item = uma tarefa pequena com arquivo dono; teamwork em paralelo dentro da onda)
**Onda 1 — fundação** (em paralelo, tarefas em `design/agentes/astra/`)
- A1 Tema escuro + fontes Figtree/JetBrains Mono (`A1_tema.md`) · Antigravity "Design·Tema"
- A2 Navegação nova + integração no `build.py` e pasta `src/telas/` (`A2_navegacao.md`) · Antigravity "Design·Navegação"
- L1 Tela do Lab aberto, cena primeiro (`L_lab_modelo.md`, só o L1) · Antigravity "Design·Lab"
- A3 Componentes, ícones e métricas (`A3_componentes.md`) · **Codex**

**Onda L — Labs no padrão novo** (`astra/L_lab_modelo.md`): L1 já está na onda 1 do design; L2–L5 (modos, cenas-modelo,
modelos GLB) e a onda 2 do motor vêm **depois do design**. Lotes novos pausados até a aprovação.

**Onda 2 — telas** (`astra/B_telas.md`, depois de validar a onda 1): B1 Início · B2 Provas · B3 Aplicativos · B4 Eu ·
B5 Tutor · B6 Questões — um agente por tela; Codex faz o QA de cada entrega e, no fim, a limpeza do CSS antigo.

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
