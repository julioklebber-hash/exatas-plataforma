# Referência de mercado: Astra AI (astra-ai.co/br) — análise de 10/12/2026

Estudo das páginas públicas e do **app por dentro** (conta do dono, só leitura: nada iniciado, enviado ou alterado). **Uso: ideias e padrões.** Não copiar textos, imagens, ícones, ilustrações, marca nem o layout
página por página (direito autoral e confusão de marca). Tudo aqui está descrito com palavras nossas.

## 1. O que eles vendem (o produto)
| Recurso | Como funciona neles | Exatas + Labs hoje | Ideia para nós |
|---|---|---|---|
| Plano até a data da prova | Aluno informa data e meta; plano tema por tema com % de domínio previsto até a data | Plano do tutor por semana | Meta "X% de domínio até a data do ENEM", com contagem regressiva |
| Trilha de domínio | 10 etapas por tema (lição guiada → … → simulado escrito), barra 0–100% | Teoria, Lab, questões e revisão por assunto | Mostrar **% de domínio por assunto** e as etapas como trilha visual |
| Vários formatos de estudo | Flashcards, quiz, verdadeiro ou falso, lacunas, repetição, texto guiado, podcast, chat | Questões + revisão espaçada | Gerar **flashcards, V/F e lacunas** do nosso próprio conteúdo (sem IA paga) |
| Simulados | Escrito cronometrado e **oral** (responde em voz alta), os dois com nota | Aba vazia | Simulado ENEM cronometrado com nota por área (prioridade) |
| Lousa do tutor | O tutor **desenha a resolução passo a passo** (figura, fórmula, destaque) e fala | Tutor em texto | Lousa com nosso motor 2D/SVG: passos animados da resolução — **nosso maior diferencial possível em Exatas** |
| Tutor por voz e foto | Pergunta falando ou fotografando a questão | Tutor em texto | Foto da questão (modelo com visão) e voz: fase futura |
| Vestibulares | Páginas de ENEM e FUVEST por área, questões por tema, 1º tema grátis | Planejado (Etapa C) | Páginas por exame e área, com contagem de questões reais |
| Simulações interativas | **150 apps** (99 simulações, 41 minijogos, 10 ferramentas; Física 45, Matemática 42, Biologia 25, Química 11); modelos 3D detalhados e texturizados | ~65 Labs 3D (200 previstos), ligados aos 321 assuntos, geometria procedural | Em quantidade e realismo eles estão à frente; nosso trunfo é cada Lab ligado ao assunto, à teoria e às questões |
| Jogos de raciocínio | Desafios diários e quebra-cabeças de lógica | Não temos | "Desafio do dia" de Exatas (1 questão rápida com XP) |
| Gamificação | Ofensiva semanal, medalhas, gráfico de minutos por dia | Nível, XP, ofensiva, conquistas, missões | Já temos; acrescentar gráfico de minutos da semana |
| Área dos pais | Painel com tempo de estudo, ofensiva, matérias mais estudadas, conversa sobre o filho | Não temos | Depende de contas e banco (fase com Supabase) |
| Área do professor | Planejar aula, criar prova com rubrica, simulações em sala; 1 ano grátis com e-mail escolar | Não temos | Fase futura; nossos Labs servem para sala de aula |
| Envio de material próprio | Núcleo do produto (anotações, slides, fotos, provas antigas viram plano) | Decidido pelo dono: sem importação | Decisão do dono (manter ou rever) |

## 2. Como eles vendem (página e funil)
- Topo: prova social em números + promessa curta com benefício + 2 botões (começar grátis / assinar).
- Seções em "cartões" grandes, cada uma com 1 ideia, 1 frase de apoio e 1 demonstração animada do produto.
- Garantia de resultado com reembolso; depoimentos curtos com título; vídeos de redes sociais.
- Páginas por público (aluno, pais, professores) e por exame (ENEM, FUVEST).
- Preços (10/12/2026): plano anual R$ 25/mês (R$ 300/ano) e mensal R$ 60/mês; botão "peça a um responsável para pagar".
- Cadastro: 1ª pergunta é o perfil (aluno, pais, professor, outro), com barra de progresso no topo.
- **Para nós:** prova social e garantia só com números e condições **reais** (nada inventado); preço e garantia são decisão
  do dono; páginas por exame entram na Etapa C.

## 3. Como é o visual
- **Tema escuro "espacial"**: fundo quase preto com estrelas, brilho azul-violeta, um orbe luminoso representando o tutor.
- Cartões escuros com cantos bem arredondados (~24 px), borda sutil, botão "+" para expandir.
- Ícones **3D brilhantes** (estilo objeto), um por recurso.
- Botão principal azul-violeta com leve degradê; títulos grandes, sem serifa, peso médio; palavra-chave destacada em
  outra fonte (monoespaçada/pixel).
- Rótulos pequenos em MAIÚSCULAS e monoespaçados acima dos números ("estudantes", "etapa 01").
- Animações ao rolar: trilha de etapas descendo, barra de domínio enchendo, lousa desenhando.

**Comparação com o nosso guia (`GUIA_DESIGN.md`):** batem — cartões grandes, ícones 3D (nós geramos os nossos com o motor),
gamificação, demonstração animada. Diferem — eles usam **tema escuro como padrão** e rótulos em maiúsculas; nós decidimos
tema claro e sem maiúsculas decorativas. Se o dono quiser o clima "espacial" escuro como padrão, é uma mudança de decisão
(seção 2 do guia), não um ajuste de agente.

## 4. O que fazer primeiro (sugestão do validador)
1. **Simulado ENEM** cronometrado com nota por área (a aba existe e está vazia).
2. **% de domínio por assunto** + meta até a data da prova (usa dados que já temos).
3. **Lousa passo a passo** nas resoluções (motor 2D já existe) — diferencial forte em Exatas.
4. **Flashcards, V/F e lacunas** gerados do nosso conteúdo; "desafio do dia".
5. Página de vendas própria + cadastro com perfil e data da prova (quando houver contas no Supabase).

## 5. O app por dentro (visto em 10/12/2026)
- **Navegação:** barra em pílula embaixo com 4 destinos — Início, Provas, Aplicativos, Eu — + botão redondo **"+"** ao lado,
  e uma barra fixa **"Pergunte qualquer coisa ao seu tutor"** logo acima. Mesma estrutura no computador (coluna central).
- **Início:** saudação com o nome, um orbe luminoso grande "Comece aqui" no centro, chips no topo com ofensiva (dias
  seguidos) e meta diária em estrelas; botão "Comprar" no canto.
- **Provas:** cabeçalho com ilustração 3D + "Como funciona" + "Criar nova prova"; "Comece por": seus arquivos, minha escola,
  currículo, provas oficiais (36: ENEM por área, FUVEST, Unicamp, Unesp, UFPR, EsPCEx, Encceja, Saeb…). Cada prova abre um
  painel com instituição, nº de tópicos e de questões, lista numerada de tópicos e "o que você ganha" (plano por IA, aula
  diagnóstica, quizzes e cartões, podcast, prova oral, repetição espaçada, pontos fracos, simulado sem IA) + "Participar".
- **Menu "+":** enviar ao tutor (câmera, fotos, arquivos, questão digitada); criar preparação para prova (recomendado);
  criar lição (aula oral, lousa, questionário, flashcards, V/F, podcast, vídeo); teste-se (simulado escrito, simulado oral);
  apps (feed de quebra-cabeças, todos os apps).
- **Aplicativos:** feed de quebra-cabeças (meta 0/10 por dia), "mais jogado", desafios do dia (+estrelas), placar diário
  (ranking — **não adotar**), destaques com nota e visualizações, novos do mês, contagem por tipo e por matéria, "crie seu app".
- **App aberto (ex.: célula 3D):** cena à esquerda com rótulo flutuante e régua de escala ("ampliado ×820"); painel à
  direita com modo de atividade ("uma parte acende, você digita o nome"), botão Lições, ajuda; topo com "Perguntar ao
  tutor" e "Avaliar"; rodapé com redefinir visualização, ação principal e opções.
- **Eu:** avatar com a inicial, idade e país; convite para adicionar escola; meta diária em minutos com a semana (S T Q Q S S
  D), ofensiva, estrelas da semana, tempo de estudo, aulas concluídas, gráfico dos últimos 3 meses, "todas as estatísticas".
- **Visual:** fundo preto, cartões cinza-escuro muito arredondados, botão principal azul-violeta, ícones 3D brilhantes,
  títulos brancos grandes com uma palavra destacada em fonte monoespaçada, rótulos pequenos em maiúsculas espaçadas sobre
  números.
