# AI Working Rules --- ENCORE

These rules are mandatory for every AI coding assistant and developer.

## Evidence before claims

-   Inspect the actual repository before describing existing files,
    routes, APIs, models, dependencies, features, or bugs.
-   Never infer implementation from screenshots, plans, prompts, or
    documentation alone.
-   Never claim code was run, tests passed, an endpoint works, or a
    defect was fixed without direct evidence.
-   Do not invent package APIs, file paths, environment variables,
    command output, test results, database records, provider
    configuration, or package versions.
-   Label uncertain statements **Proposed**, **Assumption**, or
    **Unknown**.
-   If a tool cannot inspect or execute something, state the limitation.

## Required workflow

1.  Clarify the requested outcome and constraints.
2.  Inspect relevant files, callers, tests, and configuration.
3.  Identify the smallest safe change.
4.  Check installed dependency versions and existing project
    conventions.
5.  Implement focused changes without unrelated rewrites.
6.  Run appropriate checks where available.
7.  Report exactly what changed and what was actually verified.
8.  List unresolved questions and risks.

Ask the owner before making choices that affect security, money, data
integrity, irreversible changes, or important product policy. Do not
block harmless progress over minor unknowns; label assumptions instead.

## Repository integrity

-   Preserve working functionality.
-   Do not rewrite the architecture or reinstall packages without a
    documented reason.
-   Do not delete user work, migrations, environment files, or assets
    without explicit authorization.
-   Check whether an installed package can solve the problem before
    adding a dependency.
-   Do not duplicate existing features.
-   Do not leave fake buttons, dead links, mock API calls, or hardcoded
    success states in production workflows.
-   Do not silently change API contracts or database fields.

## No fake functionality

Every visible action must have a defined outcome. Mark unavailable
features honestly. Mocks are allowed only in clearly identified
development/test contexts. Never represent simulated payments, email
delivery, analytics, authentication, or booking confirmations as real.

## Security and integrity

-   The server is authoritative for permissions, prices, availability,
    booking state, and payment state.
-   Validate untrusted input on the server.
-   Check roles and resource ownership for every protected operation.
-   Never expose secrets in client bundles or commit them.
-   Do not log passwords, tokens, secret keys, payment credentials, or
    unnecessary personal data.
-   Exclusive reservations need atomic conflict prevention and
    concurrency tests.
-   Retryable booking/payment operations need idempotency where
    appropriate.
-   Never trust client-supplied roles, prices, ownership, availability,
    or payment success.

## Tools and skills

Verify that a package, named skill, MCP tool, or external service is
available before claiming to use it. Read its actual instructions when
available. If unavailable, say so and use a verified alternative.

## Completion report

Include files changed, behaviour changed, checks actually run and their
results, unverified areas, required setup, and known limitations. A
successful build alone does not prove end-to-end correctness.
