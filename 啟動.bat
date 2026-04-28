@echo off
cd /d "%~dp0"
start "" "http://localhost:5173"
set PATH=C:\Program Files\nodejs;%PATH%
npm run dev
pause
