# Salva a resposta do Gemini para um lote.
# Uso (na pasta pkg_homolog):  .\design\labs3d\salvar_resposta.ps1 1
# Rode o comando PRIMEIRO; depois copie a resposta do Gemini e tecle Enter aqui.
param([Parameter(Mandatory = $true)][int]$Numero)
$mjs = Join-Path $PSScriptRoot 'salvar_resposta.mjs'
$n = '{0:D2}' -f $Numero
Write-Host ""
Write-Host "Lote $n. Agora vá ao Gemini e copie a RESPOSTA dele"
Write-Host "(botão de copiar embaixo da resposta, ou o botão de copiar de um bloco de código)."
while ($true) {
  $r = Read-Host "Depois de copiar, tecle Enter aqui (ou digite S e Enter para sair)"
  if ($r -match '^\s*[sS]') { break }
  $texto = Get-Clipboard -Raw
  if (-not $texto) { Write-Host "A área de transferência está vazia."; continue }
  if ($texto -match 'salvar_resposta\.ps1|copiar_lote\.ps1') {
    Write-Host "O que está copiado é o comando do terminal, não a resposta do Gemini. Copie a resposta e tecle Enter."
    continue
  }
  $tmp = [IO.Path]::GetTempFileName()
  try {
    [IO.File]::WriteAllText($tmp, $texto, (New-Object Text.UTF8Encoding $false))
    node $mjs $Numero $tmp
    $codigo = $LASTEXITCODE
  } finally {
    Remove-Item $tmp -ErrorAction SilentlyContinue
  }
  if ($codigo -eq 0) { break }
  Write-Host ""
  Write-Host "Copie a parte que falta no Gemini e tecle Enter (ou S para sair)."
}
