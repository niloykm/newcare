"use client";

import Link from "next/link";
import Image from "next/image";
import { CARE_WORKFLOW_STEPS, VETTING_STANDARDS } from "@/lib/careData";

const TIMELINE_SPANS = [
  { colClass: "md:col-start-1 md:col-span-1", barClass: "h-2 bg-[var(--color-ink)]" },
  {
    colClass: "md:col-start-2 md:col-span-2",
    barClass: "h-2 bg-[var(--color-paper-3)] border border-[var(--color-field-edge)]",
  },
  { colClass: "md:col-start-3 md:col-span-2", barClass: "h-[2px] bg-[var(--color-accent-link)]" },
];

export default function ClinicalProcessSection() {
  return (
    <section
      id="standards"
      className="bg-[var(--color-paper-2)] border-y border-[var(--color-rule)] py-16 md:py-24 scroll-mt-[72px]"
    >
      <div className="container">
        {/* Part A: Horizontal DM Mono Intake Time-Scale */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
          <h2 className="font-display text-[2.25rem] sm:text-[2.75rem] font-normal leading-[1.04] text-[var(--color-ink)]">
            From RN intake to supervised care
          </h2>
          <p className="text-base text-[var(--color-muted)] leading-[1.55] max-w-[40ch]">
            Three clinical steps from initial assessment to daily shift charting.
          </p>
        </div>

        <div className="border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
          {/* Desktop Ruler Header */}
          <div className="hidden md:grid md:grid-cols-12 items-center py-3 text-sm font-medium text-[var(--color-muted)]">
            <span className="md:col-span-5">Phase</span>
            <div className="md:col-span-7 grid grid-cols-4 border-l border-[var(--color-rule)] pl-4 text-xs font-medium text-[var(--color-muted)]">
              <span>Hour 0</span>
              <span>Hours 3 to 4</span>
              <span>Day 1</span>
              <span>Ongoing</span>
            </div>
          </div>

          {CARE_WORKFLOW_STEPS.map((item, idx) => {
            const span = TIMELINE_SPANS[idx] ?? TIMELINE_SPANS[0];
            return (
              <div
                key={item.step}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-0 py-6 items-center"
              >
                <div className="md:col-span-5 pr-0 md:pr-6 min-w-0">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-sm tabular-nums text-[var(--color-muted)] shrink-0">
                      {item.step}
                    </span>
                    <h3 className="text-base font-medium text-[var(--color-ink)]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-sm text-[var(--color-ink-2)] leading-[1.55] max-w-[44ch] md:pl-7">
                    {item.description}
                  </p>
                </div>

                <div className="md:col-span-7 md:border-l md:border-[var(--color-rule)] md:pl-4">
                  <div className="flex flex-col gap-1.5 md:grid md:grid-cols-4 md:items-center md:gap-2 min-h-[36px]">
                    <div className={`${span.colClass} space-y-2`}>
                      <div className={span.barClass} aria-hidden="true" />
                      <span className="block text-xs font-medium text-[var(--color-ink)] whitespace-nowrap">
                        {item.timeline}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Part B: Vetting Ledger + Framed Home Support Photograph */}
        <div className="mt-16 pt-12 border-t border-[var(--color-rule)] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6 min-w-0">
            <h2 className="font-display text-[1.875rem] sm:text-[2.25rem] font-normal leading-[1.06] text-[var(--color-ink)]">
              Caregiver vetting and clinical governance
            </h2>
            <p className="mt-3 text-base text-[var(--color-ink-2)] leading-[1.55] max-w-[50ch] mb-6">
              Every clinician completes primary-source verification and hands-on
              skills review before placement.
            </p>

            <ul className="border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
              {VETTING_STANDARDS.map((item, idx) => (
                <li key={item.label} className="py-4 flex items-start gap-4">
                  <span className="font-mono text-xs tabular-nums text-[var(--color-muted)] pt-1 shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-[var(--color-ink)]">
                      {item.label}
                    </p>
                    <p className="text-sm text-[var(--color-ink-2)] mt-1 leading-[1.5]">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <Link
                href="/about"
                className="loom-link text-[15px] text-[var(--color-ink)]"
              >
                Read clinical governance standards
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <figure className="loom-photo loom-scene m-0">
              <div className="relative w-full aspect-[16/9] overflow-hidden bg-[var(--color-paper-3)]">
                <Image
                  src="/images/home-support.webp"
                  alt="Registered nurse sitting beside an older client in a living room during a home visit"
                  fill
                  loading="eager"
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover object-center"
                />
              </div>
              <figcaption className="mt-3 text-sm font-medium text-[var(--color-muted)]">
                W-2 bonded nurses and aides verified directly against New York
                State licensing registries.
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
