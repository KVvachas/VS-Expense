@echo off
cd /d "%~dp0"
echo ==========================================================
echo Starting VS Expense Backend (In-Memory H2 Dev Mode)
echo No local PostgreSQL setup required. Preloaded with sample data.
echo A product of VSFreedomSolutions. All rights reserved.
echo ==========================================================
call "%~dp0mvnw.cmd" spring-boot:run "-Dspring-boot.run.profiles=dev"
