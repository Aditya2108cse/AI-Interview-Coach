from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.resume import Resume

router = APIRouter()


@router.get("/latest")
def latest_resume(
    db: Session = Depends(get_db)
):

    resume = (
        db.query(Resume)
        .order_by(
            Resume.id.desc()
        )
        .first()
    )

    return resume