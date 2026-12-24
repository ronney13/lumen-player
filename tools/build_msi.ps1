# Gera o instalador MSI do Lumen Player (WiX 4/5).
# Pré-requisitos: release\win-unpacked gerado por "npm run pack",
#                 WiX (wix.exe) e a extensão WixToolset.UI.wixext.
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
. "$PSScriptRoot\version.ps1"
$Version = Get-AppVersion $Root

$App = 'release\win-unpacked\LumenPlayer.exe'
if (-not (Test-Path $App)) {
    throw "Executável não encontrado: $App. Rode 'npm run pack' primeiro."
}
if (-not (Get-Command wix -ErrorAction SilentlyContinue)) {
    throw 'WiX (wix.exe) não encontrado. Instale com: dotnet tool install --global wix'
}

Write-Host '== 1/3 imagens do assistente =='
python tools\make_installer_art.py
if ($LASTEXITCODE -ne 0) { throw 'Falha ao gerar as imagens do instalador' }

Write-Host '== 2/3 extensão de UI do WiX =='
wix extension list -g 2>$null | Out-String | Write-Host
if (-not ((wix extension list -g 2>$null) -match 'WixToolset\.UI\.wixext')) {
    wix extension add -g WixToolset.UI.wixext/5.0.2 2>&1 | Out-String | Write-Host
}

Write-Host '== 3/3 compilando o MSI =='
Push-Location build
try {
    wix build -ext WixToolset.UI.wixext/5.0.2 -d "Version=$Version" installer.wxs `
        -arch x64 -o "..\release\LumenPlayer-Setup-$Version.msi"
    if ($LASTEXITCODE -ne 0) { throw "wix build falhou (exit $LASTEXITCODE)" }
} finally {
    Pop-Location
}

$msi = "release\LumenPlayer-Setup-$Version.msi"
if (-not (Test-Path $msi)) { throw "MSI não gerado: $msi" }
Remove-Item "release\LumenPlayer-Setup-$Version.wixpdb" -Force -ErrorAction SilentlyContinue
$mb = [math]::Round((Get-Item $msi).Length / 1MB, 1)
Write-Host "OK: $msi ($mb MB)"
