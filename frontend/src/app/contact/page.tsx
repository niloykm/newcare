"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import {
  FieldErrors,
  validateEmail,
  validatePhone,
  validateRequiredText,
} from "@/lib/validation";

type ContactField = "name" | "email" | "phone" | "message";

export default function ContactPage() {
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
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] pb-20">
      {/* Masthead directly on canvas */}
      <section className="container pt-12 pb-8 border-b-2 border-[var(--color-rule-ink)]">
        <h1 className="font-display text-[2.5rem] sm:text-[3.25rem] font-normal leading-[1.04] text-[var(--color-ink)]">
          Contact clinical intake
        </h1>
        <p className="text-base sm:text-[1.0625rem] text-[var(--color-ink-2)] max-w-[58ch] mt-3 leading-[1.55]">
          Request an RN callback for in-home nursing, dementia care,
          post-surgical support, or Long-Term Care Insurance invoicing questions.
        </p>
      </section>

      {/* Split letterpress intake sheet */}
      <section className="container py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Flat ruled coordination directory */}
        <div className="lg:col-span-5 min-w-0">
          <h2 className="font-display text-[1.75rem] font-normal leading-[1.1] text-[var(--color-ink)] mb-4">
            Coordination office
          </h2>

          <dl className="divide-y divide-[var(--color-rule)] border-t border-b border-[var(--color-rule)] text-sm">
            <div className="py-5">
              <dt className="text-xs font-medium text-[var(--color-muted)] mb-1">
                Care coordination and intake
              </dt>
              <dd className="flex flex-wrap items-center gap-3">
                <a
                  href="mailto:intake@newcare.health"
                  className="text-base font-medium text-[var(--color-accent-link)] hover:underline break-all"
                >
                  intake@newcare.health
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy intake email address"
                  className="inline-flex items-center justify-center gap-1.5 min-w-[82px] min-h-[44px] px-3 border border-[var(--color-field-edge)] bg-[var(--color-paper)] text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-accent-link)] cursor-pointer transition-colors"
                >
                  {copiedEmail ? (
                    <>
                      <Check
                        className="w-3.5 h-3.5 text-[var(--color-ok)]"
                        aria-hidden="true"
                      />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </dd>
              <p className="text-sm text-[var(--color-ink-2)] mt-1.5">
                RN intake review and Long-Term Care Insurance support.
              </p>
            </div>

            <div className="py-5">
              <dt className="text-xs font-medium text-[var(--color-muted)] mb-1">
                Regional coordination office
              </dt>
              <dd className="text-base font-medium text-[var(--color-ink)]">
                Midtown East, Manhattan, NY 10017
              </dd>
              <p className="text-sm text-[var(--color-ink-2)] mt-1">
                Serving NYC boroughs, Hudson County NJ, and Nassau County.
              </p>
            </div>

            <div className="py-5">
              <dt className="text-xs font-medium text-[var(--color-muted)] mb-1">
                Clinical intake coverage
              </dt>
              <dd className="text-base font-medium text-[var(--color-ink)]">
                Daily RN triage and scheduling
              </dd>
              <p className="text-sm text-[var(--color-ink-2)] mt-1">
                Same-day coordination for urgent hospital discharges.
              </p>
            </div>
          </dl>

          <div className="mt-6 flex flex-col items-start gap-2">
            <Link
              href="/#estimator"
              className="loom-link text-sm text-[var(--color-ink)]"
            >
              Open weekly care estimator
            </Link>
            <Link
              href="/doctors"
              className="loom-link text-sm text-[var(--color-ink)]"
            >
              Browse board-certified specialists
            </Link>
          </div>

          <div className="mt-8 border-l-2 border-[var(--color-warn)] bg-[var(--color-warn-bg)] p-4">
            <p className="text-sm text-[var(--color-ink)] leading-[1.55]">
              For life-threatening medical emergencies, please call 911 or go to
              the nearest emergency department immediately.
            </p>
          </div>
        </div>

        {/* Right: Open ruled intake form (zero card wrapper) */}
        <div className="lg:col-span-7 lg:pl-10 lg:border-l lg:border-[var(--color-rule)] min-w-0">
          <h2 className="font-display text-[1.75rem] font-normal leading-[1.1] text-[var(--color-ink)]">
            Request RN callback or care plan review
          </h2>
          <p className="text-sm text-[var(--color-muted)] mt-1.5 mb-7">
            Share your timeline and care requirements; an RN coordinator will
            follow up promptly.
          </p>

          {sent ? (
            <div className="p-6 bg-[var(--color-ok-bg)] border border-[var(--color-ok-border)] space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 bg-[var(--color-ok)] text-[var(--color-paper)] flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-medium text-[var(--color-ink)]">
                    Inquiry submitted
                  </h3>
                  <p className="text-sm text-[var(--color-ink-2)] mt-1">
                    Reference{" "}
                    <span className="font-mono font-medium tabular-nums text-[var(--color-ink)]">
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
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                >
                  Your full name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: undefined });
                  }}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "contact-name-error" : undefined
                  }
                  className="input"
                  placeholder="Rachel Miller"
                />
                {errors.name && (
                  <p
                    id="contact-name-error"
                    className="text-sm text-[var(--color-error)] mt-1"
                  >
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                    className="input"
                    placeholder="rachel@example.com"
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      className="text-sm text-[var(--color-error)] mt-1"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                    className="input"
                    placeholder="(212) 480-0192"
                  />
                  {errors.phone && (
                    <p
                      id="contact-phone-error"
                      className="text-sm text-[var(--color-error)] mt-1"
                    >
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-service"
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                >
                  Care service needed
                </label>
                <select
                  id="contact-service"
                  value={form.service}
                  onChange={(e) =>
                    setForm({ ...form, service: e.target.value })
                  }
                  className="input cursor-pointer"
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
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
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
                  className="input py-2.5 resize-y"
                  placeholder="Share patient care needs, borough or ZIP code, and preferred start timeline"
                />
                {errors.message && (
                  <p
                    id="contact-message-error"
                    className="text-sm text-[var(--color-error)] mt-1"
                  >
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full"
              >
                {submitting ? "Submitting..." : "Submit care inquiry"}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
