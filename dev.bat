@echo off
setlocal
cd /d "%~dp0"
title Korslet Kenangan - Dev Server (v0.95)

set "NEED_INSTALL=0"
if not exist "node_modules\" set "NEED_INSTALL=1"
if not exist "node_modules\vite\bin\vite.js" set "NEED_INSTALL=1"
if not exist "node_modules\@fontsource\silkscreen\" set "NEED_INSTALL=1"

if "%NEED_INSTALL%"=="1" (
    echo [INFO] Dependensi belum lengkap, menjalankan instalasi...
    where corepack.cmd >nul 2>nul
    if %errorlevel%==0 (
        call corepack.cmd pnpm install --allow-build=esbuild
    ) else (
        call npm.cmd install
    )
    if errorlevel 1 (
        echo [ERROR] Gagal menginstal dependensi.
        pause
        exit /b 1
    )
)

set "OPEN_ARG=--open"
if /I "%~1"=="gallery" set "OPEN_ARG=--open /?gallery=1"

echo [INFO] Menjalankan Korslet Kenangan (Vite Dev Server)...
echo [INFO] Tips: tambahkan ?gallery=1 di URL (atau jalankan "dev.bat gallery") untuk Galeri Aset.
echo [INFO] Tekan Ctrl+C untuk menghentikan server.
node "node_modules\vite\bin\vite.js" %OPEN_ARG%
if errorlevel 1 (
    echo [ERROR] Server berhenti dengan error.
    pause
    exit /b 1
)
