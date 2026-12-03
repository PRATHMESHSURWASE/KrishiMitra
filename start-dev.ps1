# Starts KrishiMitra Backend (5000), FastAPI AI Service (8000), and Frontend (5173)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting KrishiMitra FastAPI AI Service on port 8000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\ai-service'; .\.venv\Scripts\uvicorn.exe main:app --host 127.0.0.1 --port 8000"

Write-Host "Starting KrishiMitra Node.js Backend on port 5000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; npm run dev"

Write-Host "Starting KrishiMitra React Frontend on port 5173..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"

Write-Host "All services launched. Open http://localhost:5173 in your browser." -ForegroundColor Yellow
