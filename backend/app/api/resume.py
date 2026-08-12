from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session

import shutil
import os

from app.database.db import get_db

from app.models.resume import Resume
from app.models.interview_question import InterviewQuestion

from app.services.resume_parser import extract_text_from_pdf
from app.services.ai_resume_analyzer import analyze_resume
from app.services.question_generator import generate_questions

from app.utils.auth_dependency import get_optional_user

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user = Depends(get_optional_user)
):

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    file_path = os.path.join(
        UPLOAD_DIR,
        file.filename
    )

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Extract Resume Text
    resume_text = extract_text_from_pdf(file_path)

    # Analyze Resume
    analysis = analyze_resume(resume_text)

    user_id = user.id if user else 1

    # Save Resume
    resume = Resume(
        user_id=user_id,
        filename=file.filename,
        file_path=file_path,
        resume_text=resume_text,
        analysis=str(analysis) if isinstance(analysis, (dict, list)) else analysis
    )

    db.add(resume)
    db.commit()
    db.refresh(resume)

    # Delete previous questions
    db.query(InterviewQuestion).delete()
    db.commit()

    # Generate questions
    questions = generate_questions(resume_text)

    # Save generated questions
    for q in questions:

        # If AI returns dictionary
        if isinstance(q, dict):

            db.add(
                InterviewQuestion(
                    question=q["question"],
                    time_limit=q.get("time_limit", 60)
                )
            )

        # If fallback returns string
        else:

            db.add(
                InterviewQuestion(
                    question=q,
                    time_limit=60
                )
            )

    db.commit()

    return {
        "success": True,
        "analysis": analysis,
        "questions": questions
    }