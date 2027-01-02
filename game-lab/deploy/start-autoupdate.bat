@echo off
chcp 65001 >nul
cd /d "%~dp0..\.."
node game-lab\deploy\auto-update.mjs
pause
