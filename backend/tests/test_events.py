
from datetime import datetime, timedelta, timezone


def future_event_data():
    start = datetime.now(timezone.utc) + timedelta(days=10)

    return {
        "title": "Test Campus Event",
        "description": "Automated test event",
        "location": "University Main Hall",
        "starts_at": start.isoformat(),
        "ends_at": (start + timedelta(hours=2)).isoformat(),
        "capacity": 50,
    }


def test_successful_event_creation(client, auth_headers):
    response = client.post(
        "/events/",
        json=future_event_data(),
        headers=auth_headers,
    )

    assert response.status_code == 201
    assert response.json()["title"] == "Test Campus Event"
    assert response.json()["capacity"] == 50


def test_another_user_cannot_update_event(client, auth_headers):
    # First user creates an event.
    create_response = client.post(
        "/events/",
        json=future_event_data(),
        headers=auth_headers,
    )

    assert create_response.status_code == 201
    event_id = create_response.json()["id"]

    # Register a second user.
    register_response = client.post(
        "/auth/register",
        json={
            "email": "another@example.com",
            "password": "Another12345",
            "full_name": "Another Student",
        },
    )

    assert register_response.status_code == 201

    # Log in as the second user.
    login_response = client.post(
        "/auth/login",
        json={
            "email": "another@example.com",
            "password": "Another12345",
        },
    )

    assert login_response.status_code == 200

    second_token = login_response.json()["access_token"]
    second_headers = {
        "Authorization": f"Bearer {second_token}"
    }

    # The second user tries to update the first user's event.
    update_response = client.patch(
        f"/events/{event_id}",
        json={"title": "Hacked Event"},
        headers=second_headers,
    )

    assert update_response.status_code == 403


def test_invalid_event_capacity_rejected(client, auth_headers):
    event_data = future_event_data()
    event_data["capacity"] = 0

    response = client.post(
        "/events/",
        json=event_data,
        headers=auth_headers,
    )

    assert response.status_code == 422
