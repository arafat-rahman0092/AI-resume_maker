from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Query

from services.job_service import get_recommended_jobs, calculate_job_match

router = APIRouter(prefix="/api/jobs", tags=["Job Recommendations"])

class JobMatchDetailRequest(BaseModel):
    user_skills: List[str]
    job_id: str
    job_title: str
    job_tags: List[str]
    description: Optional[str] = ""

@router.get("")
async def list_jobs(
    query: Optional[str] = None,
    remote: bool = False,
    skills: Optional[str] = Query(None, description="Comma-separated list of candidate skills"),
    category: Optional[str] = None,
    sort_by: Optional[str] = "match",
):
    """Retrieve and rank live job circulars based on candidate skills, category, and remote filter."""
    parsed_skills = [s.strip() for s in skills.split(",") if s.strip()] if skills else []
    jobs = await get_recommended_jobs(
        user_skills=parsed_skills,
        query=query,
        remote_only=remote,
        category=category,
        sort_by=sort_by,
    )
    return {
        "success": True,
        "count": len(jobs),
        "user_skills_applied": parsed_skills,
        "jobs": jobs,
    }

@router.post("/match")
def detailed_job_match(payload: JobMatchDetailRequest):
    """Generate in-depth ATS job matching assessment and pre-application tips."""
    match = calculate_job_match(payload.user_skills, payload.job_tags)
    score = match["match_percentage"]

    if score >= 80:
        readiness = "Interview Ready"
        advice = "Your skills closely align with this job. Prioritize applying and tailor your resume summary with their key technologies."
    elif score >= 50:
        readiness = "Competitive Match"
        advice = "You possess the core skills. Emphasize transferable project experience and highlight the matching technologies in your resume."
    else:
        readiness = "Skill Gap Identified"
        advice = f"Consider bridging missing requirements like {', '.join(match['missing_skills'][:3])} through personal projects before applying."

    return {
        "success": True,
        "job_id": payload.job_id,
        "job_title": payload.job_title,
        "readiness": readiness,
        "advice": advice,
        **match,
    }
