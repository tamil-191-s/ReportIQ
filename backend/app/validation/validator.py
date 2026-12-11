import re

REQUIRED = [
    "Executive summary", "Introduction", "Methodology",
    "Results", "Limitations", "Conclusion", "References"
]

def validate_report(report: str):
    lower = report.lower()
    present = [section for section in REQUIRED if section.lower() in lower]
    missing = [section for section in REQUIRED if section not in present]
    total = len(REQUIRED)
    return {
        "total_sections": total,
        "present_count": len(present),
        "missing_sections": missing,
        "completeness": round(len(present) / total * 100),
        "present_sections": present,
        "note": "This checks for section headings only. It does not verify technical accuracy or completeness of the content."
    }
