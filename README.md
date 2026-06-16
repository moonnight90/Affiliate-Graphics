# Affiliate Graphics

Affiliate Graphics is a small full-stack app for managing marketing graphics for affiliates.

## Stack

- Backend: Django, Django REST Framework, JWT auth, PostgreSQL
- Frontend: React, Vite, Tailwind CSS
- Containers: Docker Compose

## Project Structure

```text
demo-project/
├── backend/
├── frontend/
└── docker-compose.yml
```

## Main Features

- Affiliate registration and auth
- Admin-only bulk graphic upload
- Filename matching for affiliates
- Affiliate dashboard for viewing and downloading assigned graphics
- Soft delete for uploaded graphics

## Run With Docker

1. Create backend env file:

```bash
cp backend/.env.example backend/.env
```

2. Start the app:

```bash
docker compose up --build
```

3. Open:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`

## Run Locally

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Tests

Affiliate graphics backend tests:

```bash
cd backend
./.venv/bin/python manage.py test affiliate_graphics --settings=core.settings.test
```

## More Details

- Backend setup: [backend/README.md](backend/README.md)
- Frontend setup: [frontend/README.md](frontend/README.md)
