from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database.db import get_db
from app.models.user import User
from app.utils.jwt_handler import verify_token

security = HTTPBearer(auto_error=False)

def get_current_user(credentials: HTTPAuthorizationCredentials | None = Depends(security), db: Session = Depends(get_db)):
    payload = verify_token(credentials.credentials) if credentials else None
    try:
        user = db.get(User, int(payload["sub"])) if payload else None
    except (ValueError, TypeError):
        user = None
    if not user or payload.get("ver", 0) != user.auth_version:
        raise HTTPException(401, "Authentication required", headers={"WWW-Authenticate": "Bearer"})
    return user

get_current_user_obj = get_current_user
