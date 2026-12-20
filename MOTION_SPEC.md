# NewCare — MOTION_SPEC.md

**Status:** Read-only audit output — motion specification only. No application code, dependencies, or configs were modified to produce this document.

**Stack:** `motion` (`motion/react`, ^15.0.3) + `lenis` (^1.3.32, already wired in `SmoothScrollProvider.tsx`). `lenis` and **all** motion are disabled under `prefers-reduced-motion: reduce`.

**Core principle:** Transforms (`translate`, `scale`, `rotate`) and `opacity` only — GPU-composited, never layout-triggering (`top`/`left`/`width`/`height` animating properties that cause reflow are avoided except the accordion's `height: auto` which is a known, contained exception).

---

## 0. Read-Only Audit Findings (basis for this spec)

| Area | Finding |
|---|---|
| Easing | `EASE_CLINICAL` / `CLINICAL_EASE` = `[0.22, 1, 0.36, 1]` in `frontend/src/lib/motion.ts` (alias duplicate) |
| Shared springs | `SHARED_PILL_SPRING` `{ stiffness: 380, damping: 30 }`; `ROLLING_NUMBER_SPRING` `{ stiffness: 260, damping: 28, mass: 0.8 }` |
| Tab panel transition | `TAB_PANEL_TRANSITION` `{ duration: 0.22, ease: EASE_CLINICAL }` |
| Reveal pattern | `RevealSection` / `RevealStagger` use `useSafeInView` (`useInView { once: true, amount: "some" }`) + a 60px viewport-top failsafe (`useSafeInView` in `components/motion/Reveal.tsx`) — the failsafe already addresses the "trapped at opacity: 0" concern |
| Page shell | `app/template.tsx` keys `motion.div` on `pathname`, `opacity/y` fade, `initial={false}` under reduced motion |
| Lenis | `SmoothScrollProvider` already disables under `prefers-reduced-motion: reduce` and observes `change`; `data-lenis-prevent` on overlays/drawers |
| Theme toggle | `whileTap={{ scale: 0.96 }}`; icon rotate/scale via `AnimatePresence mode="wait"` |
| Existing `layoutId` pills | `nav-active-underline`, `consult-format-pill`, `portal-tab-pill`, `estimator-shift-pill`, `estimator-freq-pill` (+ others referenced in prior specs) |
| Rolling price | `RollingNumber.tsx` already implements spring-animated `tabular-nums` price |
| Dialogs | Radix; CSS keyframes `nc-overlay-in` / `nc-dialog-in` / `nc-sheet-in` using `CLINICAL_EASE`, transform + opacity only; `backdrop-blur` not used (matte scrim `var(--scrim)`) |

---

## 1. Easing

```
EASE_CLINICAL = [0.22, 1, 0.36, 1]
```

Calm, restorative, zero jittery bounce. Used for every transition, reveal, pill glide, and spring unless explicitly noted. No `ease-out`, no `backOut`, no bounce springs.

| Constant | Value | Use |
|---|---|---|
| `CLINICAL_EASE` | `[0.22, 1, 0.36, 1]` | Standard ease |
| `SHARED_PILL_SPRING` | `{ type: "spring", stiffness: 380, damping: 30 }` | Pill/tab layout glides |
| `TAB_PANEL_TRANSITION` | `{ duration: 0.22, ease: CLINICAL_EASE }` | Tab panel swaps |

Shared constants live in `frontend/src/lib/motion.ts` and are re-exported via `frontend/src/components/MotionPrimitives.tsx`.

---

## 2. Mandatory rules (non-negotiable)

### 2.1 Never trap cards at `opacity: 0`

- Reveal wrappers must be **unclipped** (no `overflow: hidden`, no `clip` ancestors).
- Attach `useInView` with `amount: "some"` plus a **viewport-top failsafe**: if the element is above the fold / already in view on mount, animate in immediately without waiting for an `onEnter` trigger.
- Entry: `opacity: 0 → 1`, `y: 12 → 0`, `duration: 0.4`, `ease: CLINICAL_EASE`, `once: true` (or configurable `delay`).
- Exit must not reset to `opacity: 0` in a way that re-traps on re-mount; use `AnimatePresence mode="wait"` with `initial={false}` where panels swap.

> Audit note: `useSafeInView` in `components/motion/Reveal.tsx` already implements the 60px viewport-top failsafe; keep and extend it rather than replacing with fragile `whileInView`.

### 2.2 Prefers-reduced-motion

- `lenis` disabled when `matchMedia("(prefers-reduced-motion: reduce)").matches` (already done in `SmoothScrollProvider`; keep observing the `change` event).
- All `motion` transitions respect `reducedMotion` (`duration: 0.01` / `delay: 0` / `transition: { duration: 0 }` under reduce).
- `ThemeProvider` already wraps children in `MotionConfig reducedMotion="user"` — keep; ensure `lenis` observes the same media query.
- In `globals.css`, the `prefers-reduced-motion: reduce` block already forces `animation-duration: 0.01ms` / `transition-duration: 0.01ms` and `scroll-behavior: auto`.

---

## 3. Signature motion

### 3.1 Rolling spring-animated `tabular-nums` — Care Cost Estimator

- The live price display (`$256` / `$384` / weekly total) in `CareEstimatorWidget.tsx` must **roll** between values, not snap.
- `motion.span` with `animate` keyed on the price value; `type: "spring"`, `stiffness: 300`, `damping: 25` (or reuse `ROLLING_NUMBER_SPRING`); `ease: CLINICAL_EASE` fallback.
- Apply `.tabular-nums` (JetBrains Mono, `font-feature-settings: "tnum"`) so digits don't shift width during the roll.
- Container must not clip the rolling number; no `overflow: hidden` on the price wrapper.
- Under reduced motion: `spring.jump(value)` (already implemented in `RollingNumber.tsx`).

### 3.2 `layoutId` pill/tab glides

- Active-state pill behind segmented controls (shift length, frequency, consult format, portal tabs, auth mode, appointment filter) uses `layoutId` + `SHARED_PILL_SPRING`.
- Existing `layoutId`s to keep: `estimator-shift-pill`, `nav-active-underline`, `portal-tab-pill`, `estimator-freq-pill`, plus `booking-date-pill`, `booking-slot-pill`, `appointments-filter-pill`, `auth-mode-pill`, `consult-format-pill` where used.
- All pill glides must use `SHARED_PILL_SPRING` and `ease: CLINICAL_EASE` for non-spring variants.
- Under reduced motion: `{ duration: 0 }` on the pill transition.

### 3.3 Scroll-drawn 3-step RN intake spine

- On `/` (Home) Clinical Process section, the 3-step spine (`01 RN Clinical Intake` → `02 Credentialed Clinician Match` → `03 Supervised Care & Charting`) is drawn on scroll.
- Implement as a vertical line that draws (`strokeDasharray`/`strokeDashoffset` animate from full to 0) as the user scrolls through the section, OR a sequential reveal of step markers timed to scroll progress.
- Attach `useInView` with `amount: "some"` + viewport-top failsafe on the unclipped spine wrapper so it never sticks at `opacity: 0`.
- Step activation on scroll: active step highlighted with `--accent`, completed steps in `--success`.

### 3.4 Tactile `whileTap={{ scale: 0.97 }}`

- All mobile/desktop controls (buttons, pills, slot chips, toggle theme, links-with-button-styles) use `whileTap={{ scale: 0.97 }}` for pressed feedback (theme toggle currently `0.96`; harmonize to `0.97`).
- Combined with `hover:-translate-y-0.5` (desktop) and `active:scale-[0.97]` fallbacks.
- Minimum `min-h-[44px]` on all tap targets (already present across buttons/inputs/slots).

### 3.5 Bottom-sheet (`y: 100% → 0%`) booking/nav drawers on mobile

- Mobile booking drawer (specialist quick-book) and mobile nav drawer animate `y: 100% → 0%` on open, `y: 0% → 100%` on close.
- `duration: 0.3`, `ease: CLINICAL_EASE`, optional `type: "spring"` with `stiffness: 300`, `damping: 30`.
- Overlay fades `opacity: 0 → 1` with `CLINICAL_EASE`.
- Drawer scrollable internally without moving the background page (lock body scroll on open — already done in `Navbar.tsx` mobile curtain).
- The mobile nav curtain currently uses `clipPath` inset; consider migrating to `y: 100% → 0%` for consistency with this spec (transform/opacity only, GPU-composited).

---

## 4. Component motion map (existing → target)

| Component | File | Current motion | Target per this spec |
|---|---|---|---|
| Page shell transition | `app/template.tsx` | `motion.div` keyed on pathname, `opacity/y` fade | Keep; `initial={false}` on swaps; no remount flicker |
| Section reveals | `app/page.tsx` + `components/motion/Reveal.tsx` | `useSafeInView` + failsafe (already compliant) | Keep; ensure wrappers stay unclipped |
| Care Estimator price | `components/motion/RollingNumber.tsx` | Spring-animated `tabular-nums` (already compliant) | Keep; no `overflow: hidden` on price wrapper |
| Estimator pills | `CareEstimatorWidget.tsx` | `layoutId` pill bg | Keep `SHARED_PILL_SPRING`; add `whileTap={{ scale: 0.97 }}` |
| Theme toggle | `Navbar.tsx` | Icon rotate/scale, `whileTap={{ scale: 0.96 }}` | Keep; harmonize `whileTap` to `0.97` |
| Specialist slot pills | `DoctorCard.tsx` | Link hover | Selectable pills with `layoutId` glide + `whileTap` scale |
| Booking sheet | `MultiStepBooking.tsx` | 3-step card fade | Bottom-sheet `y: 100% → 0%` on mobile |
| Portal tabs | `dashboard/page.tsx` | `layoutId` pill | Keep; `whileTap` on tab buttons |
| FAQ accordion | `app/page.tsx` | `height: 0 → auto` | Keep; `CLINICAL_EASE` |
| Dialogs | Radix (`dialog-overlay`, `dialog-content`) | CSS keyframes | Keep CSS keyframes (`CLINICAL_EASE`); matte scrim, no `backdrop-blur` |
| Mobile nav curtain | `Navbar.tsx` | `clipPath` inset | Migrate to `y: 100% → 0%` (transform/opacity only) |

---

## 5. Files to create / modify (spec roadmap — not yet implemented)

- `frontend/src/components/MotionPrimitives.tsx` — keep `RevealSection`/`RevealStagger` `useSafeInView` + viewport-top failsafe; export `EASE_CLINICAL`, `SHARED_PILL_SPRING`, `TAB_PANEL_TRANSITION`.
- `frontend/src/components/LenisScroll.tsx` — (if created) Lenis instance, disabled under `prefers-reduced-motion: reduce` (logic already in `SmoothScrollProvider.tsx`).
- `frontend/src/components/CareEstimatorWidget.tsx` — rolling spring `tabular-nums` price; `whileTap` on pills.
- `frontend/src/components/DoctorCard.tsx` — selectable slot pills with `layoutId` + `whileTap`.
- `frontend/src/components/MultiStepBooking.tsx` — mobile bottom-sheet `y: 100% → 0%` variant.
- `frontend/src/components/Navbar.tsx` — `whileTap={{ scale: 0.97 }}` on mobile drawer trigger + theme button; consider `y`-based curtain.
- `frontend/src/app/layout.tsx` — wire lenis scroll wrapper (already via `SmoothScrollProvider` inside `ThemeProvider`).
