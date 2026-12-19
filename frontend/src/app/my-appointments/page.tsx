"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import toast from "react-hot-toast";
import { Calendar, Clock, Download, MapPin, QrCode, Video, X } from "lucide-react";
import api from "@/lib/api";
import { useStore, StoredAppointment } from "@/store/useStore";
import {
  RevealStagger,
  SHARED_PILL_SPRING,
  TAB_PANEL_TRANSITION,
} from "@/components/MotionPrimitives";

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
  if (key.includes("Today") || key.includes("Tomorrow") || key.includes(",")) return key;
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

function mapStoredToAppointments(stored: StoredAppointment[]): AppointmentItem[] {
  return stored.map((s) => ({
    _id: s.id,
    bookingId: s.bookingId,
    docData: {
      name: s.doctorName,
      image: s.doctorAvatar,
      speciality: s.doctorSpecialty,
      fees: s.amount,
      address: { line1: s.doctorHospital, line2: s.roomNumber || "New York, NY" },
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
  const { appointments: storedAppointments, cancelAppointment: cancelStored } = useStore();
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [selectedPass, setSelectedPass] = useState<AppointmentItem | null>(null);

  const fetchAppointments = useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      setAppointments(mapStoredToAppointments(storedAppointments));
      setLoading(false);
      return;
    }

    try {
      const res = await api.get<{
        success?: boolean;
        appointments?: Array<Omit<AppointmentItem, "bookingId"> & { bookingId?: string }>;
      }>("/api/user/appointments");
      if (
        res.data?.success &&
        Array.isArray(res.data.appointments) &&
        res.data.appointments.length > 0
      ) {
        const mapped: AppointmentItem[] = [...res.data.appointments].reverse().map((a) => ({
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
      if (statusFilter === "Completed") return appt.isCompleted && !appt.cancelled;
      return !appt.cancelled && !appt.isCompleted;
    });
  }, [appointments, statusFilter]);

  const handleConfirmCancel = async (id: string) => {
    cancelStored(id);
    setAppointments((prev) =>
      prev.map((a) => (a._id === id ? { ...a, cancelled: true } : a))
    );
    setConfirmCancelId(null);
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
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
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] pb-20">
      <section className="bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] py-10">
        <div className="container flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] mb-2">
              Patient Schedule
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[var(--ink-primary)]">
              My Appointments
            </h1>
            <p className="text-sm text-[var(--ink-secondary)] mt-1">
              Review upcoming and completed physician visits across in-clinic and telehealth care.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter appointments by status"
            className="inline-flex flex-wrap rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1 self-start sm:self-auto"
          >
            {(["All", "Confirmed", "Completed", "Cancelled"] as const).map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab)}
                  className={`relative min-h-[44px] px-3 text-xs font-semibold rounded transition-colors duration-200 cursor-pointer ${
                    active
                      ? "text-[var(--accent-foreground)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="appointments-filter-pill"
                      transition={
                        prefersReducedMotion ? { duration: 0 } : SHARED_PILL_SPRING
                      }
                      className="absolute inset-0 rounded bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container pt-8">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card p-5 h-24 animate-pulse" />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={statusFilter}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={prefersReducedMotion ? { duration: 0 } : TAB_PANEL_TRANSITION}
            >
              {filteredAppointments.length === 0 ? (
                <div className="card p-10 text-center max-w-md mx-auto my-8">
                  <Calendar className="w-8 h-8 text-[var(--ink-muted)] mx-auto mb-3" aria-hidden="true" />
                  <h2 className="font-display text-lg font-medium text-[var(--ink-primary)] mb-1">
                    {statusFilter === "All"
                      ? "No appointments scheduled"
                      : `No ${statusFilter.toLowerCase()} appointments`}
                  </h2>
                  <p className="text-sm text-[var(--ink-secondary)] mb-6">
                    Browse our specialist directory to schedule an in-clinic or telehealth visit.
                  </p>
                  <Link href="/doctors" className="btn-primary min-h-[44px]">
                    Browse Specialists
                  </Link>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredAppointments.map((appt, idx) => {
                    const isCancelled = appt.cancelled;
                    const isCompleted = appt.isCompleted;
                    const isConfirming = confirmCancelId === appt._id;

                    return (
                      <RevealStagger key={appt._id} index={idx}>
                        <article className="card card-interactive p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-start gap-4 min-w-0">
                            <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)] shrink-0">
                              <Image
                                src={appt.docData?.image || "/assets/doc6.png"}
                                alt={appt.docData?.name || "Physician"}
                                fill
                                sizes="56px"
                                className="object-cover object-top"
                                unoptimized
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <h2 className="font-display text-lg font-medium text-[var(--ink-primary)] truncate">
                                  {appt.docData?.name || "Attending Physician"}
                                </h2>
                                <span className="text-xs text-[var(--ink-muted)]">
                                  {appt.docData?.speciality}
                                </span>
                                <span
                                  className={`badge-clinical ${
                                    isCancelled
                                      ? "badge-danger"
                                      : isCompleted
                                        ? "badge-verified"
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

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--ink-secondary)]">
                                <span className="inline-flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
                                  <span className="font-medium text-[var(--ink-primary)] tabular-nums">
                                    {formatSlotDate(appt.slotDate)}
                                  </span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
                                  <span className="font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                                    {appt.slotTime}
                                  </span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
                                  <span className="truncate max-w-[220px]">
                                    {appt.docData?.address?.line1 || "NewCare Clinic"}
                                  </span>
                                </span>
                                <span className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                                  ${appt.docData?.fees || appt.amount}
                                </span>
                              </div>

                              {appt.appointmentType === "online" &&
                                appt.onlineInfo?.meetingLink &&
                                !isCancelled && (
                                  <div className="mt-2 text-xs">
                                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)]">
                                      <Video className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Telehealth Visit Ready</span>
                                    </span>
                                  </div>
                                )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0 justify-end pt-3 md:pt-0 border-t md:border-t-0 border-[var(--border-hairline)]">
                            {!isCancelled && (
                              <button
                                type="button"
                                onClick={() => setSelectedPass(appt)}
                                className="btn-secondary text-xs px-3 min-h-[44px]"
                              >
                                <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>View Pass</span>
                              </button>
                            )}

                            {isCancelled && (
                              <Link href="/doctors" className="btn-secondary text-xs px-3 min-h-[44px]">
                                Rebook Visit
                              </Link>
                            )}

                            {!isCancelled && !isCompleted && (
                              isConfirming ? (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleConfirmCancel(appt._id)}
                                    className="min-h-[44px] px-3 rounded-md bg-[var(--danger)] text-white text-xs font-semibold cursor-pointer"
                                  >
                                    Confirm Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmCancelId(null)}
                                    className="btn-secondary text-xs px-2.5 min-h-[44px]"
                                  >
                                    Keep
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(appt._id)}
                                  className="btn-secondary text-xs px-3 min-h-[44px] text-[var(--danger)]"
                                >
                                  Cancel
                                </button>
                              )
                            )}
                          </div>
                        </article>
                      </RevealStagger>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </section>

      {/* Accessible Radix Dialog: Appointment Check-In Pass (Mobile Bottom Sheet) */}
      <Dialog.Root
        open={Boolean(selectedPass)}
        onOpenChange={(open) => {
          if (!open) setSelectedPass(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--scrim)]" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[88dvh] overflow-y-auto rounded-t-2xl sm:rounded-lg bg-[var(--bg-surface)] border-t sm:border border-[var(--border-hairline)] shadow-[var(--shadow-md)] focus:outline-none"
          >
            {selectedPass && (
              <>
                <div className="sticky top-0 z-10 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
                  <div
                    aria-hidden="true"
                    className="sm:hidden w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto mt-2.5"
                  />
                  <div className="flex items-start justify-between gap-2 p-5 pt-3 sm:pt-5">
                    <div>
                      <Dialog.Title className="font-display text-lg font-medium text-[var(--ink-primary)]">
                        Check-In Pass
                      </Dialog.Title>
                      <Dialog.Description className="text-xs font-mono tabular-nums text-[var(--ink-muted)] mt-0.5">
                        {selectedPass.bookingId}
                      </Dialog.Description>
                    </div>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close check-in pass"
                        className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-md flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="mb-5 p-4 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-center">
                    <div className="relative w-32 h-32 mx-auto bg-white p-2 rounded-md border border-[var(--border-hairline)]">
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
                    <p className="text-xs font-medium text-[var(--ink-secondary)] mt-3">
                      Present this code at clinic check-in
                    </p>
                  </div>

                  <dl className="space-y-2 text-xs text-[var(--ink-secondary)] mb-5">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[var(--ink-muted)]">Physician</dt>
                      <dd className="font-semibold text-[var(--ink-primary)] text-right">
                        {selectedPass.docData?.name}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[var(--ink-muted)]">Schedule</dt>
                      <dd className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums text-right">
                        {formatSlotDate(selectedPass.slotDate)}, {selectedPass.slotTime}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[var(--ink-muted)]">Location</dt>
                      <dd className="text-[var(--ink-primary)] text-right">
                        {selectedPass.docData?.address?.line1 || "NewCare Clinic"}
                      </dd>
                    </div>
                  </dl>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleDownloadSlip(selectedPass)}
                      className="btn-secondary text-xs min-h-[44px]"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download Slip</span>
                    </button>
                    <Dialog.Close asChild>
                      <button type="button" className="btn-primary text-xs min-h-[44px]">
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
