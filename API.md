# 16-hotel-booking-system

## REST API

Base URL: `http://localhost:3000`

- `GET /api/health` — service health
- `GET /api/rooms?q=term` — list/search records
- `GET /api/rooms/:id` — retrieve a record
- `POST /api/rooms` — create; required fields: `name`, `occupancy`, `nightlyRate`
- `PATCH /api/rooms/:id` — partial update
- `DELETE /api/rooms/:id` — delete

## Run and test

Requires Node.js 20 or newer.

```bash
npm install
npm start
npm test
```

Data is persisted in a local JSON file under `data/` for development. This is not yet a production deployment: authentication, role-based authorization, rate limiting, backups and a production database must be added before exposing it publicly. Use fictional sample data only.
