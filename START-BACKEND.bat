@echo off
echo ========================================
echo   EMS BACKEND STARTER
echo ========================================
echo.

echo Checking .NET installation...
dotnet --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] .NET 8 SDK not found!
    echo.
    echo Please install from: https://dotnet.microsoft.com/download/dotnet/8.0
    echo.
    echo After installation:
    echo 1. Restart this terminal
    echo 2. Run this script again
    echo.
    pause
    exit /b 1
)

echo [OK] .NET SDK found!
dotnet --version
echo.

echo Checking if MySQL is running...
netstat -an | find "3306" >nul
if %errorlevel% neq 0 (
    echo [WARNING] MySQL might not be running on port 3306
    echo Please start MySQL in XAMPP Control Panel
    echo.
    echo Press any key to continue anyway...
    pause >nul
)

echo.
echo Navigating to backend folder...
cd backend\EMS.API

echo.
echo Restoring NuGet packages...
dotnet restore
if %errorlevel% neq 0 (
    echo [ERROR] Failed to restore packages!
    pause
    exit /b 1
)

echo.
echo Building project...
dotnet build
if %errorlevel% neq 0 (
    echo [ERROR] Build failed!
    echo Check the error messages above.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   BUILD SUCCESSFUL!
echo ========================================
echo.
echo Backend will run on: http://localhost:5000
echo Swagger docs: http://localhost:5000/swagger
echo.
echo Press Ctrl+C to stop the backend
echo ========================================
echo.

dotnet run
