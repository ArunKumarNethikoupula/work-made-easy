# Feature Specification: Home Services Booking Website

**Feature Branch**: `001-home-services-website`

**Created**: 2026-07-22

**Status**: Draft

**Input**: User description: "i am building a modern home services booking web site. i want it to look sleek, something that would stand out. should have landing page explaining how easy the process to book out a service through the website using a interactive video where it shows a user trying to book and some great features of the app, and the website should be cross compatible i mean it should compatible with both desktop and mobile, an about page and a FAQ Page. Should have 50 services, and the data is mocked - pull some real services that are provided for these type of similar services through the web"

## Clarifications

### Session 2026-07-22

- Q: How should the landing page "interactive video" walkthrough be built? → A: Hybrid — a background/hero `.mp4` video clip with interactive GSAP overlays highlighting each booking step.
- Q: What currency should service prices be displayed in? → A: UK Pounds (GBP, £).
- Q: What booking time slots should be offered? → A: 24/7 availability — fixed 2-hour slots covering the full day (00:00–02:00 through 22:00–00:00).
- Q: What visual theme should the site use? → A: A dark theme with a vibrant accent plus a user-switchable dark/light toggle.
- Q: What is the hosting/persistence scope for Microsoft Access? → A: Keep Microsoft Access for now, but design the data-access layer behind an interface so it can be swapped to SQLite/Postgres later if hosting is needed.
- Q: What is the brand name and identity? → A: "aapka-hukum-raaka" — a genie theme ("your wish is my command / ready to serve"); the logo should combine a genie/magic-lamp motif with a home-services cue.
- Q: What accent/motif should the logo use so it looks good on both dark and light themes? → A: A theme-adaptive palette — Genie Violet (#7C3AED) to Magenta (#DB2777) gradient for the mark with Lamp Gold (#F5B301) sparkle accents; the wordmark uses the current theme text color. Motif: a magic lamp whose smoke curls into a house/roof.

### Session 2026-07-22 (Increment 2: Accounts, Profile & Payments)

- Q: The hero `.mp4` walkthrough is not playing reliably — keep it? → A: Remove the video entirely. Replace the "how it works" story with the existing 3D hero plus a scroll-driven, animated feature/booking tour, and make those scroll animations responsive and reliable on desktop and mobile.
- Q: How should users authenticate? → A: Email + password accounts. New visitors can create an account; existing users sign in. Sessions are held in a secure, HTTP-only cookie. Passwords are stored only as salted hashes. No third-party/OAuth providers in this scope.
- Q: What should the navbar profile dropdown expose? → A: A profile menu (shown when signed in) with: Edit profile details, My orders (previous bookings), Change password, and Sign out.
- Q: How should payments work? → A: A demo payment step during booking (no real money moves). The user chooses a payment method: saved/default demo card, enter a credit/debit card (mock), or Cash on Delivery. All card "charges" are simulated and always succeed for valid-format inputs.
- Q: For Cash on Delivery, is any upfront payment required? → A: Yes — a small non-refundable slot-blocking fee (fixed £5) is charged up front via the mock card flow to reserve the slot; the remaining service amount is collected in cash on delivery.
- Q: Can guests still book without an account? → A: No — booking now requires a signed-in account so orders can be tied to a user and shown in order history. Browsing the catalog, About, and FAQ remains open to everyone.
- Q: What icon set should be used? → A: A single lightweight, tree-shakeable SVG icon library (Lucide) used consistently across the navbar, profile menu, service categories, forms, and payment methods; icons scale responsively and adapt to the current theme via `currentColor`.

### Session 2026-07-22 (Increment 3: Rebrand to work-made-easy)

- Q: The brand is renamed from "aapka-hukum-raaka" to "work-made-easy" — should the logo keep the genie/magic-lamp motif or change to match the new name? → A: Change it. Drop the genie theme and use a literal "work made easy" concept (e.g., a home/house paired with a checkmark, or helping hands / simple tools) as the logo motif.
- Q: Keep the old genie palette or switch to something matching "work made easy"? → A: Switch to a fresh, trustworthy palette — Brand Blue (#2563EB) to Teal (#0D9488) gradient with a "done" Green (#22C55E) accent — legible in both dark and light themes.
- Q: What tagline replaces the genie "Your wish, our command"? → A: "Home services, made easy."

### Session 2026-07-22 (Increment 4: Service Host Marketplace)

- Q: Can one account be both a customer and a service host? → A: No — each account has a single role (customer or host), chosen at registration.
- Q: When several hosts offer the same service, how is the fulfilling host chosen? → A: The customer picks a host from those offering the service (each option shows the host's price); the booking/order records the chosen host.
- Q: How is the platform commission applied? → A: The platform takes 10% of the order total as a platform fee; the host is credited the remaining 90% as payout, recorded per order.
- Q: When is the £12 annual hosting fee charged? → A: On host registration (covering the first year) and annually thereafter, regardless of whether the host received any orders.
- Q: What price is shown in the catalog for a service offered by multiple hosts? → A: A "from £X" starting price equal to the lowest active host price, falling back to the indicative mock price when no host offers it.
- Q: With only ~5 hosts, are all 50 services still bookable? → A: Yes — the platform ships seed data of ~5 demo hosts whose active offerings collectively cover all 50 services (each service has at least one host), so every service is bookable out of the box; host onboarding adds/edits offerings on top of this baseline.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Discover and book a home service (Priority: P1)

A visitor arrives on the website looking to hire help for a task at home (for example
AC repair or deep cleaning). They browse the catalog of available services, open a
service to read what it includes, then complete a booking by providing their address,
a preferred date and time slot, and contact details. After confirming, they see a
clear confirmation with the details of their booking.

**Why this priority**: Booking a service is the core purpose of the product. Without
this flow the website delivers no value. It is the minimum viable slice.

**Independent Test**: Signed in as a customer, load the catalog, select any one of the 50
services (each is offered by at least one seeded host), pick a host, complete the booking
and payment step with valid details, and verify a confirmation is shown with the correct
service name, host, date/time, address, and amounts.

**Acceptance Scenarios**:

1. **Given** the visitor is on the services catalog, **When** they select a service and open it, **Then** the service name, description, price indication, and duration are displayed.
2. **Given** a signed-in customer is viewing a service, **When** they pick a host, choose a date, an available time slot, enter a valid address and contact details, and complete the payment step (US4 sign-in and US6 payment apply), **Then** they can submit the booking and receive an on-screen confirmation summarizing their selections, host, and amounts.
3. **Given** the visitor submits the booking form with a missing or invalid required field, **When** they attempt to confirm, **Then** the form blocks submission and highlights the fields that need correction.

---

### User Story 2 - Understand how it works via the landing page (Priority: P2)

A first-time visitor lands on the home page and wants to quickly understand what the
service does and how easy it is to book. A prominent, sleek landing page presents the
value proposition, an interactive 3D hero, and a scroll-driven, animated tour that walks
through the booking steps and highlights key features as the visitor scrolls. From the
landing page the visitor can move directly into browsing services.

**Why this priority**: The landing experience drives trust and conversion. It is what
makes the site "stand out," but a booking can still occur without it, so it ranks below
the core booking flow.

**Independent Test**: Open the home page on both a desktop and a mobile-sized viewport,
scroll through the animated feature/booking tour, view the interactive 3D hero, and follow
the primary call-to-action into the services catalog — with no layout breakage, jank, or
clipped content on either viewport.

**Acceptance Scenarios**:

1. **Given** a visitor opens the home page, **When** the page loads, **Then** a hero section with a clear headline, a call-to-action to browse/book services, and an interactive 3D element are visible (with a static fallback when 3D/WebGL is unavailable).
2. **Given** the visitor scrolls the landing page, **When** each feature/booking-step section enters the viewport, **Then** it reveals with a smooth scroll-linked animation that works on both desktop and mobile and is disabled under reduced-motion.
3. **Given** the visitor is on the home page, **When** they select the primary call-to-action, **Then** they are taken to the services catalog.
4. **Given** the landing page previously embedded a walkthrough video, **When** the page loads, **Then** no video element is present and the 3D + scroll tour convey the booking story instead.

---

### User Story 4 - Create an account and sign in (Priority: P1)

A visitor who wants to book must have an account. A new visitor creates an account with
their name, email, and a password; an existing visitor signs in with their email and
password. Once signed in, their session persists across pages, and booking becomes
available. Signing out ends the session.

**Why this priority**: Booking now requires an authenticated user so orders can be tied to
an account and shown in history; without accounts the core booking flow (US1) cannot
complete. It is therefore co-critical with the booking MVP.

**Independent Test**: From a signed-out state, create a new account, confirm you are signed
in, sign out, then sign back in with the same credentials and reach an authenticated-only
area (e.g., the booking step or profile).

**Acceptance Scenarios**:

1. **Given** a signed-out visitor on the sign-up form, **When** they submit a valid name, unused email, and a password meeting the strength rules, **Then** an account is created, they are signed in, and a session cookie is established.
2. **Given** an existing user on the sign-in form, **When** they submit correct credentials, **Then** they are signed in; **When** credentials are incorrect, **Then** sign-in is rejected with a non-specific error and no session is created.
3. **Given** a signed-in user, **When** they choose Sign out, **Then** the session is cleared and authenticated-only actions are no longer available.
4. **Given** a signed-out visitor, **When** they attempt to open the booking/payment step directly, **Then** they are redirected to sign in and returned to their booking afterward.

---

### User Story 5 - Manage profile and view past orders (Priority: P2)

A signed-in user opens a profile dropdown in the top navigation to manage their account:
edit their profile details (name, phone, address), view their previous orders/bookings,
and change their password.

**Why this priority**: Account self-service builds trust and repeat usage, but the site can
transact without it, so it ranks below authentication and booking.

**Independent Test**: While signed in, open the profile dropdown, update a profile field and
see it persist, open the orders list and see previously placed bookings, and change the
password then re-authenticate with the new password.

**Acceptance Scenarios**:

1. **Given** a signed-in user, **When** they open the navbar profile dropdown, **Then** they see entries for Edit profile, My orders, Change password, and Sign out, each with a recognizable icon.
2. **Given** the profile edit view, **When** the user updates their details with valid values and saves, **Then** the changes persist and are reflected on next load.
3. **Given** the orders view, **When** it loads, **Then** it lists the signed-in user's previous bookings with service, date/time, status, amount, and payment method.
4. **Given** the change-password view, **When** the user provides the correct current password and a valid new password, **Then** the password is updated and the old one no longer works.

---

### User Story 6 - Pay for a booking (demo) with card or Cash on Delivery (Priority: P1)

After choosing a service, date, slot, and address, the signed-in user reaches a payment
step. They pick a payment method — a saved/default demo card, a newly entered card, or
Cash on Delivery. For card, the (simulated) full amount is charged. For Cash on Delivery,
a small fixed slot-blocking fee is charged up front via the mock card flow and the balance
is marked payable in cash on delivery. On success, the booking is confirmed and recorded as
an order.

**Why this priority**: Payment is now part of completing a booking; without it the booking
cannot be confirmed, making it co-critical with the booking MVP.

**Independent Test**: As a signed-in user, book a service, reach the payment step, complete
a card payment and see a confirmed order; repeat choosing Cash on Delivery and confirm only
the slot-blocking fee is charged up front with the remaining balance shown as due on
delivery.

**Acceptance Scenarios**:

1. **Given** the payment step for a booking, **When** the user selects the default/saved demo card and confirms, **Then** the full amount is simulated as paid and the booking is confirmed as an order with payment method "card" and status "paid".
2. **Given** the payment step, **When** the user enters card details in a valid format and confirms, **Then** the payment is simulated as successful; **When** the details are invalid in format, **Then** the step blocks submission and highlights the errors.
3. **Given** the payment step, **When** the user selects Cash on Delivery, **Then** a fixed slot-blocking fee (£5) is charged up front via the mock card flow, the order records payment method "cod", amount paid = fee, and balance due = service price − fee, and the booking is confirmed.
4. **Given** a confirmed order, **When** the user views the confirmation and later their orders list, **Then** the amount, payment method, amount paid, and any balance due are shown consistently.

---

### User Story 7 - Register and onboard as a service host (Priority: P1)

A service provider wants to offer their services on the platform. They register as a host
(business/display name, email, password), then choose which of the 50 catalog services they
will provide and set the price for each. During onboarding they are clearly told the platform
takes a 10% commission on every order and that a £12 annual hosting fee applies regardless of
order volume. After onboarding, their offerings appear in the catalog.

**Why this priority**: Without host onboarding there is no supply side to the marketplace; it
is the foundational slice for this feature.

**Independent Test**: From signed-out, register as a host, select at least one service, set a
price, accept the commission/hosting-fee terms, and confirm the offering appears in the
catalog and a £12 hosting charge is recorded for the host.

**Acceptance Scenarios**:

1. **Given** a signed-out visitor, **When** they choose "Become a host" and submit a valid business name, unused email, and password, **Then** a host account is created, they are signed in as a host, and a £12 hosting charge is recorded for the current year.
2. **Given** a newly onboarded host, **When** they select services and set a price for each, **Then** those offerings are saved and become visible in the catalog.
3. **Given** the onboarding flow, **When** the host reviews the terms, **Then** the 10% per-order commission and the £12 annual hosting fee are clearly disclosed before they confirm.

---

### User Story 8 - Manage hosted services and pricing (Priority: P2)

A signed-in host opens their host dashboard to manage what they offer: add more services,
remove services they no longer provide, and change the price of any hosted service. Changes
take effect for new bookings without altering the price of orders already placed.

**Why this priority**: Hosts need ongoing control of their catalog and pricing, but the
marketplace can function for a first demo once onboarding (US7) exists.

**Independent Test**: As a host, add a service, remove another, and change a price; confirm the
catalog reflects the changes and a previously placed order keeps its original price.

**Acceptance Scenarios**:

1. **Given** a signed-in host, **When** they add a catalog service with a price, **Then** it becomes an active offering shown in the catalog.
2. **Given** a host with active offerings, **When** they remove a service, **Then** it stops appearing as bookable for them while existing orders for it are unchanged.
3. **Given** a host editing a price, **When** they save a new price, **Then** new bookings use the new price and already-placed orders retain their original agreed price.

---

### User Story 9 - See earnings, commission, and hosting fees (Priority: P2)

A signed-in host views a dashboard summarizing the orders they have received, the 10% platform
fee and 90% payout for each, their total earnings, and the £12 hosting charges applied to their
account.

**Why this priority**: Transparency on money builds host trust, but the platform can transact
before the reporting view exists, so it ranks below onboarding.

**Independent Test**: As a host with at least one order, open the dashboard and confirm each
order shows total, 10% platform fee and 90% payout (summing to the total), plus the recorded
£12 hosting charge.

**Acceptance Scenarios**:

1. **Given** a host with received orders, **When** they open the earnings dashboard, **Then** each order lists the customer-paid total, the 10% platform fee, and the 90% host payout, and the fee plus payout equal the total.
2. **Given** the dashboard, **When** it loads, **Then** total earnings (sum of payouts) and the host's hosting charges (£12 per year) are shown.
3. **Given** a host with zero orders, **When** they open the dashboard, **Then** they still see the £12 hosting charge recorded for the current year.

---

### User Story 3 - Learn about the company and get answers (Priority: P3)

A visitor wants background on the company and answers to common questions before
booking. They navigate to a dedicated About page describing the company's mission and
offering, and to a FAQ page that answers common questions about booking, pricing,
scheduling, cancellations, and service coverage.

**Why this priority**: These informational pages build credibility and reduce hesitation
but are supporting content; the site is functional without them.

**Independent Test**: Navigate from the main menu to the About page and to the FAQ page,
confirm each renders its content, and confirm FAQ entries can be read (and expanded if
presented in an accordion format).

**Acceptance Scenarios**:

1. **Given** a visitor uses the site navigation, **When** they select "About", **Then** the About page renders company mission and offering content.
2. **Given** a visitor uses the site navigation, **When** they select "FAQ", **Then** a list of question-and-answer entries is displayed and each answer is readable.

---

### Edge Cases

- What happens when a visitor searches or filters the catalog and no services match? A clear "no results" message is shown with a way to reset filters.
- How does the system handle a booking submission with an incomplete or invalid form? Submission is blocked and invalid fields are highlighted with guidance.
- What happens when a visitor selects a date in the past or an unavailable slot? The selection is prevented or flagged before confirmation.
- How does the 3D hero behave when WebGL is unavailable or blocked? A static gradient/image fallback is shown and the page remains fully usable.
- How do scroll-linked animations behave under reduced-motion or on low-power mobile devices? Animations are disabled/simplified and all content remains readable without scrolling tricks.
- How does the layout behave on very small mobile screens versus large desktop screens? Content reflows responsively without horizontal scrolling or clipped controls.
- What happens when a visitor navigates directly to a service that does not exist? A friendly not-found state is shown with a path back to the catalog.
- What happens when a signed-out visitor tries to book or open the payment step? They are redirected to sign in and returned to their booking after authenticating.
- What happens when a visitor signs up with an email that already exists? Sign-up is rejected with a clear message and no duplicate account is created.
- What happens when sign-in credentials are wrong? A generic "invalid email or password" error is shown (no disclosure of which field is wrong) and no session is created.
- What happens when a card entry is malformed at the payment step? Submission is blocked and the specific invalid fields are highlighted.
- What happens when a user picks Cash on Delivery? Only the fixed slot-blocking fee is charged up front; the remaining balance is recorded as due on delivery.
- What happens when a customer opens a service that no host currently offers? By default this does not occur — seed data guarantees every one of the 50 services has at least one active host (FR-048). If a host later removes the last offering for a service, the service shows its indicative "from" price and is not bookable until a host offers it again, and no host payout is computed.
- What happens when a host sets a zero or negative price? The price is rejected with validation guidance.
- What happens when a host tries to add the same service twice? The duplicate is prevented; the host edits the existing offering's price instead.
- What happens when a customer-role user tries to open a host-only page (or vice versa)? Access is denied and they are routed to an appropriate page for their role.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The website MUST present a catalog of exactly 50 home services using mocked data based on real services commonly offered by home-services providers.
- **FR-002**: Each service MUST display, at minimum, a name, a category, a short description of what is included, an indicative price, and an estimated duration.
- **FR-003**: Visitors MUST be able to browse the full catalog and open any individual service to view its details.
- **FR-004**: Visitors MUST be able to filter and/or search the catalog (for example by category or keyword) to locate a service.
- **FR-005**: Signed-in users MUST be able to book a service by selecting a date, an available time slot, and providing an address and contact details. Time slots MUST be offered 24/7 as fixed 2-hour windows covering the full day (00:00–02:00 through 22:00–00:00).
- **FR-006**: The booking form MUST validate required fields and prevent submission until all required inputs are valid.
- **FR-007**: Upon successful payment/submission, the system MUST display a booking confirmation summarizing the selected service, date/time, address, contact details, payment method, amount paid, and any balance due.
- **FR-008**: The website MUST include a landing/home page featuring a hero section with an interactive 3D element, a primary call-to-action to browse or book services, and a scroll-driven animated tour of the booking steps and key features.
- **FR-009**: The landing page MUST NOT embed a walkthrough video. The "how it works" story MUST be conveyed through the interactive 3D hero and scroll-linked feature/booking-step animations, which MUST be responsive on desktop and mobile, perform smoothly, and degrade gracefully (static content) under reduced-motion or when WebGL is unavailable.
- **FR-010**: The website MUST include a dedicated About page describing the company's mission and offering.
- **FR-011**: The website MUST include a dedicated FAQ page presenting common questions and answers about booking, pricing, scheduling, cancellations, and coverage.
- **FR-012**: The website MUST provide consistent navigation allowing visitors to reach the home page, services catalog, About page, and FAQ page, plus sign-in/sign-up when signed out and a profile menu when signed in.
- **FR-013**: The website MUST be responsive and fully usable on both desktop and mobile viewports, with no clipped content or horizontal scrolling on common screen sizes.
- **FR-014**: The visual design MUST be modern and distinctive ("sleek and stand-out"), defaulting to a dark theme with a vibrant accent (Brand Blue #2563EB to Teal #0D9488, with a "done" Green #22C55E accent) that remains legible in both dark and light themes, while keeping core actions (browse, view, book) easy to locate and complete.
- **FR-015**: The system MUST show a clear empty-state message when catalog filters or searches return no matching services.
- **FR-016**: The system MUST show a friendly not-found state when a visitor requests a service or page that does not exist.
- **FR-017**: All service, category, and FAQ content MUST be sourced from mocked/static data; all payment processing MUST be simulated (no live third-party integrations or real money movement).
- **FR-018**: The website MUST provide a user-switchable dark/light theme toggle, and the selected theme MUST persist across pages during the visit.
- **FR-019**: The website MUST present the brand name "work-made-easy" and a logo in the global navigation, with the tagline "Home services, made easy." The brand identity MUST convey an approachable "work made easy" concept using a home-services cue (for example a home/house paired with a checkmark, or helping hands / simple tools) — no genie/magic-lamp motif — using a scalable logo asset (SVG) that renders cleanly in both dark and light themes.
- **FR-020**: Visitors MUST be able to create an account with a name, a unique email, and a password that meets minimum strength rules. Passwords MUST be stored only as salted one-way hashes, never in plain text.
- **FR-021**: Registered users MUST be able to sign in with email and password and sign out. Authenticated sessions MUST be maintained via a secure, HTTP-only, same-site session cookie and MUST expire after a defined period.
- **FR-022**: The system MUST reject sign-up with an already-registered email and MUST return a generic error on failed sign-in without revealing whether the email or the password was incorrect.
- **FR-023**: All endpoints that read or mutate personal data or bookings/orders MUST require an authenticated session and MUST only expose data belonging to the requesting user.
- **FR-024**: The global navigation MUST show Sign in / Create account actions when signed out, and a profile dropdown when signed in containing Edit profile, My orders, Change password, and Sign out.
- **FR-025**: Signed-in users MUST be able to view and edit their profile details (name, phone, address); changes MUST be validated and persisted.
- **FR-026**: Signed-in users MUST be able to change their password by providing the correct current password and a valid new password; the previous password MUST stop working afterward.
- **FR-027**: Signed-in users MUST be able to view a list of their previous orders/bookings showing service, date/time, status, amount, payment method, amount paid, and balance due.
- **FR-028**: Booking a service MUST require an authenticated session; unauthenticated attempts to book or pay MUST redirect to sign in and return the user to their booking afterward.
- **FR-029**: The booking flow MUST include a payment step offering these methods: a saved/default demo card, entering a new credit/debit card, and Cash on Delivery.
- **FR-030**: Card payments MUST be fully simulated (no real charge) and MUST succeed for correctly formatted inputs and be blocked with field-level errors for malformed inputs. Full card numbers/CVV MUST NOT be persisted or logged.
- **FR-031**: When Cash on Delivery is selected, the system MUST charge a fixed non-refundable slot-blocking fee of £5 up front via the mock card flow and record the remaining balance (service price − £5) as due on delivery.
- **FR-032**: On successful payment, the system MUST persist an order linking the user, the booking, the amount, the payment method, the amount paid, the balance due, and a payment status, and MUST show a confirmation.
- **FR-033**: The interface MUST use a single, consistent, lightweight SVG icon set across the navbar, profile menu, service categories, forms, and payment methods; icons MUST scale responsively and adapt to the active theme.
- **FR-034**: Personal, credential, and payment data crossing a system boundary MUST be validated and sanitized server-side before persistence, and MUST guard against the OWASP Top 10 (injection, broken access control, XSS, etc.).
- **FR-035**: Server-side logs MUST record auth and order lifecycle events with enough context to diagnose issues, without logging passwords, password hashes, full card data, or full personal records.
- **FR-036**: The system MUST support two account roles — customer and service host — with the role chosen at registration; an account MUST have exactly one role.
- **FR-037**: Visitors MUST be able to register as a service host (business/display name, unique email, password) and sign in using the same email/password session mechanism as customers.
- **FR-038**: A signed-in host MUST be able to select which of the 50 catalog services they host (any subset) and MUST set the price (GBP) at which they offer each selected service.
- **FR-039**: A host MUST be able to edit their hosted services at any time — add services, remove services, and change prices — and such edits MUST NOT alter the price of orders already placed.
- **FR-040**: During host onboarding and in the host dashboard, the system MUST clearly disclose that the platform takes a 10% commission on the customer-paid total of each order and that a £12 annual hosting fee applies regardless of order volume.
- **FR-041**: For each order, the system MUST compute and record a platform fee equal to 10% of the order total and a host payout equal to the remaining 90%; the two MUST sum to the order total.
- **FR-042**: The system MUST record a £12 annual hosting charge for each host upon host registration (covering the first year) and annually thereafter, independent of whether the host received any orders.
- **FR-043**: The service catalog/detail MUST present host offerings for a service; when a customer books a service that hosts offer, they MUST select a host, and the booking/order MUST record the chosen host and the host's price.
- **FR-044**: A service's displayed catalog price MUST be a "from £X" starting price equal to the lowest active host price for that service, falling back to the indicative mock price when no host offers it.
- **FR-045**: A signed-in host MUST be able to view a dashboard showing their hosted services, orders received, per-order platform fee and payout, total earnings, and their hosting-fee charges.
- **FR-046**: Host-only endpoints and pages MUST require an authenticated host session; each role MUST only access its own data (no cross-role or cross-user access).
- **FR-047**: All host, host-service, pricing, commission, and hosting-fee inputs crossing a boundary MUST be validated server-side, and all monetary amounts (price, fee, commission, payout) MUST be computed/validated server-side and never trusted from the client.
- **FR-048**: The system MUST ship seed data of approximately 5 demo hosts whose active offerings collectively cover all 50 catalog services (each service offered by at least one host), so that every service is bookable out of the box, satisfying SC-001/SC-002 alongside the host-selection requirement (FR-043).

### Key Entities *(include if feature involves data)*

- **Service**: A bookable home service. Attributes: unique identifier, name, category, short description, list of what's included, indicative price, estimated duration, optional rating and image reference.
- **Category**: A grouping of related services (for example Cleaning, Appliance Repair, Beauty & Wellness). Attributes: identifier, name, icon reference; relationship: contains many Services.
- **User**: A registered account holder with a single role (customer or host). Attributes: unique identifier, role, name, unique email, password hash (salted; never plain text), optional phone and default address, created timestamp. Relationship: a customer has many Bookings/Orders; a host has one host profile and many HostServices.
- **Host**: The service-provider facet of a host-role user. Attributes: user reference, business/display name, onboarding/agreement acknowledgement (commission + hosting fee), created timestamp. Relationship: offers many HostServices; receives many Orders; accrues HostingCharges.
- **HostService**: A single service a host offers at a host-set price. Attributes: unique identifier, host reference, service reference (one of the 50 catalog services), price (GBP), active flag, created timestamp. Relationship: references one Service and one Host; a (host, service) pair is unique.
- **HostingCharge**: The annual £12 hosting fee levied on a host. Attributes: unique identifier, host reference, amount (£12), currency (GBP), period start/end, status, created timestamp. Recorded on registration and annually, independent of orders.
- **Booking**: A user's request for a service. Attributes: unique identifier, owning user reference, selected service reference, chosen date, chosen time slot, service address, contact name, contact phone/email, optional notes, status (requested → confirmed → …), created timestamp. Relationship: references one Service and one User; has one Order.
- **Order / Payment**: The payment record for a booking. Attributes: unique identifier, owning user reference, booking reference, fulfilling host reference and host-service reference, payment method (card | cod), currency (GBP), total amount, amount paid, balance due, payment status (paid | partially_paid | pending), platform fee (10% of total), host payout (90% of total), created timestamp. Card numbers/CVV are never stored — only a masked last-4 for display.
- **Session**: An authenticated session represented by a signed, HTTP-only cookie referencing a User; not a stored table entity in the mock version.
- **FAQ Entry**: A single question-and-answer pair. Attributes: question, answer, optional category/order.

### Representative Service Catalog (mocked, 50 services)

Sourced from services commonly offered by home-services marketplaces:

**Cleaning & Pest Control**: Full Home Deep Cleaning; Bathroom Cleaning; Kitchen Cleaning;
Sofa & Upholstery Cleaning; Carpet Cleaning; Mattress Cleaning; Water Tank Cleaning;
General Pest Control; Cockroach & Ant Control; Termite Control.

**Appliance Repair & Service**: AC Service & Repair; AC Installation / Uninstallation;
Refrigerator Repair; Washing Machine Repair; Microwave Repair; Water Purifier Service;
Geyser / Water Heater Repair; Chimney Repair; Television Repair; Gas Stove Repair.

**Electrical, Plumbing & Carpentry**: Switch & Socket Repair; Ceiling Fan Installation;
Home Wiring; Tap & Mixer Repair; Drainage Blockage Clearing; Toilet Repair;
Furniture Repair; Door Repair; Furniture Assembly; Wall Mounting (TV / Shelves).

**Painting & Home Improvement**: Interior Wall Painting; Exterior Wall Painting;
Waterproofing; Wood Polishing; False Ceiling Installation; Curtain & Blind Installation;
CCTV Installation; Smart Home Device Setup; Sofa Repair & Reupholstery;
Home Painting Consultation.

**Beauty, Wellness & Lifestyle**: Women's Salon - Haircut & Styling; Women's Salon - Facial;
Waxing & Threading; Manicure & Pedicure; Men's Salon - Haircut & Grooming;
Massage Therapy (Men); Massage Therapy (Women); Bridal Makeup;
Gardening & Lawn Care; Home Shifting (Packers & Movers).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time visitor can go from the landing page to a completed booking confirmation for any service in under 2 minutes.
- **SC-002**: All 50 services are browsable and every service opens to a detail view with complete information (name, category, description, price, duration).
- **SC-003**: The website renders and remains fully usable across common desktop and mobile viewport widths (approximately 360px to 1440px) with no clipped controls or horizontal scrolling.
- **SC-004**: The landing page's interactive 3D hero and scroll-driven feature/booking tour are discoverable and perform smoothly on desktop and mobile, and at least 80% of test visitors report understanding the booking process after viewing them.
- **SC-005**: The booking form rejects 100% of submissions that are missing required fields and clearly indicates what to fix.
- **SC-006**: About and FAQ pages are reachable from every primary page via navigation in no more than one click from the main menu.
- **SC-007**: Catalog filtering/search returns relevant results and displays a clear empty state when there are no matches.
- **SC-008**: A new visitor can create an account and reach the booking step in under 1 minute, and a returning user can sign in in under 30 seconds.
- **SC-009**: 100% of endpoints exposing personal data, bookings, or orders reject unauthenticated requests and never return another user's data.
- **SC-010**: A signed-in user can complete a card payment or a Cash-on-Delivery slot-blocking payment and see a confirmed order in under 2 minutes; the amounts (total, paid, balance due) are consistent between confirmation and order history.
- **SC-011**: No password, password hash, or full card number/CVV ever appears in stored records, API responses, or logs.
- **SC-012**: A visitor can register as a host and list at least one service with a price in under 2 minutes.
- **SC-013**: A host can add, remove, and reprice hosted services; changes are reflected in the catalog within the same session while existing orders keep their original agreed price.
- **SC-014**: For every order, the platform fee equals 10% of the total and the host payout equals 90%, and the two always sum exactly to the order total.
- **SC-015**: Every host has a £12 hosting charge recorded for the current year upon registration, even with zero orders.
- **SC-016**: 100% of host-only endpoints reject unauthenticated or non-host requests and never expose another host's data.

## Assumptions

- This is a front-end-focused, mock-data application: services, categories, and FAQ content are static/mocked, with no live provider dispatch; all payments are simulated with no real money movement or third-party payment gateway.
- Persistence for users, bookings, and orders uses Microsoft Access in this version, but the data-access layer is designed behind repository interfaces so the store can be swapped (e.g., SQLite/Postgres) later without changing the API/UI. Microsoft Access is Windows-only (ACE OLEDB); a JSON-file fallback store is used for development/testing and non-Windows environments.
- Authentication is email + password with salted password hashing and a secure HTTP-only session cookie; no third-party/OAuth/social login and no email verification or password-reset email flow in this version.
- Booking now requires a signed-in account so orders can be tied to a user and shown in history; browsing the catalog, About, and FAQ remains open to guests.
- The Cash-on-Delivery slot-blocking fee is a fixed £5 charged via the mock card flow; it is illustrative and non-refundable in the demo only (no real funds move).
- Indicative prices and durations are illustrative sample values, not live quotes. Prices are displayed in UK Pounds (GBP, £).
- Service names and categories are drawn from real-world home-services offerings for realism but are not tied to any specific provider's live inventory.
- The landing "how it works" experience is conveyed by an interactive 3D hero plus scroll-linked animations (no bundled video asset).
- Icons are provided by a single lightweight, tree-shakeable SVG icon library used consistently across the app.
- The marketplace is illustrative (~5 hosts): host payouts and hosting-fee collection are recorded but not actually transferred or charged (simulated), consistent with the demo/mock scope.
- The ~5 seeded demo hosts' active offerings collectively cover all 50 catalog services (each service has ≥ 1 host), so the catalog is fully bookable out of the box; host onboarding adds/edits offerings on top of this baseline.
- The platform commission (10% of order total) and the annual hosting fee (£12) are fixed configuration constants for this version.
- Each account has exactly one role; a person who wants to be both a customer and a host would use two separate accounts.
- When a host removes a service or changes its price, previously placed orders retain their original agreed price and host.
- Target audience uses modern, evergreen web browsers on desktop and mobile devices.
- Content is presented in English for this version.
