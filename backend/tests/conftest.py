import os, tempfile
from pathlib import Path
os.environ["SECRET_KEY"] = "test-only-random-secret-not-for-production-23456789"
test_url = os.environ.get("COACH_TEST_DATABASE_URL")
if test_url:
    from sqlalchemy.engine import make_url
    parsed = make_url(test_url)
    if parsed.get_backend_name() != "postgresql" or not (parsed.database or "").endswith("_test"):
        raise RuntimeError("COACH_TEST_DATABASE_URL must point to a dedicated PostgreSQL database ending in _test; tests recreate its tables.")
os.environ["DATABASE_URL"] = test_url or "sqlite:///" + str(Path(tempfile.mkdtemp()) / "test.db")
os.environ["APP_ENV"] = "development"
os.environ["GEMINI_API_KEY"] = ""
import pytest
from fastapi.testclient import TestClient
from app.database.db import engine
from app.database.base import Base
from app.main import app
from app.core.rate_limit import _buckets

@pytest.fixture
def client():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    _buckets.clear()
    with TestClient(app) as c:
        yield c
