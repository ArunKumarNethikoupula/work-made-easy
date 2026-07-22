<!--
SYNC IMPACT REPORT
==================
Version change: (unversioned template) → 1.0.0
Bump rationale: Initial ratification of the project constitution (MAJOR baseline).

Modified principles: N/A (initial creation)
Added sections:
  - Core Principles (5 principles)
  - Technical & Security Constraints
  - Development Workflow
  - Governance
Removed sections: None

Templates requiring updates:
  - .specify/templates/plan-template.md ✅ compatible (Constitution Check gate is
    derived generically from this file; no hard-coded principle names)
  - .specify/templates/spec-template.md ✅ compatible (no constitution-specific slots)
  - .specify/templates/tasks-template.md ✅ compatible (task categories cover the
    testing, security, and observability principles defined here)
  - .github/prompts/speckit.*.prompt.md ✅ no outdated agent-specific references

Follow-up TODOs:
  - RATIFICATION_DATE set to initial adoption date (2026-07-22). Update if an
    earlier formal adoption date applies.
-->

# Home Services App Constitution

## Core Principles

### I. User-Centric Service Flow

Every feature MUST serve the core journey of a customer requesting a home service:
browse/select a service, provide address and schedule, confirm a request, and track
its status. Features that do not measurably support discovering, requesting, or
fulfilling a service MUST be justified before implementation. UI flows MUST be usable
on both mobile and desktop viewports (responsive by default).

**Rationale**: The product exists to connect customers with home service providers;
scope discipline keeps the app focused and shippable.

### II. Simplicity First (YAGNI)

Start with the simplest design that satisfies the requirement. New abstractions,
services, or third-party dependencies MUST be justified by a concrete, present need —
not a hypothetical future one. Prefer a single deployable web application (frontend +
backend API) until scale demands otherwise.

**Rationale**: A minimal, dynamic web app ships faster and stays maintainable; premature
architecture is the primary source of avoidable complexity.

### III. Data Integrity for Requests

Service requests, users, and provider data MUST be persisted in a durable datastore
with validated schemas. Every state transition of a request (created → assigned →
in-progress → completed → cancelled) MUST be explicit and recorded. Inputs crossing a
system boundary (API, form, external service) MUST be validated and sanitized before
persistence.

**Rationale**: A booking that is lost, duplicated, or corrupted directly breaks user
trust and the business; request state is the app's source of truth.

### IV. Test-Backed Behavior

Every API endpoint and every request state transition MUST have automated tests before
the feature is considered complete. At minimum: happy-path and primary failure-path
coverage for each endpoint. Bug fixes MUST include a regression test reproducing the
defect.

**Rationale**: Tests protect the booking flow from regressions as the app evolves and
allow safe, frequent changes.

### V. Secure & Observable by Default

Authentication MUST protect any endpoint that reads or mutates personal or request
data. Secrets MUST NOT be committed to source control. The application MUST guard
against the OWASP Top 10 (injection, broken access control, XSS, etc.). Server-side
errors and key request lifecycle events MUST be logged with enough context to diagnose
issues, without logging secrets or full personal data.

**Rationale**: The app handles personal addresses, contact details, and bookings;
security and observability are non-negotiable baseline requirements.

## Technical & Security Constraints

- **Architecture**: Dynamic web application with a clearly separated frontend and
  backend API communicating over HTTP/JSON.
- **Persistence**: A managed or self-hosted database (relational preferred) with
  migrations tracked in source control.
- **Configuration**: Environment-specific values (database URLs, API keys, secrets)
  MUST be supplied via environment variables, never hard-coded.
- **Transport security**: All network traffic in non-local environments MUST use HTTPS.
- **Dependencies**: Use maintained, license-compatible libraries; avoid unnecessary
  additions per Principle II.

## Development Workflow

- **Version control**: All changes land via pull request; only files directly related
  to the change are committed.
- **Quality gate**: Automated tests (Principle IV) MUST pass before merge.
- **Review**: Each PR MUST be reviewed for correctness, security (Principle V), and
  adherence to these principles.
- **Constitution check**: Feature planning MUST verify alignment with these principles;
  deviations MUST be documented and justified in the plan.

## Governance

This constitution supersedes ad-hoc practices for this project. Amendments MUST be made
via pull request that updates this document, states the rationale, and bumps the version
per the policy below.

- **Versioning policy** (semantic versioning):
  - **MAJOR**: Backward-incompatible removal or redefinition of a principle or
    governance rule.
  - **MINOR**: A new principle or section, or materially expanded guidance.
  - **PATCH**: Clarifications, wording, or non-semantic refinements.
- **Compliance review**: All PRs and reviews MUST verify compliance with the Core
  Principles. Unjustified complexity MUST be rejected or simplified.
- **Runtime guidance**: Agent and contributor guidance files (e.g., `.github/prompts/`)
  provide day-to-day workflow detail and MUST stay consistent with this constitution.

**Version**: 1.0.0 | **Ratified**: 2026-07-22 | **Last Amended**: 2026-07-22
