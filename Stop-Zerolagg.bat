@echo off
cd /d "%~dp0" || exit /b 1
node stop.mjs || pause

