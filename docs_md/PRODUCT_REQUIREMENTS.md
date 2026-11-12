# ENCORE Product Requirements

**Status: Working baseline. Confirm exact scope and permissions with the
product owner and repository audit.**

## Goal

ENCORE is intended to support event discovery and operations, exhibitor
participation, venue exploration, and seat/booth reservations.

## Roles

**Administrator:** platform-level users, roles, organizations, event
oversight, reports, support, and audit operations within explicit
permissions.

**Organizer:** events, venues, schedules, exhibitor applications, booth
allocation, attendee registrations, announcements, and event reports.

**Exhibitor:** company profile, event applications, status tracking,
booth preferences/allocation, authorized staff, and organizer
communication.

**Attendee:** event discovery, registration, venue exploration, eligible
seat/session booking, saved events, agenda, and booking updates.

Verify exact role names and permissions against current code.

## Core workflows

-   Registration, sign-in, sign-out, password recovery.
-   Event create/edit/publish/cancel.
-   Event discovery and search.
-   Exhibitor application and approval.
-   Venue layout creation and publication.
-   Seat selection and reservation.
-   Booth selection or organizer allocation.
-   Booking confirmation and cancellation.
-   Schedules and sessions.
-   Notifications and communication.
-   Feedback, support, administration, and reporting.

## 3D venue

-   Interactive 3D view where supported.
-   Camera navigation and reset.
-   Selection by stable seat/booth ID.
-   Server-provided availability and details.
-   Loading and rendering-error states.
-   Accessible 2D/list alternative.
-   Visual selection alone never means reservation.

## Booking

-   Server verifies availability.
-   Exclusive inventory cannot be confirmed twice.
-   Holds are server-controlled if implemented.
-   Confirmation validates ownership and expiry.
-   Conflicts and retries are handled safely.
-   Booking history and cancellation behaviour are documented.
-   Payment is only considered real if provider verification is
    configured.

## Non-functional requirements

Responsive layouts, keyboard accessibility, reduced motion, secure
authorization, consistent errors, measured performance, useful logs,
tests for critical workflows, and documented backup/restore procedures.

Do not promise exact latency, concurrency, uptime, or legal compliance
without evidence.

## Scope requiring explicit approval

Live payment, refunds, paid subscriptions, SMS, CRM integrations,
multi-currency settlement, ticket resale, and native apps.

For each requirement record ID, priority, actor, preconditions,
main/alternate flows, permission constraints, acceptance tests, status,
and evidence. Use `Unknown` instead of inventing policy.
