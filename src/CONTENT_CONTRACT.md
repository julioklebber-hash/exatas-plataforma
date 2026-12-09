# Extensões editoriais — Questões e Labs

Produzir JSON UTF-8 em `src/content_<area>.json` com um array de registros, um por assunto canônico. IDs e títulos estão em `src/topics.json`; dados dos modelos estão em `review/model_manifest.json`. A autoria não altera o modelo executável.

```json
{
  "topicId": "t_1",
  "overview": "Explicação específica, original, com cerca de 60–110 palavras. Desenvolver um raciocínio útil ao assunto, com hipótese e exemplo quando apropriado.",
  "pitfall": {"title":"Erro conceitual específico", "text":"Por que acontece e como conferir, em 25–50 palavras."},
  "investigation": {
    "prediction":"Uma pergunta específica para fazer antes de manipular o Lab.",
    "action":"O que variar/comparar nos controles que realmente existem.",
    "observe":"Qual grandeza, relação ou classificação observar.",
    "conclusion":"Como interpretar a evidência sem extrapolar o recorte do modelo."
  },
  "questions": [
    {
      "key":"conceito",
      "difficulty":"Fundamentos",
      "skill":"Habilidade específica",
      "stem":"Enunciado completo e independente, sem depender da tela atual.",
      "options":["Alternativa A","Alternativa B","Alternativa C","Alternativa D"],
      "answer":0,
      "hint":"Dica que orienta sem apenas revelar a letra.",
      "explanation":"Resolução comentada, com hipótese/unidade quando pertinente.",
      "steps":["Primeiro passo específico.","Segundo passo específico."],
      "feedback":["Motivo da A.","Motivo da B.","Motivo da C.","Motivo da D."]
    },
    {"key":"aplicacao","difficulty":"Aplicação","skill":"...","stem":"...","options":["...","...","...","..."],"answer":1,"hint":"...","explanation":"...","steps":["...","..."],"feedback":["...","...","...","..."]}
  ],
  "sources":[{"title":"Obra/registro efetivamente consultado", "pages":"Páginas físicas do PDF ou vazio quando ausentes", "coverage":"Direta | Parcial | Base existente", "note":"Relação real; não atribuir enunciado novo ao livro/exame."}]
}
```

Exatamente duas questões novas por assunto. Variar a posição da alternativa correta; uma única resposta correta, distratores plausíveis. Priorizar uma pergunta conceitual e uma aplicação com números, situação ou interpretação. Não duplicar as perguntas legadas em `model_manifest.json`. Enunciados e soluções completos, sem placeholders ou geração de frases por substituição do título. Questões de autoria da plataforma; as referências documentam fundamentos, não fingem origem em prova.

Não atribuir livros a assuntos que não cobrem. Para Biologia e tópicos ausentes dos PDFs, identificar `Base existente` e a lacuna de livro específico. Não fazer alegações de leitura integral não realizada.

É permitido gerar o JSON com um script próprio para garantir escapes; criar apenas arquivos da sua área. Validar IDs únicos, quantidade exata, campos completos, quatro alternativas distintas, índice correto válido, gabarito e cálculos. Produzir relatório de conferência em `review/content_<area>_validation.json`. Não modificar o controlador, CSS, HTML ou conteúdo de outra área.
