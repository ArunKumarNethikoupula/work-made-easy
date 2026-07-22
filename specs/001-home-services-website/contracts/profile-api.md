# Contract: Profile API

Feature: `001-home-services-website` | Date: 2026-07-22

Lets the **authenticated** user view/update their profile and change their password. All
handlers require a valid session cookie and operate only on the session user's own record
(no user id is accepted from the client — no IDOR). Next.js server-side route handlers.

---

## GET /api/profile

Returns the signed-in user's profile (safe projection).

### Response 200 OK

```json
{
  "userId": 42,
  "name": "Alex Doe",
  "email": "alex@example.com",
  "phone": "+445551234567",
  "address": { "line": "12 Maple Street", "city": "Manchester", "postalCode": "M1 2AB" }
}
```

### Response 401 Unauthorized

```json
{ "error": "UNAUTHENTICATED" }
```

---

## PATCH /api/profile

Updates editable profile fields for the session user.

### Request body (any subset)

```json
{
  "name": "Alex D. Doe",
  "phone": "+445559876543",
  "address": { "line": "9 Oak Road", "city": "Leeds", "postalCode": "LS1 4AB" }
}
```

### Validation

| Field | Rule |
|-------|------|
| `name` | Non-empty when provided |
| `phone` | Valid phone format when provided |
| `address.postalCode` | Format-checked when provided |
| `email` | Not editable via this endpoint in this version |

### Response 200 OK

```json
{ "user": { "userId": 42, "name": "Alex D. Doe", "email": "alex@example.com", "phone": "+445559876543" } }
```

### Response 400 Bad Request

```json
{ "error": "VALIDATION_ERROR", "fields": { "phone": "Enter a valid phone number." } }
```

---

## POST /api/profile/password

Changes the session user's password.

### Request body

```json
{ "currentPassword": "s3cretpassw0rd", "newPassword": "ev3nStr0ngerPass" }
```

### Validation

| Field | Rule |
|-------|------|
| `currentPassword` | Required; must match the stored hash |
| `newPassword` | Required; minimum strength (≥ 8 chars); different from current |

### Response 200 OK

```json
{ "ok": true }
```

After success the old password no longer authenticates (FR-026).

### Response 400 Bad Request

```json
{ "error": "VALIDATION_ERROR", "fields": { "newPassword": "Use at least 8 characters." } }
```

### Response 401 Unauthorized (wrong current password)

```json
{ "error": "INVALID_CURRENT_PASSWORD", "message": "Your current password is incorrect." }
```

---

## Security notes

- Every operation is scoped to the session user; the client never supplies a user id
  (prevents broken access control / IDOR — FR-023).
- Passwords are re-hashed with `bcryptjs` on change; raw passwords/hashes are never
  returned or logged.
- Inputs are validated and sanitized server-side before persistence.
