# Contract: Auth API

Feature: `001-home-services-website` | Date: 2026-07-22

Email/password authentication. Passwords are hashed with `bcryptjs`; sessions are signed
JWTs (`jose`) stored in a `Secure`, `HttpOnly`, `SameSite=Lax` cookie. All handlers are
Next.js server-side route handlers. See [research.md](research.md) §10.

Cookie: `ahr_session` — `HttpOnly; SameSite=Lax; Path=/; Secure` (in production);
expiry bounded (e.g., 7 days). The signing key comes from the `AUTH_SECRET` env var.

Safe user projection (returned by auth/profile endpoints — never includes the hash):

```json
{ "userId": 42, "name": "Alex Doe", "email": "alex@example.com", "phone": "+445551234567" }
```

---

## POST /api/auth/register

Creates an account and signs the user in (sets the session cookie).

### Request body

```json
{ "name": "Alex Doe", "email": "alex@example.com", "password": "s3cretpassw0rd", "role": "customer" }
```

`role` is optional and defaults to `"customer"`; pass `"host"` to create a host account
(see [hosts-api.md](hosts-api.md), which also records the £12 hosting charge).

### Validation

| Field | Rule |
|-------|------|
| `name` | Required, non-empty |
| `email` | Required; valid email format; unique (case-insensitive) |
| `password` | Required; minimum strength (≥ 8 chars) |
| `role` | Optional; `customer` (default) or `host` |

### Response 201 Created

```json
{ "user": { "userId": 42, "name": "Alex Doe", "email": "alex@example.com", "role": "customer" } }
```

`Set-Cookie: ahr_session=…` is included.

### Response 400 Bad Request

```json
{ "error": "VALIDATION_ERROR", "fields": { "password": "Use at least 8 characters." } }
```

### Response 409 Conflict

```json
{ "error": "EMAIL_TAKEN", "message": "An account with this email already exists." }
```

---

## POST /api/auth/login

Authenticates and sets the session cookie.

### Request body

```json
{ "email": "alex@example.com", "password": "s3cretpassw0rd" }
```

### Response 200 OK

```json
{ "user": { "userId": 42, "name": "Alex Doe", "email": "alex@example.com" } }
```

`Set-Cookie: ahr_session=…` is included.

### Response 401 Unauthorized (bad credentials)

```json
{ "error": "INVALID_CREDENTIALS", "message": "Invalid email or password." }
```

The same generic message is returned whether the email is unknown or the password is wrong
(no user enumeration — FR-022).

---

## POST /api/auth/logout

Clears the session cookie.

### Response 200 OK

```json
{ "ok": true }
```

`Set-Cookie: ahr_session=; Max-Age=0` is included.

---

## GET /api/auth/me

Returns the current session user, or 401 when signed out.

### Response 200 OK

```json
{ "user": { "userId": 42, "name": "Alex Doe", "email": "alex@example.com", "phone": "+445551234567" } }
```

### Response 401 Unauthorized

```json
{ "error": "UNAUTHENTICATED" }
```

---

## Security notes

- Passwords are hashed with `bcryptjs` (salted); the raw password and hash are never
  returned or logged (FR-035, SC-011).
- Login failures use a constant generic error to avoid user enumeration.
- The session JWT is signed with `AUTH_SECRET` (env var, never committed) and stored in an
  `HttpOnly`/`SameSite=Lax` cookie to mitigate XSS/CSRF token theft.
- Email uniqueness is enforced at the repository boundary; inputs are validated/sanitized
  server-side before persistence (OWASP / Principle V).
