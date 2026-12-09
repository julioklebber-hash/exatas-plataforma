# Biblioteca de livros (parte C) — onde parou

Atualizado em 2026-12-08, quando as sessões foram pausadas para reiniciar.

Dona de `books/**`: a sessão "fork 1", a de tutor, conteúdo e livros. As outras sessões não editam, não regeram e não importam nada daqui.

## No banco (Supabase), hoje — reimportado em 2026-12-08

- 17 livros e 25.451 trechos, todos do dono, já com os títulos limpos.
- Conferido no banco:
  - nenhum título com fórmula, "Capítulo" embaralhado ou nome do rodapé;
  - nenhum resto do rodapé ou do site de download no corpo;
  - busca de teste OK em matemática, química e física.
- Banco com 102 MB. A tabela tem cerca de 12 mil linhas antigas mortas da troca; o autovacuum reaproveita esse espaço. Limite do plano: 500 MB.

## Limpeza de títulos (já enviada)

`books/chunk.py` faz a limpeza dos títulos:

- Rejeita como título fórmulas, frases, comandos de exercício, referências, ruído de OCR e cabeçalhos repetidos. O texto rejeitado continua no corpo do trecho.
- Tira "Capítulo N" e a numeração de seção.
- Separa o título grudado na primeira frase do texto.
- Um título vale no máximo por 12 páginas.
- Modo `strict` nos livros de OCR, mais as duas regras abaixo, que também valem só para eles:
  - remove o nome do autor que aparece no rodapé, declarado em `footer_names` no `manifest.json`;
  - descarta blocos com menos da metade das palavras reconhecíveis.

Os 17 arquivos `books/work/chunks/*.jsonl` foram regerados às 11:58, depois da última mudança no código.

Varredura antes do envio:

- 25.451 trechos com tema;
- nenhum e-mail, @perfil, CPF ou telefone;
- nenhum resto do nome do rodapé nem do site de download;
- nenhum trecho fora das regras do banco.

## Para reimportar de novo (se o chunk.py mudar)

Na pasta do projeto, o usuário cola a chave secreta no prompt oculto. O script aceita colagem com espaços ou duplicada e pede de novo até 3 vezes:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\books\import_books.ps1 -Owner d4db86ff-12bb-4736-b934-7edf7d6ee958 -Books algebra_elementar,mat_basica_lins,tqm_fundamental,tqm_medio,algebrista,poliedro_mat,apostila_mat_1,apostila_mat_2,fundamentos_fisica_1,poliedro_fis_1,poliedro_fis_2,apostila_fis_1,apostila_fis_2,poliedro_qui,apostila_qui,poliedro_bio_1,poliedro_bio_2
```

- É só escrita de dados: cada livro tem os trechos substituídos (`p_replace`). Não há migração nem deploy.
- A sessão original já confirmou que não está mexendo em `books.mjs`, no formato da citação nem em `lab_search_books`.

Depois da importação, conferir:

- contagem por livro, que deve bater com os `.jsonl` (trechos com tema e corpo com pelo menos 40 caracteres);
- tamanho do banco;
- uma busca de teste com `lab_search_books`.

## Pendências de segurança

- A chave secreta usada na reimportação apareceu em texto aberto numa aba de terminal e deve ser trocada:
  1. atualizar o secret `LABS_SUPABASE_SECRET_KEY` da função;
  2. depois apagar a chave antiga.
- Nunca pedir, mostrar nem usar chaves pelo chat. O usuário cola no terminal.

## Contratos que o redesign não pode quebrar

Registrados em mensagem à fork 2:

- formato da citação de livro (`sectionId` 'livro', `heading` e `sources`);
- limites do `validateOutput`;
- `ALLOWED_ORIGINS`;
- ids de tópico `t_N`, que ligam os trechos dos livros aos assuntos.

## Depois

- Testar uma pergunta real ao tutor no app e ver a citação "Livro pessoal — …".
- Parte B do briefing: passos e explicações mais ricos, terceiro nível de dificuldade.
