from sqlalchemy import Column, Integer, String

from app.database.base import Base


class InterviewQuestion(Base):

    __tablename__ = "interview_questions"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    question = Column(
        String(1000),
        nullable=False
    )

    time_limit = Column(
        Integer,
        default=60
    )