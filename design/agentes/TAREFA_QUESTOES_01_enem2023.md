# Tarefa Questões 01 — piloto: ENEM 2023, dia 2, caderno Azul

Agente: **Antigravity · "Questões"**. Leia antes `AGENTS.md` e **`questoes/FORMATO.md`** (formato, regras e ferramentas).

## Entrada (o dono já baixou)
- `questoes/fontes/enem/2023/` — o PDF da prova do **dia 2, caderno Azul** e o PDF do **gabarito do dia 2**.
  Se os arquivos não estiverem lá, pare e avise o usuário. Não baixe nada da internet.

## O que fazer
1. **Gabarito:** transcreva as respostas do caderno Azul, questões 91 a 180, para `questoes/enem/gabaritos/2023.json`
   (`{"caderno": "Azul", "dia": 2, "respostas": {"91": "C", ...}}`). Anuladas ficam com o que o gabarito mostrar (ex.: `"*"`).
2. **Questões 91–180** → `questoes/enem/enem_2023.json`, seguindo `questoes/FORMATO.md`:
   - enunciado, texto-base e alternativas **transcritos fielmente** (use `py questoes/pdf_util.py texto ...`);
   - figuras recortadas com `py questoes/pdf_util.py recortar ...` para `questoes/enem/img/`;
   - `topicId` = o assunto de `src/topics.json` que melhor descreve a questão (a matéria tem de combinar com a área);
   - `skill`, `hint`, `explanation`, `steps` e `feedback` **escritos por você**, curtos e corretos; confira as contas;
   - marque `thirdParty: true` quando a prova citar autor/fonte de figura, foto ou texto.
3. Questões anuladas ou impossíveis de reproduzir (figura essencial ilegível etc.) vão para `"omitidas"` com o motivo.
4. Trabalhe em blocos de 15 questões e valide a cada bloco:
   `node questoes/validar_questoes.mjs questoes/enem/enem_2023.json`

## Pode mexer só em
`questoes/enem/` (json, gabaritos, img). Nada em `src/`, testes, HTML ou outras pastas.

## Entrega
- Validador com "✓ aprovado" e 0 avisos (ou avisos explicados um a um).
- No fim da conversa: quantas questões entraram, quantas omitidas (e por quê), 5 questões que você achou mais difíceis de
  classificar e qualquer dúvida de transcrição.
