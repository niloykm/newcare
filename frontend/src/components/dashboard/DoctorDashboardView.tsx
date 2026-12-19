"use client";

import { useState } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { useStore, StoredAppointment } from "@/store/useStore";
import { RevealSection, RevealStagger } from "@/components/MotionPrimitives";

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

  const [activeNoteAppt, setActiveNoteAppt] = useState<StoredAppointment | null>(null);
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [rescheduleAppt, setRescheduleAppt] = useState<StoredAppointment | null>(null);
  const [newSlotTime, setNewSlotTime] = useState("05:00 PM");
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const currentDoctor = doctors.find((d) => d.id === activeDoctorId) || doctors[0];

  const queueAppointments = appointments.filter(
    (a) => a.doctorId === currentDoctor.id || a.doctorName === currentDoctor.name
  );

  const todayConfirmed = queueAppointments.filter((a) => a.status === "Confirmed");
  const todayCompleted = queueAppointments.filter((a) => a.status === "Completed");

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
    rescheduleAppointment(rescheduleAppt.id, rescheduleAppt.slotDate, newSlotTime);
    toast.success(`Rescheduled to ${newSlotTime}.`);
    setRescheduleAppt(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-[var(--border-hairline)] shrink-0">
            <Image
              src={currentDoctor.avatarUrl || currentDoctor.image}
              alt={currentDoctor.name}
              fill
              sizes="56px"
              className="object-cover object-top"
              unoptimized
            />
          </div>
          <div>
            <p className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
              {currentDoctor.license}
            </p>
            <h2 className="font-display text-xl font-medium text-[var(--ink-primary)] mt-0.5">
              {currentDoctor.name}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              {currentDoctor.degree} · {currentDoctor.hospitalName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap self-stretch md:self-auto">
          <select
            aria-label="Select physician schedule"
            value={currentDoctor.id}
            onChange={(e) => setActiveDoctorId(e.target.value)}
            className="min-h-[44px] px-3 text-xs font-semibold bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-md text-[var(--ink-primary)] cursor-pointer"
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
                  ? "Availability set to Offline."
                  : "Availability set to Accepting Visits."
              );
            }}
            className={`min-h-[44px] inline-flex items-center gap-2 px-3.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
              currentDoctor.isAvailableToday
                ? "bg-[var(--success-bg)] border-[var(--success-border)] text-[var(--success)]"
                : "bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--ink-secondary)]"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                currentDoctor.isAvailableToday ? "bg-[var(--success)]" : "bg-[var(--ink-muted)]"
              }`}
            />
            <span>{currentDoctor.isAvailableToday ? "Accepting Visits" : "Offline"}</span>
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <RevealStagger index={0}>
          <div className="card card-interactive p-4">
            <span className="text-xs text-[var(--ink-muted)]">Waiting in Queue</span>
            <p className="font-mono text-2xl font-semibold text-[var(--ink-primary)] tabular-nums mt-1">
              {todayConfirmed.length}
            </p>
          </div>
        </RevealStagger>
        <RevealStagger index={1}>
          <div className="card card-interactive p-4">
            <span className="text-xs text-[var(--ink-muted)]">Completed Visits</span>
            <p className="font-mono text-2xl font-semibold text-[var(--ink-primary)] tabular-nums mt-1">
              {todayCompleted.length}
            </p>
          </div>
        </RevealStagger>
        <RevealStagger index={2}>
          <div className="card card-interactive p-4">
            <span className="text-xs text-[var(--ink-muted)]">Consultation Fee</span>
            <p className="font-mono text-2xl font-semibold text-[var(--ink-primary)] tabular-nums mt-1">
              ${currentDoctor.consultationFee}
            </p>
          </div>
        </RevealStagger>
        <RevealStagger index={3}>
          <div className="card card-interactive p-4">
            <span className="text-xs text-[var(--ink-muted)]">Patient Rating</span>
            <p className="font-mono text-2xl font-semibold text-[var(--ink-primary)] tabular-nums mt-1">
              {currentDoctor.rating.toFixed(1)}
              <span className="text-xs font-normal text-[var(--ink-muted)] ml-1">
                ({currentDoctor.reviewsCount})
              </span>
            </p>
          </div>
        </RevealStagger>
      </div>

      {/* Consultation Queue */}
      <RevealSection className="card p-5 sm:p-6">
        <div className="mb-4">
          <h3 className="font-display text-lg font-medium text-[var(--ink-primary)]">
            Patient Consultation Queue
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            Record visit notes, reschedule time windows, or update consultation status.
          </p>
        </div>

        {/* Mobile Card Queue (Zero Horizontal Clipping) */}
        <div className="md:hidden space-y-3">
          {queueAppointments.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--ink-muted)]">
              No appointments currently scheduled for {currentDoctor.name}.
            </p>
          ) : (
            queueAppointments.map((appt) => {
              const isConfirmed = appt.status === "Confirmed";
              const isCompleted = appt.status === "Completed";
              const isCancelled = appt.status === "Cancelled";
              const isConfirming = confirmCancelId === appt.id;

              return (
                <div
                  key={appt.id}
                  className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink-primary)]">
                        {appt.patientName}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] tabular-nums mt-0.5">
                        Age {appt.patientAge} · {appt.patientPhone}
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

                  <div className="text-xs text-[var(--ink-secondary)] space-y-1">
                    <p className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                      {appt.slotDate}, {appt.slotTime} ·{" "}
                      {appt.consultationType === "HD Video Consultation"
                        ? "Telehealth Video"
                        : "In-Clinic"}
                    </p>
                    <p>{appt.reason}</p>
                  </div>

                  {(isConfirmed || isCompleted) && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-hairline)]">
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
                            Record Notes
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
                              className="min-h-[44px] px-3 rounded-md bg-[var(--danger)] text-white text-xs font-semibold cursor-pointer"
                            >
                              Confirm Cancel
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(appt.id)}
                              className="min-h-[44px] px-2.5 text-[var(--danger)] text-xs font-semibold cursor-pointer"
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
                          className="btn-secondary min-h-[44px] px-3 text-xs text-[var(--accent)]"
                        >
                          Edit Notes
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
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--ink-muted)] uppercase tracking-wider text-[11px] font-semibold">
                <th className="py-2.5 px-3">Patient</th>
                <th className="py-2.5 px-3">Schedule</th>
                <th className="py-2.5 px-3">Visit Reason</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {queueAppointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ink-muted)]">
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
                    <tr key={appt.id} className="hover:bg-[var(--bg-subtle)]">
                      <td className="py-3 px-3">
                        <p className="font-semibold text-[var(--ink-primary)]">
                          {appt.patientName}
                        </p>
                        <p className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                          Age {appt.patientAge} · {appt.patientPhone}
                        </p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                          {appt.slotDate}, {appt.slotTime}
                        </p>
                        <p className="text-[11px] text-[var(--ink-muted)]">
                          {appt.consultationType === "HD Video Consultation"
                            ? "Telehealth Video"
                            : "In-Clinic"}
                        </p>
                      </td>
                      <td className="py-3 px-3 max-w-xs">
                        <p className="text-[var(--ink-secondary)] truncate" title={appt.reason}>
                          {appt.reason}
                        </p>
                      </td>
                      <td className="py-3 px-3">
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
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          {isConfirmed && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveNoteAppt(appt);
                                  setClinicalNotes(appt.notes || "");
                                }}
                                className="min-h-[36px] px-2.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] text-xs font-semibold cursor-pointer"
                              >
                                Record Notes
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleAppt(appt);
                                  setNewSlotTime(appt.slotTime);
                                }}
                                className="min-h-[36px] px-2.5 rounded-md border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer"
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
                                  className="min-h-[36px] px-2.5 rounded-md bg-[var(--danger)] text-white text-xs font-semibold cursor-pointer"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(appt.id)}
                                  className="min-h-[36px] px-2.5 text-[var(--danger)] hover:underline text-xs font-medium cursor-pointer"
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
                              className="min-h-[36px] px-2.5 rounded-md border border-[var(--border-hairline)] text-[var(--accent)] hover:bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer"
                            >
                              Edit Notes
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
      </RevealSection>

      {/* Radix Dialog: Clinical Notes (Mobile Bottom Sheet) */}
      <Dialog.Root
        open={Boolean(activeNoteAppt)}
        onOpenChange={(open) => {
          if (!open) setActiveNoteAppt(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--scrim)]" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[88dvh] overflow-y-auto rounded-t-2xl sm:rounded-lg bg-[var(--bg-surface)] border-t sm:border border-[var(--border-hairline)] shadow-[var(--shadow-md)] focus:outline-none"
          >
            {activeNoteAppt && (
              <>
                <div className="sticky top-0 z-10 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
                  <div
                    aria-hidden="true"
                    className="sm:hidden w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto mt-2.5"
                  />
                  <div className="flex items-start justify-between gap-2 p-5 pt-3 sm:pt-5">
                    <div>
                      <Dialog.Title className="font-display text-lg font-medium text-[var(--ink-primary)]">
                        Clinical Consultation Notes
                      </Dialog.Title>
                      <Dialog.Description className="text-xs text-[var(--ink-muted)] mt-0.5">
                        Patient: {activeNoteAppt.patientName} (Age {activeNoteAppt.patientAge})
                      </Dialog.Description>
                    </div>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close notes dialog"
                        className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-md flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <label
                    htmlFor="clinical-notes-textarea"
                    className="block text-xs font-semibold text-[var(--ink-primary)] mb-1.5"
                  >
                    Clinical Observations &amp; Follow-Up Plan
                  </label>
                  <textarea
                    id="clinical-notes-textarea"
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    placeholder="Vitals, assessment findings, medication updates, follow-up interval..."
                    rows={5}
                    className="input py-2 resize-y mb-5"
                  />

                  <div className="flex justify-end gap-2.5">
                    <Dialog.Close asChild>
                      <button type="button" className="btn-secondary text-xs min-h-[44px]">
                        Cancel
                      </button>
                    </Dialog.Close>
                    <button
                      type="button"
                      onClick={handleSaveNotes}
                      className="btn-primary text-xs min-h-[44px]"
                    >
                      Save &amp; Mark Completed
                    </button>
                  </div>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Radix Dialog: Reschedule (Mobile Bottom Sheet) */}
      <Dialog.Root
        open={Boolean(rescheduleAppt)}
        onOpenChange={(open) => {
          if (!open) setRescheduleAppt(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--scrim)]" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[88dvh] overflow-y-auto rounded-t-2xl sm:rounded-lg bg-[var(--bg-surface)] border-t sm:border border-[var(--border-hairline)] shadow-[var(--shadow-md)] focus:outline-none"
          >
            {rescheduleAppt && (
              <>
                <div className="sticky top-0 z-10 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
                  <div
                    aria-hidden="true"
                    className="sm:hidden w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto mt-2.5"
                  />
                  <div className="flex items-start justify-between gap-2 p-5 pt-3 sm:pt-5">
                    <div>
                      <Dialog.Title className="font-display text-lg font-medium text-[var(--ink-primary)]">
                        Reschedule Appointment
                      </Dialog.Title>
                      <Dialog.Description className="text-xs text-[var(--ink-muted)] mt-0.5">
                        {rescheduleAppt.patientName} ({rescheduleAppt.slotDate})
                      </Dialog.Description>
                    </div>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close reschedule dialog"
                        className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-md flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <label
                    htmlFor="reschedule-slot-select"
                    className="block text-xs font-semibold text-[var(--ink-primary)] mb-1.5"
                  >
                    New Time Slot
                  </label>
                  <select
                    id="reschedule-slot-select"
                    value={newSlotTime}
                    onChange={(e) => setNewSlotTime(e.target.value)}
                    className="input cursor-pointer mb-5 font-mono"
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

                  <div className="flex justify-end gap-2.5">
                    <Dialog.Close asChild>
                      <button type="button" className="btn-secondary text-xs min-h-[44px]">
                        Cancel
                      </button>
                    </Dialog.Close>
                    <button
                      type="button"
                      onClick={handleConfirmReschedule}
                      className="btn-primary text-xs min-h-[44px]"
                    >
                      Save Slot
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
