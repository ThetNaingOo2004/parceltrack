
from math import ceil
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.parcel import Parcel, ParcelStatus
from app.schemas.parcel import ParcelCreate

from sqlalchemy import select

from app.services.cache_service import (
    get_parcel_cache,
    set_parcel_cache,
    invalidate_parcel_cache,
)
from app.schemas.parcel import ParcelResponse

def create_parcel(db: Session, data: ParcelCreate) -> Parcel:
    parcel = Parcel(
        tracking_number=data.tracking_number,
        sender_name=data.sender_name,
        receiver_name=data.receiver_name,
        destination=data.destination,
        status=ParcelStatus.PENDING,
    )

    db.add(parcel)

    try:
        db.commit()
        db.refresh(parcel)
        return parcel
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Tracking number already exists.",
        )



def get_parcel_by_id(db: Session, parcel_id: UUID):

    # 1. Try Redis first.
    cached_parcel = get_parcel_cache(parcel_id)

    if cached_parcel is not None:
        return cached_parcel

    # 2. If cache misses, retrieve from PostgreSQL.
    parcel = db.get(Parcel, parcel_id)

    if parcel is None:
        raise HTTPException(
            status_code=404,
            detail="Parcel not found.",
        )

    # 3. Convert database model into JSON-compatible data.
    parcel_data = ParcelResponse.model_validate(
        parcel
    ).model_dump(mode="json")

    # 4. Save parcel details in Redis.
    set_parcel_cache(parcel_id, parcel_data)

    return parcel



def get_parcels(
    db: Session,
    page: int = 1,
    limit: int = 10,
    parcel_status: ParcelStatus | None = None,
):
    query = select(Parcel)
    count_query = select(func.count()).select_from(Parcel)

    if parcel_status is not None:
        query = query.where(Parcel.status == parcel_status)
        count_query = count_query.where(Parcel.status == parcel_status)

    total = db.scalar(count_query) or 0

    offset = (page - 1) * limit

    query = (
        query
        .order_by(Parcel.created_at.desc(), Parcel.id.desc())
        .offset(offset)
        .limit(limit)
    )

    parcels = db.scalars(query).all()

    return {
        "items": parcels,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": ceil(total / limit) if total else 0,
    }



def update_parcel_status(
    db: Session,
    parcel_id: UUID,
    new_status: ParcelStatus,
) -> Parcel:

    # Lock the row to prevent concurrent status updates.
    statement = (
        select(Parcel)
        .where(Parcel.id == parcel_id)
        .with_for_update()
    )

    parcel = db.scalar(statement)

    if parcel is None:
        raise HTTPException(
            status_code=404,
            detail="Parcel not found.",
        )

    current_status = parcel.status

    # Final statuses cannot be modified.
    if current_status in (
        ParcelStatus.DELIVERED,
        ParcelStatus.CANCELLED,
    ):
        raise HTTPException(
            status_code=409,
            detail=f"{current_status.value} is a final status.",
        )

    # Cancellation is allowed only before shipping.
    if new_status == ParcelStatus.CANCELLED:
        if current_status not in (
            ParcelStatus.PENDING,
            ParcelStatus.PACKED,
        ):
            raise HTTPException(
                status_code=409,
                detail="Cancellation is only allowed for PENDING or PACKED parcels.",
            )

    else:
        allowed_transitions = {
            ParcelStatus.PENDING: ParcelStatus.PACKED,
            ParcelStatus.PACKED: ParcelStatus.SHIPPED,
            ParcelStatus.SHIPPED: ParcelStatus.DELIVERED,
        }

        expected_status = allowed_transitions.get(current_status)

        if new_status != expected_status:
            raise HTTPException(
                status_code=409,
                detail=(
                    f"Invalid status transition: "
                    f"{current_status.value} -> {new_status.value}."
                ),
            )

    parcel.status = new_status

    try:
        db.commit()
        db.refresh(parcel)
    except Exception:
        db.rollback()
        raise

    # Remove cached parcel details after successful update.
    invalidate_parcel_cache(parcel_id)

    return parcel

