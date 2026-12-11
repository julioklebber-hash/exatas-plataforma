# Fase 2 — plataforma nova (decidido com o dono em 09/12/2026)

Referência visual: o **app** da Plataforma Assaad (telas mostradas no tour da página de vendas), só como ideia.
Nada de copiar imagens, ícones, textos ou marca. Código próprio.

## Fica de fora
- Videoaulas e questões autorais de terceiros.
- Ranking entre alunos, "acima da média" e foto do usuário.
- Mascote/personagem.
- Importar/exportar arquivos pela interface (inclui "Exportar PDF").

## O que entra
| # | Função | Como fica na Exatas | Quem |
|---|---|---|---|
| 1 | Faixa de status no topo | Nível e XP, ofensiva (dias seguidos) com recorde, conquistas em medalhas. Sem foto e sem ranking. | Design |
| 2 | Missões do dia e da semana | Questões, Labs, tempo de foco e revisão de conceitos, com XP. Vêm do plano do tutor. | Design |
| 3 | Ciclos em camadas | Ciclo → disciplina → módulo → assunto → itens (teoria, Lab, lista de questões, revisão). Trilha com etapas, "Marcar como concluído", caminho no topo. | Design |
| 4 | Mapa de progresso | Cartões coloridos por ciclo/disciplina com o avanço. | Design |
| 5 | Banco de questões | Filtros em 3 painéis (o que estudar · desafio · preferências), filtros salvos, pastas, filtro por banca e ano. | Design |
| 6 | Vestibulares | Cartões por disciplina com as questões de vestibular importadas. | Design |
| 7 | Materiais | Listas de exercícios por disciplina, geradas do nosso banco. | Design |
| 8 | Desempenho do simulado | Total, acertos, erros, por disciplina com barras. Sem ranking. | Design |
| 9 | Ícones 3D dos assuntos | Renderizados pelo nosso motor 3D. | Claude |
| 10 | Questões de vestibular | ENEM (TAREFA_QUESTOES_01) e vestibulares tradicionais, 1ª fase: FUVEST, UNICAMP, UNESP… (TAREFA_QUESTOES_02). Fonte sempre citada, sem logotipos, resolução própria, retirada se a banca pedir. Recomendado: advogado antes do lançamento comercial. | Questões |

## Ordem (decidida pelo dono: uma frente por vez, sem misturar)
**Etapa A — Design da plataforma**
1. ✓ Auditoria do visual antigo e lote 12 (concluídos; arquivos removidos em 10/12).
2. ✓ Painel novo como tela-modelo (concluído; o padrão agora está em `GUIA_DESIGN.md`).
3. Ciclos em camadas, Banco de questões, Vestibulares, Materiais, Desempenho — uma tarefa de design por vez.

**Etapa B — Simuladores 3D melhores** (Claude, no motor e nos kits)
4. Iluminação de ambiente, sombras, vidro e metal, pós-processamento leve, transições suaves, desempenho em celular.
5. Ícones 3D dos assuntos gerados pelo motor.

**Etapa C — Provas** (só depois de A e B)
6. ENEM 2023 piloto (TAREFA_QUESTOES_01) → revisão → vestibulares tradicionais (TAREFA_QUESTOES_02).
7. Claude: integrar as questões importadas no build (filtros banca/ano).

## Regras da fase
- Cada tarefa cita os arquivos que pode mexer; dois agentes nunca no mesmo arquivo.
- Tudo passa pelo build e pelos testes (`AGENTS.md`); o Claude revisa e commita.
- Estado novo (XP, ofensiva, missões, conquistas) fica no `state` local; nada de banco de dados nesta fase.
