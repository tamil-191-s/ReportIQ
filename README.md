# ReportIQ — Full Project

ReportIQ is a guest-access technical reporting workspace. The current prototype includes:
- React + Vite frontend styled from the supplied ReportIQ design screenshots.
- FastAPI backend.
- PDF, DOCX and TXT text extraction.
- Gemini-based report draft generation.
- Basic section-presence validation.
- DOCX and PDF export.
- Workflow simulator with explicitly illustrative estimates.

## Requirements
- Node.js and npm
- Python 3.10+
- A Gemini API key

## 1. Frontend setup
Open a terminal in `frontend`:

```powershell
npm install
npm run dev
```

Frontend: http://localhost:5173

## 2. Backend setup
Open a second terminal in `backend`:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `backend/.env` and replace `GEMINI_API_KEY` with your own key. Never put the key in frontend files or commit `.env`.

Start the API:

```powershell
uvicorn app.main:app --reload --port 8000
```

API health: http://localhost:8000/health
API docs: http://localhost:8000/docs

## Demo flow
1. Open the frontend.
2. Choose Create Report and enter title/details.
3. Open Upload Documents and select PDF, DOCX or TXT files (or use the description field).
4. Choose AI Report Generation and click Generate report with Gemini.
5. Review the validation page and edit the report preview.
6. Export as PDF or DOCX.

## Important limitations
- This is a prototype, not a production-ready service.
- Validation checks whether common section headings appear; it does not verify technical correctness.
- PDF text extraction does not perform OCR on scanned/image-only PDFs.
- Handwriting recognition and student notes are future scope, not part of this version.
- Workflow simulator figures are illustrative assumptions, not measured product performance.
- No sign-in, database, report history, or cloud file storage is included.
- Uploaded files are processed in memory and are not intentionally saved to disk.
- Use only files you have permission to process. Avoid sensitive personal information.
