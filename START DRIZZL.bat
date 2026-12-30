@echo off
title DRIZZL
cd /d "%~dp0"
if not exist "serve.ps1" (
  echo.
  echo   This was opened from inside the zip.
  echo   Right-click the zip, choose Extract All, then run START DRIZZL from the extracted folder.
  echo.
  pause
  exit /b
)
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "serve.ps1"
if errorlevel 1 (
  echo.
  echo   PowerShell could not start the server. Trying Node.js...
  node serve.mjs
)
echo.
echo   The server has stopped. If you see an error above, send it to Claude.
pause
