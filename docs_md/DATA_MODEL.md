# ENCORE Data Model and Integrity Notes

**Status: Proposed domain model, not a claim about existing Mongoose
schemas.**

## Rule

Inspect existing models, data, and indexes before modifying schema.
Avoid duplicate models and field renames without a migration plan.

## Candidate entities

Depending on confirmed scope: - User - Organization and membership -
Event - Venue and versioned layout - Floor/hall and section/zone - Seat
and booth - Exhibitor application - Schedule session -
Reservation/booking - Payment record, if enabled - Notification -
Message, if in scope - Feedback - Audit event

Names, fields, and collection boundaries must follow the verified
repository and approved decisions.

## Identity

Use stable inventory IDs. A visible label such as "A-12" may be
duplicated across halls or changed; it should not be the only identity
key. A booking should reference the event, inventory item,
actor/organization, and layout context needed to interpret historical
reservations.

## Booking state

Define allowed transitions explicitly. Candidate states include HELD,
CONFIRMED, EXPIRED, RELEASED, and CANCELLED, but final states must match
product policy. Use server-controlled timestamps.

## Concurrency and indexes

Identify the exact exclusive resource and uniqueness scope. Possible
approaches include atomic conditional updates, unique claim
records/partial indexes, and transactions where supported. Do not assume
an index enforces "only one active reservation" unless its definition
and state model actually enforce that invariant.

Verify indexes exist in the target environment.

## Layout versioning

Preserve stable IDs where possible. Do not silently delete booked
inventory. Define whether bookings pin to a layout version. Validate
coordinate/dimension changes and require explicit handling of changes
that affect existing bookings.

## Lifecycle

Define expiry, cancellation, event removal, user removal, membership
changes, retention, and payment/refund handling if applicable. Do not
physically delete records needed for booking history or audit without an
approved retention policy.

## Review checklist

-   [ ] Existing schema inspected
-   [ ] Ownership boundaries defined
-   [ ] Indexes justified by query patterns
-   [ ] Exclusive inventory invariant identified
-   [ ] Concurrent booking behaviour tested
-   [ ] Layout versioning defined
-   [ ] Migration/backfill plan documented
-   [ ] Sensitive fields excluded from API responses
