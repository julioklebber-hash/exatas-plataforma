# A2 — Navegação nova: pílula, botão "+" e barra do tutor · onda 1
> **Prints de referência:** `design/agentes/astra/prints_referencia/` (ver `LEIA.md` de lá). Entregue com print seu × print da referência lado a lado.
Donos: `src/nav_exatas.js` e `src/nav_exatas.css` (novos) e o `src/build.py` (só nesta onda, ninguém mais mexe nele): os
`once(...)` para ligar os arquivos novos e esconder o menu antigo, a troca do tema padrão para **escuro**
(`savedTheme ||= 'dark'`) e a inclusão de `src/fontes_exatas.css` (criado pela A1; inclua só se o arquivo existir). Não mexa em `tema_exatas.css` (é da A1): use só as variáveis dele. Leia `AGENTS.md`, `GUIA_DESIGN.md` e
`PLANO_ASTRA.md` (seção "Arquitetura nova").

0. **Medidas e comportamento exatamente como na seção 3 de `design/agentes/astra/ESPEC_VISUAL_ASTRA.md`**: no computador, **trilho
   lateral de 80 px** (não pílula) com painel de conteúdo de raio 32; no celular, pílula embaixo + "+" de 52 px; nos dois,
   a barra do tutor fixa embaixo.
1. **Destinos** (ícone + nome): **Início, Provas, Aplicativos, Eu**.
   Por enquanto cada destino abre a tela atual mais próxima: Início → Visão geral; Provas → Plano semanal; Aplicativos →
   Laboratórios; Eu → Preferências. As outras abas antigas continuam acessíveis pelo menu "+" e por links internos
   (nada some sem substituto). Ativo destacado como na espec (branco no trilho; pílula interna no celular).
2. **Botão redondo "+"** ao lado da pílula, abrindo uma folha de baixo para cima com grupos (só rótulos e atalhos para o
   que já existe; o que ainda não existe aparece como "Em breve", desabilitado e honesto):
   *Enviar ao tutor* (câmera, fotos, arquivos, questão) · *Plano de estudos* (criar preparação → Plano/Tutor) ·
   *Criar lição* (aula guiada → Teoria, questionário → Questões; flashcards, V/F, lacunas, lousa, aula oral → em breve) ·
   *Teste-se* (simulado escrito → Simulados) · *Aplicativos* (todos os Labs).
3. **Barra "Pergunte ao tutor"** fixa logo acima da pílula, em todas as telas exceto a do próprio Tutor; ao tocar, abre o
   Tutor IA com o campo focado. Substitui o botão flutuante "T".
4. **Esconder o menu no topo** e a barra inferior antiga (5 destinos); manter cabeçalho mínimo com tema, cronômetro e foco.
5. Teclado e leitor de tela: `nav` com rótulo, `aria-current` no ativo, folha do "+" como diálogo com foco preso e `Esc`;
   alvos ≥ 44 px; conteúdo das telas com espaço inferior para não ficar atrás da barra.

6. **Integração (o `build.py` é só seu nesta onda):** inclua, se existirem, `src/fontes_exatas.css` (A1),
   `src/componentes_exatas.css` e `src/icones_exatas.js` (A3), e **tudo o que estiver em `src/telas/`** (`*.css` e `*.js`, em
   ordem alfabética, depois do tema). Crie em `nav_exatas.js` um registro `window.ExatasTelas.registrar(id, {titulo,
   montar})` para as telas novas da onda 2 entrarem sem mexer no `build.py`. Aplique as trocas de `once(...)` que os
   outros agentes pedirem nos relatórios. Ordem do CSS: tema → fontes → componentes → navegação → telas.

Testes: checks que dependem do menu antigo vão quebrar de propósito — adapte para a navegação nova (os mesmos destinos
precisam continuar alcançáveis) e registre em `TESTES_ADAPTADOS.md`; acrescente checks da pílula, do "+" e da barra do tutor.
Build + todos os testes passando. Prints (escuro, celular e computador) com a folha do "+" aberta e fechada em
`design/agentes/design/prints/astra/A2/`.
