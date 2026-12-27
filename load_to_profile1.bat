@echo off
chcp 65001 >nul
set "EXT_DIR=%~dp0"
set "EXT_DIR=%EXT_DIR:~0,-1%"
echo %EXT_DIR%| clip
echo ============================================================
echo   Beige White Dimmer - Nap vao Chrome Profile 1
echo ============================================================
echo.
echo [1] Da copy duong dan extension vao Clipboard:
echo     %EXT_DIR%
echo.
echo [2] Dang mo thu muc extension va Chrome Profile 1 (chrome://extensions)...
echo     - Bat "Developer mode" (goc tren phai)
echo     - Bam "Load unpacked" roi bam Ctrl+V + Enter (hoac keo tha thu muc vao)
echo.
start "" explorer.exe "%EXT_DIR%"
start "" "chrome.exe" --profile-directory="Profile 1" "chrome://extensions"
start "" "chrome.exe" --profile-directory="Profile 1" "%EXT_DIR%\test_page.html"
echo [OK] Xong!
pause
