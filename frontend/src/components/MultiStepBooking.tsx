"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  MapPin,
  Video,
  Download,
  Calendar,
  ShieldCheck,
  Star,
} from "lucide-react";
import toast from "react-hot-toast";
import { DoctorProfile } from "@/data/doctorsData";
import {
  useStore,
  ConsultationType,
  StoredAppointment,
} from "@/store/useStore";
import {
  FieldErrors,
  validateEmail,
  validatePhone,
  validateRequiredText,
} from "@/lib/validation";
import { TAB_PANEL_TRANSITION, TACTILE_TAP } from "@/lib/motion";

interface MultiStepBookingProps {
  doctor: DoctorProfile;
}

type IntakeField = "patientName" | "patientEmail" | "patientPhone";

const COMMON_SYMPTOMS = [
  "Blood pressure review",
  "Preventive annual visit",
  "Medication review",
  "Post-op follow-up",
  "Persistent fatigue",
  "Skin irritation",
  "Joint or mobility pain",
  "Headache or migraine",
];

const DEFAULT_TIME_SLOTS = [
  "09:30 AM",
  "10:30 AM",
  "11:30 AM",
  "02:00 PM",
  "03:30 PM",
  "04:30 PM",
  "05:15 PM",
];

function getInitials(name: string): string {
  const cleaned = name.replace(/^dr\.?\s+/i, "").trim();
  if (!cleaned) return "MD";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getUpcomingDays(count = 7) {
  const days = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const label =
      i === 0
        ? `Today, ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
        : i === 1
          ? `Tomorrow, ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
          : d.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            });

    days.push({
      label,
      dayName: d.toLocaleDateString("en-US", { weekday: "short" }),
      dayNumber: d.getDate(),
      month: d.toLocaleDateString("en-US", { month: "short" }),
    });
  }
  return days;
}

export default function MultiStepBooking({ doctor }: MultiStepBookingProps) {
  const prefersReducedMotion = useReducedMotion();
  const searchParams = useSearchParams();
  const { addAppointment } = useStore();

  const days = useMemo(() => getUpcomingDays(7), []);
  const urlSlot = searchParams?.get("slot") || "";
  const initialSlot = urlSlot || doctor.availableSlots[0] || "10:30 AM";
  const initialTypeParam = searchParams?.get("type");
  const initialType: ConsultationType =
    initialTypeParam === "HD Video Consultation"
      ? "HD Video Consultation"
      : "In-Clinic Visit";

  const [imgError, setImgError] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [consultationType, setConsultationType] =
    useState<ConsultationType>(initialType);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState(initialSlot);
  const [lastUrlSlot, setLastUrlSlot] = useState(urlSlot);

  if (urlSlot && urlSlot !== lastUrlSlot) {
    setLastUrlSlot(urlSlot);
    setSelectedSlot(urlSlot);
  }

  const [patientName, setPatientName] = useState("Hannah Morales");
  const [patientEmail, setPatientEmail] = useState(
    "hannah.morales@example.com"
  );
  const [patientPhone, setPatientPhone] = useState("(212) 480-0148");

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const stored = localStorage.getItem("userData");
        if (stored) {
          const parsed = JSON.parse(stored) as {
            name?: string;
            email?: string;
          };
          if (parsed.name?.trim()) setPatientName(parsed.name.trim());
          if (parsed.email?.trim()) setPatientEmail(parsed.email.trim());
        }
      } catch {
        // Default intake values remain
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const [patientAge, setPatientAge] = useState("38");
  const [patientGender, setPatientGender] = useState("Female");
  const [reason, setReason] = useState(
    "Preventive consultation and care-plan review"
  );
  const [symptoms, setSymptoms] = useState<string[]>([
    "Preventive annual visit",
  ]);
  const [errors, setErrors] = useState<FieldErrors<IntakeField>>({});
  const [confirmedBooking, setConfirmedBooking] =
    useState<StoredAppointment | null>(null);

  // Merge URL slot + doctor's own slots + default slots, preserving order & uniqueness
  const availableTimeSlots = useMemo(() => {
    const merged = [
      ...(urlSlot ? [urlSlot] : []),
      ...(doctor.availableSlots || []),
      ...DEFAULT_TIME_SLOTS,
    ];
    return Array.from(new Set(merged.filter(Boolean)));
  }, [urlSlot, doctor.availableSlots]);

  const toggleSymptom = (item: string) => {
    setSymptoms((prev) =>
      prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item]
    );
  };

  const handleConfirmBooking = () => {
    const nextErrors: FieldErrors<IntakeField> = {
      patientName: validateRequiredText(patientName, "Patient full name"),
      patientEmail: validateEmail(patientEmail),
      patientPhone: validatePhone(patientPhone),
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      toast.error("Please complete the required patient fields.");
      return;
    }

    setErrors({});
    const newBooking = addAppointment({
      doctorId: doctor.id || doctor._id,
      doctorName: doctor.name,
      doctorSpecialty: doctor.specialty,
      doctorHospital: doctor.hospitalName,
      doctorAvatar: doctor.avatarUrl || doctor.image,
      doctorDegree: doctor.degree,
      patientName: patientName.trim(),
      patientEmail: patientEmail.trim(),
      patientPhone: patientPhone.trim(),
      patientAge: Number(patientAge) || 35,
      reason: reason.trim() || "Specialist consultation",
      symptoms,
      consultationType,
      slotDate: days[selectedDayIndex].label,
      slotTime: selectedSlot,
      amount: doctor.consultationFee,
    });

    setConfirmedBooking(newBooking);
    setStep(3);
    toast.success("Appointment confirmed.");
  };

  const handleDownloadSlip = () => {
    if (!confirmedBooking) return;
    const slipText = [
      "NEWCARE APPOINTMENT CONFIRMATION",
      "================================",
      `Booking ID: ${confirmedBooking.bookingId}`,
      `Status: CONFIRMED`,
      `Date & Time: ${confirmedBooking.slotDate} at ${confirmedBooking.slotTime}`,
      `Format: ${confirmedBooking.consultationType}`,
      `Physician: ${doctor.name} (${doctor.degree})`,
      `Specialty: ${doctor.specialty}`,
      `Location: ${doctor.hospitalName}`,
      `Patient: ${confirmedBooking.patientName} (Age ${confirmedBooking.patientAge})`,
      `Fee: $${confirmedBooking.amount} USD`,
    ].join("\n");

    const file = new Blob([slipText], { type: "text/plain" });
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = `NewCare_${confirmedBooking.bookingId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Confirmation slip downloaded.");
  };

  const handleExportICS = () => {
    if (!confirmedBooking) return;
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//NewCare Health//Appointments//EN",
      "BEGIN:VEVENT",
      `SUMMARY:Appointment with ${doctor.name} (${confirmedBooking.consultationType})`,
      `DESCRIPTION:Booking ${confirmedBooking.bookingId}, ${confirmedBooking.reason}`,
      `LOCATION:${doctor.hospitalName}`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `NewCare-${confirmedBooking.bookingId}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Calendar invite (.ics) downloaded.");
  };

  const rawAvatarUrl = doctor.avatarUrl || doctor.image || "";
  const showMonogram = !rawAvatarUrl || imgError;
  const clinicAddressLines = [
    doctor.address?.line1,
    doctor.address?.line2,
  ].filter(Boolean);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Left: Elevated Clinician Dossier Card */}
      <aside className="lg:col-span-4 rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-6 shadow-[var(--nc-shadow-sm)] lg:sticky lg:top-[92px] min-w-0">
        <div className="flex items-start gap-4">
          <div className="relative w-[92px] h-[92px] rounded-xl overflow-hidden bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] dark:ring-1 dark:ring-white/15 shrink-0">
            {showMonogram ? (
              <div
                aria-label={doctor.name}
                className="w-full h-full flex items-center justify-center bg-[var(--nc-accent-soft)] text-[var(--nc-accent-link)] font-display font-bold text-3xl select-none"
              >
                {getInitials(doctor.name)}
              </div>
            ) : (
              <Image
                src={rawAvatarUrl}
                alt={doctor.name}
                fill
                sizes="92px"
                loading="eager"
                className="object-cover object-top dark:brightness-[0.95]"
                onError={() => setImgError(true)}
                unoptimized
              />
            )}
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <span className="badge-clinical badge-info">
              {doctor.specialty}
            </span>
            {doctor.verified && (
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--nc-ink-secondary)]">
                <ShieldCheck
                  className="w-3.5 h-3.5 text-[var(--nc-accent-link)] shrink-0"
                  aria-hidden="true"
                />
                <span>NYS Registry Verified</span>
              </div>
            )}
          </div>
        </div>

        <h1 className="font-display text-[1.75rem] sm:text-[2rem] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--nc-ink)] mt-5">
          {doctor.name}
        </h1>
        <p className="text-sm font-medium text-[var(--nc-ink-secondary)] mt-1">
          {doctor.degree}
        </p>

        {doctor.about && (
          <p className="text-sm text-[var(--nc-ink-secondary)] leading-[1.6] mt-3.5">
            {doctor.about}
          </p>
        )}

        <dl className="mt-6 pt-4 border-t border-[var(--nc-border)] divide-y divide-[var(--nc-border)] text-sm">
          <div className="py-3 flex flex-col gap-1">
            <dt className="text-xs font-medium text-[var(--nc-ink-muted)]">
              License
            </dt>
            <dd className="font-mono text-[13px] font-medium text-[var(--nc-ink)] tabular-nums">
              {doctor.license}
            </dd>
          </div>
          <div className="py-3 flex flex-col gap-1">
            <dt className="text-xs font-medium text-[var(--nc-ink-muted)]">
              Clinic address
            </dt>
            <dd className="text-[var(--nc-ink)]">
              <span className="block font-medium">{doctor.hospitalName}</span>
              {clinicAddressLines.length > 0 && (
                <span className="block text-xs text-[var(--nc-ink-muted)] mt-0.5 leading-relaxed">
                  {clinicAddressLines.join(", ")}
                </span>
              )}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[var(--nc-ink-muted)] shrink-0">Experience</dt>
            <dd className="text-[var(--nc-ink)] text-right">
              <span className="font-mono font-medium tabular-nums">
                {doctor.experienceYears}
              </span>{" "}
              years
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[var(--nc-ink-muted)] shrink-0">Rating</dt>
            <dd className="text-[var(--nc-ink)] text-right inline-flex items-center gap-1.5">
              <Star
                className="w-3.5 h-3.5 text-[var(--nc-accent-link)] fill-[var(--nc-accent-link)]"
                aria-hidden="true"
              />
              <span className="font-mono font-medium tabular-nums">
                {doctor.rating.toFixed(1)}
              </span>
              <span className="text-[var(--nc-ink-muted)] text-xs tabular-nums">
                ({doctor.reviewsCount})
              </span>
            </dd>
          </div>
          <div className="py-3 flex justify-between items-baseline gap-4">
            <dt className="text-[var(--nc-ink-muted)] shrink-0">
              Consultation fee
            </dt>
            <dd className="font-mono text-lg font-medium text-[var(--nc-ink)] tabular-nums text-right">
              ${doctor.consultationFee}
            </dd>
          </div>
        </dl>
      </aside>

      {/* Right: Elevated Multi-Step Booking Panel */}
      <div className="lg:col-span-8 rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-5 sm:p-7 shadow-[var(--nc-shadow-sm)] min-w-0">
        {/* Crisp 3-step indicator */}
        <ol
          aria-label="Booking progress"
          className="grid grid-cols-3 gap-2 sm:gap-3 pb-6 mb-7 border-b border-[var(--nc-border)]"
        >
          {[
            { num: 1, index: "01", label: "Schedule", shortLabel: "Schedule" },
            { num: 2, index: "02", label: "Patient intake", shortLabel: "Intake" },
            { num: 3, index: "03", label: "Confirmation", shortLabel: "Confirm" },
          ].map((s) => {
            const isActive = step === s.num;
            const isDone = step > s.num;
            return (
              <li
                key={s.num}
                aria-current={isActive ? "step" : undefined}
                className={`rounded-xl px-2 py-2.5 sm:px-3.5 border flex flex-col sm:flex-row items-center sm:items-center gap-1.5 sm:gap-2.5 text-xs sm:text-sm text-center sm:text-left transition-colors ${
                  isActive
                    ? "bg-[var(--nc-accent-soft)] border-[var(--nc-accent-border)] text-[var(--nc-ink)] font-semibold"
                    : isDone
                      ? "bg-[var(--nc-completed-bg)] border-[var(--nc-completed-border)] text-[var(--nc-ink)] font-medium"
                      : "bg-[var(--nc-surface-subtle)]/50 border-[var(--nc-border)] text-[var(--nc-ink-muted)]"
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 font-mono text-[11px] font-medium tabular-nums ${
                    isActive
                      ? "bg-[var(--nc-accent)] text-[var(--nc-accent-fg)]"
                      : isDone
                        ? "bg-[var(--nc-ink)] text-[var(--nc-surface)]"
                        : "bg-[var(--nc-surface)] border border-[var(--nc-border)] text-[var(--nc-ink-muted)]"
                  }`}
                >
                  {isDone ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    s.index
                  )}
                </span>
                <span className="sm:hidden">{s.shortLabel}</span>
                <span className="hidden sm:inline whitespace-nowrap">
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait" initial={false}>
          {/* Step 1: Modality, Date & Time */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={
                prefersReducedMotion ? { duration: 0 } : TAB_PANEL_TRANSITION
              }
              className="space-y-7"
            >
              <div>
                <h2 className="font-display text-[1.5rem] sm:text-[1.75rem] font-bold tracking-[-0.02em] leading-[1.12] text-[var(--nc-ink)]">
                  Select visit format and time
                </h2>
                <p className="text-sm text-[var(--nc-ink-secondary)] mt-1.5">
                  Choose an in-clinic visit or encrypted video consultation with{" "}
                  {doctor.name}.
                </p>
              </div>

              <fieldset>
                <legend className="block text-sm font-medium text-[var(--nc-ink)] mb-2.5">
                  Consultation format
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      {
                        type: "In-Clinic Visit" as ConsultationType,
                        title: "In-clinic visit",
                        desc: doctor.hospitalName,
                        icon: MapPin,
                      },
                      {
                        type: "HD Video Consultation" as ConsultationType,
                        title: "Telehealth video",
                        desc: "Encrypted browser video room",
                        icon: Video,
                      },
                    ] as const
                  ).map(({ type, title, desc, icon: Icon }) => {
                    const selected = consultationType === type;
                    return (
                      <motion.button
                        key={type}
                        type="button"
                        whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
                        aria-pressed={selected}
                        onClick={() => setConsultationType(type)}
                        className={`p-4 min-h-[76px] rounded-xl border text-left flex items-start gap-3 cursor-pointer transition-[background-color,border-color,color,box-shadow] duration-150 ${
                          selected
                            ? "bg-[var(--nc-accent)] border-[var(--nc-accent)] text-[var(--nc-accent-fg)] shadow-[var(--nc-shadow-sm)]"
                            : "bg-[var(--nc-surface-subtle)]/50 border-[var(--nc-border-strong)] text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)]"
                        }`}
                      >
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            selected
                              ? "bg-white/15 text-[var(--nc-accent-fg)]"
                              : "bg-[var(--nc-surface)] border border-[var(--nc-border)] text-[var(--nc-accent-link)]"
                          }`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{title}</p>
                          <p
                            className={`text-xs mt-0.5 truncate ${
                              selected
                                ? "text-[var(--nc-accent-fg)] opacity-90"
                                : "text-[var(--nc-ink-muted)]"
                            }`}
                          >
                            {desc}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="block text-sm font-medium text-[var(--nc-ink)] mb-2.5">
                  Select date
                </legend>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {days.map((d, index) => {
                    const isSelected = selectedDayIndex === index;
                    return (
                      <motion.button
                        key={d.label}
                        type="button"
                        whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
                        aria-pressed={isSelected}
                        onClick={() => setSelectedDayIndex(index)}
                        className={`min-h-[74px] py-2.5 px-1.5 rounded-xl border text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-[background-color,border-color,color,box-shadow] duration-150 ${
                          isSelected
                            ? "bg-[var(--nc-accent)] border-[var(--nc-accent)] text-[var(--nc-accent-fg)] shadow-[var(--nc-shadow-sm)]"
                            : "bg-[var(--nc-surface-subtle)]/50 border-[var(--nc-border)] text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)]"
                        }`}
                      >
                        <span
                          className={`text-[11px] font-medium ${
                            isSelected
                              ? "text-[var(--nc-accent-fg)] opacity-90"
                              : "text-[var(--nc-ink-muted)]"
                          }`}
                        >
                          {d.dayName}
                        </span>
                        <span className="font-mono text-base font-medium tabular-nums">
                          {d.dayNumber}
                        </span>
                        <span
                          className={`text-[11px] ${
                            isSelected
                              ? "text-[var(--nc-accent-fg)] opacity-90"
                              : "text-[var(--nc-ink-muted)]"
                          }`}
                        >
                          {d.month}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="block text-sm font-medium text-[var(--nc-ink)] mb-2.5">
                  Available times ({days[selectedDayIndex].label})
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {availableTimeSlots.map((slot) => {
                    const isSelected = selectedSlot === slot;
                    return (
                      <motion.button
                        key={slot}
                        type="button"
                        whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
                        aria-pressed={isSelected}
                        onClick={() => setSelectedSlot(slot)}
                        className={`min-h-[46px] px-3 rounded-lg border font-mono text-sm font-medium tabular-nums transition-[background-color,border-color,color,box-shadow] duration-150 flex items-center justify-center cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? "bg-[var(--nc-accent)] border-[var(--nc-accent)] text-[var(--nc-accent-fg)] shadow-[var(--nc-shadow-sm)]"
                            : "bg-[var(--nc-surface-subtle)]/50 border-[var(--nc-border-strong)] text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] hover:text-[var(--nc-accent-link)]"
                        }`}
                      >
                        {slot}
                      </motion.button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="pt-6 border-t border-[var(--nc-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-[var(--nc-ink-secondary)]">
                  Fee{" "}
                  <strong className="font-mono font-medium text-[var(--nc-ink)] tabular-nums">
                    ${doctor.consultationFee}
                  </strong>
                  {" · "}free reschedule up to 24h prior.
                </p>
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
                  onClick={() => setStep(2)}
                  className="btn-primary whitespace-nowrap"
                >
                  Continue to intake
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Patient Intake */}
          {step === 2 && (
            <motion.div
              key="step-2"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={
                prefersReducedMotion ? { duration: 0 } : TAB_PANEL_TRANSITION
              }
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-[1.5rem] sm:text-[1.75rem] font-bold tracking-[-0.02em] leading-[1.12] text-[var(--nc-ink)]">
                  Patient intake details
                </h2>
                <p className="text-sm text-[var(--nc-ink-secondary)] mt-1.5">
                  Confirm contact information and visit objective for{" "}
                  {doctor.name}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="patient-name"
                    className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                  >
                    Patient full name
                  </label>
                  <input
                    id="patient-name"
                    type="text"
                    value={patientName}
                    onChange={(e) => {
                      setPatientName(e.target.value);
                      if (errors.patientName)
                        setErrors({ ...errors, patientName: undefined });
                    }}
                    aria-invalid={Boolean(errors.patientName)}
                    aria-describedby={
                      errors.patientName ? "booking-name-error" : undefined
                    }
                    className="input rounded-lg"
                  />
                  {errors.patientName && (
                    <p
                      id="booking-name-error"
                      role="alert"
                      className="text-sm text-[var(--nc-error)] mt-1.5"
                    >
                      {errors.patientName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="patient-email"
                    className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="patient-email"
                    type="email"
                    value={patientEmail}
                    onChange={(e) => {
                      setPatientEmail(e.target.value);
                      if (errors.patientEmail)
                        setErrors({ ...errors, patientEmail: undefined });
                    }}
                    aria-invalid={Boolean(errors.patientEmail)}
                    aria-describedby={
                      errors.patientEmail ? "booking-email-error" : undefined
                    }
                    className="input rounded-lg"
                  />
                  {errors.patientEmail && (
                    <p
                      id="booking-email-error"
                      role="alert"
                      className="text-sm text-[var(--nc-error)] mt-1.5"
                    >
                      {errors.patientEmail}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="patient-phone"
                    className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                  >
                    Phone number
                  </label>
                  <input
                    id="patient-phone"
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => {
                      setPatientPhone(e.target.value);
                      if (errors.patientPhone)
                        setErrors({ ...errors, patientPhone: undefined });
                    }}
                    aria-invalid={Boolean(errors.patientPhone)}
                    aria-describedby={
                      errors.patientPhone ? "booking-phone-error" : undefined
                    }
                    className="input rounded-lg font-mono tabular-nums"
                  />
                  {errors.patientPhone && (
                    <p
                      id="booking-phone-error"
                      role="alert"
                      className="text-sm text-[var(--nc-error)] mt-1.5"
                    >
                      {errors.patientPhone}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="patient-age"
                      className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                    >
                      Age
                    </label>
                    <input
                      id="patient-age"
                      type="number"
                      min={1}
                      max={120}
                      value={patientAge}
                      onChange={(e) => setPatientAge(e.target.value)}
                      className="input rounded-lg font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="patient-gender"
                      className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                    >
                      Gender
                    </label>
                    <select
                      id="patient-gender"
                      value={patientGender}
                      onChange={(e) => setPatientGender(e.target.value)}
                      className="input rounded-lg cursor-pointer"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="visit-reason"
                  className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                >
                  Reason for visit
                </label>
                <textarea
                  id="visit-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  className="input rounded-lg py-2.5 resize-y"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-[var(--nc-ink)] mb-2.5">
                  Relevant topics (optional)
                </span>
                <div className="flex flex-wrap gap-2">
                  {COMMON_SYMPTOMS.map((item) => {
                    const active = symptoms.includes(item);
                    return (
                      <motion.button
                        key={item}
                        type="button"
                        whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
                        aria-pressed={active}
                        onClick={() => toggleSymptom(item)}
                        className={`min-h-[40px] px-3.5 rounded-lg text-sm font-medium border transition-[background-color,border-color,color] cursor-pointer ${
                          active
                            ? "bg-[var(--nc-accent)] text-[var(--nc-accent-fg)] border-[var(--nc-accent)]"
                            : "bg-[var(--nc-surface-subtle)]/60 text-[var(--nc-ink-secondary)] border-[var(--nc-border-strong)] hover:border-[var(--nc-accent-border)] hover:text-[var(--nc-ink)]"
                        }`}
                      >
                        {item}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-6 border-t border-[var(--nc-border)] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-secondary"
                >
                  Back
                </button>
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
                  onClick={handleConfirmBooking}
                  className="btn-primary"
                >
                  Confirm appointment
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Confirmation Folio */}
          {step === 3 && confirmedBooking && (
            <motion.div
              key="step-3"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={
                prefersReducedMotion ? { duration: 0 } : TAB_PANEL_TRANSITION
              }
              className="space-y-6"
            >
              <div className="flex items-start gap-4 p-5 rounded-xl bg-[var(--nc-accent-soft)] border border-[var(--nc-accent-border)]">
                <span className="w-9 h-9 rounded-lg bg-[var(--nc-accent)] text-[var(--nc-accent-fg)] flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-[1.5rem] font-bold tracking-[-0.02em] leading-[1.12] text-[var(--nc-ink)]">
                    Appointment confirmed
                  </h2>
                  <p className="text-sm text-[var(--nc-ink-secondary)] mt-1">
                    Confirmation ID{" "}
                    <strong className="font-mono font-medium tabular-nums text-[var(--nc-ink)]">
                      {confirmedBooking.bookingId}
                    </strong>{" "}
                    has been saved to your patient portal.
                  </p>
                </div>
              </div>

              <dl className="rounded-xl bg-[var(--nc-surface-subtle)]/50 border border-[var(--nc-border)] px-4 sm:px-5 divide-y divide-[var(--nc-border)] text-sm">
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-[var(--nc-ink-muted)]">Physician</dt>
                  <dd className="font-medium text-[var(--nc-ink)] text-right">
                    {doctor.name} ({doctor.specialty})
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-[var(--nc-ink-muted)]">Schedule</dt>
                  <dd className="font-mono font-medium text-[var(--nc-accent-link)] tabular-nums text-right">
                    {confirmedBooking.slotDate}, {confirmedBooking.slotTime}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-[var(--nc-ink-muted)]">Format</dt>
                  <dd className="text-[var(--nc-ink)] text-right">
                    {confirmedBooking.consultationType}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-[var(--nc-ink-muted)]">Patient</dt>
                  <dd className="text-[var(--nc-ink)] text-right">
                    {confirmedBooking.patientName} (age{" "}
                    <span className="font-mono tabular-nums">
                      {confirmedBooking.patientAge}
                    </span>
                    )
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3.5">
                  <dt className="text-[var(--nc-ink-muted)]">
                    Consultation fee
                  </dt>
                  <dd className="font-mono font-medium text-[var(--nc-ink)] tabular-nums text-right">
                    ${confirmedBooking.amount}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadSlip}
                  className="btn-secondary text-sm"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download slip</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportICS}
                  className="btn-secondary text-sm"
                >
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  <span>Add to calendar (.ics)</span>
                </button>
                <Link
                  href="/dashboard/patient"
                  className="btn-primary text-sm sm:ml-auto"
                >
                  View in patient portal
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
