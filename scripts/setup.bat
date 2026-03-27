@echo off
REM ============================================
REM AI Automation Platform - Setup Script (Windows)
REM ============================================

echo.
echo ========================================
echo   AI Automation Platform Setup
echo ========================================
echo.

REM Check prerequisites
echo [1/6] Checking prerequisites...

where docker >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker is not installed. Please install Docker Desktop first.
    exit /b 1
)

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js 18+ first.
    exit /b 1
)

echo [OK] Docker and Node.js found

REM Copy environment file
echo.
echo [2/6] Setting up environment configuration...

if not exist .env (
    copy .env.example .env
    echo [OK] Created .env from .env.example
    echo [!] Please edit .env and add your API keys before starting services
) else (
    echo [OK] .env already exists
)

REM Install backend dependencies
echo.
echo [3/6] Installing backend dependencies...

cd backend
if not exist node_modules (
    call npm install
    echo [OK] Backend dependencies installed
) else (
    echo [OK] Backend dependencies already installed
)
cd ..

REM Build and start Docker services
echo.
echo [4/6] Building Docker images...

docker compose build
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker build failed
    exit /b 1
)
echo [OK] Docker images built

REM Start services
echo.
echo [5/6] Starting services...
docker compose up -d
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to start services
    exit /b 1
)
echo [OK] Services started

REM Wait for services
echo.
echo [6/6] Waiting for services to be healthy...
timeout /t 15 /nobreak >nul

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Services:
echo   n8n:      http://localhost:5678
echo   Backend:  http://localhost:3000
echo   Redis:    localhost:6379
echo.
echo Next steps:
echo   1. Edit .env with your API keys
echo   2. Import workflows from n8n/workflows/
echo   3. Configure Gmail OAuth2 in n8n
echo   4. Set up Notion integration in n8n
echo.
echo Useful commands:
echo   docker compose logs -f        (view logs)
echo   docker compose down           (stop services)
echo   docker compose restart        (restart services)
echo.
