@echo off
echo Starting ATS Resume Analyzer & Builder System...
echo.

echo Starting Backend Server (Port 5000)...
start "ATS Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"

timeout /t 3 /nobreak > nul

echo Starting Frontend Dev Server (Port 5173)...
start "ATS Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ========================================
echo  ATS Resume System is starting up!
echo ========================================
echo  Frontend: http://localhost:5173
echo  Backend:  http://localhost:5000
echo  API:      http://localhost:5000/api/health
echo ========================================
echo.
echo Make sure MongoDB is running on port 27017
echo Add your OpenAI/Gemini API key to backend/.env
echo.
pause
