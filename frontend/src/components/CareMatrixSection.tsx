"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { CARE_SERVICES } from "@/lib/careData";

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
    rateDisplay: "$45 to $85",
    rateUnit: "per visit",
    rateShort: "$45 to $85",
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
      {/* Desktop (>= 1024px): Two-column ink-ruled specification schedule */}
      <div className="hidden lg:grid lg:grid-cols-12 border-t-2 border-[var(--color-rule-ink)] items-start">
        <div
          role="tablist"
          aria-label="Clinical care services"
          className="lg:col-span-5 divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]"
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
                className={`min-h-[68px] w-full text-left py-4 px-4 flex items-center justify-between gap-4 cursor-pointer transition-colors border-l-2 ${
                  isActive
                    ? "bg-[var(--color-paper-2)] border-[var(--color-accent-link)] text-[var(--color-ink)]"
                    : "bg-transparent border-transparent text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
                }`}
              >
                <div className="flex items-baseline gap-3.5 min-w-0">
                  <span className="font-mono text-xs tabular-nums text-[var(--color-muted)] shrink-0">
                    {item.index}
                  </span>
                  <span className="text-[15px] font-medium truncate">
                    {item.name}
                  </span>
                </div>
                <span className="font-mono text-sm tabular-nums text-[var(--color-ink)] shrink-0">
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
          className="lg:col-span-7 lg:pl-10 lg:border-l lg:border-[var(--color-rule)] pt-8 pb-4 min-w-0"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3 text-sm text-[var(--color-muted)]">
            <span className="font-medium text-[var(--color-ink-2)]">
              {activeItem.category}
            </span>
            <span>{activeItem.clinicians}</span>
          </div>

          <h3 className="font-display text-[2.125rem] font-normal leading-[1.08] tracking-[-0.015em] text-[var(--color-ink)] mt-2.5">
            {activeItem.name}
          </h3>
          <p className="text-base text-[var(--color-ink-2)] leading-[1.55] mt-3 max-w-[56ch]">
            {activeItem.description}
          </p>

          <div className="my-7 py-5 border-y border-[var(--color-rule)] grid grid-cols-2 gap-6 items-start">
            <div>
              <p className="text-sm text-[var(--color-muted)] mb-1.5">Rate</p>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-display text-[2.25rem] font-normal leading-none text-[var(--color-ink)] tabular-nums">
                  {activeItem.rateDisplay}
                </span>
                <span className="text-sm text-[var(--color-muted)]">
                  {activeItem.rateUnit}
                </span>
              </div>
              {activeItem.liveInNote && (
                <p className="font-mono text-xs tabular-nums text-[var(--color-muted)] mt-1.5">
                  {activeItem.liveInNote}
                </p>
              )}
            </div>
            <div className="pl-6 border-l border-[var(--color-rule)]">
              <p className="text-sm text-[var(--color-muted)] mb-1.5">
                Minimum shift
              </p>
              <p className="text-base font-medium text-[var(--color-ink)]">
                {activeItem.minShift}
              </p>
              <p className="text-sm text-[var(--color-muted)] mt-1">
                Written rate confirmed prior to start
              </p>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-[var(--color-muted)] mb-3">
              Included in every plan
            </p>
            <ul className="border-t border-[var(--color-rule)] divide-y divide-[var(--color-rule)]">
              {activeItem.protocols.map((proto) => (
                <li
                  key={proto}
                  className="py-3 flex items-start gap-3 text-[15px] text-[var(--color-ink)]"
                >
                  <Check
                    className="w-4 h-4 text-[var(--color-accent-link)] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>{proto}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 pt-6 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-4">
            <span className="text-sm text-[var(--color-muted)]">
              No multi-month contracts, 24h schedule notice.
            </span>
            {activeItem.isPhysicianConsult ? (
              <Link href="/doctors" className="btn-primary">
                Browse specialists
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onLoadIntoEstimator(activeItem.id)}
                className="btn-primary"
              >
                Load into estimator
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile (< 1024px): Clean ink-ruled disclosure list */}
      <div className="lg:hidden border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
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
                className="min-h-[60px] w-full py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-baseline gap-2.5 min-w-0 flex-1">
                  <span className="font-mono text-xs tabular-nums text-[var(--color-muted)] shrink-0">
                    {item.index}
                  </span>
                  <span className="text-[15px] font-medium leading-snug text-[var(--color-ink)]">
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-sm tabular-nums text-[var(--color-ink)]">
                    {item.rateShort}
                  </span>
                  <Plus
                    className={`w-4 h-4 shrink-0 text-[var(--color-muted)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? "rotate-45 text-[var(--color-accent-link)]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </button>

              {isOpen && (
                <div id={panelId} className="pb-6 pt-1 space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <span className="font-medium text-[var(--color-ink-2)]">
                      {item.category}
                    </span>
                    <span className="text-[var(--color-muted)]">
                      {item.clinicians}
                    </span>
                  </div>

                  <p className="text-[15px] text-[var(--color-ink-2)] leading-[1.55]">
                    {item.description}
                  </p>

                  <div className="bg-[var(--color-paper-2)] border-t-2 border-[var(--color-rule-ink)] p-4 flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span className="font-display text-[1.75rem] leading-none text-[var(--color-ink)] tabular-nums">
                        {item.rateDisplay}
                      </span>
                      <span className="text-sm text-[var(--color-muted)] ml-1.5">
                        {item.rateUnit}
                      </span>
                      {item.liveInNote && (
                        <span className="block font-mono text-xs text-[var(--color-muted)] tabular-nums mt-1">
                          {item.liveInNote}
                        </span>
                      )}
                    </div>
                    <span className="text-sm text-[var(--color-ink-2)]">
                      {item.minShift}
                    </span>
                  </div>

                  <ul className="space-y-2">
                    {item.protocols.map((proto) => (
                      <li
                        key={proto}
                        className="flex items-start gap-2.5 text-sm text-[var(--color-ink)]"
                      >
                        <Check
                          className="w-4 h-4 text-[var(--color-accent-link)] shrink-0 mt-0.5"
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
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
