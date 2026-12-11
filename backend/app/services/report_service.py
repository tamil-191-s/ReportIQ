import os
from dotenv import load_dotenv
from google import genai
from google.genai import types, errors
from app.ai.prompts import build_report_prompt

load_dotenv()


def generate_report(title, report_type, industry, audience, tone, source_text):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()

    if not api_key or api_key == "replace_with_your_key":
        raise RuntimeError(
            "Gemini API key is not configured. "
            "Please check the backend environment settings."
        )

    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

    prompt = build_report_prompt(
        title, report_type, industry, audience, tone, source_text
    )

    try:
        # Configure controlled retries with exponential backoff.
        client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(
                retry_options=types.HttpRetryOptions(
                    attempts=3,
                    initial_delay=1.0,
                    max_delay=8.0,
                    exp_base=2.0,
                    jitter=1.0,
                    http_status_codes=[
                        408, 429, 500, 502, 503, 504
                    ],
                ),
                timeout=120000,
            ),
        )

        response = client.models.generate_content(
            model=model,
            contents=prompt
        )

        generated_text = (response.text or "").strip()

        if not generated_text:
            raise RuntimeError(
                "Gemini returned an empty response. Please try again."
            )

        return generated_text

    except errors.APIError as exc:
        status_code = getattr(exc, "code", None)

        if status_code == 503:
            raise RuntimeError(
                "Gemini is temporarily overloaded. "
                "Please wait a little and try again."
            ) from exc

        if status_code == 429:
            raise RuntimeError(
                "Gemini request limit reached. "
                "Please try again later."
            ) from exc

        raise RuntimeError(
            f"Gemini API error ({status_code}): {exc}"
        ) from exc

    except RuntimeError:
        raise

    except Exception as exc:
        raise RuntimeError(
            f"Unable to generate the report: {exc}"
        ) from exc
