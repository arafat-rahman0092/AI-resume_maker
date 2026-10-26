import os
from typing import Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from services.parser import parse_resume_document
from services.analyzer import analyze_resume
from routers.auth_router import router as auth_router
from routers.resume_router import router as resume_router
from routers.ai_router import router as ai_router
from routers.job_router import router as job_router
from routers.cover_letter_router import router as cover_letter_router
from routers.interview_router import router as interview_router

app = FastAPI(
    title="AI Resume Maker API",
    description="Backend API for parsing resumes, calculating ATS scores, user authentication, AI optimization, job recommendations, and cover letter generation.",
    version="1.0.0",
)

app.include_router(auth_router)
app.include_router(resume_router)
app.include_router(ai_router)
app.include_router(job_router)
app.include_router(cover_letter_router)
app.include_router(interview_router)

# CORS setup for Vite frontend (localhost, 127.0.0.1, or local network IP)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://192.168.1.3:5173",
        "http://192.168.1.12:5173",
        "http://192.168.1.4:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB

@app.get("/")
def read_root():
    return {
        "status": "healthy",
        "service": "AI Resume Maker Backend",
        "version": "1.0.0",
        "endpoints": {
            "health": "/",
            "analyze_resume": "POST /api/resume/analyze"
        }
    }

@app.post("/api/resume/analyze")
async def analyze_uploaded_resume(
    file: UploadFile = File(...),
    job_description: Optional[str] = Form(None),
):
    """
    Upload a PDF or DOCX resume to extract text, calculate ATS scores,
    detect skills, and compare against target job descriptions.
    """
    filename = file.filename or "resume.pdf"
    name_lower = filename.lower()
    if not (name_lower.endswith(".pdf") or name_lower.endswith(".docx") or name_lower.endswith(".doc")):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Please upload a PDF (.pdf) or Word document (.docx)."
        )

    try:
        contents = await file.read()
        if len(contents) > MAX_FILE_SIZE_BYTES:
            raise HTTPException(status_code=400, detail="File size exceeds maximum allowed limit (10 MB).")

        if len(contents) == 0:
            raise HTTPException(status_code=400, detail="The uploaded file is empty.")

        # 1. Parse text, metadata & sections
        parsed = parse_resume_document(filename, contents)

        # 2. Analyze against ATS scoring rules & target job description
        analysis = analyze_resume(parsed, job_description)

        return {
            "success": True,
            "filename": filename,
            "metadata": {
                "word_count": parsed["word_count"],
                "estimated_pages": parsed["estimated_pages"],
                "contact": parsed["contact"],
                "sections_detected": parsed["sections"],
            },
            "analysis": analysis,
        }

    except ValueError as ve:
        raise HTTPException(status_code=422, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to analyze resume: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
