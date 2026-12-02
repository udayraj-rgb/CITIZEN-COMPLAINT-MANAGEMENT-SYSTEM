@echo off
title CCMS Portal Launcher
setlocal

set "ROOT_DIR=%~dp0"
set "FRONTEND_DIR=%ROOT_DIR%frontend"

echo ==================================================
echo   Citizen Complaint Management System (CCMS)
echo ==================================================
echo.

if not exist "%FRONTEND_DIR%\node_modules" (
    echo [1/3] Installing frontend dependencies...
    pushd "%FRONTEND_DIR%"
    call npm install
    popd
)

netstat -ano | findstr ":5173 " | findstr "LISTENING" >nul 2>&1
if %errorlevel%==0 (
    echo [2/3] Frontend server is already running on port 5173.
) else (
    echo [2/3] Starting CCMS Frontend server on http://localhost:5173 ...
    start "CCMS Frontend (Vite)" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev -- --port 5173"
    timeout /t 3 /nobreak >nul
)

echo [3/3] Opening http://localhost:5173 in your browser...
start "" "http://localhost:5173"

echo.
echo Done! If your Spring Boot backend is running on port 8081,
echo the portal will connect to it automatically.
timeout /t 2 /nobreak >nul
exit /b 0
