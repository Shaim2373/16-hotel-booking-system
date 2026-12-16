# Staywise — Room Management MVP

A hotel room management portfolio MVP with a Node.js REST API and SQLite persistence.

## Implemented
- Create, edit, delete and search room records
- Room name, occupancy and nightly-rate fields
- SQLite persistence for API records
- Register/login interface with bearer-token storage
- Optional API authentication enforcement
- Responsive interface and safe text rendering

## Run locally
Requirements: Node.js 20+ and npm.

```bash
npm install
npm test
npm start
```

Open http://localhost:3000.

## API
- `GET /api/health`
- `GET /api/rooms?q=keyword`
- `GET /api/rooms/:id`
- `POST /api/rooms` — `{"name":"Standard Room","occupancy":"2","nightlyRate":"80"}`
- `PATCH /api/rooms/:id`
- `DELETE /api/rooms/:id`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`

## Authentication and data
Authentication is optional by default. Set `AUTH_REQUIRED=true` and a random `SESSION_SECRET` of at least 32 characters to protect room API routes. Room records use `data/app.sqlite`; password hashes use `data/users.json`.

Bash:
```bash
AUTH_REQUIRED=true SESSION_SECRET="replace-with-a-random-secret-at-least-32-chars" npm start
```

PowerShell:
```powershell
$env:AUTH_REQUIRED="true"
$env:SESSION_SECRET="replace-with-a-random-secret-at-least-32-chars"
npm start
```

## Not included yet
All authenticated users currently share the same dataset; per-user record ownership/isolation is not implemented. Reservation records, date availability, overlapping booking prevention, guest management, payment processing, cancellation policies and per-user booking isolation. This is not a complete hotel booking platform.

## Stack
HTML · CSS · Vanilla JavaScript · Node.js · SQLite · Node test runner

## License
MIT
