@echo off
REM x402 Micropayment Gateway - Windows Startup Script

echo.
echo ========================================================
echo  Solana x402 Micropayment Gateway - Dev3pack 2026
echo ========================================================
echo.

REM Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js not found. Please install from https://nodejs.org
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
echo [OK] Node.js installed %NODE_VER%

REM Check npm
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: npm not found
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm --version') do set NPM_VER=%%i
echo [OK] npm installed v%NPM_VER%
echo.

REM Start Gateway
echo [INFO] Starting Gateway (port 3001)...
start "x402 Gateway" cmd /k "cd gateway && npm run dev"
echo [OK] Gateway starting (check new window)
timeout /t 3 /nobreak
echo.

REM Start Frontend
echo [INFO] Starting Frontend (port 3000)...
start "x402 Frontend" cmd /k "cd frontend && npm run dev"
echo [OK] Frontend starting (check new window)
echo.

echo ========================================================
echo  Services Starting...
echo ========================================================
echo.
echo   Frontend: http://localhost:3000
echo   Gateway:  http://localhost:3001
echo.
echo Opening browser...
timeout /t 5 /nobreak

REM Try to open browser
start http://localhost:3000

echo.
echo Services are running in separate windows.
echo Press Ctrl+C in each window to stop them.
pause
