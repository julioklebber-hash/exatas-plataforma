# Testes adaptados no redesenho

Autorização do dono em 09/12/2026: adaptar asserções que mudaram por decisão de design, sem afrouxar comportamento.

## Design 02

| Arquivo | Antes → depois | Motivo |
|---|---|---|
| `tests/check_reference_design.js` (1º check) | sem preferência salva abre `dark` → abre `light` | tema claro virou o padrão |
| `tests/check_reference_design.js` (check do tema) | 1º clique escuro→claro, depois claro→escuro → 1º clique claro→escuro, depois escuro→claro | mesmo motivo; continua testando que as duas preferências salvas são mantidas e que o estudo não muda |

Acrescentados (não alterados): checks da faixa de status, missões e XP em `tests/check_novo_painel.js`.

## Design 03

| Arquivo : Linha | Antes → depois | Motivo |
|---|---|---|
| `tests/check_reference_design.js:11` | `TABS` com 12 rotas (`Painel` … `Configurações`) → `TABS` com 15 rotas, acrescentando `Vestibulares` (Bloco 3), `Materiais` (Bloco 4) e `Desempenho` (Bloco 5) | Novas áreas navegáveis da Fase 2 adicionadas ao `#mainTabs`. O check segue exigindo ordem exata, `aria-current="page"` único e preservação integral do estado de estudo em todas as rotas. |

Acrescentados (não alterados): nova suíte `tests/check_telas_fase2.js` cobrindo os Blocos 1 a 6 (Matérias em camadas, Banco de questões com 3 painéis/filtros salvos/pastas/Banca-Ano, Vestibulares, Materiais, Desempenho e demais telas padronizadas).
