"use client";

import { useState } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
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

  const [activeNoteAppt, setActiveNoteAppt] = useState<StoredAppointment | null>(
    null
  );
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [rescheduleAppt, setRescheduleAppt] = useState<StoredAppointment | null>(
    null
  );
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

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-[var(--color-rule)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="loom-photo relative w-14 h-14 overflow-hidden bg-[var(--color-paper-2)] shrink-0">
            <Image
              src={currentDoctor.avatarUrl || currentDoctor.image}
              alt={currentDoctor.name}
              fill
              loading="eager"
              sizes="56px"
              className="object-cover object-top"
              unoptimized
            />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-[1.75rem] font-normal leading-[1.08] text-[var(--color-ink)] truncate">
              {currentDoctor.name}
            </h2>
            <p className="text-sm text-[var(--color-muted)] mt-0.5">
              {currentDoctor.degree}, {currentDoctor.hospitalName}
            </p>
            <p className="text-xs font-mono tabular-nums text-[var(--color-muted)] mt-0.5">
              {currentDoctor.license}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <select
            aria-label="Select physician schedule"
            value={currentDoctor.id}
            onChange={(e) => setActiveDoctorId(e.target.value)}
            className="input w-auto min-w-[200px] cursor-pointer text-sm"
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
            className={`min-h-[48px] px-4 text-sm font-medium border cursor-pointer transition-colors whitespace-nowrap ${
              currentDoctor.isAvailableToday
                ? "bg-[var(--color-ok-bg)] border-[var(--color-ok-border)] text-[var(--color-ok)]"
                : "bg-[var(--color-paper-2)] border-[var(--color-field-edge)] text-[var(--color-ink-2)]"
            }`}
          >
            {currentDoctor.isAvailableToday ? "Accepting visits" : "Offline"}
          </button>
        </div>
      </div>

      {/* KPI ledger strip */}
      <div className="border-t-2 border-[var(--color-rule-ink)] border-b border-[var(--color-rule)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-rule)]">
        {[
          { label: "Waiting in queue", value: todayConfirmed.length },
          { label: "Completed visits", value: todayCompleted.length },
          {
            label: "Consultation fee",
            value: `$${currentDoctor.consultationFee}`,
          },
          {
            label: "Patient rating",
            value: currentDoctor.rating.toFixed(1),
            sub: `(${currentDoctor.reviewsCount} reviews)`,
          },
        ].map((kpi) => (
          <div key={kpi.label} className="py-5 px-4 first:lg:pl-0 last:lg:pr-0">
            <span className="text-sm text-[var(--color-muted)] block mb-1.5">
              {kpi.label}
            </span>
            <p className="font-display text-[2.25rem] sm:text-[2.75rem] leading-none text-[var(--color-ink)] tabular-nums">
              {kpi.value}
              {kpi.sub && (
                <span className="font-sans text-xs text-[var(--color-muted)] ml-2">
                  {kpi.sub}
                </span>
              )}
            </p>
          </div>
        ))}
      </div>

      {/* Consultation Queue */}
      <section>
        <div className="mb-4">
          <h3 className="font-display text-[1.75rem] font-normal text-[var(--color-ink)]">
            Patient consultation queue
          </h3>
          <p className="text-sm text-[var(--color-muted)] mt-1">
            Record visit notes, reschedule time windows, or update consultation status.
          </p>
        </div>

        {/* Mobile Queue */}
        <div className="md:hidden border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
          {queueAppointments.length === 0 ? (
            <p className="py-8 text-sm text-[var(--color-muted)]">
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
                      <p className="text-base font-medium text-[var(--color-ink)]">
                        {appt.patientName}
                      </p>
                      <p className="text-xs text-[var(--color-muted)] tabular-nums mt-0.5">
                        Age {appt.patientAge}, {appt.patientPhone}
                      </p>
                    </div>
                    <span
                      className={`badge-clinical shrink-0 ${
                        isCompleted
                          ? "badge-verified"
                          : isCancelled
                            ? "badge-danger"
                            : "badge-info"
                      }`}
                    >
                      {appt.status}
                    </span>
                  </div>

                  <div className="text-sm text-[var(--color-ink-2)] space-y-1">
                    <p className="font-mono text-xs text-[var(--color-ink)] tabular-nums">
                      {appt.slotDate}, {appt.slotTime}
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">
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
                              className="min-h-[44px] px-3 bg-[var(--color-error)] text-[var(--color-paper)] text-xs font-medium cursor-pointer"
                            >
                              Confirm cancel
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(appt.id)}
                              className="min-h-[44px] px-2 text-[var(--color-error)] text-xs font-medium cursor-pointer"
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
        <div className="hidden md:block overflow-x-auto border-t-2 border-[var(--color-rule-ink)]">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-rule-ink)] text-[var(--color-muted)] text-xs font-medium">
                <th className="py-3 pr-4">Patient</th>
                <th className="py-3 px-4">Schedule</th>
                <th className="py-3 px-4">Visit reason</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 pl-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
              {queueAppointments.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-[var(--color-muted)] text-sm"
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
                      className="hover:bg-[var(--color-paper-2)] transition-colors"
                    >
                      <td className="py-4 pr-4">
                        <p className="font-medium text-[var(--color-ink)]">
                          {appt.patientName}
                        </p>
                        <p className="text-xs text-[var(--color-muted)] tabular-nums">
                          Age {appt.patientAge}, {appt.patientPhone}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-mono text-xs text-[var(--color-ink)] tabular-nums">
                          {appt.slotDate}, {appt.slotTime}
                        </p>
                        <p className="text-xs text-[var(--color-muted)] mt-0.5">
                          {appt.consultationType === "HD Video Consultation"
                            ? "Telehealth video"
                            : "In-clinic"}
                        </p>
                      </td>
                      <td className="py-4 px-4 max-w-xs">
                        <p
                          className="text-[var(--color-ink-2)] truncate"
                          title={appt.reason}
                        >
                          {appt.reason}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`badge-clinical ${
                            isCompleted
                              ? "badge-verified"
                              : isCancelled
                                ? "badge-danger"
                                : "badge-info"
                          }`}
                        >
                          {appt.status}
                        </span>
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <div className="inline-flex items-center gap-2 justify-end">
                          {isConfirmed && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveNoteAppt(appt);
                                  setClinicalNotes(appt.notes || "");
                                }}
                                className="min-h-[38px] px-3 bg-[var(--color-accent)] hover:bg-[var(--color-accent-2)] text-[var(--color-accent-ink)] text-xs font-medium cursor-pointer transition-colors"
                              >
                                Record notes
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleAppt(appt);
                                  setNewSlotTime(appt.slotTime);
                                }}
                                className="min-h-[38px] px-3 border border-[var(--color-field-edge)] text-[var(--color-ink)] hover:border-[var(--color-accent-link)] text-xs font-medium cursor-pointer transition-colors"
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
                                  className="min-h-[38px] px-3 bg-[var(--color-error)] text-[var(--color-paper)] text-xs font-medium cursor-pointer"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(appt.id)}
                                  className="min-h-[38px] px-2 text-[var(--color-error)] hover:underline text-xs font-medium cursor-pointer"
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
                              className="min-h-[38px] px-3 border border-[var(--color-field-edge)] text-[var(--color-ink)] hover:border-[var(--color-accent-link)] text-xs font-medium cursor-pointer transition-colors"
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
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--color-scrim)]" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[90dvh] overflow-y-auto bg-[var(--color-paper)] border-2 border-[var(--color-rule-ink)] focus:outline-none"
          >
            {activeNoteAppt && (
              <>
                <div className="sticky top-0 z-10 bg-[var(--color-paper)] border-b-2 border-[var(--color-rule-ink)] flex items-start justify-between gap-3 p-5">
                  <div>
                    <Dialog.Title className="font-display text-[1.625rem] font-normal leading-tight text-[var(--color-ink)]">
                      Clinical consultation notes
                    </Dialog.Title>
                    <Dialog.Description className="text-sm text-[var(--color-muted)] mt-1">
                      Patient: {activeNoteAppt.patientName} (age{" "}
                      {activeNoteAppt.patientAge})
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close notes dialog"
                      className="w-11 h-11 min-w-[44px] min-h-[44px] border border-[var(--color-field-edge)] flex items-center justify-center text-[var(--color-ink)] hover:border-[var(--color-accent-link)] cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="p-6">
                  <label
                    htmlFor="clinical-notes-textarea"
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                  >
                    Clinical observations and follow-up plan
                  </label>
                  <textarea
                    id="clinical-notes-textarea"
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    placeholder="Vitals, assessment findings, medication updates, follow-up interval"
                    rows={5}
                    className="input py-2.5 resize-y mb-6"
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
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--color-scrim)]" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[90dvh] overflow-y-auto bg-[var(--color-paper)] border-2 border-[var(--color-rule-ink)] focus:outline-none"
          >
            {rescheduleAppt && (
              <>
                <div className="sticky top-0 z-10 bg-[var(--color-paper)] border-b-2 border-[var(--color-rule-ink)] flex items-start justify-between gap-3 p-5">
                  <div>
                    <Dialog.Title className="font-display text-[1.625rem] font-normal leading-tight text-[var(--color-ink)]">
                      Reschedule appointment
                    </Dialog.Title>
                    <Dialog.Description className="text-sm text-[var(--color-muted)] mt-1">
                      {rescheduleAppt.patientName} ({rescheduleAppt.slotDate})
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close reschedule dialog"
                      className="w-11 h-11 min-w-[44px] min-h-[44px] border border-[var(--color-field-edge)] flex items-center justify-center text-[var(--color-ink)] hover:border-[var(--color-accent-link)] cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="p-6">
                  <label
                    htmlFor="reschedule-slot-select"
                    className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                  >
                    New time slot
                  </label>
                  <select
                    id="reschedule-slot-select"
                    value={newSlotTime}
                    onChange={(e) => setNewSlotTime(e.target.value)}
                    className="input cursor-pointer mb-6 font-mono"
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
