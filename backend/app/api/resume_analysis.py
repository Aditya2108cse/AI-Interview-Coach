from fastapi import APIRouter

from app.services.resume_parser import extract_text_from_pdf
from app.services.ai_resume_analyzer import analyze_resume
router = APIRouter()

@router.get("/analyze")
def analyze():

    text = extract_text_from_pdf(
        "uploads/Aditya_Krishna_Presentable_Modern_CV.pdf"
    )

    result = analyze_resume(text)

    return {
        "analysis": result
    }