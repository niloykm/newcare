"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ShieldCheck, Star } from "lucide-react";
import { DoctorProfile } from "@/data/doctorsData";
import { TACTILE_TAP } from "@/lib/motion";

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
  const prefersReducedMotion = useReducedMotion();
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
    <article className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-4 sm:p-6 shadow-[var(--nc-shadow-sm)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--nc-accent-border)] hover:shadow-[var(--nc-shadow-md)] flex flex-col justify-between gap-4 sm:gap-5 min-w-0">
      <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
        <div className="relative w-14 h-14 sm:w-[76px] sm:h-[76px] rounded-xl shrink-0 overflow-hidden bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] dark:ring-1 dark:ring-white/15">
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
              sizes="(max-width: 640px) 72px, 80px"
              loading="eager"
              className="object-cover object-top dark:brightness-[0.95]"
              onError={() => setImgError(true)}
              unoptimized
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <Link
            href={`/doctors/${id}`}
            className="font-display text-[1.0625rem] sm:text-[1.25rem] font-bold tracking-[-0.02em] leading-[1.22] text-[var(--nc-ink)] hover:text-[var(--nc-accent-link)] transition-colors block"
          >
            {doctor.name}
          </Link>

          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="badge-clinical badge-info">
              {doctor.specialty}
            </span>
            {doctor.verified && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--nc-ink-muted)]">
                <ShieldCheck
                  className="w-3.5 h-3.5 text-[var(--nc-accent-link)]"
                  aria-hidden="true"
                />
                <span>NYS verified</span>
              </span>
            )}
          </div>

          <p className="text-xs sm:text-[13px] text-[var(--nc-ink-secondary)] mt-2 truncate">
            {doctor.degree} ·{" "}
            <span className="font-mono tabular-nums">
              {doctor.experienceYears}
            </span>{" "}
            yrs exp
          </p>
          <p className="text-xs sm:text-[13px] text-[var(--nc-ink-muted)] truncate">
            {doctor.hospitalName}
          </p>

          <div className="flex items-center gap-1.5 mt-2 text-xs text-[var(--nc-ink-muted)]">
            <Star
              className="w-3.5 h-3.5 text-[var(--nc-accent-link)] fill-[var(--nc-accent-link)]"
              aria-hidden="true"
            />
            <span className="font-mono font-medium text-[var(--nc-ink)] tabular-nums">
              {doctor.rating.toFixed(1)}
            </span>
            <span className="tabular-nums">({doctor.reviewsCount} reviews)</span>
          </div>
        </div>

        <div className="text-right shrink-0 pl-1">
          <span className="font-mono text-lg sm:text-xl font-medium text-[var(--nc-ink)] tabular-nums">
            ${doctor.consultationFee}
          </span>
          <span className="block text-[11px] text-[var(--nc-ink-muted)] mt-0.5 whitespace-nowrap">
            per visit
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[var(--nc-border)]">
        {slots.map((slot) => {
          const active = isSlotSelected(slot);
          return (
            <motion.div
              key={slot}
              whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
            >
              <Link
                href={`/doctors/${id}?slot=${encodeURIComponent(slot)}`}
                onClick={(e) => {
                  if (onQuickBookSlot) {
                    e.preventDefault();
                    handleSlotPress(slot);
                  }
                }}
                aria-pressed={active || undefined}
                className={`inline-flex items-center justify-center min-h-[44px] px-3 rounded-lg border font-mono text-xs font-medium tabular-nums whitespace-nowrap transition-[background-color,border-color,color] duration-150 ${
                  active
                    ? "bg-[var(--nc-accent)] border-[var(--nc-accent)] text-[var(--nc-accent-fg)] shadow-[var(--nc-shadow-sm)]"
                    : "bg-[var(--nc-surface-subtle)] border-[var(--nc-border)] text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] hover:text-[var(--nc-accent-link)]"
                }`}
              >
                {slot}
              </Link>
            </motion.div>
          );
        })}

        <Link
          href={`/doctors/${id}`}
          className="nc-link text-sm ml-auto"
        >
          <span>Book visit</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
