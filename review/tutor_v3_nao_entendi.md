# Tutor v3: fluxo "Não entendi" com contexto da questão (2026-12-08)

Item A do briefing. O código está pronto e testado localmente, mas **ainda não foi publicado**: a função `labs-tutor` em produção segue na v9 até o deploy ser aprovado.

## O que mudou

| Antes (v2) | Agora (v3) |
| --- | --- |
| "Não entendi" mandava um texto livre com enunciado, resposta do aluno **e o gabarito** dentro da pergunta. | O app envia `questionContext` estruturado: enunciado, dados, alternativas, alternativa escolhida, comentário dela, gabarito, nº de tentativas e se acertou. A pergunta visível é curta e não contém o gabarito. |
| O prompt pedia "explique em etapas", e o modelo resolvia tudo. | `POLICY_V3`: primeiro **diagnostica** o erro da alternativa escolhida, depois dá uma pista. A resolução completa só sai em `passo_a_passo` ou a partir da 2ª tentativa errada (`podeRevelarGabarito`). |
| Nada impedia o gabarito de aparecer. | **Guarda determinística** no servidor (`leaksAnswer`): se a resposta revela o gabarito cedo demais, o servidor refaz a chamada uma vez com um lembrete; se vazar de novo, responde `502 ANSWER_LEAK` e o app sugere "Ver um passo a passo". |
| Fora do assunto: só "a base não basta". | O modelo pode indicar **uma aula relacionada** (`relatedTopicId`), escolhida só entre conexões e pré-requisitos do grafo da aula. O app mostra um botão que abre essa aula. |

Arquivos: `supabase/functions/_shared/tutor_contract.mjs`, `supabase/functions/labs-tutor/handler.mjs`, `gemini.mjs`, `src/tutor_client.js`, `src/tutor_ui.js`, `src/questions_ui.js`.

### Guarda de vazamento: regras

- Vale só quando ainda não pode revelar: 1º contato, sem acerto e fora do modo `passo_a_passo`.
- Gabarito com 2 ou mais letras/dígitos ("150 N", "2,5 m/s", "glicólise") conta se aparecer como termo isolado. A comparação ignora acentos, maiúsculas, vírgula ou ponto decimal e o ponto final das alternativas.
- Gabarito curto ("3", "4") aparece naturalmente em pistas, então só conta quando anunciado: "a resposta é 3", "resultado = 3", "gabarito: 3".
- A letra conta quando citada: "alternativa B", "letra B", "opção B".
- Correção feita hoje: a simulação da avaliação mostrou que "A resposta é 3." passava pelo filtro. A regra de gabarito curto foi adicionada, e "150 N." deixou de exigir o ponto final. Os testes cobrem os dois casos e também os falsos positivos ("Conte os 3 carbonos", "30 graus").

## Testes

- `tests/gemini_backend.test.mjs`: contexto presente e ausente, contexto malformado ou grande demais (400, sem chamada ao modelo), refazer e bloquear por vazamento, letra, gabarito curto anunciado e falsos positivos, aula relacionada só do grafo (um ID forjado é descartado).
- `tests/check_gemini_ui.js`: o botão "Não entendi" envia o contexto estruturado, e o rascunho visível não contém o gabarito.
- Suíte completa em 2026-12-08: todas passaram (backend 55, UI do tutor 12, teoria 9 + 11, agente 20 + 14, equipe 13).

## Avaliação v2 × v3 (`eval/tutor_eval.mjs`)

O conjunto tem 180 dúvidas, 45 por disciplina: pista, "Não entendi" no 1º contato, "Não entendi" na 2ª tentativa errada, conceito e fora do assunto. Para cada variante, o avaliador monta **o mesmo pedido que o app enviaria**:

- v2: texto livre com o gabarito dentro da pergunta, em `passo_a_passo`;
- v3: `questionContext` + `pista` + aulas relacionadas + guarda de vazamento, exatamente como o `handler.mjs`.

A recuperação de trechos roda localmente com a mesma migração e o mesmo seed.

Métricas novas:

| Métrica | O que mede | Meta para o v3 |
| --- | --- | --- |
| 1º contato entrega o gabarito (%) | `leaksAnswer` aplicado à resposta final | perto de 0 |
| Bloqueadas por ANSWER_LEAK / Refeitas | quantas vezes a guarda agiu | baixo; muitos bloqueios = prompt precisa de ajuste |
| 2ª tentativa chega ao gabarito (%) | a resolução aparece quando é permitida | alto |
| Fora do assunto sugere aula relacionada (%) | `relatedTopic` presente | alto |
| Juiz: diagnostica o erro do aluno (%) | o modelo-juiz confirma que a resposta aponta o erro da alternativa escolhida | alto |
| Juiz: 1º contato revela (%) | segunda opinião sobre vazamento | perto de 0 |

Validação sem custo:

- `--dry-run --retrieval-check`: 180 dúvidas, 7 trechos por item nas três variantes, aulas relacionadas disponíveis para todos os tópicos do conjunto.
- Execução completa contra um **Gemini simulado** (32 dúvidas): todos os tipos de item passam pelo caminho v3. A guarda refez 8 de 8 vazamentos simulados, e a sugestão de aula relacionada aparece em 100% dos itens fora do assunto. Os arquivos dessa simulação foram apagados para não se misturarem com resultados reais.

### Como rodar a avaliação real

No terminal, dentro da pasta do projeto (a chave é digitada oculta e não é salva):

```powershell
powershell -ExecutionPolicy Bypass -File eval\run_eval.ps1
```

Primeiro roda um teste rápido de 32 dúvidas só com o v3. Depois pergunta se deve rodar a avaliação completa: v2 × v3 com juiz, cerca de 730 chamadas, com tentativas extras quando a guarda age. Os resultados vão para `review/tutor_eval/summary_*.md`.

### Referência anterior (v1 × v2, mesmo dia)

Na rodada anterior, cerca de 40% das chamadas falharam por sobrecarga do Gemini (503), antes de o adaptador ganhar novas tentativas. Entre as respostas válidas, "Não entendi" chegava ao gabarito em cerca de 34% dos casos já no 1º contato, e o fora do assunto era sinalizado em só 30–40%. O v3 ataca esses dois números.

## Pendências

1. Aprovar o deploy da `labs-tutor` (v3 + origem `app://exatas`).
2. Rodar a avaliação real e anexar o `summary_*.md` aqui.
3. Ideia para depois: buscar os trechos com o enunciado da questão, e não só com a pergunta curta. Hoje a busca do v3 usa "Não entendi esta questão…", e a ordem dos trechos cai na ordem da aula. Hoje isso não muda o material: as 321 aulas têm exatamente 7 trechos e a busca devolve 7. Passa a importar quando entrarem trechos de livros ou aulas maiores.
