# Social Network (Next.js + Go backend)

This repository contains a full-stack social network application:

- Frontend: Next.js (Pages Router) in `frontend-next/`.
- Backend: Go HTTP server in `backend/` with SQLite and a WebSocket hub for realtime features.

The project includes Dockerfiles and `docker-compose.yml` to run the two services together.

## Quick start (recommended: Docker Compose)

1. Build and start services:

```bash
docker compose up -d --build
```

2. Open the frontend in your browser:

```text
http://localhost:3000
```

Open the app on port 3000. Next.js forwards API and WebSocket traffic to Go inside Docker.

## Run locally without Docker

Start the backend:

```bash
bash back.sh
```

Start the frontend:

```bash
bash front.sh
```

The Next.js server connects to Go at `http://localhost:8080` by default. Set `PORT` on the Go server and `BACKEND_URL` on Next.js to use a different address. For a production build, set `BACKEND_URL` for both `npm run build` and `npm run start` because Next.js saves its proxy routes at build time.

## Database & Migrations

- Locally, Go stores the SQLite database and uploaded images in `backend/data/`. Docker Compose uses `./data/` on the host for both. Next.js serves the bundled images and forwards requests for new uploads to Go.
- Migrations live at `backend/pkg/db/migrations/sqlite` and are applied automatically by the backend on startup using `github.com/golang-migrate/migrate/v4`.



## Main features to test

- User registration and login (sessions via cookie)
- Profiles, avatars, date-of-birth and age handling
- Follow/unfollow & follow requests (private/public profiles)
- Posts, comments, likes and privacy levels
- Groups: create, invite, join, posts and events
- Realtime chat and notifications using WebSockets (`/ws`)



## Project layout (high-level)

- `backend/` — Go server, route wiring in `backend/web/connectWeb.go`, api logic in `backend/pkg/apis/*`, db helpers in `backend/pkg/db/*`.
- `frontend-next/` — Next.js app: `pages/`, `components/`, `contexts/`, `hooks/`, `public/`, `styles/`.
- `docker-compose.yml` — orchestrates `backend` and `frontend` services for local development.

## Prerequisites

- Go 1.23 and a C compiler such as GCC (for the SQLite driver when running without Docker)
- Node.js / npm (for frontend, optional if using Docker)
- Docker & Docker Compose (recommended)
- sqlite3 (optional, for inspecting DB)

## Team

- syusuf
- sahahmed
- aramadha
- rjanahi
- omkhalid


