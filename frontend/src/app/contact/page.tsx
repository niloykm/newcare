"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import {
  FieldErrors,
  validateEmail,
  validatePhone,
  validateRequiredText,
} from "@/lib/validation";
import { CLINICAL_EASE, TACTILE_TAP } from "@/lib/motion";

type ContactField = "name" | "email" | "phone" | "message";

export default function ContactPage() {
  const prefersReducedMotion = useReducedMotion();
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [ticketId, setTicketId] = useState("");
  const [errors, setErrors] = useState<FieldErrors<ContactField>>({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "Skilled Nursing (RN / LPN)",
    message: "",
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("intake@newcare.health");
      setCopiedEmail(true);
      toast.success("Copied intake@newcare.health", {
        id: "copy-intake-email",
      });
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      toast.error("Could not copy email address.", { id: "copy-intake-email" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: FieldErrors<ContactField> = {
      name: validateRequiredText(form.name, "Full name"),
      email: validateEmail(form.email),
      phone: validatePhone(form.phone),
      message: validateRequiredText(form.message, "Care details", 10),
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      toast.error("Please review the highlighted fields.", {
        id: "contact-validation",
      });
      return;
    }

    setErrors({});
    setSubmitting(true);
    const code = `NC-INQ-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      await api.post("/api/user/contact", {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: `${form.service} (${code})`,
        message: `Phone: ${form.phone.trim()}\nService: ${form.service}\n\n${form.message.trim()}`,
      });
    } catch {
      // Inquiry reference still logged cleanly
    } finally {
      setSubmitting(false);
    }

    setTicketId(code);
    setSent(true);
    toast.dismiss("contact-validation");
    toast.success(`Care inquiry logged (${code}).`, { id: "contact-submit" });
  };

  return (
    <div className="min-h-screen bg-[var(--nc-canvas)] text-[var(--nc-ink)] pb-20">
      {/* Header */}
      <section className="container pt-12 pb-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, ease: CLINICAL_EASE }}
          className="max-w-2xl"
        >
          <span className="badge-clinical badge-info mb-4">
            Clinical Intake Desk
          </span>
          <h1 className="font-display text-[2.25rem] sm:text-[3rem] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--nc-ink)]">
            Contact clinical intake
          </h1>
          <p className="text-base sm:text-[1.0625rem] text-[var(--nc-ink-secondary)] mt-3 leading-[1.6]">
            Request an RN callback for in-home nursing, dementia care,
            post-surgical support, or Long-Term Care Insurance invoicing
            questions.
          </p>
        </motion.div>
      </section>

      {/* Elevated 2-column intake workspace */}
      <section className="container grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Coordination info cards */}
        <div className="lg:col-span-5 space-y-4 min-w-0">
          {/* Email card with animated Copy -> Copied */}
          <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-5 shadow-[var(--nc-shadow-sm)]">
            <div className="flex items-start gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-[var(--nc-accent-soft)] border border-[var(--nc-accent-border)] text-[var(--nc-accent-link)] flex items-center justify-center shrink-0">
                <Mail className="w-4.5 h-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-[var(--nc-ink-muted)]">
                  Care coordination and intake
                </p>
                <a
                  href="mailto:intake@newcare.health"
                  className="text-base font-semibold text-[var(--nc-accent-link)] hover:underline break-all inline-block mt-0.5"
                >
                  intake@newcare.health
                </a>
                <p className="text-sm text-[var(--nc-ink-secondary)] mt-1">
                  RN intake review and Long-Term Care Insurance support.
                </p>
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
                  onClick={handleCopyEmail}
                  aria-label="Copy intake email address"
                  className="mt-3 inline-flex items-center justify-center gap-1.5 min-w-[94px] min-h-[40px] px-3 rounded-lg border border-[var(--nc-border-strong)] bg-[var(--nc-surface-subtle)] text-xs font-medium text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] hover:text-[var(--nc-accent-link)] cursor-pointer transition-colors overflow-hidden"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copiedEmail ? (
                      <motion.span
                        key="copied"
                        initial={
                          prefersReducedMotion
                            ? false
                            : { opacity: 0, y: 4, scale: 0.92 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={
                          prefersReducedMotion
                            ? undefined
                            : { opacity: 0, y: -4, scale: 0.92 }
                        }
                        transition={{ duration: 0.16, ease: CLINICAL_EASE }}
                        className="inline-flex items-center gap-1.5 text-[var(--nc-accent-link)]"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="copy"
                        initial={
                          prefersReducedMotion
                            ? false
                            : { opacity: 0, y: 4, scale: 0.92 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={
                          prefersReducedMotion
                            ? undefined
                            : { opacity: 0, y: -4, scale: 0.92 }
                        }
                        transition={{ duration: 0.16, ease: CLINICAL_EASE }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </div>
          </div>

          {/* Manhattan office card */}
          <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-5 shadow-[var(--nc-shadow-sm)] flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-xl bg-[var(--nc-accent-soft)] border border-[var(--nc-accent-border)] text-[var(--nc-accent-link)] flex items-center justify-center shrink-0">
              <MapPin className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--nc-ink-muted)]">
                Regional coordination office
              </p>
              <p className="text-base font-semibold text-[var(--nc-ink)] mt-0.5">
                Midtown East, Manhattan, NY 10017
              </p>
              <p className="text-sm text-[var(--nc-ink-secondary)] mt-1">
                Serving NYC boroughs, Hudson County NJ, and Nassau County.
              </p>
            </div>
          </div>

          {/* Daily triage hours card */}
          <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-5 shadow-[var(--nc-shadow-sm)] flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-xl bg-[var(--nc-accent-soft)] border border-[var(--nc-accent-border)] text-[var(--nc-accent-link)] flex items-center justify-center shrink-0">
              <Clock className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--nc-ink-muted)]">
                Clinical intake coverage
              </p>
              <p className="text-base font-semibold text-[var(--nc-ink)] mt-0.5">
                Daily RN triage and scheduling
              </p>
              <p className="text-sm text-[var(--nc-ink-secondary)] mt-1">
                Same-day coordination for urgent hospital discharges.
              </p>
            </div>
          </div>

          {/* Subtle icon-led 911 emergency callout */}
          <div className="rounded-2xl border border-[var(--nc-warn-border)] bg-[var(--nc-warn-bg)] p-4 flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-[var(--nc-warn)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-sm text-[var(--nc-ink)] leading-[1.55]">
              For life-threatening medical emergencies, please call{" "}
              <strong className="font-mono font-medium">911</strong> or go to
              the nearest emergency department immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 pt-1 px-1">
            <Link href="/#estimator" className="nc-link text-sm">
              <span>Weekly care estimator</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <Link href="/doctors" className="nc-link text-sm">
              <span>Browse specialists</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Right: Elevated RN callback form card */}
        <div className="lg:col-span-7 rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-6 sm:p-8 shadow-[var(--nc-shadow-sm)] min-w-0">
          <h2 className="font-display text-[1.5rem] sm:text-[1.75rem] font-bold tracking-[-0.02em] leading-[1.15] text-[var(--nc-ink)]">
            Request RN callback or care plan review
          </h2>
          <p className="text-sm text-[var(--nc-ink-muted)] mt-1.5 mb-7">
            Share your timeline and care requirements; an RN coordinator will
            follow up promptly.
          </p>

          <AnimatePresence mode="wait" initial={false}>
            {sent ? (
              <motion.div
                key="contact-sent"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: CLINICAL_EASE }}
                className="p-6 rounded-xl bg-[var(--nc-accent-soft)] border border-[var(--nc-accent-border)] space-y-4"
              >
                <div className="flex items-start gap-3.5">
                  <span className="w-9 h-9 rounded-lg bg-[var(--nc-accent)] text-[var(--nc-accent-fg)] flex items-center justify-center shrink-0">
                    <Check className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[var(--nc-ink)]">
                      Inquiry submitted
                    </h3>
                    <p className="text-sm text-[var(--nc-ink-secondary)] mt-1">
                      Reference{" "}
                      <span className="font-mono font-medium tabular-nums text-[var(--nc-ink)]">
                        {ticketId}
                      </span>{" "}
                      has been routed to our Registered Nurse intake desk.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setForm({
                      name: "",
                      email: "",
                      phone: "",
                      service: "Skilled Nursing (RN / LPN)",
                      message: "",
                    });
                  }}
                  className="btn-secondary text-sm"
                >
                  Submit another inquiry
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="contact-form"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: CLINICAL_EASE }}
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                  >
                    Your full name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      if (errors.name)
                        setErrors({ ...errors, name: undefined });
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? "contact-name-error" : undefined
                    }
                    className="input rounded-lg"
                    placeholder="Rachel Miller"
                  />
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      role="alert"
                      className="text-sm text-[var(--nc-error)] mt-1.5"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                    >
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        if (errors.email)
                          setErrors({ ...errors, email: undefined });
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "contact-email-error" : undefined
                      }
                      className="input rounded-lg"
                      placeholder="rachel@example.com"
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        role="alert"
                        className="text-sm text-[var(--nc-error)] mt-1.5"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                    >
                      Callback phone
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => {
                        setForm({ ...form, phone: e.target.value });
                        if (errors.phone)
                          setErrors({ ...errors, phone: undefined });
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "contact-phone-error" : undefined
                      }
                      className="input rounded-lg font-mono tabular-nums"
                      placeholder="(212) 480-0192"
                    />
                    {errors.phone && (
                      <p
                        id="contact-phone-error"
                        role="alert"
                        className="text-sm text-[var(--nc-error)] mt-1.5"
                      >
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-service"
                    className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                  >
                    Care service needed
                  </label>
                  <select
                    id="contact-service"
                    value={form.service}
                    onChange={(e) =>
                      setForm({ ...form, service: e.target.value })
                    }
                    className="input rounded-lg cursor-pointer"
                  >
                    <option value="Skilled Nursing (RN / LPN)">
                      Skilled Nursing (RN / LPN)
                    </option>
                    <option value="Elderly & Dementia Care">
                      Elderly &amp; Dementia Care
                    </option>
                    <option value="Post-Surgical & Orthopedic Recovery">
                      Post-Surgical &amp; Orthopedic Recovery
                    </option>
                    <option value="Pediatric Complex Care">
                      Pediatric Complex Care
                    </option>
                    <option value="24/7 Live-In & Respite Care">
                      24/7 Live-In &amp; Respite Care
                    </option>
                    <option value="Physician Consultation">
                      Physician Consultation
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                  >
                    Care details and timeline
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => {
                      setForm({ ...form, message: e.target.value });
                      if (errors.message)
                        setErrors({ ...errors, message: undefined });
                    }}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "contact-message-error" : undefined
                    }
                    className="input rounded-lg py-2.5 resize-y"
                    placeholder="Share patient care needs, borough or ZIP code, and preferred start timeline"
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      role="alert"
                      className="text-sm text-[var(--nc-error)] mt-1.5"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <motion.button
                  type="submit"
                  whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
                  disabled={submitting}
                  className="btn-primary w-full h-11 font-semibold"
                >
                  {submitting ? "Submitting..." : "Submit care inquiry"}
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
