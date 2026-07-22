# Phase 1 Data Model: Home Services Booking Website

Feature: `001-home-services-website` | Date: 2026-07-22

Derived from the Key Entities in [spec.md](spec.md). Catalog and FAQ entities are static
mock content; `User`, `Booking`, and `Order` are persisted via swappable repositories
(Microsoft Access on Windows, JSON-file fallback for dev/test/non-Windows).

> **Increment 2** adds the `User` and `Order` entities, links `Booking` to an owning user,
> and confirms a booking only after a successful (simulated) payment recorded as an `Order`.

## Entity: Service (mock data)

Represents a bookable home service. Source of truth: `src/lib/mock/services.ts`.

| Field | Type | Rules |
|-------|------|-------|
| `id` | string (slug) | Unique, URL-safe; used in `/services/[serviceId]` |
| `name` | string | Required, non-empty |
| `categoryId` | string | Required; must reference a `Category.id` |
| `description` | string | Required short summary |
| `includes` | string[] | List of what the service covers (>= 1 item) |
| `price` | number | Indicative price in GBP (£), >= 0 (sample value) |
| `priceUnit` | string | e.g. "per visit", "onwards" |
| `durationMinutes` | number | Estimated duration, > 0 |
| `rating` | number | Optional, 0–5 |
| `imageRef` | string | Optional asset path/reference |

Constraints:
- Exactly 50 Service records exist (FR-001).
- Every `categoryId` resolves to a defined Category.

## Entity: Category (mock data)

Grouping of related services. Source of truth: `src/lib/mock/services.ts`.

| Field | Type | Rules |
|-------|------|-------|
| `id` | string (slug) | Unique |
| `name` | string | Required, non-empty |

Relationship: one Category contains many Services. The five categories are: Cleaning &
Pest Control, Appliance Repair & Service, Electrical/Plumbing & Carpentry, Painting & Home
Improvement, Beauty/Wellness & Lifestyle.

## Entity: Booking (persisted — Microsoft Access / JSON fallback)

A signed-in user's request for a service. Stored in the `Bookings` table of
`homeservices.accdb` (or the JSON fallback).

| Field | Access type | Rules |
|-------|-------------|-------|
| `BookingId` | AutoNumber (PK) | Generated |
| `UserId` | Number (FK) | Required; references `Users.UserId` (owner) |
| `ServiceId` | Short Text | Required; references a Service `id` |
| `ServiceName` | Short Text | Required; denormalized snapshot for confirmation |
| `ScheduledDate` | Date/Time | Required; MUST NOT be in the past |
| `TimeSlot` | Short Text | Required; one of the offered 24/7 fixed 2-hour slots (00:00–02:00 … 22:00–00:00) |
| `AddressLine` | Short Text | Required, non-empty |
| `City` | Short Text | Required |
| `PostalCode` | Short Text | Required; format-validated |
| `ContactName` | Short Text | Required, non-empty |
| `ContactPhone` | Short Text | Required; phone-format validated |
| `ContactEmail` | Short Text | Optional; email-format validated when present |
| `Notes` | Long Text | Optional |
| `Status` | Short Text | Required; see state transitions |
| `CreatedAt` | Date/Time | Server-set on creation |

Validation (enforced server-side at the API boundary — Principle V):
- Requester MUST be authenticated; `UserId` is taken from the session, never the client body.
- All required fields present and non-empty.
- `ScheduledDate` is today or later; `TimeSlot` is a valid offered slot.
- `ContactPhone` matches an accepted phone format; `ContactEmail` matches an email format
  when provided.
- `ServiceId` matches an existing mock Service.

## Booking state transitions

`Status` captures the request lifecycle (Constitution Principle III). For this
guest-booking POC, creation lands in `requested`; later transitions are defined for
completeness/extensibility.

```text
requested ──► confirmed ──► in_progress ──► completed
     │                             
     └──────────► cancelled ◄───────────────┘
```

- **requested**: Set when a booking is created during checkout, before payment settles.
- **confirmed**: Set on successful (simulated) payment, when the linked `Order` is created.
  This is the transition the checkout flow drives.
- **in_progress / completed / cancelled**: Defined states for future provider/admin
  workflows; not triggered by the user UI in this version.

Every transition MUST be explicit and recorded (no implicit status changes).

## Entity: FAQ Entry (mock data)

A question/answer pair. Source of truth: `src/lib/mock/faq.ts`.

| Field | Type | Rules |
|-------|------|-------|
| `id` | string | Unique |
| `question` | string | Required, non-empty |
| `answer` | string | Required, non-empty |
| `order` | number | Optional display order |

Covers booking, pricing, scheduling, cancellations, and coverage (FR-011).

## Entity: User (persisted — Microsoft Access / JSON fallback)

A registered account holder. Stored in the `Users` table (or JSON fallback).

| Field | Access type | Rules |
|-------|-------------|-------|
| `UserId` | AutoNumber (PK) | Generated |
| `Role` | Short Text | Required; `customer` or `host` (chosen at registration, fixed) |
| `Name` | Short Text | Required, non-empty (host: business/display name) |
| `Email` | Short Text | Required; unique (case-insensitive); email-format validated |
| `PasswordHash` | Short Text | Required; bcrypt salted hash — never plain text, never returned/logged |
| `Phone` | Short Text | Optional; phone-format validated when present |
| `AddressLine` | Short Text | Optional (default booking address) |
| `City` | Short Text | Optional |
| `PostalCode` | Short Text | Optional; format-validated when present |
| `CreatedAt` | Date/Time | Server-set on creation |

Validation (server-side):
- `Email` MUST be unique; sign-up with an existing email is rejected (FR-022).
- Password MUST meet minimum strength (e.g., ≥ 8 chars) before hashing (FR-020).
- `PasswordHash` is produced with `bcryptjs`; the raw password is never stored or logged.
- API responses expose a safe projection only (`UserId`, `Name`, `Email`, optional
  `Phone`/address) — never `PasswordHash`.

## Entity: Order (persisted — Microsoft Access / JSON fallback)

The payment record for a booking. Stored in the `Orders` table (or JSON fallback).

| Field | Access type | Rules |
|-------|-------------|-------|
| `OrderId` | AutoNumber (PK) | Generated |
| `UserId` | Number (FK) | Required; references `Users.UserId` (owning customer) |
| `BookingId` | Number (FK) | Required; references `Bookings.BookingId` (one order per booking) |
| `HostId` | Number (FK) | Host fulfilling the order (references host `Users.UserId`) when booked via a host offering |
| `HostServiceId` | Number (FK) | The `HostServices` offering booked (price snapshot source) |
| `PaymentMethod` | Short Text | Required; `card` or `cod` |
| `Currency` | Short Text | `GBP` |
| `TotalAmount` | Currency | Order total (host price); computed server-side (≥ 0) |
| `AmountPaid` | Currency | `card` → equals total; `cod` → equals £5 slot-blocking fee |
| `BalanceDue` | Currency | `card` → 0; `cod` → total − £5 (≥ 0) |
| `PlatformFee` | Currency | 10% of `TotalAmount` (server-computed, rounded) |
| `HostPayout` | Currency | `TotalAmount − PlatformFee` (fee + payout = total) |
| `PaymentStatus` | Short Text | `paid` (card) or `partially_paid` (cod); `pending` before settle |
| `CardLast4` | Short Text | Optional; masked last-4 only — full PAN/CVV never stored |
| `CreatedAt` | Date/Time | Server-set on creation |

Validation (server-side — Principle V / FR-030..FR-032):
- Requester MUST be authenticated and MUST own the referenced booking (no IDOR).
- All amounts are computed and validated server-side from the mock Service price; client
  totals are never trusted.
- Card inputs are validated for format (Luhn, expiry, CVV) but never persisted or logged;
  only `CardLast4` is retained for display.
- COD: `AmountPaid = 5`, `BalanceDue = TotalAmount − 5`, `PaymentStatus = partially_paid`.
- Card: `AmountPaid = TotalAmount`, `BalanceDue = 0`, `PaymentStatus = paid`.

## Payment state (Order.PaymentStatus)

```text
pending ──► paid            (card: full amount simulated as charged)
   │
   └──────► partially_paid  (cod: £5 slot-blocking fee charged, balance due on delivery)
```

Creating an `Order` in a settled state (`paid`/`partially_paid`) also transitions its
`Booking` from `requested` to `confirmed`.

## Entity relationships

```text
User(customer) (1) ──< Booking (N)     a customer has many bookings
User(customer) (1) ──< Order   (N)     a customer has many orders
User(host)     (1) ──< HostService (N) a host offers many services
User(host)     (1) ──< Order   (N)     a host fulfils many orders
User(host)     (1) ──< HostingCharge (N) a host accrues yearly charges
Booking (1) ── Order (1)               each booking has exactly one order (created on payment)
Service (1) ──< HostService (N)        a service is offered by many hosts (host-set price)
Service (1) ──< Booking (N)            a service is referenced by many bookings (by id snapshot)
HostService (1) ──< Order (N)          an offering is booked by many orders (price snapshot)
Category (1) ──< Service (N)           a category groups many services
```

## Sessions (not a stored table)

Authentication uses a stateless, signed JWT stored in a `Secure`, `HttpOnly`,
`SameSite=Lax` cookie (see [research.md](research.md) §10). The token carries the `UserId`
and `role` (and minimal claims) and a bounded expiry; it is verified server-side on every
secured request. No session rows are persisted.

## Entity: HostService (persisted — Microsoft Access / JSON fallback)

A single service a host offers, at a host-set price. Stored in the `HostServices` table.

| Field | Access type | Rules |
|-------|-------------|-------|
| `HostServiceId` | AutoNumber (PK) | Generated |
| `HostId` | Number (FK) | Required; references a host `Users.UserId` |
| `ServiceId` | Short Text | Required; one of the 50 catalog services |
| `Price` | Currency | Host-set price in GBP; MUST be > 0 |
| `Active` | Yes/No | Whether the offering is currently bookable |
| `CreatedAt` | Date/Time | Server-set on creation |

Validation / rules (server-side — FR-038/039/047):
- `(HostId, ServiceId)` is unique — a host offers each service at most once.
- `Price > 0`; edits update the offering; removing sets `Active = false` (or deletes).
- Only the owning host may create/edit/remove their offerings (role + ownership check).
- Editing/removing MUST NOT change the price recorded on already-placed orders.

## Entity: HostingCharge (persisted — Microsoft Access / JSON fallback)

The annual £12 hosting fee levied on a host. Stored in the `HostingCharges` table.

| Field | Access type | Rules |
|-------|-------------|-------|
| `ChargeId` | AutoNumber (PK) | Generated |
| `HostId` | Number (FK) | Required; references a host `Users.UserId` |
| `Amount` | Currency | £12 (fixed `ANNUAL_HOSTING_FEE`) |
| `Currency` | Short Text | `GBP` |
| `PeriodStart` | Date/Time | Start of the covered year |
| `PeriodEnd` | Date/Time | End of the covered year |
| `Status` | Short Text | `charged` (demo records it; no real money moves) |
| `CreatedAt` | Date/Time | Server-set on creation |

Rules (FR-042/SC-015): one charge per host per annual period; recorded on host registration
(first year) and annually thereafter, independent of order volume.

## Commission & payout (derived on Order)

Constants: `PLATFORM_COMMISSION_PCT = 10`, `ANNUAL_HOSTING_FEE = 12` (GBP).

```text
PlatformFee = round(TotalAmount * 0.10)
HostPayout  = TotalAmount - PlatformFee     (invariant: PlatformFee + HostPayout = TotalAmount)
```

Both are computed server-side from the stored host price and recorded immutably on the order
(FR-041/047, SC-014).
