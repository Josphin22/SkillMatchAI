@echo off
setlocal
cd /d "%~dp0backend"

echo ==========================================
echo    SkillMatch AI - Modular Backend
echo ==========================================

:: Check if py or python is installed
set PY_CMD=python
if exist "%USERPROFILE%\AppData\Local\Python\pythoncore-3.14-64\python.exe" (
    set PY_CMD="%USERPROFILE%\AppData\Local\Python\pythoncore-3.14-64\python.exe"
) else (
    py --version >nul 2>&1
    if %errorlevel% equ 0 (
        set PY_CMD=py
    ) else (
        python --version >nul 2>&1
        if %errorlevel% neq 0 (
            echo [ERROR] Python was not found. 
            echo Please install Python from https://www.python.org/
            pause
            exit /b
        )
    )
)

echo [INFO] Using command: %PY_CMD%

:: Create Virtual Environment
if not exist venv (
    echo [1/4] Creating virtual environment...
    %PY_CMD% -m venv venv
)

:: Install Requirements
echo [2/4] Installing dependencies...
venv\Scripts\pip install -r requirements.txt

:: Install spaCy Model
echo [3/4] Downloading NLP model (en_core_web_sm)...
venv\Scripts\python -m spacy download en_core_web_sm

:: Start Server
echo [4/4] Starting SkillMatch AI Intelligence Hub...
echo.
echo Server will run at: http://localhost:5000
echo.
venv\Scripts\python app.py

pause
