# NewCare — DESIGN_SPEC.md

**Status:** Read-only audit output — design specification only. No application code, dependencies, or configs were modified to produce this document.

**Aesthetic:** "Warm Editorial Clinical" — One Medical × Apple Health × Aesop. Calm, high-trust, human healthcare concierge. Strictly distinct from generic SaaS templates: **zero neon gradients, zero drop-shadow bloat, zero `backdrop-blur` overuse.** 1px hairlines, matte surfaces, botanical dark, editorial whitespace. **Dark mode uses eucalyptus, not neon-mint.**

---

## 0. Read-Only Audit Findings (basis for this spec)

| Area | Finding |
|---|---|
| Framework | Next.js 16.2.10, React 19.2.4, Tailwind v4 (`@tailwindcss/postcss`) |
| Fonts (already wired in `layout.tsx`) | Newsreader (`--font-display`), DM Sans (`--font-sans`), IBM Plex Mono (`--font-mono`) via `next/font/google` |
| Tokens | `frontend/src/lib/tokens.ts` + CSS variables in `frontend/src/app/globals.css` (`:root` / `[data-theme="dark"]`) |
| Theming | `data-theme` on `<html>`, `localStorage` key `newcare-theme`, server default `light`, `suppressHydrationWarning` on html/body. Inline script sets theme pre-hydration; dark-accent flash risk for returning dark users. |
| Dark accent (current) | `#2DD4BF` neon-mint — **to be replaced** with desaturated eucalyptus |
| Specialist data | Seed: `frontend/src/data/doctorsData.ts` (`FALLBACK_DOCTORS`); API: `/api/doctor/list` (best-effort, falls back to seed) |
| Portal appointments | Seed: `frontend/src/store/useStore.ts` (`INITIAL_APPOINTMENTS`), persisted to localStorage; API: `/api/user/appointments` syncs when a token exists |
| Care estimator pricing | Seed: `frontend/src/lib/careData.ts` (`CARE_SERVICES`, `SHIFT_OPTIONS`, `FREQUENCY_OPTIONS`, `SERVICE_REGIONS`); computed client-side |
| Routes | `/`, `/doctors` (+`[id]`), `/dashboard` (+patient/doctor/admin), `/about`, `/contact`, `/login`, `/my-appointments`, `/profile`; broken `/appointment/[docId]` directory has no `page.tsx` |
| Cancelled "Tomorrow" → Consultation History | `PatientDashboardView.tsx:169-170` splits `upcoming = status === "Confirmed"` vs `past = status !== "Confirmed"` (status-only, ignores `slotDate`). A cancelled future appointment leaves Upcoming and lands in History. |
| Footer typo "© 2026NewCare" | **Not present.** `Footer.tsx:177` renders `© {year} NewCare Health Services.` with a space. Location noted if it regresses. |
| Duplicates | `motion.ts`: `EASE_CLINICAL` / `CLINICAL_EASE` alias; `doctorsData.ts`: parallel fields (`specialty`/`speciality`, `experienceYears`/`experience`, `consultationFee`/`fees`, `reviewsCount`/`reviewCount`, `avatarUrl`/`image`); `CareEstimatorWidget.tsx` re-exports `CARE_SERVICES` |
| Animation/icon libs | `motion` ^15.0.3, `lenis` ^1.3.32, `lucide-react` ^1.23.0, `@radix-ui/react-dialog/select/tabs` |

---

## 1. OKLCH Dual-Theme Token System — "Warm Editorial Clinical"

Palette: **alabaster** (warm off-white canvas), **eucalyptus** (desaturated green accent — replaces neon-mint), **warm charcoal** (ink). All values are OKLCH. Every UI color must reference a token; no hardcoded `slate-*/teal-*/emerald-*` classes in redesigned components.

Border-radius: `6px` default, `8px` cards, `9999px` pills. Shadow: hairline borders + minimal `0 1px 2px` elevation only (no drop-shadow bloat).

### Light (`:root`) — default

| Token | OKLCH | Role |
|---|---|---|
| `--bg-canvas` | `oklch(97% 0.004 105)` | Alabaster page background (dominant surface) |
| `--bg-surface` | `oklch(100% 0 0)` | Cards, sheets, dialogs, inputs (white) |
| `--bg-subtle` | `oklch(93% 0.006 110)` | Hover states, dividers, muted fills |
| `--ink-primary` | `oklch(20% 0.008 95)` | Warm charcoal headlines & body copy |
| `--ink-secondary` | `oklch(42% 0.006 100)` | Secondary text, captions |
| `--ink-muted` | `oklch(58% 0.005 105)` | Placeholder/helper text |
| `--border-hairline` | `oklch(88% 0.004 105)` | 1px card/input borders, rules |
| `--accent` | `oklch(60% 0.13 158)` | Eucalyptus — primary buttons, active pills, links |
| `--accent-hover` | `oklch(55% 0.15 158)` | Eucalyptus darker — button hover |
| `--accent-soft` | `oklch(90% 0.06 158)` | Eucalyptus tinted fill |
| `--accent-border` | `oklch(80% 0.09 158)` | Eucalyptus hairline border |
| `--accent-foreground` | `oklch(98% 0 0)` | Text on accent |
| `--accent-warm` | `oklch(58% 0.14 38)` | Warm clay/terracotta — secondary actions |
| `--accent-warm-soft` | `oklch(92% 0.07 38)` | Warm tinted fill |
| `--scrim` | `oklch(20% 0.005 90 / 0.55)` | Overlay scrim |
| `--success` | `oklch(68% 0.13 140)` | Confirmation states |
| `--danger` | `oklch(55% 0.18 25)` | Destructive actions |
| `--shadow-xs` | `0 1px 2px oklch(20% 0 0 / 0.04)` | Minimal card elevation |

### Dark (`[data-theme="dark"]`) — Botanical Obsidian (eucalyptus, no neon-mint)

| Token | OKLCH | Role |
|---|---|---|
| `--bg-canvas` | `oklch(17% 0.006 100)` | Page background |
| `--bg-surface` | `oklch(12% 0.008 95)` | Cards, sheets, dialogs, inputs |
| `--bg-subtle` | `oklch(19% 0.006 100)` | Hover states, dividers, muted fills |
| `--ink-primary` | `oklch(94% 0.004 105)` | Headlines, body copy |
| `--ink-secondary` | `oklch(70% 0.006 100)` | Secondary text, captions |
| `--ink-muted` | `oklch(50% 0.005 105)` | Placeholder/helper text |
| `--border-hairline` | `oklch(24% 0.006 105)` | 1px card/input borders, rules |
| `--accent` | `oklch(68% 0.12 155)` | Eucalyptus — primary buttons, active pills, links (NOT neon-mint) |
| `--accent-hover` | `oklch(63% 0.14 155)` | Eucalyptus hover |
| `--accent-soft` | `oklch(22% 0.05 155 / 0.12)` | Eucalyptus tinted fill |
| `--accent-border` | `oklch(30% 0.08 155 / 0.30)` | Eucalyptus hairline border |
| `--accent-foreground` | `oklch(10% 0.005 95)` | Text on accent |
| `--accent-warm` | `oklch(68% 0.13 35)` | Warm clay — secondary actions |
| `--accent-warm-soft` | `oklch(20% 0.06 35 / 0.14)` | Warm tinted fill |
| `--scrim` | `oklch(8% 0.005 90 / 0.72)` | Overlay scrim |
| `--success` | `oklch(75% 0.13 140)` | Confirmation states |
| `--danger` | `oklch(62% 0.18 25)` | Destructive actions |
| `--shadow-xs` | `0 1px 2px oklch(0% 0 0 / 0.32)` | Minimal card elevation |

### Derived semantics (both themes)

| Token | Derivation | Role |
|---|---|---|
| `--accent-hover` | darker shade of `--accent` | Button hover |
| `--success` | `oklch(68% 0.13 140)` light / `oklch(75% 0.13 140)` dark | Confirmation |
| `--danger` | `oklch(55% 0.18 25)` light / `oklch(62% 0.18 25)` dark | Destructive |

**Usage rule:** `accent` in dark must remain eucalyptus (green family, hue ~155–158); never `#2DD4BF`/neon-mint. `accent-warm` provides the only warm accent.

---

## 2. Typography (`next/font/google`)

Already loaded in `frontend/src/app/layout.tsx`; retain and reference via CSS variables.

| Face | Variable | Usage |
|---|---|---|
| **Newsreader** (optical serif display) | `--font-display` | H1/H2 display headings, editorial pull-quotes |
| **DM Sans** | `--font-sans` | Body text, UI labels, buttons, navigation |
| **IBM Plex Mono** | `--font-mono` | `.tabular-nums` only — prices, hours, slot times, booking IDs, confirmation codes (`font-feature-settings: "tnum"`) |

- Newsreader: `variable: --font-display`.
- DM Sans: `variable: --font-sans`.
- IBM Plex Mono: `variable: --font-mono`.
- Body line-height: `1.55`–`1.65`; headings `1.1`–`1.25`.

---

## 3. Button Archetypes

All buttons: `min-h-[44px]`, `focus-visible` outline `2px solid var(--accent)` offset `2px`, `whileTap={{ scale: 0.97 }}`, `hover:-translate-y-0.5` desktop + `active:scale-[0.97]` fallback.

| Archetype | Background | Text | Border | Use |
|---|---|---|---|---|
| **Primary** | `var(--accent)` (eucalyptus) | `var(--accent-foreground)` | transparent | Primary CTAs (Book Care, Request RN Assessment, Submit) |
| **Secondary** | `var(--bg-surface)` | `var(--ink-primary)` | `1px solid var(--border-hairline)` | Secondary actions (Contact Desk, Browse Specialists, Reset) |
| **Ghost** | transparent | `var(--accent)` | none | Tertiary links styled as buttons (View specialty, Cancel) |
| **Danger** | `var(--danger)` | `oklch(100% 0 0)` | `var(--danger)` | Cancel appointment, Sign Out |
| **Slot pill** | `var(--bg-subtle)` → `var(--accent)` active | `var(--ink-primary)` → `var(--accent-foreground)` | `1px solid var(--border-hairline)` | Selectable time-slot pills (DoctorCard, estimator) |

---

## 4. Route-by-Route Layout Specs

### / (Home) — Editorial hero + estimator + services + process spine + specialists + FAQ

- **Shell:** `bg-[var(--bg-canvas)] text-[var(--ink-primary)]`, `min-h-screen`.
- **Hero (calm editorial split, ~55/45 desktop, stacked mobile):**
  - Left: Fraunces H1, Plus Jakarta Sans subhead, two actions (`View Care Rates` primary, `Browse Specialists` secondary), 3–4 verified-trust bullet items with `Check` icons in `--accent`.
  - Right (elevated): Care Cost Estimator card — live rolling `tabular-nums` price, tactile segmented controls (shift length / frequency), service-area select. No hero image bloat.
- **Services:** Replace 6 repetitive cards with (1) selectable care-tier index (vertical list; selecting highlights with 1px `--accent` border and syncs into estimator) and (2) adjacent detailed active-care breakdown (description, protocols, shift options, live weekly total).
- **Clinical Process & Governance:** Asymmetric 2-column editorial flow.
  - Left: Scroll-drawn 3-step RN intake spine (`01 RN Clinical Intake` → `02 Credentialed Clinician Match` → `03 Supervised Care & Charting`); step numbers in JetBrains Mono `tabular-nums`.
  - Right: 1px-ruled Vetting & Governance ledger (NYS license check, background screening, skills audit, W-2 bonded, 24/7 RN escalation); link to `/about`.
- **Specialists:** Featured board-certified cards, `4:5`/rounded-square editorial avatar framing, `object-cover object-top`, no heavy shadows; 2–3 selectable slot pills per card (`--accent` fill when pressed); "Book Visit" opens bottom-sheet (mobile) / dialog (desktop) booking form.
- **FAQ:** `height: 0 → auto` accordion, `CLINICAL_EASE`.

### /doctors — Board-certified specialist directory

- Header: "Physician Network" kicker, Fraunces H1, result count in `tabular-nums`.
- Filter bar (sticky under nav): specialty select, consult-format segmented pills (`layoutId="consult-format-pill"`), "Available Today" toggle, sort select, Reset.
- Directory grid: `grid-cols-1 lg:grid-cols-2`, `DoctorCard` with selectable slot pills + `layoutId` pill glides + `whileTap` scale. Pagination with `tabular-nums` page counters.
- Empty state: card with Stethoscope icon, "Clear All Filters" primary button.
- Related specialists on `/doctors/[id]` reuse `DoctorCard`.

### /dashboard — Portals (Patient / Physician Desk / Clinic Admin)

- Tabbed role switcher: Patient Portal / Physician Desk / Clinic Admin (`layoutId="portal-tab-pill"`), `layoutId` pill glide, `whileTap` on tabs.
- **Patient view:** KPI cards (Upcoming Visits, Completed Visits, Consultation Spend, Total Records) in `tabular-nums`; Upcoming Consultations list (Confirmed only) with Digital Pass QR dialog; **Consultation History** = all non-Confirmed (Completed + Cancelled) — note the status-only categorization bug that places cancelled future appointments here.
- **Doctor view:** queue appointments, clinical notes, reschedule, cancel.
- **Admin view:** clinic administration overview.
- All cards: `bg-[var(--bg-surface)]`, 1px `--border-hairline`, `--shadow-xs`.

### /about — Clinical governance

- Header: Fraunces H1, intro paragraph, "View Care Services" + "Contact Intake Desk" actions.
- Left column: "Built for families managing real transitions of care" copy.
- Right column: Clinical Vetting Checklist card (`card card-interactive`) with `VETTING_STANDARDS` list (`Check` icons in `--accent`).
- Core Principles: 3-column grid of `card card-interactive` cards (Credential Verification, Transparent Rates & Shared Charting, Continuous RN Supervision).

### /contact — Care Coordination Desk

- Header: "Contact Clinical Intake", RN callback copy.
- Left column: Coordination Office contact cards (email with Copy button, address, coverage hours) + quick links to Estimator / Specialists + 911 emergency note.
- Right column: Intake form (name, email, phone, service select, message) with inline validation, "Submit Care Inquiry" primary button, submission confirmation with `NC-INQ-####` reference in `tabular-nums`.

---

## 5. Files to create / modify (spec roadmap — not yet implemented)

- `frontend/src/lib/tokens.ts` — swap to OKLCH "Warm Editorial Clinical" tokens (eucalyptus dark accent, no neon-mint).
- `frontend/src/app/globals.css` — map Tailwind `@theme inline` to OKLCH variables; keep `dark` custom-variant on `[data-theme="dark"]`.
- `frontend/src/app/layout.tsx` — retain Fraunces / Plus Jakarta Sans / JetBrains Mono; consider `prefers-color-scheme` fallback to reduce hydration flash.
- `frontend/src/components/ThemeProvider.tsx` — keep mechanism; apply new tokens; expose `useInView` viewport-top failsafe.
- `frontend/src/app/page.tsx` — hero split, upgraded Services 2-part showcase, Clinical Process spine, Vetting ledger.
- `frontend/src/components/CareEstimatorWidget.tsx` — rolling `tabular-nums` price, segmented controls.
- `frontend/src/components/DoctorCard.tsx` — selectable slot pills, booking drawer trigger.
- `frontend/src/components/MultiStepBooking.tsx` — bottom-sheet drawer variant for mobile.
- `frontend/src/components/dashboard/PatientDashboardView.tsx` — fix Consultation History categorization (date-aware, not status-only) so cancelled future appointments don't masquerade as history.
