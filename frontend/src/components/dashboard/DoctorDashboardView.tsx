"use client";

import { useState } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import {
  CheckCircle2,
  Clock,
  Star,
  Wallet,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { useStore, StoredAppointment } from "@/store/useStore";

export default function DoctorDashboardView() {
  const {
    activeDoctorId,
    setActiveDoctorId,
    doctors,
    appointments,
    updateAppointmentStatus,
    addConsultationNote,
    toggleDoctorAvailability,
    rescheduleAppointment,
    cancelAppointment,
  } = useStore();

  const [activeNoteAppt, setActiveNoteAppt] =
    useState<StoredAppointment | null>(null);
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [rescheduleAppt, setRescheduleAppt] =
    useState<StoredAppointment | null>(null);
  const [newSlotTime, setNewSlotTime] = useState("05:00 PM");
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const currentDoctor =
    doctors.find((d) => d.id === activeDoctorId) || doctors[0];

  const queueAppointments = appointments.filter(
    (a) =>
      a.doctorId === currentDoctor.id || a.doctorName === currentDoctor.name
  );

  const todayConfirmed = queueAppointments.filter(
    (a) => a.status === "Confirmed"
  );
  const todayCompleted = queueAppointments.filter(
    (a) => a.status === "Completed"
  );

  const handleSaveNotes = () => {
    if (!activeNoteAppt) return;
    addConsultationNote(activeNoteAppt.id, clinicalNotes.trim());
    updateAppointmentStatus(activeNoteAppt.id, "Completed");
    toast.success("Clinical notes saved and consultation completed.");
    setActiveNoteAppt(null);
    setClinicalNotes("");
  };

  const handleConfirmReschedule = () => {
    if (!rescheduleAppt) return;
    rescheduleAppointment(
      rescheduleAppt.id,
      rescheduleAppt.slotDate,
      newSlotTime
    );
    toast.success(`Rescheduled to ${newSlotTime}.`);
    setRescheduleAppt(null);
  };

  const kpis = [
    {
      label: "Waiting in queue",
      value: todayConfirmed.length,
      icon: Clock,
    },
    {
      label: "Completed visits",
      value: todayCompleted.length,
      icon: CheckCircle2,
    },
    {
      label: "Consultation fee",
      value: `$${currentDoctor.consultationFee}`,
      icon: Wallet,
    },
    {
      label: "Patient rating",
      value: currentDoctor.rating.toFixed(1),
      sub: `${currentDoctor.reviewsCount} reviews`,
      icon: Star,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Elevated Header Card */}
      <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-5 sm:p-6 shadow-[var(--nc-shadow-sm)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] dark:ring-1 dark:ring-white/15 shrink-0">
            <Image
              src={currentDoctor.avatarUrl || currentDoctor.image}
              alt={currentDoctor.name}
              fill
              loading="eager"
              sizes="56px"
              className="object-cover object-top dark:brightness-[0.95]"
              unoptimized
            />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-[1.5rem] sm:text-[1.75rem] font-bold tracking-[-0.02em] leading-[1.12] text-[var(--nc-ink)] truncate">
              {currentDoctor.name}
            </h2>
            <p className="text-sm text-[var(--nc-ink-secondary)] mt-0.5 truncate">
              {currentDoctor.degree} · {currentDoctor.hospitalName}
            </p>
            <p className="text-xs font-mono tabular-nums text-[var(--nc-ink-muted)] mt-0.5">
              {currentDoctor.license}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <select
            aria-label="Select physician schedule"
            value={currentDoctor.id}
            onChange={(e) => setActiveDoctorId(e.target.value)}
            className="input w-auto min-w-[210px] cursor-pointer text-sm rounded-lg"
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.specialty})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              toggleDoctorAvailability(currentDoctor.id);
              toast.success(
                currentDoctor.isAvailableToday
                  ? "Availability set to offline."
                  : "Availability set to accepting visits."
              );
            }}
            className={`min-h-[44px] px-4 rounded-lg text-sm font-medium border cursor-pointer transition-colors whitespace-nowrap ${
              currentDoctor.isAvailableToday
                ? "bg-[var(--nc-accent-soft)] border-[var(--nc-accent-border)] text-[var(--nc-accent-link)]"
                : "bg-[var(--nc-surface-subtle)] border-[var(--nc-border-strong)] text-[var(--nc-ink-secondary)]"
            }`}
          >
            {currentDoctor.isAvailableToday ? "Accepting visits" : "Offline"}
          </button>
        </div>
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
              <div className="flex items-baseline gap-2 flex-wrap">
                <p className="font-mono text-2xl sm:text-[1.875rem] font-medium leading-none text-[var(--nc-ink)] tabular-nums">
                  {kpi.value}
                </p>
                {kpi.sub && (
                  <span className="text-xs text-[var(--nc-ink-muted)]">
                    ({kpi.sub})
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Elevated Consultation Queue */}
      <section className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] shadow-[var(--nc-shadow-sm)] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[var(--nc-border)]">
          <h3 className="font-display text-[1.25rem] sm:text-[1.375rem] font-bold tracking-[-0.02em] text-[var(--nc-ink)]">
            Patient consultation queue
          </h3>
          <p className="text-sm text-[var(--nc-ink-muted)] mt-1">
            Record visit notes, reschedule time windows, or update consultation
            status.
          </p>
        </div>

        {/* Mobile Queue */}
        <div className="md:hidden divide-y divide-[var(--nc-border)] px-5">
          {queueAppointments.length === 0 ? (
            <p className="py-8 text-sm text-[var(--nc-ink-muted)]">
              No appointments currently scheduled for {currentDoctor.name}.
            </p>
          ) : (
            queueAppointments.map((appt) => {
              const isConfirmed = appt.status === "Confirmed";
              const isCompleted = appt.status === "Completed";
              const isCancelled = appt.status === "Cancelled";
              const isConfirming = confirmCancelId === appt.id;

              return (
                <div key={appt.id} className="py-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-[var(--nc-ink)]">
                        {appt.patientName}
                      </p>
                      <p className="text-xs text-[var(--nc-ink-muted)] tabular-nums mt-0.5">
                        Age {appt.patientAge} · {appt.patientPhone}
                      </p>
                    </div>
                    <span
                      className={`badge-clinical shrink-0 ${
                        isCompleted
                          ? "badge-completed"
                          : isCancelled
                            ? "badge-danger"
                            : "badge-info"
                      }`}
                    >
                      {appt.status}
                    </span>
                  </div>

                  <div className="text-sm text-[var(--nc-ink-secondary)] space-y-1">
                    <p className="font-mono text-xs text-[var(--nc-ink)] tabular-nums">
                      {appt.slotDate}, {appt.slotTime}
                    </p>
                    <p className="text-xs text-[var(--nc-ink-muted)]">
                      {appt.consultationType === "HD Video Consultation"
                        ? "Telehealth video"
                        : "In-clinic"}
                    </p>
                    <p>{appt.reason}</p>
                  </div>

                  {(isConfirmed || isCompleted) && (
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      {isConfirmed && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveNoteAppt(appt);
                              setClinicalNotes(appt.notes || "");
                            }}
                            className="btn-primary min-h-[44px] px-3 text-xs"
                          >
                            Record notes
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRescheduleAppt(appt);
                              setNewSlotTime(appt.slotTime);
                            }}
                            className="btn-secondary min-h-[44px] px-3 text-xs"
                          >
                            Reschedule
                          </button>
                          {isConfirming ? (
                            <button
                              type="button"
                              onClick={() => {
                                cancelAppointment(appt.id);
                                setConfirmCancelId(null);
                                toast.success("Appointment cancelled.");
                              }}
                              className="min-h-[44px] px-3 rounded-lg bg-[var(--nc-danger-solid)] text-white text-xs font-medium cursor-pointer hover:opacity-95 transition-opacity"
                            >
                              Confirm cancel
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(appt.id)}
                              className="min-h-[44px] px-2.5 rounded-lg text-[var(--nc-error)] hover:bg-[var(--nc-error-bg)] text-xs font-medium cursor-pointer transition-colors"
                            >
                              Cancel
                            </button>
                          )}
                        </>
                      )}
                      {isCompleted && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveNoteAppt(appt);
                            setClinicalNotes(appt.notes || "");
                          }}
                          className="btn-secondary min-h-[44px] px-3 text-xs"
                        >
                          Edit notes
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table Queue */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[var(--nc-surface-subtle)]/70 border-b border-[var(--nc-border)] text-[var(--nc-ink-muted)] text-xs font-medium">
                <th className="py-3 pl-6 pr-4">Patient</th>
                <th className="py-3 px-4">Schedule</th>
                <th className="py-3 px-4">Visit reason</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 pl-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--nc-border)]">
              {queueAppointments.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 px-6 text-[var(--nc-ink-muted)] text-sm"
                  >
                    No appointments currently scheduled for {currentDoctor.name}.
                  </td>
                </tr>
              ) : (
                queueAppointments.map((appt) => {
                  const isConfirmed = appt.status === "Confirmed";
                  const isCompleted = appt.status === "Completed";
                  const isCancelled = appt.status === "Cancelled";
                  const isConfirming = confirmCancelId === appt.id;

                  return (
                    <tr
                      key={appt.id}
                      className="hover:bg-[var(--nc-surface-subtle)]/40 transition-colors"
                    >
                      <td className="py-4 pl-6 pr-4">
                        <p className="font-semibold text-[var(--nc-ink)]">
                          {appt.patientName}
                        </p>
                        <p className="text-xs text-[var(--nc-ink-muted)] tabular-nums">
                          Age {appt.patientAge} · {appt.patientPhone}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-mono text-xs text-[var(--nc-ink)] tabular-nums">
                          {appt.slotDate}, {appt.slotTime}
                        </p>
                        <p className="text-xs text-[var(--nc-ink-muted)] mt-0.5">
                          {appt.consultationType === "HD Video Consultation"
                            ? "Telehealth video"
                            : "In-clinic"}
                        </p>
                      </td>
                      <td className="py-4 px-4 max-w-xs">
                        <p
                          className="text-[var(--nc-ink-secondary)] truncate"
                          title={appt.reason}
                        >
                          {appt.reason}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`badge-clinical ${
                            isCompleted
                              ? "badge-completed"
                              : isCancelled
                                ? "badge-danger"
                                : "badge-info"
                          }`}
                        >
                          {appt.status}
                        </span>
                      </td>
                      <td className="py-4 pl-4 pr-6 text-right">
                        <div className="inline-flex items-center gap-2 justify-end">
                          {isConfirmed && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveNoteAppt(appt);
                                  setClinicalNotes(appt.notes || "");
                                }}
                                className="min-h-[38px] px-3 rounded-lg bg-[var(--nc-accent)] hover:bg-[var(--nc-accent-hover)] text-[var(--nc-accent-fg)] text-xs font-medium cursor-pointer transition-colors"
                              >
                                Record notes
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleAppt(appt);
                                  setNewSlotTime(appt.slotTime);
                                }}
                                className="min-h-[38px] px-3 rounded-lg border border-[var(--nc-border-strong)] bg-[var(--nc-surface)] text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] hover:text-[var(--nc-accent-link)] text-xs font-medium cursor-pointer transition-colors"
                              >
                                Reschedule
                              </button>
                              {isConfirming ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    cancelAppointment(appt.id);
                                    setConfirmCancelId(null);
                                    toast.success("Appointment cancelled.");
                                  }}
                                  className="min-h-[38px] px-3 rounded-lg bg-[var(--nc-danger-solid)] text-white text-xs font-medium cursor-pointer hover:opacity-95 transition-opacity"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(appt.id)}
                                  className="min-h-[38px] px-2.5 rounded-lg text-[var(--nc-error)] hover:bg-[var(--nc-error-bg)] text-xs font-medium cursor-pointer transition-colors"
                                >
                                  Cancel
                                </button>
                              )}
                            </>
                          )}
                          {isCompleted && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveNoteAppt(appt);
                                setClinicalNotes(appt.notes || "");
                              }}
                              className="min-h-[38px] px-3 rounded-lg border border-[var(--nc-border-strong)] bg-[var(--nc-surface)] text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] hover:text-[var(--nc-accent-link)] text-xs font-medium cursor-pointer transition-colors"
                            >
                              Edit notes
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Radix Dialog: Clinical Notes */}
      <Dialog.Root
        open={Boolean(activeNoteAppt)}
        onOpenChange={(open) => {
          if (!open) setActiveNoteAppt(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--nc-scrim)] backdrop-blur-[2px]" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] shadow-[var(--nc-shadow-lg)] focus:outline-none"
          >
            {activeNoteAppt && (
              <>
                <div className="sticky top-0 z-10 bg-[var(--nc-surface)] border-b border-[var(--nc-border)] flex items-start justify-between gap-3 p-5">
                  <div>
                    <Dialog.Title className="font-display text-[1.375rem] font-bold tracking-[-0.02em] leading-tight text-[var(--nc-ink)]">
                      Clinical consultation notes
                    </Dialog.Title>
                    <Dialog.Description className="text-sm text-[var(--nc-ink-muted)] mt-1">
                      Patient: {activeNoteAppt.patientName} (age{" "}
                      {activeNoteAppt.patientAge})
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close notes dialog"
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border border-[var(--nc-border-strong)] flex items-center justify-center text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] cursor-pointer shrink-0 transition-colors"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="p-6">
                  <label
                    htmlFor="clinical-notes-textarea"
                    className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                  >
                    Clinical observations and follow-up plan
                  </label>
                  <textarea
                    id="clinical-notes-textarea"
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    placeholder="Vitals, assessment findings, medication updates, follow-up interval"
                    rows={5}
                    className="input rounded-lg py-2.5 resize-y mb-6"
                  />

                  <div className="flex justify-end gap-3">
                    <Dialog.Close asChild>
                      <button type="button" className="btn-secondary text-sm">
                        Cancel
                      </button>
                    </Dialog.Close>
                    <button
                      type="button"
                      onClick={handleSaveNotes}
                      className="btn-primary text-sm"
                    >
                      Save and complete
                    </button>
                  </div>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Radix Dialog: Reschedule */}
      <Dialog.Root
        open={Boolean(rescheduleAppt)}
        onOpenChange={(open) => {
          if (!open) setRescheduleAppt(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--nc-scrim)] backdrop-blur-[2px]" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] shadow-[var(--nc-shadow-lg)] focus:outline-none"
          >
            {rescheduleAppt && (
              <>
                <div className="sticky top-0 z-10 bg-[var(--nc-surface)] border-b border-[var(--nc-border)] flex items-start justify-between gap-3 p-5">
                  <div>
                    <Dialog.Title className="font-display text-[1.375rem] font-bold tracking-[-0.02em] leading-tight text-[var(--nc-ink)]">
                      Reschedule appointment
                    </Dialog.Title>
                    <Dialog.Description className="text-sm text-[var(--nc-ink-muted)] mt-1">
                      {rescheduleAppt.patientName} ({rescheduleAppt.slotDate})
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close reschedule dialog"
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border border-[var(--nc-border-strong)] flex items-center justify-center text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] cursor-pointer shrink-0 transition-colors"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="p-6">
                  <label
                    htmlFor="reschedule-slot-select"
                    className="block text-sm font-medium text-[var(--nc-ink)] mb-1.5"
                  >
                    New time slot
                  </label>
                  <select
                    id="reschedule-slot-select"
                    value={newSlotTime}
                    onChange={(e) => setNewSlotTime(e.target.value)}
                    className="input rounded-lg cursor-pointer mb-6 font-mono"
                  >
                    {[
                      "09:30 AM",
                      "11:00 AM",
                      "02:00 PM",
                      "03:30 PM",
                      "05:00 PM",
                      "06:15 PM",
                    ].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>

                  <div className="flex justify-end gap-3">
                    <Dialog.Close asChild>
                      <button type="button" className="btn-secondary text-sm">
                        Cancel
                      </button>
                    </Dialog.Close>
                    <button
                      type="button"
                      onClick={handleConfirmReschedule}
                      className="btn-primary text-sm"
                    >
                      Save slot
                    </button>
                  </div>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
