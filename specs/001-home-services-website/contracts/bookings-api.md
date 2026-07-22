# Contract: Bookings API

Feature: `001-home-services-website` | Date: 2026-07-22

Creates a booking for the **authenticated** user. Persists to the `Bookings` table via the
swappable repository (Microsoft Access on Windows, JSON fallback otherwise). Implemented as
a Next.js server-side route handler (never runs in the browser).

> **Increment 2**: Requires a valid session. `UserId` is derived from the session cookie —
> never from the request body. The booking is created as `requested`; it becomes `confirmed`
> when a payment succeeds and an `Order` is created (see [orders-api.md](orders-api.md)).

## POST /api/bookings

**Auth**: Required (session cookie). Returns `401` when unauthenticated.

### Request body (application/json)

```json
{
  "serviceId": "full-home-deep-cleaning",
  "scheduledDate": "2026-08-01",
  "timeSlot": "09:00-11:00",
  "addressLine": "12 Maple Street, Apt 4B",
  "city": "Springfield",
  "postalCode": "560001",
  "contactName": "Alex Doe",
  "contactPhone": "+15551234567",
  "contactEmail": "alex@example.com",
  "notes": "Please call on arrival."
}
```

### Validation (server-side, at the boundary)

| Field | Rule |
|-------|------|
| `serviceId` | Required; must match an existing mock service |
| `scheduledDate` | Required; ISO date; today or later (no past dates) |
| `timeSlot` | Required; must be one of the offered slots |
| `addressLine`, `city`, `postalCode` | Required, non-empty; postal code format-checked |
| `contactName` | Required, non-empty |
| `contactPhone` | Required; valid phone format |
| `contactEmail` | Optional; valid email format when present |
| `notes` | Optional; length-bounded |

### Response 201 Created

```json
{
  "bookingId": 1024,
  "status": "requested",
  "service": { "id": "full-home-deep-cleaning", "name": "Full Home Deep Cleaning" },
  "scheduledDate": "2026-08-01",
  "timeSlot": "09:00-11:00",
  "address": { "line": "12 Maple Street, Apt 4B", "city": "Springfield", "postalCode": "560001" },
  "contact": { "name": "Alex Doe", "phone": "+15551234567", "email": "alex@example.com" },
  "createdAt": "2026-07-22T10:15:00Z"
}
```

The response provides everything needed to render the on-screen confirmation summary
(FR-007). New bookings are created with `status: "requested"` (see data-model).

### Response 400 Bad Request (validation failure)

```json
{
  "error": "VALIDATION_ERROR",
  "fields": {
    "scheduledDate": "Date must not be in the past.",
    "contactPhone": "Enter a valid phone number."
  }
}
```

Returned when any required field is missing/invalid; the form highlights the listed fields
(FR-006, SC-005).

### Response 404 Not Found

```json
{ "error": "SERVICE_NOT_FOUND", "message": "The selected service does not exist." }
```

### Response 401 Unauthorized

```json
{ "error": "UNAUTHENTICATED", "message": "Please sign in to book a service." }
```

Returned when no valid session cookie is present; the client redirects to sign in and
returns the user to the booking afterward (FR-028).

### Response 500 Internal Server Error

```json
{ "error": "BOOKING_PERSIST_FAILED", "message": "Could not save the booking. Try again." }
```

Returned if the persistence write fails (e.g., ACE provider/database unavailable). The error
is logged server-side with context (Principle V); no secrets or full personal data are logged.

## Security notes

- Requires an authenticated session; `UserId` comes from the verified session, never the body.
- All Access queries use parameterized/escaped ADODB commands — no string concatenation of
  user input (OWASP injection / Principle V).
- The `.accdb` path is read from an environment variable; the file is git-ignored.
- Contact/address values are output-encoded when rendered back into the UI.
