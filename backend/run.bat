@echo off
cd /d "%~dp0"
echo ====================================================
echo Starting VS Expense Backend (Spring Boot 3 + Java 25)
echo ====================================================
call "%~dp0mvnw.cmd" spring-boot:run %*
