
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import auth, events, registrations

app = FastAPI(
    title=settings.APP_NAME,
    description="University Campus Event Registration API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://campus-event-registration-frontend.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(events.router)
app.include_router(registrations.router)


@app.get("/")
def root():
    return {"message": "Campus Event Registration API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
