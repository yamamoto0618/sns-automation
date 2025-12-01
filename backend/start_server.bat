@echo off
echo Starting SNS Automation Backend Server...
cd /d %~dp0
call venv\Scripts\activate
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
pause

