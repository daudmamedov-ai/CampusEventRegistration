
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.models.event import Event
from app.models.registration import Registration

from app.schemas.event import (
    EventCreate,
    EventUpdate,
    EventResponse,
)

from app.schemas.registration import AttendeeResponse

from app.services.event_service import (
    create_event,
    get_events,
    get_event,
    update_event,
    delete_event,
)


router = APIRouter(
    prefix="/events",
    tags=["Events"]
)


@router.post(
    "/",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED
)
def create_new_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return create_event(
        db=db,
        event_data=event_data,
        organizer_id=current_user.id
    )


@router.get("/", response_model=list[EventResponse])
def read_events(db: Session = Depends(get_db)):
    return get_events(db)


@router.get("/{event_id}", response_model=EventResponse)
def read_event(
    event_id: int,
    db: Session = Depends(get_db)
):
    return get_event(db, event_id)


@router.patch("/{event_id}", response_model=EventResponse)
def update_existing_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return update_event(
        db=db,
        event_id=event_id,
        organizer_id=current_user.id,
        event_data=event_data,
        is_admin=current_user.role == "admin"
    )


@router.delete("/{event_id}")
def delete_existing_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return delete_event(
        db=db,
        event_id=event_id,
        organizer_id=current_user.id,
        is_admin=current_user.role == "admin"
    )


@router.get(
    "/{event_id}/attendees",
    response_model=list[AttendeeResponse]
)
def get_event_attendees(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    if (
        event.organizer_id != current_user.id
        and current_user.role != "admin"
    ):
        raise HTTPException(
            status_code=403,
            detail="Only the event organizer or an administrator can view attendees"
        )

    registrations = (
        db.query(Registration)
        .options(joinedload(Registration.user))
        .filter(
            Registration.event_id == event_id,
            Registration.status == "registered"
        )
        .all()
    )

    return registrations
