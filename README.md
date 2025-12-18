# Full-Stack Web Application with Authentication & Deployment

A minimal, interview-friendly full-stack app demonstrating:
- **FastAPI** backend with **JWT auth** (login/register)
- **Role-based access control** (admin-only route)
- **SQLAlchemy** persistence (SQLite by default)
- **React (Vite)** frontend
- **Docker Compose** for local deployment

## Quick Start

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8000 (health: `/healthz`)

> Demo rule: the first registered user becomes **admin**.

## API (backend)

- `POST /auth/register` -> `{email, password}`
- `POST /auth/login` -> returns `{access_token, role}`
- `GET /me` -> requires `Authorization: Bearer <token>`
- `GET /items` -> list user's items
- `POST /items` -> create item
- `DELETE /items/{id}` -> delete item
- `GET /admin/users` -> admin-only

## Notes for Interviews

- Explain JWT flow: register/login -> token -> Bearer auth -> protected routes
- Explain RBAC: role embedded in token and verified in dependency
- Mention deployment: compose brings up FE/BE with correct CORS and env config
