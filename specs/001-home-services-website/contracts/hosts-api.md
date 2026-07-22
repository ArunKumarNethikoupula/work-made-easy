# Contract: Hosts API

Feature: `001-home-services-website` | Date: 2026-07-22

Host registration/onboarding and the host earnings dashboard. Host accounts are created via
`POST /api/auth/register` with `role: "host"` (see [auth-api.md](auth-api.md)); a £12
`HostingCharge` for the current year is recorded at registration. The endpoints below expose
host-only reads. All require an authenticated **host** session (role + ownership checks).

Constants: platform commission = 10% of order total; annual hosting fee = £12.

---

## POST /api/auth/register (role: host)

Creates a host account, signs in, and records the first-year £12 hosting charge.

### Request body

```json
{ "name": "SparkleClean Ltd", "email": "ops@sparkleclean.example", "password": "s3cretpassw0rd", "role": "host" }
```

### Response 201 Created

```json
{ "user": { "userId": 51, "name": "SparkleClean Ltd", "email": "ops@sparkleclean.example", "role": "host" } }
```

`Set-Cookie: ahr_session=…` is included; a `HostingCharge` of £12 is recorded (FR-042).
Validation and error responses (400 / 409) match [auth-api.md](auth-api.md).

---

## GET /api/hosts/dashboard

Returns the session host's earnings summary, orders received, and hosting charges.

### Response 200 OK

```json
{
  "summary": { "activeOfferings": 3, "ordersReceived": 2, "grossSales": 118, "platformFees": 12, "netPayout": 106 },
  "orders": [
    {
      "orderId": 5002,
      "service": { "id": "full-home-deep-cleaning", "name": "Full Home Deep Cleaning" },
      "scheduledDate": "2026-08-01",
      "totalAmount": 59,
      "platformFee": 6,
      "hostPayout": 53,
      "paymentMethod": "card",
      "paymentStatus": "paid",
      "createdAt": "2026-07-22T10:20:00Z"
    }
  ],
  "hostingCharges": [
    { "chargeId": 9001, "amount": 12, "currency": "GBP", "periodStart": "2026-07-22", "periodEnd": "2027-07-22", "status": "charged" }
  ]
}
```

For every order, `platformFee + hostPayout = totalAmount` (SC-014). Only the session host's
data is returned (SC-016).

### Response 401 / 403

```json
{ "error": "UNAUTHENTICATED" }
```
```json
{ "error": "FORBIDDEN", "message": "Host account required." }
```

---

## Security notes

- Host-only: non-host or unauthenticated requests are rejected (`401`/`403`) and never see
  another host's data (FR-046, SC-016).
- All monetary figures (fees, payouts, hosting charges) are computed/stored server-side and
  never trusted from the client (FR-047).
- Auth/host lifecycle events are logged without secrets, hashes, or full personal data.
