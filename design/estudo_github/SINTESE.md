# Síntese do estudo dos projetos do GitHub

**Fonte:** os 6 relatórios do ChatGPT (`relatorios_gpt.md`), sobre LearnHouse, Frappe LMS, Aula, Nibomo/flashcards, Canvas e Moodle.

**Revisão:**
- Conferi um arquivo citado de cada projeto. Todos existem e tratam do que o relatório afirma.
- Nenhum trecho de código foi copiado. As propostas são de fluxo e de conteúdo autoral.
- Não há nada sobre faturamento, notas ou professores.

**Decisão do dono (09/12/2026):** "implemente tudo".

As ideias repetidas foram juntadas e a lista ficou em **9 frentes**, implementadas nesta ordem.
Tudo roda no aparelho (localStorage), sem banco novo e sem abas novas. O design usa as variáveis `--v-*` e funciona nos temas claro e escuro.

| # | Frente | Ideias dos relatórios | Onde entra |
|---|---|---|---|
| 1 | **Retomar de onde parou** | LearnHouse 1 e 2 | Painel › Hoje: guarda o assunto, a aba e o experimento; sem ponto válido, mostra a primeira etapa pendente |
| 2 | **Revisão de conceitos** (revisão espaçada simples) | Nibomo 1 a 4 | "Revisar este conceito" depois de um erro em Questões e Simulados; fila no Painel › Hoje com revelar e autoavaliar; a contagem abre a lista; estado vazio com a próxima data; filtro por matéria |
| 3 | **Questões que ensinam no erro** | Moodle 1 e 2, Frappe 2 e 4, Canvas 4 | No treino: pista depois do primeiro erro e segunda tentativa que preserva a primeira; explicação por alternativa errada (mecanismo e piloto); "Voltar ao experimento"; no resultado do simulado, as questões em branco ficam separadas das erradas |
| 4 | **Resposta numérica** com unidade e tolerância | Canvas 1, Moodle 3 | Questões: novo tipo, com vírgula decimal, tolerância declarada e mensagens próprias para valor vazio, valor ilegível ou valor fora da faixa; piloto com questões autorais |
| 5 | **Labs: prever antes de ver e progresso** | Frappe 1, Canvas 2, Aula 2 | Labs: previsão antes do experimento guiado; "N de M experimentos" com a próxima ação; "Perguntar ao tutor" levando o assunto e os valores |
| 6 | **Navegação da teoria** | LearnHouse 4, Frappe 3, Aula 1 | Teoria: "Anterior/Próximo" com o título do destino; sumário recolhível; a citação do tutor abre a seção e oferece "voltar" |
| 7 | **Roteiro mais legível** | LearnHouse 3, Moodle 4 | Roteiro: abre só o grupo em foco, com a contagem ao lado do nome; os botões de conclusão têm o nome da atividade e podem ser desfeitos |
| 8 | **Plano que cabe no tempo** | Aula 4 | Painel › Hoje e Plano da semana: soma das durações e destaque da próxima atividade que cabe no tempo disponível |
| 9 | **Tutor com contexto** | Aula 1 e 3 | Tutor: faixa "Você está em…" e aviso claro quando o material não basta (`needsMoreContext`) |

**Fica de fora por enquanto:**
- **Feedback por afirmação em múltipla seleção (Canvas 3).** O banco de questões não tem esse tipo. Fica registrado para quando houver questões desse tipo.
- **Agendador FSRS completo e sincronização (Nibomo).** O próprio relatório recomenda começar com intervalos simples e medir antes.
