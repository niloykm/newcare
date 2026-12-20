interface NewCareAdminLogoProps {
  size?: "sm" | "md" | "lg";
  markSize?: number;
  showWordmark?: boolean;
  showAdminBadge?: boolean;
  surface?: "dark" | "light";
  className?: string;
}

const SIZE_CONFIG = {
  sm: { mark: 22, text: "text-[1rem]", gap: "gap-2", badge: "text-[10px] px-1.5 py-0.5" },
  md: { mark: 26, text: "text-[1.125rem]", gap: "gap-2", badge: "text-[10px] px-2 py-0.5" },
  lg: { mark: 32, text: "text-[1.375rem]", gap: "gap-2.5", badge: "text-[11px] px-2 py-0.5" },
} as const;

const PALETTE = {
  dark: {
    primary: "#0284C7",
    secondary: "#38BDF8",
    ink: "#FAFAFA",
    text: "#FAFAFA",
    badgeBg: "rgba(56, 189, 248, 0.14)",
    badgeText: "#7DD3FC",
    badgeBorder: "rgba(56, 189, 248, 0.28)",
  },
  light: {
    primary: "#0369A1",
    secondary: "#0284C7",
    ink: "#09090B",
    text: "#09090B",
    badgeBg: "#E0F2FE",
    badgeText: "#0369A1",
    badgeBorder: "#BAE6FD",
  },
} as const;

export function NewCareAdminLogo({
  size = "md",
  markSize,
  showWordmark = true,
  showAdminBadge = true,
  surface = "dark",
  className = "",
}: NewCareAdminLogoProps) {
  const cfg = SIZE_CONFIG[size];
  const palette = PALETTE[surface];
  const dimension = Math.min(36, Math.max(20, markSize ?? cfg.mark));

  return (
    <span className={`inline-flex items-center ${cfg.gap} ${className}`.trim()}>
      <svg
        width={dimension}
        height={dimension}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role={showWordmark ? undefined : "img"}
        aria-label={showWordmark ? undefined : "NewCare Admin"}
        aria-hidden={showWordmark ? true : undefined}
        className="shrink-0"
      >
        <path
          d="M 3 13.5 V 12 C 3 7.029 7.029 3 12 3 H 16 V 6.75 C 14.481 6.75 13.25 7.981 13.25 9.5 V 13.5 H 3 Z"
          fill={palette.primary}
        />
        <path
          d="M 16 3 H 24.5 C 26.985 3 29 5.015 29 7.5 V 13.5 H 18.75 V 9.5 C 18.75 7.981 17.519 6.75 16 6.75 V 3 Z"
          fill={palette.secondary}
        />
        <path
          d="M 29 18.5 V 20 C 29 24.971 24.971 29 20 29 H 7.5 C 5.015 29 3 26.985 3 24.5 V 18.5 H 13.25 V 22.5 C 13.25 24.019 14.481 25.25 16 25.25 C 17.519 25.25 18.75 24.019 18.75 22.5 V 18.5 H 29 Z"
          fill={palette.ink}
        />
      </svg>
      {showWordmark && (
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`font-sans font-semibold tracking-[-0.03em] leading-none ${cfg.text}`}
            style={{ color: palette.text }}
          >
            NewCare
          </span>
          {showAdminBadge && (
            <span
              className={`rounded-full font-semibold leading-none ${cfg.badge}`}
              style={{
                backgroundColor: palette.badgeBg,
                color: palette.badgeText,
                border: `1px solid ${palette.badgeBorder}`,
              }}
            >
              Admin
            </span>
          )}
        </span>
      )}
    </span>
  );
}

export default NewCareAdminLogo;
