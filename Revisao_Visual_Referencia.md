# Revisão visual — Exatas + Labs

Versão para a equipe · 07/12/2026

## Direção aplicada

A referência fornecida foi [EnemWiki](https://www.enemwiki.com.br/), incluindo sua [área de questões](https://www.enemwiki.com.br/questoes). Essas duas páginas públicas foram abertas no navegador. O anúncio da página inicial foi fechado para inspecionar o conteúdo. Foram observados navegação horizontal em cápsula, superfícies claras, títulos grandes, cartões arredondados e fundos suaves em azul e lilás. Os tokens e a origem dessa inspeção estão em `review/reference_design_source.json`.

A adaptação mantém o nome Exatas + Labs e as funções da plataforma. Não incorpora marca, fotografias, ilustrações, publicidade, ofertas ou chamadas de cadastro da referência. Os recursos visuais das disciplinas já pertencentes ao projeto foram mantidos.

| Área | Alteração |
| --- | --- |
| Navegação | As onze áreas passam para uma barra horizontal arredondada, com rolagem em telas estreitas. |
| Cabeçalho | Marca, busca, Foco, cronômetro, tema e backup continuam disponíveis. |
| Página inicial | Apresentação clara, recomendação calculada pelo Roteiro, contagens reais e ações para estudar. |
| Questões | Filtros em cartão, enunciados com mais espaço, alternativas arredondadas e resolução legível. |
| Labs | Catálogo e bancadas harmonizados, mantendo desenhos, modelos, parâmetros e controles. |
| Matérias, Roteiro e Plano | Cabeçalhos, módulos e cartões seguem a mesma linguagem. |
| Simulados | Estado vazio dos simulados internos preservado, sem calendário comercial ou oferta fictícia. |

## Cores e temas

O tema claro usa fundo `#f5f7fb`, texto `#131820`, campos `#edf1f6`, bordas `#dde3eb` e ação roxa `#6d28d9`. Cartões usam cantos de 24 px, com ajustes para telas pequenas. O tema escuro tem cores equivalentes. A preferência já salva é respeitada; somente um acesso sem preferência começa em tema claro.

Os menus e os campos numéricos conservam as correções anteriores. Barras, botões, teclado, foco visível, redução de movimento e modo de cores forçadas foram considerados no CSS. Isso não equivale a uma certificação de acessibilidade.

## Comportamento e conteúdo

Os **321 assuntos e 1.047 questões** foram conservados. Na etapa visual, três dos quatro blocos JavaScript foram preservados e o quarto recebeu a nova página inicial. A versão atual acrescenta a biblioteca teórica, o tutor, as novas abas e o suporte de leitura no backup; portanto, não se afirma identidade dos quatro blocos nesta entrega. O registro científico original, o banco canônico de questões e os arquivos anteriores de conteúdo permanecem idênticos à base. A comparação atual está em `review/reference_preservation_validation.json`.

A recomendação inicial usa a mesma política já aplicada no Roteiro. O aluno pode seguir a sugestão ou escolher outro caminho. Abrir a página não cria uma tentativa, horas ou domínio. As contagens vêm do banco real, incluindo questões da equipe importadas pelo mecanismo existente.

## Verificação

O teste dirigido aprovou **9 grupos**: navegação real pelas onze áreas, ações da página inicial, atualização após responder questão, busca, tema salvo, Foco, cronômetro através da navegação e backup. Os testes anteriores de integração e a regressão dos **321 Labs** também passaram. As evidências e os comandos reproduzíveis estão no pacote.

**Limite visual:** foi possível inspecionar a referência pública, mas o HTML local continua sujeito ao bloqueio de renderização já identificado nesta sessão. A aparência final, a rolagem e os popups do sistema precisam ser homologados no navegador da equipe. Nenhum contorno desse bloqueio foi usado. Os testes executam os scripts reais em um DOM determinístico; não produzem capturas da aplicação.

## Arquivos de implementação

- `src/reference_shell.css`: paleta, cabeçalho, navegação e superfícies compartilhadas.
- `src/reference_learning.css`: páginas e componentes de estudo.
- `src/reference_home.css` e `src/reference_home.js`: página inicial e recomendação.
- `tests/check_reference_design.js`: verificações dirigidas dos controles reais.

SHA-256 do HTML entregue: `3102cc4604e93cdddcd858ef8478c6b537550f46f158f112c2153f2c379e3697`.
