# ReportIQ Backend

Run from this directory:
```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
# Add GEMINI_API_KEY to .env
uvicorn app.main:app --reload --port 8000
```

Endpoints:
- `GET /health`
- `POST /api/reports/generate` (multipart form)
- `POST /api/reports/export/docx`
- `POST /api/reports/export/pdf`

Swagger docs: http://localhost:8000/docs
