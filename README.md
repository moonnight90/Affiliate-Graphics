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

- Affiliate authentication
- Admin-only bulk graphic upload
- Filename matching for affiliates
- Affiliate dashboard for viewing and downloading assigned graphics
- Soft delete for uploaded graphics

## How The App Works

The app has two user roles:

- `admin`: Manages affiliate graphics and uploads built marketing images.
- `affiliate`: Views only the graphics assigned to that affiliate.

The expected flow is:

1. An admin user is created with Django's `createsuperuser` command.
2. The admin logs in and uploads built image files for affiliates.
3. Uploaded image filenames are matched against affiliate coupon codes and ids.
4. When an affiliate logs in, their dashboard shows only the images matched to their coupon code.
5. Affiliates can view and download their assigned graphics from the dashboard.

This keeps upload control with the admin while giving each affiliate a focused dashboard containing only their own marketing assets.

## Run With Docker

1. Create backend env file:

```bash
cp backend/.env.example backend/.env
```

2. Start the app:

```bash
docker compose up --build
```

3. Create a superuser for the Django admin.

Keep the app running, then open a second terminal from the project root and run:

```bash
docker compose exec backend python manage.py createsuperuser
```

The command runs inside the `backend` container and prompts for the admin email and password. The custom user manager automatically creates this account with admin permissions.

4. Open:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- Django admin: `http://localhost:8000/admin/`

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
