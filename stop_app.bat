@echo off
title Stop Trust Scorecard
echo Stopping Trust Scorecard backend and frontend processes...

:: Kill processes running on port 8000 and 5173
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173" ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1

echo All Trust Scorecard servers stopped successfully.
timeout /t 2 /nobreak >nul
