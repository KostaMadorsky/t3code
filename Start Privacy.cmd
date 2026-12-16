@echo off
setlocal
cd /d "%~dp0"
if exist "..\t3-build\node_modules\node-win-x64\bin\node.exe" set "PATH=%~dp0..\t3-build\node_modules\node-win-x64\bin;%PATH%"
set "ELECTRON_RUN_AS_NODE="
set "VITE_DEV_SERVER_URL="
set "T3CODE_HOME=%USERPROFILE%\.t3-privacy"
set "DO_NOT_TRACK=1"
set "T3CODE_TELEMETRY_ENABLED=false"
set "OTEL_SDK_DISABLED=true"
if not exist "apps\desktop\dist-electron\main.cjs" goto :build
if not exist "apps\server\dist\bin.mjs" goto :build
if not exist "apps\desktop\node_modules\electron\dist\electron.exe" goto :build
cd apps\desktop
start "" "node_modules\electron\dist\electron.exe" "dist-electron\main.cjs"
exit /b
:build
echo Follow README.md to build the app and install Electron first.
pause
exit /b 1
