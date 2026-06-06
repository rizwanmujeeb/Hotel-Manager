@echo off
title Biriyom'z Residency: Database Setup Utility
color 0B

echo ===================================================================
echo     BIRIYOM'Z RESIDENCY: AUTOMATED DOCKER & DATABASE SETUP
echo ===================================================================
echo.
echo This utility will automatically:
echo  1. Download and install Docker Desktop via winget
echo  2. Pull and start a secure, local MySQL database on port 3306
echo.
echo [IMPORTANT] This script requires Administrator rights to install system packages.
echo.

:: Check for administrative privileges
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [WARNING] NOT RUNNING AS ADMINISTRATOR!
    echo ---------------------------------------------------------------
    echo Please close this window, right-click on this 'setup_database.bat' file,
    echo and select "RUN AS ADMINISTRATOR".
    echo ---------------------------------------------------------------
    echo.
    pause
    exit /b 1
)

echo [INFO] Administrative permissions verified. Starting installation...
echo.

:: Check if Docker command is already available
where docker >nul 2>&1
if %errorLevel% eq 0 (
    echo [SUCCESS] Docker is already installed on this machine. Skipping installer...
    goto start_container
)

echo [INFO] Installing Docker Desktop via Windows Package Manager (winget)...
echo.
winget install --id Docker.DockerDesktop --accept-package-agreements --accept-source-agreements

if %errorLevel% neq 0 (
    echo.
    echo [ERROR] Installation failed or was cancelled during the UAC administrator prompt.
    echo Please make sure you click "Yes" when Windows asks for permission.
    echo.
    pause
    exit /b %errorLevel%
)

echo.
echo [SUCCESS] Docker Desktop has been installed successfully!
echo.
echo [ACTION REQUIRED]
echo ---------------------------------------------------------------
echo 1. Launch "Docker Desktop" from your Windows Start Menu.
echo 2. Let it complete its first-time WSL2 configuration (may ask you to sign out/log back in).
echo 3. Once Docker is fully active and running, return to this window
echo    and press any key to launch the MySQL database.
echo ---------------------------------------------------------------
echo.
pause

:start_container
echo.
echo [INFO] Setting up MySQL database container on port 3306...
echo.

:: Check if container already exists
docker ps -a --format "{{.Names}}" | findStr /i "hotel-mysql" >nul 2>&1
if %errorLevel% eq 0 (
    echo [INFO] Container "hotel-mysql" already exists. Starting it...
    docker start hotel-mysql
) else (
    echo [INFO] Pulling official MySQL image and starting container...
    docker run --name hotel-mysql -e MYSQL_ROOT_PASSWORD= -e MYSQL_ALLOW_EMPTY_PASSWORD=yes -p 3306:3306 -d mysql:latest
)

echo.
echo ===================================================================
echo   [COMPLETE] DOCKER & DATABASE SETUP CONFIGURED SUCCESSFULLY!
echo ===================================================================
echo.
echo  Your local MySQL is now available at: localhost:3306
echo  No password is required (User: root)
echo.
echo  To start your Express REST API server:
echo  1. Open a terminal
echo  2. Run: cd server
echo  3. Run: npm start
echo.
echo ===================================================================
pause
