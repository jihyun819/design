@echo off
chcp 65001 > nul
title Lucky Berry Design Preview

echo.
echo ========================================
echo   Lucky Berry Design Preview Server
echo ========================================
echo.

:: .env.local 파일 확인
if not exist ".env.local" (
    echo [설정] .env.local 파일이 없습니다. 생성합니다...
    copy .env.local.example .env.local > nul
    echo [완료] .env.local 파일이 생성되었습니다.
    echo.
)

:: node_modules 확인
if not exist "node_modules" (
    echo [설치] 패키지를 설치합니다. 잠시 기다려주세요...
    echo.
    call npm install
    echo.
    echo [완료] 패키지 설치가 완료되었습니다.
    echo.
)

echo [서버] 개발 서버를 시작합니다...
echo.
echo ----------------------------------------
echo   브라우저에서 http://localhost:3000 접속
echo   종료하려면 Ctrl+C 또는 stop-dev.bat 실행
echo ----------------------------------------
echo.

:: 개발 서버 실행
npm run dev