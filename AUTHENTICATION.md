# API Authentication

- Register: `POST /api/auth/register` with JSON `{"email":"you@example.com","password":"at-least-10-characters"}`.
- Login: `POST /api/auth/login`; returns a signed bearer token.
- Current user: `GET /api/auth/me` with `Authorization: Bearer TOKEN`.
- Set `AUTH_REQUIRED=true` to protect resource CRUD routes.
- Set a strong random `SESSION_SECRET` in deployment. Never use the development fallback secret publicly.

Passwords use salted scrypt hashes in `data/users.json`. Tokens expire after 24 hours. Use HTTPS, rate limiting, secure secret storage, and account recovery controls before public launch.
