# Backend

This backend is a Django API for affiliate and graphic management.

## Structure

```text
backend/
├── affiliate_graphics/
├── users/
├── core/
│   └── settings/
│       ├── base.py
│       ├── dev.py
│       └── test.py
├── manage.py
└── requirements.txt
```

## Settings

- `core.settings.dev`: local development
- `core.settings.test`: test runs

`manage.py`, `wsgi.py`, and `asgi.py` use `core.settings.dev` by default.

## Environment

Create the env file first:

```bash
cp .env.example .env
```

Main variables:

- `SECRET_KEY`
- `DEBUG`
- `ALLOWED_HOSTS`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `DB_HOST`
- `DB_PORT`
- `CORS_ALLOWED_ORIGINS`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_STORAGE_BUCKET_NAME`
- `AWS_S3_REGION_NAME`

## Run Locally

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

## API Routes

### Auth

- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/refresh/`
- `GET /api/auth/me/`

### Affiliate Graphics

- `POST /api/affiliate-image/match/`
- `GET /api/affiliate-image/`
- `POST /api/affiliate-image/`
- `DELETE /api/affiliate-image/<graphic_id>/`
- `GET /api/affiliate-my-graphic/`
- `GET /api/affiliate-my-graphic/download/?ids=1,2`

## Tests

Run the affiliate graphics tests:

```bash
./.venv/bin/python manage.py test affiliate_graphics --settings=core.settings.test
```

## Docker

From the project root:

```bash
docker compose up --build
```
