"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Star,
  ShieldCheck,
  MapPin,
  Calendar,
  Clock,
  Video,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Download,
} from "lucide-react";
import toast from "react-hot-toast";
import { DoctorProfile } from "@/data/doctorsData";
import { useStore, ConsultationType, StoredAppointment } from "@/store/useStore";
import {
  FieldErrors,
  validateEmail,
  validatePhone,
  validateRequiredText,
} from "@/lib/validation";
import { EASE_CLINICAL, SHARED_PILL_SPRING } from "@/lib/motion";

interface MultiStepBookingProps {
  doctor: DoctorProfile;
}

type IntakeField = "patientName" | "patientEmail" | "patientPhone";

const COMMON_SYMPTOMS = [
  "Blood Pressure Review",
  "Preventive Annual Visit",
  "Medication Review",
  "Post-Op Follow-up",
  "Persistent Fatigue",
  "Skin Irritation",
  "Joint / Mobility Pain",
  "Headache / Migraine",
];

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
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const { addAppointment } = useStore();

  const days = getUpcomingDays(7);
  const initialSlot = searchParams?.get("slot") || doctor.availableSlots[0] || "10:30 AM";
  const initialTypeParam = searchParams?.get("type");
  const initialType: ConsultationType =
    initialTypeParam === "HD Video Consultation"
      ? "HD Video Consultation"
      : "In-Clinic Visit";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [consultationType, setConsultationType] = useState<ConsultationType>(initialType);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState(initialSlot);

  const [patientName, setPatientName] = useState("Hannah Morales");
  const [patientEmail, setPatientEmail] = useState("hannah.morales@example.com");
  const [patientPhone, setPatientPhone] = useState("(212) 480-0148");

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const stored = localStorage.getItem("userData");
        if (stored) {
          const parsed = JSON.parse(stored) as { name?: string; email?: string };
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
  const [symptoms, setSymptoms] = useState<string[]>(["Preventive Annual Visit"]);
  const [errors, setErrors] = useState<FieldErrors<IntakeField>>({});
  const [confirmedBooking, setConfirmedBooking] = useState<StoredAppointment | null>(null);

  const availableTimeSlots = [
    "09:30 AM",
    "10:30 AM",
    "11:30 AM",
    "02:00 PM",
    "03:30 PM",
    "04:30 PM",
    "05:15 PM",
  ];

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
      `DESCRIPTION:Booking ${confirmedBooking.bookingId} — ${confirmedBooking.reason}`,
      `LOCATION:${doctor.hospitalName}`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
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

  return (
    <div className="max-w-3xl mx-auto">
      {/* Clinician Summary */}
      <div className="card p-5 mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative w-18 h-18 rounded-lg overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)] shrink-0">
          <Image
            src={doctor.avatarUrl || doctor.image}
            alt={doctor.name}
            fill
            sizes="72px"
            className="object-cover object-top"
            unoptimized
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-[var(--accent)]">
              {doctor.specialty}
            </span>
            <span className="text-[var(--border-strong)]">·</span>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-medium text-[var(--success)]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {doctor.license}
            </span>
          </div>

          <h1 className="font-display text-2xl font-normal tracking-[-0.02em] text-[var(--ink-primary)]">
            {doctor.name}
          </h1>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            {doctor.degree} · {doctor.hospitalName}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
              <strong className="font-mono text-[var(--ink-primary)] tabular-nums">
                {doctor.rating.toFixed(1)}
              </strong>
              <span className="font-mono tabular-nums">({doctor.reviewsCount} reviews)</span>
            </span>
            <span className="font-mono tabular-nums">{doctor.experienceYears} yrs experience</span>
            <span className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
              ${doctor.consultationFee} / visit
            </span>
          </div>
        </div>
      </div>

      {/* 3-Step Indicator */}
      <ol className="grid grid-cols-3 gap-2 sm:gap-2.5 mb-6">
        {[
          { num: 1, label: "Schedule", sub: "Format & time" },
          { num: 2, label: "Intake", sub: "Patient info" },
          { num: 3, label: "Confirm", sub: "Digital pass" },
        ].map((s) => {
          const isActive = step === s.num;
          const isDone = step > s.num;
          return (
            <li
              key={s.num}
              className={`p-2.5 sm:p-3 rounded-lg border flex flex-col sm:flex-row items-center text-center sm:text-left gap-1.5 sm:gap-2.5 transition-colors ${
                isActive
                  ? "bg-[var(--bg-surface)] border-[var(--accent)]"
                  : isDone
                    ? "bg-[var(--success-bg)] border-[var(--success-border)]"
                    : "bg-[var(--bg-subtle)] border-[var(--border-hairline)]"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-semibold shrink-0 tabular-nums ${
                  isDone
                    ? "bg-[var(--success)] text-white"
                    : isActive
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--ink-muted)]"
                }`}
              >
                {isDone ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> : s.num}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--ink-primary)]">
                  {s.label}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)] hidden sm:block truncate">
                  {s.sub}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Multi-Step Panel */}
      <AnimatePresence mode="wait" initial={false}>
        {/* Step 1: Modality, Date & Time */}
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.22, ease: EASE_CLINICAL }
            }
            className="card p-5 sm:p-6 space-y-6"
          >
            <div>
              <h2 className="font-display text-xl font-medium tracking-[-0.015em] text-[var(--ink-primary)]">
                Select Visit Format &amp; Time
              </h2>
              <p className="text-xs text-[var(--ink-secondary)] mt-1">
                Choose an in-clinic visit or encrypted video consultation with {doctor.name}.
              </p>
            </div>

            <fieldset>
              <legend className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
                Consultation Format
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    {
                      type: "In-Clinic Visit" as ConsultationType,
                      title: "In-Clinic Visit",
                      desc: doctor.hospitalName,
                      icon: MapPin,
                    },
                    {
                      type: "HD Video Consultation" as ConsultationType,
                      title: "Telehealth Video",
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
                      whileTap={{ scale: 0.98 }}
                      aria-pressed={selected}
                      onClick={() => setConsultationType(type)}
                      className={`p-4 min-h-[64px] rounded-lg border text-left transition-colors duration-200 flex items-start gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--accent-border)]"
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 shrink-0 mt-0.5 transition-colors duration-200 ${
                          selected ? "text-[var(--accent)]" : "text-[var(--ink-muted)]"
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[var(--ink-primary)]">
                          {title}
                        </p>
                        <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                          {desc}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
                Select Date
              </legend>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {days.map((d, index) => {
                  const isSelected = selectedDayIndex === index;
                  return (
                    <motion.button
                      key={d.label}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedDayIndex(index)}
                      className={`relative overflow-hidden min-h-[64px] py-2 px-1.5 rounded-md border text-center transition-colors duration-200 flex flex-col items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        isSelected
                          ? "border-[var(--accent)] text-[var(--accent-foreground)]"
                          : "bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--accent-border)]"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="booking-date-pill"
                          transition={
                            prefersReducedMotion ? { duration: 0 } : SHARED_PILL_SPRING
                          }
                          className="absolute inset-0 bg-[var(--accent)]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10 text-[11px] font-medium opacity-85">
                        {d.dayName}
                      </span>
                      <span className="relative z-10 font-mono text-base font-semibold tabular-nums">
                        {d.dayNumber}
                      </span>
                      <span className="relative z-10 text-[10px] opacity-85">
                        {d.month}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
                Available Times ({days[selectedDayIndex].label})
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {availableTimeSlots.map((slot) => {
                  const isSelected = selectedSlot === slot;
                  return (
                    <motion.button
                      key={slot}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedSlot(slot)}
                      className={`relative overflow-hidden min-h-[44px] px-3 rounded-full border font-mono text-xs font-semibold tabular-nums transition-colors duration-200 flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        isSelected
                          ? "border-[var(--accent)] text-[var(--accent-foreground)]"
                          : "bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--accent-border)]"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="booking-slot-pill"
                          transition={
                            prefersReducedMotion ? { duration: 0 } : SHARED_PILL_SPRING
                          }
                          className="absolute inset-0 bg-[var(--accent)]"
                          aria-hidden="true"
                        />
                      )}
                      <Clock className="relative z-10 w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                      <span className="relative z-10">{slot}</span>
                    </motion.button>
                  );
                })}
              </div>
            </fieldset>

            <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[var(--ink-secondary)]">
                Fee:{" "}
                <strong className="font-mono text-[var(--ink-primary)] tabular-nums">
                  ${doctor.consultationFee}
                </strong>{" "}
                · Free reschedule up to 24h prior
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setStep(2)}
                className="btn-primary group px-5 min-h-[44px]"
              >
                <span>Continue to Patient Info</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Step 2: Patient Intake */}
        {step === 2 && (
          <motion.div
            key="step-2"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.22, ease: EASE_CLINICAL }
            }
            className="card p-5 sm:p-6 space-y-5"
          >
            <div>
              <h2 className="font-display text-xl font-medium tracking-[-0.015em] text-[var(--ink-primary)]">
                Patient Intake Details
              </h2>
              <p className="text-xs text-[var(--ink-secondary)] mt-1">
                Confirm contact information and visit objective for {doctor.name}.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="patient-name"
                  className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
                >
                  Patient Full Name *
                </label>
                <input
                  id="patient-name"
                  type="text"
                  value={patientName}
                  onChange={(e) => {
                    setPatientName(e.target.value);
                    if (errors.patientName) setErrors({ ...errors, patientName: undefined });
                  }}
                  aria-invalid={Boolean(errors.patientName)}
                  aria-describedby={errors.patientName ? "booking-name-error" : undefined}
                  className="input"
                />
                {errors.patientName && (
                  <p
                    id="booking-name-error"
                    className="text-xs text-[var(--danger)] mt-1"
                  >
                    {errors.patientName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="patient-email"
                  className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
                >
                  Email Address *
                </label>
                <input
                  id="patient-email"
                  type="email"
                  value={patientEmail}
                  onChange={(e) => {
                    setPatientEmail(e.target.value);
                    if (errors.patientEmail) setErrors({ ...errors, patientEmail: undefined });
                  }}
                  aria-invalid={Boolean(errors.patientEmail)}
                  aria-describedby={errors.patientEmail ? "booking-email-error" : undefined}
                  className="input"
                />
                {errors.patientEmail && (
                  <p
                    id="booking-email-error"
                    className="text-xs text-[var(--danger)] mt-1"
                  >
                    {errors.patientEmail}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="patient-phone"
                  className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
                >
                  Phone Number *
                </label>
                <input
                  id="patient-phone"
                  type="tel"
                  value={patientPhone}
                  onChange={(e) => {
                    setPatientPhone(e.target.value);
                    if (errors.patientPhone) setErrors({ ...errors, patientPhone: undefined });
                  }}
                  aria-invalid={Boolean(errors.patientPhone)}
                  aria-describedby={errors.patientPhone ? "booking-phone-error" : undefined}
                  className="input"
                />
                {errors.patientPhone && (
                  <p
                    id="booking-phone-error"
                    className="text-xs text-[var(--danger)] mt-1"
                  >
                    {errors.patientPhone}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="patient-age"
                    className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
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
                    className="input font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="patient-gender"
                    className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
                  >
                    Gender
                  </label>
                  <select
                    id="patient-gender"
                    value={patientGender}
                    onChange={(e) => setPatientGender(e.target.value)}
                    className="input cursor-pointer"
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
                className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
              >
                Reason for Visit
              </label>
              <textarea
                id="visit-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="input py-2 resize-y"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[var(--ink-primary)] mb-2">
                Relevant Topics (Optional)
              </span>
              <div className="flex flex-wrap gap-2">
                {COMMON_SYMPTOMS.map((item) => {
                  const active = symptoms.includes(item);
                  return (
                    <motion.button
                      key={item}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      aria-pressed={active}
                      onClick={() => toggleSymptom(item)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-medium border transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        active
                          ? "bg-[var(--accent)] text-[var(--accent-foreground)] border-[var(--accent)]"
                          : "bg-[var(--bg-subtle)] text-[var(--ink-secondary)] border-[var(--border-hairline)] hover:border-[var(--accent-border)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {item}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => setStep(1)}
                className="btn-secondary group min-h-[44px]"
              >
                <ArrowLeft
                  className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1"
                  aria-hidden="true"
                />
                <span>Back</span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleConfirmBooking}
                className="btn-primary group px-5 min-h-[44px]"
              >
                <span>Confirm Appointment</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Confirmation Pass */}
        {step === 3 && confirmedBooking && (
          <motion.div
            key="step-3"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.24, ease: EASE_CLINICAL }
            }
            className="card p-5 sm:p-6 space-y-6"
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-lg bg-[var(--success-bg)] border border-[var(--success-border)] text-[var(--success)] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-medium text-[var(--ink-primary)]">
                  Appointment Confirmed
                </h2>
                <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                  Confirmation ID{" "}
                  <strong className="font-mono tabular-nums text-[var(--ink-primary)]">
                    {confirmedBooking.bookingId}
                  </strong>{" "}
                  has been saved to your Patient Portal.
                </p>
              </div>
            </div>

            <dl className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-lg text-sm">
              <div className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-[var(--ink-muted)]">Physician</dt>
                <dd className="font-semibold text-[var(--ink-primary)] text-right">
                  {doctor.name} ({doctor.specialty})
                </dd>
              </div>
              <div className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-[var(--ink-muted)]">Schedule</dt>
                <dd className="font-mono font-semibold text-[var(--accent)] tabular-nums text-right">
                  {confirmedBooking.slotDate} at {confirmedBooking.slotTime}
                </dd>
              </div>
              <div className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-[var(--ink-muted)]">Format</dt>
                <dd className="text-[var(--ink-primary)] text-right">
                  {confirmedBooking.consultationType}
                </dd>
              </div>
              <div className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-[var(--ink-muted)]">Patient</dt>
                <dd className="text-[var(--ink-primary)] text-right">
                  {confirmedBooking.patientName} (Age {confirmedBooking.patientAge})
                </dd>
              </div>
              <div className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-[var(--ink-muted)]">Consultation Fee</dt>
                <dd className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums text-right">
                  ${confirmedBooking.amount}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleDownloadSlip}
                className="btn-secondary text-xs min-h-[44px]"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Slip</span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleExportICS}
                className="btn-secondary text-xs min-h-[44px]"
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Add to Calendar (.ics)</span>
              </motion.button>
              <Link href="/dashboard/patient" className="btn-primary group text-xs px-4 min-h-[44px]">
                <span>View in Patient Portal</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
