# How to Use OfferSentra (Version 1 Guide)

> **Version Note:** This guide documents the **Version 1** setup and workflows. *(It will be updated separately for Version 2 changes.)*

---

## 1. Local Setup & Running Version 1

### Prerequisites
* **Node.js** v20+ or v22+
* **Neon PostgreSQL** database connection string (`DATABASE_URL`)
* **Cloudinary** credentials *(optional — falls back to the local private vault in development)*

### Setup Steps
1. **Install monorepo dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` (and `apps/api/.env`) and populate `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CSRF_SECRET`, `WEB_URL`, and optional `CLOUDINARY_*` keys.
3. **Build shared types, generate Prisma client, and sync database schema:**
   ```bash
   npm run build:shared
   npm run prisma:generate
   npm run prisma:push --workspace=apps/api
   ```
4. **Start the backend and frontend in two terminals:**
   ```bash
   # Terminal 1 — Express REST API (http://localhost:5000)
   npm run dev:api

   # Terminal 2 — Next.js Web App (http://localhost:3000)
   npm run dev:web
   ```
5. **Run automated tests:**
   ```bash
   npm test
   ```

---

## 2. Using OfferSentra by Role

### For Candidates
1. **Register / Sign In:** Go to `/signup`, select **Candidate**, create an account, and sign in.
2. **Upload an Offer Letter:** Open `/candidate/offers/upload` from your **Candidate Portal**. Select the hiring organization, enter role title, fixed/variable CTC, and joining date, attach your offer letter (`PDF`, `JPG`, or `PNG`, max `5MB`), and submit.
3. **Check Duplicate Alerts & Status:** On `/candidate/dashboard`, review your offer's `Verification Status` (`PENDING`, `VERIFIED`, `REJECTED`), any `Duplicate Match Flagged` alerts, and update your `Employment Status` (`OFFERED`, `ACCEPTED`, `DECLINED`, `WITHDRAWN`, `JOINED`).
4. **Manage Consent Gates:** On a verified offer card, click **Grant Consent** to authorize another organization using either `ROLE_AND_STATUS_ONLY`, `FULL_COMPENSATION`, or `ALL`. Click **Revoke** at any time to immediately cut off access.

### For HR & Organization Recruiters
1. **Register & Get Organization Verified:** Sign up as **HR / Recruiter** with your Company Name and Domain (a Platform Admin must mark the organization `VERIFIED` before HR verification/lookup/issuance routes unlock).
2. **Verify Queued Offers:** In `/hr/dashboard` under **Verification Queue**, inspect submitted offers claiming your organization, click **View Letter** (opens a 1-hour expiring signed URL), and choose **Verify** or **Reject** with a reason.
3. **Consent-Gated Candidate Lookup:** Under **Candidate Lookup**, enter a Candidate ID to view only those verified offers for which the candidate has granted active consent to your organization.
4. **Issue Direct Official Offers:** Under **Issue Official Offer**, enter candidate and compensation details to create a pre-verified offer directly from your organization.

### For Platform Administrators
1. Sign in with a `PLATFORM_ADMIN` account and open `/admin/dashboard`.
2. Review platform metrics (`Total Offers`, `Pending Verification`, `Duplicate Flags`, `Fraud Reports`).
3. Verify or reject pending organizations in the Organization Registry.
4. Investigate incoming fraud reports and choose to **Dismiss** or **Uphold & Blacklist** offending entities.

### For Public Visitors & Developers
* **Market Transparency (`/transparency`):** Browse aggregated compensation ranges (`Min`, `Average/Median`, `Max`) and verified offer counts per organization and role with zero candidate PII.
* **API Explorer (`http://localhost:5000/api`):** Open in your browser for an interactive view of all auto-discovered endpoints, or open `http://localhost:5000/api/health` to inspect Neon PostgreSQL, Cloudinary, and JWT status.
