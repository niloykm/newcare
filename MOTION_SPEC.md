# NewCare — MOTION_SPEC.md

**Stack:** `motion` (`motion/react`) + `lenis` (smooth scroll). `lenis` is **disabled under `prefers-reduced-motion: reduce`**, as is all motion in this spec.

---

## 1. Easing

```
EASE_CLINICAL = [0.22, 1, 0.36, 1]
```

Calm, restorative, zero jittery bounce. Used for every transition, reveal, pill glide, and spring unless explicitly noted otherwise. No `ease-out`, no `backOut`, no bounce springs.

Shared constants (current home in `components/MotionPrimitives.tsx`; keep and extend):

| Constant | Value | Use |
|---|---|---|
| `CLINICAL_EASE` | `[0.22, 1, 0.36, 1]` | Standard ease |
| `SHARED_PILL_SPRING` | `{ type: "spring", stiffness: 380, damping: 30 }` | Pill/tab layout glides |
| `TAB_PANEL_TRANSITION` | `{ duration: 0.22, ease: CLINICAL_EASE }` | Tab panel swaps |

---

## 2. Mandatory fixes (non-negotiable)

### 2.1 Never trap cards at `opacity: 0` with fragile `whileInView`

Current `RevealSection` / `RevealStagger` in `components/MotionPrimitives.tsx` use `whileInView={{ opacity: 1, y: 0 }}` with `viewport={REVEAL_VIEWPORT}` (`amount: "some"`). This is the fragile pattern the spec forbids: if the element never enters the viewport, or the wrapper is clipped, content stays invisible.

**Required replacement:**

- Attach `useInView` with `amount: "some"` on an **unclipped wrapper** (no `overflow: hidden`, no `clip` ancestors).
- Add a **viewport-top failsafe**: if the element is above the fold / already in view on mount, animate in immediately without waiting for an `onEnter` trigger.
- Entry animation: `opacity: 0 → 1`, `y: 12 → 0`, `duration: 0.4`, `ease: CLINICAL_EASE`, `once: true` (or configurable `delay`).
- Exit should not reset to `opacity: 0` in a way that re-traps on re-mount; use `AnimatePresence mode="wait"` with `initial={false}` where panels swap.

### 2.2 Reduce motion

- `lenis` disabled when `matchMedia("(prefers-reduced-motion: reduce)").matches`.
- All `motion` transitions respect `reducedMotion` (set `duration: 0.01` / `delay: 0` / `transition: { duration: 0 }` under reduce).
- `ThemeProvider` already wraps children in `MotionConfig reducedMotion="user"` — keep and ensure `lenis` observes the same media query.

---

## 3. Signature motion

### 3.1 Rolling spring-animated `tabular-nums` — Care Cost Estimator

- The live price display (`$256` / `$384` / weekly total) in `components/CareEstimatorWidget.tsx` must **roll** between values, not snap.
- Use `motion.div` / `motion.span` with `animate` keyed on the price value; `type: "spring"`, `stiffness: 300`, `damping: 25`; `ease: CLINICAL_EASE` fallback.
- Apply `.tabular-nums` (JetBrains Mono, `font-feature-settings: "tnum"`) so digits don't shift width during the roll.
- Container must not clip the rolling number; no `overflow: hidden` on the price wrapper.

### 3.2 `layoutId` pill/tab glides

- Active-state pill behind segmented controls (shift length, frequency, consult format, portal tabs, auth mode, appointment filter) uses `layoutId` + `SHARED_PILL_SPRING`.
- Examples already present: `layoutId="estimator-shift-pill"`, `layoutId="nav-active-underline"`, `layoutId="portal-tab-pill"`, `layoutId="auth-mode-pill"`, `layoutId="consult-format-pill"`, `layoutId="booking-date-pill"`, `layoutId="booking-slot-pill"`, `layoutId="appointments-filter-pill"`.
- All pill glides must use `SHARED_PILL_SPRING` and `ease: CLINICAL_EASE` for non-spring variants.

### 3.3 Scroll-drawn 3-step RN intake spine

- On `/` (Home) Clinical Process section, the 3-step spine (`01 RN Clinical Intake` → `02 Credentialed Clinician Match` → `03 Supervised Care & Charting`) is drawn on scroll.
- Implement as a vertical line that draws (`strokeDasharray`/`strokeDashoffset` animate from full to 0) as the user scrolls through the section, OR a sequential reveal of step markers timed to scroll progress.
- Attach `useInView` with `amount: "some"` + viewport-top failsafe on the unclipped spine wrapper so it never sticks at `opacity: 0`.
- Step activation on scroll: active step highlighted with `--accent`, completed steps in `--success`.

### 3.4 Tactile `whileTap={{ scale: 0.97 }}`

- All mobile/desktop controls (buttons, pills, slot chips, toggle theme, links-with-button-styles) use `whileTap={{ scale: 0.97 }}` for pressed feedback.
- Combined with `hover:-translate-y-0.5` (desktop) and `active:scale-[0.97]` fallbacks.
- Minimum `min-h-[44px]` on all tap targets.

### 3.5 Bottom-sheet (`y: 100% → 0%`) booking/nav drawers on mobile

- Mobile booking drawer (specialist quick-book) and mobile nav drawer animate `y: 100% → 0%` on open, `y: 0% → 100%` on close.
- `duration: 0.3`, `ease: CLINICAL_EASE`, `type: "spring"` optional with `stiffness: 300`, `damping: 30`.
- Overlay fades `opacity: 0 → 1` with `CLINICAL_EASE`.
- Drawer must be scrollable internally without moving the background page (lock body scroll on open).

---

## 4. Component motion map (existing → target)

| Component | File | Current motion | Target per this spec |
|---|---|---|---|
| Page shell transition | `app/template.tsx` | `motion.div` keyed on pathname, `opacity/y` fade | Keep; ensure no remount flicker; `initial={false}` on swaps |
| Section reveals | `app/page.tsx` + `MotionPrimitives.tsx` | `whileInView` (fragile) | `useInView amount: "some"` + viewport-top failsafe on unclipped wrapper |
| Care Estimator price | `CareEstimatorWidget.tsx` | Snap on change | Rolling spring `tabular-nums` |
| Estimator pills | `CareEstimatorWidget.tsx` | `layoutId` pill bg | Keep `SHARED_PILL_SPRING`; add `whileTap={{ scale: 0.97 }}` |
| Theme toggle | `Navbar.tsx` | Icon rotate/scale | Keep; `whileTap={{ scale: 0.97 }}` |
| Specialist slot pills | `DoctorCard.tsx` | Link hover | Selectable pills with `layoutId` glide + `whileTap` scale |
| Booking sheet | `MultiStepBooking.tsx` | 3-step card fade | Bottom-sheet `y: 100% → 0%` on mobile |
| Portal tabs | `dashboard/page.tsx` | `layoutId` pill | Keep; `whileTap` on tab buttons |
| FAQ accordion | `app/page.tsx` | `height: 0 → auto` | Keep; `CLINICAL_EASE` |
| Dialogs | Radix (`dialog-overlay`, `dialog-content`) | CSS keyframes | Keep CSS keyframes but use `CLINICAL_EASE`; remove `backdrop-blur` |

---

## 5. Files to create / modify (spec roadmap, not yet implemented)

- `frontend/src/components/MotionPrimitives.tsx` — Replace `RevealSection`/`RevealStagger` `whileInView` with `useInView amount: "some"` + viewport-top failsafe; export `EASE_CLINICAL`, `SHARED_PILL_SPRING`, `TAB_PANEL_TRANSITION`.
- `frontend/src/components/LenisScroll.tsx` — Lenis instance, disabled under `prefers-reduced-motion: reduce`.
- `frontend/src/app/layout.tsx` — Wire lenis scroll wrapper; remove `backdrop-blur`.
- `frontend/src/components/CareEstimatorWidget.tsx` — Rolling spring `tabular-nums` price.
- `frontend/src/components/DoctorCard.tsx` — Selectable slot pills with `layoutId` + `whileTap`.
- `frontend/src/components/MultiStepBooking.tsx` — Mobile bottom-sheet `y: 100% → 0%` variant.
- `frontend/src/components/Navbar.tsx` — `whileTap={{ scale: 0.97 }}` on mobile drawer trigger + theme button.
