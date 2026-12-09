# Runs the tutor A/B evaluation. The Gemini key is read with hidden input and
# lives only in this process; it is not written to disk or shown on screen.
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
if (-not $env:GEMINI_API_KEY) {
  $secure = Read-Host 'Cole a chave do Gemini (entrada oculta) e tecle Enter' -AsSecureString
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { $env:GEMINI_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr).Trim() }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}
if (-not $env:GEMINI_API_KEY) { Write-Host 'Nenhuma chave informada. Nada foi executado.'; exit 2 }
Write-Host 'Teste rápido (32 dúvidas, só o fluxo novo v3) para validar a chave e o modelo...'
node eval/tutor_eval.mjs --per-subject 8 --variants v3 --concurrency 2 2>&1 | Select-Object -Last 30
$answer = Read-Host 'Rodar a avaliação completa (180 dúvidas: prompt antigo v2 x novo v3 + juiz, cerca de 730 chamadas)? [s/N]'
if ($answer -match '^[sS]') { node eval/tutor_eval.mjs --per-subject 45 --variants v2,v3 --judge --concurrency 3 }
Remove-Item Env:GEMINI_API_KEY
Write-Host 'Concluído. Resultados em review/tutor_eval/.'
