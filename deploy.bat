@echo off
setlocal
cd /d "%~dp0"

echo [1/2] npm run build
call npm run build
if errorlevel 1 (
  echo Build falhou.
  exit /b 1
)

echo [2/2] firebase deploy
call firebase deploy
if errorlevel 1 (
  echo Deploy falhou.
  exit /b 1
)

echo Ok.
