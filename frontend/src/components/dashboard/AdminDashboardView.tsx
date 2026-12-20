"use client";

import { useState } from "react";
import Image from "next/image";
import { ShieldCheck, Search, Edit } from "lucide-react";
import toast from "react-hot-toast";
import { useStore, AppointmentStatus } from "@/store/useStore";

export default function AdminDashboardView() {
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

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[1.75rem] font-normal leading-[1.08] text-[var(--color-ink)]">
            Operations and practitioner governance
          </h2>
          <p className="text-sm text-[var(--color-muted)] mt-1">
            Clinic administration, NY license credentialing, and appointment ledger.
          </p>
        </div>
        <span className="badge-clinical badge-verified self-start sm:self-auto">
          <span className="font-mono tabular-nums">
            {verifiedCount} / {doctors.length}
          </span>
          <span>NY board verified</span>
        </span>
      </div>

      {/* Real Store KPIs */}
      <div className="border-t-2 border-[var(--color-rule-ink)] border-b border-[var(--color-rule)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-rule)]">
        {[
          {
            label: "Booked revenue",
            value: `$${totalRevenue.toLocaleString("en-US")}`,
          },
          { label: "Active appointments", value: totalConfirmed },
          { label: "Completed visits", value: totalCompleted },
          { label: "Active specialists", value: doctors.length },
        ].map((kpi) => (
          <div key={kpi.label} className="py-5 px-4 first:lg:pl-0 last:lg:pr-0">
            <span className="text-sm text-[var(--color-muted)] block mb-1.5">
              {kpi.label}
            </span>
            <p className="font-display text-[2.25rem] sm:text-[2.75rem] leading-none text-[var(--color-ink)] tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Practitioner Registry */}
      <section>
        <div className="mb-4">
          <h3 className="font-display text-[1.75rem] font-normal text-[var(--color-ink)]">
            Practitioner credentialing and fees
          </h3>
          <p className="text-sm text-[var(--color-muted)] mt-1">
            Manage NY license verification status, consultation rates, and daily availability.
          </p>
        </div>

        {/* Mobile Practitioner List */}
        <div className="md:hidden border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
          {doctors.map((doc) => (
            <div key={doc.id} className="py-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="loom-photo relative w-11 h-11 overflow-hidden bg-[var(--color-paper-2)] shrink-0">
                    <Image
                      src={doc.avatarUrl || doc.image}
                      alt={doc.name}
                      fill
                      loading="eager"
                      sizes="44px"
                      className="object-cover object-top"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-[var(--color-ink)] truncate">
                      {doc.name}
                    </p>
                    <p className="text-xs text-[var(--color-muted)] truncate">
                      {doc.specialty}, {doc.degree}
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
                      className="w-16 min-h-[44px] px-2 text-xs border border-[var(--color-field-edge)] bg-[var(--color-paper)] text-[var(--color-ink)] font-mono tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveFee(doc.id)}
                      className="min-h-[44px] px-3 bg-[var(--color-accent)] text-[var(--color-accent-ink)] text-xs font-medium cursor-pointer"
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
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3 border border-[var(--color-field-edge)] bg-[var(--color-paper)] text-xs font-mono font-medium text-[var(--color-ink)] tabular-nums shrink-0 cursor-pointer"
                  >
                    <span>${doc.consultationFee}</span>
                    <Edit
                      className="w-3.5 h-3.5 text-[var(--color-muted)]"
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
                    doc.verified ? "badge-verified" : "badge-neutral"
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
                  className={`min-h-[44px] px-3 text-xs font-medium border cursor-pointer ${
                    doc.isAvailableToday
                      ? "bg-[var(--color-ok-bg)] border-[var(--color-ok-border)] text-[var(--color-ok)]"
                      : "bg-[var(--color-paper-2)] border-[var(--color-field-edge)] text-[var(--color-muted)]"
                  }`}
                >
                  {doc.isAvailableToday ? "Accepting" : "Offline"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Practitioner Table */}
        <div className="hidden md:block overflow-x-auto border-t-2 border-[var(--color-rule-ink)]">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-rule-ink)] text-[var(--color-muted)] text-xs font-medium">
                <th className="py-3 pr-4">Practitioner</th>
                <th className="py-3 px-4">Specialty and credentials</th>
                <th className="py-3 px-4">Fee</th>
                <th className="py-3 px-4">License status</th>
                <th className="py-3 pl-4 text-right">Availability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
              {doctors.map((doc) => (
                <tr
                  key={doc.id}
                  className="hover:bg-[var(--color-paper-2)] transition-colors"
                >
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="loom-photo relative w-10 h-10 overflow-hidden bg-[var(--color-paper-2)] shrink-0">
                        <Image
                          src={doc.avatarUrl || doc.image}
                          alt={doc.name}
                          fill
                          loading="eager"
                          sizes="40px"
                          className="object-cover object-top"
                          unoptimized
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--color-ink)] truncate">
                          {doc.name}
                        </p>
                        <p className="text-xs text-[var(--color-muted)] truncate">
                          {doc.hospitalName}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <p className="text-[var(--color-ink)]">{doc.specialty}</p>
                    <p className="text-xs text-[var(--color-muted)]">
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
                          className="w-16 h-9 px-2 text-xs border border-[var(--color-field-edge)] bg-[var(--color-paper)] text-[var(--color-ink)] font-mono tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveFee(doc.id)}
                          className="min-h-[36px] px-3 bg-[var(--color-accent)] text-[var(--color-accent-ink)] text-xs font-medium cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-medium text-[var(--color-ink)] tabular-nums">
                          ${doc.consultationFee}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFeeDocId(doc.id);
                            setFeeInput(doc.consultationFee);
                          }}
                          aria-label={`Edit fee for ${doc.name}`}
                          className="w-9 h-9 flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer"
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
                      className={`min-h-[38px] px-3 badge-clinical cursor-pointer ${
                        doc.verified ? "badge-verified" : "badge-neutral"
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {doc.verified ? "NY license verified" : "Pending review"}
                      </span>
                    </button>
                  </td>
                  <td className="py-4 pl-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        toggleDoctorAvailability(doc.id);
                        toast.success(`Updated availability for ${doc.name}.`);
                      }}
                      className={`min-h-[38px] px-3 text-xs font-medium border cursor-pointer ${
                        doc.isAvailableToday
                          ? "bg-[var(--color-ok-bg)] border-[var(--color-ok-border)] text-[var(--color-ok)]"
                          : "bg-[var(--color-paper-2)] border-[var(--color-field-edge)] text-[var(--color-muted)]"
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
      <section>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display text-[1.75rem] font-normal text-[var(--color-ink)]">
              Appointments ledger
            </h3>
            <p className="text-sm text-[var(--color-muted)] mt-1">
              Search records or adjust appointment statuses across the network.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[var(--color-muted)] absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Search patient, doctor, ID"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search appointments ledger"
                className="input pl-9 w-60 text-sm"
              />
            </div>

            <div
              role="tablist"
              aria-label="Filter appointments by status"
              className="inline-grid grid-cols-4 border border-[var(--color-field-edge)] divide-x divide-[var(--color-field-edge)]"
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
                      className={`min-h-[48px] px-3 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        active
                          ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                          : "bg-[var(--color-paper)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                      }`}
                    >
                      {status}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </div>

        {/* Mobile Appointments Ledger */}
        <div className="md:hidden border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
          {filteredAppointments.length === 0 ? (
            <p className="py-8 text-sm text-[var(--color-muted)]">
              No appointments match your search or status filter.
            </p>
          ) : (
            filteredAppointments.map((appt) => (
              <div key={appt.id} className="py-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-[var(--color-accent-link)] tabular-nums">
                    {appt.bookingId}
                  </span>
                  <span className="font-mono text-xs font-medium text-[var(--color-ink)] tabular-nums">
                    ${appt.amount}
                  </span>
                </div>
                <div>
                  <p className="text-[15px] font-medium text-[var(--color-ink)]">
                    {appt.patientName}
                  </p>
                  <p className="text-sm text-[var(--color-muted)]">
                    {appt.doctorName} ({appt.doctorSpecialty})
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="font-mono text-xs text-[var(--color-ink-2)] tabular-nums">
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
                    className="input w-auto min-h-[44px] text-xs cursor-pointer"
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
        <div className="hidden md:block overflow-x-auto border-t-2 border-[var(--color-rule-ink)]">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-rule-ink)] text-[var(--color-muted)] text-xs font-medium">
                <th className="py-3 pr-4">Booking ID</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Physician</th>
                <th className="py-3 px-4">Schedule</th>
                <th className="py-3 px-4">Fee</th>
                <th className="py-3 pl-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-[var(--color-muted)] text-sm"
                  >
                    No appointments match your search or status filter.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((appt) => (
                  <tr
                    key={appt.id}
                    className="hover:bg-[var(--color-paper-2)] transition-colors"
                  >
                    <td className="py-4 pr-4 font-mono text-xs text-[var(--color-ink)] tabular-nums">
                      {appt.bookingId}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-medium text-[var(--color-ink)]">
                        {appt.patientName}
                      </p>
                      <p className="text-xs text-[var(--color-muted)]">
                        {appt.patientEmail}
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-medium text-[var(--color-ink)]">
                        {appt.doctorName}
                      </p>
                      <p className="text-xs text-[var(--color-muted)]">
                        {appt.doctorSpecialty}
                      </p>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[var(--color-ink-2)] tabular-nums">
                      {appt.slotDate}, {appt.slotTime}
                    </td>
                    <td className="py-4 px-4 font-mono font-medium text-[var(--color-ink)] tabular-nums">
                      ${appt.amount}
                    </td>
                    <td className="py-4 pl-4 text-right">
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
                        className="input w-auto min-h-[38px] py-1.5 text-xs cursor-pointer"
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
