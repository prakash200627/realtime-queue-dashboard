import os
import pytest

os.environ["FLASK_ENV"] = "testing"
os.environ["DATABASE_URL"] = os.environ.get("TEST_DATABASE_URL", "sqlite:///:memory:")
os.environ["JWT_SECRET_KEY"] = "test-jwt-secret-key"
os.environ["SECRET_KEY"] = "test-secret-key"

from app import create_app
from app.extensions import db

@pytest.fixture
def app():
    app = create_app()
    app.config.update({
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": os.environ["DATABASE_URL"]
    })

    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()

@pytest.fixture
def client(app):
    return app.test_client()

@pytest.fixture
def admin_headers(client):
    client.post("/api/auth/register", json={
        "name": "Admin User",
        "email": "admin@example.com",
        "password": "securepassword123",
        "role": "admin"
    })
    res = client.post("/api/auth/login", json={
        "email": "admin@example.com",
        "password": "securepassword123"
    })
    token = res.json["token"]
    return {"Authorization": f"Bearer {token}"}

@pytest.fixture
def customer_headers(client):
    client.post("/api/auth/register", json={
        "name": "Customer User",
        "email": "customer@example.com",
        "password": "securepassword123",
        "role": "customer"
    })
    res = client.post("/api/auth/login", json={
        "email": "customer@example.com",
        "password": "securepassword123"
    })
    token = res.json["token"]
    return {"Authorization": f"Bearer {token}"}
