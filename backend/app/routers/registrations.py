
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.models.registration import Registration
from app.models.event import Event
from app.schemas.registration import (
    RegistrationCreate,
    RegistrationResponse,
    MyRegistrationResponse,
)
from app.services.registration_service import (
    register_for_event,
    cancel_registration,
)

router = APIRouter(
    prefix="/registrations",
    tags=["Registrations"],
)


@router.post(
    "/",
    response_model=RegistrationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_registration(
    registration_data: RegistrationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return register_for_event(
        db=db,
        user_id=current_user.id,
        event_id=registration_data.event_id,
    )


@router.delete("/{registration_id}", response_model=RegistrationResponse)
def delete_registration(
    registration_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return cancel_registration(
        db=db,
        registration_id=registration_id,
        user_id=current_user.id,
    )


@router.get("/my", response_model=list[MyRegistrationResponse])
def get_my_registrations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    registrations = (
        db.query(Registration)
        .join(Event, Registration.event_id == Event.id)
        .filter(
            Registration.user_id == current_user.id,
            Registration.status == "registered",
        )
        .order_by(Registration.registered_at.desc())
        .all()
    )

    return registrations
