# Tarefa Design 02 — Painel novo (tela-modelo) — COMEÇAR SÓ DEPOIS DA APROVAÇÃO DA AUDITORIA

Agente: **Antigravity · "Design"**. Leia antes `AGENTS.md`, `design/agentes/PLANO_FASE2.md` e a sua `design/agentes/design/AUDITORIA_01.md`.

## Objetivo
Refazer a aba **Visão geral (Painel › Hoje)** como a tela-modelo do novo visual. Depois que o dono aprovar, o mesmo padrão
vai para o resto da plataforma.

## Direção visual (decidida pelo dono)
- Base **clara e limpa** (o tema escuro continua existindo, com as mesmas regras).
- **Faixa de status** no topo do Painel, escura, com: **Nível** e barra de XP · **Ofensiva** (dias seguidos) com recorde ·
  **Conquistas** (últimas medalhas). **Sem foto do aluno e sem ranking.**
- **Cartões de indicador** com fundo pastel da cor da disciplina e **número grande colorido** (ex.: "88% de acerto",
  "312 questões", "8 de 21 Labs").
- **Missões do dia** (abas Hoje / Semana): questões, Labs, tempo de foco e revisão de conceitos, cada uma com a meta e o XP.
  Vêm do plano do tutor que já existe (`src/novo_painel.js`) e do Estudo+ (`src/estudo_plus.js`).
- **Continuar estudando** (cartão em destaque com degradê) e **Mapa de progresso** (cartões coloridos por ciclo).
- Cores fixas por disciplina, sempre as mesmas: defina-as como variáveis CSS novas.
- Textos diretos, sem frases de efeito; sem etiquetas em maiúsculas em cima de tudo.
- Nada copiado de outros sites: nem imagens, nem ícones, nem textos.

## Regras de XP e ofensiva (estado local, nada de banco)
- Guardar em `state.gamificacao` (`xp`, `nivel`, `ofensiva`, `recorde`, `ultimoDia`, `conquistas`), normalizado na leitura.
- XP: questão certa 10 · questão feita 3 · Lab concluído 30 · revisão de conceito 5 · missão do dia completa 20.
  Nível = 1 + piso(xp / 250). Ofensiva conta dias seguidos com pelo menos 1 atividade.
- Conquistas iniciais (5): primeira questão, 7 dias seguidos, 10 Labs, 100 questões, primeiro simulado.

## Pode mexer em
`src/novo_painel.js`, `src/novo_painel.css`, um arquivo novo `src/gamificacao.js` (+ a linha que o inclui em `src/build.py`)
e `tests/check_novo_painel.js` (só para **acrescentar** checks da faixa, missões e XP).

## Antes de entregar
Build + todos os testes (`AGENTS.md`, regra 4.2), e prints do Painel novo em `design/agentes/design/prints/painel_v2_*.png`
(claro, escuro e celular).
