import pytest


def create_test_parcel(client, tracking_number="PT-TEST-001"):
    response = client.post(
        "/api/v1/parcels",
        json={
            "tracking_number": tracking_number,
            "sender_name": "Thet",
            "receiver_name": "Ahmed",
            "destination": "Bangkok, Thailand",
        },
    )
    return response


def test_create_parcel(client):
    response = create_test_parcel(client)

    assert response.status_code == 201

    data = response.json()
    assert data["tracking_number"] == "PT-TEST-001"
    assert data["status"] == "PENDING"
    assert data["sender_name"] == "Thet"


def test_create_duplicate_tracking_number(client):
    first = create_test_parcel(client)
    second = create_test_parcel(client)

    assert first.status_code == 201
    assert second.status_code == 409


def test_create_parcel_with_empty_sender(client):
    response = client.post(
        "/api/v1/parcels",
        json={
            "tracking_number": "PT-TEST-002",
            "sender_name": "   ",
            "receiver_name": "Ahmed",
            "destination": "Bangkok, Thailand",
        },
    )

    assert response.status_code == 422


def test_get_parcel_by_id(client):
    created = create_test_parcel(client)
    parcel_id = created.json()["id"]

    response = client.get(f"/api/v1/parcels/{parcel_id}")

    assert response.status_code == 200
    assert response.json()["id"] == parcel_id


def test_get_nonexistent_parcel(client):
    response = client.get(
        "/api/v1/parcels/00000000-0000-0000-0000-000000000000"
    )

    assert response.status_code == 404


def test_list_parcels_with_pagination(client):
    create_test_parcel(client, "PT-TEST-101")
    create_test_parcel(client, "PT-TEST-102")
    create_test_parcel(client, "PT-TEST-103")

    response = client.get("/api/v1/parcels?page=1&limit=2")

    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 3
    assert len(data["items"]) == 2
    assert data["page"] == 1
    assert data["limit"] == 2
    assert data["total_pages"] == 2


def test_filter_parcels_by_status(client):
    create_test_parcel(client, "PT-TEST-201")
    created = create_test_parcel(client, "PT-TEST-202")
    parcel_id = created.json()["id"]

    update_response = client.patch(
        f"/api/v1/parcels/{parcel_id}/status",
        json={"status": "PACKED"},
    )

    assert update_response.status_code == 200

    response = client.get("/api/v1/parcels?status=PACKED")

    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert response.json()["items"][0]["status"] == "PACKED"


def test_valid_status_progression(client):
    created = create_test_parcel(client)
    parcel_id = created.json()["id"]

    for next_status in ["PACKED", "SHIPPED", "DELIVERED"]:
        response = client.patch(
            f"/api/v1/parcels/{parcel_id}/status",
            json={"status": next_status},
        )

        assert response.status_code == 200
        assert response.json()["status"] == next_status


def test_cannot_skip_status(client):
    created = create_test_parcel(client)
    parcel_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/parcels/{parcel_id}/status",
        json={"status": "SHIPPED"},
    )

    assert response.status_code == 409


def test_cancel_pending_parcel(client):
    created = create_test_parcel(client)
    parcel_id = created.json()["id"]

    response = client.patch(
        f"/api/v1/parcels/{parcel_id}/status",
        json={"status": "CANCELLED"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "CANCELLED"


def test_cannot_change_final_status(client):
    created = create_test_parcel(client)
    parcel_id = created.json()["id"]

    client.patch(
        f"/api/v1/parcels/{parcel_id}/status",
        json={"status": "CANCELLED"},
    )

    response = client.patch(
        f"/api/v1/parcels/{parcel_id}/status",
        json={"status": "PACKED"},
    )

    assert response.status_code == 409