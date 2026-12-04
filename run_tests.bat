@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
    echo Node.js was not found. Install Node.js to run the automated tests.
    pause
    exit /b 1
)
node --test
if errorlevel 1 pause
endlocal
