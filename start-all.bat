@echo off
echo Starting SURAKSHA Crime Reporting System...

REM Start Backend Server
start cmd /k "cd /d C:\Users\Raushan\Desktop\AWT Project\online crime reporting system(Backend) && npm start"

REM Start Frontend Server
start cmd /k "cd /d C:\Users\Raushan\Desktop\AWT Project\online crime reporting system (Fronted)\online-crime-reporting-system && npm start"

echo Both servers are starting in separate terminals...
pause
