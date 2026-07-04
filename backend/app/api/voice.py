from fastapi import APIRouter

from app.services.interview_session import run_interview

router = APIRouter()

@router.get("/voice")
def voice_interview():

    return run_interview()