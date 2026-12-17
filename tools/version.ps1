# Lê a versão do app direto de package.json.
# Uso: . "$PSScriptRoot\version.ps1"; $Version = Get-AppVersion $Root
function Get-AppVersion([string]$Root) {
    $pkgPath = Join-Path $Root 'package.json'
    $pkg = Get-Content $pkgPath -Raw | ConvertFrom-Json
    if (-not $pkg.version) { throw "Campo version ausente em $pkgPath" }
    return $pkg.version
}
