from sqlalchemy import Column, Integer, String, TIMESTAMP, DateTime, text
from sqlalchemy.sql import func

from app.database.base import Base


class User(Base):
    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        String(100),
        nullable=False
    )

    email = Column(
        String(255),
        unique=True,
        nullable=False,
        index=True
    )

    password_hash = Column(
        String(255),
        nullable=False
    )

    auth_version = Column(Integer, nullable=False, server_default=text("0"), default=0)
    recovery_digest = Column(String(64), nullable=True)
    reset_digest = Column(String(64), nullable=True)
    reset_expires_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(
        TIMESTAMP,
        server_default=func.now()
    )
