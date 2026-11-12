# ENCORE Design System

**Status: Visual direction based on the approved demo and sampled
reference colors. Verify existing CSS before changes.**

## Direction

Deep teal surfaces, charcoal-grey panels, warm neutral text/surfaces,
restrained bronze details, cinematic event photography, clear hierarchy,
and purposeful motion. Public pages may be expressive; operational
screens prioritize clarity and speed.

Avoid generic futuristic effects, random gradients, excessive
glassmorphism, and animation without purpose.

## Sampled reference colors

-   Teal Blue `#124E62`
-   Deep Teal `#05485D`
-   Charcoal Grey `#5A585B`
-   Dark Charcoal `#525052`
-   Bronze Detail `#C19777`
-   Cool Grey `#AAB5BA`

These are screenshot-sampled values, not verified source design tokens.
Centralize them and check contrast.

## Token families

Brand and semantic colors; page/sidebar/card/elevated surfaces; text;
borders/focus; typography; spacing; content widths; radii; shadows;
motion; breakpoints; z-index.

Components must use tokens rather than introduce unrelated colors.

## Components

Buttons, icon buttons, inputs, selects, search/filter controls, dialogs,
drawers, menus, tooltips, toasts, alerts, cards, tables, tabs,
pagination, status badges, skeletons, empty states, seat/booth
selection, mobile navigation.

Include relevant hover, active, focus, disabled, loading,
validation-error, and success states.

## Motion

Use motion to clarify state, hierarchy, and spatial relationships. Keep
routine controls quick; reserve longer sequences for meaningful
page/venue transitions. Avoid blocking interactions and excessive
movement. Respect `prefers-reduced-motion`, and test on touch devices
and lower-powered hardware.

## Responsive and accessibility

Public pages need cinematic but readable heroes and event discovery.
Dashboards need role-appropriate navigation and efficient data
presentation. Mobile needs touch-friendly selection and usable dialogs,
plus seat/booth list alternatives. Use semantic HTML, visible focus,
sufficient contrast, keyboard support, and status labels beyond color
alone.
