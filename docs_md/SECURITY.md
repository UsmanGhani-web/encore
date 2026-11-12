# ENCORE Security Requirements

**This is a requirements checklist, not a security certification. Verify
each control in the actual implementation.**

## Principles

Deny by default for protected actions. Enforce permissions server-side.
Validate untrusted input. Minimize personal data. Keep secrets out of
source control, client bundles, logs, and screenshots. Fail safely and
test unauthorized paths.

## Authentication

-   Inspect the existing strategy before changing it.
-   Hash passwords using a currently appropriate password-hashing
    algorithm and safe parameters.
-   Never store plaintext passwords.
-   Rate-limit login, password reset, and other sensitive endpoints.
-   Document session/token expiry, refresh, logout, and revocation
    behaviour.
-   If cookie authentication is used, configure Secure, HttpOnly, and
    appropriate SameSite attributes in production and address CSRF.
-   Verify OAuth identity tokens server-side if OAuth is enabled.
-   Password-reset tokens must expire and be single-use.
-   Do not store sensitive long-lived credentials in insecure browser
    storage.

## Authorization

-   Enforce role permissions on the server for every protected request.
-   Verify resource ownership or organization membership.
-   Never trust client-supplied role, owner ID, event ID, price, or
    permission.
-   Prevent insecure direct object references and mass assignment.
-   Separate platform administrator permissions from organizer
    permissions.
-   Test read, create, update, delete, export, and booking operations
    for unauthorized access.

## API and input protection

-   Validate path, query, and body inputs.
-   Use schema validation and explicit writable fields.
-   Enforce payload limits and rate limits.
-   Configure CORS for approved origins and suitable security headers.
-   Avoid unsafe dynamic database queries.
-   Use consistent safe errors without stack traces or internal database
    details.
-   Paginate large collections.

## Booking and payment

-   Server calculates/verifies prices and inventory availability.
-   Exclusive inventory must not be confirmed twice.
-   Holds need server-controlled expiry and ownership.
-   Confirmation validates state, owner, expiry, and eligibility.
-   Retryable actions must be idempotent where appropriate.
-   Verify payment webhooks/callbacks according to provider
    requirements.
-   Never trust a browser redirect as proof of payment.
-   Never store raw card details.
-   Handle duplicate callbacks safely.
-   Audit significant booking, allocation, cancellation, and
    payment-state changes.

## Files, secrets, privacy

-   If uploads exist, validate allowed file types, size, signatures
    where practical, and access controls.
-   Keep real `.env` files out of source control; maintain
    placeholder-only `.env.example`.
-   Never expose server secrets through `VITE_*` client variables.
-   Validate required configuration at startup without printing secret
    values.
-   Use separate development/test/production credentials.
-   Avoid logging tokens, passwords, payment data, or unnecessary
    personal data.
-   Document retention and deletion expectations.
-   Do not claim legal compliance without deployment-specific review.

## Deployment

-   HTTPS in production.
-   Restricted database network access.
-   Production debug output disabled.
-   Dependency vulnerability review.
-   Backups and a tested restore procedure.
-   Privacy-conscious logging and monitoring.

## Verification checklist

-   [ ] Unauthenticated requests cannot access protected APIs.
-   [ ] Cross-user and cross-organization access is denied.
-   [ ] Role escalation is prevented server-side.
-   [ ] Inputs and payload sizes are validated.
-   [ ] Secrets are not committed or exposed to the client.
-   [ ] Sensitive endpoints have abuse controls.
-   [ ] Booking concurrency is tested.
-   [ ] Payment status is verified server-side if payments are enabled.
-   [ ] Logs avoid secrets and unnecessary personal data.
-   [ ] Production errors are safe.
-   [ ] Backup restoration has been tested.

Only mark a control complete after performing the relevant verification.
