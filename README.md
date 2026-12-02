# OfferTrust — Recruitment Offer Verification & Privacy Platform
> **PromptWars 2026 · Codex Monarch Community · Prepared 29 November 2026**

OfferTrust is an enterprise-grade recruitment verification platform where candidates, HR professionals, and company administrators upload, verify, and consensually share recruitment offer letters. The system prevents forged or duplicate offer claims, safeguards candidate privacy via granular consent gates, and enforces accountability through evidence-backed fraud investigations and blacklist workflows.

---

## System Architecture & Technical Highlights

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide Icons.
- **Backend**: Node.js & Express REST API, TypeScript, centralized RBAC and IDOR resource guards.
- **Database**: PostgreSQL (Neon Serverless) with Prisma ORM.
- **Security & Cryptography**:
  - `argon2id` password hashing.
  - Short-lived JWT access tokens (15m) + DB-tracked refresh-token rotation with automatic family reuse detection.
  - Double Submit Cookie **CSRF Protection** on all state-changing endpoints.
  - `HttpOnly`, `SameSite: Lax` secure cookie sessions.
  - Minimal JWT payloads (strictly zero candidate PII or compensation in tokens).
  - SHA-256 cryptographic document fingerprinting for duplicate detection.
  - Append-only immutable audit trail (`verification_events` table).
  - Private document storage with authorized time-limited expiring signed URLs (1-hour expiry).
  - Candidate consent gates with scope-level compensation redacting.

---

## Architectural & Design Diagrams

Complete specification diagrams are provided under the [`docs/`](file:///./docs) directory:

1. [**System Architecture Diagram**](file:///./docs/architecture.md) — Comprehensive multi-tier client, API gateway, security middleware, and storage vault flow.
2. [**Entity-Relationship Diagram (ERD)**](file:///./docs/erd.md) — 12 relational models with separated `verification_status` and `employment_status`, refresh-token rotation families, and append-only audit events.
3. [**UML Use-Case Model**](file:///./docs/use-cases.md) — Detailed actor mappings for Candidates, HR Recruiters, Platform Admins, and Automated Engines.
4. [**Sequence & Security Workflows**](file:///./docs/workflows.md) — Step-by-step sequences for Offer Verification, Consent-Gated HR Lookup, Token Reuse Detection, and Fraud Sanctions.
5. [**Version 1 Features**](file:///./docs/version-1/VERSION_1_FEATURES.md) — Complete feature overview for OfferSentra Version 1.
6. [**Errors & Debugging Log**](file:///./docs/version-1/ERRORS_AND_DEBUGGING.md) — Root causes and fixes for TypeScript, CSRF, Vercel deployment, workspace, and hydration issues.
7. [**How to Use OfferSentra (Version 1)**](file:///./HOW_TO_USE.md) — Step-by-step Version 1 usage guide by role.

---

## Monorepo Layout

```
HR Recrument/
├── apps/
│   ├── api/                     # Node.js + Express REST API
│   │   ├── prisma/schema.prisma # Neon PostgreSQL schema (12 tables)
│   │   ├── src/
│   │   │   ├── config/          # Prisma, Cloudinary, Env configurations
│   │   │   ├── middleware/      # Auth (JWT), CSRF, RBAC/IDOR, Zod validation
│   │   │   ├── routes/          # Auth, Offers, HR, Fraud, Dashboard, Org routes
│   │   │   ├── services/        # Duplicate engine, Storage, Consent, Audit logger
│   │   │   └── __tests__/       # Automated unit & integration tests
│   │   └── package.json
│   └── web/                     # Next.js 15 App Router Frontend
│       ├── app/
│       │   ├── (auth)/          # /login and /signup
│       │   ├── candidate/       # /dashboard and /offers/upload
│       │   ├── hr/              # /dashboard (Queue, Consent Lookup, Direct Issue)
│       │   ├── admin/           # /dashboard (Fraud, Blacklist, Org Verification)
│       │   └── transparency/    # Public Market Intelligence (Zero PII)
│       ├── components/          # Navigation and UI components
│       ├── lib/                 # Typed API client with auto-CSRF header & cookies
│       └── package.json
├── packages/
│   └── shared/                  # Shared TypeScript types, enums & Zod schemas
├── docs/                        # Architecture, ERD, Use-Case, and Workflow specs
├── .env.example                 # Safe environment variables template
├── package.json                 # Monorepo workspaces (npm)
└── README.md
```

---

## Quick Start & Setup Guide

### 1. Prerequisites
- **Node.js** v20+ or v22+
- **PostgreSQL Database URL** (e.g., free serverless instance on [Neon.tech](https://neon.tech))
- **Cloudinary Account** (optional for production private uploads, or built-in local vault in development)

### 2. Environment Configuration
Copy the template to `.env` in the root (and in `apps/api/.env`):
```bash
cp .env.example .env
```
Fill in your database URL and JWT secrets:
```ini
DATABASE_URL="postgresql://user:password@ep-sample-pooler.us-east-2.aws.neon.tech/offertrust?sslmode=require"
JWT_ACCESS_SECRET="generate-secure-32-char-random-string-here"
JWT_REFRESH_SECRET="generate-another-secure-32-char-random-string-here"
CSRF_SECRET="generate-csrf-random-secret-key"
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
```

### 3. Install Dependencies & Build
```bash
npm install
npm run build:shared
npm run prisma:generate
npm run build:api
npm run build:web
```

### 4. Push Database Schema to Neon
```bash
npm run prisma:push --workspace=apps/api
```

### 5. Launch Servers
Open two terminal windows:
```bash
# Terminal 1 — Express REST API (Port 5000)
npm run dev:api

# Terminal 2 — Next.js Frontend (Port 3000)
npm run dev:web
```
Visit **http://localhost:3000** in your browser.

---

## Automated Tests
Run unit tests for cryptographic fingerprinting, password hashing, and token minimal-payload verification:
```bash
npm test
```

---

## Demonstration Script for Hackathon Judges

1. **Sign Up Candidate**:
   - Navigate to `http://localhost:3000/signup`. Choose **Candidate**, register as Rohan Sharma.
   - You are redirected to the Candidate Offer Portal.
2. **Upload Offer Letter**:
   - Click **Upload Offer Letter**. Select hiring company, role title, fixed and variable CTC, joining date, and attach a sample PDF.
   - The platform computes a SHA-256 fingerprint and sets status to `PENDING VERIFICATION`.
3. **Duplicate Detection Demonstration**:
   - Re-upload the exact same PDF or identical role & CTC.
   - Notice the amber warning banner immediately appear: *"Duplicate Match Flagged: Exact document fingerprint match"*.
4. **HR Verification & Audit Event**:
   - Sign up or log in as an **HR User** with the hiring organization's domain.
   - Open the **Verification Queue**. Inspect the candidate's offer and click **View Letter** (generates a secure expiring signed URL).
   - Click **Verify & Approve**. Status transitions to `VERIFIED` and an immutable `VerificationEvent` audit row is recorded.
5. **Privacy Consent Gate**:
   - Return to the Candidate portal. Click **+ Grant New Company Access** on the verified offer. Select a third-party company and choose **Role & Status Only**.
   - Log in as the third-party company HR, navigate to **Consent-Gated Candidate Lookup**, and query the candidate's ID.
   - Notice that verified role and company are shown, but compensation numbers are strictly hidden with a badge: *"Compensation hidden by candidate consent scope"*.
6. **Public Market Transparency**:
   - Visit `/transparency`. View real-time aggregated salary benchmarks (min, median, max) with strictly zero candidate PII.
