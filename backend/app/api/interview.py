import random
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.interview_question import InterviewQuestion
from app.models.interview_answer import InterviewAnswer
from app.utils.auth_dependency import get_optional_user

router = APIRouter()


@router.get("/question")
def get_single_question(
    db: Session = Depends(get_db)
):
    questions = db.query(InterviewQuestion).all()
    if not questions:
        # Default fallback questions if no resume uploaded yet
        default_questions = [
            "Tell me about yourself and your technical background.",
            "Describe a challenging project you worked on and how you handled key obstacles.",
            "Explain the difference between synchronous and asynchronous code execution.",
            "How do you approach optimizing database query performance?",
            "What is your strategy for writing maintainable and scalable code?"
        ]
        q_text = random.choice(default_questions)
        return {
            "question": q_text,
            "time_limit": 60
        }
    
    selected = random.choice(questions)
    return {
        "id": selected.id,
        "question": selected.question,
        "time_limit": selected.time_limit
    }


@router.get("/questions")
def get_all_questions(
    db: Session = Depends(get_db)
):
    questions = db.query(InterviewQuestion).all()
    if not questions:
        return [
            {"id": 1, "question": "Tell me about yourself and your technical background.", "time_limit": 60},
            {"id": 2, "question": "Describe a challenging project you worked on and how you handled key obstacles.", "time_limit": 90},
            {"id": 3, "question": "Explain the difference between REST API and GraphQL.", "time_limit": 60},
            {"id": 4, "question": "How do you ensure security in web applications?", "time_limit": 60},
            {"id": 5, "question": "Where do you see yourself in 5 years?", "time_limit": 45}
        ]
    return questions


@router.get("/history")
def interview_history(
    db: Session = Depends(get_db),
    user = Depends(get_optional_user)
):
    query = db.query(InterviewAnswer)
    if user:
        query = query.filter(InterviewAnswer.user_id == user.id)

    records = query.order_by(InterviewAnswer.id.desc()).all()

    history = []
    for r in records:
        history.append({
            "id": r.id,
            "question": r.question,
            "answer": r.answer,
            "score": r.score,
            "communication": r.communication,
            "technical": r.technical,
            "confidence": r.confidence,
            "grammar": r.grammar,
            "feedback": r.feedback,
            "created_at": r.created_at
        })

    return history