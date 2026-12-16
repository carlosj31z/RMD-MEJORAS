@echo off
rem Instala el ayudante de PDF de las mejoras RMD para este usuario (sin permisos de administrador):
rem copia rmd-ayudante-pdf.ps1 a %LOCALAPPDATA%\RMD-ayudante-pdf, lo deja arrancando solo al iniciar sesion (oculto) y lo arranca ahora.
setlocal
set "DEST=%LOCALAPPDATA%\RMD-ayudante-pdf"
if not exist "%DEST%" mkdir "%DEST%"
copy /Y "%~dp0rmd-ayudante-pdf.ps1" "%DEST%\rmd-ayudante-pdf.ps1" >nul || (echo No se encontro rmd-ayudante-pdf.ps1 junto a este archivo. & pause & exit /b 1)
> "%DEST%\iniciar.vbs" echo CreateObject("WScript.Shell").Run "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File ""%DEST%\rmd-ayudante-pdf.ps1""", 0, False
copy /Y "%DEST%\iniciar.vbs" "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\RMD-ayudante-pdf.vbs" >nul
wscript.exe "%DEST%\iniciar.vbs"
timeout /t 4 >nul
powershell -NoProfile -Command "try { (Invoke-WebRequest -UseBasicParsing http://127.0.0.1:47321/estado).Content } catch { 'El ayudante no respondio todavia: vuelve a intentar en unos segundos.' }"
echo.
echo Listo. El ayudante de PDF queda activo y arranca solo al iniciar sesion.
pause
