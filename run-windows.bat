@echo off
chcp 65001 >nul
echo.
echo ============================================
echo    PC Wallpaper Forge - Starting...
echo ============================================
echo.
echo Opening http://localhost:3000 ...
echo.
echo Press Ctrl+C to stop the server
echo ============================================
echo.

:: Check for Bun first
where bun >nul 2>nul
if %errorlevel% equ 0 (
    echo Using Bun...
    bun run dev
) else (
    echo Using npm (Bun not found)...
    call npm run dev
)
