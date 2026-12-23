@echo off
rem Menjalankan tes 10, 25, 50, 100 pengguna berurutan
cd /d "%~dp0"
for %%N in (10 25 50 100) do call run_test.bat %%N
echo Semua tes selesai.
