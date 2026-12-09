# Questões de vestibular — formato e regras

Banco separado do `Banco_Questoes_Exatas.json` (que não muda). O revisor (Claude) junta estas questões à plataforma no build.

## Bancas
- **ENEM** (INEP): dia 2 (Natureza 91–135, Matemática 136–180).
- **Vestibulares tradicionais**, só a **1ª fase** (objetiva) por enquanto: FUVEST, UNICAMP (4 alternativas), UNESP, UFPR,
  UFRGS, UERJ, UFSC, entre outras. Só entram questões de Matemática, Física, Química e Biologia (as demais não entram: liste os números em `"outrasMaterias": [3, 4, 5, ...]` no arquivo da prova).
- 2ª fase (dissertativa) fica para depois: a plataforma ainda não tem esse tipo de questão.
- Sempre citar banca, ano e número (`origin`); nunca usar logotipo da banca.

## Pastas
- `questoes/fontes/<banca>/<ano>/` — PDFs oficiais (prova e gabarito), baixados pelo dono. **Fora do Git.**
- `questoes/<banca>/<banca>_<ano>.json` — as questões extraídas (uma prova por arquivo).
- `questoes/<banca>/gabaritos/<ano>.json` — gabarito oficial transcrito: `{"caderno": "Azul", "dia": 2, "respostas": {"91": "C", ...}}`.
- `questoes/<banca>/img/` — figuras recortadas do PDF (`<id>_1.png`, `<id>_2.png`…), PNG, até 300 KB cada.

## Arquivo de prova
```json
{
  "banca": "ENEM", "orgao": "INEP", "ano": 2023, "fase": "regular", "dia": 2, "caderno": "Azul", "alternativas": 5,
  "fonte": "questoes/fontes/enem/2023/<nome do PDF>",
  "questoes": [ { ...questão... } ]
}
```

## Questão
| Campo | Regra |
|---|---|
| `id` | `<banca>_<ano>_q<número>`, banca em minúsculas sem espaço: `enem_2023_q136`, `fuvest_2024_q12` |
| `numero` | número na prova (ENEM dia 2: 91–135 Natureza, 136–180 Matemática) |
| `area` | ENEM: `Natureza` ou `Matemática`. Outras bancas: a matéria da questão (`Matemática`, `Física`, `Química` ou `Biologia`) |
| `topicId` | um dos 321 assuntos de `src/topics.json`; a matéria do assunto tem de combinar com a área |
| `kind` | `"choice"` |
| `context` | texto-base, **transcrito fielmente** da prova (pode ser vazio) |
| `stem` | o comando da questão, **transcrito fielmente** |
| `options` | tantas alternativas quanto `alternativas` da prova (4 ou 5), transcritas fielmente, sem a letra |
| `answer` | índice da correta (0 = A); tem de bater com o gabarito |
| `figures` | `[{"file": "questoes/enem/img/enem_2023_q136_1.png", "alt": "descrição útil para quem não vê", "where": "context" \| "stem" \| "option:2"}]` |
| `difficulty` | `"Vestibular"` |
| `skill` | a habilidade cobrada, em 1 frase **nossa** |
| `hint` | uma pista **nossa**, sem entregar a resposta |
| `explanation` | por que a correta está certa, **texto nosso** |
| `steps` | 2–6 passos da resolução, **texto nosso** |
| `feedback` | uma frase **nossa** por alternativa, explicando o erro típico de quem a marca |
| `thirdParty` | `true` se a questão traz figura, foto, tirinha ou texto de outro autor (citado na prova); senão `false` |
| `thirdPartyNote` | se `thirdParty`, de onde vem (como a prova cita) |
| `origin` | `"ENEM 2023 · questão 136 (INEP)"` |

**Transcrição fiel** vale só para enunciado, texto-base e alternativas. Pista, explicação, passos e feedback são
**sempre originais**: nunca copie resolução de cursinho, site ou livro.

Questões anuladas, com imagem essencial que não dá para recortar, ou que não são de Exatas/Natureza: não entram;
liste-as em `"omitidas": [{"numero": 101, "motivo": "anulada"}]` no arquivo da prova.

## Validar
```bash
node questoes/validar_questoes.mjs questoes/enem/enem_2023.json
```
Só entregue com "✓ aprovado" e 0 avisos.

## Ferramentas de PDF (PyMuPDF, já instalado)
```bash
py questoes/pdf_util.py paginas  <pdf>                         # nº de páginas
py questoes/pdf_util.py texto    <pdf> <página>                # texto da página, em blocos com coordenadas
py questoes/pdf_util.py recortar <pdf> <página> x0 y0 x1 y1 <saida.png>   # recorta uma figura (zoom 2x)
```
