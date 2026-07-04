from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.db import get_db
from app.models.interview_answer import InterviewAnswer
from app.models.resume import Resume

router = APIRouter()


@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):

    interviews = db.query(InterviewAnswer).count()

    average = (
        db.query(func.avg(InterviewAnswer.score))
        .scalar()
    )

    highest = (
        db.query(func.max(InterviewAnswer.score))
        .scalar()
    )

    resume_uploaded = (
        db.query(Resume).count() > 0
    )

    return {

        "interviews": interviews,

        "average_score": round(average or 0, 2),

        "highest_score": highest or 0,

        "resume_uploaded": resume_uploaded

    }