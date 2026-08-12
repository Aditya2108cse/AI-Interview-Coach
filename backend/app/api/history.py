from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.interview_answer import InterviewAnswer

from app.utils.auth_dependency import get_optional_user

router = APIRouter()


@router.get("/history")
def get_history(
    db: Session = Depends(get_db),
    user = Depends(get_optional_user)
):
    query = db.query(InterviewAnswer)
    if user:
        query = query.filter(InterviewAnswer.user_id == user.id)

    interviews = (
        query.order_by(InterviewAnswer.id.desc())
        .all()
    )

    history = []

    for interview in interviews:
        history.append({
            "id": interview.id,
            "question": interview.question,
            "answer": interview.answer,
            "score": interview.score,
            "communication": interview.communication,
            "technical": interview.technical,
            "confidence": interview.confidence,
            "grammar": interview.grammar,
            "feedback": interview.feedback,
            "created_at": interview.created_at
        })

    return history