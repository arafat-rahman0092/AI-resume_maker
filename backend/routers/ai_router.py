from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException

from services.ai_polisher import (
    polish_experience_bullet,
    generate_tailored_summary,
    polish_project_description,
    generate_xyz_bullet_variations,
)

router = APIRouter(prefix="/api/ai", tags=["AI Resume Polisher"])

class PolishBulletRequest(BaseModel):
    bullet: str
    target_role: Optional[str] = None

class XyzRephraseRequest(BaseModel):
    bullet: str
    target_role: Optional[str] = None
    technologies: Optional[str] = None

class GenerateSummaryRequest(BaseModel):
    role: str
    skills: List[str] = []
    company: Optional[str] = None
    experience_years: Optional[str] = None

class PolishProjectRequest(BaseModel):
    title: str
    technologies: str = ""
    description: str

@router.post("/polish-bullet")
async def polish_bullet_endpoint(payload: PolishBulletRequest):
    """Rewrite a weak bullet point into an impactful, measurable achievement."""
    if not payload.bullet.strip():
        raise HTTPException(status_code=400, detail="Bullet text cannot be empty.")

    result = await polish_experience_bullet(
        bullet=payload.bullet,
        target_role=payload.target_role,
    )
    return {"success": True, **result}

@router.post("/rephrase-xyz")
async def rephrase_xyz_endpoint(payload: XyzRephraseRequest):
    """Generate 3 distinct Google X-Y-Z formula variations (Accomplished [X] as measured by [Y] by doing [Z])."""
    if not payload.bullet.strip():
        raise HTTPException(status_code=400, detail="Bullet text cannot be empty.")

    result = await generate_xyz_bullet_variations(
        bullet=payload.bullet,
        target_role=payload.target_role,
        technologies=payload.technologies,
    )
    return {"success": True, **result}

@router.post("/generate-summary")
async def generate_summary_endpoint(payload: GenerateSummaryRequest):
    """Generate a tailored ATS professional summary."""
    result = await generate_tailored_summary(
        role=payload.role or "Software Professional",
        skills=payload.skills,
        company=payload.company,
        experience_years=payload.experience_years,
    )
    return {"success": True, **result}

@router.post("/polish-project")
async def polish_project_endpoint(payload: PolishProjectRequest):
    """Enhance technical depth and clarity of project descriptions."""
    if not payload.description.strip():
        raise HTTPException(status_code=400, detail="Project description cannot be empty.")

    result = await polish_project_description(
        title=payload.title,
        tech=payload.technologies,
        description=payload.description,
    )
    return {"success": True, **result}
