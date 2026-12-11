# Labs no padrão novo ("Lab-modelo") — decisão do dono, 11/12/2026
> **Prints de referência:** `design/agentes/astra/prints_referencia/` (ver `LEIA.md` de lá). Entregue com print seu × print da referência lado a lado.

O dono quer os nossos Labs no nível das simulações do Astra (ex.: célula 3D: modelo detalhado, rótulo flutuante, régua de
escala, painel de atividade ao lado). **A produção de lotes novos fica pausada** até o Lab-modelo ser aprovado; depois os
lotes 15–43 já nascem no padrão novo e os lotes 01–14 migram aos poucos. Leia `AGENTS.md`, `GUIA_DESIGN.md`,
`REFERENCIA_ASTRA.md` (seção 5, "App aberto") e `design/labs3d/CONTRATO_3D.md`. Ideias e estrutura; nada copiado.

Ordem (11/12): **L1 entra já na onda 1 do design** (é tela). L2–L5 mexem no motor e ficam para depois do design.

## L1 — Tela do Lab aberto · **onda 1 do design (11/12), agente "Design·Lab"** · composição da seção 4 de
`ESPEC_VISUAL_ASTRA.md` ("Lab aberto"), com fidelidade máxima
Donos: `src/telas/lab_aberto.css` e `src/telas/lab_aberto.js` (novos; a A2 inclui a pasta `src/telas/` no build) e, em
`src/platform_observatorio_original.html`, **só a seção da página do Lab**. Não mexa no `build.py`: se um `once(...)` dele
quebrar por causa da sua mudança, descreva a troca no relatório e o agente da A2 aplica. A previsão guiada continua, mas
vira o **primeiro passo do painel lateral**, depois da cena (hoje ela vem antes e empurra a cena para baixo).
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

## L5 — Modelos 3D prontos (GLB) · **liberado pelo dono em 11/12/2026** · começa depois do L3 aprovado
Para formas orgânicas e complexas (célula, órgãos, corpo humano, plantas, animais, equipamentos). Física, química e
matemática continuam procedurais. Donos: `src/lab_modelos3d.js` (novo), `design/labs3d/gerar_vendor_three.mjs` +
`src/vendor_three.js` (regenerado), pasta `modelos3d/` e `design/labs3d/modelos/CREDITOS.md`; a ligação no `build.py`
fica com quem for dono dele no momento.
- **De onde vêm:** modelos de licença **CC0** ou **CC-BY** (com crédito). Proibido: NC (não comercial), ND, "editorial",
  licenças de loja que proíbam redistribuir, e qualquer modelo tirado de outro app ou site (inclusive do Astra).
  **Gerados por IA:** só com aprovação do dono antes de cada geração (custo e termos do serviço).
- **Créditos:** cada modelo em `CREDITOS.md` (nome, autor, link, licença, o que foi alterado) e, se CC-BY, crédito
  visível no Lab ("Modelo: autor · licença").
- **Formato:** GLB otimizado (`@gltf-transform/cli`, MIT), malha com compressão **meshopt** (decodificador MIT embutido no
  pacote; sem Draco nem KTX2, que pedem arquivos extras), texturas WebP ≤ 2048 px. Meta ≤ 3 MB por modelo, teto 8 MB.
- **Carregamento:** `GLTFLoader` (three, MIT) entra no pacote pelo `gerar_vendor_three.mjs`. O modelo só é baixado quando
  o aluno abre o Lab, com progresso visível e cache do navegador. Arquivos em `modelos3d/` ao lado do HTML; hospedagem
  online (Supabase Storage ou outra) é decidida depois com o dono e precisa de aprovação.
- **Sem internet, arquivo aberto do disco ou erro:** aparece a cena procedural do mesmo Lab (ela sempre existe), com aviso
  discreto. Nenhum modelo vai dentro do HTML; continuam exatamente 5 `<script>`.
- `partes` do L2 apontam para nós/malhas do GLB pelo nome; Identificar e Explorar funcionam igual nas duas versões.
- **Piloto:** t_263 (célula) com modelo pronto ao lado da versão procedural do L3, prints lado a lado em
  `design/labs3d/prints_lab_modelo/`, tamanho baixado e FPS no celular. Teste novo: falha no download cai na cena procedural.
