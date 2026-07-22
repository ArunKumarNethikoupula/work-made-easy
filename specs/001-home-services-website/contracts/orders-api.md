# Contract: Orders & Payment API

Feature: `001-home-services-website` | Date: 2026-07-22

Handles the **simulated** payment step and the authenticated user's order history. No real
money moves and no real gateway is called. On successful payment an `Order` is created and
the linked `Booking` transitions `requested → confirmed`. Requires a valid session cookie;
all reads/writes are scoped to the session user (no IDOR). See [research.md](research.md) §12.

Amounts are computed **server-side** from the mock service price; client-supplied totals are
never trusted. `SLOT_BLOCKING_FEE = £5`.

> **Increment 4**: When the booking was placed against a host offering, the order records the
> fulfilling `hostId` and `hostServiceId`, and the total is the host's price. On creation the
> server computes `platformFee = round(total * 0.10)` and `hostPayout = total − platformFee`
> (they sum to the total) and stores both on the order.

---

## POST /api/orders

Creates the payment/order for a booking the session user owns.

### Request body — card

```json
{
  "bookingId": 1024,
  "paymentMethod": "card",
  "card": { "number": "4242424242424242", "expiry": "12/29", "cvv": "123", "name": "Alex Doe" }
}
```

### Request body — Cash on Delivery

```json
{
  "bookingId": 1024,
  "paymentMethod": "cod",
  "card": { "number": "4242424242424242", "expiry": "12/29", "cvv": "123", "name": "Alex Doe" }
}
```

For COD the card is used only to charge the £5 slot-blocking fee; a saved/default demo card
may be used instead of supplying `card`.

### Validation

| Field | Rule |
|-------|------|
| `bookingId` | Required; must reference a booking owned by the session user in `requested` state |
| `paymentMethod` | Required; `card` or `cod` |
| `card.number` | Required (unless using saved card); passes Luhn; digits only |
| `card.expiry` | Required; `MM/YY`; not in the past |
| `card.cvv` | Required; 3–4 digits |
| `card.name` | Required, non-empty |

### Response 201 Created

```json
{
  "order": {
    "orderId": 5001,
    "bookingId": 1024,
    "hostId": 51,
    "hostServiceId": 301,
    "paymentMethod": "cod",
    "currency": "GBP",
    "totalAmount": 49,
    "amountPaid": 5,
    "balanceDue": 44,
    "platformFee": 5,
    "hostPayout": 44,
    "paymentStatus": "partially_paid",
    "cardLast4": "4242",
    "createdAt": "2026-07-22T10:20:00Z"
  },
  "booking": { "bookingId": 1024, "status": "confirmed" }
}
```

For `card`: `amountPaid = totalAmount`, `balanceDue = 0`, `paymentStatus = "paid"`.
`platformFee = round(totalAmount * 0.10)` and `hostPayout = totalAmount − platformFee`
regardless of payment method.

### Response 400 Bad Request (invalid card / input)

```json
{ "error": "VALIDATION_ERROR", "fields": { "card.number": "Enter a valid card number." } }
```

### Response 401 Unauthorized

```json
{ "error": "UNAUTHENTICATED" }
```

### Response 403 Forbidden (booking not owned by user)

```json
{ "error": "FORBIDDEN", "message": "You cannot pay for this booking." }
```

### Response 409 Conflict (already paid)

```json
{ "error": "ALREADY_PAID", "message": "This booking already has an order." }
```

---

## GET /api/orders

Lists the session user's orders (with booking summary) for the order-history view.

### Response 200 OK

```json
{
  "orders": [
    {
      "orderId": 5001,
      "service": { "id": "full-home-deep-cleaning", "name": "Full Home Deep Cleaning" },
      "scheduledDate": "2026-08-01",
      "timeSlot": "09:00-11:00",
      "status": "confirmed",
      "paymentMethod": "cod",
      "totalAmount": 49,
      "amountPaid": 5,
      "balanceDue": 44,
      "paymentStatus": "partially_paid",
      "createdAt": "2026-07-22T10:20:00Z"
    }
  ]
}
```

Returns only orders belonging to the session user (FR-027, SC-009).

### Response 401 Unauthorized

```json
{ "error": "UNAUTHENTICATED" }
```

---

## Security notes

- Payment is fully simulated; no real gateway/keys are involved (FR-017, FR-030).
- Full card number and CVV are validated for format but **never persisted or logged**; only
  a masked `cardLast4` is stored for display (FR-030, SC-011).
- All amounts (`totalAmount`, `amountPaid`, `balanceDue`) are computed and enforced
  server-side from the mock service price — client totals are never trusted.
- Every read/write is scoped to the session user and verifies booking ownership before
  creating an order (broken access control / IDOR guard — FR-023).
- Order creation is idempotent per booking (one order per booking — `409` otherwise).
- Auth and order lifecycle events are logged without secrets, hashes, or full card/personal
  data (FR-035).
