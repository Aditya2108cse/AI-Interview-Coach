from sqlalchemy.orm import Session
import random

from app.database.db import SessionLocal
from app.models.interview_question import InterviewQuestion

from app.services.answer_evaluator import evaluate_answer


def run_interview():

    db: Session = SessionLocal()

    questions = db.query(
        InterviewQuestion
    ).all()

    db.close()

    if len(questions) == 0:

        return {
            "question": "Please upload your resume first.",
            "time_limit": 30
        }

    selected = random.choice(questions)

    return {
        "question": selected.question,
        "time_limit": selected.time_limit
    }


def submit_answer(question, answer):

    result = evaluate_answer(
        question,
        answer
    )

    return result