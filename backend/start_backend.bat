@echo off
echo ================================================================================
echo   STARTING AI TRAVEL PLANNER BACKEND
echo ================================================================================
echo.

cd /d "%~dp0"

echo Checking environment...
if not exist .env (
    echo ERROR: .env file not found!
    echo Please create .env with VERTEX_AGENT_RESOURCE_ID
    pause
    exit /b 1
)

echo Starting server...
echo.
python app_simple.py

pause
