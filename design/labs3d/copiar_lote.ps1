# Copia um lote inteiro para a área de transferência, pronto para colar no Gemini.
# Uso (na pasta pkg_homolog):  .\design\labs3d\copiar_lote.ps1 1
param([Parameter(Mandatory = $true)][int]$Numero)
$n = '{0:D2}' -f $Numero
$arquivo = Get-ChildItem (Join-Path $PSScriptRoot "lotes\lote_${n}_*.md") | Select-Object -First 1
if (-not $arquivo) { Write-Host "Lote $n não encontrado (vão de 01 a 43)."; exit 1 }
Get-Content $arquivo.FullName -Raw -Encoding UTF8 | Set-Clipboard
Write-Host "Copiado: $($arquivo.Name) ($([math]::Round($arquivo.Length / 1KB)) KB)."
Write-Host "Cole tudo (Ctrl+V) numa conversa NOVA do Gemini e envie."
Write-Host "Quando o Gemini responder, rode:  powershell -ExecutionPolicy Bypass -File .\design\labs3d\salvar_resposta.ps1 $Numero"
