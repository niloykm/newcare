"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, MapPin, Video, Download, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import { DoctorProfile } from "@/data/doctorsData";
import { useStore, ConsultationType, StoredAppointment } from "@/store/useStore";
import {
  FieldErrors,
  validateEmail,
  validatePhone,
  validateRequiredText,
} from "@/lib/validation";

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

  return (
    <div className="border-t-2 border-[var(--color-rule-ink)] pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-start">
      {/* Left: Clinician Dossier & Ruled Credentials Ledger */}
      <aside className="lg:col-span-4 lg:pr-10 min-w-0">
        <div className="loom-photo relative w-[104px] h-[104px] overflow-hidden bg-[var(--color-paper-2)] mb-5">
          {showMonogram ? (
            <div
              aria-label={doctor.name}
              className="w-full h-full flex items-center justify-center bg-[var(--color-paper-3)] text-[var(--color-ink)] font-display text-3xl select-none border border-[var(--color-rule)]"
            >
              {getInitials(doctor.name)}
            </div>
          ) : (
            <Image
              src={rawAvatarUrl}
              alt={doctor.name}
              fill
              sizes="104px"
              loading="eager"
              className="object-cover object-top"
              onError={() => setImgError(true)}
              unoptimized
            />
          )}
        </div>

        <h1 className="font-display text-[2rem] sm:text-[2.375rem] font-normal leading-[1.06] text-[var(--color-ink)]">
          {doctor.name}
        </h1>
        <p className="text-base font-medium text-[var(--color-ink-2)] mt-1.5">
          {doctor.specialty}
        </p>

        {doctor.about && (
          <p className="text-sm text-[var(--color-ink-2)] leading-[1.6] mt-4 max-w-[44ch]">
            {doctor.about}
          </p>
        )}

        <dl className="mt-6 border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)] text-sm">
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[var(--color-muted)]">License</dt>
            <dd className="font-mono text-[var(--color-ink)] tabular-nums text-right">
              {doctor.license}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[var(--color-muted)]">Credentials</dt>
            <dd className="text-[var(--color-ink)] text-right">{doctor.degree}</dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[var(--color-muted)]">Practice</dt>
            <dd className="text-[var(--color-ink)] text-right">
              {doctor.hospitalName}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[var(--color-muted)]">Experience</dt>
            <dd className="text-[var(--color-ink)] text-right">
              <span className="font-mono tabular-nums">
                {doctor.experienceYears}
              </span>{" "}
              years
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[var(--color-muted)]">Rating</dt>
            <dd className="text-[var(--color-ink)] text-right">
              <span className="font-mono tabular-nums">
                {doctor.rating.toFixed(1)}
              </span>{" "}
              ({doctor.reviewsCount} reviews)
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-[var(--color-muted)]">Consultation fee</dt>
            <dd className="font-mono font-medium text-[var(--color-ink)] tabular-nums text-right">
              ${doctor.consultationFee}
            </dd>
          </div>
        </dl>
      </aside>

      {/* Right: Flat Stepped Booking Sheet */}
      <div className="lg:col-span-8 lg:pl-10 lg:border-l-2 lg:border-[var(--color-rule-ink)] min-w-0">
        {/* Flat 3-column horizontal step bar */}
        <ol className="border-b border-[var(--color-rule)] grid grid-cols-3 mb-8">
          {[
            { num: 1, index: "01", label: "Schedule" },
            { num: 2, index: "02", label: "Patient intake" },
            { num: 3, index: "03", label: "Confirmation" },
          ].map((s) => {
            const isActive = step === s.num;
            const isDone = step > s.num;
            return (
              <li
                key={s.num}
                className={`pb-3 pr-2 border-b-2 -mb-[1px] flex items-center gap-2 text-sm ${
                  isActive
                    ? "border-[var(--color-accent-link)] text-[var(--color-ink)] font-medium"
                    : isDone
                      ? "border-[var(--color-ok)] text-[var(--color-ink)]"
                      : "border-transparent text-[var(--color-muted)]"
                }`}
              >
                {isDone ? (
                  <Check
                    className="w-4 h-4 text-[var(--color-ok)] shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <span className="font-mono text-xs tabular-nums shrink-0">
                    {s.index}
                  </span>
                )}
                <span className="truncate">{s.label}</span>
              </li>
            );
          })}
        </ol>

        {/* Step 1: Modality, Date & Time */}
        {step === 1 && (
          <div className="space-y-8">
            <div>
              <h2 className="font-display text-[1.75rem] sm:text-[2rem] font-normal leading-[1.08] text-[var(--color-ink)]">
                Select visit format and time
              </h2>
              <p className="text-sm text-[var(--color-ink-2)] mt-1.5">
                Choose an in-clinic visit or encrypted video consultation with{" "}
                {doctor.name}.
              </p>
            </div>

            <fieldset>
              <legend className="block text-sm font-medium text-[var(--color-ink)] mb-2.5">
                Consultation format
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 border border-[var(--color-field-edge)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-field-edge)]">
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
                    <button
                      key={type}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setConsultationType(type)}
                      className={`p-4 min-h-[72px] text-left flex items-start gap-3 cursor-pointer transition-colors ${
                        selected
                          ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                          : "bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 mt-1" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-medium">{title}</p>
                        <p
                          className={`text-xs mt-0.5 ${
                            selected
                              ? "text-[var(--color-accent-ink)] opacity-85"
                              : "text-[var(--color-muted)]"
                          }`}
                        >
                          {desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="block text-sm font-medium text-[var(--color-ink)] mb-2.5">
                Select date
              </legend>
              <div className="grid grid-cols-4 sm:grid-cols-7 border-t border-l border-[var(--color-field-edge)]">
                {days.map((d, index) => {
                  const isSelected = selectedDayIndex === index;
                  return (
                    <button
                      key={d.label}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedDayIndex(index)}
                      className={`min-h-[68px] py-2 px-1 text-center flex flex-col items-center justify-center border-r border-b border-[var(--color-field-edge)] cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                          : "bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                      }`}
                    >
                      <span
                        className={`text-xs ${
                          isSelected
                            ? "text-[var(--color-accent-ink)] opacity-85"
                            : "text-[var(--color-muted)]"
                        }`}
                      >
                        {d.dayName}
                      </span>
                      <span className="font-mono text-base font-medium tabular-nums">
                        {d.dayNumber}
                      </span>
                      <span
                        className={`text-xs ${
                          isSelected
                            ? "text-[var(--color-accent-ink)] opacity-85"
                            : "text-[var(--color-muted)]"
                        }`}
                      >
                        {d.month}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="block text-sm font-medium text-[var(--color-ink)] mb-2.5">
                Available times ({days[selectedDayIndex].label})
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {availableTimeSlots.map((slot) => {
                  const isSelected = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedSlot(slot)}
                      className={`min-h-[48px] px-3 border font-mono text-sm font-medium tabular-nums transition-colors flex items-center justify-center cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? "bg-[var(--color-accent)] border-[var(--color-accent)] text-[var(--color-accent-ink)]"
                          : "bg-[var(--color-paper)] border-[var(--color-field-edge)] text-[var(--color-ink)] hover:border-[var(--color-accent-link)] hover:text-[var(--color-accent-link)]"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="pt-6 border-t border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[var(--color-ink-2)]">
                Fee{" "}
                <strong className="font-mono font-medium text-[var(--color-ink)] tabular-nums">
                  ${doctor.consultationFee}
                </strong>
                , free reschedule up to 24h prior.
              </p>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="btn-primary whitespace-nowrap"
              >
                Continue to intake
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Patient Intake */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-[1.75rem] sm:text-[2rem] font-normal leading-[1.08] text-[var(--color-ink)]">
                Patient intake details
              </h2>
              <p className="text-sm text-[var(--color-ink-2)] mt-1.5">
                Confirm contact information and visit objective for {doctor.name}.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="patient-name"
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                  className="input"
                />
                {errors.patientName && (
                  <p
                    id="booking-name-error"
                    className="text-sm text-[var(--color-error)] mt-1"
                  >
                    {errors.patientName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="patient-email"
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                  className="input"
                />
                {errors.patientEmail && (
                  <p
                    id="booking-email-error"
                    className="text-sm text-[var(--color-error)] mt-1"
                  >
                    {errors.patientEmail}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="patient-phone"
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                  className="input"
                />
                {errors.patientPhone && (
                  <p
                    id="booking-phone-error"
                    className="text-sm text-[var(--color-error)] mt-1"
                  >
                    {errors.patientPhone}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="patient-age"
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
              >
                Reason for visit
              </label>
              <textarea
                id="visit-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="input py-2.5 resize-y"
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-[var(--color-ink)] mb-2.5">
                Relevant topics (optional)
              </span>
              <div className="flex flex-wrap gap-2">
                {COMMON_SYMPTOMS.map((item) => {
                  const active = symptoms.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleSymptom(item)}
                      className={`min-h-[44px] px-3.5 text-sm font-medium border transition-colors cursor-pointer ${
                        active
                          ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-accent)]"
                          : "bg-[var(--color-paper)] text-[var(--color-ink-2)] border-[var(--color-field-edge)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="btn-secondary"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleConfirmBooking}
                className="btn-primary"
              >
                Confirm appointment
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirmation Folio */}
        {step === 3 && confirmedBooking && (
          <div className="space-y-6">
            <div className="flex items-start gap-4 p-5 bg-[var(--color-ok-bg)] border border-[var(--color-ok-border)]">
              <span className="w-8 h-8 bg-[var(--color-ok)] text-[var(--color-paper)] flex items-center justify-center shrink-0">
                <Check className="w-4 h-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-[1.75rem] font-normal leading-[1.08] text-[var(--color-ink)]">
                  Appointment confirmed
                </h2>
                <p className="text-sm text-[var(--color-ink-2)] mt-1">
                  Confirmation ID{" "}
                  <strong className="font-mono font-medium tabular-nums text-[var(--color-ink)]">
                    {confirmedBooking.bookingId}
                  </strong>{" "}
                  has been saved to your patient portal.
                </p>
              </div>
            </div>

            <dl className="border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)] text-sm">
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-[var(--color-muted)]">Physician</dt>
                <dd className="font-medium text-[var(--color-ink)] text-right">
                  {doctor.name} ({doctor.specialty})
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-[var(--color-muted)]">Schedule</dt>
                <dd className="font-mono font-medium text-[var(--color-accent-link)] tabular-nums text-right">
                  {confirmedBooking.slotDate}, {confirmedBooking.slotTime}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-[var(--color-muted)]">Format</dt>
                <dd className="text-[var(--color-ink)] text-right">
                  {confirmedBooking.consultationType}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-[var(--color-muted)]">Patient</dt>
                <dd className="text-[var(--color-ink)] text-right">
                  {confirmedBooking.patientName} (age{" "}
                  <span className="font-mono tabular-nums">
                    {confirmedBooking.patientAge}
                  </span>
                  )
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3.5">
                <dt className="text-[var(--color-muted)]">Consultation fee</dt>
                <dd className="font-mono font-medium text-[var(--color-ink)] tabular-nums text-right">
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
                className="btn-primary text-sm ml-auto"
              >
                View in patient portal
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
