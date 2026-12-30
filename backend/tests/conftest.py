import os, tempfile
from pathlib import Path
os.environ["SECRET_KEY"] = "test-only-random-secret-not-for-production-23456789"
os.environ["DATABASE_URL"] = "sqlite:///" + str(Path(tempfile.mkdtemp()) / "test.db")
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
