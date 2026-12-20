"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { RevealSection, RevealStagger } from "@/components/MotionPrimitives";

export default function AboutPage() {
  const principles = [
    {
      number: "01",
      title: "Primary-Source Credential Verification",
      description:
        "Every nurse, home health aide, and attending physician is verified directly against New York State licensing registries and ABMS board records prior to scheduling.",
    },
    {
      number: "02",
      title: "Transparent Rates & Shared Charting",
      description:
        "Families receive written hourly or live-in pricing upfront with zero multi-month contracts, plus electronic shift notes and vitals inside the Patient Portal.",
    },
    {
      number: "03",
      title: "Continuous RN Supervision",
      description:
        "In-home care plans are authored and periodically audited by supervisory Registered Nurses with clear escalation pathways to board-certified physicians.",
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] pb-20">
      {/* Header */}
      <section className="bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] py-14 md:py-20">
        <div className="container max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] mb-3">
            About NewCare
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-[-0.025em] text-[var(--ink-primary)] leading-[1.12] mb-4">
            Clinical governance for in-home care and specialist medicine
          </h1>
          <p className="text-base text-[var(--ink-secondary)] leading-[1.65] max-w-[60ch]">
            NewCare coordinates RN-supervised in-home nursing, dementia and post-surgical
            caregiving, and board-certified physician consultations across Greater New York
            and the Tri-State area.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="container max-w-4xl pt-12 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          {/* Left: editorial copy + RN-supervision model + actions */}
          <RevealSection className="md:col-span-7 space-y-6">
            <h2 className="font-display text-2xl font-normal tracking-[-0.02em] text-[var(--ink-primary)]">
              Built for families managing real transitions of care
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-[1.65]">
              Arranging safe home support after an orthopedic surgery, hospitalization, or
              memory-care diagnosis should not require navigating unvetted marketplaces or
              opaque agency contracts.
            </p>
            <p className="text-sm text-[var(--ink-secondary)] leading-[1.65]">
              Every NewCare clinician is W-2 employed, bonded, background-screened, and
              connected to our supervisory nursing desk so your household and your doctors
              always share an accurate care record.
            </p>

            {/* RN-Supervision Model */}
            <div className="pt-6 border-t border-[var(--border-hairline)]">
              <h3 className="font-display text-lg font-medium text-[var(--ink-primary)] mb-3">
                RN-Supervision Model
              </h3>
              <p className="text-sm text-[var(--ink-secondary)] leading-[1.65] mb-4">
                Every in-home care plan is authored and periodically audited by a
                supervisory Registered Nurse, with clear escalation pathways to our
                board-certified physicians. Your household and your doctors always share
                an accurate, up-to-date care record.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/#services" className="btn-primary group text-sm min-h-[44px]">
                  <span>View Care Services</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <Link href="/contact" className="btn-secondary text-sm min-h-[44px]">
                  Contact Intake Desk
                </Link>
              </div>
            </div>
          </RevealSection>

          {/* Right: governance team portrait (16:9, framed cleanly) */}
          <RevealSection delay={0.1} className="md:col-span-5">
            <div
              className="card p-1 aspect-[16/9] rounded-lg overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
            >
              <Image
                src="/images/governance-team.webp"
                alt="NewCare governance team"
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-cover object-center"
                unoptimized
              />
            </div>
          </RevealSection>
        </div>

        {/* Operating Principles */}
        <div className="pt-10 border-t border-[var(--border-hairline)]">
          <RevealSection>
            <h2 className="font-display text-2xl font-normal tracking-[-0.02em] text-[var(--ink-primary)] mb-6">
              Operating Principles
            </h2>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {principles.map((p, idx) => (
              <RevealStagger key={p.title} index={idx} className="flex">
                <div className="flex flex-col gap-2">
                  <span
                    className="font-mono text-[var(--accent)] font-semibold text-xl tabular-nums leading-none"
                  >
                    {p.number}
                  </span>
                  <h3 className="font-display text-lg font-medium text-[var(--ink-primary)] mb-2">
                    {p.title}
                  </h3>
                  <p className="text-sm text-[var(--ink-secondary)] leading-[1.6]">
                    {p.description}
                  </p>
                </div>
              </RevealStagger>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
