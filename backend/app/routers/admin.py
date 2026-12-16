
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.auth import require_admin
from app.core.database import get_db

from app.models.event import Event
from app.models.registration import Registration
from app.models.user import User

from app.schemas.user import UserResponse, UserStatusUpdate


router = APIRouter(
    prefix="/admin",
    tags=["Administration"]
)


@router.get("/users", response_model=list[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    return db.query(User).order_by(
        User.created_at.desc()
    ).all()


@router.patch(
    "/users/{user_id}/status",
    response_model=UserResponse
)
def update_user_status(
    user_id: int,
    status_data: UserStatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.id == admin.id and not status_data.is_active:
        raise HTTPException(
            status_code=400,
            detail="You cannot deactivate your own administrator account"
        )

    if user.role == "admin":
        raise HTTPException(
            status_code=400,
            detail="Administrator accounts cannot be deactivated here"
        )

    user.is_active = status_data.is_active

    db.commit()
    db.refresh(user)

    return user


@router.get("/overview")
def get_overview(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    return {
        "users": db.query(User).count(),
        "active_users": db.query(User).filter(
            User.is_active.is_(True)
        ).count(),
        "events": db.query(Event).count(),
        "registrations": db.query(Registration).filter(
            Registration.status == "registered"
        ).count()
    }
