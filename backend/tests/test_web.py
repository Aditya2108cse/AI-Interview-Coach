from fastapi.testclient import TestClient
from app.web import create_web_app
from app.core.config import Settings


def test_deployed_spa_api_and_native(client, tmp_path):
    (tmp_path / "index.html").write_text("<html>InterviewCoach</html>")
    (tmp_path / "app.js").write_text("console.log('test')")
    with TestClient(create_web_app(tmp_path), base_url="http://localhost:5173") as web:
        assert "InterviewCoach" in web.get("/").text
        assert "InterviewCoach" in web.get("/dashboard", headers={"Accept": "text/html"}).text
        assert web.get("/missing.js", headers={"Accept": "text/html"}).status_code == 404
        assert web.get("/api/unknown", headers={"Accept": "text/html"}).status_code == 404
        assert web.get("/api/healthz").json() == {"status": "ready"}
        assert web.get("/api/auth/me").status_code == 401
        assert web.get("/api/auth/me").headers["cache-control"] == "no-store"
        assert web.get("/").headers["x-content-type-options"] == "nosniff"
        assert web.get("/").headers["permissions-policy"] == "microphone=(self), camera=(self)"
        assert web.get("/").headers["x-frame-options"] == "DENY"
        credentials = {"name": "Test", "email": "web@example.test", "password": "secure-test-password"}
        assert web.post("/api/auth/register", json=credentials).status_code == 201
        creds = {k: v for k, v in credentials.items() if k != "name"}
        r = web.post("/api/auth/login", json=creds, headers={"Origin": "http://localhost:5173"})
        assert r.status_code == 200
        assert "HttpOnly" in r.headers["set-cookie"]
        assert web.post("/api/auth/refresh", headers={"Origin": "http://localhost:5173"}).status_code == 200
        preflight = web.options("/api/auth/login", headers={"Origin": "https://localhost",
            "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type"})
        assert preflight.status_code == 200
        assert preflight.headers["access-control-allow-origin"] == "https://localhost"
        native = web.post("/api/auth/login?native=true", json=creds, headers={"Origin": "https://localhost"})
        assert native.status_code == 200 and native.json()["refresh_token"]
        assert web.post("/api/auth/refresh", json={"refresh_token": native.json()["refresh_token"]},
            headers={"Origin": "https://localhost"}).status_code == 200


def test_render_config(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("DATABASE_URL", "postgresql://coach:example@database:5432/coach")
    monkeypatch.setenv("RENDER_EXTERNAL_URL", "https://coach.example")
    monkeypatch.setenv("CORS_ORIGINS", "https://localhost")
    cfg = Settings()
    assert cfg.database_url.startswith("postgresql+psycopg://")
    assert cfg.cookie_secure
    assert cfg.origins == ["https://localhost", "https://coach.example"]


def test_vercel_config(monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("VERCEL_URL", "coach-preview.vercel.app")
    monkeypatch.setenv("VERCEL_PROJECT_PRODUCTION_URL", "coach.vercel.app")
    monkeypatch.setenv("VERCEL_BRANCH_URL", "coach-git-feature.vercel.app")
    monkeypatch.setenv("DATABASE_URL", "postgresql://coach:example@database:5432/coach")
    monkeypatch.setenv("CORS_ORIGINS", "https://localhost")
    cfg = Settings()
    assert cfg.production and cfg.cookie_secure
    assert set(cfg.origins) == {"https://localhost", "https://coach.vercel.app",
                                "https://coach-preview.vercel.app", "https://coach-git-feature.vercel.app"}


def test_mobile_demo_database_guard(monkeypatch):
    import importlib.util
    from pathlib import Path
    import pytest

    spec = importlib.util.spec_from_file_location(
        "vercel_build", Path(__file__).resolve().parents[2] / "scripts" / "vercel_build.py"
    )
    build = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(build)
    env = {
        "COACH_DEPLOYMENT_PROFILE": "mobile-demo",
        "VERCEL_ENV": "production",
        "DATABASE_URL": "postgresql://app:dummy@demo-pooler.example.test/coach_mobile",
        "MIGRATION_DATABASE_URL": "postgresql://owner:dummy@demo.example.test/coach_mobile",
    }
    build.validate_deployment_database(env)
    for override in (
        {"VERCEL_ENV": "preview"},
        {"DATABASE_URL": "postgresql://app:dummy@demo-pooler.example.test/coach_preview"},
        {"MIGRATION_DATABASE_URL": "postgresql://owner:dummy@old.example.test/coach_mobile"},
        {"MIGRATION_DATABASE_URL": ""},
    ):
        with pytest.raises(RuntimeError):
            build.validate_deployment_database({**env, **override})
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("COACH_DEPLOYMENT_PROFILE", "mobile-demo")
    monkeypatch.setenv("DATABASE_URL", env["DATABASE_URL"])
    assert Settings().production
    monkeypatch.setenv("DATABASE_URL", env["DATABASE_URL"].replace("coach_mobile", "coach_preview"))
    with pytest.raises(RuntimeError, match="isolated"):
        Settings()
