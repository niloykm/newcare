"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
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
    <article className="py-7 border-b border-[var(--color-rule)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 flex items-start gap-4 sm:gap-5 min-w-0">
        <div className="loom-photo relative w-[60px] h-[60px] sm:w-[80px] sm:h-[80px] shrink-0 overflow-hidden bg-[var(--color-paper-2)]">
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
              sizes="(max-width: 640px) 60px, 80px"
              loading="eager"
              className="object-cover object-top"
              onError={() => setImgError(true)}
              unoptimized
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <Link
            href={`/doctors/${id}`}
            className="font-display text-[1.5rem] sm:text-[1.625rem] leading-[1.1] text-[var(--color-ink)] hover:text-[var(--color-accent-link)] transition-colors block"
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
          <p className="text-xs text-[var(--color-muted)] mt-1.5">
            <span className="font-mono font-medium text-[var(--color-ink-2)] tabular-nums">
              {doctor.rating.toFixed(1)}
            </span>{" "}
            rating ({doctor.reviewsCount} reviews)
            {doctor.verified ? ", NY license verified" : ""}
          </p>
        </div>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between gap-4 lg:border-l lg:border-[var(--color-rule)] lg:pl-6 min-w-0">
        <div className="flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xl font-medium text-[var(--color-ink)] tabular-nums">
              ${doctor.consultationFee}
            </span>
            <span className="text-xs text-[var(--color-muted)]">per visit</span>
          </div>
          <Link
            href={`/doctors/${id}`}
            className="loom-link text-sm text-[var(--color-ink)]"
          >
            Book visit
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {slots.map((slot) => {
            const active = isSlotSelected(slot);
            return (
              <Link
                key={slot}
                href={`/doctors/${id}?slot=${encodeURIComponent(slot)}`}
                onClick={(e) => {
                  if (onQuickBookSlot) {
                    e.preventDefault();
                    handleSlotPress(slot);
                  }
                }}
                className={`inline-flex items-center justify-center min-h-[44px] px-3 border font-mono text-xs font-medium tabular-nums whitespace-nowrap transition-colors ${
                  active
                    ? "bg-[var(--color-accent)] border-[var(--color-accent)] text-[var(--color-accent-ink)]"
                    : "bg-[var(--color-paper)] border-[var(--color-field-edge)] text-[var(--color-ink)] hover:border-[var(--color-accent-link)] hover:text-[var(--color-accent-link)]"
                }`}
              >
                {slot}
              </Link>
            );
          })}
        </div>
      </div>
    </article>
  );
}
