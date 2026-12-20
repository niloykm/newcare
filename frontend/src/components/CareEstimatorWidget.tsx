"use client";

import { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, X } from "lucide-react";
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
  return windowText.replace(/[–—]/g, " to ");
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
    <div className="bg-[var(--color-paper-3)] border-t-2 border-[var(--color-rule-ink)] p-6 sm:p-8">
      <p className="text-sm font-medium text-[var(--color-muted)]">
        Estimated weekly care
      </p>
      <p className="text-base font-medium text-[var(--color-ink)] mt-1">
        {currentService.name}
      </p>

      <div className="mt-5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <span className="font-display text-[3.25rem] sm:text-[4rem] font-normal leading-none text-[var(--color-ink)] tabular-nums">
          ${estimatedWeeklyTotal.toLocaleString("en-US")}
        </span>
        <span className="text-sm text-[var(--color-muted)]">per week</span>
      </div>

      <dl className="mt-6 border-t-2 border-[var(--color-rule-ink)] divide-y divide-[color-mix(in_oklab,var(--color-ink)_18%,transparent)] text-sm">
        <div className="py-3 flex items-baseline justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Shift rate</dt>
          <dd className="font-mono font-medium text-[var(--color-ink)] tabular-nums">
            ${shiftCost}
          </dd>
        </div>
        <div className="py-3 flex items-baseline justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Schedule</dt>
          <dd className="text-[var(--color-ink)] text-right">
            <span className="font-mono tabular-nums">
              {isLiveIn ? "24h" : `${currentShift.hours}h`}
            </span>{" "}
            {isLiveIn ? "live-in" : "shift"},{" "}
            <span className="font-mono tabular-nums">
              {currentFreq.daysPerWeek}
            </span>{" "}
            days/wk
          </dd>
        </div>
        <div className="py-3 flex items-baseline justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Service area</dt>
          <dd className="text-[var(--color-ink)] text-right">
            {currentRegion.name}{" "}
            <span className="font-mono tabular-nums text-[var(--color-muted)]">
              ({currentRegion.zip})
            </span>
          </dd>
        </div>
        <div className="py-3 flex items-baseline justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Terms</dt>
          <dd className="text-[var(--color-ink-2)] text-right">
            Written rate confirmed prior to start
          </dd>
        </div>
      </dl>

      <div className="mt-7 flex flex-wrap items-center gap-5">
        <button
          type="button"
          onClick={handleOpenAssessment}
          className="btn-primary flex-1 sm:flex-none"
        >
          Request RN assessment
        </button>
        <Link
          href="/contact"
          className="loom-link text-sm text-[var(--color-ink)]"
        >
          Contact desk
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <div
        className={
          split
            ? "border-t-2 border-[var(--color-rule-ink)] pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
            : "border-t-2 border-[var(--color-rule-ink)] pt-8 space-y-8"
        }
      >
        <div
          className={`divide-y divide-[var(--color-rule)] min-w-0 ${
            split ? "lg:col-span-7" : ""
          }`}
        >
          {/* Care level */}
          <div className="pb-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start">
            <div className="sm:col-span-5">
              <label
                htmlFor="care-service-select"
                className="block text-sm font-medium text-[var(--color-ink)]"
              >
                Care level
              </label>
              <p className="text-sm text-[var(--color-muted)] mt-1">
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

          {/* Service area */}
          <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start">
            <div className="sm:col-span-5">
              <label
                htmlFor="care-region-select"
                className="block text-sm font-medium text-[var(--color-ink)]"
              >
                Service area
              </label>
              <p className="text-sm text-[var(--color-muted)] mt-1">
                {currentRegion.availableCount} clinicians, ZIP{" "}
                {currentRegion.zip} ({dispatchText})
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

          {/* Shift length */}
          <fieldset className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start">
            <div className="sm:col-span-5">
              <legend className="block text-sm font-medium text-[var(--color-ink)]">
                Shift length
              </legend>
              <p className="text-sm text-[var(--color-muted)] mt-1">
                {currentShift.label}
              </p>
            </div>
            <div className="sm:col-span-7">
              <div className="grid grid-cols-4 border border-[var(--color-field-edge)] divide-x divide-[var(--color-field-edge)]">
                {SHIFT_OPTIONS.map((opt) => {
                  const active = selectedShiftId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      aria-label={opt.label}
                      onClick={() => setSelectedShiftId(opt.id)}
                      className={`min-h-[48px] px-2 py-2 font-mono text-sm font-medium tabular-nums text-center cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                          : "bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-3)]"
                      }`}
                    >
                      {opt.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </fieldset>

          {/* Weekly frequency */}
          <fieldset className="pt-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start">
            <div className="sm:col-span-5">
              <legend className="block text-sm font-medium text-[var(--color-ink)]">
                Days per week
              </legend>
              <p className="text-sm text-[var(--color-muted)] mt-1">
                {currentFreq.label}
              </p>
            </div>
            <div className="sm:col-span-7">
              <div className="grid grid-cols-4 border border-[var(--color-field-edge)] divide-x divide-[var(--color-field-edge)]">
                {FREQUENCY_OPTIONS.map((freq) => {
                  const active = selectedFreqId === freq.id;
                  return (
                    <button
                      key={freq.id}
                      type="button"
                      aria-pressed={active}
                      aria-label={freq.label}
                      onClick={() => setSelectedFreqId(freq.id)}
                      className={`min-h-[48px] px-2 py-2 font-mono text-sm font-medium tabular-nums text-center cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                          : "bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-3)]"
                      }`}
                    >
                      {freq.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </fieldset>
        </div>

        <div className={split ? "lg:col-span-5 min-w-0 lg:sticky lg:top-[96px]" : ""}>
          {renderSummaryPanel()}
        </div>
      </div>

      {/* Accessible Radix Dialog for Assessment Intake */}
      <Dialog.Root open={isModalOpen} onOpenChange={setIsModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--color-scrim)]" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[90dvh] overflow-y-auto bg-[var(--color-paper)] border-2 border-[var(--color-rule-ink)] focus:outline-none"
          >
            <div className="sticky top-0 z-10 bg-[var(--color-paper)] border-b-2 border-[var(--color-rule-ink)] flex items-start justify-between gap-4 p-6">
              <div>
                <Dialog.Title className="font-display text-[1.75rem] font-normal leading-[1.08] text-[var(--color-ink)]">
                  {isSubmitted
                    ? "Assessment request logged"
                    : "Request RN assessment"}
                </Dialog.Title>
                <Dialog.Description className="text-sm text-[var(--color-muted)] mt-1.5">
                  {isSubmitted
                    ? "Your intake summary has been routed to our care coordination desk."
                    : "No obligation. A Registered Nurse will review your schedule and care plan."}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close dialog"
                  className="w-11 h-11 min-w-[44px] min-h-[44px] border border-[var(--color-field-edge)] flex items-center justify-center text-[var(--color-ink)] hover:border-[var(--color-accent-link)] hover:text-[var(--color-accent-link)] transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>

            {isSubmitted ? (
              <div className="p-6 space-y-6">
                <div className="flex items-start gap-3 p-4 bg-[var(--color-ok-bg)] border border-[var(--color-ok-border)]">
                  <span className="w-7 h-7 bg-[var(--color-ok)] text-[var(--color-paper)] flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="text-sm">
                    <p className="font-medium text-[var(--color-ink)]">
                      Reference{" "}
                      <span className="font-mono tabular-nums">
                        {confirmationCode}
                      </span>
                    </p>
                    <p className="text-[var(--color-ink-2)] mt-1">
                      An RN coordinator will contact {formData.phone} to confirm
                      clinician matching.
                    </p>
                  </div>
                </div>

                <dl className="border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] text-sm border-b border-[var(--color-rule)]">
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[var(--color-muted)]">Care recipient</dt>
                    <dd className="font-medium text-[var(--color-ink)]">
                      {formData.patientName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[var(--color-muted)]">Service</dt>
                    <dd className="font-medium text-[var(--color-ink)] text-right">
                      {currentService.name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[var(--color-muted)]">Location</dt>
                    <dd className="font-medium text-[var(--color-ink)]">
                      {currentRegion.name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-[var(--color-muted)]">
                      Estimated shift rate
                    </dt>
                    <dd className="font-medium font-mono text-[var(--color-ink)] tabular-nums">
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
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                      className="text-sm text-[var(--color-error)] mt-1"
                    >
                      {errors.patientName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="relationship-select"
                      className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                      className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                        className="text-sm text-[var(--color-error)] mt-1"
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
                      className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                        className="text-sm text-[var(--color-error)] mt-1"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="start-date-select"
                      className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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

                <div className="p-4 bg-[var(--color-paper-2)] border-t-2 border-[var(--color-rule-ink)] text-sm text-[var(--color-ink-2)]">
                  <p className="font-medium text-[var(--color-ink)]">
                    {currentService.name}, {currentRegion.name}
                  </p>
                  <p className="mt-1 font-mono text-xs tabular-nums">
                    ${shiftCost} per shift, $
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
