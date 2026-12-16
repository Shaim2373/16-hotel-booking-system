# API Authentication

The API includes email/password registration and login.

## Local setup

Use Node.js 20 or newer. Set a unique secret before enabling protected routes:

```bash
# macOS / Linux
export SESSION_SECRET="$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")"
export AUTH_REQUIRED=true
npm start
```

PowerShell:

```powershell
$env:SESSION_SECRET = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
$env:AUTH_REQUIRED = "true"
npm start
```

Do not use the development fallback secret in a deployed environment. Keep `data/users.json` private and out of public static hosting. Passwords are stored as salted scrypt hashes, never plaintext.

## Endpoints

- `POST /api/auth/register` JSON: `{"email":"you@example.com","password":"at-least-10-characters"}`
- `POST /api/auth/login` with the same fields; returns a bearer token.
- `GET /api/auth/me` with `Authorization: Bearer TOKEN`.
- When `AUTH_REQUIRED=true`, CRUD requests under the project's `/api/<resource>` path also require that bearer token.

Tokens expire after 24 hours. Send the token in the Authorization header; never put it in a URL. Use HTTPS in deployment. Add rate limiting, account recovery, email verification, and a managed secrets store before public production use.

## Storage note

The current application data and user records use local JSON files. SQLite migrations are not included in this release.
