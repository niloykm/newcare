# NewCare — DESIGN_SPEC.md

**Aesthetic:** "Clinical Clarity" — One Medical × Apple Health × Aesop. Calm, high-trust, human healthcare concierge. Strictly distinct from generic SaaS templates: **zero AI-slop neon gradients, zero drop-shadow bloat, zero `backdrop-blur` overuse.** 1px hairlines, matte surfaces, botanical dark, editorial whitespace.

---

## 1. Stack & Location Context (read-only audit findings)

| Item | Current state | Spec target |
|---|---|---|
| Framework | Next.js 16.2.10, React 19.2.4, Tailwind v4 | Keep; add `next/font/google` Fraunces + Plus Jakarta Sans |
| Animation | `framer-motion` ^12.42.2 | Keep for layout/pill glides; add `lenis` for scroll |
| State | Zustand (`store/useStore.ts`) | Keep |
| Theme toggle | `components/ThemeProvider.tsx` — context + `localStorage` key `newcare-theme`, sets `data-theme` on `<html>`, default `light`, `MotionConfig reducedMotion="user"` | Keep mechanism; swap token values to spec below; add `useInView` viewport-top failsafe |
| Care Cost Estimator | `components/CareEstimatorWidget.tsx`, mounted at `/#estimator` on Home (`app/page.tsx`) | Keep location; upgrade to live rolling price + tactile segmented controls |
| Specialist slot booking | `components/MultiStepBooking.tsx` (3-step) + `components/DoctorCard.tsx` slot pills → `/doctors/[id]?slot=`; state in `store/useStore.ts` | Keep logic; re-frame cards + selectable slot pills + bottom-sheet drawer on mobile |
| API URL | `NEXT_PUBLIC_API_URL="https://newcarebackend.vercel.app"` | Keep; backend missing `DATABASE_URL`, `JWT_SECRET`, `CLOUDINARY_*` env vars |
| Broken route | `/appointment/[docId]` — directory exists, no `page.tsx` | Remove or implement |

---

## 2. Dual-Theme Tokens

Light is the default (`:root`). Dark is `[data-theme="dark"]` — named **Botanical Obsidian**. No neon, no gradients, no backdrop-blur.

### Light (`:root`) — default

| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#F6F7F4` | Page background (60% dominant surface) |
| `--bg-surface` | `#FFFFFF` | Cards, sheets, dialogs, inputs |
| `--bg-subtle` | `#EBF0EE` | Hover states, dividers, muted fills |
| `--ink-primary` | `#0F2922` | Headlines, body copy |
| `--ink-secondary` | `#3E5650` | Secondary text, captions |
| `--ink-muted` | `#5F756F` | Placeholder text, helper text |
| `--border-hairline` | `#D6E0DC` | 1px card/input borders, rules |
| `--accent` | `#0F6B5E` | Primary buttons, active pills, links |
| `--accent-warm` | `#C46D4E` | Warm accent, secondary actions |

### Dark (`[data-theme="dark"]`) — Botanical Obsidian

| Token | Value | Role |
|---|---|---|
| `--bg-canvas` | `#0A110F` | Page background |
| `--bg-surface` | `#111B18` | Cards, sheets, dialogs, inputs |
| `--bg-subtle` | `#182622` | Hover states, dividers, muted fills |
| `--ink-primary` | `#ECF2F0` | Headlines, body copy |
| `--ink-secondary` | `#A9BDB7` | Secondary text, captions |
| `--ink-muted` | `#7C948D` | Placeholder text, helper text |
| `--border-hairline` | `#21342E` | 1px card/input borders, rules |
| `--accent` | `#2DD4BF` | Primary buttons, active pills, links |
| `--accent-warm` | `#E08B6C` | Warm accent, secondary actions |

### Derived semantics (both themes)

| Token | Derivation | Role |
|---|---|---|
| `--accent-hover` | darker shade of `--accent` | Button hover |
| `--success` | `#15803d` light / `#4ade80` dark | Confirmation states |
| `--danger` | `#b91c1c` light / `#f87171` dark | Destructive actions |
| `--shadow-xs` | `0 1px 2px` soft | Card elevation (minimal, no drop-shadow bloat) |

**Usage rule:** Every color in the UI must reference a token. No hardcoded `slate-*/teal-*/emerald-*` classes in redesigned components. Border-radius: `6px` default, `8px` cards, `9999px` pills.

---

## 3. Typography (`next/font/google`)

| Face | Source | Usage |
|---|---|---|
| **Fraunces** (optical serif display) | `next/font/google` | H1, H2 display headings; editorial pull-quotes |
| **Plus Jakarta Sans** | `next/font/google` | Body text, UI labels, buttons, navigation |
| **JetBrains Mono** | `next/font/google` | `tabular-nums` only — prices, hours, slot times, booking IDs, confirmation codes |

- Load Fraunces with `adjustFontFallback` and `variable: --font-display`.
- Load Plus Jakarta Sans as `variable: --font-body`.
- Load JetBrains Mono as `variable: --font-mono`; apply `.tabular-nums` via `font-feature-settings: "tnum"` on price/time displays.
- Body line-height: `1.55`–`1.65`; headings `1.1`–`1.25`.

---

## 4. Key Layout Upgrades

### 4.1 Hero — Calm editorial split
- **Left (content):** Warm Fraunces H1 headline, Plus Jakarta Sans subhead, two actions (`View Care Rates` primary, `Browse Specialists` secondary), 3–4 verified-trust bullet items.
- **Right (elevated):** Care Cost Estimator card — live rolling price display, tactile segmented controls (shift length / frequency), service-area select.
- Split ratio ~55/45 on desktop; single column stacked on mobile. No hero image bloat; rely on typography + hairlines.

### 4.2 Services — Interactive 2-part clinical rate showcase
Replace the 6 repetitive identical cards with:
1. **Selectable care tier index** — clean vertical list of care tiers (Skilled Nursing, Elderly & Dementia, Post-Surgical, Pediatric, Live-In/Respite, Physician Consult). Each tier shows category, rate, clinicians; selecting one highlights with a 1px `--accent` border and syncs into the Care Cost Estimator on click.
2. **Detailed active care breakdown** — adjacent panel showing the selected tier's full description, protocols, shift options, and live weekly total that feeds the estimator.

Clicking a tier calls the same handler as the current "Estimate This Care" button (`setSelectedServiceId` + scroll to estimator).

### 4.3 Clinical Process & Governance — Asymmetric 2-column editorial flow
- **Left column:** Scroll-drawn 3-step clinical intake spine:
  - `01 RN Clinical Intake` — Same-day review
  - `02 Credentialed Clinician Match` — Interview before start
  - `03 Supervised Care & Charting` — Ongoing RN oversight
  Each step numbered (`tabular-nums` JetBrains Mono), title in Fraunces/Plus Jakarta Sans, description body.
- **Right column:** Clean 1px-ruled Vetting & Governance ledger — vertical list of vetting standards (NYS license check, background screening, skills audit, W-2 bonded, 24/7 RN escalation), each a hairline-ruled row with label + detail. Link to `/about` for full standards.

### 4.4 Specialists — Refined board-certified cards
- **Framing:** Clean `4:5` portrait aspect or rounded-square editorial framing for clinician avatars (no heavy shadows, `object-cover object-top`).
- **Selectable time-slot pills:** Each card shows 2–3 interactive slot pills (e.g. `10:00 AM`, `02:00 PM`, `04:30 PM`) with live selection state (`--accent` fill when pressed).
- **Direct booking drawer/modal:** Clicking a slot or "Book Visit" opens a bottom-sheet (mobile) or dialog (desktop) booking form — same 3-step flow as `MultiStepBooking`, no full page navigation required for the quick path.

### 4.5 Mobile (`360px`–`430px`)
- Tap targets `>= 44px` on every interactive element (buttons, pills, links, inputs).
- Swipeable specialist/service strip OR clean accordion for service tiers.
- Native-feel **bottom-sheet booking drawer** (`y: 100% → 0%`) and **bottom nav drawer** on mobile.
- Bottom nav bar for core actions: Home, Services/Estimator, Specialists, Book Care, Portals.
- `viewport-top failsafe`: reveal animations attach `useInView` with `amount: "some"` on unclipped wrappers so cards never stay trapped at `opacity: 0`.

---

## 5. Files to create / modify (spec roadmap, not yet implemented)

- `frontend/src/lib/tokens.ts` — CSS variable token map (light + dark).
- `frontend/src/app/layout.tsx` — swap fonts to Fraunces + Plus Jakarta Sans + JetBrains Mono; remove `backdrop-blur` from navbar/dialog; add `lenis` scroll wrapper.
- `frontend/src/components/ThemeProvider.tsx` — keep mechanism; apply new tokens; add `useInView` viewport-top failsafe export.
- `frontend/src/app/page.tsx` — Hero split + upgraded Services 2-part showcase + Clinical Process spine + Vetting ledger.
- `frontend/src/components/CareEstimatorWidget.tsx` — rolling `tabular-nums` price, segmented controls.
- `frontend/src/components/DoctorCard.tsx` — 4:5/rounded-square framing, selectable slot pills, booking drawer trigger.
- `frontend/src/components/MultiStepBooking.tsx` — bottom-sheet drawer variant for mobile.
