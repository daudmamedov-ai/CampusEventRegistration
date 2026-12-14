
from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.schemas.event import EventResponse


class RegistrationCreate(BaseModel):
    event_id: int


class RegistrationResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    status: str
    registered_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AttendeeUserResponse(BaseModel):
    id: int
    email: str
    full_name: str | None = None

    model_config = ConfigDict(from_attributes=True)


class MyRegistrationResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    status: str
    registered_at: datetime
    event: EventResponse

    model_config = ConfigDict(from_attributes=True)


class AttendeeResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    status: str
    registered_at: datetime
    user: AttendeeUserResponse

    model_config = ConfigDict(from_attributes=True)
