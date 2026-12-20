"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { DoctorProfile } from "@/data/doctorsData";
import { CLINICAL_EASE, REVEAL_VIEWPORT } from "@/lib/motion";

interface SpecialistsShowcaseProps {
  doctors: DoctorProfile[];
  totalDoctorsCount: number;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/^dr\.?\s+/i, "").trim();
  if (!cleaned) return "MD";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function SpecialistsShowcase({
  doctors,
  totalDoctorsCount,
}: SpecialistsShowcaseProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="bg-[var(--nc-canvas)] py-16 md:py-24">
      <div className="container">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.4, ease: CLINICAL_EASE }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"
        >
          <div>
            <span className="badge-clinical badge-info mb-3">
              ABMS Board-Certified
            </span>
            <h2 className="font-display text-[2rem] sm:text-[2.5rem] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--nc-ink)]">
              Featured specialists
            </h2>
            <p className="text-[15px] text-[var(--nc-ink-secondary)] mt-2 max-w-[48ch]">
              Direct in-clinic and telehealth appointments with NY-licensed
              physicians.
            </p>
          </div>

          <Link
            href="/doctors"
            className="btn-secondary shrink-0 tabular-nums"
          >
            <span>View all {totalDoctorsCount} specialists</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </motion.div>

        {/* Clean 2x2 elevated card grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {doctors.map((doctor, idx) => {
            const id = doctor.id || doctor._id || doctor.name;
            const rawAvatarUrl = doctor.avatarUrl || doctor.image || "";
            const showMonogram = !rawAvatarUrl || Boolean(failedImages[id]);
            const slots = doctor.availableSlots?.length
              ? doctor.availableSlots.slice(0, 3)
              : ["10:00 AM", "02:00 PM", "04:30 PM"];

            return (
              <motion.article
                key={id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={REVEAL_VIEWPORT}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.06,
                  ease: CLINICAL_EASE,
                }}
                className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-6 shadow-[var(--nc-shadow-sm)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--nc-accent-border)] hover:shadow-[var(--nc-shadow-md)] flex flex-col justify-between gap-5 min-w-0"
              >
                <div className="flex items-start gap-4">
                  <div className="relative w-[72px] h-[72px] sm:w-[80px] sm:h-[80px] rounded-xl shrink-0 overflow-hidden bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)]">
                    {showMonogram ? (
                      <div
                        aria-label={doctor.name}
                        className="w-full h-full flex items-center justify-center bg-[var(--nc-accent-soft)] text-[var(--nc-accent-link)] font-display font-bold text-xl sm:text-2xl select-none"
                      >
                        {getInitials(doctor.name)}
                      </div>
                    ) : (
                      <Image
                        src={rawAvatarUrl}
                        alt={doctor.name}
                        fill
                        loading="eager"
                        sizes="(max-width: 640px) 72px, 80px"
                        className="object-cover object-top"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [id]: true }))
                        }
                        unoptimized
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/doctors/${id}`}
                      className="font-display text-[1.1875rem] sm:text-[1.25rem] font-bold tracking-[-0.02em] leading-[1.2] text-[var(--nc-ink)] hover:text-[var(--nc-accent-link)] transition-colors block"
                    >
                      {doctor.name}
                    </Link>
                    <div className="mt-1.5">
                      <span className="badge-clinical badge-info">
                        {doctor.specialty}
                      </span>
                    </div>
                    <p className="text-xs sm:text-[13px] text-[var(--nc-ink-muted)] mt-2">
                      {doctor.degree} · {doctor.experienceYears} yrs exp
                    </p>
                    <p className="text-xs sm:text-[13px] text-[var(--nc-ink-muted)] truncate">
                      {doctor.hospitalName}
                    </p>
                  </div>

                  <div className="text-right shrink-0 pl-2">
                    <span className="font-mono text-lg font-medium text-[var(--nc-ink)] tabular-nums">
                      ${doctor.consultationFee}
                    </span>
                    <span className="block text-[11px] text-[var(--nc-ink-muted)] mt-0.5">
                      per visit
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[var(--nc-border)]">
                  {slots.map((slot) => (
                    <Link
                      key={slot}
                      href={`/doctors/${id}?slot=${encodeURIComponent(slot)}`}
                      className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-[8px] border border-[var(--nc-border)] bg-[var(--nc-surface-subtle)] font-mono text-xs font-medium tabular-nums text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] hover:text-[var(--nc-accent-link)] active:scale-[0.97] transition-all whitespace-nowrap"
                    >
                      {slot}
                    </Link>
                  ))}
                  <Link
                    href={`/doctors/${id}`}
                    className="nc-link text-sm ml-auto"
                  >
                    <span>Book visit</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
