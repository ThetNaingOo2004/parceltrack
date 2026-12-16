import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db
from app.main import app
from app.models import Parcel

TEST_DATABASE_URL = os.getenv(
    "TEST_DATABASE_URL",
    "postgresql+psycopg://parcel_user:parcel_password@localhost:5432/parceltrack_test",
)

test_engine = create_engine(TEST_DATABASE_URL, pool_pre_ping=True)

TestingSessionLocal = sessionmaker(
    bind=test_engine,
    autoflush=False,
    autocommit=False,
)


@pytest.fixture()
def db_session():
    # These operations only affect parceltrack_test.
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=test_engine)


@pytest.fixture()
def client(db_session, monkeypatch):
    def override_get_db():
        yield db_session

    # Prevent tests from depending on a running Redis server.
    from app.services import parcel_service

    monkeypatch.setattr(
        parcel_service, "get_parcel_cache", lambda parcel_id: None
    )
    monkeypatch.setattr(
        parcel_service, "set_parcel_cache", lambda parcel_id, data: None
    )
    monkeypatch.setattr(
        parcel_service, "invalidate_parcel_cache", lambda parcel_id: None
    )

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()