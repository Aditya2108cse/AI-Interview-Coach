from fastapi import APIRouter
from sqlalchemy.orm import Session

from app.database.db import SessionLocal
from app.models.resume import Resume
from app.services.ats_analyzer import analyze_ats

router = APIRouter()


@router.get("/ats")
def ats():

    db: Session = SessionLocal()

    resume = (
        db.query(Resume)
        .order_by(Resume.id.desc())
        .first()
    )

    if not resume:

        return {
            "message":"Upload Resume First"
        }

    result = analyze_ats(
        resume.resume_text
    )

    db.close()

    return result