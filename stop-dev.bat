@echo off
chcp 65001 > nul

echo.
echo ========================================
echo   Lucky Berry Design Preview 종료
echo ========================================
echo.

:: Node.js 프로세스 종료
echo [종료] Next.js 개발 서버를 종료합니다...

:: 포트 3000을 사용하는 프로세스 찾아서 종료
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    echo [종료] PID %%a 프로세스를 종료합니다...
    taskkill /F /PID %%a > nul 2>&1
)

:: node.exe 프로세스 종료 (백업)
taskkill /F /IM node.exe > nul 2>&1

echo.
echo [완료] 서버가 종료되었습니다.
echo.
pause