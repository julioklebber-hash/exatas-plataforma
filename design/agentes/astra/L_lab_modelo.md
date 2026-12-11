# Labs no padrão novo ("Lab-modelo") — decisão do dono, 11/12/2026

O dono quer os nossos Labs no nível das simulações do Astra (ex.: célula 3D: modelo detalhado, rótulo flutuante, régua de
escala, painel de atividade ao lado). **A produção de lotes novos fica pausada** até o Lab-modelo ser aprovado; depois os
lotes 15–43 já nascem no padrão novo e os lotes 01–14 migram aos poucos. Leia `AGENTS.md`, `GUIA_DESIGN.md`,
`REFERENCIA_ASTRA.md` (seção 5, "App aberto") e `design/labs3d/CONTRATO_3D.md`. Ideias e estrutura; nada copiado.

Começa **depois** da onda 2 do motor (M3, dono de `lab_scene_engine.js`) e da A2 (dona do `build.py`) serem validadas.

## L1 — Tela do Lab aberto · donos: `src/lab_layout.css`, `src/lab_layout.js` (novos) + `src/build.py`
- **Palco grande** à esquerda (≥ 60% da largura no computador), fundo escuro "espacial" contínuo com o tema.
- **Barra de cima:** voltar · ícone + título do Lab · "Matéria · Simulação" · botões "Perguntar ao tutor" (abre o tutor com o
  assunto do Lab) e "Opções".
- **Painel à direita:** seletor do modo (Explorar / Identificar / Desafio), instrução curta do modo, área da atividade,
  botão "Teoria do assunto" e ajuda. **Controles do Lab** (sliders, alternadores) ficam neste painel, no padrão do guia.
- **Rodapé do palco:** "Redefinir visualização" · ação principal do modo (ex.: "Responder") · "Opções".
- **No palco:** rótulo flutuante em pílula no objeto em foco; **régua de escala** no canto ("ampliado ×N" ou "1 cm") quando a
  cena informar escala; dica "arraste para girar" que some após o primeiro toque.
- **Celular:** palco em cima (≥ 55% da altura), painel vira folha que sobe de baixo. Alvos ≥ 44 px.

## L2 — Modos de atividade · dono: `src/lab_scene_engine.js` + proposta de mudança em `CONTRATO_3D.md`
- Extensão **opcional** do contrato (as cenas antigas continuam funcionando sem mudar nada):
  `partes: [{id, nome, sinonimos[], destacar(api)}]` e `escala: {texto}`.
- **Explorar:** tocar numa parte mostra o rótulo e uma frase curta sobre ela.
- **Identificar:** uma parte acende; o aluno escolhe entre 4 nomes (ou digita, aceitando sinônimos e sem acento);
  acerto = +XP via `gamificacao.js`; 10 rodadas com placar **pessoal** (sem ranking).
- **Desafio:** pergunta ligada aos controles ("ajuste a lente para a imagem ficar real e invertida") com verificação.

## L3 — Duas cenas-modelo · donos: as respostas dessas cenas
- **t_213 Geometria molecular** (já existe, refazer): átomos com material físico e brilho de estúdio, ligações lisas,
  partes = átomos/pares de elétrons/ângulos; modos Identificar e Desafio.
- **t_263 Organelas celulares** (nova, comparável à célula do Astra): célula animal e vegetal **procedurais e detalhadas**
  (membrana translúcida, núcleo com nucléolo, mitocôndrias com cristas, retículo, Golgi, cloroplastos, vacúolo), com
  `partes` para todas as organelas e régua de escala.

## L4 — QA · pasta: `design/labs3d/prints_lab_modelo/`
Prints antes/depois (computador e celular), as duas cenas nos 3 modos, validador de todos os lotes aprovados, todos os
testes passando, relatório do que ainda fica abaixo da referência (especialmente o realismo orgânico da célula).

## Decisão pendente do dono (o Claude pergunta): modelos 3D detalhados
Formas orgânicas (célula, órgãos, corpo humano) ficam muito melhores com **modelos 3D prontos** (arquivos GLB) do que com
geometria procedural. Isso pede: fonte dos modelos (gerados por IA paga, ou modelos de licença livre com crédito) e
carregar os modelos sob demanda (hoje tudo cabe num HTML offline; modelos pesados não cabem).
