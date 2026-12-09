# Exatas + Labs para Windows

Aplicativo de computador da plataforma. Funciona sem internet para teoria, laboratórios,
questões, plano e simulados. Só o Tutor IA precisa de internet.

## Instalar

Execute `dist\Exatas + Labs Setup 1.0.0.exe`. O instalador cria atalhos na Área de Trabalho
e no Menu Iniciar. Como o instalador não tem assinatura digital, o Windows pode mostrar
"O Windows protegeu o computador": clique em **Mais informações → Executar assim mesmo**.

## Onde fica o progresso

O progresso fica salvo automaticamente no próprio computador, separado do site. A interface
não tem mais opção de exportar ou importar backup (decisão de 08/12/2026), então o que foi
feito no site não passa para o app, e vice-versa.

## Entrar no Tutor IA

O app usa um **código de 6 dígitos** enviado por e-mail (o link do e-mail abriria o navegador,
não o app). Na aba **Tutor IA** de qualquer lab: digite o e-mail da conta da equipe →
**Enviar código** → digite o código recebido.

Requisitos no Supabase (uma vez só):

- O segredo `ALLOWED_ORIGINS` da função `labs-tutor` precisa incluir `app://exatas`.
- O modelo de e-mail **Magic Link** (Authentication → Emails) precisa mostrar o código:
  inclua `{{ .Token }}` no texto. O link continua funcionando para o site.

## Gerar uma nova versão do app

Depois de reconstruir a plataforma (`py src/build.py` na pasta principal):

```powershell
cd desktop
npm run dist
```

O instalador novo sai em `desktop\dist\`. Instalar por cima mantém o progresso.

Se a pasta do projeto tiver um caminho muito longo, o NSIS falha com
`could not open file ... StdUtils.nsh` (limite de 260 caracteres do Windows).
Nesse caso, gere a partir de uma letra de unidade temporária apontando para a
pasta **acima** de `desktop` (não para a própria `desktop`, que quebra o empacotamento):

```powershell
$here=(Get-Location).Path; subst W: (Split-Path $here -Parent); cd W:\desktop; npm run dist; cd $here; subst W: /D
```

## Segurança

- A página roda isolada: sem acesso ao Node.js nem aos arquivos do computador.
- Só o endereço interno `app://exatas` abre dentro do app. Links da web abrem no navegador.
- Câmera, microfone, localização e notificações ficam bloqueados.
