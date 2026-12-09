# Estado dos desenhos dos Labs (concluído em 2026-12-08)

## Concluído
Todos os 321 labs têm desenho próprio. Ao todo são 181 desenhos 2D novos e 36 cenas 3D; os demais labs já tinham desenho original.
- Matemática: `src/lab_scenes_2d_math.js`, 76 desenhos.
- Física: `src/lab_scenes_2d_physics.js`, 53 desenhos.
- Química: `src/lab_scenes_2d_chem.js`, 26 desenhos.
- Biologia: `src/lab_scenes_2d_bio.js`, 26 desenhos.
- O resultado de `node tests/check_lab_scenes.js` foi: 1.793 estados testados, 0 problemas, 0 labs genéricos.
- Todos os testes de `tests/` passam.
  - `check_team_access_ui.js` passou a usar relógio fixo no primeiro teste. Antes ele falhava conforme a hora do dia.
- Instalador gerado: `desktop/dist/Exatas + Labs Setup 1.0.0.exe`.

## Combinado com as outras sessões
- Nenhuma mudança de layout até o usuário aprovar o novo design.
- O protótipo fica em `design/novo_painel/`. Depois de aprovado, a integração em `src/` é desta sessão.

## Novo painel integrado (08/12/2026, aprovado pelo usuário)
- **Arquivos novos:** `src/novo_painel.js` (código da tela, emendado depois de `tutor_home.js`), `src/novo_painel.css`, `src/np_art.js` e `src/np_plan_bridge.js` (cópias de `design/novo_painel/art.js` e `plan_bridge.js`, injetadas como módulos; continuam 5 `<script>`). Teste: `tests/check_novo_painel.js` (7 de 7).
- **Painel:** Hoje / Semana / Trilha. A visão geral antiga continua embaixo, num painel fechado ("Visão geral, histórico e ritmo de estudo"), porque os testes e atalhos dependem dela.
- **Dados:** o plano vem do `ExatasTutorPlan` real; os feitos ficam em `state.tutorPlan.done` (os mesmos da aba Tutor IA); o tempo do modo foco vai para o `studyLog` por `logStudySession`. `state.novoPainel` guarda só conversa inicial, meta de XP, recorde, diagnóstico e o "como foi" (`log` com `date`). "Difícil" vira reforço a partir do próximo dia de estudo.
- **Ciclos:** % = assuntos cobertos (`covered` novo no retorno do `study_route_core`: dominado ou 3 questões na meta, sem erros).
- **Tutor ao lado:** botão "Tutor" abre o `ExatasTutorUI` real (cliente, login, modo assíncrono). Fica escondido nas abas Tutor IA e Labs, que já têm o tutor.
- **Tema:** escuro por padrão; `--lx-*` e `--v-*` seguem a paleta nova (acento azul, roxo só no tutor). O teste de tema foi ajustado para o padrão escuro.
- **Instalador:** `desktop/dist/Exatas + Labs Setup 1.0.0.exe` gerado às 20:47 com o painel novo e os remendos da fork 3. O `make-icon` estourou o tempo; o ícone existente (`desktop/build/icon.png`) foi reaproveitado.

## Aula narrada (vídeos na teoria): EM PAUSA (08/12/2026, a pedido do usuário)
- Origem: o usuário mostrou um Short ("Ninguém nunca viu um quark, como sabemos que eles existem?", canal Hidden Physics). Pela capa, é uma explicação curta com desenho em traço branco e laranja sobre fundo preto, uma ideia por cena e narração.
- Proposta feita: uma "aula narrada" por assunto, com o desenho 2D do lab sendo montado passo a passo, legenda e voz. Usaria o conteúdo que já existe (`spec.lesson` dos labs e as seções da teoria), com material original, sem copiar o vídeo.
- Decisão pendente do usuário, a voz: (1) gravada pela equipe; (2) TTS neural na nuvem, que tem custo, precisa de serviço no servidor e exige aprovação; (3) voz do Windows (`speechSynthesis`), grátis e offline, mas robótica.
- Nada foi implementado. Para retomar, comece pela escolha da voz.

### Fechamento do dia (08/12/2026, 21:07)
- **Matérias:** a grade de módulos do protótipo (ilustração, ciclo, % dominado) abre cada página de disciplina (`renderNpModules`, remendo no `build.py`). Clicar num módulo filtra a trilha abaixo; um segundo clique tira o filtro.
- **Tutor:** a fork 1 conferiu o painel lateral com respostas simuladas e está ok: resposta, passos, citações (inclusive a de livro), sugestão de aula e erro.
  - O aviso "a equipe precisa ativar o serviço" no teste local acontece porque o tutor do site só liga em https; o servidor está ativo.
  - Falta ver uma resposta real da IA: abrir o app, entrar com o código do e-mail e perguntar pelo botão "Tutor".
  - A mensagem do tutor (erro ou andamento) ganhou destaque âmbar.
- **Testes:** os 16 conjuntos passam; `check_novo_painel` está em 8 de 8.
- **Instalador:** gerado às 21:07.
- **Fora de pausa só quando o usuário pedir:** layout de celular e aula narrada (vídeos).

### Labs 3D: expansão para todas as matérias (08/12/2026)
- **Etapa 1 (pronta para rodar):** 43 lotes com os 200 assuntos de Física, Química e Biologia estão em `design/labs3d/lotes/`. O envio automático é feito por `design/labs3d/enviar_gemini.mjs`, com a chave digitada oculta no terminal e nunca gravada. Ele foi testado contra um servidor falso.
- **Pesquisa e plano em 5 etapas:** `design/labs3d/PESQUISA_E_PLANO.md`.
- **Banco de dados:** nenhuma ação até a etapa 5, que exige backup e aprovação explícita.
- **Gemini abandonado (08/12/2026):** lotes 01-03 salvos e aprovados; lote 04 tem só o `.js` (falta o `.json`).
- **Kits por matéria (prontos):** `src/lab_scene_kits3d.js` entrega `api.kit` (geral/fis/qui/bio) a todas as cenas; incluído no build (`scene_modules`). O motor ganhou uma linha (`api.kit = ...`).
- **Validador automático:** `design/labs3d/validar_cenas.mjs` (`--lotes N`, `--arquivo`, `--kits`, `--atuais`). Kits: 182/182 casos ok. Teste de regressão: `tests/check_lab_kits3d.js`. Os 17 suites `tests/check_*.js` passam.
- **Vitrine:** `design/labs3d/vitrine.html` (demos dos kits; `?lote=NN` mostra as cenas de um lote).
- **Defeitos achados nas cenas atuais:** t_209, t_210 e t_213 (NaN/erro: leem parâmetros que o lab não tem mais) e t_262 (421 objetos). Serão refeitas nos lotes.
- **Contrato atualizado** (seção 2.1, kits) e lotes regenerados com ele.
- **Nova organização:** agentes de IA (GPT e outros) criam as cenas seguindo `design/labs3d/INSTRUCOES_AGENTES.md`, em branch/PR; o Claude revisa e orienta. Agentes não escrevem no Supabase.

### Labs 3D: rodada do Codex (09/12/2026) — PAUSADA a pedido do dono
- **Pasta do projeto:** `Documentos\Exatas_Plataforma\pkg_homolog` (Git local, branch `main`; só a sessão principal faz commit).
- **Lotes prontos e aprovados:** 01–11 (01–03 Gemini; 04–11 Codex). Faltam **12 a 43**.
- **Como retomar:** `node design/labs3d/tarefa_codex.mjs N | codex exec -s workspace-write -` gera e envia a tarefa do lote N
  (com as lições das revisões). Revisão: `validar_cenas.mjs --lotes N --detalhes`, conferência dos números contra o lab,
  questões e vitrine (`design/labs3d/vitrine.html?lote=NN`, servidor `py -m http.server 8766 --directory <pasta>`).
- **Rótulos 3D com hierarquia** (título, valor, nota, destaque) e fonte proporcional ao palco: `src/lab_scenes.css` + `kit.rotulo(o.tipo)`.
- **Refino pelo ChatGPT:** `pacote_refino.mjs` gera `design/labs3d/refino/refino_lote_NN.md`; a resposta vai para
  `respostas/refino/` (salvar_resposta.ps1 N -Refino) e só substitui o aprovado depois de revisão (vitrine `?refino=1`).
- **Agentes:** Codex = cenas 3D (pausado); Gemini/ChatGPT = estudo de design dos projetos GitHub (sessão própria).
  Projetos AGPL/GPL: só ideias, nada de código (plataforma é fechada). Código só de licença MIT/BSD/Apache.
