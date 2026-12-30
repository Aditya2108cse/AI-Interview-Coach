"""Optional HTTPS email delivery. No plaintext reset tokens are persisted or logged."""
from datetime import timedelta
from hashlib import sha256
import logging
import os
import secrets
from urllib.parse import urlencode, urlsplit
import httpx
from sqlalchemy import select
from app.core.config import settings
from app.database.db import SessionLocal
from app.models.coach import now
from app.models.user import User

logger = logging.getLogger(__name__)

def email_origin():
    # Only deployment configuration can specify the reset destination.
    configured = os.getenv("RESET_PUBLIC_ORIGIN", "").rstrip("/")
    vercel = os.getenv("VERCEL_URL", "")
    origin = configured or ("https://" + vercel if vercel.endswith(".vercel.app") else "")
    parts = urlsplit(origin)
    if (parts.scheme == "https" and origin in settings().origins and parts.hostname
            and not parts.username and not parts.password and not parts.path and not parts.query and not parts.fragment):
        return origin
    return ""

def email_available():
    return bool(os.getenv("RESET_EMAIL_API_KEY") and os.getenv("RESET_EMAIL_FROM") and email_origin())

def deliver_email(email, link):
    with httpx.Client(timeout=8.0, follow_redirects=False) as client:
        response = client.post("https://api.brevo.com/v3/smtp/email",
            headers={"api-key": os.environ["RESET_EMAIL_API_KEY"]},
            json={"sender": {"email": os.environ["RESET_EMAIL_FROM"], "name": "InterviewCoach"},
                  "to": [{"email": email}], "subject": "Reset your InterviewCoach password",
                  "textContent": "Use this one-time link within 30 minutes to reset your password:\n\n"
                  + link + "\n\nIf you did not request this, you can ignore this email."})
        response.raise_for_status()

def send_reset_link(email):
    if not email_available():
        return
    try:
        with SessionLocal() as db:
            user = db.scalar(select(User).where(User.email == email).with_for_update())
            if not user:
                return
            raw = "pr_" + secrets.token_urlsafe(32)
            user.reset_digest = sha256(raw.encode()).hexdigest()
            user.reset_expires_at = now() + timedelta(minutes=30)
            db.commit()
        link = email_origin() + "/reset-password#" + urlencode({"email": email, "token": raw})
        deliver_email(email, link)
    except Exception:
        # Never log the email, credential, reset link, or provider response body.
        logger.warning("Password reset email could not be delivered.")
