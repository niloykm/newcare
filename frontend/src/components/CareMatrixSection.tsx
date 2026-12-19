"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUp, Check, Plus } from "lucide-react";
import { CARE_SERVICES } from "@/lib/careData";
import { EASE_CLINICAL, SHARED_PILL_SPRING } from "@/lib/motion";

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
    rateUnit: "/ hour",
    rateShort: `$${service.hourlyRate}/hr`,
    liveInNote: service.dailyLiveInRate ? `$${service.dailyLiveInRate}/24h live-in` : undefined,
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
    rateUnit: "/ visit",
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

export default function CareMatrixSection({ onLoadIntoEstimator }: CareMatrixSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>(CARE_MATRIX_ITEMS[0].id);
  const [openMobileId, setOpenMobileId] = useState<string | null>(CARE_MATRIX_ITEMS[0].id);

  const activeItem =
    CARE_MATRIX_ITEMS.find((item) => item.id === activeId) ?? CARE_MATRIX_ITEMS[0];

  return (
    <>
      {/* Desktop (>= 1024px): 5/7 Interactive Split Matrix */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-8 items-stretch">
        <LayoutGroup id="care-matrix">
          <div
            role="tablist"
            aria-label="Clinical care services"
            className="lg:col-span-5 border-y border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] flex flex-col justify-between"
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
                  className="relative flex-1 min-h-[64px] w-full text-left py-4 px-4 flex items-center justify-between gap-3 cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
                >
                  {isActive && (
                    <>
                      <motion.span
                        layoutId="care-matrix-active-bg"
                        transition={
                          prefersReducedMotion ? { duration: 0 } : SHARED_PILL_SPRING
                        }
                        className="absolute inset-0 bg-[var(--bg-surface)]"
                        aria-hidden="true"
                      />
                      <motion.span
                        layoutId="care-matrix-active-bar"
                        transition={
                          prefersReducedMotion ? { duration: 0 } : SHARED_PILL_SPRING
                        }
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                    </>
                  )}
                  <div className="relative z-10 flex items-baseline gap-3 min-w-0">
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 transition-colors duration-200 ${
                        isActive
                          ? "text-[var(--accent)] font-semibold"
                          : "text-[var(--ink-muted)] font-medium"
                      }`}
                    >
                      {item.index}
                    </span>
                    <span
                      className={`text-sm font-semibold truncate transition-colors duration-200 ${
                        isActive
                          ? "text-[var(--ink-primary)]"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      {item.name}
                    </span>
                  </div>
                  <span
                    className={`relative z-10 font-mono text-xs tabular-nums shrink-0 transition-colors duration-200 ${
                      isActive
                        ? "text-[var(--accent)] font-semibold"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    {item.rateShort}
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        <div
          id={`care-matrix-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`care-matrix-tab-${activeItem.id}`}
          className="lg:col-span-7 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-xs)] p-7 xl:p-8 flex flex-col justify-between"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeItem.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.24, ease: EASE_CLINICAL }
              }
              className="flex flex-col justify-between h-full"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--accent)]">
                    <span className="font-mono tabular-nums">{activeItem.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeItem.category}</span>
                  </span>
                  <span className="text-xs text-[var(--ink-muted)]">
                    {activeItem.clinicians}
                  </span>
                </div>

                <h3 className="font-display text-2xl xl:text-[1.75rem] font-normal tracking-[-0.02em] leading-[1.18] text-[var(--ink-primary)]">
                  {activeItem.name}
                </h3>
                <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-[1.6] mt-2.5 max-w-[58ch]">
                  {activeItem.description}
                </p>

                <div className="border-y border-[var(--border-hairline)] py-4 my-6 grid grid-cols-2 gap-4 items-center">
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)] mb-1">
                      Transparent Rate
                    </span>
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)] tabular-nums">
                        {activeItem.rateDisplay}
                      </span>
                      <span className="text-xs text-[var(--ink-secondary)]">
                        {activeItem.rateUnit}
                      </span>
                    </div>
                    {activeItem.liveInNote && (
                      <span className="block text-xs font-mono text-[var(--ink-muted)] tabular-nums mt-0.5">
                        {activeItem.liveInNote}
                      </span>
                    )}
                  </div>
                  <div className="pl-4 border-l border-[var(--border-hairline)]">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)] mb-1">
                      Scheduling &amp; Minimum
                    </span>
                    <p className="text-sm font-medium text-[var(--ink-primary)]">
                      {activeItem.minShift}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      Written rate confirmed prior to start
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)] mb-3">
                    Clinical Inclusions
                  </p>
                  <ul className="space-y-2.5">
                    {activeItem.protocols.map((proto) => (
                      <li
                        key={proto}
                        className="flex items-start gap-2.5 text-sm text-[var(--ink-primary)]"
                      >
                        <Check
                          className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{proto}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-[var(--ink-muted)]">
                  No multi-month contracts · 24h schedule notice
                </span>
                {activeItem.isPhysicianConsult ? (
                  <motion.div whileTap={{ scale: 0.97 }} className="inline-flex">
                    <Link href="/doctors" className="group btn-primary min-h-[48px] px-5">
                      <span>Browse Specialists</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </motion.div>
                ) : (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onLoadIntoEstimator(activeItem.id)}
                    className="group btn-primary min-h-[48px] px-5"
                  >
                    <span>Load into Care Estimator</span>
                    <ArrowUp
                      className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </motion.button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile (< 1024px): Clean 1px-ruled Expanding Accordion */}
      <div className="lg:hidden border-y border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
        {CARE_MATRIX_ITEMS.map((item) => {
          const isOpen = openMobileId === item.id;
          const panelId = `care-matrix-mobile-panel-${item.id}`;
          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenMobileId(isOpen ? null : item.id)}
                className="min-h-[56px] w-full py-4 px-1 flex items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
              >
                <div className="flex items-baseline gap-2.5 min-w-0 flex-1">
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      isOpen
                        ? "text-[var(--accent)] font-semibold"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    {item.index}
                  </span>
                  <span
                    className={`text-sm font-semibold leading-snug ${
                      isOpen ? "text-[var(--ink-primary)]" : "text-[var(--ink-secondary)]"
                    }`}
                  >
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono text-xs font-medium tabular-nums text-[var(--ink-secondary)]">
                    {item.rateShort}
                  </span>
                  <Plus
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen
                        ? "rotate-45 text-[var(--accent)]"
                        : "rotate-0 text-[var(--ink-muted)]"
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key={panelId}
                    id={panelId}
                    initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { height: 0, opacity: 0 }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.26, ease: EASE_CLINICAL }
                    }
                    className="overflow-hidden"
                  >
                    <div className="pb-5 pt-1 px-1 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[var(--accent)]">
                          {item.category}
                        </span>
                        <span className="text-[var(--ink-muted)]">{item.clinicians}</span>
                      </div>

                      <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                        {item.description}
                      </p>

                      <div className="rounded-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3.5 flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <span className="font-mono text-xl font-semibold text-[var(--ink-primary)] tabular-nums">
                            {item.rateDisplay}
                          </span>
                          <span className="text-xs text-[var(--ink-secondary)] ml-1">
                            {item.rateUnit}
                          </span>
                          {item.liveInNote && (
                            <span className="block text-xs font-mono text-[var(--ink-muted)] tabular-nums mt-0.5">
                              {item.liveInNote}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-medium text-[var(--ink-secondary)]">
                          {item.minShift}
                        </span>
                      </div>

                      <ul className="space-y-2">
                        {item.protocols.map((proto, idx) => (
                          <motion.li
                            key={proto}
                            initial={prefersReducedMotion ? false : { opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : {
                                    duration: 0.22,
                                    delay: idx * 0.04,
                                    ease: EASE_CLINICAL,
                                  }
                            }
                            className="flex items-start gap-2 text-xs text-[var(--ink-primary)]"
                          >
                            <Check
                              className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{proto}</span>
                          </motion.li>
                        ))}
                      </ul>

                      {item.isPhysicianConsult ? (
                        <motion.div whileTap={{ scale: 0.97 }} className="w-full">
                          <Link
                            href="/doctors"
                            className="group btn-primary w-full min-h-[48px] text-sm"
                          >
                            <span>Browse Specialists</span>
                            <ArrowRight
                              className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </Link>
                        </motion.div>
                      ) : (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => onLoadIntoEstimator(item.id)}
                          className="group btn-primary w-full min-h-[48px] text-sm"
                        >
                          <span>Load into Care Estimator</span>
                          <ArrowUp className="w-4 h-4" aria-hidden="true" />
                        </motion.button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </>
  );
}
