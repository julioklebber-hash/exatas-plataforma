# Biblioteca teórica dos 321 Labs

Cada arquivo `theory_math.json`, `theory_physics.json` e `theory_chem_bio.json` é um array com um registro por ID canônico. Esta biblioteca se soma ao conteúdo e às questões anteriores; não altera seus IDs nem gabaritos.

## Registro

```json
{
  "topicId": "t_1",
  "title": "Título didático específico",
  "lead": "Apresentação autossuficiente do conceito (pode aproveitar a explicação autoral anterior).",
  "objectives": ["Objetivo específico 1", "Objetivo específico 2"],
  "prerequisites": [],
  "sections": [
    {"id":"conceito", "title":"Título específico", "paragraphs":["Texto autoral substantivo.", "Explicação do porquê."]},
    {"id":"raciocinio", "title":"Título específico", "paragraphs":["Relação, demonstração ou mecanismo explicado."]},
    {"id":"condicoes", "title":"Título específico", "paragraphs":["Condições, restrições, interpretação e limites."]}
  ],
  "glossary": [{"term":"Termo específico", "definition":"Definição precisa."}],
  "relations": [{"expression":"Relação simbólica ou verbal", "meaning":"Interpretação dos termos", "conditions":"Hipóteses e domínio"}],
  "workedExample": {"title":"Exemplo autoral", "statement":"Enunciado", "steps":["Passo 1", "Passo 2"], "conclusion":"Interpretação"},
  "pitfall": {"title":"Erro comum", "text":"Como distinguir os conceitos"},
  "summary": ["Síntese específica 1", "Síntese específica 2", "Síntese específica 3"],
  "connections": [{"topicId":"t_2", "reason":"Relação conceitual real"}],
  "sources": [{"title":"Obra", "pages":"PDF 12–14", "coverage":"Direta | Parcial | Base existente | Ausente", "note":"O que foi de fato consultado e o que a fonte cobre"}]
}
```

## Critérios editoriais

- Texto em português, explicação independente de controles e sliders. As 3 seções devem desenvolver aspectos distintos daquele assunto, com ao menos cerca de 180 palavras novas no conjunto, ajustando a extensão à complexidade. Não preencher com frases genéricas ou apenas a fórmula.
- `lead`, exemplo, erro comum e fontes podem aproveitar o conteúdo autoral já validado, preservando seu sentido. O exemplo é explicação teórica, sem criar nova questão nem novo crédito.
- Usar texto simples com símbolos Unicode; não inserir HTML nem sintaxe LaTeX que exija rede para renderizar.
- Relações matemáticas ou causais devem declarar condições e definir símbolos. `relations` pode ser vazio quando uma equação seria artificial. `prerequisites` e `connections` usam IDs existentes; não referenciar a si próprio.
- Pelo menos dois termos no glossário, dois objetivos, três sínteses, um exemplo com dois passos e três seções substanciais por assunto.
- Os livros embasam explicações autorais; não copiar páginas ou redistribuir PDFs. Indicar lacunas de cobertura honestamente. Não inferir páginas por número de capítulo.
- Revisão e leitura dirigida por livro registradas em `review/theory_<area>_sources.md` e JSON complementar. Separar novas páginas realmente consultadas das referências herdadas.
- Não alterar `src/content_*.json`, currículo, banco de questões ou simuladores nesta tarefa de redação.
- Esta é uma demonstração editorial com cobertura de todos os tópicos, sujeita à revisão da equipe; não equivale à transcrição integral dos livros.
