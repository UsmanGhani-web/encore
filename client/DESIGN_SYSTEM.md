# ENCORE — Luxury Design System (Obsidian Midnight & Champagne Palette)

> **Obsidian Midnight / Deep Navy / Champagne Sand / Warm Amber.**
> Directly calibrated from the user's luxury design theme specification.
> Every component reads **only** design tokens — no arbitrary hex values live in components.

**Status:** foundation + public pages + dashboards fully updated and unified.
This is the source of truth for tokens, components, layouts, states, motion and responsive
wireframes — reflecting the authentic obsidian dark luxury aesthetic.

---

## 1. Design principles

1. **Token-first.** Colors, spacing, radius, shadow, type and motion come from `index.css` (`@theme`). A component never invents a raw value.
2. **Unified Luxury Dark Mode.** Every surface (public marketing, authentication, and internal workspaces for attendees, exhibitors, organizers, and admins) sits on an obsidian midnight foundation (`#070D14`).
3. **Warm Champagne for primary actions & pills.** `#E5DAC8` (with `#070D14` dark text) is the signature primary button and CTA color, ensuring striking contrast and refined sophistication.
4. **Deep Card Navy for elevated elevation.** `#0E1A26` and `#112232` provide elevated card depth with subtle 1px translucent borders (`rgba(255, 255, 255, 0.07)`).
5. **Warm Amber for pending & upcoming status.** `#DF9638` is reserved for event status pills, verified tags, and high-priority alerts.
6. **Ocean Teal for ambient lighting.** `#0E4B5E` creates subtle background ambient radial glows and brand highlights.
7. **Accessible by default.** High-contrast crisp white typography (`#FFFFFF`) on dark surfaces, visible champagne focus rings, ≥44px touch targets.

---

## 2. Luxury Dark Brand Color Tokens

### 2.1 The Core Theme Palette

| Color Name | Hex Code | Role & Application Rule |
|---|---|---|
| **Obsidian Base** | `#070D14` | **Base canvas** — website background, page root, headers |
| **Deep Card Navy** | `#0E1A26` | **Card & surface pure** — content containers, dialogs, dropdowns |
| **Raised Slate** | `#112232` | **Elevated controls** — inputs, filter bars, table backgrounds |
| **Warm Champagne** | `#E5DAC8` | **Primary brand CTA** — pill buttons, primary actions, focus ring |
| **Warm Amber** | `#DF9638` | **Status badge** — upcoming badges, alerts, spotlight tags |
| **Ocean Teal** | `#0E4B5E` | **Ambient brand glow** — backdrop gradients, secondary accents |
| **Crisp White** | `#FFFFFF` | **Primary typography** — headings, labels, readable body |
| **Slate Taupe** | `#94A3B8` | **Secondary typography** — subtitles, metadata, timestamps |

### 2.2 Champagne Luxury Ramp

| Token | Value | Use |
|---|---|---|
| `--color-bronze-50` / `100` | `rgba(229, 218, 200, 0.06)` / `0.12` | Champagne tint, subtle badge backings |
| `--color-bronze-300` | `#C2B39E` | Muted sand accents |
| `--color-bronze-400` | `#D8CCA8` | Button hover fill |
| `--color-bronze-500` | `#E5DAC8` | **Primary Warm Champagne Accent** (buttons, focus ring) |
| `--color-bronze-600` / `700` | `#F0E6D8` / `#F7EFE4` | Light text on deep surfaces |

### 2.3 Semantic Surfaces & Ink

| Token | Value | Use |
|---|---|---|
| `--color-surface-base` | `#070D14` | Root background for all pages |
| `--color-surface-pure` | `#0E1A26` | Elevated cards, dialogs, navigation |
| `--color-surface-raised` | `#112232` | Inputs, dropdown menus, filter toolbars |
| `--color-surface-sunken` | `#050A10` | Tab strips, recessed containers |
| `--color-ink-charcoal` | `#FFFFFF` | Primary white text |
| `--color-ink-taupe` | `#94A3B8` | Muted secondary text |
| `--color-hairline` | `rgba(255, 255, 255, 0.07)` | Translucent dark glass borders |
| `--color-focus-ring` | `#E5DAC8` | Champagne focus ring |

---

## 3. Typography

### 3.1 Families

| Token | Face | Role |
|---|---|---|
| `--font-display` | **Space Grotesk** (500/600/700) | Headlines, big numbers, brand moments |
| `--font-ui` | **Manrope** (400–800) | Body, UI, operational text |

`h1–h5` default to the display face with `-0.015em` tracking. Body defaults to `--font-ui`.

### 3.2 Scale (minor-third, tuned for UI density)

| Token | Size | Line height | Use |
|---|---|---|---|
| `text-micro` | 11px | 16px | Overlines, table meta, badge labels |
| `text-2xs` | 12px | 16px | Captions, toasts |
| `text-xs` | 13px | 18px | Breadcrumbs, secondary |
| `text-sm` | **14px** | 22px | **Body default** |
| `text-base` | 15px | 24px | Emphasized body |
| `text-md` | 17px | 26px | Lead paragraphs |
| `text-lg` | 20px | 28px | Card titles |
| `text-xl` | 24px | 32px | Section headings |
| `text-2xl` | 30px | 36px | Page titles |
| `text-3xl` | 36px | 42px | Stat values, sub-hero |
| `text-4xl` → `6xl` | 48 / 60 / 72px | 1.05 | Marketing H2 → hero |

### 3.3 Font-loading strategy

- Loads from Google Fonts with `preconnect` to `fonts.googleapis.com` + `fonts.gstatic.com` (`crossorigin`) and `display=swap`, so text paints immediately in a fallback and swaps on load (no FOIT / layout shift).
- Only used weights are requested (`Space Grotesk 500;600;700`, `Manrope 400;500;600;700;800`).
- Fallback `ui-sans-serif, system-ui, sans-serif` keeps layout stable pre-load.
- **Future:** self-host woff2 subsets + `font-size-adjust` for tighter CLS; current approach is already non-blocking.

---

## 4. Spacing, grid, breakpoints, containers

### 4.1 Spacing & layout tokens

| Token | Value | Use |
|---|---|---|
| `--spacing-gutter-mobile` / `-desktop` | `1.25rem` / `2.25rem` | Page gutter < sm / ≥ lg |
| `--width-sidebar` | `16rem` | Dashboard sidebar |
| `--width-content-max` | `1440px` | Dashboard content cap |
| `--width-prose` | `68ch` | Long-form measure |
| `--height-control-sm` / `-` / `-lg` | `36 / 44 / 48px` | Controls; **44px = default touch target** |
| `--height-header-desktop` / `-mobile` | `4.5rem` / `3.5rem` | Topbar |

Rhythm: section gaps `space-y-6`, card padding `p-5 sm:p-6`, grid gaps `gap-4`/`gap-6`.

### 4.2 Breakpoints (Tailwind min-width, mobile-first)

| Prefix | Width | Apply |
|---|---|---|
| `sm` | 640px | 1 → multi column, hide mobile-only |
| `md` | 768px | Public nav + search visible |
| `lg` | 1024px | **Sidebar appears**, desktop table, auth split |
| `xl` | 1280px | Wider marketing containers |

### 4.3 Container rules

- **Public / marketing:** `max-w-6xl`, `px-5 sm:px-8`.
- **Auth:** centered `max-w-sm` form; brand panel fills left `45%` at `lg`.
- **Dashboard:** content in `max-width: var(--width-content-max)`, `mx-auto`, gutters `px-4 sm:px-6 lg:px-9`, padding `py-6 lg:py-8`.
- Text blocks capped at `max-w-prose` / `max-w-xl`.

---

## 5. Elevation, radius, z-index

**Shadows:** `shadow-hairline` (barely-there) · `shadow-card` (default) · `shadow-raised` (hover) · `shadow-overlay` (menus, dialogs, toasts) · `shadow-glow` (champagne highlight).

**Radius:** `xs`→`3xl` (4→24px). Inputs/buttons `rounded-xl`, cards `rounded-2xl`, pills `rounded-full`, chips `rounded-lg`.

---

## 6. Component library

All components live in `client/src/components/common/` and are token-driven. Each has a stable export.

### 6.1 Buttons — `Button.jsx`

`<Button variant size loading disabled />`

| Variant | Look | Use |
|---|---|---|
| `primary` *(default)* | Ink fill, inverse text | Primary operational CTA |
| `brand` | Champagne fill, ink text | Marketing / highlighted accent |
| `secondary` | Sand fill | Secondary action |
| `outline` | Transparent + strong hairline | Tertiary, on-dark |
| `text` | Ghost | Inline / low-emphasis |
| `destructive` | Rejected-red fill | Irreversible actions |
| `inverse` | Ink-inverse fill | On dark surfaces |

Sizes: `sm` (36px) · `md` (44px) · `lg` (48px) · `icon` · `icon-sm`.
**States:** default → hover (darken/tint) → active (press `translate-y-0.5`) → focus-visible (champagne ring) → disabled (45% opacity, pointer-events none) → loading (spinner, `aria-busy`).

### 6.2 Form controls — `Field.jsx`

Exports: `Field` (label/hint/error wrapper), `Input`, `Textarea`, `Select`, `Checkbox`, `Switch`.
- Shared `controlBase`: raised bg, hairline border, champagne focus ring, sunken + muted when disabled/read-only.
- `Select` has a custom chevron (inline SVG), `appearance-none`.
- `invalid` → rejected border + ring + `aria-invalid`.
- `Checkbox` / `Switch` use champagne when checked; `Switch` is a `role="switch"` with `aria-checked`.
- **States:** default, hover, focus, filled, invalid, disabled, read-only, placeholder.

### 6.3 Status — `Badge.jsx`

`<Badge tone size dot />` — tones: `approved` `pending` `rejected` `info` `neutral` `accent`. Sizes `sm`/`md`. Dot + label, full-pill.

### 6.4 Surfaces — `Card.jsx`

`Card` variants: `default` (raised) · `sunken` · `inverse` (dark) · `interactive` (hover lift + champagne border). Exports `Card`, `CardHeader`, `CardFooter`. `as` lets it render as a link/article.

### 6.5 Data — `Table.jsx`, `Pagination.jsx`, `FilterBar.jsx`

- **Table:** `columns` (`{key, header, render?, align?, cellClass?}`) + `rows` + `loading` + `empty`. Desktop `≥md` renders a real table with a sunken header row and hover; **`<md` collapses to stacked definition-list cards** — intentional mobile, not a squeezed table. Supports `onRowClick`.
- **Pagination:** reads `page`/`totalItems`/`limit`, shows "Showing X–Y of Z", windowed page numbers with ellipsis, prev/next disabled at bounds. Hidden when one page.
- **FilterBar:** search input + any number of `Select` filters + extra children + a "Clear (n)" reset when filters are active. Stacks vertically on mobile, wraps on desktop.

### 6.6 Overlays — `Dialog.jsx`, `Tooltip.jsx`, `Toaster.jsx`

- **Dialog:** portal to `body`, backdrop scrim, Escape + backdrop click close, **focus trap + restore**, scroll lock. Sizes `sm`/`md`/`lg`/`xl`/`full`. Header / body / footer slots.
- **Tooltip:** hover + focus reveal, `placement` top/bottom/left/right, `z-80`, ink panel. Wraps a single focusable child.
- **Toaster:** `ToastProvider` (mounted in `main.jsx`) + `useToast()` → `toast.success/error/info/dismiss`. Portaled bottom-right stack, auto-dismiss, `role="status"`/`alert`, slide-in.

### 6.7 Navigation atoms — `Breadcrumbs.jsx`, `Tabs.jsx`, `Avatar.jsx`, `PageHeader.jsx`

- **Breadcrumbs:** `items` `[{label, to}]`; last is `aria-current="page"`, chevron separators, home icon on first.
- **Tabs:** `role="tablist"` segmented control with counts, active pill.
- **Avatar:** initials on champagne, optional `src`; `AvatarGroup` with `+n` overflow.
- **PageHeader:** breadcrumbs → title + subtitle → actions. The standard operational masthead; keeps hierarchy consistent across roles.

### 6.8 Async states — `AsyncState.jsx`

Exports `Skeleton`, `SkeletonText`, `SkeletonCard` (shimmer), `LoadingState` (spinner), `ErrorState` (icon + retry), `EmptyState` (icon + optional action), `SuccessState` (banner or panel).

---

## 7. Status indicators & the five states

Every data view must handle all of these, driven by the same tokens:

| State | Component | Treatment |
|---|---|---|
| **Loading** | `LoadingState` / `Skeleton*` | Champagne spinner or shimmer skeleton; never a blank flash |
| **Empty** | `EmptyState` | Neutral icon in sunken circle, title, description, optional CTA |
| **Error** | `ErrorState` | Rejected icon, message, "Try again" retry |
| **Success** | `SuccessState` / toast | Approved banner or `toast.success` |
| **Disabled** | Button/inputs | 45% opacity, sunken bg, `cursor-not-allowed`, `pointer-events-none` on buttons |

Status mapping for the domain: event `draft→neutral, published→approved, cancelled→rejected, completed→info`; application/organizer `pending→pending, approved→approved, rejected/suspended→rejected`; feedback `open→pending, in_progress→info, resolved→approved`.

---

## 8. Motion principles

- **Duration:** fast `120ms` (hover/color) · base `180ms` (menus, scale) · slow `280ms` (drawers, toasts, entrances) · slower `420ms`.
- **Easing:** `--ease-standard` (`cubic-bezier(.2,0,0,1)`) for most; `--ease-decelerate` for entrances; `--ease-emphasized` (slight overshoot) for scale-ins.
- **Named animations (tokens):** `animate-fade-in`, `animate-fade-in-up`, `animate-scale-in`, `animate-slide-in-right`, `animate-shimmer`, `animate-pulse-soft`.
- **Principles:** motion signals state change, never decorates continuously. Entrances move ≤12px and settle. Hover lifts are subtle (`-translate-y-1`). No parallax or autoplay in operational UI; the marketing hero uses a single staggered entrance.
- **Reduced motion:** a global `prefers-reduced-motion: reduce` block collapses all animation/transition durations to `0.01ms` and stops infinite loops — every animated component inherits this automatically.

---

## 9. Navigation & layouts

### 9.1 The three layout archetypes

1. **Public / marketing** — `PublicHeader` + page + `PublicFooter`. Dark cinematic identity (`surface-inverse`), champagne accents, expressive hero. `PublicHeader` is sticky, translucent, with a mobile hamburger drawer.
2. **Authentication** — `AuthLayout` (`layouts/AuthLayout.jsx`). Split-screen: decorative dark brand panel (left, `lg` only) + light form panel (right, `max-w-sm`). Reused by Login/Register/Forgot/Reset.
3. **Dashboard / operational** — `DashboardLayout` (`layouts/DashboardLayout.jsx`): dark Sidebar (`lg`+) + light Topbar + token-capped content well. Used by all four roles.

### 9.2 Sidebar

- Dark `ink-900` chrome with the light logo lockup and a champagne overline ("{Role} workspace").
- Nav items: inactive = inverse/70 text; **active = champagne fill with ink text** (the one bold brand moment in the operational shell). Focus-visible ring on every item.
- `<lg` it becomes a slide-in drawer over a scrim (`translate-x` transition), with a close button and `onNavigate` auto-close.

### 9.3 Topbar

- Sticky, blurred `surface-base`, `3.5rem` mobile / `4.5rem` desktop.
- Left: mobile menu button + page title. Right: search (≥md), notifications (unread **count badge**), account menu (Avatar + name/role → dropdown with Settings + Sign out).

### 9.4 Breadcrumbs & hierarchy

`PageHeader` renders `Breadcrumbs` above the title so every operational page shows `Home/Role → … → Current`. The Sidebar highlights the section, the Topbar shows the leaf — hierarchy stays consistent across all roles.

### 9.5 Mobile navigation

Sidebar → drawer; Topbar keeps menu + title + notifications + avatar; public nav → hamburger drawer; filters stack; tables → cards. Designed specifically per the wireframes below.

---

## 10. Wireframes

Legend: `[…]` content block · `▮` filled ink · `▯` champagne/outline · `···` scroll/ellipsis.
Roles share one dashboard skeleton; only the sidebar items, page title and content modules change.

### 10.1 Public — Landing (desktop ≥lg)

```
┌──────────────────────────────────────────────────────────────────────┐
│ [light logo]   Browse events  Exhibitors  About   [Sign in][Create account] │ ← sticky translucent dark
├──────────────────────────────────────────────────────────────────────┤
│ ···champagne radial-glow background···                                              │
│                 EVENTS · EXHIBITIONS · BEYOND (champagne, tracked)                 │
│                Where events find their [audience] (champagne)                       │
│                 One platform for organizers… (inverse/70)                           │
│                 [ ▸Create an account ]   [ ▸Browse events ]                          │
│                 4 roles        End to end       Real time                            │
├──────────────────────────────────────────────────────────────────────┤
│  [badge: Built for every role]   A workspace for each side of the stage             │
│   ┌Organizer┐ ┌Exhibitor┐ ┌Attendee┐ ┌Admin┐   (4 dark cards, hover-lift)          │
├──────────────────────────────────────────────────────────────────────┤
│  [badge: Now booking]  Happening soon                      View all → │
│   ┌event┐ ┌event┐ ┌event┐  (category chip, title, date, venue)                      │
├──────────────────────────────────────────────────────────────────────┤
│   ╔═══════ champagne-gradient CTA panel ═══════╗                                        │
│   ║      Ready for your encore?                ║                                        │
│   ║   [ ▸Get started free ]  [ ▸Learn more ]   ║                                        │
│   ╚════════════════════════════════════════════╝                                        │
├──────────────────────────────────────────────────────────────────────┤
│  [light logo]  Explore / Company / Legal    © 2026 Encore            │ ← dark footer
└──────────────────────────────────────────────────────────────────────┘
```

**Tablet (md):** pillars + events 2-col. **Mobile (<md):** hamburger nav; hero steps to `text-4xl`; all sections single-column; CTA buttons full-width.

### 10.2 Authentication (desktop ≥lg) — AuthLayout

```
┌──────────────────────┬────────────────────────────────────────────┐
│ DARK brand panel     │        LIGHT form panel (max-w-sm)          │
│ [light logo]         │                                             │
│ Ready for your       │   Welcome back                              │
│ [encore?]            │   Sign in to your Encore workspace.         │
│ ✦ One workspace…     │   ┌──────────────────────────────────┐      │
│ ✦ Real-time…         │   │ Email                            │      │
│ ✦ A single audit…    │   └──────────────────────────────────┘      │
│                      │   ┌────────────────────────┐  Forgot?       │
│ © 2026 Encore        │   │ Password               │                │
│                      │   └────────────────────────┘                │
│                      │   [ ▸Sign in (full width) ]                  │
│                      │   Don't have an account? Create one          │
└──────────────────────┴────────────────────────────────────────────┘
```

**<lg:** brand panel hidden; light panel centered with compact logo; full-width controls.

### 10.3 Dashboard skeleton (all roles, desktop ≥lg)

```
┌────────────┬──────────────────────────────────────────────────────────┐
│ ▮ [logo]   │ [☰<lg]  Page Title          🔍Search  🔔•  (AV)▾          │ ← Topbar (blurred)
│ ROLE       ├────────────────────────────────────────────────────────── │
│  WORKSPACE │                                                            │
│ ▮ Overview │  Breadcrumbs: Home / Role / Current                        │
│   Users    │  Page title                      subtitle        [actions]│
│   Events   │                                                            │
│   …        │  ┌KPI─┐ ┌KPI─┐ ┌KPI─┐ ┌KPI─┐        (StatCards row)     │
│  (active = │                                                            │
│  champagne)│  [ search ▭   select ▾   select ▾        Clear (n) ]       │
│            │  ┌─────────────────────────────────────────────────────┐  │
│            │  │  header row (sunken)                                 │  │
│            │  │  ▸ row  ▸ row  ▸ row  …                        hover  │  │
│            │  └─────────────────────────────────────────────────────┘  │
│            │  Showing 1–10 of 42              ‹ 1 2 3 … 5 ›            │
└────────────┴──────────────────────────────────────────────────────────┘
```

**Tablet (md):** sidebar hidden → drawer; StatCards 2-up; content single column.
**Mobile (<lg):** Topbar = menu + title + bell + avatar; StatCards stack; **Table → stacked cards**; FilterBar stacks search over filters; Pagination wraps. Everything is designed for thumb reach — not a squeezed desktop.

### 10.4 Admin

- **Overview:** StatCards (Platform users / Active organizers / Published events / Pending approvals) + 2-col "Recent activity" (avatar rows) and "Organizer approvals" (avatar + Pending badge).
- **Users:** `PageHeader(Admin → Users)` + FilterBar (search + role) + Table (Name+avatar / Email / Role / Joined / Status / Suspend–Reactivate with tooltip) + Pagination + toasts. Mobile → stacked cards.
- Other admin pages (Organizers, Events, Categories, Exhibitors, Applications, Booths, Schedule, Feedback, Analytics, Audit Logs, Settings) reuse this skeleton with the matching list/table module.

### 10.5 Organizer

- **Overview:** StatCards (Events / Pending applications / Booths / Registrations) + upcoming-event cards + recent applications.
- **List pages** (My Events, Applications, Exhibitor Management, Booths, Schedule, Sessions, Registrations, Announcements, Analytics) = PageHeader + EventPicker/FilterBar + Table or Cards. **Create Event** = PageHeader + multi-section form Card with Save draft / Publish.
- Mobile: drawer nav; cards stack; forms single-column.

### 10.6 Exhibitor

- **Overview:** StatCards (Applications / Approved booths / Documents / Unread messages) + application-status cards.
- **List pages** (Company Profile, Discover, Applications, Booth Selection, My Booths, Documents, Messages) = PageHeader + filter + cards/table. Booth Selection embeds `FloorMap` with Badge legend.
- Mobile: drawer nav; FloorMap scrolls horizontally; cards stack.

### 10.7 Attendee

- **Overview:** StatCardRow (Upcoming / Registered sessions / Saved / Notifications) + "My upcoming sessions" timeline card.
- **List pages** (Discover, Registrations, My Schedule, Saved, Browse Schedule, Exhibitors, Venue) = PageHeader + search/filter + event/session cards (date chip, title, venue). Venue = FloorMap + legend.
- Mobile: cards single-column; schedule timeline scrolls; primary actions full-width.

---

## 11. Representative screens (built) & rollout plan

**Built to a finished, reviewed standard (the "small set" — not all 50 pages):**
1. Public **Landing** — cinematic dark/champagne marketing.
2. **Login** — `AuthLayout` split-screen.
3. Admin **Overview** — dashboard skeleton + StatCards + activity/approvals.
4. Admin **Users** — Table + FilterBar + Pagination + Tooltip + toasts + all five states.

These four demonstrate every archetype and component; they are the reference for extending the rest.

**Rollout (Phase 3+):**
- Replace per-page hand-rolled headers with `PageHeader` + `Breadcrumbs`.
- Replace hand-rolled tables/lists with `Table` + `FilterBar` + `Pagination`.
- Adopt `Dialog` for confirms, `useToast()` for feedback, `Tabs` for segmented views.
- Swap `LoadingState`-only views for `Skeleton*` where the layout is known.
- Migrate any stray hard-coded hex to tokens.

**Acceptance check:**
- ✅ Every component uses design tokens.
- ✅ All core components have interaction states (hover / focus / active / disabled / loading / invalid).
- ✅ Navigation + hierarchy consistent across roles (Sidebar + Topbar + PageHeader/Breadcrumbs).
- ✅ Mobile layouts intentionally designed (table → cards, drawer nav, stacked filters).



