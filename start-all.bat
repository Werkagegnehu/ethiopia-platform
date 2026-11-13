@echo off
setlocal enabledelayedexpansion
title Around Ethiopia - Dev Launcher
cls

echo ============================================================
echo   AROUND ETHIOPIA - LOCAL DEVELOPMENT ENVIRONMENT
echo ============================================================
echo.

REM 1. Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not found in your PATH!
    echo Please install Node.js 20+ from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM 2. Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] npm is not found in your PATH!
    echo.
    pause
    exit /b 1
)

REM 3. Check for .env.local file
if not exist ".env.local" (
    echo [SETUP] .env.local not found. Copying from .env.example...
    copy .env.example .env.local >nul
    echo [SETUP] Created .env.local successfully.
    echo.
)

REM 4. Check for node_modules
if not exist "node_modules\" (
    echo [SETUP] node_modules not found. Installing packages...
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo [ERROR] npm install encountered an error.
        pause
        exit /b 1
    )
    echo [SETUP] Dependencies installed successfully.
    echo.
)

REM 5. Open browser in background after short delay
echo [INFO] Opening http://localhost:3000 in your browser...
start "" cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:3000"

echo.
echo ============================================================
echo   Application URL : http://localhost:3000
echo   To stop server  : Press Ctrl+C in this window
echo ============================================================
echo.

REM 6. Launch development server
call npm run dev

pause
