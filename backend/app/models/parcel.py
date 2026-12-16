
import enum
import uuid

from datetime import datetime, timezone

from sqlalchemy import (
    DateTime,
    Enum,
    Index,
    String,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class ParcelStatus(str, enum.Enum):
    PENDING = "PENDING"
    PACKED = "PACKED"
    SHIPPED = "SHIPPED"
    DELIVERED = "DELIVERED"
    CANCELLED = "CANCELLED"


class Parcel(Base):
    __tablename__ = "parcels"

    __table_args__ = (
        Index("ix_parcels_status_created_at", "status", "created_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    tracking_number: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
        index=True,
    )

    sender_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    receiver_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    destination: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    status: Mapped[ParcelStatus] = mapped_column(
        Enum(
            ParcelStatus,
            name="parcel_status",
            native_enum=False,
            validate_strings=True,
        ),
        nullable=False,
        default=ParcelStatus.PENDING,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
