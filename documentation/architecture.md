# ReportIQ Architecture

```text
React + Vite browser UI
        |
        | HTTP / multipart form
        v
FastAPI backend
  |-- file extraction (PDF / DOCX / TXT)
  |-- Gemini report drafting service
  |-- section-presence validation
  |-- PDF / DOCX export
```

The Gemini API key is read only by the backend from `backend/.env`. Uploaded file bytes are processed in memory. Version 1 has no authentication, database, or report history.
