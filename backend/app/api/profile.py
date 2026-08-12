from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.user import User
from app.utils.auth_dependency import get_current_user

router = APIRouter()


@router.get("/profile")
def get_profile(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    email = current_user.get("sub") or current_user.get("email")
    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user:
        return {"error": "User not found"}

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "created_at": user.created_at
    }