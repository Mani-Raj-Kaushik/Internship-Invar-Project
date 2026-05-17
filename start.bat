@echo off
echo =====================================
echo Invar - Real-Time Metrics Platform
echo =====================================
echo.

:: Check if Node.js is installed
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version: 
node -v
echo.

:: Start Backend
echo Installing and starting Backend Server...
cd backend

if not exist "node_modules" (
    echo Installing backend dependencies...
    call npm install
)

echo Starting backend...
start "Invar Backend" cmd /k npm start
echo Backend started on http://localhost:3001
echo.

:: Give backend time to start
timeout /t 3 /nobreak

:: Start Frontend
echo Installing and starting Frontend Server...
cd ..\frontend

if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
)

echo Starting frontend...
start "Invar Frontend" cmd /k npm start
echo Frontend started on http://localhost:3000
echo.

echo =====================================
echo Invar is running!
echo =====================================
echo Backend:  http://localhost:3001
echo Frontend: http://localhost:3000
echo.
echo Open your browser to http://localhost:3000
echo Close the command windows to stop the servers
echo =====================================
echo.

cd ..\

pause
