@echo off
echo ========================================
echo   AI GUARDIAN
echo   Digital Interaction Safety Analysis
echo ========================================
echo.

echo Starting Backend Server...
start "Backend - AI Guardian" cmd /k "cd backend && python manage.py runserver"

echo Waiting for backend to start...
timeout /t 4 /nobreak >nul

echo Starting Frontend Server...
start "Frontend - AI Guardian" cmd /k "cd frontend && npm start"

echo.
echo ========================================
echo   SERVERS STARTING...
echo ========================================
echo.
echo   Wait 10-15 seconds then open:
echo.
echo   App:      http://localhost:3000
echo   Login:    http://localhost:3000/auth
echo   API:      http://localhost:8000
echo   Admin:    http://localhost:8000/admin/
echo.
echo ========================================
echo   FIRST TIME? Create your account at:
echo   http://localhost:3000/auth
echo   Choose role: Admin (full access)
echo              or User (post and comment)
echo ========================================
echo.
pause
