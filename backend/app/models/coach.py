"""New isolated records. Legacy tables are preserved but not exposed."""
from datetime import datetime, timezone
from sqlalchemy import String, Text, Integer, Float, ForeignKey, DateTime, JSON, UniqueConstraint, Boolean, true, false
from sqlalchemy.orm import Mapped, mapped_column
from app.database.base import Base

def now():
    return datetime.now(timezone.utc)

class RefreshToken(Base):
    __tablename__ = "coach_refresh_tokens"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    digest: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    revoked: Mapped[bool] = mapped_column(Boolean, default=False)
    auth_version: Mapped[int] = mapped_column(default=0, server_default='0')

class CoachResume(Base):
    __tablename__ = "coach_resumes"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    filename: Mapped[str] = mapped_column(String(255))
    text: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)

class CoachSession(Base):
    __tablename__ = "coach_sessions"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    role: Mapped[str] = mapped_column(String(120))
    kind: Mapped[str] = mapped_column(String(30))
    level: Mapped[str] = mapped_column(String(30))
    difficulty: Mapped[str] = mapped_column(String(30))
    language: Mapped[str] = mapped_column(String(50))
    mode: Mapped[str] = mapped_column(String(20))
    duration: Mapped[int] = mapped_column(Integer)
    max_questions: Mapped[int] = mapped_column(Integer)
    resume_id: Mapped[int | None] = mapped_column(ForeignKey("coach_resumes.id"), nullable=True)
    job_description: Mapped[str] = mapped_column(Text, default="")
    engine: Mapped[str] = mapped_column(String(20), default="predefined", server_default="gemini")
    active_engine: Mapped[str] = mapped_column(String(20), default="predefined", server_default="gemini")
    automatic_fallback: Mapped[bool] = mapped_column(Boolean, default=True, server_default=true())
    ai_consent: Mapped[bool] = mapped_column(Boolean, default=False, server_default=false())
    subjects: Mapped[list] = mapped_column(JSON, default=list, server_default="[]")
    company: Mapped[str] = mapped_column(String(120), default="", server_default="")
    engine_events: Mapped[list] = mapped_column(JSON, default=list, server_default="[]")
    status: Mapped[str] = mapped_column(String(20), default="active")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)
    remaining_seconds: Mapped[int] = mapped_column(Integer)
    active_since: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

class CoachTurn(Base):
    __tablename__ = "coach_turns"
    __table_args__ = (UniqueConstraint("session_id", "position"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[int] = mapped_column(ForeignKey("coach_sessions.id"), index=True)
    position: Mapped[int] = mapped_column(Integer)
    question: Mapped[str] = mapped_column(Text)
    question_key: Mapped[str | None] = mapped_column(String(30), nullable=True)
    subject: Mapped[str | None] = mapped_column(String(80), nullable=True)
    engine: Mapped[str] = mapped_column(String(20), default="predefined", server_default="gemini")
    evaluation_method: Mapped[str | None] = mapped_column(String(20), nullable=True)
    skipped: Mapped[bool] = mapped_column(Boolean, default=False, server_default=false())
    unscored_reason: Mapped[str | None] = mapped_column(String(250), nullable=True)
    answer: Mapped[str | None] = mapped_column(Text, nullable=True)
    evaluation: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    score: Mapped[float | None] = mapped_column(Float, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)


class RateLimit(Base):
    """Atomic request quotas shared by all application instances."""
    __tablename__ = "coach_rate_limits"
    key: Mapped[str] = mapped_column(String(64), primary_key=True)
    window: Mapped[int] = mapped_column(Integer, primary_key=True)
    hits: Mapped[int] = mapped_column(Integer)
    expires_at: Mapped[int] = mapped_column(Integer, index=True)
