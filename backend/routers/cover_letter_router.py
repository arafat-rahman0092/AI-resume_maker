from typing import Optional
from fastapi import APIRouter, HTTPException
from services.cover_letter_service import (
    CoverLetterRequest,
    RefineCoverLetterRequest,
    generate_cover_letter,
    refine_cover_letter,
    TONE_PROFILES,
)

router = APIRouter(prefix="/api/cover-letter", tags=["AI Cover Letter Generator"])

@router.get("/tones")
def get_available_tones():
    """Return available cover letter tones and metadata."""
    tones = []
    for key, info in TONE_PROFILES.items():
        tones.append({
            "key": key,
            "label": key.capitalize().replace("-", " "),
            "description": info["style"],
            "adjective": info["adjective"],
        })
    return {"tones": tones}

@router.post("/generate")
async def generate_letter_endpoint(payload: CoverLetterRequest):
    """Generate a customized cover letter for a candidate and target job."""
    if not payload.company_name.strip():
        raise HTTPException(status_code=400, detail="Company name is required.")
    if not payload.job_title.strip():
        raise HTTPException(status_code=400, detail="Job title is required.")

    try:
        result = await generate_cover_letter(payload)
        return {"success": True, **result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate cover letter: {str(e)}")

@router.post("/refine")
async def refine_letter_endpoint(payload: RefineCoverLetterRequest):
    """Refine an existing cover letter text (more persuasive, concise, metrics, tone switch)."""
    if not payload.letter_text.strip():
        raise HTTPException(status_code=400, detail="Letter text cannot be empty.")

    try:
        result = await refine_cover_letter(payload)
        return {"success": True, **result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to refine cover letter: {str(e)}")
