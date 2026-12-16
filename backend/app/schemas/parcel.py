
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.parcel import ParcelStatus


class ParcelCreate(BaseModel):
    tracking_number: str = Field(min_length=1, max_length=50)
    sender_name: str = Field(min_length=1, max_length=150)
    receiver_name: str = Field(min_length=1, max_length=150)
    destination: str = Field(min_length=1, max_length=255)

    @field_validator(
        "tracking_number",
        "sender_name",
        "receiver_name",
        "destination",
    )
    @classmethod
    def validate_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty or whitespace.")
        return value


class ParcelStatusUpdate(BaseModel):
    status: ParcelStatus


class ParcelResponse(BaseModel):
    id: UUID
    tracking_number: str
    sender_name: str
    receiver_name: str
    destination: str
    status: ParcelStatus
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ParcelListResponse(BaseModel):
    items: list[ParcelResponse]
    total: int
    page: int
    limit: int
    total_pages: int
