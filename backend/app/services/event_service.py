
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.registration import Registration
from app.schemas.event import EventCreate, EventUpdate


def create_event(db: Session, event_data: EventCreate, organizer_id: int):
    new_event = Event(
        **event_data.model_dump(),
        organizer_id=organizer_id
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


def get_events(db: Session):
    return db.query(Event).order_by(Event.starts_at).all()


def get_event(db: Session, event_id: int):
    event = db.query(Event).filter(Event.id == event_id).first()

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    return event


def update_event(
    db: Session,
    event_id: int,
    organizer_id: int,
    event_data: EventUpdate,
    is_admin: bool = False
):
    event = get_event(db, event_id)

    if event.organizer_id != organizer_id and not is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the event organizer or an administrator can update this event"
        )

    update_data = event_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(event, field, value)

    if event.starts_at and event.ends_at and event.ends_at <= event.starts_at:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="End time must be after start time"
        )

    db.commit()
    db.refresh(event)

    return event


def delete_event(
    db: Session,
    event_id: int,
    organizer_id: int,
    is_admin: bool = False
):
    event = get_event(db, event_id)

    if event.organizer_id != organizer_id and not is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the event organizer or an administrator can delete this event"
        )

    db.query(Registration).filter(
        Registration.event_id == event_id
    ).delete(synchronize_session=False)

    db.delete(event)
    db.commit()

    return {"message": "Event deleted successfully"}
