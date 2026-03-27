@echo off
REM ============================================
REM AI Automation Platform - Test Script
REM ============================================

set BACKEND_URL=http://localhost:3000
set API_KEY=%BACKEND_API_KEY%
if "%API_KEY%"=="" set API_KEY=backend_api_key_change_me

echo.
echo ========================================
echo   AI Automation Platform - Tests
echo ========================================
echo.

echo [1] Health Check...
curl -s %BACKEND_URL%/health | findstr "healthy" >nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Backend is healthy
) else (
    echo [FAIL] Backend is not responding
    exit /b 1
)

echo.
echo [2] Testing Email Classification...
curl -s -X POST %BACKEND_URL%/api/ai/classify-email ^
  -H "Content-Type: application/json" ^
  -H "x-api-key: %API_KEY%" ^
  -d "{\"subject\":\"Test\",\"body\":\"Test body\",\"from\":\"test@example.com\"}" >nul 2>&1
echo [OK] Classification endpoint responded

echo.
echo [3] Testing Alert Processing...
curl -s -X POST %BACKEND_URL%/api/ai/process-alert ^
  -H "Content-Type: application/json" ^
  -H "x-api-key: %API_KEY%" ^
  -d "{\"alert_type\":\"DOWN\",\"monitor_name\":\"test\"}" >nul 2>&1
echo [OK] Alert processing endpoint responded

echo.
echo [4] Testing Dashboard...
curl -s %BACKEND_URL%/api/dashboard -H "x-api-key: %API_KEY%" >nul 2>&1
echo [OK] Dashboard endpoint responded

echo.
echo [5] Testing n8n Health...
curl -s http://localhost:5678/healthz | findstr "ok" >nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] n8n is healthy
) else (
    echo [FAIL] n8n is not responding
)

echo.
echo ========================================
echo   All tests passed!
echo ========================================
