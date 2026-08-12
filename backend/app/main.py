from fastapi import FastAPI

# ==========================
# Database
# ==========================

from app.database.base import Base
from app.database.db import engine

# ==========================
# Models
# ==========================

from app.models.user import User
from app.models.resume import Resume
from app.models.interview_question import InterviewQuestion
from app.models.interview_answer import InterviewAnswer
from app.models.interview_session import InterviewSession

# ==========================
# Routers
# ==========================

# Authentication
from app.api.auth import router as auth_router
from app.api.profile import router as profile_router

# Resume
from app.api.resume import router as resume_router
from app.api.resume_analysis import router as analysis_router
from app.api.resume_status import router as resume_status_router

# Interview
from app.api.interview import router as interview_router
from app.api.evaluation import router as evaluation_router
from app.api.voice import router as voice_router
from app.api.voice_evaluation import router as voice_evaluation_router

# Dashboard & Reports
from app.api.dashboard import router as dashboard_router
from app.api.history import router as history_router
from app.api.report import router as report_router
from app.api.ats import router as ats_router
# ==========================
# Create Database Tables
# ==========================

Base.metadata.create_all(bind=engine)

# ==========================
# FastAPI App
# ==========================

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="AI Interview Coach API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================================
# Authentication
# ==========================================================

app.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"]
)

app.include_router(
    profile_router,
    prefix="/auth",
    tags=["Profile"]
)

# ==========================================================
# Resume Module
# ==========================================================

app.include_router(
    resume_router,
    prefix="/resume",
    tags=["Resume"]
)

app.include_router(
    analysis_router,
    prefix="/resume",
    tags=["Resume Analysis"]
)

app.include_router(
    resume_status_router,
    prefix="/resume",
    tags=["Resume Status"]
)

# ==========================================================
# Interview Module
# ==========================================================

app.include_router(
    interview_router,
    prefix="/interview",
    tags=["Interview"]
)

app.include_router(
    evaluation_router,
    prefix="/interview",
    tags=["Interview Evaluation"]
)

app.include_router(
    voice_router,
    prefix="/interview",
    tags=["Voice Interview"]
)

app.include_router(
    voice_evaluation_router,
    prefix="/interview",
    tags=["Voice Evaluation"]
)

# ==========================================================
# Analytics Module
# ==========================================================

app.include_router(
    dashboard_router,
    prefix="/interview",
    tags=["Dashboard"]
)

app.include_router(
    history_router,
    prefix="/interview",
    tags=["Interview History"]
)

app.include_router(
    report_router,
    prefix="/interview",
    tags=["Interview Report"]
)

# ==========================================================
# Root Endpoint
# ==========================================================
app.include_router(
    ats_router,
    prefix="/resume",
    tags=["ATS"]
)
@app.get("/")
def home():
    return {
        "status": "Running",
        "project": "AI Interview Coach",
        "database": "Connected",
        "version": "1.0.0"
    }