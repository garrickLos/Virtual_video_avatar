param(
    [Parameter(Position = 0)][string]$Group,
    [Parameter(Position = 1)][string]$Action
)

if ($Group -ne 'f' -or $Action -ne 'start') {
    Write-Error 'Gebruik vanuit de hoofdmap: .\vra.ps1 f start'
    exit 2
}

$frontendPath = Join-Path $PSScriptRoot 'nexus-avatar'
$nodeModulesPath = Join-Path $frontendPath 'node_modules'
$lockFilePath = Join-Path $frontendPath 'package-lock.json'

if (-not (Test-Path -LiteralPath $frontendPath -PathType Container)) {
    Write-Error "Frontendmap niet gevonden: $frontendPath"
    exit 1
}

if (-not (Test-Path -LiteralPath $lockFilePath -PathType Leaf)) {
    Write-Error "package-lock.json niet gevonden in: $frontendPath"
    exit 1
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Error 'npm niet gevonden. Installeer Node.js en controleer of npm in PATH staat.'
    exit 1
}

$exitCode = 0
Push-Location $frontendPath
try {
    if (-not (Test-Path -LiteralPath $nodeModulesPath -PathType Container)) {
        Write-Host 'Eerste keer opstarten: dependencies installeren met npm ci...'
        & npm ci
        $exitCode = $LASTEXITCODE
    }

    if ($exitCode -eq 0) {
        Write-Host "Frontend starten: $frontendPath"
        & npm run tauri dev
        $exitCode = $LASTEXITCODE
    }
}
finally {
    Pop-Location
}

exit $exitCode
