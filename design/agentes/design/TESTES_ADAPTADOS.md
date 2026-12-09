# Testes adaptados no redesenho (Design 02)

Autorização do dono em 09/12/2026: adaptar asserções que mudaram por decisão de design, sem afrouxar comportamento.

| Arquivo | Antes → depois | Motivo |
|---|---|---|
| `tests/check_reference_design.js` (1º check) | sem preferência salva abre `dark` → abre `light` | tema claro virou o padrão |
| `tests/check_reference_design.js` (check do tema) | 1º clique escuro→claro, depois claro→escuro → 1º clique claro→escuro, depois escuro→claro | mesmo motivo; continua testando que as duas preferências salvas são mantidas e que o estudo não muda |

Acrescentados (não alterados): checks da faixa de status, missões e XP em `tests/check_novo_painel.js`.
