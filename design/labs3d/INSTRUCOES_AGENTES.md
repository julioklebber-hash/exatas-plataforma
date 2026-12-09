# Instruções para os agentes de IA: cenas 3D dos Labs

Você vai criar as simulações 3D dos Labs (Física, Química e Biologia) da plataforma Exatas.
São 200 assuntos divididos em 43 lotes. Você trabalha como parte de uma equipe:
o seu trabalho será revisado pelo Claude (revisor e orientador) antes de entrar na plataforma.

## 1. O que já existe (NÃO recrie)

- **Motor 3D pronto**: `src/lab_scene_engine.js` (Three.js embutido em `src/vendor_three.js`).
  NÃO crie outro motor, NÃO adicione bibliotecas, NÃO mude o motor.
- **Kits por matéria prontos**: `src/lab_scene_kits3d.js`, entregue às cenas como `api.kit`
  (`kit.geral`, `kit.fis`, `kit.qui`, `kit.bio`): rampa, mola, pêndulo, campo elétrico, lentes,
  espelhos, ondas, órbitas, moléculas, VSEPR, orbitais, cristais, célula, mitocôndria, DNA,
  mitose/meiose, neurônio, vírus etc. **Use os kits sempre que existir a peça.**
- **Contrato**: `design/labs3d/CONTRATO_3D.md`. É a regra. Leia inteiro antes de começar
  (em especial a seção 2.1, que lista os kits e traz um exemplo completo).
- **Lotes**: `design/labs3d/lotes/lote_NN_*.md` trazem os dados de cada assunto
  (controles do lab, fórmulas, o que a cena deve mostrar).
- **Validador automático**: `design/labs3d/validar_cenas.mjs`.
- **Vitrine visual**: `design/labs3d/vitrine.html` (abre cada cena no navegador).

## 2. Situação dos lotes

| Lotes | Situação |
|---|---|
| 01, 02, 03 | Prontos e aprovados. Não refaça. |
| 04 | `respostas/lote_04.js` existe; falta só `respostas/lote_04.json`. |
| 05 a 43 | A fazer. |

Refaça também as cenas atuais com defeito: **t_209, t_210, t_213** (leem parâmetros que o lab
não tem mais e mostram NaN/erro) e **t_262** (passa de 400 objetos). Faça cada uma no lote
em que o assunto aparece.

## 3. O que entregar por lote

Dois arquivos, com o número do lote em dois dígitos:

1. `design/labs3d/respostas/lote_NN.js`: as cenas, no formato do contrato
   (`window.EXATAS_SCENES3D['t_xxx'] = { title, distance, yaw, pitch, build(api) { ... } }`).
2. `design/labs3d/respostas/lote_NN.json`: o texto didático de cada assunto, no formato da
   seção 5 do contrato.

Todos os assuntos do lote precisam estar nos dois arquivos.

## 4. Regras obrigatórias

1. Cada cena reage aos controles do lab (`p.chave`) e ao resultado (`r`). Mudar um controle
   tem que mudar a cena.
2. Nada de `setTimeout`, `setInterval`, `requestAnimationFrame`, `fetch`, `eval`, `import`,
   DOM ou rede. Animação só com `kit.anima(...)` / `api.tick`.
3. No máximo 400 objetos por cena. Para muitos itens iguais use `kit.instancias`.
4. Rótulos sem `NaN`, `undefined` ou `null`; use `kit.fmt` e `kit.clamp`.
5. Texto em português do Brasil, original e correto para o ensino médio/vestibular.
   Não copie textos de livros ou sites (OpenStax, LibreTexts, Wikipédia etc.).
6. Respeite `api.reduceMotion` (o kit já faz isso se você usar `kit.anima`).

## 5. Como validar (obrigatório antes de entregar)

Na pasta raiz do projeto:

```
node design/labs3d/validar_cenas.mjs --lotes NN --detalhes
```

Só entregue com **"✓ aprovado"** e sem erros. Corrija os avisos de controle que não muda a
cena sempre que fizer sentido. Depois confira visualmente com um servidor local na raiz
(por exemplo `py -m http.server 8765`):

```
http://127.0.0.1:8765/design/labs3d/vitrine.html?lote=NN
```

Ao terminar, rode também os testes: `node tests/check_lab_scenes.js` e
`node tests/check_lab_kits3d.js`.

## 6. Como trabalhar no repositório

- Trabalhe num **branch próprio** (ex.: `labs3d/lote-05`) e abra um **Pull Request**.
  Nunca faça commit direto no `main`.
- Um lote por PR (ou poucos lotes por PR), com a saída do validador na descrição.
- Mexa só em `design/labs3d/respostas/`. Se achar um defeito num kit ou no motor,
  **não corrija**: descreva no PR para o revisor decidir.
- Não altere `Exatas_Labs_Questoes_Integradas.html` nem `src/` (a integração é feita
  depois da revisão).

## 7. Proibido

- **Não escreva no Supabase nem em banco de dados** (nada de migração, insert, update,
  delete, edge function ou secret). A etapa do banco vem depois, com backup e aprovação do dono.
- **Nunca** coloque chaves, tokens ou segredos (Gemini, OpenAI, Supabase etc.) em código,
  commit, log, PR ou prompt.
- Não instale dependências nem mude a configuração do projeto.

## 8. Ordem sugerida

1. Ler `CONTRATO_3D.md` e ver 3 cenas aprovadas em `respostas/lote_01.js` como modelo.
2. Fazer `respostas/lote_04.json`.
3. Seguir do lote 05 ao 43, validando cada um antes do próximo.
4. Ao fim de cada lote: validador aprovado, testes verdes, PR aberto com o resumo.
