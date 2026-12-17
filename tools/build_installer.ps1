# Compila o instalador EXE do Lumen Player (Inno Setup).
# Pré-requisitos: release\win-unpacked gerado por "npm run pack" e Inno Setup 6/7.
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
. "$PSScriptRoot\version.ps1"
$Version = Get-AppVersion $Root

$App = 'release\win-unpacked\LumenPlayer.exe'
if (-not (Test-Path $App)) {
    throw "Executável não encontrado: $App. Rode 'npm run pack' primeiro."
}

Write-Host '== 1/3 imagens do assistente =='
python tools\make_installer_art.py
if ($LASTEXITCODE -ne 0) { throw 'Falha ao gerar as imagens do instalador' }

Write-Host '== 2/3 localizando o Inno Setup (ISCC.exe) =='
$candidates = @(
    "${env:LOCALAPPDATA}\Programs\Inno Setup 7\ISCC.exe",
    "${env:LOCALAPPDATA}\Programs\Inno Setup 6\ISCC.exe",
    "${env:ProgramFiles(x86)}\Inno Setup 7\ISCC.exe",
    "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe",
    "${env:ProgramFiles}\Inno Setup 7\ISCC.exe",
    "${env:ProgramFiles}\Inno Setup 6\ISCC.exe"
)
$iscc = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $iscc) {
    throw 'ISCC.exe não encontrado. Instale o Inno Setup (winget install JRSoftware.InnoSetup).'
}
Write-Host "ISCC: $iscc"

Write-Host '== 3/3 compilando o instalador =='
& $iscc "/DAppVersion=$Version" 'build\installer.iss'
if ($LASTEXITCODE -ne 0) { throw "ISCC falhou (exit $LASTEXITCODE)" }

$setup = "release\LumenPlayer-Setup-$Version.exe"
if (-not (Test-Path $setup)) { throw "Instalador não gerado: $setup" }
$mb = [math]::Round((Get-Item $setup).Length / 1MB, 1)
Write-Host "OK: $setup ($mb MB)"
