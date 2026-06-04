$ErrorActionPreference = 'Stop'
$node = 'C:\nvm4w\nodejs\node.exe'
Set-Location -LiteralPath $PSScriptRoot
Add-Content -LiteralPath backend-runtime.log -Value "Starting backend at $(Get-Date -Format o) from $PSScriptRoot"
Add-Content -LiteralPath backend-runtime.log -Value "Node: $node"
& $node dist\main.js *>> backend-runtime.log
