"""Vercel FastAPI entry point; reuses the same-origin application."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "backend"))

from app.web import create_web_app

app = create_web_app(ROOT / "frontend" / "dist")
