# Tarefa Jules 01 — terminar o Estudo+ (1 teste falhando)

Leia antes: `AGENTS.md` (regras da equipe). Trabalhe só nos arquivos citados aqui.

## Contexto
O módulo **Estudo+** (`src/estudo_plus.js`, `src/estudo_plus.css`) já está implementado e revisado.
Falta só um ajuste: hoje **17 de 18** testes passam. Falha `tests/check_application.js`, no check
"Question submission is required and arrow keys select a named radio option" (linha 22), em
`assert.equal(h.map.get(KEY), undefined)`.

**Causa:** abrir uma questão chama `window.__epPlace(...)` → `epMark()` em `src/estudo_plus.js`, que
agenda a gravação do estado inteiro (`epSaveSoon()` → `saveState()`). A regra da plataforma é: só abrir
uma questão, sem responder, **não grava nada** no `localStorage`.

## O que fazer (só em `src/estudo_plus.js`)
1. Apague `epSaveSoon`, o `epSaveTimer` e o `epFlush` que estão logo depois de `epMark`.
2. Em `epMark`, troque a gravação por uma marca em memória: `epDirty = true;` (declare `let epDirty = false;`).
   O `state.estudoPlus.last` continua sendo atualizado em memória, como hoje.
3. O lugar vai para o disco de dois jeitos:
   - no próximo `saveState()` da plataforma (ele já grava o `state` inteiro) — zere `epDirty` quando isso acontecer
     só se for simples; não é obrigatório;
   - ao sair da página: `window.addEventListener('pagehide', () => {if (epDirty) {epDirty = false; saveState();}});`
     e o mesmo em `document.addEventListener('visibilitychange', ...)` quando `document.visibilityState === 'hidden'`.
4. Não mude nenhum outro comportamento nem outro arquivo de `src/`. Não altere os testes para fazê-los passar.

## Como conferir (obrigatório antes do PR)
```bash
PYTHONUTF8=1 python3 src/build.py
for f in tests/check_*.js; do node "$f" > /dev/null || echo "FALHOU $f"; done
node --test design/novo_painel/plan_bridge.test.mjs
```
Só abra o PR com **18 de 18** `check_*.js` passando e **10 de 10** no `plan_bridge`.
O `build.py` regenera `Exatas_Labs_Questoes_Integradas.html` e os arquivos de `review/`: inclua-os no PR.

## Entrega
Um pull request com título "Estudo+: grava o lugar de retomada só ao salvar ou sair da página".
Na descrição: o que mudou (3 linhas) e a saída final dos testes. Não faça merge: o revisor (Claude) revisa e junta.
