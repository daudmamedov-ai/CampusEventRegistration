
def test_successful_registration(client):
    response = client.post(
        "/auth/register",
        json={
            "email": "newstudent@example.com",
            "password": "Password123",
            "full_name": "New Student",
        },
    )

    assert response.status_code == 201
    assert response.json()["email"] == "newstudent@example.com"


def test_successful_login(client, test_user):
    response = client.post(
        "/auth/login",
        json={
            "email": "student@example.com",
            "password": "Student12345",
        },
    )

    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"


def test_protected_endpoint_without_token(client):
    response = client.post(
        "/events/",
        json={
            "title": "Protected Event",
            "description": "Test",
            "location": "University Hall",
            "starts_at": "2027-01-20T10:00:00Z",
            "ends_at": "2027-01-20T12:00:00Z",
            "capacity": 50,
        },
    )

    assert response.status_code in (401, 403)
