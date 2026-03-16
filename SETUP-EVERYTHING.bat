@echo off
echo ========================================
echo   EMS COMPLETE SETUP HELPER
echo ========================================
echo.

echo This script will help you setup everything!
echo.
echo STEP 1: Database Setup
echo ========================================
echo.
echo 1. Make sure MySQL is running in XAMPP (green status)
echo 2. Open phpMyAdmin: http://localhost/phpmyadmin
echo 3. Click "Import" tab
echo 4. Choose file: database\complete-setup.sql
echo 5. Click "Go" and wait for success
echo.
pause
echo.

echo STEP 2: Checking Backend
echo ========================================
echo.
echo Checking if backend files are ready...
if exist "backend\EMS.API\Properties\launchSettings.json" (
    echo [OK] Development mode configured!
) else (
    echo [ERROR] launchSettings.json not found!
    echo Please make sure all files are in place.
    pause
    exit /b 1
)
echo.

echo STEP 3: Starting Backend
echo ========================================
echo.
echo Opening new terminal for backend...
echo Backend will run on: http://localhost:5000
echo Swagger docs: http://localhost:5000/swagger
echo.
start cmd /k "cd backend\EMS.API && echo Starting Backend... && dotnet run"
echo.
echo Waiting for backend to start...
timeout /t 5 /nobreak >nul
echo.

echo STEP 4: Testing Backend
echo ========================================
echo.
echo Opening Swagger in browser...
start http://localhost:5000/swagger
echo.
echo Check if Swagger page loads!
echo If it loads, backend is working! ✓
echo.
pause
echo.

echo STEP 5: Frontend Setup
echo ========================================
echo.
echo Frontend is already configured to use real backend!
echo (USE_MOCK_DATA = false in client.js)
echo.
echo Opening new terminal for frontend...
start cmd /k "cd frontend && echo Starting Frontend... && npm run dev"
echo.
echo Waiting for frontend to start...
timeout /t 5 /nobreak >nul
echo.

echo STEP 6: Opening Application
echo ========================================
echo.
echo Opening application in browser...
start http://localhost:5173/login
echo.
echo ========================================
echo   SETUP COMPLETE!
echo ========================================
echo.
echo Your EMS application is now running!
echo.
echo Backend: http://localhost:5000
echo Swagger: http://localhost:5000/swagger
echo Frontend: http://localhost:5173
echo.
echo Login Credentials:
echo Email: admin@ems.in
echo Password: admin123
echo.
echo ========================================
echo.
echo Keep both terminal windows open!
echo Press Ctrl+C in each terminal to stop.
echo.
pause
