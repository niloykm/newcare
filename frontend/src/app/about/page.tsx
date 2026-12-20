"use client";

import Link from "next/link";
import Image from "next/image";

const PRINCIPLES = [
  {
    number: "01",
    title: "Primary-source credential verification",
    description:
      "Every nurse, home health aide, and attending physician is verified directly against New York State licensing registries and ABMS board records prior to scheduling.",
  },
  {
    number: "02",
    title: "Transparent rates and shared charting",
    description:
      "Families receive written hourly or live-in pricing upfront with zero multi-month contracts, plus electronic shift notes and vitals inside the patient portal.",
  },
  {
    number: "03",
    title: "Continuous RN supervision",
    description:
      "In-home care plans are authored and periodically audited by supervisory Registered Nurses with clear escalation pathways to board-certified physicians.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
      {/* Masthead directly on canvas (no header slab) */}
      <section className="container pt-12 pb-10 border-b-2 border-[var(--color-rule-ink)]">
        <h1 className="font-display text-[2.5rem] sm:text-[3.5rem] font-normal leading-[1.03] text-[var(--color-ink)] max-w-[18ch]">
          Clinical governance for home care and specialist medicine.
        </h1>
        <p className="text-base sm:text-[1.0625rem] text-[var(--color-ink-2)] leading-[1.55] max-w-[56ch] mt-5">
          NewCare coordinates RN-supervised in-home nursing, dementia and
          post-surgical caregiving, and board-certified physician consultations
          across Greater New York and the Tri-State area.
        </p>
      </section>

      {/* Asymmetric essay + framed photography */}
      <section className="container py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7 min-w-0">
          <figure className="loom-photo loom-scene m-0">
            <div className="relative w-full aspect-[16/10] overflow-hidden bg-[var(--color-paper-2)]">
              <Image
                src="/images/governance-team.webp"
                alt="NewCare clinical director and attending physician reviewing a written patient care plan"
                fill
                loading="eager"
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center"
              />
            </div>
            <figcaption className="mt-3 text-sm font-medium text-[var(--color-muted)]">
              Clinical leadership reviewing RN care plans and New York State
              registry verification records.
            </figcaption>
          </figure>
        </div>

        <div className="lg:col-span-5 min-w-0 max-w-[65ch]">
          <h2 className="font-display text-[1.875rem] sm:text-[2.25rem] font-normal leading-[1.08] text-[var(--color-ink)]">
            Built for families managing real transitions of care
          </h2>
          <p className="text-base text-[var(--color-ink-2)] leading-[1.6] mt-4">
            Arranging safe home support after an orthopedic surgery,
            hospitalization, or memory-care diagnosis should not require
            navigating unvetted marketplaces or opaque agency contracts.
          </p>
          <p className="text-base text-[var(--color-ink-2)] leading-[1.6] mt-4">
            Every NewCare clinician is W-2 employed, bonded, background-screened,
            and connected to our supervisory nursing desk so your household and
            your doctors always share an accurate care record.
          </p>

          <div className="mt-8 pt-6 border-t border-[var(--color-rule)]">
            <h3 className="text-base font-medium text-[var(--color-ink)] mb-2">
              RN-supervision model
            </h3>
            <p className="text-base text-[var(--color-ink-2)] leading-[1.6]">
              Every in-home care plan is authored and periodically audited by a
              supervisory Registered Nurse, with clear escalation pathways to our
              board-certified physicians.
            </p>
            <div className="flex flex-wrap items-center gap-6 mt-6">
              <Link href="/#services" className="btn-primary text-sm">
                View care services
              </Link>
              <Link
                href="/contact"
                className="loom-link text-sm text-[var(--color-ink)]"
              >
                Contact intake desk
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Operating principles register */}
      <section className="bg-[var(--color-paper-2)] border-t border-[var(--color-rule)] py-16 md:py-20">
        <div className="container">
          <h2 className="font-display text-[2rem] sm:text-[2.5rem] font-normal leading-[1.06] text-[var(--color-ink)] mb-8">
            Operating principles
          </h2>
          <div className="border-t-2 border-[var(--color-rule-ink)] pt-8 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {PRINCIPLES.map((p) => (
              <div key={p.number} className="space-y-2.5 min-w-0">
                <span className="font-mono text-sm tabular-nums text-[var(--color-accent-link)] block">
                  {p.number}
                </span>
                <h3 className="text-lg font-medium text-[var(--color-ink)] leading-snug">
                  {p.title}
                </h3>
                <p className="text-[15px] text-[var(--color-ink-2)] leading-[1.6]">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
