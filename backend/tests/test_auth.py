def register(client, email="user@example.com"):
    return client.post("/auth/register", json={"name":"Candidate","email":email,"password":"strong-pass-123"})

def login(client, email="user@example.com"):
    return client.post("/auth/login", json={"email":email,"password":"strong-pass-123"})

def test_registration_and_refresh(client):
    assert register(client).status_code == 201
    assert register(client).status_code == 409
    response = login(client)
    assert response.status_code == 200
    assert "HttpOnly" in response.headers["set-cookie"]
    assert "refresh_token" not in response.json()
    token = response.json()["access_token"]
    assert client.get("/auth/me",headers={"Authorization":f"Bearer {token}"}).json()["email"] == "user@example.com"
    assert client.post("/auth/refresh").status_code == 200
    assert client.post("/auth/logout").status_code == 200
    assert client.post("/auth/refresh").status_code == 401

def test_no_auth_or_bad_origin(client):
    assert client.get("/auth/me").status_code == 401
    assert client.delete("/auth/practice-data").status_code == 401
    assert client.post("/auth/refresh",headers={"Origin":"https://untrusted.example"}).status_code == 403

def test_native_rotation(client):
    register(client)
    response = client.post("/auth/login?native=true",json={"email":"user@example.com","password":"strong-pass-123"}).json()
    raw = response["refresh_token"]
    assert client.post("/auth/refresh",json={"refresh_token":raw}).status_code == 200
    assert client.post("/auth/refresh",json={"refresh_token":raw}).status_code == 401
