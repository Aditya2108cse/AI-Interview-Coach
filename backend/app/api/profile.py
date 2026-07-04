from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.dependencies import get_db
from app.models.user import User
from app.utils.auth_dependency import get_current_user

router = APIRouter()


@router.get("/profile")
def get_profile(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):

    user = (
        db.query(User)
        .filter(User.email == current_user["email"])
        .first()
    )

    return {

        "id": user.id,
        "name": user.name,
        "email": user.email

    }