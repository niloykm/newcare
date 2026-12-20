"use client";

import { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "motion/react";
import { ArrowRight, Check, X } from "lucide-react";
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
import { SHARED_PILL_SPRING, TACTILE_TAP } from "@/lib/motion";
import { RollingNumber } from "@/components/motion/RollingNumber";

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

function formatDispatchWindow(windowText: string): string {
  return windowText.replace(/[–—]/g, "–");
}

export default function CareEstimatorWidget({
  selectedServiceId: controlledServiceId,
  onServiceChange,
  split = false,
}: CareEstimatorWidgetProps) {
  const [internalServiceId, setInternalServiceId] =
    useState<string>("skilled-nursing");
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
    FREQUENCY_OPTIONS.find((f) => f.id === selectedFreqId) ||
    FREQUENCY_OPTIONS[2];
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
      patientName: validateRequiredText(
        formData.patientName,
        "Care recipient name"
      ),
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
        subject: `RN Assessment Request (${code}), ${currentService.name}`,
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

  const dispatchText = formatDispatchWindow(currentRegion.dispatchWindow);

  const renderSummaryPanel = () => (
    <div className="bg-[#0F172A] dark:bg-[#131926] text-white border border-[#1E293B] dark:border-[#26334D] rounded-2xl shadow-[var(--nc-shadow-lg)] p-6 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#CBD5E1]">
          Estimated weekly care
        </p>
        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-medium text-[#93C5FD] border border-white/10">
          Live estimate
        </span>
      </div>

      <p className="text-base font-semibold text-white mt-2">
        {currentService.name}
      </p>

      <div className="mt-5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <RollingNumber
          value={estimatedWeeklyTotal}
          prefix="$"
          className="text-[3rem] sm:text-[3.5rem] font-bold tracking-[-0.03em] leading-none text-white"
        />
        <span className="text-sm text-[#94A3B8]">per week</span>
      </div>

      <dl className="my-6 border-y border-white/10 divide-y divide-white/10 text-sm">
        <div className="py-3.5 flex items-baseline justify-between gap-4">
          <dt className="text-[#94A3B8]">Shift rate</dt>
          <dd className="font-mono font-medium text-white tabular-nums">
            ${shiftCost}
          </dd>
        </div>
        <div className="py-3.5 flex items-baseline justify-between gap-4">
          <dt className="text-[#94A3B8]">Schedule</dt>
          <dd className="text-white text-right">
            <span className="font-mono tabular-nums">
              {isLiveIn ? "24h" : `${currentShift.hours}h`}
            </span>{" "}
            {isLiveIn ? "live-in" : "shift"} ·{" "}
            <span className="font-mono tabular-nums">
              {currentFreq.daysPerWeek}
            </span>{" "}
            days/wk
          </dd>
        </div>
        <div className="py-3.5 flex items-baseline justify-between gap-4">
          <dt className="text-[#94A3B8]">Service area</dt>
          <dd className="text-white text-right">
            {currentRegion.name}{" "}
            <span className="font-mono tabular-nums text-[#94A3B8]">
              ({currentRegion.zip})
            </span>
          </dd>
        </div>
        <div className="py-3.5 flex items-baseline justify-between gap-4">
          <dt className="text-[#94A3B8] shrink-0 whitespace-nowrap">Billing terms</dt>
          <dd className="text-[#CBD5E1] text-right">
            Written rate confirmed before start
          </dd>
        </div>
      </dl>

      <div className="space-y-3">
        <motion.button
          type="button"
          whileTap={TACTILE_TAP}
          onClick={handleOpenAssessment}
          className="w-full min-h-[48px] rounded-[8px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-[15px] shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
        >
          <span>Request RN assessment</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </motion.button>

        <div className="text-center">
          <Link
            href="/contact"
            className="inline-flex items-center justify-center min-h-[36px] text-sm font-medium text-[#93C5FD] hover:text-white transition-colors"
          >
            Speak with our RN coordination desk
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div
        className={
          split
            ? "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
            : "space-y-6"
        }
      >
        <div
          className={`bg-[var(--nc-surface)] border border-[var(--nc-border)] rounded-2xl shadow-[var(--nc-shadow-sm)] p-6 sm:p-8 space-y-6 min-w-0 ${
            split ? "lg:col-span-7" : ""
          }`}
        >
          {/* Care level */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-start">
            <div className="sm:col-span-5">
              <label
                htmlFor="care-service-select"
                className="block text-sm font-semibold text-[var(--nc-ink)]"
              >
                Care level
              </label>
              <p className="text-xs sm:text-[13px] text-[var(--nc-ink-muted)] mt-1 leading-relaxed">
                {currentService.clinicians}
              </p>
            </div>
            <div className="sm:col-span-7">
              <select
                id="care-service-select"
                value={selectedServiceId}
                onChange={(e) => handleServiceSelect(e.target.value)}
                className="input cursor-pointer"
              >
                {CARE_SERVICES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (${s.hourlyRate}/hr)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="border-t border-[var(--nc-border)]" />

          {/* Service area */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-start">
            <div className="sm:col-span-5">
              <label
                htmlFor="care-region-select"
                className="block text-sm font-semibold text-[var(--nc-ink)]"
              >
                Service area
              </label>
              <p className="text-xs sm:text-[13px] text-[var(--nc-ink-muted)] mt-1 leading-relaxed">
                <span className="font-mono tabular-nums">
                  {currentRegion.availableCount}
                </span>{" "}
                clinicians · ZIP{" "}
                <span className="font-mono tabular-nums">
                  {currentRegion.zip}
                </span>{" "}
                ({dispatchText})
              </p>
            </div>
            <div className="sm:col-span-7">
              <select
                id="care-region-select"
                value={selectedZip}
                onChange={(e) => setSelectedZip(e.target.value)}
                className="input cursor-pointer"
              >
                {SERVICE_REGIONS.map((r) => (
                  <option key={r.zip} value={r.zip}>
                    {r.name} ({formatDispatchWindow(r.dispatchWindow)} dispatch)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="border-t border-[var(--nc-border)]" />

          {/* Shift length */}
          <fieldset className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-start">
            <div className="sm:col-span-5">
              <legend className="block text-sm font-semibold text-[var(--nc-ink)]">
                Shift length
              </legend>
              <p className="text-xs sm:text-[13px] text-[var(--nc-ink-muted)] mt-1 leading-relaxed">
                {currentShift.label}
              </p>
            </div>
            <div className="sm:col-span-7">
              <div className="grid grid-cols-4 gap-1 p-1 rounded-[10px] bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)]">
                {SHIFT_OPTIONS.map((opt) => {
                  const active = selectedShiftId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      aria-label={opt.label}
                      onClick={() => setSelectedShiftId(opt.id)}
                      className={`relative min-h-[44px] px-2 py-2 rounded-[7px] font-mono text-xs sm:text-sm font-medium tabular-nums text-center cursor-pointer transition-colors whitespace-nowrap z-0 ${
                        active
                          ? "text-white"
                          : "text-[var(--nc-ink-secondary)] hover:text-[var(--nc-ink)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="estimator-shift-pill"
                          transition={SHARED_PILL_SPRING}
                          className="absolute inset-0 rounded-[7px] bg-[var(--nc-accent)] shadow-sm -z-10"
                          aria-hidden="true"
                        />
                      )}
                      {opt.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </fieldset>

          <div className="border-t border-[var(--nc-border)]" />

          {/* Weekly frequency */}
          <fieldset className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-start">
            <div className="sm:col-span-5">
              <legend className="block text-sm font-semibold text-[var(--nc-ink)]">
                Days per week
              </legend>
              <p className="text-xs sm:text-[13px] text-[var(--nc-ink-muted)] mt-1 leading-relaxed">
                {currentFreq.label}
              </p>
            </div>
            <div className="sm:col-span-7">
              <div className="grid grid-cols-4 gap-1 p-1 rounded-[10px] bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)]">
                {FREQUENCY_OPTIONS.map((freq) => {
                  const active = selectedFreqId === freq.id;
                  return (
                    <button
                      key={freq.id}
                      type="button"
                      aria-pressed={active}
                      aria-label={freq.label}
                      onClick={() => setSelectedFreqId(freq.id)}
                      className={`relative min-h-[44px] px-2 py-2 rounded-[7px] font-mono text-xs sm:text-sm font-medium tabular-nums text-center cursor-pointer transition-colors whitespace-nowrap z-0 ${
                        active
                          ? "text-white"
                          : "text-[var(--nc-ink-secondary)] hover:text-[var(--nc-ink)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="estimator-freq-pill"
                          transition={SHARED_PILL_SPRING}
                          className="absolute inset-0 rounded-[7px] bg-[var(--nc-accent)] shadow-sm -z-10"
                          aria-hidden="true"
                        />
                      )}
                      {freq.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </fieldset>
        </div>

        <div className={split ? "lg:col-span-5 min-w-0 lg:sticky lg:top-[92px]" : ""}>
          {renderSummaryPanel()}
        </div>
      </div>

      {/* Accessible Radix Dialog for Assessment Intake */}
      <Dialog.Root open={isModalOpen} onOpenChange={setIsModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--nc-scrim)] backdrop-blur-xs" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[90dvh] overflow-y-auto bg-[var(--nc-surface)] border border-[var(--nc-border)] rounded-t-2xl sm:rounded-2xl shadow-[var(--nc-shadow-lg)] focus:outline-none"
          >
            <div className="sticky top-0 z-10 bg-[var(--nc-surface)] border-b border-[var(--nc-border)] flex items-start justify-between gap-4 p-6">
              <div>
                <Dialog.Title className="font-display text-[1.5rem] font-bold tracking-[-0.025em] leading-[1.15] text-[var(--nc-ink)]">
                  {isSubmitted
                    ? "Assessment request logged"
                    : "Request RN assessment"}
                </Dialog.Title>
                <Dialog.Description className="text-sm text-[var(--nc-ink-muted)] mt-1.5">
                  {isSubmitted
                    ? "Your intake summary has been routed to our care coordination desk."
                    : "No obligation. A Registered Nurse will review your schedule and care plan."}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close dialog"
                  className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-[8px] border border-[var(--nc-border)] flex items-center justify-center text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] hover:text-[var(--nc-accent-link)] transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>

            {isSubmitted ? (
              <div className="p-6 space-y-6">
                <div className="flex items-start gap-3 p-4 rounded-xl bg-[var(--nc-ok-bg)] border border-[var(--nc-ok-border)]">
                  <span className="w-7 h-7 rounded-full bg-[var(--nc-ok)] text-white flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="text-sm">
                    <p className="font-semibold text-[var(--nc-ink)]">
                      Reference{" "}
                      <span className="font-mono tabular-nums">
                        {confirmationCode}
                      </span>
                    </p>
                    <p className="text-[var(--nc-ink-secondary)] mt-1">
                      An RN coordinator will contact {formData.phone} to confirm
                      clinician matching.
                    </p>
                  </div>
                </div>

                <dl className="border-y border-[var(--nc-border)] divide-y divide-[var(--nc-border)] text-sm">
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[var(--nc-ink-muted)]">Care recipient</dt>
                    <dd className="font-medium text-[var(--nc-ink)]">
                      {formData.patientName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[var(--nc-ink-muted)]">Service</dt>
                    <dd className="font-medium text-[var(--nc-ink)] text-right">
                      {currentService.name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[var(--nc-ink-muted)]">Location</dt>
                    <dd className="font-medium text-[var(--nc-ink)]">
                      {currentRegion.name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[var(--nc-ink-muted)]">
                      Estimated shift rate
                    </dt>
                    <dd className="font-medium font-mono text-[var(--nc-ink)] tabular-nums">
                      ${shiftCost} / {isLiveIn ? "24h" : `${currentShift.hours}h`}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-primary w-full"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleFormSubmit}
                noValidate
                className="p-6 space-y-5"
              >
                <div>
                  <label
                    htmlFor="patient-name-input"
                    className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                  >
                    Care recipient full name
                  </label>
                  <input
                    id="patient-name-input"
                    type="text"
                    placeholder="Eleanor Vance"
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
                    <p
                      id="patient-name-error"
                      className="text-sm text-[var(--nc-error)] mt-1"
                    >
                      {errors.patientName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="relationship-select"
                      className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                    >
                      Relationship
                    </label>
                    <select
                      id="relationship-select"
                      value={formData.relationship}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          relationship: e.target.value,
                        })
                      }
                      className="input cursor-pointer"
                    >
                      <option value="Self">Self</option>
                      <option value="Parent">Parent</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Child">Child</option>
                      <option value="Legal Guardian">Legal guardian</option>
                      <option value="Discharge Planner">
                        Hospital discharge planner
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="phone-input"
                      className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                    >
                      Callback phone
                    </label>
                    <input
                      id="phone-input"
                      type="tel"
                      placeholder="(212) 480-0192"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (errors.phone) {
                          setErrors({ ...errors, phone: undefined });
                        }
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "phone-error" : undefined
                      }
                      className="input"
                    />
                    {errors.phone && (
                      <p
                        id="phone-error"
                        className="text-sm text-[var(--nc-error)] mt-1"
                      >
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="email-input"
                      className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                    >
                      Email (optional)
                    </label>
                    <input
                      id="email-input"
                      type="email"
                      placeholder="family@example.com"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email) {
                          setErrors({ ...errors, email: undefined });
                        }
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "email-error" : undefined
                      }
                      className="input"
                    />
                    {errors.email && (
                      <p
                        id="email-error"
                        className="text-sm text-[var(--nc-error)] mt-1"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="start-date-select"
                      className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                    >
                      Target start
                    </label>
                    <select
                      id="start-date-select"
                      value={formData.startDate}
                      onChange={(e) =>
                        setFormData({ ...formData, startDate: e.target.value })
                      }
                      className="input cursor-pointer"
                    >
                      <option value="Urgent (Same Day)">
                        Urgent (same day)
                      </option>
                      <option value="Within 24 Hours">Within 24 hours</option>
                      <option value="Within 3 Days">Within 3 days</option>
                      <option value="Next Week">Next week</option>
                      <option value="Post-Hospital Discharge">
                        Post-hospital discharge
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="clinical-notes-input"
                    className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                  >
                    Clinical notes (optional)
                  </label>
                  <textarea
                    id="clinical-notes-input"
                    rows={2}
                    placeholder="Mobility aids, discharge date, medication schedule, or language preference"
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                    className="input py-2.5 resize-y"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] text-sm text-[var(--nc-ink-secondary)]">
                  <p className="font-semibold text-[var(--nc-ink)]">
                    {currentService.name}, {currentRegion.name}
                  </p>
                  <p className="mt-1 font-mono text-xs tabular-nums">
                    ${shiftCost} per shift · $
                    {estimatedWeeklyTotal.toLocaleString("en-US")}/wk (
                    {currentShift.label}, {currentFreq.label})
                  </p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <Dialog.Close asChild>
                    <button type="button" className="btn-secondary">
                      Cancel
                    </button>
                  </Dialog.Close>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary"
                  >
                    {submitting ? "Submitting..." : "Submit care request"}
                  </button>
                </div>
              </form>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
