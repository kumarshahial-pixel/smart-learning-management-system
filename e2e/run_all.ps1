$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

$aiProc = Start-Process -FilePath "$root\ai-service\venv\Scripts\uvicorn.exe" -ArgumentList "app.main:app --host 127.0.0.1 --port 8005" -WorkingDirectory "$root\ai-service" -PassThru -NoNewWindow
$beProc = Start-Process -FilePath "node" -ArgumentList "server.js" -WorkingDirectory "$root\backend" -PassThru -NoNewWindow
$feProc = Start-Process -FilePath "node" -ArgumentList "node_modules\vite\bin\vite.js --port 5175 --strictPort" -WorkingDirectory "$root\frontend" -PassThru -NoNewWindow

try {
    Write-Host "Waiting for AI Service (8005), Backend (5005), and Frontend (5175)..."
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Seconds 1
        try {
            $ai = Invoke-WebRequest -Uri "http://127.0.0.1:8005/health" -UseBasicParsing -TimeoutSec 2
            $be = Invoke-WebRequest -Uri "http://127.0.0.1:5005/api/health" -UseBasicParsing -TimeoutSec 2
            $fe = Invoke-WebRequest -Uri "http://127.0.0.1:5175/" -UseBasicParsing -TimeoutSec 2
            if ($ai.StatusCode -eq 200 -and $be.StatusCode -eq 200 -and $fe.StatusCode -eq 200) {
                Write-Host "All 3 services are UP!"
                break
            }
        } catch {
            # keep waiting
        }
    }

    Push-Location "$root\e2e"
    node run-e2e-and-screenshots.mjs
    $exitCode = $LASTEXITCODE
    Pop-Location
    if ($exitCode -ne 0) {
        exit $exitCode
    }
}
finally {
    Write-Host "Stopping background servers..."
    if ($aiProc -and !$aiProc.HasExited) { Stop-Process -Id $aiProc.Id -Force -ErrorAction SilentlyContinue }
    if ($beProc -and !$beProc.HasExited) { Stop-Process -Id $beProc.Id -Force -ErrorAction SilentlyContinue }
    if ($feProc -and !$feProc.HasExited) { Stop-Process -Id $feProc.Id -Force -ErrorAction SilentlyContinue }
}
