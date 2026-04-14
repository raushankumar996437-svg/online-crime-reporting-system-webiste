@echo off
echo ================================================
echo   SURAKSHA - Online Crime Reporting System
echo ================================================
echo.

echo [1/2] Starting Backend Server (Port 5000)...
cd "online crime reporting system(Backend)"

IF NOT EXIST "node_modules" (
    echo Installing backend dependencies...
    npm install
)

start "BACKEND - SURAKSHA" cmd /k "node server.js"
cd ..

timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend (Port 3000)...
cd "online crime reporting system (Fronted)\online-crime-reporting-system"

IF NOT EXIST "node_modules" (
    echo Installing frontend dependencies...
    npm install
)

start "FRONTEND - SURAKSHA" cmd /k "npm start"
cd ..\..

echo.
echo ================================================
echo   Both servers starting...
echo   Backend  : http://localhost:5000
echo   Frontend : http://localhost:3000
echo   Admin    : http://localhost:3000/admin
echo   Register : http://localhost:3000/admin/register
echo ================================================
echo.
pause
