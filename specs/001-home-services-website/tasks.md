---
description: "Task list for Home Services Booking Website implementation"
---

# Tasks: Home Services Booking Website

**Input**: Design documents from `specs/001-home-services-website/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Included — mandated by Constitution Principle IV (Test-Backed Behavior) and the plan.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story the task belongs to (US1, US2, US3)
- All paths are relative to the repository root and match the plan's project structure.

## Path Conventions

Single Next.js (App Router) full-stack project: `src/app`, `src/components`, `src/lib`,
`src/data`, `public/`, `tests/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and tooling

- [X] T001 Initialize Next.js 14 + TypeScript project (App Router) at repository root with `src/` directory, producing `package.json`, `tsconfig.json`, and `next.config.js`
- [X] T002 [P] Install and configure Tailwind CSS 3 (`tailwind.config.ts`, `postcss.config.js`, `src/styles/globals.css`) with mobile-first breakpoints
- [X] T003 [P] Add core dependencies to `package.json`: `gsap`, `three`, `@react-three/fiber`, `@react-three/drei`, `node-adodb`
- [X] T004 [P] Configure ESLint + Prettier (`.eslintrc.json`, `.prettierrc`) for TypeScript/React
- [X] T005 [P] Configure Vitest + React Testing Library (`vitest.config.ts`, `tests/setup.ts`) and Playwright (`playwright.config.ts`)
- [X] T006 [P] Add `.gitignore` entries for `node_modules`, `.next`, `.env.local`, and `src/data/*.accdb`
- [X] T007 [P] Add npm scripts to `package.json`: `dev`, `build`, `test`, `test:e2e`, `db:init`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared infrastructure required by every user story

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T008 [P] Define shared TypeScript types (`Service`, `Category`, `Booking`, `FaqEntry`) in `src/lib/types.ts` per data-model.md
- [X] T009 [P] Create the 50-service mock catalog and 5 categories in `src/lib/mock/services.ts` (sourced from spec.md Representative Service Catalog)
- [X] T010 [P] Create FAQ mock content in `src/lib/mock/faq.ts` (booking, pricing, scheduling, cancellations, coverage)
- [X] T011 Define a `BookingRepository` interface and implement it with Microsoft Access connection + parameterized query helpers via `node-adodb` in `src/lib/db/access.ts` (DB path from `ACCESS_DB_PATH` env var), keeping the store swappable per the persistence clarification
- [X] T012 Create `db:init` script to create the `Bookings` table in `homeservices.accdb` per data-model.md schema in `scripts/db-init.mjs`
- [X] T013 [P] Implement structured server-side logging utility (no secrets/PII) in `src/lib/logger.ts`
- [X] T014 Build root layout with global navigation (Home, Services, About, FAQ) and footer in `src/app/layout.tsx` and `src/components/ui/Nav.tsx`, `src/components/ui/Footer.tsx`
- [X] T014a [P] Implement dark/light theme provider + toggle (default dark, vibrant accent, persists across pages) in `src/components/ui/ThemeToggle.tsx` and Tailwind dark-mode config (FR-014, FR-018)
- [X] T014b [P] Integrate the "aapka-hukum-raaka" brand: render `public/logo/aapka-hukum-raaka.svg` (full) in the nav and `public/logo/aapka-hukum-raaka-mark.svg` (favicon/mobile), ensure the wordmark's `currentColor` adapts to both themes (FR-019) _(superseded by Increment 3 rebrand tasks T129–T133 — brand is now work-made-easy)_
- [X] T015 [P] Add responsive `not-found` page in `src/app/not-found.tsx` (friendly not-found state, link back to catalog)

**Checkpoint**: Foundation ready — user stories can now begin.

---

## Phase 3: User Story 1 - Discover and book a home service (Priority: P1) 🎯 MVP

**Goal**: Visitors can browse/filter the 50-service catalog, open a service, complete a validated booking, and see a confirmation. Bookings persist to Access.

**Independent Test**: Load the catalog, select any service, submit the booking form with valid details, and verify an on-screen confirmation plus a new `Bookings` row with `Status = requested`.

### Tests for User Story 1 ⚠️ (write first, ensure they fail)

- [X] T016 [P] [US1] Contract test for `GET /api/services` (all, by category, by `q`, empty state) in `tests/integration/services-api.test.ts`
- [X] T017 [P] [US1] Contract test for `POST /api/bookings` (201 success, 400 validation, 404 unknown service) in `tests/integration/bookings-api.test.ts`
- [X] T018 [P] [US1] Unit test for booking validation rules in `tests/unit/booking-validation.test.ts`
- [X] T019 [P] [US1] E2E test: browse → filter → book → confirmation across desktop + mobile viewports in `tests/e2e/booking-flow.spec.ts`

### Implementation for User Story 1

- [X] T020 [P] [US1] Implement server-side booking validation (required fields, no past dates, phone/email/postal formats, service existence) in `src/lib/validation/booking.ts`
- [X] T021 [US1] Implement `GET /api/services` route handler (category + `q` filtering, empty state) in `src/app/api/services/route.ts`
- [X] T022 [US1] Implement `POST /api/bookings` route handler (validate → persist to Access → 201/400/404/500, log lifecycle) in `src/app/api/bookings/route.ts` (depends on T011, T020)
- [X] T023 [P] [US1] Build `ServiceCard` and `ServiceGrid` components in `src/components/catalog/ServiceCard.tsx`, `src/components/catalog/ServiceGrid.tsx`
- [X] T024 [P] [US1] Build `CategoryFilter` and `SearchBar` components in `src/components/catalog/CategoryFilter.tsx`, `src/components/catalog/SearchBar.tsx`
- [X] T025 [US1] Build catalog page with filtering/search and empty state in `src/app/services/page.tsx` (uses T021, T023, T024)
- [X] T026 [US1] Build service detail page (name, category, description, includes, price, duration) in `src/app/services/[serviceId]/page.tsx` (404 for unknown service)
- [X] T027 [P] [US1] Build `BookingForm` with client-side field validation + accessible errors in `src/components/booking/BookingForm.tsx`
- [X] T028 [P] [US1] Build `ConfirmationSummary` component in `src/components/booking/ConfirmationSummary.tsx`
- [X] T029 [US1] Wire booking submission from detail page to `POST /api/bookings` and render confirmation in `src/app/services/[serviceId]/page.tsx` (uses T027, T028, T022)

**Checkpoint**: User Story 1 is fully functional — the MVP (browse, book, confirm, persist) works independently.

---

## Phase 4: User Story 2 - Understand how it works via the landing page (Priority: P2)

**Goal**: A sleek landing page with hero, interactive 3D element, walkthrough video, and scroll-linked animated feature highlights, leading into the catalog.

**Independent Test**: Open `/` on desktop and mobile, play the walkthrough video, view animated feature highlights, and follow the CTA into the catalog.

### Tests for User Story 2 ⚠️

- [X] T030 [P] [US2] E2E test: landing renders hero/video/features, CTA navigates to catalog, works at mobile + desktop widths in `tests/e2e/landing.spec.ts`
- [X] T031 [P] [US2] Unit test: walkthrough video fallback + play/pause/replay controls in `tests/unit/walkthrough-video.test.tsx`

### Implementation for User Story 2

- [X] T032 [P] [US2] Build `WalkthroughVideo` component (HTML5 video, custom controls, poster fallback, muted+playsInline) in `src/components/landing/WalkthroughVideo.tsx`, add asset placeholders in `public/video/`
- [X] T033 [P] [US2] Build lazy-loaded, client-only `Hero3D` component (react-three-fiber, DPR cap, WebGL/static fallback) in `src/components/landing/Hero3D.tsx`, add asset placeholder in `public/models/`
- [X] T034 [P] [US2] Build `FeatureReveal` component with GSAP + ScrollTrigger animations respecting `prefers-reduced-motion` in `src/components/landing/FeatureReveal.tsx`
- [X] T035 [US2] Assemble landing page (hero + 3D + CTA to `/services` + video + feature reveals) in `src/app/page.tsx` (uses T032, T033, T034)

**Checkpoint**: User Stories 1 and 2 both work independently.

---

## Phase 5: User Story 3 - Learn about the company and get answers (Priority: P3)

**Goal**: Dedicated About and FAQ pages reachable in one click from navigation.

**Independent Test**: From the main menu, reach `/about` and `/faq`; confirm About content renders and FAQ entries are readable/expandable.

### Tests for User Story 3 ⚠️

- [X] T036 [P] [US3] E2E test: navigate to About and FAQ from nav, FAQ entries expand, responsive at mobile + desktop in `tests/e2e/about-faq.spec.ts`

### Implementation for User Story 3

- [X] T037 [P] [US3] Build About page (company mission + offering) in `src/app/about/page.tsx`
- [X] T038 [P] [US3] Build `FaqAccordion` component (expand/collapse, accessible) in `src/components/ui/FaqAccordion.tsx`
- [X] T039 [US3] Build FAQ page rendering `src/lib/mock/faq.ts` via `FaqAccordion` in `src/app/faq/page.tsx` (uses T038, T010)

**Checkpoint**: All user stories are independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements spanning multiple user stories

- [ ] T040 [P] Verify responsive behavior across ~360px–1440px (no horizontal scroll / clipped controls) on all pages; fix issues
- [ ] T041 [P] Accessibility pass (keyboard nav, focus states, alt text, reduced-motion) across pages/components
- [ ] T042 Security hardening review: confirm parameterized ADODB commands, output encoding of user input, env-var DB path, no secrets/PII in logs
- [ ] T043 [P] Performance pass on landing (lazy-load 3D, cap DPR, verify ~60fps animations, LCP target)
- [ ] T044 Run `quickstart.md` validation scenarios end-to-end and confirm all success criteria (SC-001…SC-007)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately.
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories.
- **User Stories (Phase 3–5)**: All depend on Foundational. Can proceed in parallel or in priority order (P1 → P2 → P3).
- **Polish (Phase 6)**: Depends on the desired user stories being complete.

### User Story Dependencies

- **US1 (P1)**: Starts after Foundational. No dependency on other stories. MVP.
- **US2 (P2)**: Starts after Foundational. Independent of US1 (shares only nav/layout).
- **US3 (P3)**: Starts after Foundational. Independent of US1/US2.

### Within Each User Story

- Tests written first and failing before implementation.
- Mock data / validation before route handlers; route handlers before pages that consume them.
- Components before the pages that assemble them.

### Parallel Opportunities

- Setup tasks T002–T007 can run in parallel.
- Foundational tasks T008, T009, T010, T013, T015 can run in parallel (T011→T012 and T014 have ordering).
- Once Foundational completes, US1, US2, US3 can be worked in parallel by different developers.
- Within each story, all `[P]` tests and `[P]` components can run in parallel.

---

## Parallel Example: User Story 1

```bash
# Tests together (write first, ensure they fail):
Task: "Contract test for GET /api/services in tests/integration/services-api.test.ts"
Task: "Contract test for POST /api/bookings in tests/integration/bookings-api.test.ts"
Task: "Unit test for booking validation in tests/unit/booking-validation.test.ts"
Task: "E2E booking flow in tests/e2e/booking-flow.spec.ts"

# Catalog + booking components together:
Task: "ServiceCard/ServiceGrid in src/components/catalog/"
Task: "CategoryFilter/SearchBar in src/components/catalog/"
Task: "BookingForm in src/components/booking/BookingForm.tsx"
Task: "ConfirmationSummary in src/components/booking/ConfirmationSummary.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories).
3. Complete Phase 3: User Story 1.
4. **STOP and VALIDATE**: browse → book → confirm → row persisted in Access.
5. Deploy/demo the MVP.

### Incremental Delivery

1. Setup + Foundational → foundation ready.
2. US1 → test → demo (MVP: booking works).
3. US2 → test → demo (cinematic landing page).
4. US3 → test → demo (About + FAQ).

### Parallel Team Strategy

After Foundational: Developer A → US1, Developer B → US2, Developer C → US3, integrating via shared nav/layout.

---

## Notes

- Microsoft Access requires a Windows host with the matching-bitness ACE OLEDB provider; all Access access stays server-side in API route handlers.
- Catalog and FAQ are static mock data; only bookings persist to Access.
- [P] tasks = different files, no dependencies.
- Verify tests fail before implementing. Commit after each task or logical group.

---

# Increment 2: Accounts, Profile & Payments

**Added**: 2026-07-22 | Covers spec User Stories US4 (Accounts, P1), US6 (Payment, P1),
US5 (Profile, P2), and the US2 landing rework (remove video → responsive 3D + scroll tour).
Design: [plan.md](plan.md), [research.md](research.md) §9–§13, [data-model.md](data-model.md)
(`User`/`Order`), contracts [auth-api.md](contracts/auth-api.md),
[profile-api.md](contracts/profile-api.md), [orders-api.md](contracts/orders-api.md).

Task IDs continue from Increment 1 (T045+).

## Phase 7: Setup (Increment 2)

- [X] T045 Add Increment 2 dependencies (`bcryptjs`, `@types/bcryptjs`, `jose`, `lucide-react`) to `package.json` and run `npm install`
- [X] T046 [P] Add `AUTH_SECRET` (session signing key) and document optional `ACCESS_DB_PATH` in `.env.example`

---

## Phase 8: Foundational (Increment 2 — Blocking Prerequisites)

**⚠️ CRITICAL**: Blocks US4, US5, and US6. No account/profile/payment work can begin until complete.

- [X] T047 [P] Extend shared types (`User`, `SafeUser`, `Order`, `PaymentMethod`, `PaymentStatus`; add `userId` to `Booking`) in `src/lib/types.ts`
- [X] T048 [P] Add payment constants (`SLOT_BLOCKING_FEE = 5`, currency GBP) and helpers in `src/lib/payment/constants.ts`
- [X] T049 [P] Implement password hashing/verify helpers (`bcryptjs`) in `src/lib/auth/password.ts`
- [X] T050 Implement session helpers (`jose` sign/verify, `ahr_session` HttpOnly/SameSite cookie, `getSession`/`setSession`/`clearSession`) in `src/lib/auth/session.ts` (depends on T046)
- [X] T051 Implement `getCurrentUser()` + `requireUser()` server guard in `src/lib/auth/guard.ts` (depends on T050)
- [X] T052 [P] Define `UserRepository` interface + JSON fallback store in `src/lib/db/userRepository.ts` and `src/lib/db/jsonUserStore.ts`
- [X] T053 [P] Implement Access `UserRepository` (node-adodb, parameterized/escaped, unique email) in `src/lib/db/accessUserStore.ts`
- [X] T054 [P] Define `OrderRepository` interface + JSON fallback store in `src/lib/db/orderRepository.ts` and `src/lib/db/jsonOrderStore.ts`
- [X] T055 [P] Implement Access `OrderRepository` (node-adodb, parameterized/escaped) in `src/lib/db/accessOrderStore.ts`
- [X] T056 Extend repository factory with `getUserRepository()` and `getOrderRepository()` and add `userId` to booking creation in `src/lib/db/index.ts` and `src/lib/db/repository.ts` (depends on T052, T054)
- [ ] T057 Extend `scripts/db-init.mjs` to create `Users` and `Orders` tables and add `UserId` to `Bookings` (graceful skip off-Windows)
- [X] T058 [P] Implement mock payment service (Luhn + expiry/CVV format checks, mask last-4, simulate charge, server-side amount/fee computation) in `src/lib/payment/paymentService.ts` (depends on T048)
- [X] T059 [P] Implement auth input validation (register, login, change-password strength) in `src/lib/validation/auth.ts`
- [X] T060 [P] Implement profile and payment input validation in `src/lib/validation/profile.ts` and `src/lib/validation/payment.ts`
- [X] T061 Build client `AuthProvider` + `useAuth` (reads `/api/auth/me`, exposes user + login/logout) in `src/components/ui/AuthProvider.tsx` and wrap it in `src/app/layout.tsx`

**Checkpoint**: Auth, repositories, payment service, and validation ready — user stories can begin.

---

## Phase 9: User Story 4 - Create an account and sign in (Priority: P1) 🎯

**Goal**: Visitors can create an account, sign in, stay signed in across pages, and sign out; booking becomes available only when signed in.

**Independent Test**: From signed-out, create an account, confirm signed-in, sign out, sign back in, and reach an authenticated-only area.

### Tests for User Story 4 ⚠️

- [ ] T062 [P] [US4] Integration tests for `/api/auth/register|login|logout|me` (201, 200, 401 generic, 409 email taken) in `tests/integration/auth-api.test.ts`
- [ ] T063 [P] [US4] Unit tests for password hashing/verify and session sign/verify in `tests/unit/auth.test.ts`

### Implementation for User Story 4

- [X] T064 [US4] Implement `POST /api/auth/register` (validate, unique email, hash, set cookie, 201/400/409) in `src/app/api/auth/register/route.ts` (depends on T049, T050, T056, T059)
- [X] T065 [US4] Implement `POST /api/auth/login` (verify, generic error, set cookie, 200/401) in `src/app/api/auth/login/route.ts`
- [X] T066 [US4] Implement `POST /api/auth/logout` (clear cookie, 200) in `src/app/api/auth/logout/route.ts`
- [X] T067 [US4] Implement `GET /api/auth/me` (safe projection, 200/401) in `src/app/api/auth/me/route.ts`
- [X] T068 [P] [US4] Build sign-up page in `src/app/(auth)/sign-up/page.tsx`
- [X] T069 [P] [US4] Build sign-in page (with return-URL support) in `src/app/(auth)/sign-in/page.tsx`
- [X] T070 [US4] Build `AuthButtons` (Sign in / Create account) in `src/components/ui/AuthButtons.tsx` and show them (signed out) in `src/components/ui/Nav.tsx`
- [X] T071 [US4] Redirect unauthenticated booking/checkout attempts to sign-in with return URL in `src/app/services/[serviceId]/page.tsx` (and checkout guard)

**Checkpoint**: Accounts work independently — sign up, sign in, sign out, and booking gating.

---

## Phase 10: User Story 6 - Pay for a booking (demo) (Priority: P1) 🎯

**Goal**: A signed-in user completes a booking via a payment step — default/new card or Cash on Delivery (£5 slot-blocking fee up front) — producing a confirmed order.

**Independent Test**: As a signed-in user, book → pay by card → confirmed order; repeat with COD and verify only the £5 fee is charged with the balance due on delivery.

### Tests for User Story 6 ⚠️

- [ ] T072 [P] [US6] Integration tests for `POST/GET /api/orders` (card=paid, cod=partially_paid+£5, 400 invalid card, 401, 403 not owner, 409 already paid) in `tests/integration/orders-api.test.ts`
- [ ] T073 [P] [US6] Unit tests for payment service (Luhn, amount math, COD fee, last-4 masking) in `tests/unit/payment.test.ts`

### Implementation for User Story 6

- [X] T074 [US6] Implement `POST /api/orders` + `GET /api/orders` (auth, verify booking ownership, server-side amounts, create order, transition booking → confirmed) in `src/app/api/orders/route.ts` (depends on T051, T056, T058, T060)
- [X] T075 [US6] Auth-gate `POST /api/bookings` (take `userId` from session, create as `requested`, 401 when signed out) in `src/app/api/bookings/route.ts`
- [X] T076 [P] [US6] Build `PaymentMethodPicker`, `CardForm`, and `CodNotice` components (Lucide icons, accessible field errors) in `src/components/payment/`
- [X] T077 [P] [US6] Build `PaymentSummary` (total, amount paid, balance due) in `src/components/payment/PaymentSummary.tsx`
- [X] T078 [US6] Build checkout page (booking summary + payment step) in `src/app/checkout/page.tsx` (uses T076, T077, T074)
- [X] T079 [US6] Wire service-detail booking → checkout → order confirmation and update `src/components/booking/ConfirmationSummary.tsx` to show payment method, amount paid, and balance due

**Checkpoint**: Booking + payment works end-to-end for signed-in users.

---

## Phase 11: User Story 5 - Manage profile and view past orders (Priority: P2)

**Goal**: A signed-in user uses a navbar profile dropdown to edit details, view previous orders, and change their password.

**Independent Test**: While signed in, open the profile dropdown, edit and persist a field, view previous orders, and change the password then re-authenticate with it.

### Tests for User Story 5 ⚠️

- [ ] T080 [P] [US5] Integration tests for `GET/PATCH /api/profile` and `POST /api/profile/password` (200, 400, 401 wrong current password, own-data only) in `tests/integration/profile-api.test.ts`

### Implementation for User Story 5

- [X] T081 [US5] Implement `GET/PATCH /api/profile` (session-scoped, validate, safe projection) in `src/app/api/profile/route.ts` (depends on T051, T056, T060)
- [X] T082 [US5] Implement `POST /api/profile/password` (verify current, strength check, re-hash) in `src/app/api/profile/password/route.ts`
- [X] T083 [US5] Build `ProfileMenu` dropdown (Edit profile, My orders, Change password, Sign out — Lucide icons, keyboard accessible) in `src/components/ui/ProfileMenu.tsx` and show it (signed in) in `src/components/ui/Nav.tsx`
- [X] T084 [P] [US5] Build `ProfileForm` + profile page in `src/components/account/ProfileForm.tsx` and `src/app/account/profile/page.tsx`
- [X] T085 [P] [US5] Build `OrdersList` + orders page (service, date/time, status, amount, method, balance due) in `src/components/account/OrdersList.tsx` and `src/app/account/orders/page.tsx`
- [X] T086 [P] [US5] Build `ChangePasswordForm` + password page in `src/components/account/ChangePasswordForm.tsx` and `src/app/account/password/page.tsx`

**Checkpoint**: Profile self-service (edit, orders, password) works independently.

---

## Phase 12: User Story 2 rework - Responsive 3D + scroll tour, no video (Priority: P2)

**Goal**: Remove the unreliable landing video; convey "how it works" via the interactive 3D hero and a responsive, scroll-driven feature/booking tour.

**Independent Test**: Open `/` on desktop and mobile; confirm no video element, the 3D hero renders (with WebGL fallback), and the scroll tour animates smoothly on both widths and is disabled under reduced-motion.

- [X] T087 [US2] Remove `WalkthroughVideo` component, `public/video/` assets, and `tests/unit/walkthrough-video.test.tsx`
- [X] T088 [P] [US2] Build `FeatureTour` (GSAP ScrollTrigger via `gsap.matchMedia`: desktop pin/scrub, mobile simplified reveals, reduced-motion final-state) in `src/components/landing/FeatureTour.tsx`
- [X] T089 [P] [US2] Harden `Hero3D` (DPR cap, offscreen-pause, pointer/scroll parallax, WebGL static fallback) in `src/components/landing/Hero3D.tsx`
- [X] T090 [US2] Update landing page (remove video section, add `FeatureTour`, keep hero + CTA) in `src/app/page.tsx` (uses T088, T089)
- [X] T091 [P] [US2] Update landing e2e (assert no video, tour renders, responsive) in `tests/e2e/landing.spec.ts` and add `tests/unit/feature-tour.test.tsx`

**Checkpoint**: Landing tells the booking story via 3D + scroll on desktop and mobile.

---

## Phase 13: Icons (Cross-Cutting — FR-033)

- [ ] T092 [P] Integrate `lucide-react` consistently (nav, `ProfileMenu`, `AuthButtons`, `CategoryFilter`, booking/payment forms, order status badges) with `currentColor` theming, sizing props, and accessible labels on icon-only controls

---

## Phase 14: Polish & Cross-Cutting (Increment 2)

- [ ] T093 [P] Access-control e2e: `/api/orders`, `/api/profile`, `/api/bookings` return 401 signed-out and never return another user's data, in `tests/e2e/auth-access.spec.ts`
- [ ] T094 [P] Responsive + accessibility pass on new pages/menus (profile dropdown keyboard nav + focus, icon labels, forms) across ~360px–1440px
- [ ] T095 Security review: confirm no PAN/CVV/password/hash in API responses or logs, parameterized/escaped ADODB for `Users`/`Orders`, `AUTH_SECRET` from env, per-user filtering (no IDOR)
- [ ] T096 Run quickstart scenarios 7–10 and `npm run build`; confirm SC-008…SC-011

---

## Increment 2 — Dependencies & Execution Order

- **Phase 7 (Setup)** → **Phase 8 (Foundational, CRITICAL)** blocks all Increment 2 stories.
- **US4 (Phase 9, P1)** must precede **US6 (Phase 10)** and **US5 (Phase 11)** — both require an authenticated session and repositories.
- **US6 (Phase 10)** depends on US4 + booking auth-gate (T075) + payment service (T058) + order repo (T054/T055).
- **US5 (Phase 11)** depends on US4; its Orders view (T085) is most meaningful after US6 exists.
- **US2 rework (Phase 12, P2)** is independent of auth/payment and can proceed in parallel with Phases 9–11.
- **Icons (Phase 13)** is cross-cutting; apply after the components it touches exist (or incrementally).
- **Polish (Phase 14)** runs last, after the desired stories are complete.

### Within each story

- Write the listed tests first and ensure they fail before implementing.
- Repositories/validation/services (Foundational) before routes; routes before pages that consume them; components before assembling pages.

### Parallel opportunities

- Foundational `[P]` tasks: T047, T048, T049, T052, T053, T054, T055, T058, T059, T060.
- After Foundational: US4/US6/US5 by one track and US2 rework (Phase 12) by another.
- Within a story, all `[P]` tests and `[P]` components can run in parallel.

## Increment 2 — Implementation Strategy

1. Phase 7 + Phase 8 (foundation: auth, repos, payment, validation).
2. US4 → test → demo (accounts + booking gating).
3. US6 → test → demo (booking + card/COD payment → confirmed order).
4. US5 → test → demo (profile dropdown, edit, orders, password).
5. US2 rework → test → demo (no video; responsive 3D + scroll tour) — parallelizable.
6. Icons pass + Phase 14 polish (access-control e2e, a11y, security, build).

---

# Increment 4: Service Host Marketplace

**Added**: 2026-07-22 | Covers spec User Stories US7 (Host onboarding, P1), US8 (Manage
hosted services & pricing, P2), US9 (Earnings/commission/hosting fee, P2), plus the customer
host-selection + order split. Design: [plan.md](plan.md), [research.md](research.md) §14–§18,
[data-model.md](data-model.md) (`HostService`/`HostingCharge`/`User.role`/Order split),
contracts [hosts-api.md](contracts/hosts-api.md), [host-services-api.md](contracts/host-services-api.md).
Depends on Increment 2 (accounts, payment, repositories). Task IDs continue from T096 (T097+).

Constants: `PLATFORM_COMMISSION_PCT = 10`, `ANNUAL_HOSTING_FEE = 12` (GBP).

## Phase 15: Foundational (Increment 4 — Blocking Prerequisites)

**⚠️ CRITICAL**: Blocks US7, US8, US9. Roles, host repositories, and the money split must exist first.

- [X] T097 [P] Extend types: add `role` to `User`/`SafeUser` (`customer` | `host`), add `HostService` and `HostingCharge`, and add `hostId`/`hostServiceId`/`platformFee`/`hostPayout` to `Order` in `src/lib/types.ts`
- [X] T098 [P] Add commission/fee constants and a server-side split helper (`PLATFORM_COMMISSION_PCT = 10`, `ANNUAL_HOSTING_FEE = 12`, `computeSplit(total)` → `{ platformFee, hostPayout }` with the sum invariant) in `src/lib/payment/constants.ts`
- [X] T099 Add `role` to the session JWT claims and implement role-aware guards `requireCustomer()` / `requireHost()` in `src/lib/auth/session.ts` and `src/lib/auth/guard.ts`
- [X] T100 [P] Define `HostServiceRepository` interface + JSON fallback store (unique `(hostId, serviceId)`, price > 0) in `src/lib/db/hostServiceRepository.ts` and `src/lib/db/jsonHostServiceStore.ts`
- [X] T101 [P] Implement Access `HostServiceRepository` (node-adodb, parameterized/escaped) in `src/lib/db/accessHostServiceStore.ts`
- [X] T102 [P] Define `HostingChargeRepository` interface + JSON fallback store in `src/lib/db/hostingChargeRepository.ts` and `src/lib/db/jsonHostingChargeStore.ts`
- [X] T103 [P] Implement Access `HostingChargeRepository` in `src/lib/db/accessHostingChargeStore.ts`
- [X] T104 Extend the repository factory with `getHostServiceRepository()` and `getHostingChargeRepository()` in `src/lib/db/index.ts` (depends on T100, T102)
- [ ] T105 Extend `scripts/db-init.mjs`: add `Role` to `Users`, create `HostServices` and `HostingCharges` tables, and add host-split columns (`HostId`, `HostServiceId`, `PlatformFee`, `HostPayout`) to `Orders`
- [X] T106 [P] Implement host-service validation (service exists, `price > 0`, duplicate offering) in `src/lib/validation/hostService.ts`
- [X] T107 [P] Implement catalog pricing helper ("from £X" = lowest active host price, fallback to mock indicative price) in `src/lib/catalog/pricing.ts`
- [X] T107a [P] Seed ~5 demo hosts whose active offerings collectively cover all 50 services (each service ≥ 1 host) in `src/lib/mock/hosts.ts`, and load them via the host/user/host-service repositories + `db-init` so the catalog is bookable out of the box (FR-048, SC-002)

**Checkpoint**: Roles, host repositories, money split, and pricing ready — host stories can begin.

---

## Phase 16: User Story 7 - Register and onboard as a service host (Priority: P1) 🎯

**Goal**: A visitor registers as a host, selects services and sets prices, sees the 10%/£12 terms, and their offerings appear in the catalog; a £12 hosting charge is recorded.

**Independent Test**: Register as a host, list ≥1 service with a price, confirm it shows in the catalog and a £12 hosting charge exists.

### Tests for User Story 7 ⚠️

- [ ] T108 [P] [US7] Integration test: `POST /api/auth/register` with `role:"host"` creates a host and records a £12 hosting charge; `GET /api/hosts/dashboard` shows it, in `tests/integration/hosts-api.test.ts`

### Implementation for User Story 7

- [X] T109 [US7] Update `POST /api/auth/register` to accept `role` (`customer` default) and, for hosts, record the first-year £12 `HostingCharge` in `src/app/api/auth/register/route.ts` (depends on T099, T104)
- [X] T110 [P] [US7] Build host onboarding page + component (pick services, set prices, disclose 10% commission and £12 hosting fee, confirm) in `src/app/host/onboarding/page.tsx` and `src/components/host/HostOnboarding.tsx`
- [X] T111 [US7] Add "Become a host" (signed out) and host-area entry (signed-in host) to `src/components/ui/AuthButtons.tsx` / `src/components/ui/ProfileMenu.tsx` / `src/components/ui/Nav.tsx`

**Checkpoint**: Hosts can onboard and appear in the catalog.

---

## Phase 17: User Story 8 - Manage hosted services and pricing (Priority: P2)

**Goal**: A host adds/removes/reprices offerings; changes reflect in the catalog without altering already-placed orders.

**Independent Test**: As a host, add, remove, and reprice services; confirm catalog updates and an existing order keeps its price.

### Tests for User Story 8 ⚠️

- [ ] T112 [P] [US8] Integration test: `GET/POST/PATCH/DELETE /api/host-services` (200/201, 400 price, 409 duplicate, 403 not owner) in `tests/integration/host-services-api.test.ts`

### Implementation for User Story 8

- [X] T113 [US8] Implement `GET` + `POST /api/host-services` (host-scoped, validate, dedupe) in `src/app/api/host-services/route.ts` (depends on T104, T106)
- [X] T114 [US8] Implement `PATCH` + `DELETE /api/host-services/[hostServiceId]` (ownership check, reprice/deactivate) in `src/app/api/host-services/[hostServiceId]/route.ts`
- [X] T115 [P] [US8] Build `HostServiceManager` (add/remove/reprice, Lucide icons) + page in `src/components/host/HostServiceManager.tsx` and `src/app/host/services/page.tsx`

**Checkpoint**: Hosts fully control their offerings and pricing.

---

## Phase 18: Host selection + order commission split (Priority: P1)

**Goal**: Customers pick a host when booking; the catalog shows "from £X"; each order records the host and the 10%/90% split.

**Independent Test**: Book a service via a host, complete payment, and confirm the order records the host with `platformFee = 10%` and `hostPayout = 90%` (summing to the total).

### Tests ⚠️

- [ ] T116 [P] [US6] Unit test: `computeSplit` (round 10% fee, payout = remainder, fee + payout = total) in `tests/unit/commission.test.ts`
- [ ] T117 [P] [US6] Integration test: `POST /api/orders` records `hostId`/`hostServiceId`, `platformFee`, `hostPayout` in `tests/integration/orders-api.test.ts` (extend)

### Implementation

- [X] T118 [US7] Update `GET /api/services` and catalog components to surface "from £X" host pricing in `src/app/api/services/route.ts`, `src/components/catalog/ServiceCard.tsx` (uses T107)
- [X] T119 [P] [US6] Build `HostPicker` (choose a host offering with price) in `src/components/catalog/HostPicker.tsx`
- [X] T120 [US6] Update service detail + booking to record the chosen `hostServiceId`/`hostId` in `src/app/services/[serviceId]/page.tsx` and the booking flow (depends on T119)
- [X] T121 [US6] Update `POST /api/orders` to compute/record `platformFee` + `hostPayout` and `hostId`/`hostServiceId` in `src/app/api/orders/route.ts` (depends on T098)

**Checkpoint**: Bookings route revenue through hosts with a recorded commission split.

---

## Phase 19: User Story 9 - Host earnings dashboard (Priority: P2)

**Goal**: A host sees orders received, per-order 10% fee and 90% payout, total earnings, and £12 hosting charges.

**Independent Test**: As a host with an order, open the dashboard and confirm the split and the hosting charge display.

### Tests for User Story 9 ⚠️

- [ ] T122 [P] [US9] Integration test: `GET /api/hosts/dashboard` returns orders + fee/payout + hosting charges and is host-only (401/403) in `tests/integration/hosts-dashboard.test.ts`

### Implementation for User Story 9

- [X] T123 [US9] Implement `GET /api/hosts/dashboard` (host-scoped earnings summary, orders, hosting charges) in `src/app/api/hosts/dashboard/route.ts` (depends on T099, T104)
- [X] T124 [P] [US9] Build `EarningsDashboard` (orders, fee/payout, totals, hosting charges) + page in `src/components/host/EarningsDashboard.tsx` and `src/app/host/dashboard/page.tsx`

**Checkpoint**: Hosts have transparent earnings and fee reporting.

---

## Phase 20: Polish & Cross-Cutting (Increment 4)

- [ ] T125 [P] Role-access e2e: customers blocked from host pages and `GET /api/hosts/dashboard` / `POST /api/host-services` (403); hosts see only their own data, in `tests/e2e/host-access.spec.ts`
- [ ] T126 [P] Responsive + accessibility pass on host onboarding, services manager, and dashboard across ~360px–1440px
- [ ] T127 Security review: all money computed server-side, role + ownership checks (no cross-host IDOR), host-split invariant, no secrets/PII in logs
- [ ] T128 Run quickstart scenarios 11–14 and `npm run build`; confirm SC-012…SC-016

---

## Increment 4 — Dependencies & Execution Order

- **Phase 15 (Foundational, CRITICAL)** blocks all Increment 4 stories and depends on Increment 2 (auth, order repo, payment service).
- **US7 (Phase 16)** precedes US8/US9 (host must exist before managing offerings or viewing earnings).
- **Phase 18 (host selection + split)** depends on US7 offerings existing and on the order route (T121 extends Increment 2's T074).
- **US9 (Phase 19)** depends on orders carrying the split (Phase 18) to be meaningful.
- **Polish (Phase 20)** runs last.

### Parallel opportunities

- Foundational `[P]`: T097, T098, T100, T101, T102, T103, T106, T107.
- After Foundational: US7 → then US8 and the Phase 18 catalog/split work; US9 after Phase 18.
- Within a story, all `[P]` tests and `[P]` components can run in parallel.

## Increment 4 — Implementation Strategy

1. Phase 15 (roles, host repositories, split helper, pricing, db-init).
2. US7 → test → demo (host onboarding + £12 charge + catalog visibility).
3. Phase 18 → test → demo (host picker, "from £X" pricing, order 10%/90% split).
4. US8 → test → demo (add/remove/reprice offerings).
5. US9 → test → demo (earnings dashboard).
6. Phase 20 polish (role-access e2e, a11y, security, build).

---

# Increment 3: Rebrand to work-made-easy

**Added**: 2026-07-22 (retro-documented) | Implements the rebrand clarified in spec.md
"Session 2026-07-22 (Increment 3)": rename `aapka-hukum-raaka` → `work-made-easy`, drop the
genie motif for a home + checkmark logo, switch the palette to Brand Blue #2563EB → Teal
#0D9488 with a "done" Green #22C55E accent, and update the tagline to "Home services, made
easy." (FR-014, FR-019). These tasks were implemented directly; they are recorded here for
traceability and are marked done.

- [X] T129 [P] Retheme Tailwind tokens to the new palette (add `brand.blue/teal/green`, keep `genie-*` aliases re-mapped, `brand-gradient`, blue-based `glow`) in `tailwind.config.ts`; cool-slate neutrals in `src/styles/globals.css`
- [X] T130 [P] Create new logo assets `public/logo/work-made-easy.svg` (full wordmark + tagline) and `public/logo/work-made-easy-mark.svg` (home + checkmark mark)
- [X] T131 Repoint brand references: `src/app/layout.tsx` (title, favicon, themeColor), `src/components/ui/Nav.tsx` (logo src/alt), `src/components/ui/Footer.tsx` (wordmark, tagline, copyright)
- [X] T132 [P] Rebrand copy/metadata across pages: `src/app/page.tsx`, `src/app/about/page.tsx`, `src/app/faq/page.tsx`, `src/app/services/page.tsx`, `src/app/services/[serviceId]/page.tsx`, `src/app/not-found.tsx`, `src/components/landing/FeatureReveal.tsx` (and update the About e2e heading)
- [X] T133 [P] Rename the package/description to `work-made-easy` in `package.json`

**Checkpoint**: The app presents the work-made-easy brand, palette, logo, and tagline in
both themes. _(Note: internal Tailwind class names retain the `genie-*` alias, re-mapped to
the new palette, to avoid churn; prefer `brand-*` in new code.)_
