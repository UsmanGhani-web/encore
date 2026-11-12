You are building the public-facing Home page for "Encore", a premium event management platform. The current design is too generic. Your task is to transform it into a stunning, modern, premium experience using the installed Vengeance UI components and the design skills available (Taste, Impeccable, UI/UX Pro Max, 21st.dev).

**Design Direction (Taste Dials):**
- DESIGN_VARIANCE: 7 (asymmetric, editorial, not centered-everything)
- MOTION_INTENSITY: 8 (cinematic scroll reveals, but not janky)
- VISUAL_DENSITY: 4 (airy, gallery-like, premium whitespace)

**Anti-Slop Rules (Non-negotiable):**
- NO generic purple gradients. Use the existing Encore palette: dark charcoal (#070D14), deep teal, bronze/gold (#E5DAC8) accents.
- NO "delve", "tapestry", "testament", "seamless", "robust" in copy. Write like a human event curator, not a SaaS landing page.
- NO centered hero with text on left and image on right. Make it editorial: large typography breaking the grid, masked reveals.
- Every animation must respect `prefers-reduced-motion`.

**Page Sections & Components:**

1. **Hero Section (Full Reveal — MotionSites "Wild Pill" style)**
   - Use `FlipText` from Vengeance UI for the main heading: "Where events find their encore." Animate character-by-character with a slight stagger.
   - Background: A subtle, slow-moving radial gradient (not purple) using the existing dark teal/charcoal palette. Add a grain overlay for texture.
   - Below the heading, a `MaskedAvatars` row showing 5 attendee avatars with text "Join 1,200+ event professionals".
   - CTA button: Magnetic hover effect (implement via framer-motion, already in project). On hover, the button should slightly scale and the arrow icon should slide right.
   - **Scroll reveal:** As user scrolls down, the hero text should scale down slightly (0.95x) and fade, giving depth. Use `useScroll` from framer-motion.

2. **Live Tickets Counter (Animated Number)**
   - Place a floating pill card overlapping the hero bottom edge (asymmetric, breaking the section boundary).
   - Use `AnimatedNumber` from Vengeance UI for "Tickets Claimed This Week" — animate from 0 to 2,847 on viewport enter.
   - Label: "Passes claimed this week" (small, uppercase, tracking-wide).

3. **Upcoming Events Gallery (Image Trail)**
   - Replace the current event grid with an interactive `ImageTrail` component from Vengeance UI.
   - Each trail image should be an event cover photo. On hover, the image should slightly scale and a label appears with the event name.
   - Use the existing `displayEvents` array as data source. Pass event cover images and titles.
   - **Important:** Only activate the trail on desktop (pointer: fine). On mobile, fall back to a simple 2-column grid.

4. **Featured Events Showcase (3D Books Showcase)**
   - Use `BooksShowcase` from Vengeance UI for the "Signature Venues" section.
   - Map each venue to a "book" object: `title` = venue name, `author` = city, `desc` = capacity/area, `spineBg` = the dark teal color, `spineInk` = the bronze accent.
   - On book click, the detail panel should show venue details with a CTA "Take 3D Tour" linking to `/venue`.
   - This gives a tactile, premium feel to venue browsing.

5. **Testimonials (Masked Avatars)**
   - Replace the current testimonial grid with a horizontal row of `MaskedAvatars`.
   - Each avatar represents a testimonial author. On hover, the avatar scales up and a tooltip shows the quote (implement tooltip with framer-motion, not a library).
   - Use the existing `reviews` data. Avatar images from `review.avatar`.

6. **Global Share Modal (Share Sheet)**
   - Add a fixed floating "Share" button (bottom-right, above BackToTop) using the bronze accent.
   - On click, open `ShareSheet` from Vengeance UI with the current page URL.
   - The ShareSheet should match the dark theme (pass `theme="dark"`).

**Technical Constraints:**
- The project already has framer-motion, Tailwind, and the Vengeance UI components installed.
- Do NOT introduce new animation libraries (no GSAP, no Three.js unless BooksShowcase requires it — it does, but it's bundled).
- All new components must be lazy-loaded or at least code-split if they add significant bundle weight.
- Preserve all existing functionality: registration, payment modal, bookmarks, etc.
- Use `will-change: transform` only where needed (hero, trail cursor) and remove after animation.

**Output:**
Provide the full updated `Home.jsx` file. Do not use placeholder comments. Write production-ready code.