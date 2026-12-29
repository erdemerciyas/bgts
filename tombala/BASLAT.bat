@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 24 gerekli. https://nodejs.org & pause & exit /b 1)
node -e "process.exit(Number(process.versions.node.split('.')[0])>=24?0:1)" || (echo Node.js 24 veya ustu gerekli. & pause & exit /b 1)
if not exist node_modules\three\build\three.module.js (
  call npm.cmd ci --omit=dev --ignore-scripts
  if errorlevel 1 (pause & exit /b 1)
)
node --env-file-if-exists=.env server.js --open
pause
