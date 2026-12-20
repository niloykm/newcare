"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { CARE_WORKFLOW_STEPS, VETTING_STANDARDS } from "@/lib/careData";
import { EASE_CLINICAL } from "@/lib/motion";
import { RevealSection, useSafeInView } from "@/components/motion";

interface IntakeSpineStepProps {
  step: string;
  title: string;
  timeline: string;
  description: string;
  index: number;
  activeStepIndex: number;
}

function IntakeSpineStep({
  step,
  title,
  timeline,
  description,
  index,
  activeStepIndex,
}: IntakeSpineStepProps) {
  const stepRef = useRef<HTMLLIElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isVisible = useSafeInView(stepRef);
  const isIgnited =
    Boolean(prefersReducedMotion) || (isVisible && (index <= activeStepIndex || index === 0));
  const isCompleted = !prefersReducedMotion && isVisible && index < activeStepIndex;

  return (
    <li ref={stepRef} className="relative pl-12 pb-8 last:pb-0">
      {/* Spine indicator node */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-0.5 w-7 h-7 rounded-full border flex items-center justify-center font-mono text-[11px] font-semibold tabular-nums transition-[background-color,border-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCompleted
            ? "bg-[var(--success)] border-[var(--success)] text-white"
            : isIgnited
              ? "bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-muted)]"
        }`}
      >
        {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : step}
      </span>

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, x: 16 }}
        animate={isVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: 16 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.4, delay: index * 0.06, ease: EASE_CLINICAL }
        }
      >
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-[var(--ink-primary)]">
            {title}
          </h3>
          <span className="text-xs font-medium text-[var(--ink-muted)]">
            {timeline}
          </span>
        </div>
        <p className="text-sm text-[var(--ink-secondary)] leading-[1.62] mt-1.5 max-w-[54ch]">
          {description}
        </p>
      </motion.div>
    </li>
  );
}

export default function ClinicalProcessSection() {
  const prefersReducedMotion = useReducedMotion();
  const spineRef = useRef<HTMLDivElement>(null);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: spineRef,
    offset: ["start 80%", "end 55%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const nextIndex = latest >= 0.68 ? 2 : latest >= 0.35 ? 1 : 0;
    setActiveStepIndex((prev) => (prev === nextIndex ? prev : nextIndex));
  });

  return (
    <section
      id="standards"
      className="bg-[var(--bg-canvas)] py-16 md:py-24 border-b border-[var(--border-hairline)] scroll-mt-24"
    >
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Scroll-Drawn 3-Step Clinical Intake Spine */}
          <div className="lg:col-span-6">
            <RevealSection>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] mb-2">
                How Care Starts
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] leading-[1.15] text-[var(--ink-primary)] mb-9">
                A clear clinical process from intake to daily oversight
              </h2>
            </RevealSection>

            <div ref={spineRef} className="relative">
              {/* Hairline static track */}
              <div
                aria-hidden="true"
                className="absolute left-[13px] top-3 bottom-3 w-px bg-[var(--border-hairline)]"
              />
              {/* Scroll-drawn accent spine */}
              <motion.div
                aria-hidden="true"
                style={{
                  scaleY: prefersReducedMotion ? 1 : smoothProgress,
                }}
                className="absolute left-[12.5px] top-3 bottom-3 w-[2px] origin-top bg-[var(--accent)]"
              />

              <ol className="relative">
                {CARE_WORKFLOW_STEPS.map((item, idx) => (
                  <IntakeSpineStep
                    key={item.step}
                    step={item.step}
                    title={item.title}
                    timeline={item.timeline}
                    description={item.description}
                    index={idx}
                    activeStepIndex={activeStepIndex}
                  />
                ))}
              </ol>
            </div>
          </div>

          {/* Right: Caregiver Vetting & Clinical Governance Ledger */}
          <RevealSection delay={0.08} className="lg:col-span-6">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-xs)] p-6 sm:p-8">
              <div className="flex items-start gap-2.5 mb-2">
                <ShieldCheck
                  className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <h2 className="font-display text-xl font-medium tracking-[-0.015em] text-[var(--ink-primary)]">
                  Caregiver Vetting &amp; Clinical Governance
                </h2>
              </div>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed mb-6">
                Every clinician completes primary-source verification and hands-on skills
                review prior to household placement.
              </p>

              <ul className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                {VETTING_STANDARDS.map((item, idx) => (
                  <li key={item.label} className="py-3.5 flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)] pt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        {item.label}
                      </p>
                      <p className="text-xs text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 pt-4 border-t border-[var(--border-hairline)]">
                <Link
                  href="/about"
                  className="group inline-flex items-center min-h-[44px] gap-1.5 text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-md"
                >
                  <span>Read full clinical governance standards</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            {/* Home support imagery */}
            <div className="mt-8 flex items-center justify-center">
              <div className="relative w-full max-w-xs aspect-[16/9] rounded-xl border border-[var(--border-hairline)] overflow-hidden shadow-[var(--shadow-xs)]">
                <Image
                  src="/images/home-support.webp"
                  alt="Nurse assisting a patient with tea"
                  fill
                  className="object-cover object-center"
                  loading="lazy"
                  unoptimized
                />
              </div>
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
