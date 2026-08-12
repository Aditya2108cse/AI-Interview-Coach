from sqlalchemy import Column, Integer, Text, TIMESTAMP, ForeignKey
from sqlalchemy.sql import func

from app.database.base import Base

class InterviewAnswer(Base):
    __tablename__ = "interview_answers"

    id = Column(Integer, primary_key=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    question = Column(Text)

    answer = Column(Text)

    score = Column(Integer)

    communication = Column(Integer, nullable=True)

    technical = Column(Integer, nullable=True)

    confidence = Column(Integer, nullable=True)

    grammar = Column(Integer, nullable=True)

    feedback = Column(Text)

    created_at = Column(
        TIMESTAMP,
        server_default=func.now()
    )