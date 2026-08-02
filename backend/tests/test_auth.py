def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_register_and_login(client):
    payload = {
        "full_name": "Test User",
        "email": "test.user@example.com",
        "password": "supersecret123",
    }
    register_response = client.post("/api/auth/register", json=payload)
    assert register_response.status_code == 201

    login_response = client.post(
        "/api/auth/login",
        json={"email": payload["email"], "password": payload["password"]},
    )
    assert login_response.status_code == 200
    assert "access_token" in login_response.json()


def test_duplicate_registration_returns_400(client):
    payload = {
        "full_name": "Dup User",
        "email": "dup.user@example.com",
        "password": "supersecret123",
    }
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    second = client.post("/api/auth/register", json=payload)
    assert second.status_code == 400
