from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List
from io import BytesIO
from app.file_processing.extract_text import extract_uploaded_text
from app.services.report_service import generate_report
from app.validation.validator import validate_report
from app.export.export_report import make_docx, make_pdf

router = APIRouter()

class ExportRequest(BaseModel):
    title: str
    content: str

@router.post("/reports/generate")
async def create_report(
    title: str = Form(...),
    report_type: str = Form("Technical project report"),
    industry: str = Form(""),
    description: str = Form(""),
    audience: str = Form("Technical stakeholders"),
    tone: str = Form("Professional"),
    files: List[UploadFile] = File(default=[]),
):
    if not title.strip():
        raise HTTPException(status_code=400, detail="Report title is required.")
    chunks = []
    if description.strip():
        chunks.append("Project description:\n" + description.strip())
    for upload in files:
        try:
            extracted = await extract_uploaded_text(upload)
            if extracted.strip():
                chunks.append(f"Source file: {upload.filename}\n{extracted}")
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc))
    source_text = "\n\n".join(chunks)
    if not source_text:
        raise HTTPException(status_code=400, detail="Provide project description or upload a supported document.")
    if len(source_text) > 120000:
        source_text = source_text[:120000] + "\n[Source text truncated due to length.]"
    try:
        report = generate_report(
            title=title, report_type=report_type, industry=industry,
            audience=audience, tone=tone, source_text=source_text
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    validation = validate_report(report)
    return {"title": title, "report": report, "validation": validation,
            "source_files": [f.filename for f in files]}

@router.post("/reports/export/docx")
def export_docx(request: ExportRequest):
    data = make_docx(request.title, request.content)
    return StreamingResponse(BytesIO(data), media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": "attachment; filename=reportiq-report.docx"})

@router.post("/reports/export/pdf")
def export_pdf(request: ExportRequest):
    data = make_pdf(request.title, request.content)
    return StreamingResponse(BytesIO(data), media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=reportiq-report.pdf"})
