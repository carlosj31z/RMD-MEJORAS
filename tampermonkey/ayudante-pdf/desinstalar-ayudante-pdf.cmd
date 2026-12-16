@echo off
rem Detiene y quita el ayudante de PDF de las mejoras RMD.
del /Q "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\RMD-ayudante-pdf.vbs" 2>nul
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='powershell.exe'\" | Where-Object { $_.CommandLine -like '*rmd-ayudante-pdf.ps1*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"
rmdir /S /Q "%LOCALAPPDATA%\RMD-ayudante-pdf" 2>nul
echo Ayudante de PDF quitado.
pause
