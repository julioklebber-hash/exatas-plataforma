# Envia os trechos dos livros para a biblioteca particular no Supabase.
# A chave secreta (sb_secret_...) é digitada sem aparecer na tela, fica só neste
# processo e é apagada ao final. Não cole a chave no chat nem em arquivos.
param(
  [Parameter(Mandatory = $true)][string]$Owner,
  [Parameter(Mandatory = $true)][string[]]$Books
)
# "powershell -File" passes "a,b,c" as one string: split it here.
$Books = @($Books | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$key = $null
for ($try = 1; $try -le 3 -and -not $key; $try++) {
  $secure = Read-Host -AsSecureString 'Cole a chave secreta do Supabase (sb_secret_...) e aperte Enter'
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { $typed = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
  # Tolerates spaces, invisible characters or the key pasted twice: keeps the first sb_secret_ key.
  $m = [regex]::Match($typed, 'sb_secret_[A-Za-z0-9_\-]+')
  $typed = $null
  if ($m.Success) { $key = $m.Value } else { Write-Host 'Não reconheci uma chave sb_secret_... nessa colagem. Tente de novo (clique com o botão direito para colar).' }
}
if (-not $key) { Write-Host 'Nada foi enviado.'; exit 2 }
try {
  $env:LABS_SUPABASE_SECRET_KEY = $key
  node (Join-Path $PSScriptRoot 'import_books.mjs') --owner $Owner @Books
} finally {
  $key = $null
  Remove-Item Env:LABS_SUPABASE_SECRET_KEY -ErrorAction SilentlyContinue
}
