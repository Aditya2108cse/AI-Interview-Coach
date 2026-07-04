from sqlalchemy import Column, Integer, String, Text, TIMESTAMP, ForeignKey
from sqlalchemy.sql import func

from app.database.base import Base


class Resume(Base):
    __tablename__ = "resumes"

    # Primary Key
    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # User ID
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    # Resume filename
    filename = Column(
        String(255),
        nullable=False
    )

    # File path on server
    file_path = Column(
        String(500),
        nullable=False
    )

    # Extracted resume text
    resume_text = Column(
        Text,
        nullable=True
    )

    # Gemini Resume Analysis
    analysis = Column(
        Text,
        nullable=True
    )

    # Generated Interview Questions (JSON/Text)
    generated_questions = Column(
        Text,
        nullable=True
    )

    # Upload Time
    created_at = Column(
        TIMESTAMP,
        server_default=func.now(),
        nullable=False
    )