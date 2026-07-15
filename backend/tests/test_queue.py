import pytest

def test_counter_auth(client):
    res = client.post("/api/counters", json={"name": "C1"})
    assert res.status_code == 401

def test_counter_role_protection(client, customer_headers):
    res = client.post("/api/counters", json={"name": "C1"}, headers=customer_headers)
    assert res.status_code == 403

def test_counter_crud_flow(client, admin_headers):
    # Add Counter
    res = client.post("/api/counters", json={"name": "Counter 1", "avg_service_time": 2.5}, headers=admin_headers)
    assert res.status_code == 201
    counter_id = res.json["id"]

    # Get Counters
    res = client.get("/api/counters")
    assert res.status_code == 200
    assert len(res.json) == 1
    assert res.json[0]["name"] == "Counter 1"

    # Delete Counter
    res = client.delete(f"/api/counters/{counter_id}", headers=admin_headers)
    assert res.status_code == 200
    assert "Counter deleted successfully" in res.json["message"]

def test_ticket_flow(client, admin_headers, customer_headers):
    # Setup Queue
    res = client.post("/api/queues", json={"name": "Support Queue"}, headers=admin_headers)
    assert res.status_code == 201
    queue_id = res.json["id"]

    # Create Ticket
    res = client.post("/api/tickets", json={"queue_id": queue_id, "priority": "VIP"}, headers=customer_headers)
    assert res.status_code == 201
    assert res.json["status"] == "WAITING"
    assert res.json["priority"] == "VIP"
    ticket_id = res.json["id"]

    # Register operator
    client.post("/api/auth/register", json={
        "name": "Operator User",
        "email": "operator@example.com",
        "password": "securepassword123",
        "role": "operator"
    })
    login_res = client.post("/api/auth/login", json={
        "email": "operator@example.com",
        "password": "securepassword123"
    })
    op_token = login_res.json["token"]
    op_headers = {"Authorization": f"Bearer {op_token}"}

    # Setup Counter
    counter_res = client.post("/api/counters", json={"name": "Counter Support"}, headers=admin_headers)
    counter_id = counter_res.json["id"]

    # Create another ticket to trigger AI queue allocation
    res = client.post("/api/tickets", json={"queue_id": queue_id, "priority": "NORMAL"}, headers=customer_headers)
    assert res.status_code == 201
    ticket2_id = res.json["id"]

    # Fetch Operator Active Tickets
    active_res = client.get(f"/api/tickets/active?counter_id={counter_id}", headers=op_headers)
    assert active_res.status_code == 200
