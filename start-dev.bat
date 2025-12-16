@echo off
echo Starting Finance Intelligence System...
echo.

REM Set Java 17 environment
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.17.10-hotspot
set PATH=%JAVA_HOME%\bin;%PATH%

echo [1/2] Starting Backend Server...
start "Backend Server" cmd /k "set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.17.10-hotspot && set PATH=%JAVA_HOME%\bin;%PATH% && mvn spring-boot:run -Dspring-boot.run.profiles=dev"

timeout /t 15

echo [2/2] Starting Frontend Server...
cd frontend
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo Finance Intelligence System is starting!
echo ========================================
echo Backend:  http://localhost:8080
echo Frontend: http://localhost:5173
echo H2 Console: http://localhost:8080/h2-console
echo ========================================
echo.
echo Press any key to exit this window...
pause >nul
