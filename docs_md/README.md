# ENCORE Project Documentation

This pack is a source-of-truth framework for ENCORE's product
requirements, architecture, security, coding rules, planning, data
model, API contracts, testing, design system, deployment, and
AI-assisted development.

## Read first

1.  `AI_WORKING_RULES.md`
2.  `ARCHITECTURE.md`
3.  `PRODUCT_REQUIREMENTS.md`
4.  `SECURITY.md`
5.  `DEVELOPMENT_RULES.md`
6.  `IMPLEMENTATION_PLAN.md`
7.  `DATA_MODEL.md`
8.  `API_CONTRACTS.md`
9.  `TESTING_STRATEGY.md`
10. `DESIGN_SYSTEM.md`
11. `ENVIRONMENT_AND_DEPLOYMENT.md`
12. `DECISIONS_LOG.md`

## Evidence status vocabulary

-   **Verified:** directly checked in source, configuration, or executed
    test output.
-   **Approved:** explicitly accepted by the project owner.
-   **Proposed:** recommended, not necessarily implemented.
-   **Assumption:** temporary inference requiring validation.
-   **Unknown:** evidence is insufficient.
-   **Implemented, unverified:** code appears present but has not been
    tested end-to-end.
-   **Verified working:** tested with reproducible steps in a stated
    environment.

A plan does not prove implementation. A route mentioned in documentation
does not prove the route exists. A test plan does not prove tests
passed.

## Conflict resolution

If documents conflict, do not silently choose. Record the conflict and
ask the owner or inspect the source of truth. Current source code
describes current behaviour; explicit owner-approved decisions describe
intended behaviour. Document proposed future behaviour separately.
