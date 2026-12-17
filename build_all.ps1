# Gera tudo: app empacotado + instaladores EXE/MSI + manifesto de atualização.
# Uso:
#   powershell -ExecutionPolicy Bypass -File build_all.ps1
#   powershell -ExecutionPolicy Bypass -File build_all.ps1 `
#       -UpdateBaseUrl https://meusite.com/lumen -UpdateNotes "Novidades"
param(
    [string]$UpdateBaseUrl = "",
    [string]$UpdateNotes = ""
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

Write-Host '== empacotando o app (electron-builder) =='
npm.cmd run pack
if ($LASTEXITCODE -ne 0) { throw 'Falha no empacotamento do app' }

powershell -ExecutionPolicy Bypass -File tools\build_installer.ps1
if ($LASTEXITCODE -ne 0) { throw 'Falha no build do instalador EXE' }

powershell -ExecutionPolicy Bypass -File tools\build_msi.ps1
if ($LASTEXITCODE -ne 0) { throw 'Falha no build do MSI' }

Write-Host ''
Write-Host '== manifesto de atualização =='
& "$PSScriptRoot\tools\make_update_manifest.ps1" `
    -BaseUrl $UpdateBaseUrl -Notes $UpdateNotes
if ($LASTEXITCODE -ne 0) { throw 'Falha ao gerar o update.json' }

Write-Host ''
Write-Host 'Artefatos:'
Get-ChildItem release |
    Where-Object { $_.Name -like 'LumenPlayer*' -or $_.Name -eq 'update.json' } |
    Select-Object Name, @{n = 'MB'; e = { [math]::Round($_.Length / 1MB, 1) } } |
    Format-Table -AutoSize
