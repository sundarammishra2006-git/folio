import json
import os
import re
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from openai import OpenAI, OpenAIError
from pydantic import BaseModel
from pypdf.errors import PdfReadError

from resume_analyzer import analyze_resume, extract_pdf_text


app = FastAPI(title="Resume Improvement API")
MAX_PDF_SIZE = 4 * 1024 * 1024
FRONTEND_DIST = Path(__file__).parent / "frontend" / "dist"


class SuggestionRequest(BaseModel):
    resume_text: str
    target_role: str = ""


def _validate_suggestions(content):
    content = re.sub(r"^\s*```(?:json)?\s*|\s*```\s*$", "", content)
    suggestions = json.loads(content)
    if not isinstance(suggestions, dict):
        raise ValueError("The model response was not a JSON object.")
    for key in ("rewrites", "priorities", "role_fit"):
        if not isinstance(suggestions.get(key), list):
            raise ValueError(f"The model response is missing a valid '{key}' list.")
    if any(
        not isinstance(item, dict)
        or not isinstance(item.get("original"), str)
        or not isinstance(item.get("suggestion"), str)
        for item in suggestions["rewrites"]
    ):
        raise ValueError("The model returned an invalid bullet rewrite.")
    if any(
        not isinstance(item, str)
        for key in ("priorities", "role_fit")
        for item in suggestions[key]
    ):
        raise ValueError("The model returned an invalid feedback item.")
    return suggestions


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/analyze")
async def analyze(
    file: UploadFile = File(...),
    target_role: str = Form("", max_length=20_000),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Upload a PDF resume.")
    pdf_bytes = await file.read(MAX_PDF_SIZE + 1)
    if len(pdf_bytes) > MAX_PDF_SIZE:
        raise HTTPException(status_code=413, detail="PDF must be 4 MB or smaller.")
    if not pdf_bytes.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="The uploaded file is not a valid PDF.")
    try:
        resume_text = extract_pdf_text(pdf_bytes)
        report = analyze_resume(resume_text, target_role)
    except (PdfReadError, ValueError) as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return {"resume_text": resume_text[:18000], "report": report}


@app.post("/api/suggestions")
def suggestions(request: SuggestionRequest):
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="AI suggestions are unavailable until OPENAI_API_KEY is configured.",
        )
    prompt = (
        "Review this resume for the target role. Return only a JSON object with "
        "three keys: rewrites (array of objects with original and suggestion "
        "strings), priorities (array of strings), and role_fit (array of strings). "
        "Rewrite only bullets actually present in the resume. Preserve the facts, "
        "scope, and metrics; never invent impact, numbers, tools, or credentials. "
        "Use action and impact language where supported. Identify vague bullets "
        "and explain missing role evidence. Keep suggestions concise.\n\n"
        f"Target role:\n{request.target_role or '(not provided)'}\n\n"
        f"Resume text:\n{request.resume_text[:18000]}"
    )
    try:
        client = OpenAI(
            api_key=api_key,
            base_url=os.getenv("OPENAI_BASE_URL") or None,
        )
        response = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=[
                {
                    "role": "system",
                    "content": "You provide evidence-grounded resume feedback. Do not fabricate.",
                },
                {"role": "user", "content": prompt},
            ],
            temperature=0.2,
        )
        if not response.choices or not response.choices[0].message.content:
            raise ValueError("The model returned no suggestion text.")
        return _validate_suggestions(response.choices[0].message.content)
    except (OpenAIError, ValueError, json.JSONDecodeError) as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Could not generate valid AI suggestions: {exc}",
        ) from exc


if FRONTEND_DIST.is_dir():
    assets = FRONTEND_DIST / "assets"
    if assets.is_dir():
        from fastapi.staticfiles import StaticFiles

        app.mount("/assets", StaticFiles(directory=assets), name="assets")

    @app.get("/{path:path}", include_in_schema=False)
    def frontend(path: str):
        requested = (FRONTEND_DIST / path).resolve()
        if requested.is_relative_to(FRONTEND_DIST.resolve()) and requested.is_file():
            return FileResponse(requested)
        return FileResponse(FRONTEND_DIST / "index.html")
