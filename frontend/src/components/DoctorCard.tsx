"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion } from "motion/react";
import { Star, ShieldCheck, MapPin, ArrowRight } from "lucide-react";
import { DoctorProfile } from "@/data/doctorsData";

interface DoctorCardProps {
  doctor: DoctorProfile;
  onQuickBookSlot?: (doctor: DoctorProfile, slot: string) => void;
  /** Slot (e.g. "04:30 PM") to pre-select when the card is rendered from a deep-link. */
  preSelectSlot?: string;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/^dr\.?\s+/i, "").trim();
  if (!cleaned) return "MD";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function DoctorCard({
  doctor,
  onQuickBookSlot,
  preSelectSlot,
}: DoctorCardProps) {
  const [imgError, setImgError] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(
    preSelectSlot || null
  );

  const id = doctor.id || doctor._id;
  const rawAvatarUrl = doctor.avatarUrl || doctor.image || "";
  const showMonogram = !rawAvatarUrl || imgError;
  const slots = doctor.availableSlots?.length
    ? doctor.availableSlots.slice(0, 3)
    : ["10:00 AM", "02:00 PM", "04:30 PM"];

  const isSlotSelected = (slot: string) => selectedSlot === slot;

  const handleSlotPress = (slot: string) => {
    setSelectedSlot(slot);
    if (onQuickBookSlot) {
      onQuickBookSlot(doctor, slot);
    }
  };

  return (
    <article
      className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-xs)] card-interactive group/card p-4 sm:p-5 flex flex-col justify-between gap-4 h-full hover:border-[var(--accent-warm)] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      <div className="flex items-start gap-3 sm:gap-4">
        {/* Clinician Portrait (rounded-square editorial frame, object-top) */}
        <div className="relative shrink-0">
          <div className="relative w-14 h-14 sm:w-20 sm:h-20 rounded-lg overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
            {showMonogram ? (
              <div
                aria-label={doctor.name}
                className="w-full h-full flex items-center justify-center bg-[var(--accent-soft)] text-[var(--accent)] font-display font-semibold text-base sm:text-lg tracking-tight select-none"
              >
                {getInitials(doctor.name)}
              </div>
            ) : (
              <Image
                src={rawAvatarUrl}
                alt={doctor.name}
                fill
                sizes="80px"
                loading="eager"
                className="object-cover object-top transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-[1.04]"
                onError={() => setImgError(true)}
                unoptimized
              />
            )}
          </div>
          {doctor.verified && (
            <span
              className="absolute -bottom-1 -right-1 bg-[var(--bg-surface)] rounded-full p-0.5 border border-[var(--border-hairline)]"
              title="NY State Licensed & ABMS Board Certified"
            >
              <ShieldCheck
                className="w-3.5 h-3.5 text-[var(--accent)]"
                aria-hidden="true"
              />
            </span>
          )}
        </div>

        {/* Clinician Identity */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--accent)] uppercase tracking-[0.1em]">
                {doctor.specialty}
              </p>
              <Link
                href={`/doctors/${id}`}
                className="font-display text-base sm:text-lg font-medium tracking-[-0.02em] leading-snug text-[var(--ink-primary)] hover:text-[var(--accent)] transition-colors block mt-0.5"
              >
                {doctor.name}
              </Link>
            </div>
            <div className="text-right shrink-0">
              <span className="font-mono text-base font-semibold text-[var(--ink-primary)] tabular-nums">
                ${doctor.consultationFee}
              </span>
              <span className="block text-[11px] text-[var(--ink-muted)]">
                per visit
              </span>
            </div>
          </div>

          <p className="text-xs text-[var(--ink-secondary)] mt-1">
            {doctor.degree} ·{" "}
            <span className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
              {doctor.experienceYears}
            </span>{" "}
            <span className="font-mono text-[var(--ink-muted)] tabular-nums">
              yrs
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1 min-w-0">
              <MapPin
                className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">{doctor.hospitalName}</span>
            </span>
            <span className="inline-flex items-center gap-1 shrink-0">
              <Star
                className="w-3.5 h-3.5 fill-amber-500 text-amber-500"
                aria-hidden="true"
              />
              <span className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                {doctor.rating.toFixed(1)}
              </span>
              <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                ({doctor.reviewsCount})
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Key Slots & Single Clear Booking Action */}
      <div className="pt-3.5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {slots.map((slot) => {
            const active = isSlotSelected(slot);
            return (
              <motion.div
                key={slot}
                whileTap={{ scale: 0.97 }}
                className="inline-flex"
              >
                <Link
                  href={`/doctors/${id}?slot=${encodeURIComponent(slot)}`}
                  onClick={(e) => {
                    if (onQuickBookSlot) {
                      e.preventDefault();
                      handleSlotPress(slot);
                    }
                  }}
                  className={`inline-flex items-center justify-center min-h-[44px] px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs font-mono font-medium tabular-nums rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    active
                      ? "bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-foreground)] shadow-[var(--shadow-xs)]"
                      : "bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--accent-border)] hover:text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                  }`}
                >
                  {slot}
                </Link>
              </motion.div>
            );
          })}
        </div>

        <Link
          href={`/doctors/${id}`}
          className="group/book inline-flex items-center min-h-[44px] gap-1.5 text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-md"
        >
          <span>Book Visit</span>
          <ArrowRight
            className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/book:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
