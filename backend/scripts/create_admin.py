
import os
import sys
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parents[1]

load_dotenv(BACKEND_DIR / ".env")

sys.path.insert(0, str(BACKEND_DIR))

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User


def main():
    email = os.getenv("ADMIN_EMAIL", "").strip().lower()
    password = os.getenv("ADMIN_PASSWORD", "")
    full_name = os.getenv(
        "ADMIN_FULL_NAME",
        "Campus Administrator"
    ).strip()

    if not email or not password:
        raise SystemExit(
            "Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env"
        )

    if len(password) < 12:
        raise SystemExit(
            "ADMIN_PASSWORD must contain at least 12 characters."
        )

    db = SessionLocal()

    try:
        other_admin = db.query(User).filter(
            User.role == "admin",
            User.email != email
        ).first()

        if other_admin:
            raise SystemExit(
                "Another administrator already exists: "
                + other_admin.email
            )

        user = db.query(User).filter(
            User.email == email
        ).first()

        if user is None:
            user = User(
                email=email,
                full_name=full_name,
                hashed_password=hash_password(password),
                role="admin",
                is_active=True
            )

            db.add(user)
            message = "Administrator account created."

        else:
            user.full_name = full_name or user.full_name
            user.hashed_password = hash_password(password)
            user.role = "admin"
            user.is_active = True

            message = "Existing account promoted to administrator."

        db.commit()

        print(message)
        print(f"Admin email: {email}")
        print("Password was not printed.")

    finally:
        db.close()


if __name__ == "__main__":
    main()
