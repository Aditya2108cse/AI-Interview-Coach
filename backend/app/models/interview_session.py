from sqlalchemy import Column, Integer, TIMESTAMP
from sqlalchemy.sql import func

from app.database.base import Base

class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True)

    user_id = Column(Integer)

    total_score = Column(Integer)

    average_score = Column(Integer)

    created_at = Column(
        TIMESTAMP,
        server_default=func.now()
    )