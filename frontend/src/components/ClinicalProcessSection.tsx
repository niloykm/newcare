"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  Activity,
  ArrowRight,
  Check,
  ClipboardCheck,
  UserCheck,
} from "lucide-react";
import { CARE_WORKFLOW_STEPS, VETTING_STANDARDS } from "@/lib/careData";
import { CLINICAL_EASE, REVEAL_VIEWPORT } from "@/lib/motion";

const STEP_META = [
  {
    shortTitle: "Intake",
    badge: "Hour 0",
    Icon: ClipboardCheck,
  },
  {
    shortTitle: "Matched",
    badge: "3–4 hrs",
    Icon: UserCheck,
  },
  {
    shortTitle: "Supervised",
    badge: "Day 1+",
    Icon: Activity,
  },
] as const;

export default function ClinicalProcessSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="standards"
      className="bg-[var(--nc-surface)] border-y border-[var(--nc-border)] py-16 md:py-24 scroll-mt-[72px]"
    >
      <div className="container">
        {/* Part A: Connected 3-Step Horizontal Progression Grid */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.4, ease: CLINICAL_EASE }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10"
        >
          <div>
            <span className="badge-clinical badge-info mb-3">
              RN Intake Protocol
            </span>
            <h2 className="font-display text-[2rem] sm:text-[2.5rem] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--nc-ink)]">
              From RN intake to supervised care
            </h2>
          </div>
          <p className="text-[15px] text-[var(--nc-ink-secondary)] leading-[1.6] max-w-[42ch]">
            Three clear clinical steps from initial assessment to daily shift
            charting and ongoing RN oversight.
          </p>
        </motion.div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Desktop horizontal connector line */}
          <div
            className="hidden md:block absolute top-11 left-[16%] right-[16%] h-[2px] bg-[var(--nc-border)] pointer-events-none"
            aria-hidden="true"
          />

          {CARE_WORKFLOW_STEPS.map((item, idx) => {
            const meta = STEP_META[idx] ?? STEP_META[0];
            const Icon = meta.Icon;
            return (
              <motion.article
                key={item.step}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={REVEAL_VIEWPORT}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.08,
                  ease: CLINICAL_EASE,
                }}
                className="relative z-10 rounded-2xl bg-[var(--nc-canvas)] border border-[var(--nc-border)] p-6 shadow-[var(--nc-shadow-sm)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--nc-accent-border)] hover:shadow-[var(--nc-shadow-md)]"
              >
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="w-11 h-11 rounded-xl bg-[var(--nc-surface)] border border-[var(--nc-border)] shadow-[var(--nc-shadow-sm)] flex items-center justify-center text-[var(--nc-accent-link)]">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-medium tabular-nums px-2.5 py-1 rounded-full bg-[var(--nc-accent-soft)] text-[var(--nc-accent-link)] border border-[var(--nc-accent-border)]">
                    {meta.badge}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold tabular-nums text-[var(--nc-accent-link)]">
                    {item.step}
                  </span>
                  <span className="text-xs font-medium uppercase tracking-[0.04em] text-[var(--nc-ink-muted)]">
                    {meta.shortTitle}
                  </span>
                </div>

                <h3 className="mt-1.5 text-[1.125rem] font-semibold tracking-[-0.02em] text-[var(--nc-ink)]">
                  {item.title}
                </h3>

                <p className="mt-2.5 text-[14.5px] text-[var(--nc-ink-secondary)] leading-[1.6]">
                  {item.description}
                </p>

                <p className="mt-4 pt-3 border-t border-[var(--nc-border)] text-xs font-medium text-[var(--nc-ink-muted)]">
                  {item.timeline}
                </p>
              </motion.article>
            );
          })}
        </div>

        {/* Part B: Vetting Checklist + Home Support Photograph */}
        <div className="mt-14 pt-12 border-t border-[var(--nc-border)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.42, ease: CLINICAL_EASE }}
            className="lg:col-span-6 min-w-0"
          >
            <h2 className="font-display text-[1.75rem] sm:text-[2.125rem] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--nc-ink)]">
              Caregiver vetting &amp; clinical governance
            </h2>
            <p className="mt-3 text-[15px] text-[var(--nc-ink-secondary)] leading-[1.6] max-w-[50ch] mb-6">
              Every clinician completes primary-source verification and hands-on
              skills review before placement.
            </p>

            <ul className="rounded-2xl bg-[var(--nc-canvas)] border border-[var(--nc-border)] divide-y divide-[var(--nc-border)] shadow-[var(--nc-shadow-sm)] overflow-hidden">
              {VETTING_STANDARDS.map((item) => (
                <li
                  key={item.label}
                  className="px-5 py-4 flex items-start gap-3.5"
                >
                  <span className="w-6 h-6 rounded-full bg-[var(--nc-accent-soft)] border border-[var(--nc-accent-border)] flex items-center justify-center shrink-0 mt-0.5">
                    <Check
                      className="w-3.5 h-3.5 text-[var(--nc-accent-link)]"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-semibold text-[var(--nc-ink)]">
                      {item.label}
                    </p>
                    <p className="text-sm text-[var(--nc-ink-secondary)] mt-0.5 leading-[1.55]">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-5">
              <Link
                href="/about"
                className="nc-link text-[15px] inline-flex items-center gap-1.5"
              >
                <span>Read clinical governance standards</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.44, delay: 0.08, ease: CLINICAL_EASE }}
            className="lg:col-span-6 min-w-0"
          >
            <figure className="m-0">
              <div className="group relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-[var(--nc-border)] shadow-[var(--nc-shadow-md)] bg-[var(--nc-surface-subtle)]">
                <Image
                  src="/images/home-support.webp"
                  alt="Registered nurse sitting beside an older client in a living room during a home visit"
                  fill
                  loading="eager"
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
              </div>
              <figcaption className="mt-3 text-sm text-[var(--nc-ink-muted)] leading-relaxed">
                W-2 bonded nurses and aides verified directly against New York
                State licensing registries.
              </figcaption>
            </figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
