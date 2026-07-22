# Contract: Host Services API

Feature: `001-home-services-website` | Date: 2026-07-22

Lets a **host-role** user manage the catalog services they offer and the price of each.
All handlers require an authenticated host session and operate only on the session host's
own offerings (role + ownership checks — no cross-host access). Next.js server-side routes.

Offering shape:

```json
{ "hostServiceId": 301, "serviceId": "full-home-deep-cleaning", "serviceName": "Full Home Deep Cleaning", "price": 59, "active": true }
```

---

## GET /api/host-services

Returns the session host's offerings.

### Response 200 OK

```json
{ "offerings": [ { "hostServiceId": 301, "serviceId": "full-home-deep-cleaning", "serviceName": "Full Home Deep Cleaning", "price": 59, "active": true } ] }
```

### Response 401 / 403

```json
{ "error": "UNAUTHENTICATED" }
```
```json
{ "error": "FORBIDDEN", "message": "Host account required." }
```

---

## POST /api/host-services

Adds a new offering (service + price) for the session host.

### Request body

```json
{ "serviceId": "bathroom-cleaning", "price": 25 }
```

### Validation

| Field | Rule |
|-------|------|
| `serviceId` | Required; must be one of the 50 catalog services |
| `price` | Required; number > 0 (GBP) |
| `(hostId, serviceId)` | Must be unique — host cannot list the same service twice |

### Response 201 Created

```json
{ "offering": { "hostServiceId": 305, "serviceId": "bathroom-cleaning", "price": 25, "active": true } }
```

### Response 400 / 409

```json
{ "error": "VALIDATION_ERROR", "fields": { "price": "Enter a price greater than 0." } }
```
```json
{ "error": "DUPLICATE_OFFERING", "message": "You already offer this service — edit its price instead." }
```

---

## PATCH /api/host-services/{hostServiceId}

Updates the price or active flag of the host's own offering.

### Request body (any subset)

```json
{ "price": 65, "active": true }
```

### Response 200 OK

```json
{ "offering": { "hostServiceId": 301, "serviceId": "full-home-deep-cleaning", "price": 65, "active": true } }
```

Repricing affects only new bookings; already-placed orders keep their agreed price
(FR-039). Returns `403` if the offering does not belong to the session host, `404` if unknown.

---

## DELETE /api/host-services/{hostServiceId}

Removes (deactivates) the host's own offering. Existing orders are unaffected.

### Response 200 OK

```json
{ "ok": true }
```

### Response 403 / 404

```json
{ "error": "FORBIDDEN", "message": "You cannot modify this offering." }
```

---

## Security notes

- Requires a host session; every operation is scoped to the session host (no IDOR).
- `price` and uniqueness are validated server-side; monetary values are never trusted from
  the client (FR-047).
- Removing/repricing never mutates historical orders (price snapshot on the order).
