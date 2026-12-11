import os
from dotenv import load_dotenv
from google import genai
from app.ai.prompts import build_report_prompt

load_dotenv()

def generate_report(title, report_type, industry, audience, tone, source_text):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    print("GEMINI_API_KEY detected:", bool(api_key))
    print("GEMINI_API_KEY is placeholder:", api_key == "replace_with_your_key")
    if not api_key or api_key == "replace_with_your_key":
        raise RuntimeError("Gemini API key is not configured. Add GEMINI_API_KEY to backend/.env.")
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    prompt = build_report_prompt(title, report_type, industry, audience, tone, source_text)
    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(model=model, contents=prompt)
        text = (response.text or "").strip()
        if not text:
            raise RuntimeError("Gemini returned an empty response. Please try again.")
        return text
    except Exception as exc:
        raise RuntimeError(f"Gemini request failed: {exc}") from exc
