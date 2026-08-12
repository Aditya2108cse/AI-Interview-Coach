from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.resume import Resume
from app.services.ats_analyzer import analyze_ats
from app.utils.auth_dependency import get_optional_user

router = APIRouter()


@router.get("/ats")
def ats(
    db: Session = Depends(get_db),
    user = Depends(get_optional_user)
):
    query = db.query(Resume)
    if user:
        query = query.filter(Resume.user_id == user.id)

    resume = query.order_by(Resume.id.desc()).first()

    if not resume:
        return {
            "message": "Upload Resume First",
            "ats_score": 0,
            "skills": [],
            "missing_skills": [],
            "strengths": [],
            "weaknesses": [],
            "suggestions": []
        }

    result = analyze_ats(
        resume.resume_text
    )

    return result