
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.event import Event
from app.models.registration import Registration


def register_for_event(
    db: Session,
    user_id: int,
    event_id: int
):
    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    if event.starts_at <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is closed because the event has started"
        )

    registration = db.query(Registration).filter(
        Registration.user_id == user_id,
        Registration.event_id == event_id
    ).first()

    if registration and registration.status == "registered":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You are already registered for this event"
        )

    active_count = db.query(Registration).filter(
        Registration.event_id == event_id,
        Registration.status == "registered"
    ).count()

    if active_count >= event.capacity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Event is full"
        )

    if registration:
        registration.status = "registered"
    else:
        registration = Registration(
            user_id=user_id,
            event_id=event_id,
            status="registered"
        )
        db.add(registration)

    db.commit()
    db.refresh(registration)

    return registration


def cancel_registration(
    db: Session,
    user_id: int,
    registration_id: int
):
    registration = db.query(Registration).filter(
        Registration.id == registration_id
    ).first()

    if not registration:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found"
        )

    if registration.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only cancel your own registration"
        )

    if registration.status != "registered":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is not active"
        )

    registration.status = "cancelled"

    db.commit()
    db.refresh(registration)

    return registration


def get_event_attendees(
    db: Session,
    event_id: int,
    organizer_id: int
):
    event = db.query(Event).filter(
        Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    if event.organizer_id != organizer_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the event organizer can view attendees"
        )

    return db.query(Registration).options(
        joinedload(Registration.user)
    ).filter(
        Registration.event_id == event_id,
        Registration.status == "registered"
    ).all()
