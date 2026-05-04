@echo off
echo ========================================
echo   🚀 AI SOCIAL INTELLIGENCE PLATFORM
echo   Complete SaaS-Level Social Media System
echo ========================================
echo.

echo 🔧 Starting Backend Server...
start "Backend Server" cmd /k "cd backend && python manage.py runserver"

echo ⏳ Waiting 3 seconds for backend to initialize...
timeout /t 3 /nobreak >nul

echo 🎨 Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm start"

echo.
echo ========================================
echo   🌟 PLATFORM READY!
echo ========================================
echo.
echo 🌐 Access Points:
echo   • Main App:     http://localhost:3000
echo   • Backend API:  http://localhost:8000/api/
echo   • Admin Panel:  http://localhost:8000/admin/
echo.
echo ✨ CORE FEATURES:
echo   🤖 Real-time AI Content Moderation
echo   📊 Professional Analytics Dashboard  
echo   💬 Social Media Platform with Comments
echo   📈 Bulk Analysis & CSV Processing
echo   🎯 Advanced Risk Scoring & Insights
echo   🔒 Automatic Safety Actions
echo   📱 Modern Responsive SaaS Design
echo.
echo 🎯 KEY PAGES TO EXPLORE:
echo   • Dashboard:     http://localhost:3000/
echo   • Social Feed:   http://localhost:3000/social-feed
echo   • Analytics:     http://localhost:3000/analytics
echo   • Bulk Analysis: http://localhost:3000/bulk-analysis
echo   • History:       http://localhost:3000/history
echo.
echo 🚀 GETTING STARTED:
echo   1. Wait for both servers to fully load
echo   2. Open browser to http://localhost:3000
echo   3. Explore the Social Feed for AI moderation
echo   4. Try the Analytics dashboard for insights
echo   5. Test bulk analysis with test_comments.csv
echo.
echo 📚 Full documentation available in README.md
echo.
echo Press any key to continue...
pause >nul