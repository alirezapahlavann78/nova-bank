param([switch]$Login, [switch]$List)
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
  if (-not (Test-Path 'node_modules/@playwright/test')) {
    throw 'Run npm ci --prefix tools/local-runtime --workspaces=false from repository root first.'
  }
  if ($Login) { & node login.cjs }
  elseif ($List) { & npx --no-install playwright test --list }
  else { & npx --no-install playwright test }
  if ($LASTEXITCODE -ne 0) { throw "Acceptance command failed (exit $LASTEXITCODE)." }
} finally { Pop-Location }
