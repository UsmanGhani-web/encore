# ENCORE Architecture Decision Log

Record important decisions with evidence. Update a decision when it is
superseded.

## Status values

Proposed, Accepted, Rejected, Superseded, Needs validation.

## Decision template

### ADR-NNN --- Short title

-   **Status:**
-   **Date:**
-   **Context:**
-   **Options considered:**
-   **Decision:**
-   **Reasoning:**
-   **Consequences and risks:**
-   **Evidence:** source files, tests, measurements, or owner approval.
-   **Follow-up:**

## Initial decisions requiring validation

### ADR-001 --- Application architecture

**Status:** Needs validation. Project direction is MERN. Inspect
manifests, entry points, routes, and server modules before deciding
whether structure changes are justified.

### ADR-002 --- Authentication strategy

**Status:** Needs validation. Record actual session/JWT/cookie strategy,
persistence, expiry, refresh, logout, and tests from source code.

### ADR-003 --- Exclusive booking integrity

**Status:** Needs validation. Record atomic claim/hold strategy,
indexes, expiry, idempotency, transaction support, and concurrency-test
evidence.

### ADR-004 --- 3D venue

**Status:** Proposed. Evaluate compatible Three.js/React Three Fiber
approach against installed dependencies, performance, and accessibility
fallback.

### ADR-005 --- Real-time updates

**Status:** Proposed. Evaluate current transport or Socket.IO; document
reconnect and authoritative API reconciliation.

### ADR-006 --- Payment provider

**Status:** Unknown. Do not implement or claim live payment until the
owner confirms provider, supported markets/currency, cancellation/refund
policy, and credentials.
