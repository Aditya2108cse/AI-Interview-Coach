from datetime import timedelta, timezone
from hashlib import sha256
import secrets
from fastapi import BackgroundTasks, APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.rate_limit import enforce
from app.database.db import get_db
from app.models.coach import RefreshToken, CoachResume, CoachSession, CoachTurn, now
from app.models.user import User
from app.utils.auth_dependency import get_current_user
from app.utils.jwt_handler import create_access_token
from app.services.password_recovery import email_available, send_reset_link
from app.utils.security import hash_password, verify_password

router = APIRouter()
COOKIE = "coach_refresh"

class EmailRequest(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    @field_validator("email")
    @classmethod
    def email_valid(cls, v):
        v = v.strip()
        if "@" not in v or not all(v.split("@", 1)):
            raise ValueError("Enter a valid email.")
        return v.lower()
class Credentials(EmailRequest):
    password: str = Field(min_length=1, max_length=72)
    @field_validator("password")
    @classmethod
    def password_bytes(cls, v):
        if len(v.encode()) > 72:
            raise ValueError("Password exceeds 72 bytes.")
        return v

class Registration(Credentials):
    name: str = Field(min_length=1, max_length=100)
    @field_validator("password")
    @classmethod
    def strong_password(cls, v):
        if len(v) < 10:
            raise ValueError("Use at least 10 characters.")
        return v

class PasswordReset(Credentials):
    token: str = Field(min_length=20, max_length=100)
    @field_validator("password")
    @classmethod
    def strong_password(cls, v):
        if len(v) < 10:
            raise ValueError("Use at least 10 characters.")
        return v

class RecoveryKeyRequest(BaseModel):
    password: str = Field(min_length=1, max_length=72)
    @field_validator("password")
    @classmethod
    def password_bytes(cls, v):
        if len(v.encode()) > 72:
            raise ValueError("Password exceeds 72 bytes.")
        return v

class RefreshBody(BaseModel):
    refresh_token: str | None = Field(default=None, max_length=200)

def public_user(user):
    return {"id": user.id, "email": user.email, "name": user.name, "created_at": user.created_at}

def digest(raw):
    return sha256(raw.encode()).hexdigest()

def origin_check(request):
    origin = request.headers.get("origin")
    if origin and origin not in settings().origins and origin != str(request.base_url).rstrip("/"):
        raise HTTPException(403, "Origin not allowed")

def issue(db, user, response, native=False):
    raw = secrets.token_urlsafe(48)
    db.add(RefreshToken(user_id=user.id, digest=digest(raw), expires_at=now()+timedelta(days=14), auth_version=user.auth_version))
    db.commit()
    result = {"access_token": create_access_token(user.id, user.auth_version), "token_type": "bearer", "user": public_user(user)}
    response.headers["Cache-Control"] = "no-store"
    if native:
        result["refresh_token"] = raw
    else:
        response.set_cookie(COOKIE, raw, httponly=True, secure=settings().cookie_secure, samesite="strict", max_age=14*86400, path="/")
    return result

@router.post("/register", status_code=201)
def register(data: Registration, request: Request, db: Session = Depends(get_db)):
    enforce("register:"+request.client.host, 6, 300)
    user = User(name=data.name.strip(), email=data.email, password_hash=hash_password(data.password))
    if not user.name:
        raise HTTPException(422, "Name is required.")
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Email already registered.")
    return {"success": True, "user": public_user(user)}

@router.post("/login")
def login(data: Credentials, request: Request, response: Response, native: bool = False, db: Session = Depends(get_db)):
    origin_check(request)
    enforce("login:"+request.client.host, 12, 60)
    user = db.scalar(select(User).where(User.email == data.email).with_for_update())
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(401, "Invalid email or password.")
    return issue(db, user, response, native)

@router.post("/refresh")
def refresh(request: Request, response: Response, body: RefreshBody = RefreshBody(), db: Session = Depends(get_db)):
    origin_check(request)
    enforce("refresh:"+request.client.host, 40)
    raw = body.refresh_token or request.cookies.get(COOKIE)
    record = db.scalar(select(RefreshToken).where(RefreshToken.digest == digest(raw))) if raw else None
    if not record or record.revoked or record.expires_at.replace(tzinfo=timezone.utc) <= now():
        raise HTTPException(401, "Session expired. Sign in again.")
    # Serialize refresh issuance and password resets on the user row.
    user = db.scalar(select(User).where(User.id == record.user_id).with_for_update())
    if not user or record.auth_version != user.auth_version:
        raise HTTPException(401, "Session expired.")
    result = db.execute(update(RefreshToken).where(RefreshToken.id == record.id, RefreshToken.revoked.is_(False)).values(revoked=True))
    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(401, "Session already renewed.")
    return issue(db, user, response, bool(body.refresh_token))

@router.post("/logout")
def logout(request: Request, response: Response, body: RefreshBody = RefreshBody(), db: Session = Depends(get_db)):
    origin_check(request)
    raw = body.refresh_token or request.cookies.get(COOKIE)
    if raw:
        db.execute(update(RefreshToken).where(RefreshToken.digest == digest(raw)).values(revoked=True))
        db.commit()
    response.delete_cookie(COOKIE, path="/", secure=settings().cookie_secure, httponly=True, samesite="strict")
    return {"success": True}

@router.get("/me")
@router.get("/profile")
def me(user: User = Depends(get_current_user)):
    return public_user(user)

@router.delete("/practice-data")
def delete_practice_data(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ids = select(CoachSession.id).where(CoachSession.user_id == user.id)
    db.query(CoachTurn).filter(CoachTurn.session_id.in_(ids)).delete(synchronize_session=False)
    db.query(CoachSession).filter_by(user_id=user.id).delete()
    db.query(CoachResume).filter_by(user_id=user.id).delete()
    db.commit()
    return {"success": True}


@router.get("/recovery-options")
def recovery_options(response: Response):
    response.headers["Cache-Control"] = "no-store"
    return {"email_enabled": email_available()}

@router.post("/forgot-password", status_code=202)
def forgot_password(data: EmailRequest, request: Request, response: Response, background: BackgroundTasks):
    origin_check(request)
    enforce("forgot-ip:"+request.client.host, 5, 900)
    enforce("forgot-email:"+digest(data.email), 3, 900)
    if not email_available():
        raise HTTPException(503, "Email recovery is not configured on this server. Use your saved recovery key.")
    # Perform account lookup and delivery after the same generic response.
    background.add_task(send_reset_link, data.email)
    response.headers["Cache-Control"] = "no-store"
    return {"message": "If an account exists, a password reset link will be sent. Check your inbox and spam folder."}

@router.post("/recovery-key")
def recovery_key(data: RecoveryKeyRequest, request: Request, response: Response,
                 user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    origin_check(request)
    enforce("recovery-key:"+str(user.id), 5, 900)
    locked = db.scalar(select(User).where(User.id == user.id).with_for_update().execution_options(populate_existing=True))
    if not locked or not verify_password(data.password, locked.password_hash):
        raise HTTPException(400, "Current password is incorrect.")
    raw = "rc_" + secrets.token_urlsafe(32)
    locked.recovery_digest = digest(raw)
    db.commit()
    response.headers["Cache-Control"] = "no-store"
    return {"recovery_key": raw}

@router.post("/reset-password")
def reset_password(data: PasswordReset, request: Request, response: Response, db: Session = Depends(get_db)):
    origin_check(request)
    enforce("reset-ip:"+request.client.host, 10, 900)
    enforce("reset-email:"+digest(data.email), 6, 900)
    invalid = HTTPException(400, "Reset link or recovery key is invalid, expired, or already used.")
    token = data.token.strip()
    token_digest = digest(token)
    user = db.scalar(select(User).where(User.email == data.email).with_for_update())
    if not user:
        raise invalid
    if token.startswith("rc_"):
        condition = User.recovery_digest == token_digest
        valid = secrets.compare_digest(user.recovery_digest or "", token_digest)
    elif token.startswith("pr_"):
        condition = (User.reset_digest == token_digest) & (User.reset_expires_at > now())
        valid = (secrets.compare_digest(user.reset_digest or "", token_digest)
                 and user.reset_expires_at is not None
                 and user.reset_expires_at.replace(tzinfo=timezone.utc) > now())
    else:
        raise invalid
    if not valid:
        raise invalid
    result = db.execute(update(User).where(User.id == user.id, condition).values(
        password_hash=hash_password(data.password), auth_version=User.auth_version+1,
        recovery_digest=None, reset_digest=None, reset_expires_at=None).execution_options(synchronize_session=False))
    if result.rowcount != 1:
        db.rollback()
        raise invalid
    db.execute(update(RefreshToken).where(RefreshToken.user_id == user.id).values(revoked=True))
    db.commit()
    response.delete_cookie(COOKIE, path="/", secure=settings().cookie_secure, httponly=True, samesite="strict")
    response.headers["Cache-Control"] = "no-store"
    return {"message": "Password updated. Sign in with your new password."}
