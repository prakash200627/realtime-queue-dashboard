def test_register_happy_path(client):
    res = client.post("/api/auth/register", json={
        "name": "Register Test User",
        "email": "testregister@example.com",
        "password": "strongpassword123",
        "role": "customer"
    })
    assert res.status_code == 201
    assert "token" in res.json
    assert res.json["user"]["email"] == "testregister@example.com"

def test_register_duplicate_email(client):
    client.post("/api/auth/register", json={
        "name": "User 1",
        "email": "duplicate@example.com",
        "password": "strongpassword123"
    })
    res = client.post("/api/auth/register", json={
        "name": "User 2",
        "email": "duplicate@example.com",
        "password": "differentpassword"
    })
    assert res.status_code == 400
    assert "Email already exists" in res.json["error"]

def test_login_happy_path(client):
    client.post("/api/auth/register", json={
        "name": "Login User",
        "email": "login@example.com",
        "password": "strongpassword123"
    })
    res = client.post("/api/auth/login", json={
        "email": "login@example.com",
        "password": "strongpassword123"
    })
    assert res.status_code == 200
    assert "token" in res.json

def test_login_wrong_password(client):
    client.post("/api/auth/register", json={
        "name": "Wrong Pass User",
        "email": "wrongpass@example.com",
        "password": "strongpassword123"
    })
    res = client.post("/api/auth/login", json={
        "email": "wrongpass@example.com",
        "password": "incorrectpassword"
    })
    assert res.status_code == 401
    assert "Invalid credentials" in res.json["error"]
