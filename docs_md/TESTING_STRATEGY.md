# ENCORE Testing Strategy

## Principle

A rendered page or successful build does not prove the full workflow
works. Record real test output and environment details; never fabricate
coverage or passing results.

## Unit tests

Cover validation, permission helpers, booking state transitions, hold
expiry, pricing if applicable, schedule conflicts, and venue data
transformations.

## API integration tests

Cover authentication, authorization, event lifecycle, exhibitor
applications, venue layouts, seat/booth reservations, expiry,
confirmation, cancellation, notifications, and error handling.

## Concurrency tests

-   Two users request the same exclusive seat simultaneously.
-   Two exhibitors request the same exclusive booth simultaneously.
-   Hold expiry races with confirmation.
-   Duplicate request retries.
-   User attempts to confirm another user's hold.
-   Duplicate payment callbacks, if enabled.
-   Reconnect after missing real-time updates.

Assert at most one active confirmed reservation per exclusive inventory
item under the applicable policy.

## End-to-end journeys

-   Register and sign in.
-   Discover an event and register.
-   Explore venue and reserve an available seat.
-   Verify a competing attendee receives a conflict.
-   Apply as an exhibitor and observe approval state.
-   Select or receive a booth when eligible.
-   Organizer publishes event/schedule.
-   Unauthorized user cannot modify another organization's resource.
-   Booking confirmation and notification appear.
-   Booking remains possible via 2D/list fallback.

## UI/accessibility

Test responsive layouts, keyboard navigation, focus handling, accessible
names, error announcements, reduced motion, loading/empty/offline
states, WebGL failure fallback, repeated interactions, and overflow.

## Performance

Measure route load, large lists, venue assets, frame rate, interaction
latency, API response times, and important database queries under stated
conditions. Do not claim targets met without measurements.

## Report each run

Record date/environment, code version, command, counts/results, failure
details, and known gaps. Unexecuted tests are not passed.
