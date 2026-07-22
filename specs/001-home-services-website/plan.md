# Implementation Plan: Home Services Booking Website

**Branch**: `001-home-services-website` | **Date**: 2026-07-22 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-home-services-website/spec.md`

> **Increment 2 (2026-07-22)**: Adds email/password accounts, a navbar profile dropdown
> (edit profile, order history, change password, sign out), an authenticated booking flow
> with a demo payment step (default/new card or Cash-on-Delivery slot-blocking fee),
> removal of the landing walkthrough video in favor of a responsive 3D + scroll-driven
> feature tour, and a consistent Lucide icon set. Sections below are updated to cover both
> increments.
>
> **Increment 4 (2026-07-22)**: Adds a two-sided marketplace — a **service host** role
> alongside customers. Hosts register, select which of the 50 catalog services they offer
> and set per-service prices (editable), and are told the platform takes a **10% commission**
> per order and charges a **£12 annual hosting fee** regardless of orders. Customers pick a
> host when booking; each order records a 10% platform fee and 90% host payout. Sections
> below cover all increments.

## Summary

A sleek, cinematic home-services booking website with a landing page (interactive 3D hero
+ scroll-driven animated feature/booking tour — no video), a catalog of 50 mocked-but-realistic
services, email/password accounts with a profile area (edit details, order history, change
password), an authenticated booking flow with a simulated payment step (saved/new card or
Cash-on-Delivery with a £5 slot-blocking fee), and About/FAQ pages. Built with Next.js +
React and Tailwind CSS (responsive), GSAP + ScrollTrigger for scroll-linked animations,
Three.js for the interactive 3D hero, and Lucide for icons. Service/FAQ content is mock
data; users, bookings, and orders persist via swappable repositories (Microsoft Access on
Windows, JSON-file fallback elsewhere) behind Next.js server-side API routes.

## Technical Context

**Language/Version**: TypeScript 5.x on Node.js 20 LTS; React 18

**Primary Dependencies**: Next.js 14 (App Router), Tailwind CSS 3, GSAP 3 (+ ScrollTrigger
plugin), Three.js (via `@react-three/fiber` + `@react-three/drei`), `lucide-react` (icons),
`bcryptjs` (password hashing), `jose` (signed HTTP-only session-cookie JWTs), `node-adodb`
(ADODB/ACE OLEDB bridge for Microsoft Access)

**Storage**: Local Microsoft Access database file (`.accdb`) accessed server-side via the
ACE OLEDB provider on Windows, with a JSON-file repository fallback for dev/test/non-Windows.
Service catalog and FAQ content are static mock data; `Users` (with a `role`), `Bookings`,
`Orders`, `HostServices`, and `HostingCharges` are persisted through swappable repository
interfaces.

**Authentication & roles**: Email + password. Passwords hashed with `bcryptjs`. Sessions are
stateless signed JWTs (`jose`) in a `Secure`/`HttpOnly`/`SameSite=Lax` cookie carrying the
user id and `role` (`customer` | `host`). Server-side guards enforce authentication and
role-based access (customer-only booking/pay; host-only onboarding/dashboard); every read is
scoped to the requesting user/host (no IDOR, no cross-role access).

**Marketplace economics (simulated)**: Fixed constants — `PLATFORM_COMMISSION_PCT = 10` and
`ANNUAL_HOSTING_FEE = 12` (GBP). Per order the platform fee = 10% of total and host payout =
90%; both computed server-side and recorded on the `Order`. A `£12` `HostingCharge` is
recorded on host registration (first year) and annually. No real payouts/charges move.

**Authentication**: Email + password. Passwords hashed with `bcryptjs`. Sessions are stateless
signed JWTs (`jose`) stored in a `Secure`, `HttpOnly`, `SameSite=Lax` cookie with a bounded
expiry. Server-side session verification guards all personal-data / booking / order endpoints.

**Payments (simulated)**: No real gateway or money movement. A payment service validates card
format (Luhn + expiry/CVV shape) and always "succeeds" for well-formed input; only a masked
last-4 is retained. Cash-on-Delivery charges a fixed £5 slot-blocking fee up front via the
same mock flow and records the balance as due on delivery.

**Testing**: Vitest + React Testing Library (unit/component), Playwright (end-to-end for the
booking/payment flow, auth, profile, and responsive/navigation checks)

**Target Platform**: Modern evergreen browsers on desktop and mobile. Server/runtime for the
Access-backed API routes is Windows (ACE OLEDB provider is Windows-only); JSON fallback runs
anywhere.

**Project Type**: Web application (Next.js full-stack: React frontend + API route handlers)

**Performance Goals**: Landing page interactive/animation frame rate ~60 fps on modern
hardware; Largest Contentful Paint under ~2.5s on broadband desktop; smooth scroll-linked
animations without jank on desktop and mobile.

**Constraints**: Fully responsive across ~360px–1440px viewports; no horizontal scrolling or
clipped controls; animations must degrade gracefully (respect reduced-motion; WebGL fallback
for 3D); no secrets in source control; passwords stored only as salted hashes; full card
data and CVV never stored or logged; authenticated booking (guests may browse only).

**Scale/Scope**: 4 public pages (Home, Services catalog + detail, About, FAQ) + auth pages
(sign in, sign up, become a host) + customer profile area (profile, orders, change password)
+ host area (onboarding, manage services & pricing, earnings dashboard) + a payment step; 50
mocked services across 5 categories offered by ~5 hosts at host-set prices; auth + role-based
access + booking + payment + commission/hosting-fee flows; local single-user Access DB (or
JSON fallback).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Evaluated against the Home Services App Constitution v1.0.0:

- **I. User-Centric Service Flow** — PASS. Every planned page/feature serves discover →
  select → book → pay → confirm → track (order history), and the layout is responsive by
  default (Tailwind).
- **II. Simplicity First (YAGNI)** — CONDITIONAL PASS. Three.js, GSAP, and Microsoft Access
  exceed a "bare minimum" stack; auth (`bcryptjs`/`jose`) and the payment step add surface
  area. All are explicit present requirements (cinematic experience; mandated DB; accounts;
  demo payments), not speculative. Recorded in Complexity Tracking. Auth uses stateless
  cookie JWTs rather than a new session store to stay minimal.
- **III. Data Integrity for Requests** — PASS. Users, bookings, and orders are validated at
  the API boundary and persisted with explicit `status`/`paymentStatus` fields; each booking
  transitions requested → confirmed on successful payment.
- **IV. Test-Backed Behavior** — PASS. Plan mandates unit/component tests plus Playwright e2e
  covering auth (sign-up/sign-in/sign-out/guard), booking + payment happy paths and validation
  failures, profile edits, password change, and order history, plus API route tests.
- **V. Secure & Observable by Default** — PASS (strengthened). Increment 2 introduces the
  authentication the constitution requires for personal/request-data endpoints: salted
  password hashing, HttpOnly/SameSite session cookies, per-user access control (no IDOR),
  server-side validation, OWASP-aware handling (parameterized ADODB, output encoding), env-var
  secrets (session signing key, DB path), and structured logging of auth/order lifecycle events
  without secrets, hashes, or full card/personal data. Increment 4 adds **role-based access
  control** (customer vs host) and keeps all monetary math (price, 10% fee, 90% payout, £12
  hosting charge) server-side and validated.

**Result**: Gate passes. Increments 2 & 4 actively improve Principle V alignment (auth +
role-based access; server-authoritative money). The Principle II tension (3D/GSAP/Access plus
the added marketplace surface) is user-mandated and documented in Complexity Tracking; no
unjustified violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-home-services-website/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   ├── services-api.md
│   └── bookings-api.md
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── app/                        # Next.js App Router
│   ├── layout.tsx              # Root layout, global nav + footer, AuthProvider
│   ├── page.tsx                # Landing page (3D hero + scroll feature/booking tour; no video)
│   ├── (auth)/
│   │   ├── sign-in/page.tsx    # Sign-in form
│   │   └── sign-up/page.tsx    # Create-account form
│   ├── account/
│   │   ├── profile/page.tsx    # Edit profile details
│   │   ├── orders/page.tsx     # Previous orders / bookings
│   │   └── password/page.tsx   # Change password
│   ├── host/
│   │   ├── onboarding/page.tsx # Become-a-host: select services + set prices + terms
│   │   ├── services/page.tsx   # Manage hosted services & pricing (add/remove/reprice)
│   │   └── dashboard/page.tsx  # Earnings: orders, 10% fee, 90% payout, £12 hosting charges
│   ├── services/
│   │   ├── page.tsx            # Catalog with search/filter (shows "from £X" host pricing)
│   │   └── [serviceId]/page.tsx# Service detail + host picker + booking entry (auth-gated)
│   ├── checkout/page.tsx       # Booking → payment step (card / COD)
│   ├── about/page.tsx          # About page
│   ├── faq/page.tsx            # FAQ page
│   └── api/
│       ├── services/route.ts   # GET catalog / by category (mock + host pricing)
│       ├── auth/               # register (role), login, logout, me
│       ├── profile/route.ts    # GET/PATCH profile; password change
│       ├── hosts/route.ts      # POST become host; GET host profile/dashboard/earnings
│       ├── host-services/route.ts # GET/POST/PATCH/DELETE a host's offerings & prices
│       ├── bookings/route.ts   # POST create booking (auth required; records host)
│       └── orders/route.ts     # GET user orders; POST create order (fee/payout split)
├── components/
│   ├── landing/                # Hero3D, FeatureTour (GSAP ScrollTrigger) — video removed
│   ├── catalog/                # ServiceCard, ServiceGrid, CategoryFilter, SearchBar, HostPicker
│   ├── booking/                # BookingForm, ConfirmationSummary
│   ├── payment/                # PaymentMethodPicker, CardForm, CodNotice, PaymentSummary
│   ├── account/                # ProfileForm, OrdersList, ChangePasswordForm
│   ├── host/                   # HostOnboarding, HostServiceManager, EarningsDashboard
│   └── ui/                     # Nav, Footer, ProfileMenu, AuthButtons, Icon wrappers (Lucide)
├── lib/
│   ├── auth/                   # session (jose cookie), password (bcryptjs), guards (role-aware)
│   ├── db/                     # user/booking/order/hostService/hostingCharge repos (+JSON/Access)
│   ├── payment/                # mock payment service, commission/fee constants
│   ├── validation/             # booking, auth, profile, payment, host, host-service validation
│   └── mock/                   # services.ts, faq.ts seed data (50 services)
├── data/
│   └── homeservices.accdb      # Local Microsoft Access database (git-ignored; JSON fallback)
└── styles/                     # Tailwind globals

public/
├── logo/                       # Brand: work-made-easy.svg (full) + work-made-easy-mark.svg (icon)
└── models/                     # Three.js 3D model/asset(s)   (video/ removed)

tests/
├── unit/                       # Component + validation unit tests (Vitest)
├── integration/                # API route tests (services, auth, bookings, orders, profile)
└── e2e/                        # Playwright: auth, booking+payment, profile, responsive nav
```

**Structure Decision**: A single Next.js (App Router) full-stack project. React components
live under `src/components`, pages/routing under `src/app`, and data access + auth + payment
+ validation under `src/lib`. Next.js API route handlers act as the backend boundary so the
Windows-only ACE OLEDB access and all secret handling (password hashing, session signing)
stay server-side, never in the browser bundle. Auth is enforced by a shared server-side
session guard reused across booking, order, and profile routes. This keeps one deployable
unit (Principle II) while cleanly separating the frontend from the secured API.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Three.js / react-three-fiber (3D rendering) | User explicitly requires an interactive 3D hero for a stand-out cinematic landing page | Static images/CSS animation rejected: cannot deliver the mouse/scroll-responsive 3D reveal requested. Isolated to the landing hero with a static WebGL fallback. |
| GSAP + ScrollTrigger (animation engine) | User explicitly requires scroll-linked, timeline-based feature/booking tour (replacing the removed video) | CSS-only transitions / `IntersectionObserver` rejected: insufficient for pinned, scroll-scrubbed, sequenced effects. Loaded only where needed; respects reduced-motion; simplified on mobile. |
| Microsoft Access (`.accdb`) as datastore | User explicitly mandated local Microsoft Access | SQLite/Postgres rejected per user directive. ACE OLEDB is Windows-only/single-user; access confined to server-side API routes with parameterized commands, behind repository interfaces with a JSON fallback so the store is swappable. |
| Auth stack (`bcryptjs` + `jose` cookie sessions) | Booking now requires accounts; constitution Principle V requires auth on personal/request-data endpoints | A full auth framework (NextAuth) or external IdP rejected as heavier than needed for a demo; a DB session table rejected in favor of stateless signed cookies to avoid extra storage. Kept minimal and standard. |
| Simulated payment step | User requires a demo payment (card / COD slot-blocking fee) to complete a booking | A real gateway (Stripe) rejected: out of scope, would move real money and add PCI burden. Payment is fully mocked; no full card data stored or logged. |
| `lucide-react` icon set | User requires consistent, responsive, theme-adaptive icons throughout | Hand-rolled inline SVGs rejected as inconsistent and higher-maintenance; a heavy icon font rejected for bundle size. Lucide is tree-shakeable and uses `currentColor`. |
| Two-sided marketplace: host role, per-host pricing, commission & hosting fee (Increment 4) | User requires service providers to onboard, price their services, and be charged a 10% commission + £12/yr hosting fee | A single-catalog fixed-price model rejected because it cannot represent host-supplied offerings/pricing or platform economics. Kept minimal: one role per account, host offerings behind repositories, all money computed server-side; payouts/charges are recorded but simulated (no real transfers). |

## Phase 0 & 1 Artifacts

- Phase 0 research: [research.md](research.md)
- Phase 1 data model: [data-model.md](data-model.md)
- Phase 1 contracts: [contracts/services-api.md](contracts/services-api.md), [contracts/bookings-api.md](contracts/bookings-api.md), [contracts/auth-api.md](contracts/auth-api.md), [contracts/profile-api.md](contracts/profile-api.md), [contracts/orders-api.md](contracts/orders-api.md), [contracts/hosts-api.md](contracts/hosts-api.md), [contracts/host-services-api.md](contracts/host-services-api.md)
- Phase 1 quickstart: [quickstart.md](quickstart.md)

**Post-Design Constitution Re-check**: PASS. The design keeps a single deployable unit;
confines the mandated Access dependency and all secret handling (password hashing, session
signing) to server-side API routes; validates all user, booking, order, and payment input at
the boundary; enforces per-user access control via a shared session guard; never stores or
logs passwords/hashes or full card data; and specifies graceful fallbacks for the 3D/scroll
animation features — consistent with all five principles, and strengthening Principle V by
introducing authentication that was previously deferred.
