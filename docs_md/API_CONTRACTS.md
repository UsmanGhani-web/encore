# ENCORE API Contracts

**Status: Contract conventions and inventory template. Actual routes
must be inspected, not invented.**

## Endpoint inventory

Maintain this table from Express route registrations and mounted
prefixes:

  ----------------------------------------------------------------------------------------
  Method   Actual   Purpose      Auth     Roles/ownership   Request   Response   Status
           path                                                                  
  -------- -------- ------------ -------- ----------------- --------- ---------- ---------
  TBD      TBD      Inspect      TBD      TBD               TBD       TBD        Unknown
                    repository                                                   

  ----------------------------------------------------------------------------------------

Statuses: Verified existing, Implemented/unverified, Proposed,
Deprecated, Unknown.

## Contract rules

-   Validate path, query, and body inputs.
-   Define required/optional fields and response shapes.
-   Use consistent errors and correct status codes.
-   Paginate collections.
-   Allowlist sort/filter fields.
-   Exclude secrets and unnecessary personal data.
-   Document permissions, rate limits, and idempotency.

## Error semantics

Use consistent conventions for malformed input (400), unauthenticated
(401), forbidden (403), missing resource (404), state conflict (409),
rate limit (429), and unexpected server failure (500). Review existing
clients before changing established status codes.

## Booking contracts

Document actor, ownership rules, inventory ID, state preconditions,
idempotency, server-issued expiry, conflict response, side effects,
real-time events, audit records, and retry behaviour.

Never accept client-provided availability or payment success as
authoritative.

## Verification

For each endpoint marked verified, record source location,
controller/service, auth checks, validation, success/error tests, and
conflict tests.
