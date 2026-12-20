"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import {
  Activity,
  Calendar,
  CheckCircle2,
  Download,
  QrCode,
  Wallet,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { useStore, StoredAppointment } from "@/store/useStore";
import { TACTILE_TAP } from "@/lib/motion";

interface BackendAppointmentRecord {
  _id: string;
  docId?: string;
  slotDate: string;
  slotTime: string;
  amount?: number;
  date?: number;
  cancelled?: boolean;
  payment?: boolean;
  isCompleted?: boolean;
  appointmentType?: string;
  userData?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  docData?: {
    name?: string;
    speciality?: string;
    degree?: string;
    image?: string;
    address?: { line1?: string; line2?: string };
  };
  onlineInfo?: { meetingLink?: string } | null;
  offlineInfo?: { place?: string; location?: string } | null;
  prescription?: { diagnosis?: string; notes?: string } | null;
}

function mapBackendAppointment(
  item: BackendAppointmentRecord
): StoredAppointment {
  const status: StoredAppointment["status"] = item.cancelled
    ? "Cancelled"
    : item.isCompleted
      ? "Completed"
      : "Confirmed";
  const hospital = item.docData?.address
    ? [item.docData.address.line1, item.docData.address.line2]
        .filter(Boolean)
        .join(", ")
    : "NewCare Clinical Network";
  const shortId = item._id.slice(-6).toUpperCase();
  const isOnline = item.appointmentType === "online";

  return {
    id: item._id,
    bookingId: `NC-${shortId}`,
    doctorId: item.docId || "",
    doctorName: item.docData?.name || "Assigned Specialist",
    doctorSpecialty: item.docData?.speciality || "General Physician",
    doctorHospital: hospital || "NewCare Clinical Network",
    doctorAvatar: item.docData?.image || "/assets/doc2.png",
    doctorDegree: item.docData?.degree || "MD",
    patientName: item.userData?.name || "Patient",
    patientEmail: item.userData?.email || "",
    patientPhone: item.userData?.phone || "",
    patientAge: 35,
    reason: item.prescription?.diagnosis || "Scheduled clinical consultation",
    symptoms: [],
    consultationType: isOnline ? "HD Video Consultation" : "In-Clinic Visit",
    slotDate: item.slotDate,
    slotTime: item.slotTime,
    amount: item.amount ?? 0,
    status,
    paymentStatus: item.payment ? "Paid" : "Pending",
    notes: item.prescription?.notes || undefined,
    meetingLink: item.onlineInfo?.meetingLink,
    roomNumber: !isOnline ? item.offlineInfo?.place || "Main Clinic" : undefined,
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=NC-${shortId}`,
    createdAt: item.date
      ? new Date(item.date).toISOString()
      : new Date().toISOString(),
  };
}

export default function PatientDashboardView() {
  const prefersReducedMotion = useReducedMotion();
  const { appointments, setAppointments, cancelAppointment } = useStore();
  const [selectedPass, setSelectedPass] = useState<StoredAppointment | null>(
    null
  );
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [patientUser, setPatientUser] = useState<{
    name?: string;
    email?: string;
    image?: string;
  } | null>(null);

  useEffect(() => {
    let active = true;

    const syncAppointments = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const res = await api.get<{
          success?: boolean;
          appointments?: BackendAppointmentRecord[];
        }>("/api/user/appointments");
        if (
          active &&
          res.data?.success &&
          Array.isArray(res.data.appointments)
        ) {
          setAppointments(res.data.appointments.map(mapBackendAppointment));
        }
      } catch (err) {
        console.error("Failed to sync patient appointments:", err);
      }
    };

    const checkUser = () => {
      const stored = localStorage.getItem("userData");
      if (stored) {
        try {
          setPatientUser(JSON.parse(stored));
        } catch {
          setPatientUser(null);
        }
      } else {
        setPatientUser(null);
      }
      void syncAppointments();
    };

    checkUser();
    window.addEventListener("authChange", checkUser);
    return () => {
      active = false;
      window.removeEventListener("authChange", checkUser);
    };
  }, [setAppointments]);

  const handleCancelAppointment = async (id: string) => {
    const isBackendRecord =
      !id.startsWith("appt-") && Boolean(localStorage.getItem("token"));
    if (isBackendRecord) {
      setCancellingId(id);
      try {
        const res = await api.post<{ success?: boolean; message?: string }>(
          "/api/user/cancel-appointment",
          { appointmentId: id }
        );
        if (!res.data?.success) {
          toast.error(res.data?.message || "Unable to cancel appointment.");
          return;
        }
      } catch (err) {
        console.error("Failed to cancel appointment:", err);
        toast.error("Unable to cancel appointment. Please try again.");
        return;
      } finally {
        setCancellingId(null);
      }
    }
    cancelAppointment(id);
    setConfirmCancelId(null);
    toast.success("Appointment cancelled.");
  };

  // Strict status separation: cancelled appointments never appear in consultation history
  const upcomingAppointments = appointments.filter(
    (a) => a.status === "Confirmed"
  );
  const cancelledAppointments = appointments.filter(
    (a) => a.status === "Cancelled"
  );
  const historyAppointments = appointments.filter(
    (a) => a.status === "Completed"
  );
  const completedCount = historyAppointments.length;
  const totalSpent = appointments
    .filter((a) => a.status !== "Cancelled")
    .reduce((sum, a) => sum + (a.amount || 0), 0);

  const handleDownloadSlip = (appt: StoredAppointment) => {
    const slipText = [
      "NEWCARE APPOINTMENT CONFIRMATION",
      "================================",
      `Booking ID: ${appt.bookingId}`,
      `Status: ${appt.status.toUpperCase()}`,
      `Date & Time: ${appt.slotDate} at ${appt.slotTime}`,
      `Format: ${appt.consultationType}`,
      `Physician: ${appt.doctorName} (${appt.doctorSpecialty})`,
      `Clinic: ${appt.doctorHospital}`,
      `Patient: ${appt.patientName} (Age ${appt.patientAge})`,
      `Fee: $${appt.amount} USD`,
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

  const kpis = [
    {
      label: "Upcoming visits",
      value: upcomingAppointments.length,
      icon: Calendar,
    },
    {
      label: "Completed visits",
      value: completedCount,
      icon: CheckCircle2,
    },
    {
      label: "Consultation spend",
      value: `$${totalSpent.toLocaleString("en-US")}`,
      icon: Wallet,
    },
    {
      label: "Total records",
      value: appointments.length,
      icon: Activity,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Elevated patient identity bar */}
      <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-5 sm:p-6 shadow-[var(--nc-shadow-sm)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {patientUser?.image ? (
            <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] dark:ring-1 dark:ring-white/15 shrink-0">
              <Image
                src={patientUser.image}
                alt={patientUser.name || "Patient"}
                fill
                loading="eager"
                sizes="56px"
                className="object-cover object-top"
                unoptimized
              />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-xl bg-[var(--nc-accent)] text-[var(--nc-accent-fg)] flex items-center justify-center font-display font-bold text-2xl shrink-0 shadow-[var(--nc-shadow-sm)]">
              {patientUser?.name?.trim().charAt(0).toUpperCase() || "H"}
            </div>
          )}

          <div className="min-w-0">
            <h2 className="font-display text-[1.5rem] sm:text-[1.75rem] font-bold tracking-[-0.02em] leading-[1.12] text-[var(--nc-ink)] truncate">
              {patientUser?.name || "Hannah Morales"}
            </h2>
            <p className="text-sm text-[var(--nc-ink-muted)] mt-0.5">
              Patient ID{" "}
              <span className="font-mono font-medium tabular-nums text-[var(--nc-ink-secondary)]">
                NC-PT-9021
              </span>
            </p>
          </div>
        </div>

        <Link
          href="/doctors"
          className="btn-primary text-sm self-start sm:self-auto"
        >
          Book specialist visit
        </Link>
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

      {/* Upcoming Consultations */}
      <section aria-labelledby="upcoming-heading">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h3
            id="upcoming-heading"
            className="font-display text-[1.375rem] sm:text-[1.5rem] font-bold tracking-[-0.02em] text-[var(--nc-ink)]"
          >
            Upcoming Consultations
          </h3>
          <span className="text-sm text-[var(--nc-ink-muted)]">
            <span className="font-mono tabular-nums font-medium text-[var(--nc-ink)]">
              {upcomingAppointments.length}
            </span>{" "}
            scheduled
          </span>
        </div>

        {upcomingAppointments.length === 0 ? (
          <div className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-8 shadow-[var(--nc-shadow-sm)]">
            <p className="text-base font-semibold text-[var(--nc-ink)]">
              No upcoming consultations
            </p>
            <p className="text-sm text-[var(--nc-ink-muted)] mt-1 mb-5 max-w-[48ch]">
              Select a board-certified specialist to schedule an in-clinic or
              video visit.
            </p>
            <Link href="/doctors" className="btn-primary text-sm">
              Browse specialists
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingAppointments.map((appt, idx) => {
              const isConfirming = confirmCancelId === appt.id;
              const isFirstUpcoming = idx === 0;
              return (
                <article
                  key={appt.id}
                  className={`rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-5 shadow-[var(--nc-shadow-sm)] grid grid-cols-1 lg:grid-cols-12 gap-5 items-center ${
                    isFirstUpcoming
                      ? "border-l-4 border-l-[var(--nc-accent)]"
                      : ""
                  }`}
                >
                  <div className="lg:col-span-5 flex items-start gap-4 min-w-0">
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] dark:ring-1 dark:ring-white/15 shrink-0">
                      <Image
                        src={appt.doctorAvatar}
                        alt={appt.doctorName}
                        fill
                        loading="eager"
                        sizes="56px"
                        className="object-cover object-top dark:brightness-[0.95]"
                        unoptimized
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-display text-[1.125rem] font-bold tracking-[-0.02em] leading-[1.2] text-[var(--nc-ink)] truncate">
                        {appt.doctorName}
                      </h4>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="badge-clinical badge-info">
                          {appt.doctorSpecialty}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--nc-ink-muted)] mt-1.5 truncate">
                        {appt.doctorHospital}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-3 text-sm space-y-1">
                    <p className="font-mono font-medium text-[var(--nc-ink)] tabular-nums">
                      {appt.slotDate}, {appt.slotTime}
                    </p>
                    <p className="text-xs text-[var(--nc-ink-secondary)]">
                      {appt.consultationType === "HD Video Consultation"
                        ? "Telehealth video"
                        : `In-clinic (${appt.roomNumber || "Suite 402"})`}
                    </p>
                    <p className="font-mono text-xs text-[var(--nc-ink-muted)] tabular-nums">
                      {appt.bookingId}
                    </p>
                  </div>

                  <div className="lg:col-span-4 flex flex-wrap items-center gap-2 lg:justify-end">
                    <motion.button
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : TACTILE_TAP}
                      onClick={() => setSelectedPass(appt)}
                      className="btn-primary text-xs px-3.5 min-h-[44px]"
                    >
                      <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Digital pass</span>
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => handleDownloadSlip(appt)}
                      className="btn-secondary text-xs px-3 min-h-[44px]"
                      aria-label={`Download confirmation slip for ${appt.bookingId}`}
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={cancellingId === appt.id}
                          onClick={() => void handleCancelAppointment(appt.id)}
                          className="min-h-[44px] px-3 rounded-lg bg-[var(--nc-danger-solid)] text-white text-xs font-medium cursor-pointer disabled:opacity-50 hover:opacity-95 transition-opacity"
                        >
                          {cancellingId === appt.id
                            ? "Cancelling..."
                            : "Confirm cancel"}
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
                        onClick={() => setConfirmCancelId(appt.id)}
                        className="btn-secondary text-xs px-3 min-h-[44px] text-[var(--nc-error)] border-[var(--nc-error-border)] hover:bg-[var(--nc-error-bg)] hover:border-[var(--nc-error-border)] hover:text-[var(--nc-error)]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Cancelled / Rescheduled */}
      {cancelledAppointments.length > 0 && (
        <section aria-labelledby="cancelled-heading">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h3
              id="cancelled-heading"
              className="font-display text-[1.375rem] sm:text-[1.5rem] font-bold tracking-[-0.02em] text-[var(--nc-ink)]"
            >
              Cancelled / Rescheduled
            </h3>
            <span className="text-sm text-[var(--nc-ink-muted)]">
              <span className="font-mono tabular-nums font-medium text-[var(--nc-ink)]">
                {cancelledAppointments.length}
              </span>{" "}
              record{cancelledAppointments.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="space-y-3">
            {cancelledAppointments.map((appt) => (
              <div
                key={appt.id}
                className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-4 sm:p-5 shadow-[var(--nc-shadow-sm)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] dark:ring-1 dark:ring-white/15 shrink-0">
                    <Image
                      src={appt.doctorAvatar}
                      alt={appt.doctorName}
                      fill
                      loading="eager"
                      sizes="48px"
                      className="object-cover object-top dark:brightness-[0.95]"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[15px] font-semibold text-[var(--nc-ink)] truncate">
                      {appt.doctorName}
                    </h4>
                    <p className="text-sm text-[var(--nc-ink-muted)]">
                      {appt.doctorSpecialty} ·{" "}
                      <span className="font-mono text-xs tabular-nums">
                        {appt.slotDate}, {appt.slotTime}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
                  <span className="badge-clinical badge-danger">Cancelled</span>
                  <button
                    type="button"
                    onClick={() => handleDownloadSlip(appt)}
                    aria-label={`Download receipt for ${appt.bookingId}`}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border border-[var(--nc-border-strong)] bg-[var(--nc-surface)] flex items-center justify-center text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] hover:text-[var(--nc-accent-link)] cursor-pointer transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Consultation History */}
      {historyAppointments.length > 0 && (
        <section aria-labelledby="history-heading">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h3
              id="history-heading"
              className="font-display text-[1.375rem] sm:text-[1.5rem] font-bold tracking-[-0.02em] text-[var(--nc-ink)]"
            >
              Consultation History
            </h3>
            <span className="text-sm text-[var(--nc-ink-muted)]">
              <span className="font-mono tabular-nums font-medium text-[var(--nc-ink)]">
                {historyAppointments.length}
              </span>{" "}
              completed
            </span>
          </div>

          <div className="space-y-3">
            {historyAppointments.map((appt) => (
              <div
                key={appt.id}
                className="rounded-2xl bg-[var(--nc-surface)] border border-[var(--nc-border)] p-4 sm:p-5 shadow-[var(--nc-shadow-sm)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[var(--nc-surface-subtle)] border border-[var(--nc-border)] dark:ring-1 dark:ring-white/15 shrink-0">
                    <Image
                      src={appt.doctorAvatar}
                      alt={appt.doctorName}
                      fill
                      loading="eager"
                      sizes="48px"
                      className="object-cover object-top dark:brightness-[0.95]"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[15px] font-semibold text-[var(--nc-ink)] truncate">
                      {appt.doctorName}
                    </h4>
                    <p className="text-sm text-[var(--nc-ink-muted)]">
                      {appt.doctorSpecialty} ·{" "}
                      <span className="font-mono text-xs tabular-nums">
                        {appt.slotDate}, {appt.slotTime}
                      </span>
                    </p>
                    {appt.notes && (
                      <p className="text-sm text-[var(--nc-ink-secondary)] mt-1.5 max-w-[60ch]">
                        Note: {appt.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
                  <span className="badge-clinical badge-completed">
                    Completed
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDownloadSlip(appt)}
                    aria-label={`Download receipt for ${appt.bookingId}`}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border border-[var(--nc-border-strong)] bg-[var(--nc-surface)] flex items-center justify-center text-[var(--nc-ink)] hover:border-[var(--nc-accent-border)] hover:bg-[var(--nc-accent-soft)] hover:text-[var(--nc-accent-link)] cursor-pointer transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Radix Dialog: Digital Pass */}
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
                      aria-label="Close pass dialog"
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
                          `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${selectedPass.bookingId}`
                        }
                        alt={`Check-in QR code for ${selectedPass.bookingId}`}
                        fill
                        className="object-contain p-1"
                        unoptimized
                      />
                    </div>
                    <p className="text-xs text-[var(--nc-ink-muted)] mt-3">
                      Scan at clinic reception on arrival
                    </p>
                  </div>

                  <dl className="rounded-xl border border-[var(--nc-border)] px-4 divide-y divide-[var(--nc-border)] text-sm mb-6">
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[var(--nc-ink-muted)]">Physician</dt>
                      <dd className="font-medium text-[var(--nc-ink)] text-right">
                        {selectedPass.doctorName}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[var(--nc-ink-muted)]">Schedule</dt>
                      <dd className="font-mono text-[var(--nc-ink)] tabular-nums text-right">
                        {selectedPass.slotDate}, {selectedPass.slotTime}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[var(--nc-ink-muted)]">Patient</dt>
                      <dd className="text-[var(--nc-ink)] text-right">
                        {selectedPass.patientName}
                      </dd>
                    </div>
                  </dl>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleDownloadSlip(selectedPass)}
                      className="btn-secondary text-sm min-h-[44px] px-3"
                    >
                      Download slip
                    </button>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="btn-primary text-sm min-h-[44px] px-3"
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
