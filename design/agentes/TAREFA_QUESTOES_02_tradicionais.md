# Tarefa Questões 02 — vestibulares tradicionais (1ª fase)

Agente: **Antigravity · "Questões"**. Leia antes `AGENTS.md` e **`questoes/FORMATO.md`**.
Faça **depois** da Tarefa Questões 01 (ENEM 2023) ter sido revisada pelo Claude, para não repetir erros.

## Entrada (o dono baixa)
Para cada prova: `questoes/fontes/<banca>/<ano>/` com o PDF da **1ª fase** e o **gabarito oficial**.
Ordem sugerida: **FUVEST 2024**, **UNICAMP 2024** (4 alternativas), **UNESP 2024**. Faça uma prova por vez.
Se os arquivos não estiverem lá, pare e avise o usuário. Não baixe nada da internet.

## Para cada prova
1. Gabarito → `questoes/<banca>/gabaritos/<ano>.json` (todas as questões da 1ª fase, como estão no gabarito oficial).
2. Questões de **Matemática, Física, Química e Biologia** → `questoes/<banca>/<banca>_<ano>.json`:
   - `"fase": "1ª fase"`, `"alternativas"`: 4 ou 5 conforme a prova;
   - `area` = a matéria da questão; questões interdisciplinares: a matéria principal da resolução;
   - números das questões de outras matérias em `"outrasMaterias"`; anuladas/irreproduzíveis em `"omitidas"`.
3. Mesmas regras de transcrição fiel, figuras, textos próprios e `thirdParty` da Tarefa 01.
4. Valide a cada 15 questões: `node questoes/validar_questoes.mjs questoes/<banca>/<banca>_<ano>.json`

## Pode mexer só em
`questoes/<banca>/` da prova em que está trabalhando.

## Entrega (por prova)
Validador com "✓ aprovado" e 0 avisos; no fim da conversa: questões que entraram por matéria, omitidas com motivo e dúvidas.
