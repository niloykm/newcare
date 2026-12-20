"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  FileCheck,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { RevealSection, RevealStagger } from "@/components/motion/Reveal";
import { CLINICAL_EASE, TACTILE_TAP } from "@/lib/motion";

const PRINCIPLES = [
  {
    number: "01",
    title: "Primary-source credential verification",
    description:
      "Every nurse, home health aide, and attending physician is verified directly against New York State licensing registries and ABMS board records prior to scheduling.",
    icon: ShieldCheck,
  },
  {
    number: "02",
    title: "Transparent rates and shared charting",
    description:
      "Families receive written hourly or live-in pricing upfront with zero multi-month contracts, plus electronic shift notes and vitals inside the patient portal.",
    icon: FileCheck,
  },
  {
    number: "03",
    title: "Continuous RN supervision",
    description:
      "In-home care plans are authored and periodically audited by supervisory Registered Nurses with clear escalation pathways to board-certified physicians.",
    icon: Stethoscope,
  },
];

export default function AboutPage() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-[var(--nc-canvas)] text-[var(--nc-ink)] pb-20">
      {/* Crisp editorial header */}
      <section className="container pt-12 pb-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, ease: CLINICAL_EASE }}
          className="max-w-3xl"
        >
          <span className="badge-clinical badge-info mb-4">
            Clinical Governance
          </span>
          <h1 className="font-display text-[2.25rem] sm:text-[3.125rem] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--nc-ink)]">
            Clinical governance for home care and specialist medicine.
          </h1>
          <p className="text-base sm:text-[1.0625rem] text-[var(--nc-ink-secondary)] leading-[1.6] max-w-[60ch] mt-4">
            NewCare coordinates RN-supervised in-home nursing, dementia and
            post-surgical caregiving, and board-certified physician consultations
            across Greater New York and the Tri-State area.
          </p>
        </motion.div>
      </section>

      {/* Balanced 2-column intro pairing team photo with RN-supervision narrative */}
      <section className="container pb-16 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <RevealSection className="lg:col-span-6 min-w-0">
          <figure className="m-0">
            <div className="group relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-[var(--nc-border)] bg-[var(--nc-surface-subtle)] shadow-[var(--nc-shadow-md)]">
              <Image
                src="/images/governance-team.webp"
                alt="NewCare clinical director and attending physician reviewing a written patient care plan"
                fill
                loading="eager"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] dark:brightness-[0.9] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </div>
            <figcaption className="mt-3 text-sm text-[var(--nc-ink-muted)]">
              Clinical leadership reviewing RN care plans and New York State
              registry verification records.
            </figcaption>
          </figure>
        </RevealSection>

        <RevealSection delay={0.08} className="lg:col-span-6 min-w-0">
          <div className="space-y-4 max-w-[60ch]">
            <h2 className="font-display text-[1.75rem] sm:text-[2.125rem] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--nc-ink)]">
              Built for families managing real transitions of care
            </h2>
            <p className="text-[15px] sm:text-base text-[var(--nc-ink-secondary)] leading-[1.65]">
              Arranging safe home support after an orthopedic surgery,
              hospitalization, or memory-care diagnosis should not require
              navigating unvetted marketplaces or opaque agency contracts.
            </p>
            <p className="text-[15px] sm:text-base text-[var(--nc-ink-secondary)] leading-[1.65]">
              Every NewCare clinician is W-2 employed, bonded,
              background-screened, and connected to our supervisory nursing desk
              so your household and your doctors always share an accurate care
              record.
            </p>
          </div>

          <div className="mt-7 rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-6 shadow-[var(--nc-shadow-sm)]">
            <h3 className="text-base font-semibold text-[var(--nc-ink)] mb-2">
              RN-supervision model
            </h3>
            <p className="text-sm sm:text-[15px] text-[var(--nc-ink-secondary)] leading-[1.6]">
              Every in-home care plan is authored and periodically audited by a
              supervisory Registered Nurse, with clear escalation pathways to our
              board-certified physicians.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <motion.div
                whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
              >
                <Link href="/#services" className="btn-primary text-sm">
                  <span>View care services</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </motion.div>
              <motion.div
                whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
              >
                <Link href="/contact" className="btn-secondary text-sm">
                  Contact intake desk
                </Link>
              </motion.div>
            </div>
          </div>
        </RevealSection>
      </section>

      {/* Elevated 3-column Operating Principles grid */}
      <section className="container">
        <RevealSection className="mb-7">
          <h2 className="font-display text-[1.75rem] sm:text-[2.25rem] font-bold tracking-[-0.03em] leading-[1.08] text-[var(--nc-ink)]">
            Operating principles
          </h2>
          <p className="text-[15px] text-[var(--nc-ink-secondary)] mt-2 max-w-[54ch]">
            The three governance commitments behind every home-care placement
            and specialist visit.
          </p>
        </RevealSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PRINCIPLES.map((p, idx) => {
            const Icon = p.icon;
            return (
              <RevealStagger key={p.number} index={idx} className="h-full">
                <article className="h-full rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-6 shadow-[var(--nc-shadow-sm)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--nc-accent-border)] hover:shadow-[var(--nc-shadow-md)] flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[var(--nc-accent-soft)] border border-[var(--nc-accent-border)] text-[var(--nc-accent-link)] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm font-medium tabular-nums text-[var(--nc-ink-muted)]">
                      {p.number}
                    </span>
                  </div>
                  <h3 className="font-display text-[1.125rem] font-semibold tracking-[-0.02em] text-[var(--nc-ink)] leading-snug">
                    {p.title}
                  </h3>
                  <p className="text-[14.5px] text-[var(--nc-ink-secondary)] leading-[1.6]">
                    {p.description}
                  </p>
                </article>
              </RevealStagger>
            );
          })}
        </div>
      </section>
    </div>
  );
}
