from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.interview_answer import InterviewAnswer

router = APIRouter()


@router.get("/report")
def report(db: Session = Depends(get_db)):

    answers = db.query(
        InterviewAnswer
    ).all()

    if not answers:

        return {
            "average": 0,
            "total": 0,
            "answers": []
        }

    average = sum(
        a.score for a in answers
    ) / len(answers)

    return {

        "average": round(
            average,
            2
        ),

        "total": len(answers),

        "answers": answers

    }