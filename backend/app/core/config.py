from functools import lru_cache
from pathlib import Path
import os
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

class Settings:
    def __init__(self):
        self.production = os.getenv("APP_ENV") == "production"
        self.database_url = os.getenv("DATABASE_URL", "sqlite:///./coach.db")
        self.secret = os.getenv("SECRET_KEY", "")
        if len(self.secret) < 32 or self.secret == "supersecretkey123":
            raise RuntimeError("Set SECRET_KEY to a random secret of at least 32 characters.")
        self.origins = [x.strip() for x in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,https://localhost").split(",") if x.strip()]
        if "*" in self.origins:
            raise RuntimeError("Explicit CORS origins are required.")
        self.gemini_key = os.getenv("GEMINI_API_KEY", "")
        self.gemini_model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
        self.cookie_secure = self.production

@lru_cache
def settings():
    return Settings()
