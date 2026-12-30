from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.database.db import engine
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from app.api.auth import router as auth_router

app = FastAPI(title="AI Interview Coach API", version="2.0.0", docs_url=None if settings().production else "/docs", redoc_url=None if settings().production else "/redoc")
app.add_middleware(CORSMiddleware, allow_origins=settings().origins, allow_credentials=True, allow_methods=["GET","POST","PATCH","DELETE"], allow_headers=["Authorization","Content-Type"])
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])

@app.get("/")
def health():
    return {"status": "running", "version": "2.0.0"}

@app.get("/healthz", include_in_schema=False)
def readiness():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except SQLAlchemyError:
        raise HTTPException(503, "Database unavailable.")
    return {"status": "ready"}

from app.api.interview import router as interview_router
from app.api.resume import router as resume_router
app.include_router(interview_router, prefix="/interview", tags=["Interviews"])
app.include_router(resume_router, prefix="/resume", tags=["Resumes"])
