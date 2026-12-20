export interface ClinicalThemeTokens {
  bgCanvas: string;
  bgSurface: string;
  bgSubtle: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  borderHairline: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentBorder: string;
  accentForeground: string;
  accentWarm: string;
  accentWarmSoft: string;
  scrim: string;
}

export const CLINICAL_TOKENS: Record<"light" | "dark", ClinicalThemeTokens> = {
  light: {
    bgCanvas: "oklch(97% 0.004 105)",
    bgSurface: "oklch(100% 0 0)",
    bgSubtle: "oklch(93% 0.006 110)",
    inkPrimary: "oklch(20% 0.008 95)",
    inkSecondary: "oklch(42% 0.006 100)",
    inkMuted: "oklch(58% 0.005 105)",
    borderHairline: "oklch(88% 0.004 105)",
    accent: "oklch(0.36 0.06 168)",
    accentHover: "oklch(0.30 0.06 168)",
    accentSoft: "oklch(0.95 0.015 168)",
    accentBorder: "oklch(0.84 0.03 168)",
    accentForeground: "oklch(98% 0 0)",
    accentWarm: "oklch(58% 0.14 38)",
    accentWarmSoft: "oklch(92% 0.07 38)",
    scrim: "oklch(20% 0.005 90 / 0.55)",
  },
  dark: {
    bgCanvas: "oklch(17% 0.006 100)",
    bgSurface: "oklch(12% 0.008 95)",
    bgSubtle: "oklch(19% 0.006 100)",
    inkPrimary: "oklch(94% 0.004 105)",
    inkSecondary: "oklch(70% 0.006 100)",
    inkMuted: "oklch(50% 0.005 105)",
    borderHairline: "oklch(24% 0.006 105)",
    accent: "oklch(0.62 0.08 168)",
    accentHover: "oklch(0.56 0.08 168)",
    accentSoft: "oklch(0.24 0.03 168 / 0.20)",
    accentBorder: "oklch(0.36 0.05 168 / 0.35)",
    accentForeground: "oklch(10% 0.005 95)",
    accentWarm: "oklch(68% 0.13 35)",
    accentWarmSoft: "oklch(20% 0.06 35 / 0.14)",
    scrim: "oklch(8% 0.005 90 / 0.72)",
  },
};
