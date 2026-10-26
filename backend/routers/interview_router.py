from typing import Optional, List
from fastapi import APIRouter, HTTPException
from services.interview_service import (
    GenerateInterviewQuestionsRequest,
    EvaluateAnswerRequest,
    generate_interview_questions,
    evaluate_candidate_answer,
)

router = APIRouter(prefix="/api/interview", tags=["AI Mock Interviewer & Simulator"])

@router.get("/sample-roles")
def get_sample_roles():
    """Return pre-configured sample roles and interview tracks for quick start."""
    return {
        "roles": [
            {
                "title": "Senior Full Stack Software Engineer",
                "track": "mixed",
                "level": "senior",
                "default_skills": ["React", "TypeScript", "Node.js", "PostgreSQL", "Docker", "AWS", "CI/CD"],
            },
            {
                "title": "Frontend React / Next.js Specialist",
                "track": "technical",
                "level": "mid",
                "default_skills": ["React", "TypeScript", "Next.js", "Tailwind CSS", "Redux", "GraphQL"],
            },
            {
                "title": "Python Backend & AI Engineer",
                "track": "technical",
                "level": "senior",
                "default_skills": ["Python", "FastAPI", "PostgreSQL", "Redis", "Docker", "LangChain", "Vector DBs"],
            },
            {
                "title": "DevOps & Cloud Infrastructure Engineer",
                "track": "mixed",
                "level": "senior",
                "default_skills": ["Kubernetes", "Docker", "Terraform", "AWS", "GitHub Actions", "Prometheus"],
            },
            {
                "title": "Engineering Manager / Tech Lead",
                "track": "behavioral_star",
                "level": "lead",
                "default_skills": ["Agile", "System Architecture", "People Leadership", "Roadmapping", "Mentorship"],
            },
        ]
    }

@router.post("/generate-questions")
async def generate_questions_endpoint(payload: GenerateInterviewQuestionsRequest):
    """Generate 5 role-specific technical, behavioral, or system design interview questions."""
    if not payload.target_role.strip():
        raise HTTPException(status_code=400, detail="Target role title cannot be empty.")

    try:
        result = await generate_interview_questions(payload)
        return {"success": True, **result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate interview questions: {str(e)}")

@router.post("/evaluate-answer")
async def evaluate_answer_endpoint(payload: EvaluateAnswerRequest):
    """Evaluate candidate answer with hiring rubric, key concepts, strengths, gaps, and FAANG model answer."""
    if not payload.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    if not payload.user_answer.strip():
        raise HTTPException(status_code=400, detail="Answer text cannot be empty.")

    try:
        result = await evaluate_candidate_answer(payload)
        return {"success": True, **result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to evaluate answer: {str(e)}")
