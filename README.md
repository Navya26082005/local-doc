# Local DOC

Healthcare directory and appointment booking platform for finding verified local doctors, booking clinic or home visits, and managing provider verification.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS 4, Leaflet maps
- **Backend:** Flask, Flask-JWT-Extended, SQLAlchemy
- **Database:** PostgreSQL 15

## Quick Start (Docker)

**Prerequisites:** Docker Desktop

```bash
docker-compose up --build
```

| Service  | URL                        |
|----------|----------------------------|
| Frontend | http://localhost:3000      |
| Backend  | http://localhost:5000/api |
| Database | localhost:5432             |

Stop with `Ctrl+C`, then `docker-compose down`. Reset the database with `docker-compose down -v`.

## Manual Setup (Without Docker)

### Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL 15

### 1. Database

```bash
psql -U postgres -c "CREATE DATABASE localdoc;"
psql -U postgres -d localdoc -f database/init.sql
```

### 2. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt

# Windows PowerShell
$env:DB_HOST = "localhost"
$env:DB_USER = "postgres"
$env:DB_PASSWORD = "postgres"
$env:DB_NAME = "localdoc"

python run.py
```

Backend runs at http://localhost:5000

### 3. Frontend

```bash
cd frontend
npm install

# Windows PowerShell
$env:VITE_API_URL = "http://localhost:5000/api"

npm run dev
```

Frontend runs at http://localhost:3000

## Seed Accounts

All accounts use password: **Pass123**

| Role              | Email                  |
|-------------------|------------------------|
| Admin             | admin@localdoc.com     |
| Patient           | patient@localdoc.com   |
| Doctor (approved) | doctor1@localdoc.com   |
| Doctor (pending)  | doctor2@localdoc.com   |

## Features

- **Patients:** Search doctors by specialty, city, pincode, or GPS; book clinic/home appointments; leave reviews; file complaints
- **Doctors:** Manage availability, home visit toggle, accept/reject/complete appointments
- **Admin:** Verify doctor profiles, resolve complaints, view analytics, manage users
- **Public:** Emergency helplines, multilingual support (English, Telugu, Tamil), dark mode

## API Overview

| Prefix           | Description                    |
|------------------|--------------------------------|
| `/api/auth`      | Register, login, session       |
| `/api/patient`   | Doctor search, appointments    |
| `/api/doctor`    | Profile, appointment management|
| `/api/admin`     | Verification, analytics        |
| `/api`           | Public stats, notifications    |

## Environment Variables

| Variable         | Default    | Description        |
|------------------|------------|--------------------|
| DB_HOST          | db         | PostgreSQL host    |
| DB_USER          | postgres   | Database user      |
| DB_PASSWORD      | postgres   | Database password  |
| DB_NAME          | localdoc   | Database name      |
| SECRET_KEY       | (dev key)  | Flask secret       |
| JWT_SECRET_KEY   | (dev key)  | JWT signing key    |
| VITE_API_URL     | localhost  | Frontend API base  |

Optional: `TWILIO_*`, `WHATSAPP_*`, `S3_*` for production SMS/WhatsApp/file storage.

## Disclaimer

Local DOC is a provider directory only. It does not provide medical diagnosis, treatment recommendations, or clinical advice.
