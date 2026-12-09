# Estudo de projetos do GitHub (design e ideias)

Objetivo: tirar **ideias de design e de funcionalidades** de plataformas de ensino abertas para melhorar a Exatas.
Não é para trazer código, e sim para entender o que eles fazem bem e propor como a Exatas faria do seu jeito.

## Licenças: o que pode e o que não pode

| Projeto | Licença | O que fazer |
|---|---|---|
| instructure/canvas-lms | AGPL-3.0 | Só ideias. **Não copie código, CSS, ícones, imagens nem textos.** |
| moodle/moodle | GPL-3.0 | Só ideias. **Não copie código, CSS, ícones, imagens nem textos.** |
| learnhouse/learnhouse | AGPL-3.0 | Só ideias. **Não copie código, CSS, ícones, imagens nem textos.** |
| frappe/lms | AGPL-3.0 | Só ideias. **Não copie código, CSS, ícones, imagens nem textos.** |
| luumlabs/aula | AGPL-3.0 | Só ideias. **Não copie código, CSS, ícones, imagens nem textos.** |
| kirill-markin/flashcards-open-source-app | MIT | Ideias; código só pode ser reaproveitado depois, com aprovação do revisor e mantendo o aviso de licença MIT. |

Copiar código AGPL/GPL obrigaria a Exatas inteira a virar código aberto sob a mesma licença. Por isso: descreva com
as suas palavras, nunca cole trechos.

## Fora do escopo (o dono pediu para ignorar)

- Faturamento, pagamentos, planos, assinaturas, cupons, loja.
- Validação de professores, notas, boletim (gradebook), correção pelo professor, matrícula/administração escolar.

## Foco (o que interessa)

- Experiência do aluno: página inicial, trilha de estudo, página de aula, progresso, retomada de onde parou.
- Design: layout, tipografia, cores, componentes, modo escuro, celular, acessibilidade.
- Tipos de atividade e questão, feedback imediato, revisão espaçada (flashcards), metas e sequência de dias.
- Tutor com IA: como mostra fontes, como evita respostas erradas, como guia o aluno.
- Motivação: gamificação leve, conquistas, estatísticas pessoais.

## Como trabalhar

- Leia pelo GitHub na web (README, docs, pastas de interface, capturas de tela do repositório). **Não clone, não instale e não rode nada** desses projetos.
- Não altere nada fora de `design/estudo_github/`. Não faça commit. Não acesse o Supabase.
- Para conhecer a Exatas, leia `README.md`, `INSTRUCOES_PARA_OUTRA_IA.md` e abra `Exatas_Labs_Questoes_Integradas.html` (só leitura).

## Formato do relatório (um arquivo por projeto: `relatorio_<projeto>.md`)

1. **Visão geral** (3 a 5 linhas): o que é, para quem, tecnologia.
2. **O que faz muito bem** para o aluno (telas e fluxos), com o caminho no GitHub onde viu.
3. **Padrões de design** que valem a pena (descritos com suas palavras).
4. **Ideias para a Exatas**: tabela com ideia, onde entraria (painel, teoria, labs, questões, tutor, simulados), benefício, esforço (baixo/médio/alto) e prioridade (1 a 3).
5. **O que não trazer** e por quê.
6. **Fontes**: links dos arquivos/páginas lidos.
