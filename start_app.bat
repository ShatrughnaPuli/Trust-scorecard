@echo off
title Trust Scorecard Launcher
echo ========================================================
echo   Launching Clickbait ^& Trust Scorecard Application...
echo ========================================================
echo.

:: 1. Start FastAPI Backend in a new window
echo [1/3] Starting FastAPI Backend on http://localhost:8000 ...
start "Trust Scorecard Backend" cmd /k "cd /d %~dp0backend && python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload"

:: Wait 3 seconds for backend to initialize
timeout /t 3 /nobreak >nul

:: 2. Start React Frontend in a new window
echo [2/3] Starting Vite React Frontend on http://localhost:5173 ...
start "Trust Scorecard Frontend" cmd /k "cd /d %~dp0client && npm run dev"

:: Wait 2 seconds for Vite server
timeout /t 2 /nobreak >nul

:: 3. Automatically open Chrome / Default Browser
echo [3/3] Opening Google Chrome to http://localhost:5173 ...
start http://localhost:5173

echo.
echo ========================================================
echo   Application is now running!
echo   - Frontend: http://localhost:5173
echo   - Backend API: http://localhost:8000
echo   - API Docs: http://localhost:8000/docs
echo ========================================================
echo Keep the backend and frontend command windows open while using the app.
echo To stop the app, run stop_app.bat or close the opened terminal windows.
pause
