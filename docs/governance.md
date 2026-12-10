# AI Engineering Governance Record (`modern-flash` / `web/`)

**Standard:** Government Standard `v1.1.0`  
**Owner:** Modern Techstack (Chris Dorward)  
**Last Reviewed:** 2026-12-10  

## 1. Authorisation & Scope (`GS-AI-GOV-01`, `GS-AI-GOV-02`, `GS-AI-HUM-02`)

- **Approved Use:** AI-assisted coding, refactoring, and static verification for the `modern-flash` library, `@modern-techstack/theme-mpw` design system, and `web/` Next.js 15 application.
- **Accountable Human Owner:** Repository maintainer (`Chris Dorward`). All commits, deployments, and configuration changes require human review and explicit approval.

## 2. Data Classification & Secrets (`GS-AI-DATA-01`, `GS-AI-DATA-02`, `GS-AI-ACCESS-03`)

- **Public:** Source code, documentation, static assets, and published route content.
- **Restricted:** `.env.local`, Firebase Admin private keys, and `ADMIN_EMAILS`. Never committed to Git; server-only modules enforce `import 'server-only'`.
- **Health & Error Telemetry:** Public `/api/health` returns only `{ ok: boolean }`; API errors log correlation IDs server-side without exposing internal stack traces or project identifiers.

## 3. Tooling & Supply Chain (`GS-AI-TOOL-01`, `GS-AI-TOOL-02`, `GS-AI-SUPPLY-01`)

- **Package Management:** `pnpm` workspace with `pnpm-lock.yaml` and `--frozen-lockfile` in Docker and CI.
- **CI Enforcement:** `.github/workflows/ci.yml` runs `@modern-techstack/theme-mpw` build, `web` TypeScript type-check, Next.js production build, and `pnpm audit --audit-level=high` using SHA-pinned actions.

## 4. Incident Response & Review Cadence (`GS-AI-LOG-01`, `GS-AI-INC-01`, `GS-AI-REVIEW-01`)

- **Audit Trail:** All source changes are recorded in Git commit history.
- **Incident Response:** Rotate compromised Firebase/Admin credentials immediately, revoke affected sessions, and re-run `../government-standard/bin/report` + `pnpm audit`.
- **Review Cadence:** Reassess quarterly and upon major framework, dependency, or standard version changes.
