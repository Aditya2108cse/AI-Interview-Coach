from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.db import get_db
from app.models.interview_answer import InterviewAnswer
from app.models.resume import Resume

from app.utils.auth_dependency import get_optional_user

router = APIRouter()


@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db),
    user = Depends(get_optional_user)
):
    answer_query = db.query(InterviewAnswer)
    resume_query = db.query(Resume)

    if user:
        answer_query = answer_query.filter(InterviewAnswer.user_id == user.id)
        resume_query = resume_query.filter(Resume.user_id == user.id)

    interviews = answer_query.count()

    average = (
        db.query(func.avg(InterviewAnswer.score))
        .filter(InterviewAnswer.user_id == user.id if user else True)
        .scalar()
    )

    highest = (
        db.query(func.max(InterviewAnswer.score))
        .filter(InterviewAnswer.user_id == user.id if user else True)
        .scalar()
    )

    resume_uploaded = (
        resume_query.count() > 0
    )

    return {
        "interviews": interviews,
        "average_score": round(average or 0, 2),
        "highest_score": highest or 0,
        "resume_uploaded": resume_uploaded
    }