# Phase 0 Research: Home Services Booking Website

Feature: `001-home-services-website` | Date: 2026-07-22

This document resolves the technical unknowns implied by the mandated stack (Next.js,
GSAP + ScrollTrigger, Three.js, Tailwind CSS, Microsoft Access) and reconciles them with
the mock-data, responsive, guest-booking requirements in [spec.md](spec.md).

## 1. Frontend framework: Next.js (App Router) + React

- **Decision**: Next.js 14 with the App Router and React 18, in TypeScript.
- **Rationale**: The user asked for React or Next.js. Next.js provides server-side API
  route handlers, letting the Windows-only Microsoft Access access run on the server and
  never ship to the browser. File-based routing cleanly maps to the required pages
  (Home, Services, About, FAQ). Reusable, dynamic components satisfy Principle I.
- **Alternatives considered**: Plain React (Vite) SPA — rejected because a separate
  backend process would be needed to host the Access data access; Next.js unifies both in
  one deployable (Principle II).

## 2. Styling & responsive layout: Tailwind CSS

- **Decision**: Tailwind CSS 3 with a mobile-first responsive strategy using breakpoint
  utilities (`sm`/`md`/`lg`/`xl`) and CSS grid/flex for the catalog.
- **Rationale**: Directly satisfies the cross-device requirement (FR-013, SC-003) and
  keeps styling colocated with components. Utility classes make the ~360px–1440px
  responsive range straightforward.
- **Alternatives considered**: CSS Modules / styled-components — rejected as slower to
  iterate for a fully responsive, distinctive design.

## 3. Animation engine: GSAP + ScrollTrigger

- **Decision**: GSAP 3 with the ScrollTrigger plugin for timeline-based and
  scroll-scrubbed animations on the landing page (feature reveals, pinned/zoom effects).
- **Rationale**: The user explicitly requires Apple-style scroll-linked cinematic
  effects, which exceed what CSS transitions provide. GSAP timelines give precise,
  performant control.
- **Best practices**: Initialize GSAP/ScrollTrigger inside a client component effect
  (guarded for SSR); register the plugin once; scope selectors with `gsap.context()` and
  clean up on unmount; gate/soften animations when `prefers-reduced-motion: reduce` is set
  (accessibility + graceful degradation per Constraints).
- **Alternatives considered**: Framer Motion — capable but less suited to complex
  scroll-scrubbed timelines; CSS `@keyframes` + IntersectionObserver — insufficient for
  the requested cinematic sequences.

## 4. 3D & canvas: Three.js via react-three-fiber

- **Decision**: Three.js rendered through `@react-three/fiber` with `@react-three/drei`
  helpers for an interactive, mouse-responsive 3D hero element on the landing page.
- **Rationale**: The user requires interactive 3D visuals. react-three-fiber integrates
  Three.js idiomatically with React's component model and lifecycle.
- **Best practices**: Lazy-load the 3D component (dynamic import, client-only) so it never
  blocks first paint or SSR; cap device pixel ratio and pause the render loop when
  offscreen for performance (~60 fps goal); provide a static image fallback when WebGL is
  unavailable (graceful degradation).
- **Alternatives considered**: Raw Three.js imperative setup — rejected for more
  boilerplate and manual React lifecycle wiring.

## 5. Interactive walkthrough video

> **⚠️ Superseded by Increment 2 (§9).** The `.mp4` walkthrough is removed; the "how it
> works" story is now told via the 3D hero + a scroll-driven feature/booking tour. The
> original decision is retained below for history.

- **Decision**: A bundled `.mp4` walkthrough (with poster image) in `public/video`,
  rendered via the native HTML5 `<video>` element with custom controls, demonstrating the
  step-by-step booking journey.
- **Rationale**: Satisfies FR-008/FR-009 (play/pause/replay, graceful fallback). Native
  video is lightweight and universally supported; a poster image covers autoplay-blocked
  scenarios.
- **Best practices**: Muted + `playsInline` for mobile autoplay compatibility; explicit
  play control; poster fallback if the asset fails to load.
- **Alternatives considered**: Third-party embed (YouTube/Vimeo) — rejected to keep the
  asset self-contained and mock/offline-friendly (FR-017).

## 6. Data store: Microsoft Access via node-adodb

- **Decision**: Persist bookings to a local `.accdb` file using `node-adodb`, which
  bridges to the Microsoft Access Database Engine (ACE OLEDB) provider. Service catalog and
  FAQ remain static mock data (TypeScript/JSON) and are optionally seeded into Access.
- **Rationale**: The user explicitly mandated local Microsoft Access. node-adodb is the
  common Node.js path to `.accdb` on Windows.
- **Key constraints / findings**:
  - ACE OLEDB (Microsoft Access Database Engine redistributable) must be installed on the
    host, and it is **Windows-only** — recorded as a Target Platform constraint.
  - The Node process bitness (32/64-bit) must match the installed ACE provider.
  - Access is single-user/file-locked; acceptable for this single-user POC scope.
  - Queries MUST use parameterized ADODB commands (not string concatenation) to prevent
    injection (Principle V / OWASP).
  - The `.accdb` path comes from an environment variable; the file is git-ignored (no data
    or secrets committed).
- **Alternatives considered**: SQLite / PostgreSQL — rejected per explicit user directive,
  despite better cross-platform support.

## 7. Reconciling mock data with a real database

- **Decision**: Treat the 50 services and FAQ entries as static mock content (source of
  truth in `src/lib/mock`), while the Access database is the persistence layer for guest
  **bookings** (and can be seeded with the service list for referential lookups).
- **Rationale**: Honors both the spec's "data is mocked" intent (FR-017) and the user's
  new directive to use Microsoft Access. Bookings gain real persistence and an explicit
  status lifecycle (Principle III), while catalog/FAQ content stays simple and static.
- **Impact on spec assumptions**: The spec assumed bookings were on-screen only; this plan
  upgrades bookings to persist in Access. All other assumptions (guest booking, no
  payments, English, evergreen browsers) remain unchanged.

> **⚠️ Superseded by later increments.** Increment 2 (§10–§12) makes booking require an
> authenticated account and adds simulated payments; Increment 4 (§14–§18) adds host accounts,
> per-host pricing, and order commission. The "guest booking, no payments" statement above is
> historical.

## 8. Testing approach

- **Decision**: Vitest + React Testing Library for component/validation unit tests;
  Playwright for end-to-end booking flow and responsive/navigation checks; API route
  handler tests for `/api/services` and `/api/bookings`.
- **Rationale**: Satisfies Principle IV (happy path + failure path per endpoint and per
  state transition). Playwright verifies SC-001, SC-003, and SC-005 across viewports.
- **Alternatives considered**: Jest — viable, but Vitest aligns better with a modern
  TS/ESM Next.js setup.

## Resolved unknowns summary

| Unknown | Resolution |
|---------|------------|
| Framework flavor (React vs Next.js) | Next.js App Router (server routes host Access access) |
| How to keep Access off the client | Access confined to server-side API route handlers |
| Access driver for Node | `node-adodb` + ACE OLEDB (Windows-only, matching bitness) |
| Mock data vs real DB tension | Catalog/FAQ = static mock; bookings persisted to Access |
| Animation degradation | Respect `prefers-reduced-motion`; fallbacks for 3D/video |
| Test tooling | Vitest + RTL + Playwright |

No `NEEDS CLARIFICATION` markers remain.

---

# Phase 0 Research — Increment 2 (Accounts, Profile & Payments)

Date: 2026-07-22. Resolves the unknowns introduced by the new requirements: remove the
landing video, make the 3D + scroll tour responsive/reliable, add email/password accounts
with a profile area, gate booking behind auth, add a demo payment step (card / Cash on
Delivery slot-blocking fee), and adopt a consistent icon set.

## 9. Landing: remove video, responsive 3D + scroll-driven feature/booking tour

- **Decision**: Delete the `WalkthroughVideo` component and `public/video` asset. Replace
  it with a `FeatureTour` built on GSAP ScrollTrigger that reveals booking steps/features as
  the user scrolls, alongside the existing (now hardened) `Hero3D`.
- **Rationale**: The video did not play reliably; the user wants the scroll/3D "tour" to be
  the centerpiece and to actually be responsive on desktop and mobile.
- **Best practices**:
  - Register ScrollTrigger once in a client effect; build triggers inside `gsap.context()`
    scoped to the section; `ScrollTrigger.refresh()` after layout/media load.
  - Use responsive breakpoints via `gsap.matchMedia()` — pinned/scrubbed sequences on
    desktop, simplified fade/slide reveals on small screens to avoid mobile pin jank.
  - Fully disable animations (render final state) under `prefers-reduced-motion: reduce`.
  - `Hero3D`: cap DPR (`[1,2]`), pause the loop when offscreen, static gradient fallback
    when WebGL is unavailable; keep it lazy/client-only.
- **Alternatives considered**: Keep the video with better encoding — rejected per user
  request. Framer Motion scroll — rejected to avoid a second animation engine.

## 10. Authentication: email + password, hashed, cookie sessions

- **Decision**: Email/password auth. Hash passwords with `bcryptjs` (cost ~10). Issue a
  stateless session as a signed JWT via `jose`, stored in a `Secure` (prod), `HttpOnly`,
  `SameSite=Lax` cookie with a bounded expiry (e.g., 7 days). A server-side `getSession()`
  helper verifies the cookie and a `requireUser()` guard protects secured routes.
- **Rationale**: Meets FR-020..FR-023 and Constitution Principle V with minimal moving
  parts — no session table, no external IdP. `bcryptjs` is pure-JS (no native build) and
  `jose` is a well-maintained JWT/JWS library that runs in Node and edge runtimes.
- **Best practices**: Never return or log password hashes; generic error on bad login (no
  user-enumeration); signing key from `AUTH_SECRET` env var (never committed); constant-time
  hash comparison via bcrypt; validate email format and password strength server-side.
- **Alternatives considered**: NextAuth/Auth.js — heavier and opinionated for a demo;
  server-side session store — extra storage rejected in favor of stateless signed cookies;
  `argon2`/native bcrypt — rejected to avoid native compilation on Windows.

## 11. Persistence for users & orders (repository pattern)

- **Decision**: Add `UserRepository` and `OrderRepository` mirroring the existing swappable
  `BookingRepository`: an Access (`node-adodb`) implementation plus a JSON-file fallback,
  selected by the same factory logic (Access on Windows when `ACCESS_DB_PATH` set, else JSON).
  Extend the Access schema/`db-init` with `Users` and `Orders` tables and add `UserId`/order
  fields to `Bookings`.
- **Rationale**: Keeps the mandated Access store while remaining runnable/testable on any OS.
  Parameterized/escaped commands and per-user filtering enforce integrity and access control.
- **Best practices**: Enforce unique email at the repository boundary; store only masked
  card last-4 on orders; never store CVV/full PAN; filter every read by the session user id.
- **Alternatives considered**: Separate auth DB — unnecessary; one store is simpler.

## 12. Demo payment: card & Cash-on-Delivery slot-blocking fee

- **Decision**: A server-side `paymentService` simulates charges. Card: validate number via
  Luhn, expiry not past, CVV 3–4 digits; on valid input, return success and a masked last-4.
  COD: charge a fixed `SLOT_BLOCKING_FEE = £5` via the same mock card flow, set
  `amountPaid = 5`, `balanceDue = servicePrice − 5`, `paymentStatus = partially_paid`.
  Card path sets `amountPaid = total`, `balanceDue = 0`, `paymentStatus = paid`. A booking
  is only confirmed after a successful payment, which creates the linked `Order`.
- **Rationale**: Satisfies FR-029..FR-032 without real money movement or PCI scope.
- **Best practices**: All amounts computed and validated server-side (never trust client
  totals); full card fields validated but never persisted or logged; idempotent order
  creation per booking.
- **Alternatives considered**: Stripe test mode — real integration/keys, out of scope; a
  client-only mock — rejected because amounts and order records must be authoritative server-side.

## 13. Icons: lucide-react

- **Decision**: Use `lucide-react` for all UI icons (nav, profile menu, categories, form
  fields, payment methods, status badges).
- **Rationale**: Lightweight, tree-shakeable, consistent stroke style, `currentColor`-based
  so icons adapt to the active theme (FR-033). Simple React components, no icon-font payload.
- **Best practices**: Import icons individually (tree-shake); size via props/`className`;
  add `aria-hidden` on decorative icons and accessible labels on icon-only buttons.
- **Alternatives considered**: react-icons (larger, mixed styles), hand-rolled SVGs
  (inconsistent, higher maintenance), icon fonts (bundle size, a11y issues).

## Resolved unknowns summary — Increment 2

| Unknown | Resolution |
|---------|------------|
| Keep or remove landing video | Remove; 3D hero + GSAP scroll feature/booking tour instead |
| Make scroll/3D responsive | `gsap.matchMedia()` desktop-pin vs mobile-simplified; reduced-motion off; DPR-capped 3D with WebGL fallback |
| Auth mechanism | Email+password, `bcryptjs` hash, `jose` signed HttpOnly cookie session |
| Session storage | Stateless signed cookie (no session table) |
| User/order persistence | New repositories (Access + JSON fallback) via existing factory |
| Payment | Simulated `paymentService`; card = paid; COD = £5 fee up front, balance due on delivery |
| Card data safety | Validate format only; store masked last-4; never persist/log PAN or CVV |
| Icon library | `lucide-react` (tree-shakeable, theme-adaptive) |

No `NEEDS CLARIFICATION` markers remain for Increment 2.

---

# Phase 0 Research — Increment 4 (Service Host Marketplace)

Date: 2026-07-22. Resolves unknowns for adding a supply side: a host role, host-set pricing
per service, a 10% per-order commission split, and a £12 annual hosting fee.

## 14. Account roles: customer vs host

- **Decision**: Add a `role` field to `User` (`customer` | `host`); the role is chosen at
  registration and is fixed for the account. Guards become role-aware: `requireCustomer()`
  for booking/pay, `requireHost()` for host onboarding/management/dashboard.
- **Rationale**: Simplest model that satisfies FR-036 with one identity per account; avoids a
  permissions matrix. The session JWT already carries the user; add `role` to its claims to
  avoid a DB lookup for coarse gating (still verify ownership against the store).
- **Best practices**: Never trust a client-supplied role on protected actions; derive role
  from the verified session/user record; route users to role-appropriate areas on login.
- **Alternatives considered**: Multi-role accounts / RBAC framework — rejected as over-built
  for a demo with two roles; separate host and customer tables — rejected in favor of one
  `Users` table with a role discriminator.

## 15. Host offerings & per-host pricing

- **Decision**: New `HostService` entity `{ hostServiceId, hostId, serviceId, price, active }`
  behind a swappable `HostServiceRepository` (Access + JSON fallback). A `(hostId, serviceId)`
  pair is unique. Hosts add/remove/reprice via the host area. The catalog derives a "from £X"
  price = min active host price per service (fallback to the mock indicative price).
- **Rationale**: Represents host-supplied inventory/pricing (FR-038/039/044) without changing
  the 50 mock services, which remain the canonical service definitions.
- **Best practices**: Validate `price > 0`; prevent duplicate offerings; edits/removals must
  not mutate historical orders (orders snapshot the agreed price and host).
- **Alternatives considered**: Overwriting mock service prices — rejected because multiple
  hosts price the same service differently; a separate pricing table keyed only by service —
  rejected because price is host-specific.

## 16. Booking a host + order money split

- **Decision**: On the service detail page, the customer picks a host offering (via a
  `HostPicker`). The booking/order records `hostId` + `hostServiceId` and the host's price as
  the order total. On order creation the server computes `platformFee = round(total * 0.10)`
  and `hostPayout = total − platformFee`, stored on the `Order` (constants
  `PLATFORM_COMMISSION_PCT = 10`).
- **Rationale**: Satisfies FR-041/043; keeps all monetary math server-authoritative (FR-047).
  Rounding the fee and deriving payout as the remainder guarantees fee + payout = total (SC-014).
- **Best practices**: Compute from the stored host price, never a client-sent total; record the
  split immutably on the order.
- **Alternatives considered**: Computing payout independently (round both) — rejected because
  rounding both can break the exact-sum invariant.

## 17. £12 annual hosting fee

- **Decision**: New `HostingCharge` entity `{ chargeId, hostId, amount: 12, currency: 'GBP',
  periodStart, periodEnd, status, createdAt }` behind a `HostingChargeRepository`. One charge
  is recorded on host registration (period = first year); a yearly charge is due thereafter.
  Constant `ANNUAL_HOSTING_FEE = 12`.
- **Rationale**: Satisfies FR-042/SC-015 — the fee exists independent of orders. Demo records
  the charge; no real money moves.
- **Best practices**: Idempotent per host per annual period; shown transparently in the host
  dashboard and disclosed during onboarding (FR-040).
- **Alternatives considered**: A cron/scheduler for annual billing — out of scope for a demo;
  recording the first-year charge at registration is sufficient to demonstrate the model.

## 18. Reusing the existing stack

- **Decision**: No new third-party dependencies. Reuse `bcryptjs`/`jose` auth, the repository
  pattern (Access + JSON fallback), `lucide-react` icons, and the server-side validation and
  logging utilities for all host features.
- **Rationale**: Keeps Principle II (no speculative additions); the marketplace is additive
  data + routes + pages on the existing foundation.

## Resolved unknowns summary — Increment 4

| Unknown | Resolution |
|---------|------------|
| Customer vs host identity | Single `role` per `User` (customer \| host), chosen at registration |
| Role enforcement | Role-aware server guards (`requireCustomer`/`requireHost`), ownership checks |
| Host offerings & pricing | `HostService` (host, service, price, active) behind a repository |
| Catalog price with hosts | "from £X" = min active host price; fallback to mock indicative price |
| Host selection at booking | Customer picks a host; order records `hostId`/`hostServiceId` + price |
| Commission split | `platformFee = round(total*0.10)`, `hostPayout = total − fee` (server-side) |
| £12 hosting fee | `HostingCharge` recorded at registration (year 1) and annually |
| New dependencies | None — reuse existing auth/repos/icons/validation |

No `NEEDS CLARIFICATION` markers remain for Increment 4.
