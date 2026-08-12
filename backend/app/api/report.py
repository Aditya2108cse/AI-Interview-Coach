from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.interview_answer import InterviewAnswer

from app.utils.auth_dependency import get_optional_user

router = APIRouter()


@router.get("/report")
def report(
    db: Session = Depends(get_db),
    user = Depends(get_optional_user)
):
    query = db.query(InterviewAnswer)
    if user:
        query = query.filter(InterviewAnswer.user_id == user.id)

    answers = query.order_by(InterviewAnswer.id.desc()).all()

    if not answers:
        return {
            "average": 0,
            "total": 0,
            "avg_communication": 0,
            "avg_technical": 0,
            "avg_confidence": 0,
            "avg_grammar": 0,
            "answers": []
        }

    total_count = len(answers)
    average = sum(a.score or 0 for a in answers) / total_count
    avg_comm = sum(a.communication or a.score or 0 for a in answers) / total_count
    avg_tech = sum(a.technical or a.score or 0 for a in answers) / total_count
    avg_conf = sum(a.confidence or a.score or 0 for a in answers) / total_count
    avg_gram = sum(a.grammar or a.score or 0 for a in answers) / total_count

    return {
        "average": round(average, 2),
        "total": total_count,
        "avg_communication": round(avg_comm, 2),
        "avg_technical": round(avg_tech, 2),
        "avg_confidence": round(avg_conf, 2),
        "avg_grammar": round(avg_gram, 2),
        "answers": answers
    }