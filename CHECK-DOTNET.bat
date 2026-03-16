@echo off
echo ========================================
echo   .NET DIAGNOSTIC TOOL
echo ========================================
echo.

echo Checking if dotnet command is available...
where dotnet >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] dotnet command not found in PATH!
    echo.
    echo Checking if .NET is installed...
    if exist "C:\Program Files\dotnet\dotnet.exe" (
        echo [FOUND] .NET is installed at: C:\Program Files\dotnet
        echo.
        echo [FIX] You need to add .NET to your PATH:
        echo 1. Press Win + R
        echo 2. Type: sysdm.cpl
        echo 3. Click Advanced tab
        echo 4. Click Environment Variables
        echo 5. Edit PATH and add: C:\Program Files\dotnet
        echo 6. Restart terminal
    ) else (
        echo [NOT FOUND] .NET is not installed!
        echo.
        echo Please install .NET 8.0 SDK from:
        echo https://dotnet.microsoft.com/download/dotnet/8.0
    )
    echo.
    pause
    exit /b 1
)

echo [OK] dotnet command found!
echo.

echo Current .NET version:
dotnet --version
echo.

echo Installed SDKs:
dotnet --list-sdks
echo.

echo Installed Runtimes:
dotnet --list-runtimes
echo.

echo ========================================
echo   CHECKING REQUIREMENTS
echo ========================================
echo.

dotnet --list-sdks | find "8.0" >nul
if %errorlevel% equ 0 (
    echo [OK] .NET 8.0 SDK is installed!
    echo.
    echo You can now run the backend:
    echo   cd backend\EMS.API
    echo   dotnet run
) else (
    echo [WARNING] .NET 8.0 SDK is NOT installed!
    echo.
    echo You have these SDKs:
    dotnet --list-sdks
    echo.
    echo But the project needs .NET 8.0 SDK
    echo.
    echo Download from:
    echo https://dotnet.microsoft.com/download/dotnet/8.0
    echo.
    echo After installation, restart terminal and run this script again.
)

echo.
echo ========================================
pause
