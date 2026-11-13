# start-all.ps1 — Around Ethiopia One-Click PowerShell Launcher
$Host.UI.RawUI.WindowTitle = "Around Ethiopia - Dev Launcher"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Clear-Host
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "   [*] AROUND ETHIOPIA - LOCAL DEVELOPMENT ENVIRONMENT      " -ForegroundColor Yellow
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Node.js is not installed or not in PATH!" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/"
    Read-Host "Press Enter to exit..."
    exit 1
}

# 2. Check .env.local
if (-not (Test-Path ".env.local")) {
    Write-Host "[SETUP] .env.local not found. Creating from .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env.local"
    Write-Host "[SETUP] .env.local created successfully." -ForegroundColor Green
    Write-Host ""
}

# 3. Check node_modules
if (-not (Test-Path "node_modules")) {
    Write-Host "[SETUP] Dependencies missing. Running npm install..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] npm install failed." -ForegroundColor Red
        Read-Host "Press Enter to exit..."
        exit 1
    }
}

# 4. Open browser after 3 seconds
Start-Job -ScriptBlock {
    Start-Sleep -Seconds 3
    Start-Process "http://localhost:3000"
} | Out-Null

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "   [+] Application URL : http://localhost:3000              " -ForegroundColor Green
Write-Host "   [!] To stop server  : Press Ctrl+C in this window         " -ForegroundColor Yellow
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# 5. Start dev server
npm run dev
