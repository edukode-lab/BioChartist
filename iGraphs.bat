@echo off
rem Double-click launcher for iGraphs: installs what is missing (Node.js and
rem dependencies), starts the local server and opens the browser.
setlocal
title iGraphs
cd /d "%~dp0rawgraphs-app"

rem If iGraphs is already running, just open it
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 http://127.0.0.1:3000/ | Out-Null; exit 0 } catch { exit 1 }"
if not errorlevel 1 (
  echo iGraphs ya estaba abierto.
  start "" http://127.0.0.1:3000/
  timeout /t 3 >nul
  exit /b 0
)

rem ---------------------------------------------------------------- Node.js
call :findNode
if errorlevel 1 (
  echo Node.js no esta instalado. Instalandolo automaticamente...
  echo Si Windows pide permiso de administrador, aceptalo.
  where winget >nul 2>nul
  if errorlevel 1 goto :noWinget
  winget install --id OpenJS.NodeJS.LTS -e --silent --accept-package-agreements --accept-source-agreements
  call :findNode
  if errorlevel 1 goto :noWinget
  echo Node.js instalado.
  echo.
)

rem ---------------------------------------------------------------- dependencies
rem Reinstall when node_modules is missing or incomplete, or when package.json /
rem package-lock.json changed since the last install (their hash is stored).
set "STAMP=node_modules\.igraphs-deps"
set "HASH="
set "OLD="
for /f "usebackq delims=" %%h in (`powershell -NoProfile -Command "(Get-FileHash package.json).Hash + (Get-FileHash package-lock.json).Hash"`) do set "HASH=%%h"
if exist "%STAMP%" set /p OLD=<"%STAMP%"
set "NEED="
if not exist node_modules\vite\bin\vite.js set NEED=1
if not exist node_modules\@rawgraphs\rawgraphs-core\package.json set NEED=1
if not exist node_modules\@rawgraphs\rawgraphs-charts\package.json set NEED=1
if not "%HASH%"=="%OLD%" set NEED=1
if defined NEED (
  echo Instalando dependencias, puede tardar unos minutos...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo Fallo la instalacion de dependencias. Revisa la conexion a internet e intenta de nuevo.
    pause
    exit /b 1
  )
  rem npm may have rewritten package-lock.json: store the hash after installing
  for /f "usebackq delims=" %%h in (`powershell -NoProfile -Command "(Get-FileHash package.json).Hash + (Get-FileHash package-lock.json).Hash"`) do set "HASH=%%h"
  call :writeStamp
  echo Dependencias listas.
  echo.
)

rem ---------------------------------------------------------------- start
rem Port 3000 taken by an old server listening only on IPv6: stop it
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /r /c:":3000 .*LISTENING"') do taskkill /PID %%p /F >nul 2>nul

echo Iniciando iGraphs en http://127.0.0.1:3000/
echo Deja esta ventana abierta mientras uses la aplicacion. Cierrala para detenerla.
echo.
node node_modules\vite\bin\vite.js --open http://127.0.0.1:3000/
pause
exit /b 0

rem ---------------------------------------------------------------- helpers
:findNode
where node >nul 2>nul && exit /b 0
rem just installed: this window still has the old PATH
if exist "%ProgramFiles%\nodejs\node.exe" (
  set "PATH=%ProgramFiles%\nodejs;%PATH%"
  exit /b 0
)
exit /b 1

:writeStamp
>"%STAMP%" echo %HASH%
exit /b 0

:noWinget
echo.
echo No se pudo instalar Node.js automaticamente.
echo Descargalo de https://nodejs.org (version LTS), instalalo y vuelve a abrir iGraphs.
start "" https://nodejs.org/
pause
exit /b 1
