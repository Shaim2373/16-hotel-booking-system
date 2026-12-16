# Staywise — Hotel Booking Management

A hotel room and reservation portfolio application with a Node.js REST API and SQLite persistence.

## Features
- Browse sample rooms and select dates
- Calculate stay totals and create/cancel demo reservations in the UI
- REST API for room record CRUD and search
- SQLite persistence for API records
- Register/login interface with bearer-token storage
- Optional API authentication enforcement

No real payment processing or live availability integration is included.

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

## Authentication and storage
Authentication is optional by default. To require a valid bearer token for room API routes, set `AUTH_REQUIRED=true` and provide a random `SESSION_SECRET` of at least 32 characters.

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

Room records use SQLite in `data/app.sqlite`; account hashes are stored in `data/users.json`.

## Scope
Authenticated accounts currently share the same application workspace; per-user tenant/record ownership isolation is not implemented. This is a portfolio hotel management demo, not a production booking or payment platform. Add reservation inventory/overlap validation, guest-specific records, payment provider integration, HTTPS, backups and monitoring before production use.

## Stack
HTML · CSS · Vanilla JavaScript · Node.js · SQLite · Node test runner

## License
MIT
