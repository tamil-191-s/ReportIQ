
from fastapi import UploadFile
from pathlib import Path
from io import BytesIO
from docx import Document
from google import genai
from google.genai import types
from dotenv import load_dotenv
import fitz
import os

load_dotenv()

ALLOWED = {".pdf", ".docx", ".txt"}


def read_scanned_pdf_with_gemini(raw: bytes, filename: str) -> str:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()

    if not api_key:
        raise ValueError("Gemini API key is not configured.")

    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

    client = genai.Client(api_key=api_key)

    prompt = f"""
    Read the attached PDF carefully.

    It may contain handwritten chemistry notes, scanned pages,
    equations, tables, headings and diagrams.

    Transcribe all readable text page by page.
    Preserve headings, formulas, symbols and numerical values.
    Keep the original order of the content.
    Do not invent missing information.
    Mark unclear words as [unclear].

    Document: {filename}
    """

    response = client.models.generate_content(
        model=model,
        contents=[
            types.Part.from_bytes(
                data=raw,
                mime_type="application/pdf"
            ),
            prompt
        ]
    )

    result = (response.text or "").strip()

    if not result:
        raise ValueError("Gemini could not read the PDF content.")

    return result


async def extract_uploaded_text(upload: UploadFile) -> str:
    filename = upload.filename or "uploaded-file"
    suffix = Path(filename).suffix.lower()

    if suffix not in ALLOWED:
        raise ValueError(
            f"Unsupported file type: {filename}. "
            "Use PDF, DOCX or TXT."
        )

    max_mb = int(os.getenv("MAX_UPLOAD_MB", "20"))
    raw = await upload.read()

    if len(raw) > max_mb * 1024 * 1024:
        raise ValueError(
            f"{filename} exceeds the {max_mb} MB upload limit."
        )

    try:
        if suffix == ".txt":
            extracted = raw.decode(
                "utf-8-sig",
                errors="replace"
            )

        elif suffix == ".pdf":
            with fitz.open(stream=raw, filetype="pdf") as pdf:
                extracted = "\n".join(
                    page.get_text("text")
                    for page in pdf
                ).strip()

            # Use Gemini when the PDF contains no selectable text.
            if not extracted:
                extracted = read_scanned_pdf_with_gemini(
                    raw,
                    filename
                )

        else:
            document = Document(BytesIO(raw))
            parts = []

            for paragraph in document.paragraphs:
                if paragraph.text.strip():
                    parts.append(paragraph.text)

            for table in document.tables:
                for row in table.rows:
                    cells = [
                        cell.text.strip()
                        for cell in row.cells
                    ]
                    parts.append(" | ".join(cells))

            extracted = "\n".join(parts).strip()

        if not extracted:
            raise ValueError(
                f"No readable text found in {filename}."
            )

        return extracted

    except Exception as exc:
        raise ValueError(
            f"Could not read {filename}: {exc}"
        ) from exc
