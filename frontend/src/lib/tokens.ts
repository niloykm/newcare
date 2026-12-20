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
    bgCanvas: "oklch(95.5% 0.014 85)",
    bgSurface: "oklch(92% 0.022 84)",
    bgSubtle: "oklch(85% 0.032 80)",
    inkPrimary: "oklch(21% 0.012 60)",
    inkSecondary: "oklch(31% 0.012 60)",
    inkMuted: "oklch(46% 0.014 62)",
    borderHairline: "oklch(83% 0.022 84)",
    accent: "oklch(34% 0.115 267)",
    accentHover: "oklch(43% 0.125 267)",
    accentSoft: "oklch(85% 0.032 80)",
    accentBorder: "oklch(34% 0.115 267)",
    accentForeground: "oklch(95.5% 0.014 85)",
    accentWarm: "oklch(46% 0.11 65)",
    accentWarmSoft: "oklch(93% 0.03 75)",
    scrim: "oklch(18% 0.02 60 / 0.62)",
  },
  dark: {
    bgCanvas: "oklch(18% 0.035 266)",
    bgSurface: "oklch(23% 0.04 266)",
    bgSubtle: "oklch(28% 0.042 266)",
    inkPrimary: "oklch(95% 0.015 85)",
    inkSecondary: "oklch(84% 0.014 84)",
    inkMuted: "oklch(74% 0.015 84)",
    borderHairline: "oklch(36% 0.035 266)",
    accent: "oklch(95% 0.015 85)",
    accentHover: "oklch(88% 0.022 84)",
    accentSoft: "oklch(28% 0.042 266)",
    accentBorder: "oklch(76% 0.09 267)",
    accentForeground: "oklch(20% 0.045 266)",
    accentWarm: "oklch(80% 0.11 75)",
    accentWarmSoft: "oklch(25% 0.04 75)",
    scrim: "oklch(10% 0.025 266 / 0.78)",
  },
};
