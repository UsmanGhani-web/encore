# ENCORE Implementation Plan

**Status: Proposed. Adjust after the repository audit.**

## Phase 0 --- Audit and baseline

Inventory files, routes, models, dependencies, and scripts. Verify
reported errors rather than assuming they still exist. Run available
build/lint/tests. Record implemented, partial, missing, broken, and
unknown features.

**Exit:** current state is evidence-based; defects and unknowns are
documented.

## Phase 1 --- Stabilize backend and security

Verify configuration, database access, authentication, authorization,
validation, safe errors, logging, and rate limits. Test protected routes
and ownership checks.

**Exit:** core authentication works under tests; unauthorized access is
rejected; secrets are not exposed.

## Phase 2 --- Design system and representative screens

Confirm approved ENCORE colors against the existing demo. Centralize
tokens and typography. Build core navigation, forms, dialogs,
notifications, cards, and data components. Implement representative
public, authentication, and role-dashboard screens. Define motion and
reduced-motion behaviour.

**Exit:** representative screens use shared tokens and have meaningful
interaction states across desktop, tablet, and mobile.

## Phase 3 --- Core event workflows

Implement event lifecycle, exhibitor applications, schedules, attendee
registration, search/filter/pagination, and notifications.

**Exit:** important workflows persist data; server permissions are
enforced; API tests cover critical paths.

## Phase 4 --- Venue and inventory foundation

Define venue/layout data, stable seat/booth IDs, layout versioning, and
inventory constraints. Build a usable 2D/list baseline and layout
publishing workflow where required.

**Exit:** inventory maps to persisted records; layout edits do not
silently corrupt bookings.

## Phase 5 --- Interactive 3D explorer

Load real venue layouts, add camera controls and viewpoints, selection,
item details, loading/error states, a 2D/list fallback, and performance
measurements.

**Exit:** selections map to stable inventory IDs; server provides
authoritative availability; renderer failure does not block alternative
booking.

## Phase 6 --- Booking integrity and real-time

Implement atomic holds, expiry, confirmation, release, cancellation,
idempotency, conflicts, authoritative update events, reconnect recovery,
and simultaneous-reservation tests.

**Exit:** conflicting requests cannot both confirm exclusive inventory;
expired/foreign holds are rejected; retries do not create duplicates.

## Phase 7 --- Payments, only if approved

Confirm provider and scope. Implement server-created checkout, verified
callbacks, idempotency, pending/failure/cancel states, and audit
records.

**Exit:** mock payments are never presented as live; payment and booking
states remain consistent.

## Phase 8 --- Premium refinement

Polish motion, touch behaviour, mobile layouts, accessibility,
loading/error states, and 3D performance.

**Exit:** motion improves usability without blocking tasks; core
workflows work across target layouts.

## Phase 9 --- Verification and delivery

Run available unit/integration/E2E tests, build/lint, authorization and
booking-conflict tests, clean setup verification, dependency review, and
documentation updates.

**Exit:** results are reproducible and unfinished features are listed.

Priority rule: fix data integrity, authorization, and broken core
workflows before decorative animation or optional commercial features.
