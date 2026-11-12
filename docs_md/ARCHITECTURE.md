# ENCORE Architecture

**Status: Proposed baseline. Verify against the existing repository
before treating any item as implemented.**

## Product boundary

ENCORE is intended to support event discovery and operations for
administrators, organizers, exhibitors, and attendees. Expected domains
include events, venues, layouts, seat/booth inventory, reservations,
schedules, applications, notifications, and reporting. Confirm the
current feature set by auditing source code.

## Technology direction

The project direction is MERN: React, Node.js/Express, MongoDB/Mongoose.
Verify current manifests and installed versions before using Vite, React
Router, Framer Motion, Three.js/React Three Fiber, Socket.IO, validation
libraries, or testing tools. Do not assume these are already installed.

## Architecture style

Prefer a modular monolith with clear domain boundaries over premature
microservices. Candidate modules: - Authentication and accounts -
Organizations and memberships - Events - Venues and versioned layouts -
Seats and booth inventory - Reservations and bookings - Exhibitor
applications - Schedules and sessions - Notifications and messaging -
Feedback, support, reporting, and audit records

These are proposed domain boundaries, not claims about current folders.

## Responsibilities

**Frontend:** presentation, navigation, accessible interactions,
convenience validation, and rendering API state. It is not authoritative
for permissions, prices, availability, hold expiry, or payment state.

**API:** authentication, authorization, request validation, business
rules, ownership checks, booking transitions, and safe errors.

**Database:** durable state, suitable indexes, and enforceable integrity
constraints. Use atomic operations and transactions where supported and
needed.

**Real-time layer:** distribute updates after authoritative state
changes. Socket messages are not proof of availability or ownership.

**External providers:** document email, OAuth, payments, file storage,
analytics, and monitoring only after provider choices and configuration
are verified.

## Booking flow

1.  Authenticate the user.
2.  Validate event and inventory identifiers.
3.  Verify eligibility and event policy.
4.  Atomically claim inventory or create an active hold.
5.  Return authoritative state and server-generated expiry.
6.  Confirm/release using validated state transitions.
7.  Broadcast updates only after the state change succeeds.

Choose the exact MongoDB approach after inspecting models, indexes,
deployment topology, and transaction support. Do not claim race safety
without concurrency tests.

## 3D venue

Treat the 3D scene as a presentation layer bound to stable venue,
layout-version, and inventory IDs. Keep geometry separate from booking
logic. Provide a 2D/list alternative so WebGL failure does not block
booking.

## Engineering constraints

-   No microservices without a documented need.
-   No duplicated business rules across controllers.
-   No production secrets in client code.
-   No silent API/schema changes.
-   No fake integrations.
-   Record decisions in `DECISIONS_LOG.md`.
