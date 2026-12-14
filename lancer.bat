@echo off
rem Lance le backend (port 3000) et le frontend (port 5173) dans deux fenetres
start "Backend - API" cmd /k "cd /d %~dp0backend && npm start"
start "Frontend - React" cmd /k "cd /d %~dp0frontend && npm run dev"
