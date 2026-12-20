"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import toast from "react-hot-toast";
import { Download, QrCode, X } from "lucide-react";
import api from "@/lib/api";
import { useStore, StoredAppointment } from "@/store/useStore";
import { SHARED_PILL_SPRING } from "@/lib/motion";

interface AppointmentItem {
  _id: string;
  bookingId: string;
  docData: {
    name: string;
    image: string;
    speciality: string;
    fees: number;
    address: { line1: string; line2: string };
  };
  slotDate: string;
  slotTime: string;
  amount: number;
  cancelled: boolean;
  isCompleted: boolean;
  appointmentType?: string;
  onlineInfo?: {
    platform?: string;
    meetingLink?: string;
  };
  qrCodeUrl?: string;
}

type StatusFilter = "All" | "Confirmed" | "Completed" | "Cancelled";

function formatSlotDate(key: string): string {
  if (!key) return "Upcoming";
  if (key.includes("Today") || key.includes("Tomorrow") || key.includes(","))
    return key;
  const parts = key.split("_");
  if (parts.length === 3) {
    const [d, m, y] = parts;
    const date = new Date(Number(y), Number(m) - 1, Number(d));
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
    }
  }
  return key;
}

function mapStoredToAppointments(
  stored: StoredAppointment[]
): AppointmentItem[] {
  return stored.map((s) => ({
    _id: s.id,
    bookingId: s.bookingId,
    docData: {
      name: s.doctorName,
      image: s.doctorAvatar,
      speciality: s.doctorSpecialty,
      fees: s.amount,
      address: {
        line1: s.doctorHospital,
        line2: s.roomNumber || "New York, NY",
      },
    },
    slotDate: s.slotDate,
    slotTime: s.slotTime,
    amount: s.amount,
    cancelled: s.status === "Cancelled",
    isCompleted: s.status === "Completed",
    appointmentType:
      s.consultationType === "HD Video Consultation" ? "online" : "offline",
    onlineInfo:
      s.consultationType === "HD Video Consultation"
        ? { platform: "Video", meetingLink: s.meetingLink }
        : undefined,
    qrCodeUrl: s.qrCodeUrl,
  }));
}

export default function MyAppointmentsPage() {
  const prefersReducedMotion = useReducedMotion();
  const { appointments: storedAppointments, cancelAppointment: cancelStored } =
    useStore();
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [selectedPass, setSelectedPass] = useState<AppointmentItem | null>(
    null
  );

  const fetchAppointments = useCallback(async () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      setAppointments(mapStoredToAppointments(storedAppointments));
      setLoading(false);
      return;
    }

    try {
      const res = await api.get<{
        success?: boolean;
        appointments?: Array<
          Omit<AppointmentItem, "bookingId"> & { bookingId?: string }
        >;
      }>("/api/user/appointments");
      if (
        res.data?.success &&
        Array.isArray(res.data.appointments) &&
        res.data.appointments.length > 0
      ) {
        const mapped: AppointmentItem[] = [...res.data.appointments]
          .reverse()
          .map((a) => ({
            ...a,
            bookingId: a.bookingId || `NC-${a._id.slice(-4).toUpperCase()}-NY`,
          }));
        setAppointments(mapped);
      } else {
        setAppointments(mapStoredToAppointments(storedAppointments));
      }
    } catch {
      setAppointments(mapStoredToAppointments(storedAppointments));
    } finally {
      setLoading(false);
    }
  }, [storedAppointments]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) void fetchAppointments();
    });
    return () => {
      cancelled = true;
    };
  }, [fetchAppointments]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appt) => {
      if (statusFilter === "All") return true;
      if (statusFilter === "Cancelled") return appt.cancelled;
      if (statusFilter === "Completed")
        return appt.isCompleted && !appt.cancelled;
      return !appt.cancelled && !appt.isCompleted;
    });
  }, [appointments, statusFilter]);

  const handleConfirmCancel = async (id: string) => {
    cancelStored(id);
    setAppointments((prev) =>
      prev.map((a) => (a._id === id ? { ...a, cancelled: true } : a))
    );
    setConfirmCancelId(null);
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (token) {
      try {
        await api.post("/api/user/cancel-appointment", { appointmentId: id });
      } catch {
        // Local state already updated
      }
    }
    toast.success("Appointment cancelled.");
  };

  const handleDownloadSlip = (appt: AppointmentItem) => {
    const slipText = [
      "NEWCARE APPOINTMENT CONFIRMATION",
      "================================",
      `Booking ID: ${appt.bookingId}`,
      `Status: ${appt.cancelled ? "CANCELLED" : appt.isCompleted ? "COMPLETED" : "CONFIRMED"}`,
      `Date & Time: ${formatSlotDate(appt.slotDate)} at ${appt.slotTime}`,
      `Format: ${appt.appointmentType === "online" ? "HD Video Consultation" : "In-Clinic Visit"}`,
      `Physician: ${appt.docData?.name || "Attending Physician"} (${appt.docData?.speciality || "Specialist"})`,
      `Clinic: ${appt.docData?.address?.line1 || "NewCare Clinic"}`,
      `Fee: $${appt.docData?.fees || appt.amount} USD`,
    ].join("\n");

    const file = new Blob([slipText], { type: "text/plain" });
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = `NewCare_${appt.bookingId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Confirmation slip downloaded.");
  };

  return (
    <div className="min-h-screen bg-[var(--nc-canvas)] text-[var(--nc-ink)] py-10 pb-20">
      <section className="container mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <span className="badge-clinical badge-info mb-3">
            Visit Schedule
          </span>
          <h1 className="font-display text-[2.25rem] sm:text-[2.75rem] font-bold tracking-[-0.03em] leading-[1.06] text-[var(--nc-ink)]">
            My appointments
          </h1>
          <p className="text-[15px] sm:text-base text-[var(--nc-ink-secondary)] mt-2">
            Review upcoming and completed physician visits across in-clinic and
            telehealth care.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter appointments by status"
          className="inline-flex items-center p-1.5 rounded-xl bg-[var(--nc-surface)] border border-[var(--nc-border)] shadow-[var(--nc-shadow-sm)] overflow-x-auto max-w-full self-start lg:self-auto"
        >
          {(["All", "Confirmed", "Completed", "Cancelled"] as const).map(
            (tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab)}
                  className={`relative min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer transition-colors z-10 ${
                    active
                      ? "text-[var(--nc-accent-fg)]"
                      : "text-[var(--nc-ink-secondary)] hover:text-[var(--nc-ink)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="my-appts-status-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : SHARED_PILL_SPRING
                      }
                      className="absolute inset-0 rounded-lg bg-[var(--nc-accent)] shadow-[var(--nc-shadow-sm)] -z-10"
                      aria-hidden="true"
                    />
                  )}
                  {tab}
                </button>
              );
            }
          )}
        </div>
      </section>

      <section className="container">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-28 rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] animate-pulse"
              />
            ))}
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-8 sm:p-10 shadow-[var(--nc-shadow-sm)] max-w-md">
            <h2 className="font-display text-[1.375rem] font-bold tracking-[-0.02em] text-[var(--nc-ink)]">
              {statusFilter === "All"
                ? "No appointments scheduled"
                : `No ${statusFilter.toLowerCase()} appointments`}
            </h2>
            <p className="text-[15px] text-[var(--nc-ink-secondary)] mt-2 mb-6">
              Browse our specialist directory to schedule an in-clinic or
              telehealth visit.
            </p>
            <Link href="/doctors" className="btn-primary">
              Browse specialists
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAppointments.map((appt) => {
              const isCancelled = appt.cancelled;
              const isCompleted = appt.isCompleted;
              const isConfirming = confirmCancelId === appt._id;

              return (
                <article
                  key={appt._id}
                  className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-5 shadow-[var(--nc-shadow-sm)] grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
                >
                  <div className="lg:col-span-5 flex items-start gap-4 min-w-0">
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] dark:ring-1 dark:ring-white/15 shrink-0">
                      <Image
                        src={appt.docData?.image || "/assets/doc6.png"}
                        alt={appt.docData?.name || "Physician"}
                        fill
                        loading="eager"
                        sizes="56px"
                        className="object-cover object-top dark:brightness-[0.95]"
                        unoptimized
                      />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-[1.125rem] font-bold tracking-[-0.02em] leading-[1.2] text-[var(--nc-ink)] truncate">
                        {appt.docData?.name || "Attending Physician"}
                      </h2>
                      <p className="text-sm text-[var(--nc-ink-secondary)] mt-0.5">
                        {appt.docData?.speciality}
                      </p>
                      <p className="text-xs text-[var(--nc-ink-muted)] mt-0.5 truncate">
                        {appt.docData?.address?.line1 || "NewCare Clinic"}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-3 space-y-1 text-sm">
                    <p className="font-mono font-medium text-[var(--nc-ink)] tabular-nums">
                      {formatSlotDate(appt.slotDate)}, {appt.slotTime}
                    </p>
                    <p className="font-mono text-xs text-[var(--nc-ink-muted)] tabular-nums">
                      ${appt.docData?.fees || appt.amount} · {appt.bookingId}
                    </p>
                    <span
                      className={`badge-clinical mt-1 ${
                        isCancelled
                          ? "badge-danger"
                          : isCompleted
                            ? "badge-completed"
                            : "badge-info"
                      }`}
                    >
                      {isCancelled
                        ? "Cancelled"
                        : isCompleted
                          ? "Completed"
                          : "Confirmed"}
                    </span>
                  </div>

                  <div className="lg:col-span-4 flex flex-wrap items-center gap-2 lg:justify-end">
                    {!isCancelled && (
                      <button
                        type="button"
                        onClick={() => setSelectedPass(appt)}
                        className="btn-secondary text-xs px-3 min-h-[44px]"
                      >
                        <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View pass</span>
                      </button>
                    )}

                    {isCancelled && (
                      <Link
                        href="/doctors"
                        className="btn-secondary text-xs px-3 min-h-[44px]"
                      >
                        Rebook visit
                      </Link>
                    )}

                    {!isCancelled &&
                      !isCompleted &&
                      (isConfirming ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleConfirmCancel(appt._id)}
                            className="min-h-[44px] px-3 rounded-lg bg-[var(--nc-danger-solid)] text-white text-xs font-medium cursor-pointer hover:opacity-95 transition-opacity"
                          >
                            Confirm cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="btn-secondary text-xs px-3 min-h-[44px]"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(appt._id)}
                          className="btn-secondary text-xs px-3 min-h-[44px] text-[var(--nc-error)] border-[var(--nc-error-border)] hover:bg-[var(--nc-error-bg)] hover:border-[var(--nc-error-border)] hover:text-[var(--nc-error)]"
                        >
                          Cancel
                        </button>
                      ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Radix Dialog: Appointment Check-In Pass */}
      <Dialog.Root
        open={Boolean(selectedPass)}
        onOpenChange={(open) => {
          if (!open) setSelectedPass(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--nc-scrim)] backdrop-blur-[2px]" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] shadow-[var(--nc-shadow-lg)] focus:outline-none"
          >
            {selectedPass && (
              <>
                <div className="sticky top-0 z-10 bg-[var(--nc-surface)] border-b border-[var(--nc-border)] flex items-start justify-between gap-3 p-5">
                  <div>
                    <Dialog.Title className="font-display text-[1.375rem] font-bold tracking-[-0.02em] leading-tight text-[var(--nc-ink)]">
                      Check-in pass
                    </Dialog.Title>
                    <Dialog.Description className="text-xs font-mono tabular-nums text-[var(--nc-ink-muted)] mt-1">
                      {selectedPass.bookingId}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close check-in pass"
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border border-[var(--nc-border-strong)] flex items-center justify-center text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] cursor-pointer shrink-0 transition-colors"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="p-6">
                  <div className="mb-6 p-5 rounded-xl bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] text-center">
                    <div className="relative w-32 h-32 mx-auto rounded-xl bg-[var(--nc-qr-plate)] p-2 border border-[var(--nc-border)] shadow-[var(--nc-shadow-sm)]">
                      <Image
                        src={
                          selectedPass.qrCodeUrl ||
                          `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                            selectedPass.bookingId
                          )}`
                        }
                        alt={`Check-in QR code for ${selectedPass.bookingId}`}
                        fill
                        className="object-contain p-1"
                        unoptimized
                      />
                    </div>
                    <p className="text-xs text-[var(--nc-ink-muted)] mt-3">
                      Present this code at clinic check-in
                    </p>
                  </div>

                  <dl className="rounded-xl border border-[var(--nc-border)] px-4 divide-y divide-[var(--nc-border)] text-sm mb-6">
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[var(--nc-ink-muted)]">Physician</dt>
                      <dd className="font-medium text-[var(--nc-ink)] text-right">
                        {selectedPass.docData?.name}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[var(--nc-ink-muted)]">Schedule</dt>
                      <dd className="font-mono text-[var(--nc-ink)] tabular-nums text-right">
                        {formatSlotDate(selectedPass.slotDate)},{" "}
                        {selectedPass.slotTime}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[var(--nc-ink-muted)]">Location</dt>
                      <dd className="text-[var(--nc-ink)] text-right">
                        {selectedPass.docData?.address?.line1 ||
                          "NewCare Clinic"}
                      </dd>
                    </div>
                  </dl>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleDownloadSlip(selectedPass)}
                      className="btn-secondary text-xs min-h-[44px] px-3"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download slip</span>
                    </button>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="btn-primary text-xs min-h-[44px] px-3"
                      >
                        Close
                      </button>
                    </Dialog.Close>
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
