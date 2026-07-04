from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.interview_answer import InterviewAnswer

router = APIRouter()


@router.get("/history")
def interview_history(
    db: Session = Depends(get_db)
):

    records = db.query(
        InterviewAnswer
    ).order_by(
        InterviewAnswer.id.desc()
    ).all()

    history = []

    for r in records:

        history.append({
            "question": r.question,
            "answer": r.answer,
            "score": r.score,
            "feedback": r.feedback
        })

    return history