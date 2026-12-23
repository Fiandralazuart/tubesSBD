@echo off
rem Cara pakai: run_test.bat 10   (angka = total pengguna)
setlocal
set JMETER=D:\tools\apache-jmeter-5.6.3\bin\jmeter.bat
cd /d "%~dp0"
if "%~1"=="" (echo Tulis jumlah pengguna, contoh: run_test.bat 10 & exit /b 1)
set /a ADMIN=%1/10
if %ADMIN% LSS 1 set ADMIN=1
set /a PENYEWA=%1-ADMIN
set NAMA=hasil_%1_%RANDOM%
call "%JMETER%" -n -t renthouse.jmx -Jpenyewa=%PENYEWA% -Jadmin=%ADMIN% -Jrampup=30 -Jdurasi=180 -l %NAMA%.jtl -e -o %NAMA%
echo.
echo Selesai. Buka %NAMA%\index.html
