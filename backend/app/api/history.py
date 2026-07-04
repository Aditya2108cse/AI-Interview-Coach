from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.interview_answer import InterviewAnswer

router = APIRouter()


@router.get("/history")
def get_history(db: Session = Depends(get_db)):

    interviews = (
        db.query(InterviewAnswer)
        .order_by(InterviewAnswer.id.desc())
        .all()
    )

    history = []

    for interview in interviews:

        history.append({

            "id": interview.id,

            "question": interview.question,

            "answer": interview.answer,

            "score": interview.score,

            "feedback": interview.feedback,

            "created_at": interview.created_at

        })

    return history