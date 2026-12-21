@echo off
set PATH=C:\laragon\bin\mysql\mysql-8.0.30-winx64\bin;%PATH%
cd /d "%~dp0..\.."
call npm run %1 >> "database\backup\storage\jalankan.log" 2>&1
