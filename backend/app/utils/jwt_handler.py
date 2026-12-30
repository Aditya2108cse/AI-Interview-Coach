from datetime import datetime, timedelta, timezone
import jwt
from app.core.config import settings

def create_access_token(user_id: int) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode({"sub": str(user_id), "iat": now, "exp": now + timedelta(minutes=15), "iss": "interview-coach", "type": "access"}, settings().secret, algorithm="HS256")

def verify_token(token: str):
    try:
        result = jwt.decode(token, settings().secret, algorithms=["HS256"], issuer="interview-coach", options={"require": ["sub", "exp", "iat", "iss"]})
        return result if result.get("type") == "access" else None
    except jwt.InvalidTokenError:
        return None
