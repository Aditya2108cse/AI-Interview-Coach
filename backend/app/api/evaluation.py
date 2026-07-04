from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.interview_answer import InterviewAnswer
from app.services.answer_evaluator import evaluate_answer

router = APIRouter()

class AnswerRequest(BaseModel):
    question: str
    answer: str

@router.post("/evaluate")
def evaluate(
    request: AnswerRequest,
    db: Session = Depends(get_db)
):

    result = evaluate_answer(
        request.question,
        request.answer
    )

    interview_record = InterviewAnswer(
        user_id=1,
        question=request.question,
        answer=request.answer,
        score=result["score"],
        feedback=result["feedback"]
    )

    db.add(interview_record)
    db.commit()

    return result