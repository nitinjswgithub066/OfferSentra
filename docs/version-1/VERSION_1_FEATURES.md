# OfferSentra — Version 1 Features

This document summarizes all core features implemented in **Version 1** of **OfferSentra** across the frontend, backend API, security layer, and database.

---

## 1. Authentication, Sessions & Access Control

* **Multi-Role Accounts (`UserRole`):** Supports `CANDIDATE`, `HR`, `ORG_ADMIN`, and `PLATFORM_ADMIN` roles defined in `packages/shared`.
* **Password Security:** Hashes passwords using `argon2id` (`AuthService` in `apps/api/src/services/auth.service.ts`).
* **JWT & Refresh Rotation:** Short-lived JWT access tokens paired with database-persisted refresh tokens (`refresh_tokens` table) featuring token-family reuse detection.
* **Dual Session Support:** Works seamlessly with both `HttpOnly` cookies (for same-origin local setup) and `Authorization: Bearer` tokens (for cross-domain deployments).
* **CSRF & Brute-Force Protection:** Double-Submit Cookie CSRF middleware (`x-csrf-token` matched against `offertrust_csrf`) and `express-rate-limit` (`authLimiter`) on authentication endpoints.
* **Centralized RBAC & Resource Guards:** Enforces role permissions (`requireRole`), verified organization status (`requireVerifiedOrg`), and strict offer ownership/access checks (`requireOfferAccess`).

---

## 2. Candidate Offer Portal (`/candidate/dashboard`, `/candidate/offers/upload`)

* **Offer Letter Upload:** Candidates submit offer metadata (organization, role title, fixed CTC, variable CTC, joining date) alongside PDF, JPG, or PNG documents (up to 5MB via `multer`).
* **SHA-256 Duplicate Screening:** Computes SHA-256 file fingerprints and evaluates offer metadata (`DuplicateDetectionService`) to automatically flag potential duplicate submissions (`duplicateFlag`, `duplicateReason`, `DUPLICATE_FLAGGED` event).
* **Private Document Storage:** Uploads files to Cloudinary as `type: "authenticated"` private assets (or a local private vault in development), generating time-limited 1-hour signed viewing URLs only after authorization checks pass.
* **Separated Verification & Employment Tracking:** Independently tracks `verificationStatus` (`PENDING`, `UNDER_REVIEW`, `VERIFIED`, `REJECTED`, `EXPIRED`) and candidate-managed `employmentStatus` (`OFFERED`, `ACCEPTED`, `DECLINED`, `WITHDRAWN`, `JOINED`).
* **Granular Consent Management:** Candidates grant per-offer access to specific organizations with three scopes (`ROLE_AND_STATUS_ONLY`, `FULL_COMPENSATION`, `ALL`) and can revoke consent immediately (`DELETE /api/offers/consent/:consentId`).

---

## 3. HR & Recruiter Portal (`/hr/dashboard`)

* **Organization Verification Queue:** Authorized HR and `ORG_ADMIN` users view pending offers claiming their company, inspect offer documents via expiring signed URLs, and mark offers as `VERIFIED` or `REJECTED` with a mandatory reason.
* **Consent-Gated Candidate Lookup:** HR users query verified offers for a Candidate ID (`GET /api/hr/candidates/:candidateId/offers`), receiving only offers for which the candidate granted non-revoked consent, with compensation redacted when scope is `ROLE_AND_STATUS_ONLY`.
* **Direct Official Offer Issuance:** Verified organizations can issue pre-verified official offers directly (`POST /api/hr/offers/issue`), automatically creating or linking candidate records and logging issuance.

---

## 4. Platform Admin & Fraud Governance (`/admin/dashboard`)

* **Operational Telemetry:** Aggregates total offers, pending verifications, verified offers, duplicate-flagged offers, open fraud reports, blacklisted entities, users, and organizations (`GET /api/dashboard/admin`).
* **Organization Verification Registry:** Platform administrators review registered organizations and update `verifiedStatus` (`VERIFIED` or `REJECTED`).
* **Fraud Reporting & Blacklist Sanctions:** Any authenticated user can file an evidence-backed fraud report (`POST /api/fraud-reports`); administrators review reports and either `DISMISS` or `UPHELD` + `BLACKLIST` entities.
* **Appeals Workflow:** Supports formal appeals (`appeals` table) against blacklist decisions for administrative review.

---

## 5. Market Transparency (`/transparency`)

* **Zero-PII Compensation Benchmarks:** Publicly exposes verified offer statistics aggregated strictly from `VERIFIED` offers grouped by Organization and Role Title (`GET /api/dashboard/transparency`).
* **Computed Metrics:** Reports verified offer volume alongside minimum, average/median, and maximum fixed compensation without exposing candidate identities or documents.

---

## 6. Developer Experience, Observability & Infrastructure

* **Dynamic Auto-Discovered API Explorer (`GET /api`):** Automatically scans mounted Express routes (`apps/api/src/utils/routeScanner.ts`) and renders an interactive HTML explorer (or JSON via `?format=json`).
* **System Health Check (`GET /api/health`):** Reports live status for Neon PostgreSQL connectivity, Cloudinary media configuration, and JWT configuration.
* **Relational Database & CI/CD:** 12-table Prisma PostgreSQL schema (`apps/api/prisma/schema.prisma`), Jest test suite (`duplicate.test.ts`, `auth_security.test.ts`), `.github/workflows/ci.yml`, and Vercel deployment support.
