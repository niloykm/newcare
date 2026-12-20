"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  Calendar,
  CheckCircle2,
  Edit,
  Search,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import toast from "react-hot-toast";
import { useStore, AppointmentStatus } from "@/store/useStore";
import { SHARED_PILL_SPRING } from "@/lib/motion";

export default function AdminDashboardView() {
  const prefersReducedMotion = useReducedMotion();
  const {
    doctors,
    appointments,
    updateAppointmentStatus,
    toggleDoctorVerification,
    toggleDoctorAvailability,
    updateDoctorFee,
  } = useStore();

  const [editingFeeDocId, setEditingFeeDocId] = useState<string | null>(null);
  const [feeInput, setFeeInput] = useState<number>(50);
  const [appointmentFilter, setAppointmentFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const totalRevenue = appointments
    .filter((a) => a.status !== "Cancelled")
    .reduce((sum, a) => sum + (a.amount || 0), 0);

  const totalConfirmed = appointments.filter(
    (a) => a.status === "Confirmed"
  ).length;
  const totalCompleted = appointments.filter(
    (a) => a.status === "Completed"
  ).length;
  const verifiedCount = doctors.filter((d) => d.verified).length;

  const filteredAppointments = appointments.filter((a) => {
    if (appointmentFilter !== "All" && a.status !== appointmentFilter)
      return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        a.patientName.toLowerCase().includes(q) ||
        a.doctorName.toLowerCase().includes(q) ||
        a.bookingId.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSaveFee = (docId: string) => {
    const validFee = Math.max(15, Number(feeInput) || 50);
    updateDoctorFee(docId, validFee);
    toast.success(`Consultation fee updated to $${validFee}.`);
    setEditingFeeDocId(null);
  };

  const kpis = [
    {
      label: "Booked revenue",
      value: `$${totalRevenue.toLocaleString("en-US")}`,
      icon: Wallet,
    },
    {
      label: "Active appointments",
      value: totalConfirmed,
      icon: Calendar,
    },
    {
      label: "Completed visits",
      value: totalCompleted,
      icon: CheckCircle2,
    },
    {
      label: "Active specialists",
      value: doctors.length,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Elevated Header */}
      <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-5 sm:p-6 shadow-[var(--nc-shadow-sm)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[1.5rem] sm:text-[1.75rem] font-bold tracking-[-0.02em] leading-[1.12] text-[var(--nc-ink)]">
            Operations and practitioner governance
          </h2>
          <p className="text-sm text-[var(--nc-ink-muted)] mt-1">
            Clinic administration, NY license credentialing, and appointment
            ledger.
          </p>
        </div>
        <span className="badge-clinical badge-info self-start sm:self-auto shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="font-mono tabular-nums">
            {verifiedCount} / {doctors.length}
          </span>
          <span>NY board verified</span>
        </span>
      </div>

      {/* Compact 4-metric KPI card strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-5 shadow-[var(--nc-shadow-sm)] flex flex-col gap-3 min-w-0"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-[var(--nc-ink-muted)] leading-snug">
                  {kpi.label}
                </span>
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[var(--nc-accent-soft)] border border-[var(--nc-accent-border)] text-[var(--nc-accent-link)] flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                </span>
              </div>
              <p className="font-mono text-2xl sm:text-[1.875rem] font-medium leading-none text-[var(--nc-ink)] tabular-nums">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Practitioner Registry */}
      <section className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] shadow-[var(--nc-shadow-sm)] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[var(--nc-border)]">
          <h3 className="font-display text-[1.25rem] sm:text-[1.375rem] font-bold tracking-[-0.02em] text-[var(--nc-ink)]">
            Practitioner credentialing and fees
          </h3>
          <p className="text-sm text-[var(--nc-ink-muted)] mt-1">
            Manage NY license verification status, consultation rates, and daily
            availability.
          </p>
        </div>

        {/* Mobile Practitioner List */}
        <div className="md:hidden divide-y divide-[var(--nc-border)] px-5">
          {doctors.map((doc) => (
            <div key={doc.id} className="py-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] dark:ring-1 dark:ring-white/15 shrink-0">
                    <Image
                      src={doc.avatarUrl || doc.image}
                      alt={doc.name}
                      fill
                      loading="eager"
                      sizes="48px"
                      className="object-cover object-top dark:brightness-[0.95]"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[var(--nc-ink)] truncate">
                      {doc.name}
                    </p>
                    <p className="text-xs text-[var(--nc-ink-muted)] truncate">
                      {doc.specialty} · {doc.degree}
                    </p>
                  </div>
                </div>

                {editingFeeDocId === doc.id ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      min={15}
                      aria-label={`Consultation fee for ${doc.name}`}
                      value={feeInput}
                      onChange={(e) => setFeeInput(Number(e.target.value))}
                      className="w-16 min-h-[44px] px-2 rounded-lg text-xs border border-[var(--nc-border-strong)] bg-[var(--nc-surface)] text-[var(--nc-ink)] font-mono tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveFee(doc.id)}
                      className="min-h-[44px] px-3 rounded-lg bg-[var(--nc-accent)] text-[var(--nc-accent-fg)] text-xs font-medium cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingFeeDocId(doc.id);
                      setFeeInput(doc.consultationFee);
                    }}
                    aria-label={`Edit fee for ${doc.name}`}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-lg border border-[var(--nc-border-strong)] bg-[var(--nc-surface)] text-xs font-mono font-medium text-[var(--nc-ink)] tabular-nums shrink-0 cursor-pointer hover:border-[var(--nc-accent-border)]"
                  >
                    <span>${doc.consultationFee}</span>
                    <Edit
                      className="w-3.5 h-3.5 text-[var(--nc-ink-muted)]"
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    toggleDoctorVerification(doc.id);
                    toast.success(`Updated verification for ${doc.name}.`);
                  }}
                  className={`min-h-[44px] px-3 badge-clinical cursor-pointer ${
                    doc.verified ? "badge-info" : "badge-neutral"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {doc.verified ? "NY license verified" : "Pending review"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleDoctorAvailability(doc.id);
                    toast.success(`Updated availability for ${doc.name}.`);
                  }}
                  className={`min-h-[44px] px-3 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                    doc.isAvailableToday
                      ? "bg-[var(--nc-accent-soft)] border-[var(--nc-accent-border)] text-[var(--nc-accent-link)]"
                      : "bg-[var(--nc-surface-subtle)] border-[var(--nc-border-strong)] text-[var(--nc-ink-muted)]"
                  }`}
                >
                  {doc.isAvailableToday ? "Accepting" : "Offline"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Practitioner Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[var(--nc-surface-subtle)]/70 border-b border-[var(--nc-border)] text-[var(--nc-ink-muted)] text-xs font-medium">
                <th className="py-3 pl-6 pr-4">Practitioner</th>
                <th className="py-3 px-4">Specialty and credentials</th>
                <th className="py-3 px-4">Fee</th>
                <th className="py-3 px-4">License status</th>
                <th className="py-3 pl-4 pr-6 text-right">Availability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--nc-border)]">
              {doctors.map((doc) => (
                <tr
                  key={doc.id}
                  className="hover:bg-[var(--nc-surface-subtle)]/40 transition-colors"
                >
                  <td className="py-4 pl-6 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] dark:ring-1 dark:ring-white/15 shrink-0">
                        <Image
                          src={doc.avatarUrl || doc.image}
                          alt={doc.name}
                          fill
                          loading="eager"
                          sizes="40px"
                          className="object-cover object-top dark:brightness-[0.95]"
                          unoptimized
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--nc-ink)] truncate">
                          {doc.name}
                        </p>
                        <p className="text-xs text-[var(--nc-ink-muted)] truncate">
                          {doc.hospitalName}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <p className="text-[var(--nc-ink)]">{doc.specialty}</p>
                    <p className="text-xs text-[var(--nc-ink-muted)]">
                      {doc.degree}
                    </p>
                  </td>
                  <td className="py-4 px-4">
                    {editingFeeDocId === doc.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={15}
                          aria-label={`Consultation fee for ${doc.name}`}
                          value={feeInput}
                          onChange={(e) => setFeeInput(Number(e.target.value))}
                          className="w-16 h-9 px-2 rounded-lg text-xs border border-[var(--nc-border-strong)] bg-[var(--nc-surface)] text-[var(--nc-ink)] font-mono tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveFee(doc.id)}
                          className="min-h-[36px] px-3 rounded-lg bg-[var(--nc-accent)] text-[var(--nc-accent-fg)] text-xs font-medium cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-medium text-[var(--nc-ink)] tabular-nums">
                          ${doc.consultationFee}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFeeDocId(doc.id);
                            setFeeInput(doc.consultationFee);
                          }}
                          aria-label={`Edit fee for ${doc.name}`}
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--nc-ink-muted)] hover:text-[var(--nc-ink)] hover:bg-[var(--nc-surface-subtle)] cursor-pointer transition-colors"
                        >
                          <Edit className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    <button
                      type="button"
                      onClick={() => {
                        toggleDoctorVerification(doc.id);
                        toast.success(`Updated verification for ${doc.name}.`);
                      }}
                      className={`min-h-[36px] px-3 badge-clinical cursor-pointer ${
                        doc.verified ? "badge-info" : "badge-neutral"
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {doc.verified ? "NY license verified" : "Pending review"}
                      </span>
                    </button>
                  </td>
                  <td className="py-4 pl-4 pr-6 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        toggleDoctorAvailability(doc.id);
                        toast.success(`Updated availability for ${doc.name}.`);
                      }}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                        doc.isAvailableToday
                          ? "bg-[var(--nc-accent-soft)] border-[var(--nc-accent-border)] text-[var(--nc-accent-link)]"
                          : "bg-[var(--nc-surface-subtle)] border-[var(--nc-border-strong)] text-[var(--nc-ink-muted)]"
                      }`}
                    >
                      {doc.isAvailableToday ? "Accepting" : "Offline"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Master Appointments Ledger */}
      <section className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] shadow-[var(--nc-shadow-sm)] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[var(--nc-border)] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-[1.25rem] sm:text-[1.375rem] font-bold tracking-[-0.02em] text-[var(--nc-ink)]">
              Appointments ledger
            </h3>
            <p className="text-sm text-[var(--nc-ink-muted)] mt-1">
              Search records or adjust appointment statuses across the network.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[var(--nc-ink-muted)] absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Search patient, doctor, ID"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search appointments ledger"
                className="input pl-10 w-60 text-sm rounded-lg"
              />
            </div>

            <div
              role="tablist"
              aria-label="Filter appointments by status"
              className="inline-flex items-center p-1 rounded-xl bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] overflow-x-auto max-w-full"
            >
              {(["All", "Confirmed", "Completed", "Cancelled"] as const).map(
                (status) => {
                  const active = appointmentFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setAppointmentFilter(status)}
                      className={`relative min-h-[38px] px-3 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors z-10 ${
                        active
                          ? "text-[var(--nc-accent-fg)]"
                          : "text-[var(--nc-ink-secondary)] hover:text-[var(--nc-ink)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="admin-status-filter"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : SHARED_PILL_SPRING
                          }
                          className="absolute inset-0 rounded-lg bg-[var(--nc-accent)] shadow-[var(--nc-shadow-sm)] -z-10"
                          aria-hidden="true"
                        />
                      )}
                      {status}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </div>

        {/* Mobile Appointments Ledger */}
        <div className="md:hidden divide-y divide-[var(--nc-border)] px-5">
          {filteredAppointments.length === 0 ? (
            <p className="py-8 text-sm text-[var(--nc-ink-muted)]">
              No appointments match your search or status filter.
            </p>
          ) : (
            filteredAppointments.map((appt) => (
              <div key={appt.id} className="py-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-[var(--nc-accent-link)] tabular-nums">
                    {appt.bookingId}
                  </span>
                  <span className="font-mono text-xs font-medium text-[var(--nc-ink)] tabular-nums">
                    ${appt.amount}
                  </span>
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-[var(--nc-ink)]">
                    {appt.patientName}
                  </p>
                  <p className="text-sm text-[var(--nc-ink-muted)]">
                    {appt.doctorName} ({appt.doctorSpecialty})
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="font-mono text-xs text-[var(--nc-ink-secondary)] tabular-nums">
                    {appt.slotDate}, {appt.slotTime}
                  </span>
                  <select
                    aria-label={`Status for ${appt.bookingId}`}
                    value={appt.status}
                    onChange={(e) => {
                      updateAppointmentStatus(
                        appt.id,
                        e.target.value as AppointmentStatus
                      );
                      toast.success(
                        `Updated ${appt.bookingId} to ${e.target.value}.`
                      );
                    }}
                    className="input rounded-lg w-auto min-h-[44px] text-xs cursor-pointer"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Appointments Ledger Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[var(--nc-surface-subtle)]/70 border-b border-[var(--nc-border)] text-[var(--nc-ink-muted)] text-xs font-medium">
                <th className="py-3 pl-6 pr-4">Booking ID</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Physician</th>
                <th className="py-3 px-4">Schedule</th>
                <th className="py-3 px-4">Fee</th>
                <th className="py-3 pl-4 pr-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--nc-border)]">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 px-6 text-[var(--nc-ink-muted)] text-sm"
                  >
                    No appointments match your search or status filter.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((appt) => (
                  <tr
                    key={appt.id}
                    className="hover:bg-[var(--nc-surface-subtle)]/40 transition-colors"
                  >
                    <td className="py-4 pl-6 pr-4 font-mono text-xs text-[var(--nc-ink)] tabular-nums">
                      {appt.bookingId}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-[var(--nc-ink)]">
                        {appt.patientName}
                      </p>
                      <p className="text-xs text-[var(--nc-ink-muted)]">
                        {appt.patientEmail}
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-medium text-[var(--nc-ink)]">
                        {appt.doctorName}
                      </p>
                      <p className="text-xs text-[var(--nc-ink-muted)]">
                        {appt.doctorSpecialty}
                      </p>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[var(--nc-ink-secondary)] tabular-nums">
                      {appt.slotDate}, {appt.slotTime}
                    </td>
                    <td className="py-4 px-4 font-mono font-medium text-[var(--nc-ink)] tabular-nums">
                      ${appt.amount}
                    </td>
                    <td className="py-4 pl-4 pr-6 text-right">
                      <select
                        aria-label={`Status for ${appt.bookingId}`}
                        value={appt.status}
                        onChange={(e) => {
                          updateAppointmentStatus(
                            appt.id,
                            e.target.value as AppointmentStatus
                          );
                          toast.success(
                            `Updated ${appt.bookingId} to ${e.target.value}.`
                          );
                        }}
                        className="input rounded-lg w-auto min-w-[126px] min-h-[38px] py-1.5 text-xs cursor-pointer"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
