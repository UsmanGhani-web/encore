# ENCORE Development Rules

## Before editing

-   Inspect target files, callers, related models/routes/components,
    tests, package scripts, and dependency versions.
-   Understand current and intended behaviour.
-   Identify schema, API, security, and compatibility impacts.
-   Make focused changes with tests where practical.

## Code quality

-   Preserve existing working behaviour.
-   Follow established conventions unless demonstrably unsafe.
-   Prefer readable names and testable business rules.
-   Keep controllers thin and avoid duplicated logic.
-   Avoid premature abstractions and needless packages.
-   Do not commit secrets, private user data, or generated credentials.

## Frontend

-   Use shared design tokens and reusable components.
-   Handle loading, empty, error, success, and disabled states.
-   Every visible action must work or be honestly marked unavailable.
-   Use semantic HTML, accessible labels, visible focus, and keyboard
    support.
-   Respect reduced-motion settings.
-   Do not treat client state as authoritative for permissions or
    booking availability.

## Backend and database

-   Validate untrusted requests and enforce authorization explicitly.
-   Check ownership and organization scope.
-   Return consistent safe errors.
-   Use indexes based on actual query patterns.
-   Use atomic operations for exclusive inventory.
-   Make retryable operations idempotent.
-   Document schema changes and provide a migration/backfill plan when
    needed.
-   Verify indexes exist in the target environment; model declarations
    alone do not prove that.

## Error handling

Do not swallow exceptions or return success-shaped responses for
failures. Distinguish validation, authentication, authorization,
not-found, conflict, rate-limit, and unexpected server errors.

## Completion

Run relevant checks available in the repository. Inspect changed files
for broken references and unused imports. Verify affected workflows
where possible. Update documentation when contracts change. Report tests
that could not be run. Never say "fixed" merely because code was edited.
