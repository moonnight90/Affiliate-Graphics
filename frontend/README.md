# Frontend

This frontend is a React + Vite app styled with Tailwind CSS.

## Features

- Login screen
- Admin graphics list
- Bulk upload modal
- Affiliate graphics dashboard
- JWT auth through the backend API

## Environment

Create the env file:

```bash
cp .env.example .env
```

Variable:

- `VITE_API_BASE_URL`

Example:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## Run Locally

```bash
npm install
npm run dev
```

Open:

- `http://localhost:5173`

## Build

```bash
npm run build
```

## Docker

From the project root:

```bash
docker compose up --build
```

## Main Files

```text
src/
├── App.jsx
├── app.css
├── api/
├── context/
└── features/affiliateGraphics/
```
