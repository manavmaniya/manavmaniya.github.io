@echo off
setlocal EnableDelayedExpansion
chcp 65001 >nul 2>&1

title VYRO Creative Studio - One-Click Launcher

set "APP_DIR=%~dp0"
if exist "%APP_DIR%server.js" (
  set "TARGET_DIR=%APP_DIR%"
) else if exist "%APP_DIR%VYRO-Starter\server.js" (
  set "TARGET_DIR=%APP_DIR%VYRO-Starter\"
) else (
  for /r "%APP_DIR%" %%F in (server.js) do (
    if not defined TARGET_DIR (
      set "TARGET_DIR=%%~dpF"
    )
  )
)

if not defined TARGET_DIR (
  echo [ERROR] server.js nahi mila. Kripya ZIP ko extract karke dobara chalayein.
  pause
  exit /b 1
)

cd /d "%TARGET_DIR%"
set "PORT=3001"

echo ==================================================
echo VYRO CREATIVE STUDIO - ONE-CLICK RUN (PORT 3001)
echo Folder: %CD%
echo ==================================================

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js install nahi hai. Kripya Node.js LTS install karein: https://nodejs.org/
  pause
  exit /b 1
)

if not exist "C:\ffmpeg\bin\ffmpeg.exe" (
  for /f "delims=" %%I in ('where ffmpeg 2^>nul') do (
    if not defined FFMPEG_PATH set "FFMPEG_PATH=%%I"
  )
  if not defined FFMPEG_PATH (
    for %%P in (
      "C:\ffmpeg\ffmpeg.exe"
      "C:\Program Files\ffmpeg\bin\ffmpeg.exe"
      "%LocalAppData%\Microsoft\WinGet\Packages\*ffmpeg*\*\bin\ffmpeg.exe"
    ) do (
      for %%M in (%%P) do (
        if exist "%%M" if not defined FFMPEG_PATH set "FFMPEG_PATH=%%M"
      )
    )
  )
) else (
  set "FFMPEG_PATH=C:\ffmpeg\bin\ffmpeg.exe"
)

if defined FFMPEG_PATH (
  echo [OK] FFmpeg: %FFMPEG_PATH%
) else (
  echo [WARN] FFmpeg auto-detect nahi hua. Agar zaroorat ho toh FFmpeg install karein.
)

sc query MongoDB 2>nul | findstr /i "RUNNING" >nul 2>&1
if errorlevel 1 (
  net start MongoDB >nul 2>&1
)

for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":3001 .*LISTENING"') do (
  echo [INFO] Port 3001 par purana process PID %%P band kiya ja raha hai...
  taskkill /F /PID %%P >nul 2>&1
)

if not exist "node_modules" (
  echo [INFO] Packages install ho rahe hain, kripya thoda ruken...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install fail ho gaya.
    pause
    exit /b 1
  )
)

start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3001"
echo [OK] Server start ho raha hai: http://localhost:3001
echo [NOTE] Is terminal window ko band na karein.
echo.
node server.js
if errorlevel 1 (
  echo.
  echo [ERROR] VYRO server band ho gaya ya start nahi ho saka.
  pause
)
endlocal
