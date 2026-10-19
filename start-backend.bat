@echo off
echo ====================================================
echo Starting VS Expense Backend (Spring Boot 3 + Java 25)
echo ====================================================
cd /d "%~dp0backend"
call mvnw.cmd spring-boot:run %*
