from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.interview_answer import InterviewAnswer
from app.services.answer_evaluator import evaluate_answer

from app.utils.auth_dependency import get_optional_user

router = APIRouter()

class AnswerRequest(BaseModel):
    question: str
    answer: str

@router.post("/evaluate")
def evaluate(
    request: AnswerRequest,
    db: Session = Depends(get_db),
    user = Depends(get_optional_user)
):

    result = evaluate_answer(
        request.question,
        request.answer
    )

    user_id = user.id if user else 1

    interview_record = InterviewAnswer(
        user_id=user_id,
        question=request.question,
        answer=request.answer,
        score=int(result.get("score") or result.get("overall_score") or 0),
        communication=int(result.get("communication") or 0),
        technical=int(result.get("technical") or 0),
        confidence=int(result.get("confidence") or 0),
        grammar=int(result.get("grammar") or 0),
        feedback=result.get("feedback") or ""
    )

    db.add(interview_record)
    db.commit()

    return result