# Errors Faced & Debugging Log

This document records the technical issues encountered during the development, testing, and deployment of **OfferSentra**, along with the root-cause analysis and implemented fixes.

---

## 1. Express 5 `@types/express@5.0.0` Route Parameter Typing Errors

* **Symptom:** TypeScript compilation failed (`TS2322`, `TS2345`) when passing `req.params.id` or `req.params[key]` directly into Prisma `where` clauses.
* **Root Cause:** `@types/express@5.0.0` types route parameters as `string | string[]`, whereas Prisma expects `string`.
* **Fix:** Normalized route parameters across `rbac.middleware.ts`, `offers.routes.ts`, `hr.routes.ts`, `fraud.routes.ts`, and `org.routes.ts` using:
  ```ts
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  ```

---

## 2. `Failed to create account` / CSRF Rejection on First Auth Request

* **Symptom:** Fresh browser sessions received `403 CSRF verification failed` when submitting `/signup` or `/login`.
* **Root Cause:** `csrfProtection` middleware in `apps/api/src/middleware/csrf.middleware.ts` enforced matching `x-csrf-token` headers on all `POST` requests, including unauthenticated initial signup/login calls before the `offertrust_csrf` cookie was stored.
* **Fix:**
  * Exempted initial public auth routes (`/api/auth/signup`, `/api/auth/login`, `/api/auth/refresh`) from header verification in `csrf.middleware.ts`.
  * Added `GET /api/auth/csrf` in `apps/api/src/routes/auth.routes.ts`.
  * Updated `fetchWithAuth` in `apps/web/lib/api.ts` to automatically request `/api/auth/csrf` before state-changing requests when no CSRF cookie is present.

---

## 3. Missing `autoprefixer` and `ts-jest` Build/Test Dependencies

* **Symptom:**
  * `next build` failed with `Cannot find module 'autoprefixer'`.
  * `npm test` failed with `Preset ts-jest not found`.
* **Root Cause:** `postcss.config.mjs` referenced `autoprefixer` which was not installed in `apps/web`, and `apps/api` lacked `ts-jest` in `devDependencies`.
* **Fix:** Simplified `apps/web/postcss.config.mjs` to `{ plugins: { tailwindcss: {} } }` and added `ts-jest` to `apps/api/package.json`.

---

## 4. Corrupted Next.js Webpack Cache (`Cannot find module './449.js'`)

* **Symptom:** Navigating to `/hr/dashboard` threw a runtime chunk module error (`Cannot find module './449.js'`).
* **Root Cause:** Running `next build` while `next dev` was actively running corrupted the shared `apps/web/.next` build cache directory.
* **Fix:** Stopped the active dev server, deleted `apps/web/.next`, and restarted the server cleanly.

---

## 5. `Cannot GET /api` & Dynamic Route Scanner Regex `/i/` Bug

* **Symptom:** Visiting `/api` returned `Cannot GET /api`, and the dynamic Express router scanner extracted `/i` from Express layer regex flags.
* **Root Cause:**
  * `apps/api/src/index.ts` had no handler mounted on `/` or `/api`.
  * `apps/web/next.config.mjs` only proxied `/api/:path*`, missing exact `/api`.
  * `parseMountPrefix` in `apps/api/src/utils/routeScanner.ts` stringified regex objects instead of reading `regexp.source`.
* **Fix:**
  * Updated `parseMountPrefix` to read `regexp.source` and strip regex delimiters/flags cleanly.
  * Added an exact `/api` rewrite rule alongside `/api/:path*` in `apps/web/next.config.mjs`.
  * Mounted the auto-discovered HTML/JSON API Explorer on `GET /` and `GET /api`.

---

## 6. Vercel Monorepo Build Failures (`Missing script: build:shared`, `cd: apps/web`, Legacy `builds`)

* **Symptoms:**
  * `Missing script: "build:shared"` when Vercel ran inside `apps/web`.
  * `sh: line 1: cd: apps/web: No such file or directory` when overriding the build command while Root Directory was already `apps/web`.
  * `error TS2307: Cannot find module '@offertrust/shared'` and implicit `any` on Prisma `$transaction(async (tx) => ...)` when deploying `apps/api`.
* **Root Cause:**
  * Sub-package `package.json` scripts did not build `@offertrust/shared` before running framework builds.
  * Legacy `builds` in `apps/api/vercel.json` caused Vercel to bypass `npm run build` (skipping `build:shared` and `prisma generate`).
* **Fix:**
  * Added `"build:shared": "npm --prefix ../.. run build:shared"` and self-contained `"build"` scripts inside both `apps/web/package.json` and `apps/api/package.json`.
  * Replaced legacy `builds` in `apps/api/vercel.json` with serverless rewrites pointing to `apps/api/api/index.ts`.
  * Guarded `app.listen(...)` in `apps/api/src/index.ts` with `!process.env.VERCEL`.
  * Explicitly typed Prisma transaction `tx: any` parameters in `offers.routes.ts`, `hr.routes.ts`, `fraud.routes.ts`, and callbacks in `consent.service.ts`.

---

## 7. Production `Failed to fetch` & Missing User Navbar Across Separate Vercel Domains

* **Symptoms:** After deploying frontend (`apps/web`) and backend (`apps/api`) as two separate Vercel projects, login failed with `Failed to fetch`, or succeeded without showing user info in the navbar.
* **Root Cause:**
  * `apps/web/next.config.mjs` originally hardcoded `http://localhost:5000`.
  * Strict CORS origin checks blocked preview/separate `.vercel.app` origins.
  * Modern browsers blocked cross-domain `sameSite: "lax"` cookies between two different `.vercel.app` domains.
* **Fix:**
  * Updated `apps/web/next.config.mjs` to read `process.env.API_URL`.
  * Added `resolveApiUrl` (using `NEXT_PUBLIC_API_URL`) and `Authorization: Bearer` header injection in `apps/web/lib/api.ts`.
  * Configured `apps/api/src/index.ts` CORS to allow `ENV.WEB_URL` and `*.vercel.app` origins with `credentials: true`.
  * Set production cookies to `sameSite: "none"` and `secure: true`, returned `accessToken` in signup/login JSON, and hydrated `Navbar` state immediately from `localStorage`.

---

## 8. Broken Workspace Symlinks After Folder Move & Windows `prisma generate` `EPERM`

* **Symptoms:**
  * Running `npm run dev:api` after moving the project folder from `C:\...` to `D:\Projects\HR Recrument` failed with `Error: Cannot find module '@offertrust/shared'`.
  * Running `npm run prisma:generate` on Windows failed with `EPERM: operation not permitted, rename ... query_engine-windows.dll.node`.
* **Root Cause:**
  * Moving an npm workspace across drives broke Windows directory junctions in `node_modules/@offertrust/*`.
  * Active `dev:api` Node processes hold an open lock on `query_engine-windows.dll.node` during `prisma generate`.
* **Fix:**
  * Run `npm install` at the repository root to recreate workspace links.
  * Stop running API processes (`Ctrl + C`) before executing `npm run prisma:generate`.

---

## 9. React SSR Hydration Mismatches from Browser Extensions

* **Symptoms:**
  * Root layout error showing `data-qb-installed="true"` and `suppresshydrationwarning="true"` on `<html>`.
  * Contact form error showing `style={{position:"relative"}}` and `<div data-v-4914bf38="">` injected inside the email input wrapper.
* **Root Cause:** Browser extensions (e.g., QuillBot, email/autofill extensions) mutated DOM attributes/nodes before React hydrated server-rendered HTML.
* **Fix:**
  * Added `suppressHydrationWarning` to `<html>` in `apps/web/app/layout.tsx`.
  * Gated interactive form inputs behind a `mounted` `useEffect` check (with SSR placeholder skeletons) in `ContactSection.tsx`, `LoginForm.tsx`, and `SignupForm.tsx`.
