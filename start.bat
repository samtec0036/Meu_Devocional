@echo off
echo Iniciando PLX...

cd /d "%~dp0backend"
if not exist node_modules (
    echo Instalando dependencias do backend...
    npm install
)
start "PLX Backend" cmd /k "npm start"

cd /d "%~dp0frontend"
if not exist node_modules (
    echo Instalando dependencias do frontend...
    npm install
)
start "PLX Frontend" cmd /k "npm run dev"

timeout /t 3 /nobreak >nul
start http://localhost:3000

echo PLX iniciado!
echo Backend: http://localhost:3001
echo Frontend: http://localhost:3000
