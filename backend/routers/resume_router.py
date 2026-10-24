import uuid
from typing import Dict, Any, Optional, List
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException, status, Depends

from database import save_resume, get_resumes_by_user, delete_resume
from services.auth import get_current_user

router = APIRouter(prefix="/api/resumes", tags=["Resumes"])

class SaveResumeRequest(BaseModel):
    id: Optional[str] = None
    title: Optional[str] = "My Professional Resume"
    template: Optional[str] = "modern"
    data: Dict[str, Any]

@router.post("")
def save_user_resume(
    payload: SaveResumeRequest,
    current_user: dict = Depends(get_current_user),
):
    """Save or update a resume draft for the authenticated user."""
    resume_id = payload.id or ("res_" + uuid.uuid4().hex[:12])
    saved = save_resume(
        resume_id=resume_id,
        user_id=current_user["id"],
        title=payload.title or "My Professional Resume",
        template=payload.template or "modern",
        data=payload.data,
    )
    return {
        "success": True,
        "message": "Resume saved successfully",
        "resume": saved,
    }

@router.get("")
def list_user_resumes(current_user: dict = Depends(get_current_user)):
    """Retrieve all saved resumes for the current user."""
    resumes = get_resumes_by_user(current_user["id"])
    return {
        "success": True,
        "count": len(resumes),
        "resumes": resumes,
    }

@router.delete("/{resume_id}")
def remove_user_resume(
    resume_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Delete a saved resume by ID."""
    deleted = delete_resume(resume_id, current_user["id"])
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found or not owned by you.",
        )
    return {
        "success": True,
        "message": "Resume deleted successfully",
    }
