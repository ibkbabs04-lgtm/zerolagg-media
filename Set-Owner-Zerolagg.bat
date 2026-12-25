@echo off
setlocal
title Zerolagg Media - Set-Owner
cd /d "%~dp0" || goto fail
where node >nul 2>&1 || goto missing
where npm.cmd >nul 2>&1 || goto missing
node -e "if(+process.versions.node.split('.')[0]<24)process.exit(1)" || goto missing
node -e "const p=require('./package.json');for(const n of Object.keys({...p.dependencies,...p.devDependencies}))if(!require('fs').existsSync('node_modules/'+n+'/package.json'))process.exit(1)" >nul 2>&1
if errorlevel 1 (
 echo Installing project dependencies with npm...
 call npm.cmd ci || goto fail
)
powershell.exe -NoProfile -Command "$s=Read-Host 'Choose an owner password of at least 14 characters' -AsSecureString; [Console]::OutputEncoding=[Text.Encoding]::UTF8; $OutputEncoding=[Text.Encoding]::UTF8; [Net.NetworkCredential]::new('', $s).Password | node owner.mjs; exit $LASTEXITCODE" || goto fail
pause
exit /b 0
:missing
echo Install Node.js 24 LTS or newer with npm from https://nodejs.org and try again.
pause
exit /b 1
:fail
echo Zerolagg could not start. Review the error above. Check this folder, internet connection and disk space.
pause
exit /b 1


