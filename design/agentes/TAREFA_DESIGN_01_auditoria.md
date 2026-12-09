# Tarefa Design 01 — auditoria visual da plataforma (sem mudar código)

Agente: **Antigravity · "Design"**. Leia antes `AGENTS.md`.
Objetivo: preparar o redesign da plataforma. Nesta tarefa você **só observa e escreve**; não altere nenhum arquivo de `src/`.

## 1. Abra a plataforma
- Abra `Exatas_Labs_Questoes_Integradas.html` (raiz da pasta) no navegador embutido. É um arquivo local, sem servidor.
- Telas a visitar (menu lateral): Visão geral, Plano semanal, Tutor IA, Física (um universo), Laboratórios
  (catálogo e um Lab aberto, com a aba 3D), Questões (banco, uma questão respondida errada), Simulados,
  Roteiro de estudos, Preferências.
- Veja cada tela em **3 situações**: tema escuro, tema claro (botão do sol no topo) e largura de celular (~390 px).

## 2. Guarde os prints
- Salve em `design/agentes/design/prints/` com nomes como `visao-geral_escuro.png`, `questoes_claro_celular.png`.

## 3. Escreva `design/agentes/design/AUDITORIA_01.md`
Para **cada tela**, no máximo 6 tópicos curtos:
- Hierarquia: o que deveria chamar mais atenção e não chama (e o contrário).
- Espaçamento e alinhamento: margens desiguais, blocos apertados, colunas desalinhadas.
- Contraste e legibilidade: textos pequenos ou apagados (cite a cor quando der), nos dois temas.
- Componentes inconsistentes: botões, cartões, chips ou títulos com estilos diferentes para a mesma função.
- Celular: o que quebra, corta ou fica pequeno demais para tocar.

Depois, uma seção **"Sistema de design atual"**:
- Liste as variáveis de cor, fonte e espaçamento que existem nos `src/*.css` (`--lx-*`, `--np-*`, `--v-*` e outras),
  marcando as repetidas ou quase iguais.

E uma seção **"Proposta"** com no máximo 1 página:
- Paleta (cores base, superfície, texto, destaque, sucesso/erro), escala de fontes (5–6 tamanhos), escala de espaçamentos,
  raio de borda e sombra; 3 componentes que mais precisam ser unificados; as 5 mudanças de maior impacto, em ordem.

## Regras
- Não altere `src/`, testes, o HTML gerado nem nada fora de `design/agentes/design/`.
- Não copie código, CSS, ícones ou textos de outros projetos; ideias próprias.
- Peça confirmação antes de rodar comandos no terminal (esta tarefa não precisa de nenhum).
- Ao terminar, liste os arquivos criados e cole o resumo das "5 mudanças de maior impacto".
