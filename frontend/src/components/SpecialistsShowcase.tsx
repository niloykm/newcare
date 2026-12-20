"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { DoctorProfile } from "@/data/doctorsData";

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

  return (
    <section className="bg-[var(--color-paper)] py-16 md:py-24">
      <div className="container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-[2.25rem] sm:text-[2.75rem] font-normal leading-[1.04] text-[var(--color-ink)]">
              Board-certified specialists
            </h2>
            <p className="text-base text-[var(--color-muted)] mt-2 max-w-[48ch]">
              Direct in-clinic and telehealth appointments with NY-licensed
              physicians.
            </p>
          </div>

          <Link
            href="/doctors"
            className="loom-link text-[15px] text-[var(--color-ink)] shrink-0 tabular-nums"
          >
            View all {totalDoctorsCount} specialists
          </Link>
        </div>

        {/* Ruled 2-column directory sheet (zero bordered cards) */}
        <div className="border-t-2 border-[var(--color-rule-ink)] grid grid-cols-1 lg:grid-cols-2 lg:gap-x-12">
          {doctors.map((doctor) => {
            const id = doctor.id || doctor._id || doctor.name;
            const rawAvatarUrl = doctor.avatarUrl || doctor.image || "";
            const showMonogram = !rawAvatarUrl || Boolean(failedImages[id]);
            const slots = doctor.availableSlots?.length
              ? doctor.availableSlots.slice(0, 3)
              : ["10:00 AM", "02:00 PM", "04:30 PM"];

            return (
              <article
                key={id}
                className="py-7 border-b border-[var(--color-rule)] flex flex-col justify-between gap-5 min-w-0"
              >
                <div className="flex items-start gap-4">
                  <div className="loom-photo relative w-[60px] h-[60px] sm:w-[76px] sm:h-[76px] shrink-0 overflow-hidden bg-[var(--color-paper-2)]">
                    {showMonogram ? (
                      <div
                        aria-label={doctor.name}
                        className="w-full h-full flex items-center justify-center bg-[var(--color-paper-3)] text-[var(--color-ink)] font-display text-xl sm:text-2xl select-none border border-[var(--color-rule)]"
                      >
                        {getInitials(doctor.name)}
                      </div>
                    ) : (
                      <Image
                        src={rawAvatarUrl}
                        alt={doctor.name}
                        fill
                        loading="eager"
                        sizes="(max-width: 640px) 60px, 76px"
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
                      className="font-display text-[1.5rem] leading-[1.12] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors block"
                    >
                      {doctor.name}
                    </Link>
                    <p className="text-sm font-medium text-[var(--color-ink-2)] mt-1">
                      {doctor.specialty}
                    </p>
                    <p className="text-sm text-[var(--color-muted)] mt-0.5">
                      {doctor.degree}, {doctor.experienceYears} years experience
                    </p>
                    <p className="text-sm text-[var(--color-muted)]">
                      {doctor.hospitalName}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-mono text-lg font-medium text-[var(--color-ink)] tabular-nums">
                      ${doctor.consultationFee}
                    </span>
                    <span className="block text-xs text-[var(--color-muted)] mt-0.5">
                      per visit
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--color-rule)]">
                  {slots.map((slot) => (
                    <Link
                      key={slot}
                      href={`/doctors/${id}?slot=${encodeURIComponent(slot)}`}
                      className="inline-flex items-center justify-center min-h-[44px] px-3 border border-[var(--color-field-edge)] bg-[var(--color-paper)] font-mono text-xs font-medium tabular-nums text-[var(--color-ink)] hover:border-[var(--color-accent-link)] hover:text-[var(--color-accent-link)] transition-colors whitespace-nowrap"
                    >
                      {slot}
                    </Link>
                  ))}
                  <Link
                    href={`/doctors/${id}`}
                    className="loom-link text-sm text-[var(--color-ink)] ml-auto"
                  >
                    Book visit
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
