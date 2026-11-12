# ENCORE — Phase 1 Audit Report

**Scope:** Repository audit, baseline documentation, and baseline test verification.
**Date:** 2026-10-14
**Repo root:** `c:\Users\AKE\Downloads\Encore\Encore`

---

## 1. Executive Summary

ENCORE is a MERN-stack expo & event management platform (Express 5 + Mongoose 9 API, React 19 + Vite 8 + Tailwind 4 SPA) with four role dashboards (admin, organizer, exhibitor, attendee) and a public marketing/site layer. The codebase is in **good structural health**: it builds, lints, and passes all of its tests after two small, well-justified fixes made during this phase.

### Baseline Results (measured this phase)

| Check | Result |
|---|---|
| Server syntax check (`node --check`, 73 source files) | ✅ 0 failures |
| Server test suite (Vitest + supertest + mongodb-memory-server) | ✅ **16/16 tests pass** (4 files: auth 6, events 4, booths 3, sessions 3), ~22s with cached mongod |
| Client lint (`oxlint`) | ✅ 0 errors, 62 warnings |
| Client build (`vite build`) | ✅ succeeds in ~2.56s (1 advisory: main chunk 858.81 kB > 500 kB) |
| Dependency tree (`npm ls --depth=0`) | ✅ clean in both packages (server 17, client 13 direct deps), no conflicts/invalid entries |
| Root README / project docs | ❌ missing (only stock Vite README in `client/`) |
| Version control | ❌ not a git repository (`.gitignore` present but no `.git`) |

### Changes Made in Phase 1 (all minimal and justified)

1. `server/tests/setup.js` — raised explicit `beforeAll(..., 60000)` hook timeout to `600000`. The explicit argument was silently overriding `hookTimeout: 600000` in `vitest.config.js`, killing the one-time `mongodb-memory-server` mongod download (~370 MB) on slow networks at 60s. This was the root cause of all prior test-run failures (infrastructure, not product code).
2. `server/tests/sessions.test.js` — fixed a stale test fixture: attendees were registered with single-character names (`'A'`, `'B'`), which violate the app's `name: min(2)` validation, so registration returned 400 and the test failed with 401. Renamed to `'Attendee A'` / `'Attendee B'`. **Application code was correct; only the fixture was invalid.** Validation was deliberately *not* weakened.
3. Reverted a temporary `checkMD5: false` workaround to keep the baseline pristine (the downloaded archive was genuinely corrupt; cache was cleared for a clean re-download instead).

No production source files (`server/src`, `client/src`) were modified in this phase.

---

## 2. Codebase Overview

```
Encore/
├── .gitignore                 # ignores node_modules, dist, .env, *.log, uploads/*
├── client/                    # React 19 + Vite 8 + Tailwind 4 + oxlint
│   └── src/
│       ├── App.jsx            # single router: public routes + 4 role dashboards
│       ├── components/        # auth, booths, common, events, layout, messages, navigation
│       ├── config/navigation.js  # nav definitions per role (drives route building)
│       ├── context/AuthContext.jsx
│       ├── hooks/             # useAttendeeSchedule, useMyEvents, useNotifications
│       ├── layouts/DashboardLayout.jsx
│       ├── lib/               # api client (fetch wrapper), format helpers
│       ├── pages/{admin,attendee,auth,exhibitor,organizer,public,shared}
│       └── router/buildRoleRoutes.jsx  # nav → routes; unwired items fall back to PlaceholderPage
└── server/                    # Express 5 + Mongoose 9 + Zod 4
    ├── src/
    │   ├── app.js, server.js
    │   ├── config/            # db, env, jwt
    │   ├── controllers/       # 16 controllers
    │   ├── jobs/seedAdmin.js
    │   ├── middleware/        # auth, errorHandler, upload (multer), validate (zod)
    │   ├── models/            # 16 Mongoose models
    │   ├── routes/            # 22 route files
    │   ├── services/          # audit, email, notification
    │   ├── utils/             # asyncHandler, httpError
    │   └── validators/        # 8 zod validator modules
    ├── tests/                 # 4 integration suites + helpers + setup
    └── uploads/               # logos/, covers/, documents/ (gitignored)
```

**Routing convention (intentional, easy to misread):** `applications.routes.js` / `registrations.routes.js` are mounted at the API root (`/api/applications`, `/api/registrations`), while the singular `application.routes.js` / `registration.routes.js` are **nested sub-routers under** `/api/events/:eventId`. Both pairs are live — not dead code.

**Route generation:** `buildRoleRoutes.jsx` maps `navigationByRole` to routes; any nav item without an explicit override in `App.jsx` silently renders `PlaceholderPage`.


---

## 3. Working Features (verified)

### 3.1 Verified by automated tests (16/16 green)

| Area | Verified behavior |
|---|---|
| **Auth** | Register attendee → JWT issued; public registration with `role=admin` rejected (400); duplicate email rejected (409); login with correct credentials succeeds (200) and wrong password rejected (401); exhibitor self-profile endpoint (`GET /api/exhibitors/me`) returns 200 with valid token |
| **Events** | Event creation blocked until organizer approved by admin (403); allowed after approval; public listing shows only published events; end date before start date rejected |
| **Booths & applications** | Requested booth auto-assigned when organizer approves application; duplicate application from same exhibitor rejected (409); requesting an already-assigned booth rejected (400) |
| **Sessions** | Room-overlap rejected (409, `"This overlaps with \"Keynote\" already scheduled in Main Hall"`); non-overlapping session in same room allowed; capacity enforced — when full, registration returns 400 `"This session is full"` |

### 3.2 Verified by full code inspection (wired & reachable)

- **Public site:** landing page, event discovery + public event detail, exhibitor directory, about/help/contact/privacy/terms, 404 handler, login/register/**forgot-password/reset-password** flows (client pages → server endpoints, both with rate limiting and zod validation).
- **Auth security:** JWT Bearer auth (`requireAuth`), per-request account-status check (suspended accounts rejected), optional-auth helper for public routes, role gate middleware (`requireRole`), change-password endpoint, 7-day token expiry.
- **Admin dashboard (14 nav items):** user management, organizer approval, event oversight, categories, exhibitor directory, application oversight, booth oversight, schedule oversight, feedback & support, reports/analytics, audit logs, platform settings. *(13/14 wired to real pages — see §4.)*
- **Organizer dashboard (13/13 wired):** overview, my events, create event, exhibitor applications, exhibitor management, booth & floor plan, schedule management, sessions & speakers, attendee registrations, announcements, communication/messages, analytics, feedback.
- **Exhibitor dashboard (11/11 wired):** company profile, discover events, my applications, booth selection, my booths, documents, organizer messages, notifications, support, account settings.
- **Attendee dashboard (11/11 wired):** discover events, my registrations, my schedule, saved sessions, browse schedule, explore exhibitors, venue & floor plan, notifications, support, account settings.
- **Cross-cutting services:** notification service + per-user notifications API, email service (falls back to console logging when SMTP unset), audit-log service, image/document uploads, health endpoint (`/api/health`).
- **Validation:** every mutating route passes through `validateBody(zodSchema)`; 8 dedicated validator modules.

---

## 4. Broken Features / Defects

| # | Severity | Defect | Status |
|---|---|---|---|
| D1 | Blocker (tests) | `tests/setup.js` explicit `beforeAll(..., 60000)` overrode `vitest.config.js` `hookTimeout` — mongodb-memory-server binary download timed out; every full-suite run failed at 60s | ✅ **Fixed** (both raised to 600000; download cached) |
| D2 | High (test) | `sessions.test.js` "enforces session capacity" used 1-char names violating app `min(2)` name validation → 400 on register → no token → 401. Masked a genuinely correct capacity guard | ✅ **Fixed** (valid fixture names; app code untouched) |
| D3 | Medium (UI) | **`/admin/notifications` renders a placeholder card** — the admin nav lists "Notifications" but `adminOverrides` in `App.jsx` never maps it, so `buildRoleRoutes` falls back to `PlaceholderPage`. Every other nav item in all four roles is wired; attendee/exhibitor reuse the existing `NotificationsPage` component | ❌ Open — one-line fix: add `'/admin/notifications': <NotificationsPage />` to `adminOverrides` |
| D4 | Low (DX) | `mongodb-memory-server` first run downloads a ~370 MB mongod binary; a truncated archive leaves a corrupt cache (`%USERPROFILE%\.cache\mongodb-binaries`) that fails all subsequent runs until deleted | ⚠️ Documented; cache now healthy (see §8 repro notes) |

**Note on auth:** auth works end-to-end in passing tests — earlier 401s were data-validation-driven, not an auth-mechanism flaw.

### Lint baseline (62 warnings, 0 errors — not defects, but debt)

- Dominant: `react(set-state-in-effect)` — calling `load()`/`setState` synchronously inside `useEffect` (appears across ~20+ data-loading pages; also causes React Compiler to skip optimizing those components).
- Minor: `react(only-export-components)` — `useAuth()` exported from `AuthContext.jsx` alongside the component (breaks fast-refresh for that file only).
- Advisory from build: main JS chunk 858.81 kB (gzip 239.12 kB) exceeds Vite's 500 kB warning → route-level `React.lazy` code-splitting recommended.

---

## 5. Missing Features / Documentation & Tooling Gaps

| # | Gap | Impact |
|---|---|---|
| M1 | **No root README / project docs.** Only `client/README.md` exists and it is the stock Vite template text; `server/` has none | No documented setup, env, run, or test instructions — the exact knowledge Phase 1 captured must be re-derived by anyone else |
| M2 | **No version control.** `.gitignore` is well-written but there is no `.git` directory | No history, no rollback, no diffing, no collaboration baseline |
| M3 | **No root orchestrator.** No root `package.json` — `client/` and `server/` are independent packages with independent scripts; starting the stack requires two terminals and manual ordering | DX friction; no single `npm run dev` / `npm test` for the whole project |
| M4 | **No CI.** No GitHub Actions / pipeline config; tests are local-only | The green baseline can regress silently |
| M5 | **Thin test coverage.** 16 tests cover 4 areas (auth, events, booths/applications, sessions). ~12 of 16 controllers have **no** automated tests: admin, announcement, attendee, category, feedback, message, notification, registration, settings, upload, exhibitor, plus auth flows (forgot/reset password, change password, updateMe) | High-risk admin/middleware logic (role gating, settings, uploads) is unverified |
| M6 | **No client-side tests at all.** No test runner in `client/package.json` (only `oxlint`) | UI regressions undetectable |
| M7 | **Admin notifications page not implemented** (renders placeholder — defect D3) | Visible "coming soon" card in production UI |
| M8 | **No root-level `.env.example` documentation of the full stack contract** (server has one, client config like `VITE_API_URL` if any is undocumented) | Onboarding ambiguity |

**Not gaps:** forgot/reset password, uploads, notifications API, audit logs, floor maps, announcements, messaging, and analytics are all genuinely implemented — this is not a scaffold-heavy repo.

---

## 6. Security Assessment

### 6.1 Risks (prioritized)

| # | Severity | Risk | Detail | Recommended minimal fix |
|---|---|---|---|---|
| S1 | **High** | **Weak JWT secret fallback** | `server/src/config/env.js` falls back to `'encore-dev-secret-change-in-production'` when `JWT_SECRET` is unset. A production deploy that forgets the var boots fine but signs **forgeable tokens** with a publicly-known secret | Fail fast at startup: `if (env.nodeEnv === 'production' && !process.env.JWT_SECRET) throw` (keep the dev default for local only) |
| S2 | **High** | **Default admin seed credentials** | `server/src/jobs/seedAdmin.js` defaults to `admin@encore.dev` / `Admin@12345` and **logs the plaintext password to console** | In production, require `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` from env (throw if missing); never log the password |
| S3 | Medium | **7-day JWT, no revocation/refresh** | Logout is client-side (token discarded). A stolen token is valid up to 7 days — *mitigated* because `requireAuth` re-fetches the user per request and rejects suspended accounts | Shorten access token (e.g. 15 min–2 h) + refresh token, or accept risk explicitly and document it |
| S4 | Medium | **In-memory rate-limit store** | `express-rate-limit` uses the default MemoryStore: counters reset on restart and are per-process (useless under >1 instance) | Document single-node limitation; swap to Redis store when scaling horizontally |
| S5 | Low | **Admin default password age policy / MFA absent** | No password complexity rule beyond schema minimum, no MFA, no account lockout beyond rate limiting | Optional; note for Phase 2+ hardening |

### 6.2 Verified positives (defense-in-depth already in place)

- ✅ **Helmet** enabled (`crossOriginResourcePolicy: cross-origin` intentional for uploaded images).
- ✅ **CORS locked** to `CLIENT_ORIGIN` with `credentials: true` (not `*`).
- ✅ **Rate limiting:** global `/api` limiter (300 req / 15 min) **plus** a strict credential limiter (30 req / 15 min) on `register`, `login`, `forgot-password`, `reset-password`; `/me` deliberately excluded so page loads aren't throttled.
- ✅ **Zod validation** on every mutating route via `validateBody` (blocks mass-assignment-style over-posting at the boundary).
- ✅ **Passwords:** bcryptjs, cost factor 10, on register/change/reset.
- ✅ **Uploads:** `multer.diskStorage` with **random 16-byte hex filenames** (no path traversal via original filename), MIME allowlists (PNG/JPEG/WebP; +PDF for documents), size limits 5 MB images / 10 MB documents.
- ✅ **No XSS sinks:** zero uses of `dangerouslySetInnerHTML` / `innerHTML` anywhere in client source (React escaping relied upon appropriately).
- ✅ **Role enforcement server-side:** `requireRole` on protected routes; public registration schema hard-rejects `role: 'admin'` (verified by test).
- ✅ **Secrets hygiene:** `.env` is gitignored, `server/.env` exists only locally, `.env.example` contains only placeholders (`JWT_SECRET=replace-with-a-long-random-string`). No secrets found in tracked source.
- ✅ **Optional auth** never fails open for protected routes — `requireAuth` vs `attachUserIfPresent` are cleanly separated.

---

## 7. Dependency Analysis

**Result: no conflicts, no invalid/missing entries** (`npm ls --depth=0` clean in both packages).

**Server (17 direct):** express@5.3.0, mongoose@9.11.2, zod@4.6.7, jsonwebtoken@9.0.3, bcryptjs@3.0.3, helmet@8.3.0, cors@2.8.6, express-rate-limit@8.7.1, morgan@1.12.1, multer@2.4.0, nodemailer@10.1.0, slugify@1.6.9, dotenv@18.0.7; dev: vitest@5.0.4, supertest@7.3.1, mongodb-memory-server@11.3.0, nodemon@3.1.14.

**Client (13 direct):** react@19.3.0, react-dom@19.3.0, react-router-dom@7.18.4, recharts@3.10.1, clsx@2.1.1, lucide-react@1.56.0; dev: vite@8.3.4, @vitejs/plugin-react@6.1.2, tailwindcss@4.3.3, @tailwindcss/vite@4.3.3, oxlint@1.88.0, @types/react(-dom)@19.3.0.

Notes:
- Single React copy (no dual-package hazard); recharts 3.x is React-19 compatible; all declared ranges satisfied by installed versions.
- Deliberate modern stack (Express 5 + Mongoose 9 + Zod 4 + React 19 + Vite 8 + Tailwind 4) — no legacy pinning or lockfile drift observed.
- Only environment quirk: **PowerShell execution policy blocks `npm.ps1`** on this machine — use `npm.cmd` (or `npx.cmd`) from PowerShell; irrelevant to the product itself.

---

## 8. Recommended Minimal Changes (prioritized)

**P0 — safety (small diffs, high leverage):**
1. **Fail fast on missing `JWT_SECRET` in production** (`server/src/config/env.js`) — closes S1.
2. **Require env-provided admin seed credentials in production; stop logging passwords** (`server/src/jobs/seedAdmin.js`) — closes S2.

**P1 — correctness & docs:**
3. Wire `/admin/notifications` → `<NotificationsPage />` in `adminOverrides` (`client/src/App.jsx`) — closes D3/M7 (1 line).
4. Write a **root `README.md`**: setup, env vars, `seed:admin`, run (2 processes), test, lint — content already captured in this report.
5. `git init` — `.gitignore` already exists → initial commit establishing the baseline.
6. Add a root `package.json` with orchestration scripts (`concurrently` for `dev`, plus `test`, `lint`, `build`).

**P2 — quality:**
7. CI workflow running server tests + client lint/build on push (cache `~/.cache/mongodb-binaries` to avoid the 370 MB download per run).
8. Expand server integration tests toward the ~12 untested controllers (start with admin role-gating and uploads — highest blast radius).
9. Burn down the 62 lint warnings (the `set-state-in-effect` pattern is mechanical: move fetches into handlers or make effect callbacks async-safe).
10. Route-level code splitting (`React.lazy` per dashboard page) to get the main chunk under 500 kB.

**Deliberately NOT recommended now:** renaming route files (convention is intentional, just under-documented), swapping oxlint for ESLint, monorepo tooling beyond a root package.json, or any refactor of working controllers. Phase 1 principle: **stabilize, document, then change.**

---

## 9. Proposed Folder Structure

The current structure is **sound and conventional** — the target is the current tree *plus* the missing root-level scaffolding (additions marked ✨):

```
Encore/
├── package.json                 ✨ root orchestrator (scripts only, workspaces optional)
├── README.md                    ✨ project documentation (drawn from this report)
├── PHASE1_AUDIT.md              ✨ this document
├── .gitignore                   (exists)
├── .github/workflows/ci.yml     ✨ Phase 2: test + lint + build pipeline
├── client/
│   ├── package.json
│   ├── README.md                (stock Vite — replace or fold into root README)
│   └── src/
│       ├── App.jsx  main.jsx  index.css
│       ├── assets/              # logo/wordmark PNGs
│       ├── components/          # auth/ booths/ common/ events/ layout/ messages/ navigation/
│       ├── config/navigation.js # single source of truth for nav + generated routes
│       ├── context/AuthContext.jsx
│       ├── hooks/               # useAttendeeSchedule  useMyEvents  useNotifications
│       ├── layouts/DashboardLayout.jsx
│       ├── lib/                 # api.js (fetch wrapper)  format.js
│       ├── pages/               # admin/ attendee/ auth/ exhibitor/ organizer/ public/ shared/
│       └── router/buildRoleRoutes.jsx
└── server/
    ├── package.json  vitest.config.js  .env.example
    ├── src/
    │   ├── app.js  server.js
    │   ├── config/              # db.js  env.js  jwt.js
    │   ├── controllers/         # 16 controllers (1 file per domain)
    │   ├── jobs/seedAdmin.js
    │   ├── middleware/          # auth.js  errorHandler.js  upload.js  validate.js
    │   ├── models/              # 16 Mongoose models
    │   ├── routes/              # top-level <plural>.routes.js + nested singular sub-routers
    │   ├── services/            # auditService  emailService  notificationService
    │   ├── utils/               # asyncHandler  httpError
    │   └── validators/          # 8 zod schema modules
    ├── tests/                   # auth|events|booths|sessions .test.js + helpers.js + setup.js
    └── uploads/                 # logos/ covers/ documents/ (gitignored, .gitkeep)
```

**Conventions to keep:** MVC-ish layering with a separate `validators/` layer (Zod schemas colocated by domain); services for cross-cutting side effects; nav-driven route generation.
**Conventions to document:** singular route files nest under `/api/events/:id`; plural files mount at `/api/*`.

---

## 10. Appendix — Baseline Repro Notes

```bash
# Server tests (requires ~370 MB mongod download on first run, then cached)
cd server && npm test            # vitest run → 4 files, 16/16 tests, ~10-25s

# Client checks
cd client && npm run lint        # oxlint → 0 errors, 62 warnings
cd client && npm run build       # vite build → ok (~2.6s), 1 chunk advisory

# Dependency sanity (use npm.cmd on this machine — npm.ps1 is policy-blocked)
npm ls --depth=0                 # clean in both packages


**Known environment notes:**
- mongodb-memory-server cache: `%USERPROFILE%\.cache\mongodb-binaries` — if a download is interrupted, delete the corrupt archive and re-run (no config change needed; `checkMD5` left at default).
- `tests/setup.js` and `vitest.config.js` **both** carry the 600000 ms hook timeout — if you change one, change the other (an explicit `beforeAll` timeout argument wins over the vitest config value).
- Server test runs emit stderr `HttpError` traces for *negative* tests — those are expected 4xx assertions, not failures; judge by the Vitest summary (`Test Files … Tests …`).
- Phase 1 touched only: `server/vitest.config.js`, `server/tests/setup.js`, `server/tests/sessions.test.js`, plus this report. No production code was modified.
