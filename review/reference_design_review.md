# Revisão técnica do redesenho inspirado no EnemWiki

## Base e limite

Revisão de código sobre a plataforma de entrada com SHA-256 `6cf05d2fc82fdcd3c73d8edb39ff4be0812e94a2b78d0578532c1851bb4bea21`. A direção visual foi observada pelo agente principal no site público de referência. Esta nota não constitui comparação visual do HTML local, cuja renderização está bloqueada nesta sessão.

## Contratos que a apresentação precisa preservar

| Elemento | Contrato atual |
| --- | --- |
| `mainTabs` | `renderTabs` recria as onze ações com `data-tab` e registra seus listeners a cada renderização. Manter os valores canônicos das abas. |
| `lxCurrentPage` e `lxHeaderGoal` | `enhanceUI` escreve nesses nós sem encadeamento opcional. Podem ser visualmente ocultos, mas não removidos sem adaptar a função. |
| `globalSearchInput` e `globalSearchResults` | Busca global e atalho Ctrl/Cmd+D usam IDs fixos. Manter um único exemplar e permitir que o popup ultrapasse o cabeçalho. |
| `headerProvaAlvo` | Alteração explícita grava o objetivo e refaz a tela. A apresentação não deve selecionar outro objetivo automaticamente. |
| `btnToggleTimer`, `timerWidget` e seus campos | O cronômetro permanece fora de `appMain` para sobreviver à navegação. Não mover para a região recriada a cada aba. |
| `btnToggleTheme` e `themeIcon` | A alternância adiciona/remove `html.dark` e grava uma preferência separada do progresso. |
| `btnExportJSON`, `btnImportJSON`, `inputImportJSON`, `btnExportCSV` | Listeners são registrados na inicialização. Não clonar/substituir esses elementos depois disso. |
| `.lx-statline` e `.lx-history` | A versão atual e seus testes exibem atividade real sem inventar horas. Um hero redesenhado deve conservar esse significado. |

## Navegação horizontal

O DOM já separa o cabeçalho `.lx-header` da navegação `nav#mainTabs`. Uma mudança exclusivamente de CSS pode converter a barra lateral em navegação horizontal. A marca duplicada `.lx-brand`, os rótulos de grupo, o divisor e o rodapé lateral podem ser ocultos; a marca `.lx-header-logo` passa a ficar visível.

É necessário neutralizar os offsets antigos de `body`, a posição fixa e largura do `mainTabs`, incluindo os breakpoints existentes. Onze ações devem continuar acessíveis em telas pequenas, por rolagem horizontal ou outra composição explícita. Evitar `overflow:hidden` no cabeçalho, pois a busca e o menu de backup saem de seus limites.

Há duas declarações de `renderTabs`, `renderPainel` e outras funções visuais no HTML de origem. A declaração final, na seção `EXATAS + LABS — visual language and integrated study workspace`, é a efetiva. Um ajuste no primeiro bloco não produz o resultado esperado.

## Conteúdo e estados

O novo visual deve aproveitar tipografia, espaços, superfícies e navegação da referência. Marca, chamadas de cadastro, divulgação, provas e indicadores da referência não são conteúdo da plataforma. Não importar alegações, totais ou funcionalidades não implementadas.

Nos Labs, preservar a distinção entre gráficos científicos e elementos de decoração. Nas Questões, manter opção escolhida, correta, errada, desabilitada e feedback diferenciáveis por texto e estilo. Nos temas claro e escuro, conservar campos numéricos, opções abertas, barras de ajuste e foco visível. As páginas Simulados e Roteiro mantêm seus estados atuais de disponibilidade e recomendação.

## Verificação indicada

Além do gate de pacote já existente, a revisão final deve exercitar por clique as onze ações reais do menu e as novas ações do hero. Conferir `aria-current`, `appMain.dataset.view`, busca global, tema, abertura/pausa do cronômetro e exportação do backup. O conjunto existente já cobre banco de questões, persistência, importação e 321 Labs; não há necessidade de duplicar testes científicos para este redesenho.

Capturas, transbordamento real em viewport, contraste efetivo e aparência dos controles nativos continuam dependentes de homologação visual em ambiente autorizado.

## Resultado da integração

O smoke dirigido em `tests/check_reference_design.js` foi executado sobre o HTML de SHA-256 `6e9e32fc37ec2dbca8229db3936a3ac8145dc1c41c11ebfe8078c6fc7af71142`: **9 de 9 grupos aprovados, sem erros de console**. As evidências estão em `review/reference_design_validation.json`.

Foram exercitados os onze botões reais de navegação e a indicação única de página ativa; as ações do hero para Roteiro, catálogo de Labs, banco e laboratório sugerido; a atualização após responder uma questão; busca e atalho; preferência de tema em recarga; seleção explícita de Foco; cronômetro através da navegação; exportação JSON/CSV e importação de respostas com anotações.

O cronômetro registrou exatamente 75 segundos em um único assunto após a ação explícita de finalizar, sem gerar exercícios. Abrir o hero e suas sugestões não concedeu horas, créditos de questões ou domínio. Os modos claro e escuro salvos permaneceram preservados. A validação usou os scripts efetivamente incorporados e um DOM determinístico; não houve avaliação de pixels ou acessibilidade por navegador.
