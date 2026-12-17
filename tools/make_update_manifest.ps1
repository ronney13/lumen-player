# Gera o manifesto update.json usado pela atualização automática do app.
# Os instaladores já devem ter sido gerados (build_all.ps1).
#
# Exemplo:
#   powershell -ExecutionPolicy Bypass -File tools\make_update_manifest.ps1 `
#       -BaseUrl https://meusite.com/lumen -Notes "Correções e novidades"
#
# Publique o update.json e os instaladores na mesma pasta do servidor.
# Sem -BaseUrl, as URLs ficam relativas (úteis para testes locais).
param(
    [string]$BaseUrl = "",
    [string]$Notes = "",
    [string]$Output = "release\update.json"
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
. "$PSScriptRoot\version.ps1"

$Version = Get-AppVersion $Root
$Exe = "release\LumenPlayer-Setup-$Version.exe"
$Msi = "release\LumenPlayer-Setup-$Version.msi"

function New-InstallerEntry([string]$Path) {
    if (-not (Test-Path $Path)) { return $null }
    $item = Get-Item $Path
    $url = if ($BaseUrl) { "$($BaseUrl.TrimEnd('/'))/$($item.Name)" } else { $item.Name }
    return [ordered]@{
        url    = $url
        size   = $item.Length
        sha256 = (Get-FileHash $Path -Algorithm SHA256).Hash.ToLower()
    }
}

$Installers = [ordered]@{}
$exeEntry = New-InstallerEntry $Exe
if ($exeEntry) { $Installers['exe'] = $exeEntry }
$msiEntry = New-InstallerEntry $Msi
if ($msiEntry) { $Installers['msi'] = $msiEntry }
if ($Installers.Count -eq 0) {
    throw "Nenhum instalador encontrado em release. Rode build_all.ps1 antes."
}

$Manifest = [ordered]@{
    version    = $Version
    notes      = $Notes
    published  = (Get-Date -Format 'yyyy-MM-dd')
    installers = $Installers
}

$Json = $Manifest | ConvertTo-Json -Depth 6
$FullOutput = [System.IO.Path]::GetFullPath($Output)
[System.IO.File]::WriteAllText(
    $FullOutput, $Json, (New-Object System.Text.UTF8Encoding($false)))
Write-Host "OK: $FullOutput"
Get-Content $FullOutput
