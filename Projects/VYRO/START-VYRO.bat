@echo off
setlocal
cd /d "%~dp0"
set PORT=3001
set FFMPEG_PATH=C:\ffmpeg\bin\ffmpeg.exe
 echo ======================================
echo VYRO ROOT FIX - PORT 3001
echo Running from: %CD%
echo ======================================
REM Stop only processes listening on port 3001, then launch this folder's server.
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":3001 .*LISTENING"') do (
  echo Stopping previous server PID %%P...
  taskkill /F /PID %%P >nul 2>&1
)
if not exist server.js (
  echo ERROR: server.js missing in this folder. Extract the ZIP and run this BAT inside VYRO-Starter.
  pause
  exit /b 1
)
if not exist public\index.html (
  echo ERROR: public\index.html missing. Project extraction is incomplete.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing required packages...
  call npm install
  if errorlevel 1 goto failed
)
echo Starting the server from this exact folder...
node server.js
if errorlevel 1 goto failed
goto end
:failed
echo.
echo VYRO could not start. Check errors above.
:end
pause
