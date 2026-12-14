# Campus Event Registration

## 1. Project Overview

Campus Event Registration is a web application that allows students to browse campus events and register for them. Organizers can create, update, and delete events, as well as view the list of registered attendees.

The project was developed as a university assignment for Web Programming Fundamentals.

## 2. Main Features

### Student
- Register and log in.
- Browse available campus events.
- View event details.
- Register for an event.
- View personal registrations.
- Cancel an active registration.

### Organizer
- Create new events.
- Edit and delete their own events.
- View event information.
- View the list of attendees for their events.

### Security and Validation
- JWT-based authentication.
- Password hashing using Argon2.
- Protected API endpoints.
- Role and ownership checks.
- Prevention of duplicate active registrations.
- Validation of event capacity and start time.

## 3. Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript (Vanilla JS)
- Fetch API

**Backend**
- Python
- FastAPI
- Pydantic

**Database**
- PostgreSQL
- SQLAlchemy 2.x
- Alembic

**Authentication**
- JWT
- Argon2

**Testing**
- Pytest
- FastAPI TestClient
- HTTPX

## 4. Project Structure

```text
CampusEventRegistration/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── migrations/
│   ├── tests/
│   ├── .env
│   ├── alembic.ini
│   └── requirements.txt
│
├── frontend/
│   ├── index.html
│   ├── css/
│   └── js/
│
└── README.md
```

## 5. Installation and Setup

### Requirements
- Python
- PostgreSQL
- Visual Studio Code or another code editor

### Step 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd CampusEventRegistration
```

### Step 2. Create and activate a virtual environment

Windows PowerShell:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### Step 3. Install dependencies

```powershell
cd backend
pip install -r requirements.txt
```

### Step 4. Configure environment variables

Create a `.env` file inside the `backend` directory.

Configure the following variables:

```env
DATABASE_URL=postgresql+psycopg://USERNAME:PASSWORD@localhost:5432/campus_events
TEST_DATABASE_URL=postgresql+psycopg://USERNAME:PASSWORD@localhost:5432/campus_events_test
SECRET_KEY=YOUR_SECRET_KEY
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Replace the placeholder values with your local PostgreSQL credentials and a secure secret key.

### Step 5. Run database migrations

```powershell
alembic upgrade head
```

### Step 6. Start the backend

```powershell
python -m uvicorn app.main:app --reload
```

The API will be available at:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### Step 7. Run the frontend

Open `frontend/index.html` in a browser or use the VS Code Live Server extension.

## 6. Database Models

The application uses three main database tables:

- **Users** — stores user accounts and authentication information.
- **Events** — stores event details and organizer information.
- **Registrations** — connects users with events and stores registration status.

The database uses relationships between users, events, and registrations.

## 7. API Functionality

The backend provides endpoints for:

- User registration and login.
- Event creation and retrieval.
- Event updating and deletion.
- Student event registration.
- Registration cancellation.
- Retrieving personal registrations.
- Retrieving event attendees for organizers.

## 8. Testing

Automated backend tests are implemented using Pytest.

The test suite covers:

1. Successful user registration.
2. Successful user login.
3. Rejection of protected requests without authentication.
4. Successful event creation.
5. Prevention of unauthorized event modification.
6. Rejection of invalid event capacity.

Run tests from the `backend` directory:

```powershell
python -m pytest -v
```

## 9. Security

- Passwords are stored as Argon2 hashes.
- JWT tokens are used for authentication.
- Protected endpoints require valid authentication.
- Users can modify only resources they are authorized to manage.
- Environment variables are used for sensitive configuration.

## 10. Team Contributions

The project was developed collaboratively by four team members.

Each member contributed to the development, implementation, testing, or documentation of the application.

## 11. Conclusion

Campus Event Registration provides a simple platform for managing university events. It combines a responsive frontend, a FastAPI backend, PostgreSQL database integration, authentication, authorization, and automated testing.