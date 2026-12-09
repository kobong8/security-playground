$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    npm.cmd run dev
    if ($LASTEXITCODE -ne 0) { throw "Vite exited with code $LASTEXITCODE." }
} finally {
    Pop-Location
}
