from io import BytesIO
from docx import Document
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
import re

def _safe_title(title):
    return title.strip() or "ReportIQ Report"

def make_docx(title, content):
    doc = Document()
    doc.add_heading(_safe_title(title), 0)
    for line in content.splitlines():
        line = line.strip()
        if not line:
            continue
        if line.startswith("# "):
            doc.add_heading(line[2:], level=1)
        elif line.startswith("## "):
            doc.add_heading(line[3:], level=2)
        elif line.startswith("### "):
            doc.add_heading(line[4:], level=3)
        else:
            doc.add_paragraph(re.sub(r"[*`]", "", line))
    output = BytesIO()
    doc.save(output)
    return output.getvalue()

def make_pdf(title, content):
    output = BytesIO()
    styles = getSampleStyleSheet()
    story = [Paragraph(_safe_title(title), styles["Title"]), Spacer(1, 6*mm)]
    for line in content.splitlines():
        line = line.strip()
        if not line:
            story.append(Spacer(1, 2*mm))
        elif line.startswith("# "):
            story.append(Paragraph(line[2:], styles["Heading1"]))
        elif line.startswith("## "):
            story.append(Paragraph(line[3:], styles["Heading2"]))
        elif line.startswith("### "):
            story.append(Paragraph(line[4:], styles["Heading3"]))
        else:
            safe = (line.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))
            story.append(Paragraph(safe, styles["BodyText"]))
            story.append(Spacer(1, 2*mm))
    SimpleDocTemplate(output, pagesize=A4, rightMargin=18*mm, leftMargin=18*mm,
                      topMargin=18*mm, bottomMargin=18*mm).build(story)
    return output.getvalue()
