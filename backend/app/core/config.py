from functools import lru_cache
from pathlib import Path
import os
from urllib.parse import urlsplit
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

class Settings:
    def __init__(self):
        self.production = os.getenv("APP_ENV") == "production" or bool(os.getenv("VERCEL"))
        self.database_url = os.getenv("DATABASE_URL", "sqlite:///./coach.db")
        # Render and other managed PostgreSQL providers use a generic DSN.
        # psycopg v3 is the installed production driver.
        for prefix in ("postgres://", "postgresql://"):
            if self.database_url.startswith(prefix):
                self.database_url = "postgresql+psycopg://" + self.database_url[len(prefix):]
                break
        if self.production and not self.database_url.startswith("postgresql+psycopg://"):
            raise RuntimeError("Production requires a persistent PostgreSQL database.")
        if os.getenv("COACH_DEPLOYMENT_PROFILE") == "mobile-demo" and (
            not self.production or urlsplit(self.database_url).path != "/coach_mobile"
        ):
            raise RuntimeError("Mobile demo requires its isolated PostgreSQL database.")
        self.secret = os.getenv("SECRET_KEY", "")
        if len(self.secret) < 32 or self.secret == "supersecretkey123":
            raise RuntimeError("Set SECRET_KEY to a random secret of at least 32 characters.")
        default_origins = "https://localhost" if self.production else "http://localhost:5173,http://127.0.0.1:5173,https://localhost"
        self.origins = [x.strip().rstrip("/") for x in os.getenv("CORS_ORIGINS", default_origins).split(",") if x.strip()]
        render_url = os.getenv("RENDER_EXTERNAL_URL", "")
        if render_url:
            parsed = urlsplit(render_url)
            if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password or parsed.path not in ("", "/") or parsed.query or parsed.fragment:
                raise RuntimeError("RENDER_EXTERNAL_URL must be an HTTPS origin.")
            origin = parsed.scheme + "://" + parsed.netloc
            if origin not in self.origins:
                self.origins.append(origin)
        for var in ("VERCEL_URL", "VERCEL_PROJECT_PRODUCTION_URL", "VERCEL_BRANCH_URL"):
            host = os.getenv(var, "")
            if host and host.endswith(".vercel.app") and all(c.isalnum() or c in ".-" for c in host):
                origin = "https://" + host
                if origin not in self.origins:
                    self.origins.append(origin)
        if "*" in self.origins:
            raise RuntimeError("Explicit CORS origins are required.")
        self.gemini_key = os.getenv("GEMINI_API_KEY", "") if os.getenv("GEMINI_ENABLED","true").lower() == "true" else ""
        self.gemini_model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
        self.ai_daily_limit = int(os.getenv("AI_DAILY_LIMIT", "30"))
        if not 1 <= self.ai_daily_limit <= 10000:
            raise RuntimeError("AI_DAILY_LIMIT must be between 1 and 10000.")
        self.cookie_secure = self.production

@lru_cache
def settings():
    return Settings()
