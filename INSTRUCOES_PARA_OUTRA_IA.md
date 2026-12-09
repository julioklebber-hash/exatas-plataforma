# Instruções para a IA que vai continuar este projeto

Leia este arquivo inteiro antes de mexer em qualquer coisa. Ele diz onde você pode trabalhar, onde não pode e o que nunca fazer. Na dúvida, pergunte ao usuário antes de agir.

Situação descrita em 08/12/2026, à noite, com as regras de cada parte confirmadas pelas sessões que as fizeram.

---

## 1. O que é o projeto

**Exatas + Labs** é uma plataforma de estudo de Matemática, Física, Química e Biologia para ENEM, vestibulares e ITA/IME. Ela tem:

- 321 assuntos com teoria autoral;
- um laboratório interativo por assunto, com desenhos 2D e cenas 3D;
- banco de questões, plano de estudos e simulados;
- um painel novo, com Hoje, Semana, Trilha e modo foco;
- **Tutor IA**: uma função no Supabase que responde dúvidas citando só o material da plataforma e os livros particulares do usuário.

A plataforma inteira vira **um único arquivo HTML**, `Exatas_Labs_Questoes_Integradas.html`, montado a partir de `src/` por `src/build.py`. Esse HTML também é empacotado como app de Windows (Electron) em `desktop/`.

| Pasta ou arquivo | O que é |
|---|---|
| `src/` | código-fonte: JS, CSS, conteúdo JSON e scripts de build. **Só se edita aqui** |
| `src/platform_observatorio_original.html` | página base. O build aplica remendos sobre o texto **exato** dela |
| `Exatas_Labs_Questoes_Integradas.html` | resultado do build. **Nunca edite à mão** |
| `desktop/` | app de Windows (Electron) |
| `design/novo_painel/` | protótipo do painel novo, que já foi integrado em `src/` |
| `supabase/` | funções do servidor (`labs-tutor`) e migrações do banco |
| `books/` | ferramentas da biblioteca particular de livros |
| `tests/` | verificações automáticas |
| `vendor/three_entry.js` | gera o `src/vendor_three.js` (Three.js) |

---

## 2. Estado atual (leia estes arquivos)

| Parte | Estado | Onde ler |
|---|---|---|
| Labs (321) | concluídos e testados | `ESTADO_LABS.md`, seção "Concluído" |
| Painel novo (redesign) | **integrado e testado** | `ESTADO_LABS.md`, seção "Novo painel integrado", e `design/novo_painel/ESTADO.md` |
| Aula narrada (vídeos na teoria) | **em pausa a pedido do usuário**, nada implementado | `ESTADO_LABS.md`, seção "Aula narrada" |
| Biblioteca de livros | concluída: 17 livros, 25.451 trechos, só do dono | `books/ESTADO_LIVROS.md` |

**Antes de começar:**

1. Confirme com o usuário que nenhuma outra IA ou sessão está editando a pasta ao mesmo tempo. Duas IAs no mesmo arquivo perdem trabalho.
2. Peça para o projeto estar numa pasta permanente, fora de pastas temporárias.
3. Faça uma cópia de segurança da pasta `pkg_homolog` inteira, ou rode `git init` e um primeiro commit, antes da primeira mudança.
4. Rode o build e todos os testes (seção 8) **antes** de mudar algo. Assim você sabe o ponto de partida.
5. Pergunte ao usuário qual é a tarefa. Não retome a aula narrada nem nada pausado sem ele pedir.

---

## 3. Onde você PODE mexer

- Código do painel novo:
  - `src/novo_painel.js`;
  - `src/novo_painel.css`;
  - `src/np_art.js`.
- `src/np_plan_bridge.js`: é cópia idêntica de `design/novo_painel/plan_bridge.js`.
  - Se mudar um, mude o outro igual.
  - Rode `node --test design/novo_painel/plan_bridge.test.mjs`.
- `src/build.py`, **acrescentando** remendos novos, sem alterar os existentes. Regras na seção 5.
- Arquivos de `tests/`, para **acrescentar** testes do que você fizer.
- Outras partes de `src/` (CSS e JS de interface), quando a tarefa exigir. Explique o motivo na entrega.

---

## 4. Onde você NÃO pode mexer

Peça autorização ao usuário antes de qualquer mudança nestes itens.

| Não mexer | Por quê |
|---|---|
| `src/platform_observatorio_original.html` | o build remenda o texto exato dela. Mudança de comportamento entra como **remendo novo** no `build.py` |
| HTML gerado, `src/compiled_content.js`, `src/compiled_theory.js` e `src/vendor_three.js` | são gerados pelo build ou por `vendor/three_entry.js`; edite a fonte |
| `src/lab_scenes_*.js`, `lab_scene_*.js`, `labs_expansion.js`, `window.EXATAS_SCENES2D[id]` e `window.EXATAS_LABS[id].compute` | base dos 321 labs, prontos e testados |
| `src/content_*.json`, `src/theory_*.json`, `topics.json`, `Base_Conhecimento_Tutor.json` e `Banco_Questoes_Exatas.json` | conteúdo revisado; segue `GUIA_EDITORIAL.md` e os contratos `src/*_CONTRACT.md` |
| IDs de assunto `t_1`…`t_321` | a biblioteca de livros e o tutor dependem deles; **nunca renumere** |
| `src/tutor_client.js`, `src/tutor_ui.js` e `src/tutor_auth_callback.js` | login e contrato com o servidor; use-os, não os reescreva |
| `supabase/**` (funções, migrações e `_shared/tutor_contract.mjs`) | servidor em produção |
| `books/**` e `supabase/functions/labs-tutor/books.mjs` | biblioteca particular; envolve dados pessoais e direitos autorais |
| `desktop/main.js` e a segurança do app | a origem `app://exatas` está liberada no servidor; mudá-la desliga o tutor no app |
| `node_modules/` | bibliotecas de terceiros |

---

## 5. Regras de build e o que não pode quebrar

### Build

- Gerar a plataforma: `$env:PYTHONUTF8=1; py src/build.py` no PowerShell, ou `PYTHONUTF8=1 py src/build.py` no Git Bash.
- O build usa `once(texto_antigo, texto_novo)`. O trecho antigo precisa aparecer **exatamente** o número de vezes esperado, senão o build para com "Expected 1, found 0".
- O HTML final precisa ter **exatamente 5 tags `<script>`**; o build confere. Código novo entra de um destes dois jeitos:
  - pela lista `modules` do `build.py`, para módulos isolados;
  - pela emenda logo depois de `tutor_home.js`, para código que precisa de `state`, `renderApp` e afins.
- Os remendos do fim do `build.py` precisam continuar valendo:
  - redesenhar a mesma tela não pode piscar nem fechar seções abertas;
  - **nenhuma opção de importar ou exportar aparece na interface**, por decisão do usuário.

### IDs e funções globais intocáveis

- **IDs:**
  - `#labsRoot`, `#vScene`, `#tutorChatRoot`, `#tpFormHost`;
  - `#npDock`, `#npDockBody`, `#npFocus`, `#npFab`;
  - `#mainTabs`, `#appMain`, `#btnToggleTheme`;
  - `#btnExportJSON` e `#inputImportJSON`: ficam escondidos, mas os testes os usam.
- **Funções:**
  - `window.__goTab`, `__lxGo`, `__openLab`, `__openTheory`;
  - `__openTutor`, `__openQuestion`, `__openQuestions`, `__openTimerForTopic`.
- **Abas do menu:** `tests/check_reference_design.js` confere a lista exata. Não adicione nem tire abas sem combinar com o usuário e ajustar o teste.

### Estado salvo no navegador (localStorage)

- Não renomeie nem mude o formato de:
  - `state.tutorPlan`: `prefs` e `done` no formato `{'AAAA-MM-DD': ['tipo:t_N']}`;
  - `state.novoPainel`;
  - `state.studyLog`;
  - `state.questions`;
  - `state.labs`.
- Campo novo entra com normalização na leitura, como faz `npState()` em `src/novo_painel.js`. Dado antigo nunca pode quebrar a página.
- Horas de estudo só entram por `logStudySession()`. Nada pode ser contado em dobro.
- O % de cada ciclo da trilha sai dos dados do `src/study_route_core.js`, sem contador novo.

### Cores

- As cores vêm só das variáveis `--v-*`: `ink`, `muted`, `line`, `accent`, `orange`, `green`, `surface`, `soft`, `paper` e `tint`. Elas são mapeadas em `src/novo_painel.css`.
- Não use cor fixa nova nos desenhos dos labs.
- Tema claro e escuro precisam funcionar.

---

## 6. Tutor IA (não mude o contrato; só use)

- Na interface, use `window.ExatasTutorUI` e `window.ExatasTutorClient`. **Nunca chame o servidor com `fetch` direto.**
- O `ExatasTutorUI` só pode estar montado em **um lugar por vez**. Faça `detach` antes de montar em outro lugar.
- **Pedido:**
  - `topicId` no formato `t_N`;
  - `question` com 4 a 1600 caracteres;
  - `mode`: `explicar`, `pista` ou `passo_a_passo`;
  - `corpusHash`, de `window.EXATAS_THEORY_MANIFEST`;
  - `history` com no máximo 4 mensagens `user`/`assistant`.
- **Resposta:** `{answer, steps[], checkQuestion, needsMoreContext, citations[], relatedTopic?, corpusHash}`.
- **Citação:** `{id, topicId, sectionId, heading, sources:[{title, pages, coverage, note}]}`.
  - Citação de livro tem `sectionId: 'livro'`. Mostre só o texto e **não** tente abrir uma seção com esse nome.
  - Citação da plataforma abre a aula com `__openTheory`.
- `needsMoreContext: true` com `relatedTopic` significa oferecer a aula sugerida.
- **Erros vêm como `{error: 'CODIGO'}`.** Mostre uma mensagem amigável para cada um:
  - 400: pedido inválido;
  - 401/403: login;
  - 404: assunto sem material;
  - 409: plataforma atualizada, recarregar;
  - 413: histórico grande demais;
  - 429: limite atingido;
  - 502: resposta inválida;
  - 503: tutor indisponível;
  - 504: tempo esgotado.
- **Plano do dia:** gere com `window.ExatasTutorPlan` (`src/tutor_plan_core.js`) através de `NPPlanBridge`. Sem IA, tudo no aparelho.

---

## 7. NUNCA faça

1. **Nunca peça, mostre, escreva, salve ou use chaves secretas**: `sb_secret_...`, chave do Gemini e senhas. Isso vale para código, commit, log, prompt e chat.
   - Se precisar de uma, o próprio usuário cola num terminal com entrada oculta.
   - Se o usuário colar uma chave no chat, não use. Peça para ele trocar a chave no Supabase.
2. **Nada de migração, deploy, secret ou escrita no banco do Supabase** sem o usuário aprovar explicitamente cada ação. Antes de qualquer migração, faça backup.
3. **Não envie os PDFs dos livros** para lugar nenhum e não copie trechos de livros em respostas, documentos ou código. A biblioteca é particular.
4. **Não abra nem mencione arquivos pessoais** do usuário fora desta pasta, como documentos com CPF ou de imposto na pasta Downloads.
5. **Não publique** a plataforma nem o app sem o usuário pedir. Não ponha segredos no pacote do app.
6. Não configure assinatura de código do instalador: ficou sem, de propósito.
7. Não mude a cor, o nome ou a marca para imitar outra plataforma. As referências de design servem só como padrão de layout.

---

## 8. Como construir e testar

Na pasta `pkg_homolog`, no PowerShell:

```powershell
$env:PYTHONUTF8=1; py src/build.py
```

**Testes.** Rode todos antes e depois de mudar. Hoje são 16 `check_*.js`, e todos passam:

```powershell
Get-ChildItem tests\check_*.js | ForEach-Object { node $_.FullName; if ($LASTEXITCODE) { "FALHOU: $($_.Name)" } }
```

```powershell
node --test tests/tutor_backend.test.mjs tests/gemini_backend.test.mjs tests/books_backend.test.mjs tests/workspace_agent_backend.test.mjs tests/workspace_agent_output.test.mjs
```

```powershell
node --test design/novo_painel/plan_bridge.test.mjs
```

- `tests/check_lab_scenes.js` precisa terminar com **0 problemas e 0 cenas genéricas**.
- `tests/check_novo_painel.js` cobre o painel novo.
- Os testes com `database` no nome (`check_*_database.mjs`) acessam o servidor. **Não rode** sem o usuário.

Confira também no navegador, no computador e no celular (375 px): sem rolagem horizontal, sem erros no console, nos temas claro e escuro.

**App de Windows:**
1. `desktop/prepare.mjs` copia o HTML gerado para `desktop/web/index.html`.
2. Gere o instalador a partir de um caminho curto. O caminho da pasta é longo demais para o empacotador. Troque `<CAMINHO>` pelo caminho completo da pasta `desktop`:

```powershell
subst W: "<CAMINHO>"
```

```powershell
cd W:\
```

```powershell
npm run dist
```

O instalador sai em `desktop\dist\`.

---

## 9. Como entregar

- Liste os arquivos que você mudou e diga por quê.
- Mostre o resultado dos testes. Se algum falhar, diga qual e por quê, sem esconder.
- Atualize o arquivo de estado da parte que mexeu (`ESTADO_LABS.md`, `design/novo_painel/ESTADO.md` ou `books/ESTADO_LIVROS.md`) com o que fez e o que faltou.
- Em português, com linguagem simples: o usuário não é programador.
