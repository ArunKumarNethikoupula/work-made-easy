# Quickstart & Validation Guide: Home Services Booking Website

Feature: `001-home-services-website` | Date: 2026-07-22

This guide describes how to run the app locally and validate that the feature works
end-to-end. It references [contracts/](contracts/) and [data-model.md](data-model.md) for
detail rather than duplicating them. Implementation code lives in the source tree and is
built during `/speckit.tasks` + implementation.

## Prerequisites

- **Node.js 20 LTS** and npm. The app runs on any OS using the **JSON-file fallback** store.
- **Optional (Windows only)** for the Microsoft Access store: the **Microsoft Access
  Database Engine (ACE OLEDB) redistributable**, with bitness matching your Node.js install,
  and a local `homeservices.accdb` with `Users`, `Bookings`, `Orders`, `HostServices`, and
  `HostingCharges` tables matching [data-model.md](data-model.md). When `ACCESS_DB_PATH` is
  unset (or off-Windows), the JSON fallback is used automatically.
- An `AUTH_SECRET` value (any long random string) used to sign session cookies.

## Setup

```powershell
# 1. Install dependencies
npm install

# 2. Create .env.local
#    AUTH_SECRET=<a-long-random-string>
#    # Optional (Windows + Access): ACCESS_DB_PATH=C:\path\to\homeservices.accdb

# 3. (Optional, Windows) seed/initialize the Access Users/Bookings/Orders tables
npm run db:init

# 4. Start the dev server
npm run dev
```

Open http://localhost:3000.

## Validation scenarios

Each scenario maps to spec user stories / success criteria.

### 1. Landing page (User Story 2 / SC-004, FR-009)

- Load `/` on a **desktop** width and a **mobile** width (~360px).
- Confirm the hero, primary "Browse services" call-to-action, interactive 3D element, and
  the scroll-driven feature/booking tour all render. **Confirm no `<video>` element exists.**
- Scroll through the tour; confirm the feature/booking-step animations run smoothly on both
  widths and are disabled (final state shown) when the OS "reduce motion" setting is on.
- Disable WebGL (or use a browser without it); confirm the 3D hero shows its static fallback
  and the page stays usable.

### 2. Browse & filter catalog (User Story 1 / SC-002, SC-007)

- Navigate to `/services`. Confirm 50 services render across the 5 categories.
- Filter by a category and by a search term; confirm results update.
- Search for a nonsense term; confirm the empty-state message appears.
- API check: `GET /api/services?category=cleaning-pest-control&q=deep` returns a filtered
  list (see [contracts/services-api.md](contracts/services-api.md)).

### 3. Book a service (User Story 1 / SC-001, SC-005)

- **Sign in first** (see scenario 7). A signed-out attempt to book redirects to sign in.
- Open any service detail page, choose a date + time slot, fill address + contact details,
  and proceed to the payment step (scenario 9).
- Confirm the on-screen confirmation summarizes service, date/time, address, contact,
  payment method, amount paid, and any balance due.
- Verify a new row appears in the `Bookings` table (Access or JSON fallback) linked to your
  `UserId`, with `Status = confirmed` after payment.
- API check: `POST /api/bookings` (authenticated) with a valid body returns `201` (see
  [contracts/bookings-api.md](contracts/bookings-api.md)).

### 4. Booking validation (FR-006 / SC-005)

- Submit the booking form with a missing required field and with a past date.
- Confirm submission is blocked and the offending fields are highlighted.
- API check: `POST /api/bookings` with an invalid body returns `400` with a `fields` map.

### 5. About & FAQ (User Story 3 / SC-006)

- From the main navigation, reach `/about` and `/faq` in one click each.
- Confirm About content renders and FAQ entries are readable/expandable.

### 6. Responsiveness & not-found (SC-003 / FR-016)

- Resize across ~360px–1440px; confirm no horizontal scroll or clipped controls on every
  page.
- Visit a non-existent service URL; confirm the friendly not-found state with a path back
  to the catalog.

### 7. Create account & sign in (User Story 4 / SC-008, SC-009)

- From signed-out, use **Create account**; submit name, a new email, and a password (≥ 8
  chars). Confirm you land signed in and the navbar shows the profile menu.
- Sign out, then sign in again with the same credentials.
- Try signing up with the same email again → rejected (`409 EMAIL_TAKEN`).
- Try signing in with a wrong password → generic `Invalid email or password` (`401`).
- API checks: `POST /api/auth/register` (`201`), `POST /api/auth/login` (`200`),
  `GET /api/auth/me` (`200` signed in / `401` signed out), `POST /api/auth/logout` (`200`)
  (see [contracts/auth-api.md](contracts/auth-api.md)).

### 8. Profile & order history (User Story 5 / FR-024..FR-027)

- Open the navbar **profile dropdown**; confirm entries (with icons) for Edit profile, My
  orders, Change password, Sign out.
- Edit a profile field (e.g., phone/address), save, reload → change persists.
- Open **My orders**; confirm previous bookings list with service, date/time, status,
  amount, and payment method.
- **Change password** with the correct current password; sign out and confirm the old
  password no longer works and the new one does.
- API checks: `GET/PATCH /api/profile`, `POST /api/profile/password`
  (see [contracts/profile-api.md](contracts/profile-api.md)).

### 9. Payment — card & Cash on Delivery (User Story 6 / SC-010, SC-011)

- From the booking payment step, pick **default/saved card** and confirm → order shows
  `paymentMethod = card`, `amountPaid = total`, `balanceDue = 0`, `paymentStatus = paid`.
- Repeat with a **new card**; enter a malformed number → submission blocked with field
  errors; enter a valid-format card → success.
- Repeat choosing **Cash on Delivery** → only the £5 slot-blocking fee is charged up front;
  order shows `amountPaid = 5`, `balanceDue = total − 5`, `paymentStatus = partially_paid`.
- Confirm amounts match between the confirmation and the orders list.
- Confirm no full card number/CVV appears in any response, stored record, or log.
- API check: `POST /api/orders` (`201` / `400` / `403` / `409`), `GET /api/orders` (`200`,
  only your orders) (see [contracts/orders-api.md](contracts/orders-api.md)).

### 10. Access control (SC-009)

- While signed out, call `GET /api/orders`, `GET /api/profile`, and `POST /api/bookings` →
  each returns `401`.
- Confirm no endpoint returns another user's bookings/orders/profile.

### 11. Register & onboard as a host (User Story 7 / SC-012, SC-015)

- From signed-out, choose **Become a host**; submit a business name, a new email, and a
  password. Confirm you're signed in as a host and a £12 hosting charge is recorded.
- In onboarding, confirm the **10% commission** and **£12 annual hosting fee** are disclosed
  before you confirm.
- Select at least one service and set a price; confirm the offering appears in the catalog.
- API checks: `POST /api/auth/register` with `role:"host"` (`201`); `GET /api/hosts/dashboard`
  shows the hosting charge (see [contracts/hosts-api.md](contracts/hosts-api.md)).

### 12. Manage hosted services & pricing (User Story 8 / SC-013)

- In the host area, **add** a service with a price, **remove** another, and **change** a price.
- Confirm the catalog reflects the changes (a service's "from £X" updates) and a previously
  placed order keeps its original price.
- API checks: `GET/POST/PATCH/DELETE /api/host-services` (`200`/`201`/`400`/`409`)
  (see [contracts/host-services-api.md](contracts/host-services-api.md)).

### 13. Book a host + commission split (User Story 6/7 / SC-014)

- As a customer, open a service offered by a host, **pick a host**, and complete payment.
- Confirm the order records the chosen host, and `platformFee = 10%` of total with
  `hostPayout = 90%` (the two sum to the total).
- As that host, open the **earnings dashboard**; confirm the order shows total, 10% fee, and
  90% payout.

### 14. Role access control (SC-016)

- As a **customer**, attempt to open host-only pages / call `GET /api/hosts/dashboard` and
  `POST /api/host-services` → denied (`403`).
- As a **host**, confirm you only see your own offerings, orders, and hosting charges.

## Automated test commands

```powershell
npm run test        # Vitest unit/component tests (validation, auth, payment, components)
npm run test:e2e    # Playwright: auth, booking + payment, profile, filtering, responsive nav
```

Expected: all tests pass, including the auth flows, the booking + payment happy path, and
the validation/access-control failure paths (Constitution Principle IV & V).
