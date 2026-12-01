@echo off
setlocal
cd /d "%~dp0"
title Korslet Kenangan - Dev Server

if not exist "node_modules\" (
    echo [INFO] Folder node_modules belum ada, menginstal dependensi...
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

echo [INFO] Menjalankan Korslet Kenangan (Vite Dev Server)...
echo [INFO] Tekan Ctrl+C untuk menghentikan server.
node "node_modules\vite\bin\vite.js" --open
if errorlevel 1 (
    echo [ERROR] Server berhenti dengan error.
    pause
    exit /b 1
)
