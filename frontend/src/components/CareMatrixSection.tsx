"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { CARE_SERVICES } from "@/lib/careData";
import {
  SHARED_PILL_SPRING,
  TAB_PANEL_TRANSITION,
  TACTILE_TAP,
} from "@/lib/motion";

interface CareMatrixItem {
  id: string;
  index: string;
  name: string;
  category: string;
  clinicians: string;
  rateDisplay: string;
  rateUnit: string;
  rateShort: string;
  liveInNote?: string;
  minShift: string;
  description: string;
  protocols: string[];
  isPhysicianConsult?: boolean;
}

const MIN_SHIFT_BY_ID: Record<string, string> = {
  "skilled-nursing": "4-hour minimum shift",
  "elderly-dementia": "4-hour minimum shift",
  "post-surgical": "4-hour minimum shift",
  "pediatric-special": "4-hour minimum shift",
  "livein-respite": "24-hour rotating coverage",
};

const CARE_MATRIX_ITEMS: CareMatrixItem[] = [
  ...CARE_SERVICES.map((service, idx) => ({
    id: service.id,
    index: String(idx + 1).padStart(2, "0"),
    name: service.name,
    category: service.category,
    clinicians: service.clinicians,
    rateDisplay: `$${service.hourlyRate}`,
    rateUnit: "per hour",
    rateShort: `$${service.hourlyRate}/hr`,
    liveInNote: service.dailyLiveInRate
      ? `$${service.dailyLiveInRate}/24h live-in`
      : undefined,
    minShift: MIN_SHIFT_BY_ID[service.id] ?? "4-hour minimum shift",
    description: service.description,
    protocols: service.protocols,
    isPhysicianConsult: false,
  })),
  {
    id: "physician-consults",
    index: "06",
    name: "Physician Consults & Telehealth",
    category: "Specialist Medicine",
    clinicians: "ABMS Board-Certified MDs & DOs",
    rateDisplay: "$45–$85",
    rateUnit: "per visit",
    rateShort: "$45–$85",
    liveInNote: "Same-day slots",
    minShift: "Same-day in-clinic or HD video",
    description:
      "Direct in-clinic or video appointments for diagnosis, discharge follow-ups, prescriptions, and specialist care plans.",
    protocols: [
      "NY State Medical License & ABMS verified",
      "Encrypted HD telehealth or Manhattan clinic visit",
      "Synchronized with your NewCare Patient Portal",
    ],
    isPhysicianConsult: true,
  },
];

interface CareMatrixSectionProps {
  onLoadIntoEstimator: (serviceId: string) => void;
}

export default function CareMatrixSection({
  onLoadIntoEstimator,
}: CareMatrixSectionProps) {
  const [activeId, setActiveId] = useState<string>(CARE_MATRIX_ITEMS[0].id);
  const [openMobileId, setOpenMobileId] = useState<string | null>(
    CARE_MATRIX_ITEMS[0].id
  );

  const activeItem =
    CARE_MATRIX_ITEMS.find((item) => item.id === activeId) ??
    CARE_MATRIX_ITEMS[0];

  return (
    <>
      {/* Desktop (>= 1024px): Pill rail left + elevated animated detail card right */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-6 items-start">
        <div
          role="tablist"
          aria-label="Clinical care services"
          className="lg:col-span-5 bg-[var(--nc-surface)] border border-[var(--nc-border)] rounded-2xl p-2 shadow-[var(--nc-shadow-sm)] space-y-1"
        >
          {CARE_MATRIX_ITEMS.map((item) => {
            const isActive = item.id === activeItem.id;
            return (
              <button
                key={item.id}
                id={`care-matrix-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`care-matrix-panel-${item.id}`}
                onClick={() => setActiveId(item.id)}
                className={`relative min-h-[60px] w-full text-left px-4 py-3.5 rounded-xl flex items-center justify-between gap-4 cursor-pointer transition-colors z-0 ${
                  isActive
                    ? "text-[var(--nc-ink)]"
                    : "text-[var(--nc-ink-secondary)] hover:bg-[var(--nc-surface-subtle)] hover:text-[var(--nc-ink)]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="care-matrix-active-tab"
                    transition={SHARED_PILL_SPRING}
                    className="absolute inset-0 rounded-xl bg-[var(--nc-accent-soft)] border border-[var(--nc-accent-border)] -z-10"
                    aria-hidden="true"
                  />
                )}
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      isActive
                        ? "text-[var(--nc-accent-link)] font-medium"
                        : "text-[var(--nc-ink-muted)]"
                    }`}
                  >
                    {item.index}
                  </span>
                  <span className="text-[14.5px] font-semibold truncate">
                    {item.name}
                  </span>
                </div>
                <span
                  className={`font-mono text-xs sm:text-sm font-medium tabular-nums shrink-0 ${
                    isActive
                      ? "text-[var(--nc-accent-link)]"
                      : "text-[var(--nc-ink)]"
                  }`}
                >
                  {item.rateShort}
                </span>
              </button>
            );
          })}
        </div>

        <div
          id={`care-matrix-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`care-matrix-tab-${activeItem.id}`}
          className="lg:col-span-7 bg-[var(--nc-surface)] border border-[var(--nc-border)] rounded-2xl shadow-[var(--nc-shadow-sm)] p-7 sm:p-8 overflow-hidden min-w-0"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={TAB_PANEL_TRANSITION}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="badge-clinical badge-info">
                  {activeItem.category}
                </span>
                <span className="text-sm text-[var(--nc-ink-muted)]">
                  {activeItem.clinicians}
                </span>
              </div>

              <h3 className="font-display text-[1.75rem] sm:text-[2rem] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--nc-ink)] mt-4">
                {activeItem.name}
              </h3>
              <p className="text-[15px] text-[var(--nc-ink-secondary)] leading-[1.6] mt-3 max-w-[58ch]">
                {activeItem.description}
              </p>

              <div className="my-6 p-5 rounded-xl bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] grid grid-cols-2 gap-6 items-start">
                <div>
                  <p className="text-xs font-medium text-[var(--nc-ink-muted)] mb-1.5">
                    Transparent rate
                  </p>
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-display text-[2rem] font-bold leading-none text-[var(--nc-ink)] tabular-nums tracking-[-0.025em]">
                      {activeItem.rateDisplay}
                    </span>
                    <span className="text-sm text-[var(--nc-ink-muted)]">
                      {activeItem.rateUnit}
                    </span>
                  </div>
                  {activeItem.liveInNote && (
                    <p className="font-mono text-xs tabular-nums text-[var(--nc-ink-muted)] mt-1.5">
                      {activeItem.liveInNote}
                    </p>
                  )}
                </div>
                <div className="pl-6 border-l border-[var(--nc-border)]">
                  <p className="text-xs font-medium text-[var(--nc-ink-muted)] mb-1.5">
                    Coverage minimum
                  </p>
                  <p className="text-[15px] font-semibold text-[var(--nc-ink)]">
                    {activeItem.minShift}
                  </p>
                  <p className="text-xs text-[var(--nc-ink-muted)] mt-1">
                    Written rate confirmed prior to start
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-[var(--nc-ink)] mb-3">
                  Included in every plan
                </p>
                <ul className="space-y-2.5">
                  {activeItem.protocols.map((proto) => (
                    <li
                      key={proto}
                      className="flex items-start gap-3 text-[14.5px] text-[var(--nc-ink-secondary)]"
                    >
                      <span className="w-5 h-5 rounded-full bg-[var(--nc-accent-soft)] border border-[var(--nc-accent-border)] flex items-center justify-center shrink-0 mt-0.5">
                        <Check
                          className="w-3 h-3 text-[var(--nc-accent-link)]"
                          aria-hidden="true"
                        />
                      </span>
                      <span>{proto}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-6 border-t border-[var(--nc-border)] flex flex-wrap items-center justify-between gap-4">
                <span className="text-sm text-[var(--nc-ink-muted)]">
                  No multi-month contracts · 24h schedule notice
                </span>
                {activeItem.isPhysicianConsult ? (
                  <motion.div whileTap={TACTILE_TAP}>
                    <Link href="/doctors" className="btn-primary">
                      <span>Browse specialists</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </motion.div>
                ) : (
                  <motion.button
                    type="button"
                    whileTap={TACTILE_TAP}
                    onClick={() => onLoadIntoEstimator(activeItem.id)}
                    className="btn-primary"
                  >
                    <span>Load into estimator</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile (< 1024px): Smooth rounded disclosure cards */}
      <div className="lg:hidden space-y-3">
        {CARE_MATRIX_ITEMS.map((item) => {
          const isOpen = openMobileId === item.id;
          const panelId = `care-matrix-mobile-panel-${item.id}`;
          return (
            <div
              key={item.id}
              className={`rounded-2xl bg-[var(--nc-surface)] border shadow-[var(--nc-shadow-sm)] transition-colors ${
                isOpen
                  ? "border-[var(--nc-accent-border)]"
                  : "border-[var(--nc-border)]"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenMobileId(isOpen ? null : item.id)}
                className="min-h-[64px] w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      isOpen
                        ? "text-[var(--nc-accent-link)] font-medium"
                        : "text-[var(--nc-ink-muted)]"
                    }`}
                  >
                    {item.index}
                  </span>
                  <span className="text-[15px] font-semibold leading-snug text-[var(--nc-ink)]">
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono text-xs font-medium tabular-nums text-[var(--nc-ink)]">
                    {item.rateShort}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[var(--nc-ink-muted)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? "rotate-180 text-[var(--nc-accent-link)]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </button>

              <div
                id={panelId}
                className="nc-accordion-grid"
                data-open={isOpen ? "true" : "false"}
              >
                <div className="nc-accordion-inner">
                  <div className="px-5 pb-5 pt-1 space-y-4 border-t border-[var(--nc-border)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-3">
                      <span className="badge-clinical badge-info">
                        {item.category}
                      </span>
                      <span className="text-[var(--nc-ink-muted)]">
                        {item.clinicians}
                      </span>
                    </div>

                    <p className="text-[14.5px] text-[var(--nc-ink-secondary)] leading-[1.6]">
                      {item.description}
                    </p>

                    <div className="rounded-xl bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] p-4 flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="font-display text-[1.5rem] font-bold leading-none text-[var(--nc-ink)] tabular-nums">
                          {item.rateDisplay}
                        </span>
                        <span className="text-xs text-[var(--nc-ink-muted)] ml-1.5">
                          {item.rateUnit}
                        </span>
                        {item.liveInNote && (
                          <span className="block font-mono text-xs text-[var(--nc-ink-muted)] tabular-nums mt-1">
                            {item.liveInNote}
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-medium text-[var(--nc-ink-secondary)]">
                        {item.minShift}
                      </span>
                    </div>

                    <ul className="space-y-2">
                      {item.protocols.map((proto) => (
                        <li
                          key={proto}
                          className="flex items-start gap-2.5 text-sm text-[var(--nc-ink-secondary)]"
                        >
                          <Check
                            className="w-4 h-4 text-[var(--nc-accent-link)] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{proto}</span>
                        </li>
                      ))}
                    </ul>

                    {item.isPhysicianConsult ? (
                      <Link href="/doctors" className="btn-primary w-full">
                        Browse specialists
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onLoadIntoEstimator(item.id)}
                        className="btn-primary w-full"
                      >
                        Load into estimator
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
