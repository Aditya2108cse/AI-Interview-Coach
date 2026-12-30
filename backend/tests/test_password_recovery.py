from datetime import timedelta
from urllib.parse import parse_qs, urlsplit
from sqlalchemy import select
from app.core.config import settings
from app.database.db import SessionLocal
from app.models.user import User
from app.models.coach import now
from app.services import password_recovery

EMAIL = "candidate@example.test"
OLD = "old-password-123"
NEW = "new-password-456"

def register(client, email=EMAIL):
    assert client.post("/auth/register", json={"name":"Candidate", "email":email, "password":OLD}).status_code == 201

def login(client, email=EMAIL, password=OLD):
    return client.post("/auth/login?native=true", json={"email":email, "password":password})

def bearer(result):
    return {"Authorization":"Bearer "+result.json()["access_token"]}

def reset(client, token, email=EMAIL, password=NEW):
    return client.post("/auth/reset-password",json={"email":email,"token":token,"password":password})

def test_recovery_key_revokes_sessions_and_single_use(client):
    register(client)
    register(client, "other@example.test")
    initial = login(client)
    headers = bearer(initial)
    assert client.post("/auth/recovery-key",json={"password":OLD}).status_code == 401
    assert client.post("/auth/recovery-key",headers=headers,json={"password":"wrong"}).status_code == 400
    previous = client.post("/auth/recovery-key",headers=headers,json={"password":OLD}).json()["recovery_key"]
    created = client.post("/auth/recovery-key",headers=headers,json={"password":OLD})
    assert created.status_code == 200 and created.headers["cache-control"] == "no-store"
    key = created.json()["recovery_key"]
    assert key.startswith("rc_") and key != previous
    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email==EMAIL))
        assert user.recovery_digest != key and len(user.recovery_digest)==64
    assert reset(client, previous).status_code == 400
    assert reset(client, key, "other@example.test").status_code == 400
    assert reset(client, key).status_code == 200
    assert reset(client, key).status_code == 400
    assert client.get("/auth/me",headers=headers).status_code == 401
    assert client.post("/auth/refresh",json={"refresh_token":initial.json()["refresh_token"]}).status_code == 401
    assert login(client).status_code == 401
    assert login(client,password=NEW).status_code == 200
    assert login(client,email="other@example.test").status_code == 200

def test_optional_email_reset(client, monkeypatch):
    register(client)
    monkeypatch.setenv("RESET_EMAIL_API_KEY","test-not-a-real-key")
    monkeypatch.setenv("RESET_EMAIL_FROM","sender@example.test")
    monkeypatch.setenv("RESET_PUBLIC_ORIGIN","https://coach.example.test")
    monkeypatch.setattr(settings(),"origins",settings().origins+["https://coach.example.test"])
    deliveries=[]
    monkeypatch.setattr(password_recovery,"deliver_email",lambda email,link: deliveries.append((email,link)))
    assert client.get("/auth/recovery-options").json()=={"email_enabled":True}
    unknown=client.post("/auth/forgot-password",json={"email":"unknown@example.test"})
    known=client.post("/auth/forgot-password",json={"email":EMAIL})
    assert known.status_code==unknown.status_code==202 and known.json()==unknown.json()
    assert len(deliveries)==1 and deliveries[0][0]==EMAIL
    link=urlsplit(deliveries[0][1]); assert link.netloc=="coach.example.test" and not link.query
    token=parse_qs(link.fragment)["token"][0]
    with SessionLocal() as db:
        user=db.scalar(select(User).where(User.email==EMAIL))
        assert user.reset_digest!=token and len(user.reset_digest)==64
        user.reset_expires_at=now()-timedelta(minutes=1)
        db.commit()
    assert reset(client,token).status_code==400
    assert client.post("/auth/forgot-password",json={"email":EMAIL}).status_code==202
    new_token=parse_qs(urlsplit(deliveries[-1][1]).fragment)["token"][0]
    assert token!=new_token
    assert reset(client,new_token).status_code==200
    assert reset(client,new_token).status_code==400

def test_disabled_email_and_origin(client,monkeypatch):
    monkeypatch.delenv("RESET_EMAIL_API_KEY",raising=False)
    assert client.get("/auth/recovery-options").json()=={"email_enabled":False}
    assert client.post("/auth/forgot-password",json={"email":EMAIL}).status_code==503
    assert client.post("/auth/reset-password",headers={"Origin":"https://untrusted.example"},json={"email":EMAIL,"token":"rc_"+"x"*43,"password":NEW}).status_code==403
