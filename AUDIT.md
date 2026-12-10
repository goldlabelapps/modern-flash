# Government Standard Conformance Audit: Next.js Site (`web/`)

**Target Codebase:** `web/` (Next.js 15 / React 19 App Router CMS & SSG site in `modern-flash`)  
**Standard Version:** Government Standard `v1.1.0`  
**Profiles Applied:** Frontend, Backend & API, DevOps & Platform, Full-Stack  
**Audit Date:** 2026-12-10  

---

## 1. Executive Summary & First Next Step

### Readiness Summary

| Classification | Count | Notes |
| --- | --- | --- |
| **Conforming** | 0 | Partial alignment on `GS-AI-DATA-02` (`.env.local` gitignored, no secrets in `.next/static/`) and `GS-AI-EXEC-01` (containerised runtime). |
| **Non-Conforming** | 5 | `GS-AI-ACCESS-01`, `GS-AI-EXEC-01`, `GS-AI-CODE-02`, `GS-AI-CODE-03`, `GS-AI-SUPPLY-01` (with concrete codebase gaps in `web/`). |
| **Needs Organisational Evidence** | 16 | `GOV`, `DATA-01`, `DATA-02` (formal rules), `TOOL`, `ACCESS-02/03`, `EXEC-02`, `HUMAN`, `CODE-01`, `LOG`, `INCIDENT`, `REVIEW`. |
| **Not Applicable** | 0 | All 21 controls apply to an AI-assisted full-stack web application. |

### Live Telemetry (`http://localhost:3830`)

Executed `../government-standard/bin/report http://localhost:3830`:
- **HTTP Status:** `200 OK` (`986.9 ms`, `166.1 KB`)
- **Overall Score:** `71%`
  - Vector 1 (Accessibility & Semantics, WCAG 2.2 AA): `84%`
  - Vector 2 (Defensive Security & Transport, CSP / TLS): `36%`
  - Vector 3 (Resilience & Progressive Enhancement): `93%`

### First Thing to Focus On (Next Step)

Add defensive HTTP security headers (including a strict `Content-Security-Policy` and `poweredByHeader: false`) in [web/next.config.ts](web/next.config.ts) and restrict `GET /api/health` in [web/app/api/health/route.ts](web/app/api/health/route.ts) so it does not leak the Firebase `projectId`, Firestore collection names, or raw exception messages to unauthenticated callers.

### Top Blockers

1. **Missing CSP & Security Headers (`36%` Vector 2 score):** No `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, or `Permissions-Policy` headers; `X-Powered-By: Next.js` is exposed (`web/next.config.ts`).
2. **Unauthenticated Metadata & Error Disclosure:** `GET /api/health` exposes `projectId`, `collections`, and raw `error.message` without authentication (`web/app/api/health/route.ts`).
3. **Unvalidated API Payloads & Missing Server-Only Guards:** Route mutations cast JSON bodies directly to `RouteInput` without schema validation (`web/app/api/admin/routes/route.ts`), and `web/lib/*` server modules omit `import 'server-only'`.
4. **Hardened Container & CI/CD Gaps:** `web/Dockerfile` runs as `root`, uses a mutable `node:22-alpine` tag, runs `next dev`, and bypasses `pnpm` build-script approval. No `.github/workflows/` CI gates exist.
5. **Accessibility & Error Boundary Gaps:** Missing skip link, `id="main-content"`, `:focus-visible` styles, 44x44 CSS px touch targets on small controls, labels on dynamic custom-field inputs, and `error.tsx` / `not-found.tsx` boundaries.

---

## 2. Codebase Findings by Domain

### Frontend

1. **High: Missing Content Security Policy and Defensive Headers**
   - **Control / Profile:** `GS-AI-CODE-02` / Frontend Pillar E
   - **Location:** [web/next.config.ts](web/next.config.ts#L1-L15)
   - **Observed Issue:** `nextConfig` defines no `headers()` function and leaves `poweredByHeader` enabled. Live `curl -sI http://localhost:3830` confirmed `X-Powered-By: Next.js` is sent and `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy` are absent.
   - **Recommended Fix:** Set `poweredByHeader: false` and configure `headers()` in `web/next.config.ts` (plus nonce-based CSP in Next.js middleware if inline scripts are required) denying `unsafe-inline` and `unsafe-eval`.

2. **Medium: Missing Skip Link, Focus Indicators, and 44x44 px Touch Targets**
   - **Control / Profile:** `GS-AI-CODE-02` / Frontend Pillar A
   - **Location:** [web/app/layout.tsx](web/app/layout.tsx#L10-L18), [web/app/page.tsx](web/app/page.tsx#L21-L54), [web/components/RouteView.tsx](web/components/RouteView.tsx#L14-L35), [web/components/AdminRoutesApp.tsx](web/components/AdminRoutesApp.tsx#L688-L696)
   - **Observed Issue:** No `<a href="#main-content">` skip link is present, `<main>` lacks `id="main-content"`, no `:focus-visible` rule is defined, and `smallButtonStyle` (`padding: '0.35rem 0.65rem'`, `fontSize: '0.8rem'`) produces buttons smaller than 44x44 CSS px.
   - **Recommended Fix:** Add a skip link as the first focusable element in `RootLayout`, add `id="main-content"` to `<main>`, define a global `:focus-visible` outline, and set `min-width: 44px; min-height: 44px` on interactive controls.

3. **Medium: Unlabelled Dynamic Form Inputs and Missing Error Boundaries**
   - **Control / Profile:** `GS-AI-CODE-02` / Frontend Pillar A & Full-Stack Pillar E
   - **Location:** [web/components/AdminRoutesApp.tsx](web/components/AdminRoutesApp.tsx#L536-L597), `web/app/`
   - **Observed Issue:** Custom Firestore field inputs (`fieldName`, type `<select>`, value `<input>`/`<select>`) rely on `placeholder` attributes without `<label>` or `aria-label`. `web/app/` also lacks `error.tsx`, `global-error.tsx`, and `not-found.tsx`.
   - **Recommended Fix:** Add explicit `aria-label` attributes (or associated `<label>` elements) to every custom field control, and add `web/app/error.tsx` and `web/app/not-found.tsx`.

4. **Low: Wildcard Remote Image Host Pattern**
   - **Control / Profile:** `GS-AI-DATA-02` / Frontend Pillar E
   - **Location:** [web/next.config.ts](web/next.config.ts#L7-L12)
   - **Observed Issue:** `images.remotePatterns` allows `{ protocol: 'https', hostname: '**' }`, permitting Next.js image optimisation for arbitrary external HTTPS domains.
   - **Recommended Fix:** Restrict `hostname` to `firebasestorage.googleapis.com` and any explicitly approved asset origins.

### Backend & API

1. **High: Unauthenticated `/api/health` Leaks Project Metadata and Exceptions**
   - **Control / Profile:** `GS-AI-DATA-02` / Backend Pillar C & E
   - **Location:** [web/app/api/health/route.ts](web/app/api/health/route.ts#L9-L20)
   - **Observed Issue:** `GET /api/health` requires no authentication and returns `projectId`, all Firestore `collections`, and raw `error.message` on failure.
   - **Recommended Fix:** Return only `{ ok: true }` on public `/api/health`, move diagnostic details behind `requireAuth`, and log exceptions server-side only.

2. **High: Missing Server-Side Schema Validation on Route Mutations**
   - **Control / Profile:** `GS-AI-CODE-02` / Backend Pillar B & Full-Stack Pillar B
   - **Location:** [web/app/api/admin/routes/route.ts](web/app/api/admin/routes/route.ts#L31-L32), [web/app/api/admin/routes/[id]/route.ts](web/app/api/admin/routes/[id]/route.ts#L36-L37), [web/lib/routes.ts](web/lib/routes.ts#L122-L190)
   - **Observed Issue:** `POST` and `PUT` handlers cast `await request.json()` to `RouteInput` without runtime schema validation (e.g. Zod), string length limits, URL validation on `featuredImage`, or depth/size limits on `extraFields`.
   - **Recommended Fix:** Parse and validate all incoming JSON payloads with a strict Zod schema that rejects unknown top-level fields and constrains `extraFields` and URL schemes (`https://` or `/`).

3. **Medium: Raw Exception Messages in Responses and Hardcoded Admin Email in Client Code**
   - **Control / Profile:** `GS-AI-CODE-02`, `GS-AI-DATA-02` / Backend Pillar A & E
   - **Location:** [web/lib/auth-config.ts](web/lib/auth-config.ts#L1), [web/lib/auth-server.ts](web/lib/auth-server.ts#L42), [web/app/api/admin/routes/route.ts](web/app/api/admin/routes/route.ts#L18-L21), [web/app/api/admin/images/route.ts](web/app/api/admin/images/route.ts#L35-L38)
   - **Observed Issue:** `ALLOWED_ADMIN_EMAIL` is hardcoded in `web/lib/auth-config.ts` (imported by client components) and disclosed in HTTP 403 responses. API `catch` blocks return raw `error.message` to callers without correlation IDs.
   - **Recommended Fix:** Move the admin allowlist to a server-only environment variable (`ADMIN_EMAILS`), return generic 403/500 messages to clients, and log detailed errors with a request correlation ID.

4. **Medium: Missing `import 'server-only'` Guards and Rate Limiting**
   - **Control / Profile:** `GS-AI-DATA-02` / Full-Stack Pillar A & Backend Pillar E
   - **Location:** [web/lib/firebase-admin.ts](web/lib/firebase-admin.ts), [web/lib/auth-server.ts](web/lib/auth-server.ts), [web/lib/routes.ts](web/lib/routes.ts), [web/lib/images.ts](web/lib/images.ts)
   - **Observed Issue:** Server-only modules do not import `'server-only'` to prevent accidental bundling into client components. Public and admin endpoints also have no rate-limiting middleware.
   - **Recommended Fix:** Add `import 'server-only';` at the top of all server-only modules under `web/lib/`, and enforce rate limits on API routes.

5. **Low: Type-Check Failure on `sharp` Module Resolution**
   - **Control / Profile:** `GS-AI-CODE-02`
   - **Location:** [web/lib/images.ts](web/lib/images.ts#L3)
   - **Observed Issue:** Running `npx tsc --noEmit` inside `web/` reports `error TS2307: Cannot find module 'sharp' or its corresponding type declarations`.
   - **Recommended Fix:** Ensure `pnpm --filter web type-check` runs in a clean workspace environment with `sharp` types resolved, and gate merges on it in CI.

### DevOps & Supply Chain

1. **High: Unhardened Container Image Running `next dev` as Root**
   - **Control / Profile:** `GS-AI-EXEC-01`, `GS-AI-SUPPLY-01` / DevOps Pillars B & D
   - **Location:** [web/Dockerfile](web/Dockerfile#L2-L17)
   - **Observed Issue:** `web/Dockerfile` uses mutable `FROM node:22-alpine`, omits a non-root `USER` directive (defaults to `UID 0`), falls back to `pnpm approve-builds --all`, and executes `CMD ["pnpm", "--filter", "web", "dev"]` rather than a production standalone build.
   - **Recommended Fix:** Pin the base image by SHA256 digest, use `pnpm install --frozen-lockfile`, build a multi-stage production image using `output: 'standalone'`, and run as an unprivileged user (`USER 10001:10001`).

2. **High: Absent CI/CD Workflows and External Verification Gates**
   - **Control / Profile:** `GS-AI-CODE-02`, `GS-AI-CODE-03`, `GS-AI-SUPPLY-01` / DevOps Pillar D
   - **Location:** `.github/workflows/` (missing)
   - **Observed Issue:** No automated CI/CD pipeline enforces `type-check`, `next build`, `pnpm audit`, secret scanning, or accessibility tests outside the agent.
   - **Recommended Fix:** Add a GitHub Actions workflow with commit-SHA-pinned actions running type-check, build, dependency audit, and secret scan, enforced via branch protection.

3. **Low: Missing `web/.env.example` and Stale `nextjs/` Directory**
   - **Control / Profile:** `GS-AI-DATA-02`
   - **Location:** [.gitignore](.gitignore#L17), `nextjs/`
   - **Observed Issue:** `.gitignore` references `!web/.env.example`, which is missing on disk. An unused `nextjs/` directory containing `.next` and `node_modules` also remains in the root.
   - **Recommended Fix:** Add `web/.env.example` with placeholder keys and remove the stale `nextjs/` directory.

### AI Engineering Governance

- **Observed Positives:** [AGENTS.md](AGENTS.md) defines `GS-AI-DATA-02` (no committed credentials), `GS-AI-CODE-02` (link validation), untrusted data boundaries, and verification commands. `.env.local` is gitignored (`git ls-files '*.env*' '.env*'` returned only `nextjs-archive/.env.example`), and scanning `web/.next/static/` found zero leaked secrets.
- **Observed Gaps:** `python3 scripts/verify-hygiene.py` hung past 38 seconds when invoked from root and had to be cancelled; no external CI or branch-protection enforcement (`GS-AI-CODE-03`) exists in the repository.

---

## 3. Government Standard v1.1.0 Control Matrix

| Control ID | Title | Status | Observed Evidence / Gap |
| --- | --- | --- | --- |
| `GS-AI-GOV-01` | Authorise each use | Needs Organisational Evidence | No dated approval or AI inventory record in repo. |
| `GS-AI-GOV-02` | Assess provider and service | Needs Organisational Evidence | No provider/terms/retention assessment record in repo. |
| `GS-AI-DATA-01` | Classify and minimise inputs | Needs Organisational Evidence | No formal data classification decision recorded. |
| `GS-AI-DATA-02` | Protect restricted data and secrets | Needs Organisational Evidence | `.env.local` gitignored; `.next/static/` clean. Missing `import 'server-only'`, `web/.env.example`, and `/api/health` leaks `projectId`. |
| `GS-AI-TOOL-01` | Record the deployed configuration | Needs Organisational Evidence | Model/tool inventory snapshot not present in repo. |
| `GS-AI-TOOL-02` | Review extensions and integrations | Needs Organisational Evidence | No plugin/MCP approval or data-flow record in repo. |
| `GS-AI-ACCESS-01` | Limit access to task scope | Non-Conforming | `web/Dockerfile` runs as `root` with full workspace copy; no sandbox enforcement config for `web/`. |
| `GS-AI-ACCESS-02` | Constrain network access | Needs Organisational Evidence | No network egress allowlist or proxy policy in repo. |
| `GS-AI-ACCESS-03` | Do not grant ambient credentials | Needs Organisational Evidence | `.env.local` exists in workspace root (symlinked into `web/.env.local`), accessible to local tooling. |
| `GS-AI-EXEC-01` | Isolate execution | Non-Conforming | `web/Dockerfile` omits non-root `USER` and uses `next dev`. |
| `GS-AI-EXEC-02` | Treat content and tool output as untrusted | Needs Organisational Evidence | Policy stated in `AGENTS.md`; no automated injection tests. |
| `GS-AI-HUM-01` | Require human authorisation for consequential actions | Needs Organisational Evidence | No recorded deployment/release approval workflow in repo. |
| `GS-AI-HUM-02` | Retain accountable human ownership | Needs Organisational Evidence | No issue/change ownership mapping recorded in repo. |
| `GS-AI-CODE-01` | Review AI-generated changes | Needs Organisational Evidence | No PR review log or approval evidence in repo. |
| `GS-AI-CODE-02` | Verify changes with project controls | Non-Conforming | `report` scored `71%` (Vector 2 `36%`); `tsc --noEmit` failed on `sharp`; no automated tests; `verify-hygiene.py` timed out. |
| `GS-AI-CODE-03` | Preserve review and build protections | Non-Conforming | No `.github/workflows/` CI gates or repository protection config. |
| `GS-AI-SUPPLY-01` | Assess suggested dependencies and tools | Non-Conforming | `pnpm-lock.yaml` exists, but `web/Dockerfile` uses unpinned `node:22-alpine` and `pnpm approve-builds --all`; no automated CVE audit. |
| `GS-AI-LOG-01` | Keep proportionate activity records | Needs Organisational Evidence | No AI usage/review audit log or retention policy in repo. |
| `GS-AI-INC-01` | Respond to AI-related incidents | Needs Organisational Evidence | No incident response procedure in repo. |
| `GS-AI-REVIEW-01` | Reassess continued use | Needs Organisational Evidence | No annual/trigger-based reassessment record in repo. |
| `GS-AI-REVIEW-02` | Review and version the standard | Needs Organisational Evidence | Standard versioning is external (`../government-standard`). |

---

## 4. Prioritised Remediation Plan

### Immediate Fixes
1. Add `poweredByHeader: false`, strict `Content-Security-Policy`, and defensive security headers in [web/next.config.ts](web/next.config.ts), and narrow `images.remotePatterns` to approved Firebase Storage hosts.
2. Strip `projectId`, `collections`, and raw error messages from unauthenticated `GET /api/health` in [web/app/api/health/route.ts](web/app/api/health/route.ts).
3. Add Zod schema validation to `POST`/`PUT` handlers in [web/app/api/admin/routes/route.ts](web/app/api/admin/routes/route.ts) and [web/app/api/admin/routes/[id]/route.ts](web/app/api/admin/routes/[id]/route.ts).
4. Add `import 'server-only';` to [web/lib/firebase-admin.ts](web/lib/firebase-admin.ts), [web/lib/auth-server.ts](web/lib/auth-server.ts), [web/lib/routes.ts](web/lib/routes.ts), and [web/lib/images.ts](web/lib/images.ts), and move `ALLOWED_ADMIN_EMAIL` out of client-bundled [web/lib/auth-config.ts](web/lib/auth-config.ts).

### Short-Term Engineering
1. Add a skip-to-content link, `id="main-content"`, global `:focus-visible` styles, >= 44x44 CSS px touch targets, `aria-label` on custom field inputs, and `error.tsx` / `not-found.tsx` boundaries.
2. Harden [web/Dockerfile](web/Dockerfile) with a digest-pinned base image, `--frozen-lockfile`, multi-stage standalone production build, and non-root `USER`.
3. Create `.github/workflows/` CI enforcing `type-check`, `next build`, `pnpm audit`, secret scanning, and `axe-core` / Playwright checks.
4. Add `web/.env.example` and clean up stale `nextjs/`.

### Organisational Evidence
1. Record formal AI use approvals (`GS-AI-GOV-01`), provider assessments (`GS-AI-GOV-02`), tool/MCP approvals (`GS-AI-TOOL-01/02`), and accountable human owners (`GS-AI-HUM-02`).
2. Document data classification rules (`GS-AI-DATA-01`), incident response procedures (`GS-AI-INC-01`), and annual review cadence (`GS-AI-REVIEW-01`).

---

## 5. Scope, Checks & Limitations

### Commands Executed and Outcomes
- `find web -maxdepth 4 -not -path '*/node_modules*' -not -path '*/.next*' | sort`: Listed all 22 source/config files in `web/`.
- `git ls-files '*.env*' '.env*'`: Returned only `nextjs-archive/.env.example` (`.env.local` is not tracked).
- `grep -rE "(SECRET|API_KEY|PRIVATE|DATABASE_URL|PASSWORD|FIREBASE_PRIVATE_KEY)" web/.next/static/`: No application secrets found in client static chunks.
- `"../government-standard/bin/report" http://localhost:3830`: Completed (`200 OK`, Overall `71%`, Vector 1 `84%`, Vector 2 `36%`, Vector 3 `93%`).
- `curl -sI http://localhost:3830`: Confirmed `X-Powered-By: Next.js` and absence of CSP/security headers.
- `(cd web && npx tsc --noEmit)`: Failed with 1 error (`web/lib/images.ts:3:19 TS2307: Cannot find module 'sharp'`).
- `python3 scripts/verify-hygiene.py`: Hung past 38 seconds and was cancelled (outcome unavailable).

> [!NOTE]
> This report is an engineering gap analysis against an independent draft standard (Government Standard `v1.1.0`), not a formal accreditation or legal compliance sign-off.
