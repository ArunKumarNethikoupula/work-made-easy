# work-made-easy — Home Services Booking Platform

> **Home services, made easy.** A modern, full-stack home-services marketplace where
> customers browse 50+ services, book and pay (card or Cash-on-Delivery), and service
> **hosts** onboard, price their offerings, and track earnings.

Built with **Next.js 14 (App Router) + TypeScript**, Tailwind CSS, GSAP, Three.js, and a
swappable data layer (**Microsoft Access** on Windows with a **JSON-file fallback** that
works on any OS).

---

## ✨ Features

- **Customers:** browse/search 50 services, pick a provider, book a 2-hour slot (24/7), pay
  by card or Cash-on-Delivery (£5 slot-blocking fee), and view order history.
- **Accounts:** email + password sign-up/sign-in, secure HTTP-only cookie sessions, profile
  editing and password change.
- **Service hosts (providers):** register as a host, list/price/remove services, and see an
  earnings dashboard with the 10% platform commission, 90% payout, and the £12 annual
  hosting fee.
- **Landing page:** interactive 3D hero + scroll-driven feature tour, dark/light theme.

---

## ✅ Prerequisites

| Requirement | Notes |
|-------------|-------|
| **Node.js 20 LTS** and **npm** | Required on all platforms. Check with `node -v`. |
| **Git** | To clone the repo. |
| **Microsoft Access Database Engine (ACE OLEDB)** | **Optional** — only for the Access datastore on **Windows**. Skip it to use the built-in JSON store. |

> **You do not need any database to run this app.** By default it uses a local JSON-file
> store, so it runs out-of-the-box on Windows, macOS, and Linux.

---

## 🚀 Quick start (recommended — no database setup)

```bash
# 1. Install dependencies
npm install

# 2. (Optional) create a .env.local — see "Environment variables" below.
#    Not required for local dev; a safe dev secret is used automatically.

# 3. Start the app (frontend + backend API in one server)
npm run dev
```

Open **http://localhost:3000**.

That's it. Data (users, bookings, orders, host offerings, charges) is stored as JSON files
under `src/data/` (git-ignored). The catalog auto-seeds **5 demo hosts** covering all 50
services on first load, so every service is bookable immediately.

### Try it end-to-end

- **As a customer:** open **Services** → choose a service → pick a provider → **Continue to
  payment** → sign up/in when prompted → pay by **Card** or **Cash on Delivery** → see the
  confirmation and your **My orders**.
- **As a host:** click **Become a host** (`/host/onboarding`) → create a host account (you'll
  see the 10% commission + £12/yr fee notice) → **My services** to add/price services →
  **Host dashboard** for earnings, fees, and hosting charges.
- **Seeded demo host logins** (password: `hostpass123`):
  `ops@sparkleclean.demo`, `team@fixitpros.demo`, `hello@homeglow.demo`,
  `care@brightnest.demo`, `support@trustyhands.demo`

---

## 🔐 Environment variables

Create a `.env.local` in the project root (copy from [.env.example](.env.example)):

```dotenv
# Secret used to sign the session (JWT) cookie. Use a long random string.
# In development this is OPTIONAL (a dev fallback is used); REQUIRED in production.
AUTH_SECRET=change-me-to-a-long-random-string

# Optional (Windows + Microsoft Access only). When unset, the JSON store is used.
# ACCESS_DB_PATH=./src/data/homeservices.accdb
```

Generate a strong secret:

```bash
# PowerShell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Max 256 }))
# or Node
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

---

## 🗄️ Database options

The data-access layer is behind repository interfaces, so the store is swappable. The
factory picks the store automatically:

- **JSON-file store (default):** used whenever `ACCESS_DB_PATH` is **unset**, or on any
  non-Windows OS. Files live in `src/data/*.json`. No setup required.
- **Microsoft Access store:** used only when `ACCESS_DB_PATH` **is set** and you're on
  **Windows** with the ACE OLEDB provider installed.

### Resetting local (JSON) data

Delete the generated files to start fresh:

```bash
# PowerShell
Remove-Item src/data/*.json -ErrorAction SilentlyContinue
```

The demo hosts re-seed on the next catalog load.

---

## 🪟 Using Microsoft Access (Windows only, optional)

Follow these steps only if you specifically want the Access datastore.

### 1. Install the Access Database Engine

- Download **Microsoft Access Database Engine 2016 Redistributable** from Microsoft.
- **Bitness must match your Node.js install.** Check Node with:
  ```powershell
  node -p "process.arch"   # 'x64' → install the 64-bit engine; 'ia32' → 32-bit
  ```
  Installing the wrong bitness is the #1 cause of `Provider cannot be found` errors.

### 2. Create an empty database file

1. Open **Microsoft Access** → **Blank database**.
2. Save it as `homeservices.accdb` inside the project's `src/data/` folder
   (create the folder if needed). You can close Access afterward.

   *No Access app?* Any empty `.accdb` works — you can also create one with a script, but the
   simplest path is Access itself.

### 3. Point the app at it

In `.env.local`:

```dotenv
ACCESS_DB_PATH=./src/data/homeservices.accdb
```

### 4. Create the tables

```bash
npm run db:init
```

This creates all tables idempotently (safe to re-run): **Users, Bookings, Orders,
HostServices, HostingCharges**. On non-Windows or when the provider is missing, it prints
guidance and exits without error (so the JSON store keeps working).

### 5. Run the app

```bash
npm run dev
```

You should see `repository.selected { store: "access" }` in the server logs. If it says
`json-fallback`, the app couldn't load the Access provider (check bitness / install) and
safely fell back to JSON.

### Access troubleshooting

| Symptom | Fix |
|--------|-----|
| `Provider 'Microsoft.ACE.OLEDB.12.0' cannot be found` | Install the ACE engine matching Node's bitness (`node -p "process.arch"`). |
| Logs show `json-fallback` unexpectedly | `ACCESS_DB_PATH` unset, not on Windows, or provider failed to load — check the warning line in the logs. |
| `Access database not found at ...` from `db:init` | Create the empty `.accdb` at that path first, then re-run `npm run db:init`. |
| Locked / in-use errors | Close Microsoft Access and any process holding the `.accdb` file. |

---

## 📜 npm scripts

| Script | What it does |
|--------|--------------|
| `npm run dev` | Start the dev server (frontend + API) at http://localhost:3000 |
| `npm run build` | Production build |
| `npm run start` | Run the production build (after `npm run build`) |
| `npm run lint` | ESLint |
| `npm run format` | Prettier (writes) |
| `npm run test` | Unit + integration tests (Vitest) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:e2e` | End-to-end tests (Playwright) |
| `npm run db:init` | Create the Access tables (Windows + `ACCESS_DB_PATH`) |

### Running e2e tests

Playwright needs browsers installed once:

```bash
npx playwright install chromium
npm run test:e2e
```

The e2e config starts the dev server automatically.

---

## 🧱 Tech stack & project structure

**Stack:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS 3, GSAP + ScrollTrigger,
Three.js (`@react-three/fiber`/`drei`), `lucide-react`, `bcryptjs` (password hashing),
`jose` (session JWTs), `node-adodb` (Access bridge). Tests: Vitest + Testing Library +
Playwright.

```text
src/
├── app/                 # App Router: pages + API route handlers
│   ├── (auth)/          # sign-in, sign-up
│   ├── account/         # profile, orders, password
│   ├── host/            # onboarding, services, dashboard
│   ├── services/        # catalog + [serviceId] detail
│   ├── checkout/        # payment step
│   └── api/             # auth, profile, bookings, orders, host-services, hosts, services
├── components/          # landing, catalog, booking, payment, account, host, ui
├── lib/
│   ├── auth/            # password (bcrypt), session (jose cookie), guards
│   ├── db/              # repositories (JSON + Access) + factory + seed
│   ├── payment/         # mock payment service + constants (fee/commission)
│   ├── validation/      # server-side input validation
│   ├── catalog/         # "from £X" pricing helper
│   └── mock/            # 50 services, FAQ, demo hosts
└── data/                # JSON store (git-ignored)
```

Design docs live in [`specs/001-home-services-website/`](specs/001-home-services-website/)
(spec, plan, data-model, contracts, quickstart).

---

## 🩹 General troubleshooting

| Symptom | Fix |
|--------|-----|
| **"Could not create an account. Try again."** | Ensure you're on the latest code (a dev `AUTH_SECRET` fallback is built in). For production set `AUTH_SECRET` in `.env.local`. |
| `EPERM ... .next/trace` during `npm run build` | Stop the running `npm run dev` server first (it locks `.next`). |
| First page load is slow | Dev mode compiles routes on demand on first visit — subsequent loads are fast. |
| Port 3000 in use | Stop the other process or run `npx next dev -p 3001`. |

---

## 📝 Notes

- All payments are **simulated** — no real money moves and no card data is stored (only a
  masked last-4). Use any well-formed test card (e.g. `4242 4242 4242 4242`).
- Prices are illustrative sample values in **GBP (£)**.
- This is a demo/POC; not intended for production use without hardening (real payment
  gateway, email verification, HTTPS, a managed database, etc.).
