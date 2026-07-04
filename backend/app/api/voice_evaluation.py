from fastapi import APIRouter

from app.schemas.interview import InterviewRequest
from app.services.interview_session import (
    run_interview,
    submit_answer
)

router = APIRouter()


@router.get("/voice-evaluate")
def voice_evaluate():

    return run_interview()


@router.post("/submit-answer")
def evaluate(request: InterviewRequest):

    result = submit_answer(
        request.question,
        request.answer
    )

    return result