interface NewCareLogoProps {
  size?: "sm" | "md" | "lg";
  markSize?: number;
  showWordmark?: boolean;
  className?: string;
}

const SIZE_CONFIG = {
  sm: { mark: 22, text: "text-[1.125rem]", gap: "gap-2" },
  md: { mark: 28, text: "text-[1.35rem]", gap: "gap-2.5" },
  lg: { mark: 32, text: "text-[1.5rem]", gap: "gap-3" },
} as const;

export function NewCareLogo({
  size = "md",
  markSize,
  showWordmark = true,
  className = "",
}: NewCareLogoProps) {
  const cfg = SIZE_CONFIG[size];
  const dimension = Math.min(36, Math.max(20, markSize ?? cfg.mark));

  return (
    <span className={`inline-flex items-center ${cfg.gap} ${className}`}>
      <svg
        width={dimension}
        height={dimension}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role={showWordmark ? undefined : "img"}
        aria-label={showWordmark ? undefined : "NewCare"}
        aria-hidden={showWordmark ? true : undefined}
        className="shrink-0"
      >
        <path
          d="M 3 13.5 V 12 C 3 7.029 7.029 3 12 3 H 16 V 6.75 C 14.481 6.75 13.25 7.981 13.25 9.5 V 13.5 H 3 Z"
          fill="var(--nc-accent, #1D4ED8)"
        />
        <path
          d="M 16 3 H 24.5 C 26.985 3 29 5.015 29 7.5 V 13.5 H 18.75 V 9.5 C 18.75 7.981 17.519 6.75 16 6.75 V 3 Z"
          fill="var(--nc-logo-accent-light, #3B82F6)"
        />
        <path
          d="M 29 18.5 V 20 C 29 24.971 24.971 29 20 29 H 7.5 C 5.015 29 3 26.985 3 24.5 V 18.5 H 13.25 V 22.5 C 13.25 24.019 14.481 25.25 16 25.25 C 17.519 25.25 18.75 24.019 18.75 22.5 V 18.5 H 29 Z"
          fill="var(--nc-logo-ink, #0F172A)"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-sans font-semibold tracking-[-0.03em] text-[var(--nc-ink)] leading-none ${cfg.text}`}
        >
          NewCare
        </span>
      )}
    </span>
  );
}

export default NewCareLogo;
