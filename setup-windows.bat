@echo off
chcp 65001 >nul
echo.
echo ============================================
echo    PC Wallpaper Forge - Setup Script
echo ============================================
echo.

:: Check for Bun (preferred)
where bun >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] Bun found!
    bun --version
    echo.
    goto :use_bun
)

:: Check for Node.js as fallback
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Neither Bun nor Node.js is installed!
    echo.
    echo Please install one of the following:
    echo   - Bun (recommended): https://bun.sh
    echo   - Node.js: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [INFO] Bun not found, using Node.js/npm
echo [OK] Node.js version:
node --version
echo [OK] npm version:
npm --version
echo.
goto :use_npm

:use_bun
echo [1/4] Installing dependencies with Bun...
bun install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies!
    pause
    exit /b 1
)
echo [OK] Dependencies installed!
echo.

echo [2/4] Generating Prisma client...
bunx prisma generate
if %errorlevel% neq 0 (
    echo [ERROR] Failed to generate Prisma client!
    pause
    exit /b 1
)
echo [OK] Prisma client generated!
echo.

echo [3/4] Setting up database...
bunx prisma db push
if %errorlevel% neq 0 (
    echo [ERROR] Failed to setup database!
    pause
    exit /b 1
)
echo [OK] Database schema applied!
echo.

echo [4/4] Seeding initial data...
bun run db:seed
if %errorlevel% neq 0 (
    echo [WARNING] Seeding may have partial errors (data might already exist)
)
echo [OK] Initial data seeded!
echo.
goto :done

:use_npm
echo [1/4] Installing dependencies with npm...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies!
    pause
    exit /b 1
)
echo [OK] Dependencies installed!
echo.

echo [2/4] Generating Prisma client...
call npx prisma generate
if %errorlevel% neq 0 (
    echo [ERROR] Failed to generate Prisma client!
    pause
    exit /b 1
)
echo [OK] Prisma client generated!
echo.

echo [3/4] Setting up database...
call npx prisma db push
if %errorlevel% neq 0 (
    echo [ERROR] Failed to setup database!
    pause
    exit /b 1
)
echo [OK] Database schema applied!
echo.

echo [4/4] Seeding initial data...
call npx tsx prisma/seed.ts
if %errorlevel% neq 0 (
    echo [WARNING] Seeding may have partial errors (data might already exist)
)
echo [OK] Initial data seeded!
echo.
goto :done

:done
echo ============================================
echo    Setup Complete!
echo ============================================
echo.
echo Admin credentials:
echo   Username: WPadmin
echo   Password: mi230991MI+-
echo.
echo To start the development server:
echo   bun run dev    (if using Bun)
echo   npm run dev    (if using npm)
echo.
echo Then open: http://localhost:3000
echo ============================================
echo.
pause
