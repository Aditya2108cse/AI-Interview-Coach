from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.models.resume import Resume
from app.services.ai_resume_analyzer import analyze_resume
from app.utils.auth_dependency import get_optional_user

router = APIRouter()

@router.get("/analyze")
def analyze(
    db: Session = Depends(get_db),
    user = Depends(get_optional_user)
):
    query = db.query(Resume)
    if user:
        query = query.filter(Resume.user_id == user.id)
    resume = query.order_by(Resume.id.desc()).first()

    if not resume or not resume.resume_text:
        raise HTTPException(status_code=404, detail="No resume uploaded yet.")

    result = analyze_resume(resume.resume_text)

    return {
        "analysis": result
    }