 Color Palette & Design System (Images 3, 4, 13)
Analysis: Image 3 aur 13 mein Deep Teal, Soft Ivory, Charcoal Grey, aur Bronze/Gold accent ka brutal combination hai. Image 4 mein muted/earth-tone palette hai jo premium feel deta hai.
Integration: Aapke project mein pehle se teal aur gold hai, lekin hum isko Glassmorphism (frosted glass) aur Soft 3D (Neumorphism) ke saath upgrade karenge.

📊 2. Premium Dashboard Layout (Image 2)
Analysis: Image 2 ek ultra-premium wallet dashboard hai. Isme 3D glossy credit card, floating glass panels, rounded bar charts, aur quick transactions (avatars) hain.
Integration: Aapke Organizer aur Admin dashboards ko is tarah redesign karenge. 3D cards use karenge event passes ke liye.

⚙️ 3. Advanced UI Components (Images 1, 5, 6, 7, 8, 9, 10, 11, 12)
Image 1 & 8: Search bars with glowing/glass backgrounds.

Image 5: Countdown Timer (Event start hone ka). Isme circular progress rings (glowing cyan) hain.

Image 6: Shopping Cart / Ticket Cart. Quantity stepper, custom purple/blue gradient buttons.

Image 7 & 9 & 10: Interactive Checkout Animation. Ek 3D VISA card jo processing ke waqt glow karta hai aur success par tick mark aata hai (Framer Motion ke liye perfect).

Image 11: Floating Action Menu (FAB). Radial spread animation (icons circle mein phailte hain).

Image 12: Custom Cinematic Fonts (Daltha / Equinox style). Headings ke liye futuristic look.

🚀 MASTER PROMPT (Isko Antigravity mein Paste Karein)
Ye prompt Antigravity ko force karega ke wo installed skills (design-taste, impeccable, 21st-dev) use karke in images ka exact premium feel laaye.

Copy this text:

text
Act as a Senior UI/UX Designer and Frontend Architect. We are upgrading the "Encore" event platform. Use the design-taste skill (VARIANCE: 8, MOTION: 8, DENSITY: 4) and impeccable anti-slop rules. 

We need to implement several premium components based on a specific set of design references (Deep Teal, Soft Ivory, Charcoal, Bronze/Gold palette). Use Framer Motion for all animations and Tailwind CSS.

Please implement the following components step-by-step:

### 1. Premium Event Pass Card (3D Glassmorphism)
- Create an `EventPassCard.jsx` component. It should look like a premium 3D credit card (inspired by Image 2).
- **Style:** Deep teal and charcoal background, soft glowing edges, subtle noise texture. 
- **Content:** Event name, attendee name, QR code placeholder, and a floating gold (Bronze) chip icon.
- **Animation:** On hover, the card should tilt in 3D space (using framer-motion `useMotionValue` and `useTransform`).

### 2. Glowing Countdown Timer (Image 5)
- Create a `PremiumCountdown.jsx` component.
- **Style:** 4 glass-morphic circular rings (Days, Hours, Minutes, Seconds) with a glowing cyan/teal stroke (using `stroke-dasharray` and `framer-motion` for the countdown progress).
- **Typography:** Large, bold, tabular-nums.
- **Behavior:** Add a "Time is ticking... Don't miss out!" pulsing text at the bottom.

### 3. Interactive Checkout Animation (Images 7 & 9)
- Upgrade the existing `PaymentModal.jsx` or checkout flow.
- **Style:** A 3D floating VISA card on the left, checkout form on the right.
- **Animation:** When the user clicks "Pay", the 3D card should pulse with a glowing neon aura (green for success, red for error) and then flip or slide out. Use `AnimatePresence` and framer-motion variants to transition from "Form" -> "Processing (Loading spinner)" -> "Success (Green checkmark)".

### 4. Floating Action Menu (FAB) (Image 11)
- Create a `FloatingMenu.jsx` component.
- **Style:** A central glowing button with an "X" icon. On click, 5 smaller circular buttons (Home, User, Bell, Settings, Search) should fan out in a semi-circle using spring animations.

### 5. Premium Cart / Ticket Selector (Image 6)
- Upgrade the ticket tier selection.
- **Style:** Rounded white/glass containers, a custom quantity stepper (- 1 +) with a soft shadow, and a big glowing "Proceed to Checkout" button at the bottom. 

### 6. Dashboard Overview Redesign (Image 2)
- Update `AdminOverview.jsx` and `OrganizerOverview.jsx`.
- **Style:** 
  - Use `Recharts` or `Chart.js` for the bar chart, but make the bars look like soft, rounded 3D pills (Deep Teal and Gold gradient).
  - Add a "Quick Transactions" section using `MaskedAvatars` (already installed) for recent attendees.
  - Make the main stats cards look like floating glass panels with soft shadows.

**Technical Rules:**
- Use the exact colors: Deep Teal `#0F4C5C`, Soft Ivory `#FDFBF7`, Charcoal `#1E1E24`, Bronze `#DF9638`.
- Use `text-balance` for all headings.
- Ensure all interactive elements have a `focus-visible` ring for accessibility.
- Add `prefers-reduced-motion` guard for all framer-motion animations.

Generate the code for these components one by one. Start with the `EventPassCard` and `PremiumCountdown`.
🛠️ Kya Kya Install Karna Padega? (Dependencies)
In sab ko smooth chalane ke liye, aapko client folder mein kuch packages install karne honge (agar pehle se nahi hain). Terminal mein run karein:

bash
cd client
npm install framer-motion lucide-react recharts clsx tailwind-merge
(Note: framer-motion aapke paas pehle se ho sakta hai, recharts dashboard charts ke liye zaroori hai).

💡 Kaam Karne ka Tarika (Step-by-Step)
Pehle EventPassCard banwayein: Ye dashboard aur user profile dono mein kaam aayega (Image 2 wala 3D card).

Phir PremiumCountdown banwayein: Ye home page aur event details page pe lagega (Image 5).

Phir PaymentModal upgrade karein: Image 7/9 wala animation. (Dhyan rakhein, payment animation mein setTimeout use hoga, actual API integration alag se karni hai).

Sabse aakhir mein Dashboard (OrganizerOverview) redesign karein: Kyunki ismein sabse zyada CSS aur layout tweaks lagenge.

Agar Antigravity kisi component mein atak jaye, toh us specific component ka prompt alag se de dena. Ye references aapke project ko top 1% SaaS platforms jaisa premium look de denge!


