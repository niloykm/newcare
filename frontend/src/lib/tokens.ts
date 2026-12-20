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
    bgCanvas: "#F6F8FB",
    bgSurface: "#FFFFFF",
    bgSubtle: "#EFF3F8",
    inkPrimary: "#0F172A",
    inkSecondary: "#475569",
    inkMuted: "#526075",
    borderHairline: "#E2E8F0",
    accent: "#1D4ED8",
    accentHover: "#1E40AF",
    accentSoft: "#EFF6FF",
    accentBorder: "#BFDBFE",
    accentForeground: "#FFFFFF",
    accentWarm: "#B45309",
    accentWarmSoft: "#FFFBEB",
    scrim: "rgba(15, 23, 42, 0.52)",
  },
  dark: {
    bgCanvas: "#0B0F17",
    bgSurface: "#131926",
    bgSubtle: "#1A2233",
    inkPrimary: "#F1F5F9",
    inkSecondary: "#CBD5E1",
    inkMuted: "#94A3B8",
    borderHairline: "#1F2937",
    accent: "#2563EB",
    accentHover: "#1D4ED8",
    accentSoft: "rgba(37, 99, 235, 0.16)",
    accentBorder: "rgba(96, 165, 250, 0.35)",
    accentForeground: "#FFFFFF",
    accentWarm: "#FBBF24",
    accentWarmSoft: "rgba(180, 83, 9, 0.18)",
    scrim: "rgba(3, 7, 18, 0.76)",
  },
};
