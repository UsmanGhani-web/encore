# ENCORE Environment and Deployment

**Status: Checklist only. Verify actual providers, scripts, and
deployment targets.**

## Environment variables

Inspect existing configuration before changing names. Keep
`.env.example` aligned with actual usage. Possible categories include
app environment/port, database URI, auth/session secrets, frontend
origin/CORS, OAuth, email, payments, storage, and monitoring. These are
categories, not claims that each variable is required.

Use placeholder values only in examples. Never commit real secrets.
Never expose server secrets in `VITE_*` variables. Validate required
configuration at startup without printing secret values. Use separate
credentials for development, test, staging, and production.

## Local setup

Document verified commands for install, frontend start, API start,
database setup, lint, tests, and production build. Read package
manifests; do not invent scripts.

## Production checklist

-   HTTPS enabled.
-   Secrets supplied securely.
-   Debug output disabled.
-   Database access restricted.
-   CORS restricted.
-   Rate limits enabled.
-   Logs avoid secrets.
-   Health checks defined where appropriate.
-   Backups configured and restore tested.
-   Error monitoring configured if selected.
-   Release build/tests run.
-   Dependency findings reviewed.
-   Rollback procedure documented.

## Deployment record

Record hosting provider, runtime/package versions, database topology,
required environment variables, build/start commands, health-check
endpoint if it exists, backup/restore process, release identifier,
smoke-test results, and rollback instructions.

Do not claim production readiness until deployment-specific controls are
verified.
