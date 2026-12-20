export const CLINICAL_EASE = [0.22, 1, 0.36, 1] as const;

// Backwards-compatible alias; prefer CLINICAL_EASE.
export const EASE_CLINICAL = CLINICAL_EASE;

export const DURATION = {
  fast: 0.18,
  base: 0.28,
  slow: 0.42,
  curtain: 0.36,
} as const;

export const STAGGER = {
  tight: 0.04,
  base: 0.06,
  relaxed: 0.09,
} as const;

export const TACTILE_TAP = { scale: 0.97 } as const;

export const SHARED_PILL_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

export const ROLLING_NUMBER_SPRING = {
  stiffness: 260,
  damping: 28,
  mass: 0.8,
};

export const TAB_PANEL_TRANSITION = {
  duration: 0.22,
  ease: EASE_CLINICAL,
};

export const REVEAL_VIEWPORT = {
  once: true,
  amount: "some" as const,
};
