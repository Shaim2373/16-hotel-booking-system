# Staywise — Hotel Booking Management

Hotel room and reservation dashboard with a browser-local demo UI and a separately testable Node.js REST API.

## Browser UI
- Browse sample rooms and choose dates
- Calculate stay totals
- Create/cancel local demo reservations
- Browser-local sample data and localStorage persistence

The browser UI currently stores demo state in localStorage; it is **not yet wired to the REST API**. No real payment processing is included.

## REST API
- `GET /api/health`
- `GET /api/rooms?q=keyword`
- `GET /api/rooms/:id`
- `POST /api/rooms` — `{"name":"Standard Room","occupancy":"2","nightlyRate":"80"}`
- `PATCH /api/rooms/:id`
- `DELETE /api/rooms/:id`
- Optional bearer-token authentication via `/api/auth/register`, `/api/auth/login`, and `/api/auth/me`
- SQLite persistence and request validation

## Run and test
Requirements: Node.js 20+ and npm.

```bash
npm install
npm test
npm start
```

Open http://localhost:3000.

To require authentication, set a random `SESSION_SECRET` of at least 32 characters and enable `AUTH_REQUIRED=true`.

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

Credentials are stored in `data/users.json`; room records use SQLite in `data/app.sqlite`.

## Limitations
The UI and API are separate; authentication is optional unless enabled. This is a portfolio demo, not a production hotel booking/payment platform.

## Stack
HTML · CSS · Vanilla JavaScript · Node.js · SQLite

## License
MIT
