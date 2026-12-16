
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.parcel import ParcelStatus
from app.schemas.parcel import (
    ParcelCreate,
    ParcelListResponse,
    ParcelResponse,
    ParcelStatusUpdate,
)
from app.services.parcel_service import (
    create_parcel,
    get_parcel_by_id,
    get_parcels,
    update_parcel_status,
)
from app.services.parcel_service import (
    create_parcel,
    get_parcel_by_id,
    get_parcels,
)

router = APIRouter(
    prefix="/parcels",
    tags=["Parcels"],
)


@router.post(
    "",
    response_model=ParcelResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_new_parcel(
    data: ParcelCreate,
    db: Session = Depends(get_db),
):
    return create_parcel(db, data)


@router.get(
    "",
    response_model=ParcelListResponse,
)
def list_parcels(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    parcel_status: ParcelStatus | None = Query(
        default=None,
        alias="status",
    ),
    db: Session = Depends(get_db),
):
    return get_parcels(
        db=db,
        page=page,
        limit=limit,
        parcel_status=parcel_status,
    )


@router.get(
    "/{parcel_id}",
    response_model=ParcelResponse,
)
def retrieve_parcel(
    parcel_id: UUID,
    db: Session = Depends(get_db),
):
    return get_parcel_by_id(db, parcel_id)


@router.patch(
    "/{parcel_id}/status",
    response_model=ParcelResponse,
)
def change_parcel_status(
    parcel_id: UUID,
    data: ParcelStatusUpdate,
    db: Session = Depends(get_db),
):
    return update_parcel_status(
        db=db,
        parcel_id=parcel_id,
        new_status=data.status,
    )

