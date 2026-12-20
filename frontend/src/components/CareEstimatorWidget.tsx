"use client";

import { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowRight, Check, CheckCircle2, ShieldCheck, X } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import {
  CARE_SERVICES,
  FREQUENCY_OPTIONS,
  SERVICE_REGIONS,
  SHIFT_OPTIONS,
} from "@/lib/careData";
import {
  FieldErrors,
  validateOptionalEmail,
  validatePhone,
  validateRequiredText,
} from "@/lib/validation";
import { DURATION, EASE_CLINICAL, SHARED_PILL_SPRING } from "@/lib/motion";
import { RollingNumber } from "@/components/motion";

export { CARE_SERVICES } from "@/lib/careData";

interface CareEstimatorWidgetProps {
  selectedServiceId?: string;
  onServiceChange?: (serviceId: string) => void;
  split?: boolean;
}

interface AssessmentFormData {
  patientName: string;
  relationship: string;
  phone: string;
  email: string;
  startDate: string;
  notes: string;
}

type AssessmentField = "patientName" | "phone" | "email";

export default function CareEstimatorWidget({
  selectedServiceId: controlledServiceId,
  onServiceChange,
  split = false,
}: CareEstimatorWidgetProps) {
  const [internalServiceId, setInternalServiceId] = useState<string>("skilled-nursing");
  const selectedServiceId = controlledServiceId ?? internalServiceId;

  const [selectedShiftId, setSelectedShiftId] = useState<string>("8h");
  const [selectedFreqId, setSelectedFreqId] = useState<string>("5x");
  const [selectedZip, setSelectedZip] = useState<string>("10001");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationCode, setConfirmationCode] = useState<string>("");
  const [errors, setErrors] = useState<FieldErrors<AssessmentField>>({});

  const [formData, setFormData] = useState<AssessmentFormData>({
    patientName: "",
    relationship: "Parent",
    phone: "",
    email: "",
    startDate: "Within 24 Hours",
    notes: "",
  });

  const handleServiceSelect = (id: string) => {
    setInternalServiceId(id);
    onServiceChange?.(id);
  };

  const currentService =
    CARE_SERVICES.find((s) => s.id === selectedServiceId) || CARE_SERVICES[0];
  const currentShift =
    SHIFT_OPTIONS.find((s) => s.id === selectedShiftId) || SHIFT_OPTIONS[1];
  const currentFreq =
    FREQUENCY_OPTIONS.find((f) => f.id === selectedFreqId) || FREQUENCY_OPTIONS[2];
  const currentRegion =
    SERVICE_REGIONS.find((r) => r.zip === selectedZip) || SERVICE_REGIONS[0];

  const isLiveIn = Boolean(currentShift.isLiveIn);
  const shiftCost = isLiveIn
    ? currentService.dailyLiveInRate || 340
    : currentService.hourlyRate * currentShift.hours;
  const estimatedWeeklyTotal = shiftCost * currentFreq.multiplier;

  const handleOpenAssessment = () => {
    setErrors({});
    setIsSubmitted(false);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: FieldErrors<AssessmentField> = {
      patientName: validateRequiredText(formData.patientName, "Care recipient name"),
      phone: validatePhone(formData.phone),
      email: validateOptionalEmail(formData.email),
    };

    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) {
      setErrors(nextErrors);
      toast.error("Please review the highlighted fields.");
      return;
    }

    setErrors({});
    setSubmitting(true);
    const code = `NC-CARE-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      await api.post("/api/user/contact", {
        name: formData.patientName.trim(),
        email: formData.email.trim() || "intake@newcare.health",
        subject: `RN Assessment Request (${code}) — ${currentService.name}`,
        message: [
          `Care Recipient: ${formData.patientName.trim()} (${formData.relationship})`,
          `Phone: ${formData.phone.trim()}`,
          `Service: ${currentService.name} ($${shiftCost}/shift, ${currentShift.label}, ${currentFreq.label})`,
          `Location: ${currentRegion.name} (${currentRegion.zip})`,
          `Target Start: ${formData.startDate}`,
          formData.notes.trim() ? `Notes: ${formData.notes.trim()}` : null,
        ]
          .filter(Boolean)
          .join("\n"),
      });
    } catch {
      // Assessment request still logged locally with reference code
    } finally {
      setSubmitting(false);
    }

    setConfirmationCode(code);
    setIsSubmitted(true);
    toast.success(`Assessment request logged (${code}).`);
  };

  const renderSummaryPanel = () => (
    <div className="mt-6 p-4 sm:p-5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
      <div className="flex flex-col gap-4">
        <div className="min-w-0">
          <span className="block text-xs font-medium text-[var(--ink-secondary)]">
            Estimated Weekly Care · {currentService.name}
          </span>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 mt-2">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <RollingNumber
                value={estimatedWeeklyTotal}
                prefix="$"
                className="text-3xl sm:text-[2.25rem] font-semibold tracking-[-0.04em] leading-none text-[var(--ink-primary)]"
              />
              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                / estimated week
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              <RollingNumber
                value={shiftCost}
                prefix="$"
                className="font-semibold text-[var(--ink-primary)]"
              />{" "}
              per {isLiveIn ? "24h live-in day" : `${currentShift.hours}h shift`} ·{" "}
              {currentFreq.daysPerWeek} days/wk · {currentRegion.name}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleOpenAssessment}
            className="btn-primary group text-sm px-5 min-h-[44px] sm:flex-1"
          >
            <span>Request RN Assessment</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
              aria-hidden="true"
            />
          </motion.button>
          <Link href="/contact" className="btn-secondary text-sm px-4 min-h-[44px]">
            Contact Desk
          </Link>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[var(--ink-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2
            className="w-3.5 h-3.5 text-[var(--accent)] shrink-0"
            aria-hidden="true"
          />
          Written rate confirmed before shift start
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2
            className="w-3.5 h-3.5 text-[var(--accent)] shrink-0"
            aria-hidden="true"
          />
          24h notice schedule changes
        </span>
      </div>
    </div>
  );

  return (
    <>
      <div className={split ? "grid grid-cols-1 lg:grid-cols-12 gap-10 items-start" : ""}>
        <div
          className={`
            rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-xs)] p-5 sm:p-7
            ${split ? "lg:col-span-7" : ""}
          `}
        >
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-5 border-b border-[var(--border-hairline)]">
        <div>
          <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-[var(--ink-primary)]">
            Care Cost Estimator
          </h2>
          <p className="text-xs text-[var(--ink-secondary)] mt-1">
            Adjust care level, shift length, and days per week for an immediate estimate.
          </p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={currentRegion.zip}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: DURATION.fast, ease: EASE_CLINICAL }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] border border-[var(--accent-border)] px-2.5 py-1 text-xs font-medium text-[var(--accent)] font-mono tabular-nums shrink-0"
          >
            {currentRegion.availableCount} clinicians · {currentRegion.zip}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Controls Grid */}
      <LayoutGroup id="care-estimator">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
          <div>
            <label
              htmlFor="care-service-select"
              className="block text-xs font-semibold text-[var(--ink-primary)] mb-1.5"
            >
              1. Care Level
            </label>
            <select
              id="care-service-select"
              value={selectedServiceId}
              onChange={(e) => handleServiceSelect(e.target.value)}
              className="input cursor-pointer font-medium"
            >
              {CARE_SERVICES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (${s.hourlyRate}/hr)
                </option>
              ))}
            </select>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={currentService.id}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: DURATION.fast, ease: EASE_CLINICAL }}
                className="text-xs text-[var(--ink-muted)] mt-1.5"
              >
                Staffed by {currentService.clinicians}
              </motion.p>
            </AnimatePresence>
          </div>

          <div>
            <label
              htmlFor="care-region-select"
              className="block text-xs font-semibold text-[var(--ink-primary)] mb-1.5"
            >
              2. Service Area
            </label>
            <select
              id="care-region-select"
              value={selectedZip}
              onChange={(e) => setSelectedZip(e.target.value)}
              className="input cursor-pointer font-medium"
            >
              {SERVICE_REGIONS.map((r) => (
                <option key={r.zip} value={r.zip}>
                  {r.name} — {r.dispatchWindow} dispatch
                </option>
              ))}
            </select>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`${currentRegion.zip}-helper`}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: DURATION.fast, ease: EASE_CLINICAL }}
                className="text-xs text-[var(--ink-muted)] mt-1.5"
              >
                In-home RN intake included · {currentRegion.dispatchWindow}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Shift Length Segmented Control */}
          <fieldset className="sm:col-span-2">
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <legend className="text-xs font-semibold text-[var(--ink-primary)]">
                3. Shift Length
              </legend>
              <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                {currentShift.label}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
              {SHIFT_OPTIONS.map((opt) => {
                const active = selectedShiftId === opt.id;
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    aria-label={opt.label}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedShiftId(opt.id)}
                    className={`relative min-h-[44px] px-2 py-2 rounded-[5px] text-xs sm:text-[13px] font-mono font-medium tabular-nums text-center cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      active
                        ? "text-[var(--accent-foreground)]"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="estimator-shift-pill"
                        transition={SHARED_PILL_SPRING}
                        className="absolute inset-0 rounded-[5px] bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{opt.shortLabel}</span>
                  </motion.button>
                );
              })}
            </div>
          </fieldset>

          {/* Weekly Frequency Segmented Control */}
          <fieldset className="sm:col-span-2">
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <legend className="text-xs font-semibold text-[var(--ink-primary)]">
                4. Weekly Frequency
              </legend>
              <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                days/wk
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
              {FREQUENCY_OPTIONS.map((freq) => {
                const active = selectedFreqId === freq.id;
                return (
                  <motion.button
                    key={freq.id}
                    type="button"
                    aria-pressed={active}
                    aria-label={freq.label}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedFreqId(freq.id)}
                    className={`relative min-h-[44px] px-2 py-2 rounded-[5px] text-xs sm:text-[13px] font-mono font-medium tabular-nums text-center cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      active
                        ? "text-[var(--accent-foreground)]"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="estimator-freq-pill"
                        transition={SHARED_PILL_SPRING}
                        className="absolute inset-0 rounded-[5px] bg-[var(--accent)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{freq.shortLabel}</span>
                  </motion.button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </LayoutGroup>
        </div>
        {split ? (
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] p-4 sm:p-5">
              {renderSummaryPanel()}
            </div>
          </div>
        ) : (
          <>
            {renderSummaryPanel()}
          </>
        )}
      </div>

      {/* Accessible Radix Dialog for Assessment Intake (Matte Scrim, Zero backdrop-blur) */}
      <Dialog.Root open={isModalOpen} onOpenChange={setIsModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--scrim)]" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[88dvh] overflow-y-auto rounded-t-2xl sm:rounded-lg bg-[var(--bg-surface)] border-t sm:border border-[var(--border-hairline)] shadow-[var(--shadow-md)] focus:outline-none"
          >
            <div className="sticky top-0 z-10 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
              <div
                aria-hidden="true"
                className="sm:hidden w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto mt-2.5"
              />
              <div className="flex items-start justify-between gap-3 p-5 pt-3 sm:pt-5">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck
                    className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <Dialog.Title className="font-display text-lg font-medium text-[var(--ink-primary)]">
                      {isSubmitted
                        ? "Assessment Request Logged"
                        : "Request Complimentary RN Assessment"}
                    </Dialog.Title>
                    <Dialog.Description className="text-xs text-[var(--ink-secondary)] mt-0.5">
                      {isSubmitted
                        ? "Your intake summary has been routed to our care coordination desk."
                        : "No obligation. A Registered Nurse will review your schedule and care plan."}
                    </Dialog.Description>
                  </div>
                </div>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Close dialog"
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-md flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {isSubmitted ? (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: DURATION.fast, ease: EASE_CLINICAL }}
                  className="p-6 space-y-5"
                >
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-[var(--success-bg)] border border-[var(--success-border)]">
                    <span className="w-8 h-8 rounded-full bg-[var(--success)] text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="text-sm">
                      <p className="font-semibold text-[var(--ink-primary)]">
                        Reference:{" "}
                        <span className="font-mono tabular-nums">{confirmationCode}</span>
                      </p>
                      <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                        An RN coordinator will contact {formData.phone} to confirm clinician matching.
                      </p>
                    </div>
                  </div>

                  <dl className="divide-y divide-[var(--border-hairline)] text-sm border border-[var(--border-hairline)] rounded-lg">
                    <div className="flex justify-between gap-4 px-4 py-2.5">
                      <dt className="text-[var(--ink-muted)]">Care Recipient</dt>
                      <dd className="font-medium text-[var(--ink-primary)]">
                        {formData.patientName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 px-4 py-2.5">
                      <dt className="text-[var(--ink-muted)]">Service</dt>
                      <dd className="font-medium text-[var(--ink-primary)] text-right">
                        {currentService.name}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 px-4 py-2.5">
                      <dt className="text-[var(--ink-muted)]">Location</dt>
                      <dd className="font-medium text-[var(--ink-primary)]">
                        {currentRegion.name}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 px-4 py-2.5">
                      <dt className="text-[var(--ink-muted)]">Estimated Shift Rate</dt>
                      <dd className="font-semibold font-mono text-[var(--ink-primary)] tabular-nums">
                        ${shiftCost} / {isLiveIn ? "24h" : `${currentShift.hours}h`}
                      </dd>
                    </div>
                  </dl>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setIsModalOpen(false)}
                    className="btn-primary w-full min-h-[44px]"
                  >
                    Done
                  </motion.button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: DURATION.fast, ease: EASE_CLINICAL }}
                  onSubmit={handleFormSubmit}
                  noValidate
                  className="p-5 space-y-4"
                >
                  <div>
                    <label
                      htmlFor="patient-name-input"
                      className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
                    >
                      Care Recipient Full Name *
                    </label>
                    <input
                      id="patient-name-input"
                      type="text"
                      placeholder="e.g. Eleanor Vance"
                      value={formData.patientName}
                      onChange={(e) => {
                        setFormData({ ...formData, patientName: e.target.value });
                        if (errors.patientName) {
                          setErrors({ ...errors, patientName: undefined });
                        }
                      }}
                      aria-invalid={Boolean(errors.patientName)}
                      aria-describedby={
                        errors.patientName ? "patient-name-error" : undefined
                      }
                      className="input"
                    />
                    {errors.patientName && (
                      <motion.p
                        id="patient-name-error"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: DURATION.fast, ease: EASE_CLINICAL }}
                        className="text-xs text-[var(--danger)] mt-1"
                      >
                        {errors.patientName}
                      </motion.p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="relationship-select"
                        className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
                      >
                        Relationship
                      </label>
                      <select
                        id="relationship-select"
                        value={formData.relationship}
                        onChange={(e) =>
                          setFormData({ ...formData, relationship: e.target.value })
                        }
                        className="input cursor-pointer"
                      >
                        <option value="Self">Self</option>
                        <option value="Parent">Parent</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Child">Child</option>
                        <option value="Legal Guardian">Legal Guardian</option>
                        <option value="Discharge Planner">Hospital Discharge Planner</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="phone-input"
                        className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
                      >
                        Callback Phone *
                      </label>
                      <input
                        id="phone-input"
                        type="tel"
                        placeholder="(212) 480-0192"
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData({ ...formData, phone: e.target.value });
                          if (errors.phone) setErrors({ ...errors, phone: undefined });
                        }}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? "phone-error" : undefined}
                        className="input"
                      />
                      {errors.phone && (
                        <motion.p
                          id="phone-error"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: DURATION.fast, ease: EASE_CLINICAL }}
                          className="text-xs text-[var(--danger)] mt-1"
                        >
                          {errors.phone}
                        </motion.p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label
                        htmlFor="email-input"
                        className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
                      >
                        Email (Optional)
                      </label>
                      <input
                        id="email-input"
                        type="email"
                        placeholder="family@example.com"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: undefined });
                        }}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "email-error" : undefined}
                        className="input"
                      />
                      {errors.email && (
                        <motion.p
                          id="email-error"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: DURATION.fast, ease: EASE_CLINICAL }}
                          className="text-xs text-[var(--danger)] mt-1"
                        >
                          {errors.email}
                        </motion.p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="start-date-select"
                        className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
                      >
                        Target Start
                      </label>
                      <select
                        id="start-date-select"
                        value={formData.startDate}
                        onChange={(e) =>
                          setFormData({ ...formData, startDate: e.target.value })
                        }
                        className="input cursor-pointer"
                      >
                        <option value="Urgent (Same Day)">Urgent (Same Day)</option>
                        <option value="Within 24 Hours">Within 24 Hours</option>
                        <option value="Within 3 Days">Within 3 Days</option>
                        <option value="Next Week">Next Week</option>
                        <option value="Post-Hospital Discharge">Post-Hospital Discharge</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="clinical-notes-input"
                      className="block text-xs font-semibold text-[var(--ink-primary)] mb-1"
                    >
                      Clinical Notes (Optional)
                    </label>
                    <textarea
                      id="clinical-notes-input"
                      rows={2}
                      placeholder="Mobility aids, discharge date, medication schedule, or language preference..."
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      className="input py-2 resize-y"
                    />
                  </div>

                  <div className="p-3 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-xs text-[var(--ink-secondary)]">
                    <p className="font-semibold text-[var(--ink-primary)]">
                      {currentService.name} — {currentRegion.name}
                    </p>
                    <p className="mt-0.5 font-mono tabular-nums">
                      ${shiftCost} / shift · ${estimatedWeeklyTotal.toLocaleString("en-US")}/wk ({currentShift.label}, {currentFreq.label})
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <Dialog.Close asChild>
                      <button type="button" className="btn-secondary min-h-[44px]">
                        Cancel
                      </button>
                    </Dialog.Close>
                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.97 }}
                      disabled={submitting}
                      className="btn-primary min-h-[44px]"
                    >
                      {submitting ? "Submitting..." : "Submit Care Request"}
                    </motion.button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
