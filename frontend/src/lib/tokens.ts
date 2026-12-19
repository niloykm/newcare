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
    bgCanvas: "#F6F7F4",
    bgSurface: "#FFFFFF",
    bgSubtle: "#EBF0EE",
    inkPrimary: "#0F2922",
    inkSecondary: "#3E5650",
    inkMuted: "#5F756F",
    borderHairline: "#D6E0DC",
    accent: "#0F6B5E",
    accentHover: "#0B554A",
    accentSoft: "#E6F2F0",
    accentBorder: "#A7D7CE",
    accentForeground: "#FFFFFF",
    accentWarm: "#C46D4E",
    accentWarmSoft: "#FBF1ED",
    scrim: "rgba(15, 41, 34, 0.56)",
  },
  dark: {
    bgCanvas: "#0A110F",
    bgSurface: "#111B18",
    bgSubtle: "#182622",
    inkPrimary: "#ECF2F0",
    inkSecondary: "#A9BDB7",
    inkMuted: "#7C948D",
    borderHairline: "#21342E",
    accent: "#2DD4BF",
    accentHover: "#22BBA8",
    accentSoft: "rgba(45, 212, 191, 0.12)",
    accentBorder: "rgba(45, 212, 191, 0.30)",
    accentForeground: "#071915",
    accentWarm: "#E08B6C",
    accentWarmSoft: "rgba(224, 139, 108, 0.14)",
    scrim: "rgba(4, 10, 8, 0.72)",
  },
};
