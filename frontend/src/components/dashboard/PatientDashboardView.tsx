"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Calendar,
  Clock,
  MapPin,
  Video,
  QrCode,
  Download,
  Plus,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { useStore, StoredAppointment } from "@/store/useStore";
import { RevealSection } from "@/components/MotionPrimitives";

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

function mapBackendAppointment(item: BackendAppointmentRecord): StoredAppointment {
  const status: StoredAppointment["status"] = item.cancelled
    ? "Cancelled"
    : item.isCompleted
      ? "Completed"
      : "Confirmed";
  const hospital = item.docData?.address
    ? [item.docData.address.line1, item.docData.address.line2].filter(Boolean).join(", ")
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
    createdAt: item.date ? new Date(item.date).toISOString() : new Date().toISOString(),
  };
}

export default function PatientDashboardView() {
  const { appointments, setAppointments, cancelAppointment } = useStore();
  const [selectedPass, setSelectedPass] = useState<StoredAppointment | null>(null);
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
        if (active && res.data?.success && Array.isArray(res.data.appointments)) {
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
    const isBackendRecord = !id.startsWith("appt-") && Boolean(localStorage.getItem("token"));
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

  const upcomingAppointments = appointments.filter((a) => a.status === "Confirmed");
  const cancelledAppointments = appointments.filter((a) => a.status === "Cancelled");
  const historyAppointments = appointments.filter((a) => a.status === "Completed");
  const completedCount = historyAppointments.length;
  const totalSpent = appointments
    .filter((a) => a.status !== "Cancelled")
    .reduce((sum, a) => sum + (a.amount || 0), 0);

  // Next up: earliest confirmed upcoming appointment (e.g. Today · 04:30 PM)
  const nextUp = upcomingAppointments.length > 0 ? upcomingAppointments[0] : null;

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {patientUser?.image ? (
            <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-[var(--border-hairline)] shrink-0">
              <Image
                src={patientUser.image}
                alt={patientUser.name || "Patient"}
                fill
                sizes="56px"
                className="object-cover object-top"
                unoptimized
              />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-lg bg-[var(--accent)] text-[var(--accent-foreground)] flex items-center justify-center font-display text-xl font-medium shrink-0">
              {patientUser?.name?.trim().charAt(0).toUpperCase() || "H"}
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              Patient Portal · <span className="font-mono tabular-nums">ID #NC-PT-9021</span>
            </p>
            <h2 className="font-display text-xl font-medium text-[var(--ink-primary)] mt-0.5">
              {patientUser?.name || "Hannah Morales"}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Scheduled visits, check-in passes, and clinical visit summaries
            </p>
          </div>
        </div>

        <Link href="/doctors" className="btn-primary text-sm self-stretch sm:self-auto min-h-[44px]">
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Book Specialist Visit</span>
        </Link>
      </div>

      {/* Compact KPI Strip */}
      <div className="card p-4 sm:p-5">
        <div className="flex flex-col md:flex-row gap-4 md:gap-6 text-center md:text-left">
          {[
            { label: "Upcoming Visits", value: upcomingAppointments.length },
            { label: "Completed Visits", value: completedCount },
            { label: "Consultation Spend", value: `$${totalSpent}` },
            { label: "Total Records", value: appointments.length },
          ].map((kpi, idx) => (
            <div
              key={kpi.label}
              className={`flex-1 flex flex-col justify-center py-3 md:py-0 border-b md:border-b-0 ${
                idx < 3 ? "md:border-r-[var(--border-hairline)]" : ""
              }`}
            >
              <span className="text-[10px] text-[var(--ink-muted)] uppercase tracking-[0.12em] block mb-1">
                {kpi.label}
              </span>
              <p className="font-mono text-xl font-semibold text-[var(--ink-primary)] tabular-nums leading-none">
                {kpi.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Active "Next Up" Banner */}
      {nextUp && (
        <RevealSection className="mb-5">
          <div
            className="card p-4 sm:p-5 rounded-lg border border-[var(--accent-border)] border-l-4 border-[var(--accent)] bg-[var(--accent-soft)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold text-[var(--accent)] uppercase tracking-[0.12em] mb-1">
                  Next Up
                </p>
                <p className="font-display text-base font-medium text-[var(--ink-primary)] mb-1">
                  {nextUp.doctorName}
                </p>
                <p className="text-xs text-[var(--ink-secondary)] flex items-center gap-1.5">
                  <Clock
                    className="w-3.5 h-3.5 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                  <span className="font-mono tabular-nums">{nextUp.slotDate}</span>{" · "}
                  <span className="font-mono tabular-nums">{nextUp.slotTime}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPass(nextUp)}
                className="btn-primary text-xs px-4 min-h-[44px]"
              >
                <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Digital Pass</span>
              </button>
            </div>
          </div>
        </RevealSection>
      )}

      {/* Upcoming Visits */}
      <RevealSection>
        <h3 className="font-display text-lg font-medium text-[var(--ink-primary)] mb-3">
          Upcoming Consultations (<span className="font-mono tabular-nums">{upcomingAppointments.length}</span>)
        </h3>

        {upcomingAppointments.length === 0 ? (
          <div className="card p-8 text-center">
            <Calendar className="w-7 h-7 text-[var(--ink-muted)] mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm font-semibold text-[var(--ink-primary)]">
              No upcoming consultations
            </p>
            <p className="text-xs text-[var(--ink-secondary)] mt-1 mb-5">
              Select a board-certified specialist to schedule an in-clinic or video visit.
            </p>
            <Link href="/doctors" className="btn-primary text-xs min-h-[44px]">
              Browse Specialists
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingAppointments.map((appt) => {
              const isConfirming = confirmCancelId === appt.id;
              return (
                <div
                  key={appt.id}
                  className="card card-interactive p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-[var(--border-hairline)] shrink-0">
                      <Image
                        src={appt.doctorAvatar}
                        alt={appt.doctorName}
                        fill
                        sizes="56px"
                        className="object-cover object-top"
                        unoptimized
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--accent)] font-semibold">
                        {appt.doctorSpecialty} ·{" "}
                        <span className="font-mono text-[var(--ink-muted)] font-normal tabular-nums">
                          {appt.bookingId}
                        </span>
                      </p>
                      <h4 className="font-display text-base font-medium text-[var(--ink-primary)] truncate">
                        {appt.doctorName}
                      </h4>
                      <p className="text-xs text-[var(--ink-secondary)] truncate">
                        {appt.doctorHospital}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs space-y-1 text-[var(--ink-secondary)]">
                    <div className="flex items-center gap-2 font-semibold text-[var(--ink-primary)]">
                      <Calendar className="w-3.5 h-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
                      <span>{appt.slotDate}</span>
                      <Clock className="w-3.5 h-3.5 text-[var(--ink-muted)] ml-1" aria-hidden="true" />
                      <span className="font-mono tabular-nums">{appt.slotTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {appt.consultationType === "HD Video Consultation" ? (
                        <>
                          <Video className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                          <span>Telehealth Video</span>
                        </>
                      ) : (
                        <>
                          <MapPin className="w-3.5 h-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
                          <span>In-Clinic ({appt.roomNumber || "Suite 402"})</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-[var(--border-hairline)] justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedPass(appt)}
                      className="btn-primary text-xs px-3 min-h-[44px]"
                    >
                      <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Digital Pass</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadSlip(appt)}
                      className="btn-secondary text-xs px-3 min-h-[44px]"
                      aria-label={`Download confirmation slip for ${appt.bookingId}`}
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={cancellingId === appt.id}
                          onClick={() => void handleCancelAppointment(appt.id)}
                          className="min-h-[44px] px-3 rounded-md bg-[var(--danger)] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                        >
                          {cancellingId === appt.id ? "Cancelling..." : "Confirm Cancel"}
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
                        onClick={() => setConfirmCancelId(appt.id)}
                        className="btn-secondary text-xs px-3 min-h-[44px] text-[var(--danger)]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </RevealSection>

      {/* Cancelled / Rescheduled */}
      {cancelledAppointments.length > 0 && (
        <RevealSection delay={0.08}>
          <h3 className="font-display text-lg font-medium text-[var(--ink-primary)] mb-3">
            Cancelled / Rescheduled (<span className="font-mono tabular-nums">{cancelledAppointments.length}</span>)
          </h3>
          <div className="space-y-2.5">
            {cancelledAppointments.map((appt) => (
              <div
                key={appt.id}
                className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-11 h-11 rounded-md overflow-hidden border border-[var(--border-hairline)] shrink-0">
                    <Image
                      src={appt.doctorAvatar}
                      alt={appt.doctorName}
                      fill
                      sizes="44px"
                      className="object-cover object-top"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                      {appt.doctorName} · {appt.doctorSpecialty}
                    </h4>
                    <p className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                      {appt.slotDate} · {appt.slotTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <span className="badge-clinical badge-danger">
                    Cancelled
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDownloadSlip(appt)}
                    aria-label={`Download receipt for ${appt.bookingId}`}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </RevealSection>
      )}

      {/* Consultation History */}
      {historyAppointments.length > 0 && (
        <RevealSection delay={0.08}>
          <h3 className="font-display text-lg font-medium text-[var(--ink-primary)] mb-3">
            Consultation History (<span className="font-mono tabular-nums">{historyAppointments.length}</span>)
          </h3>
          <div className="space-y-2.5">
            {historyAppointments.map((appt) => (
              <div
                key={appt.id}
                className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-11 h-11 rounded-md overflow-hidden border border-[var(--border-hairline)] shrink-0">
                    <Image
                      src={appt.doctorAvatar}
                      alt={appt.doctorName}
                      fill
                      sizes="44px"
                      className="object-cover object-top"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                      {appt.doctorName} · {appt.doctorSpecialty}
                    </h4>
                    <p className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                      {appt.slotDate} · {appt.slotTime}
                    </p>
                    {appt.notes && (
                      <p className="text-xs text-[var(--success)] mt-1">
                        Note: {appt.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <span className="badge-clinical badge-verified">
                    Completed
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDownloadSlip(appt)}
                    aria-label={`Download receipt for ${appt.bookingId}`}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </RevealSection>
      )}

      {/* Accessible Radix Dialog: Digital Pass (Mobile Bottom Sheet) */}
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
                        aria-label="Close pass dialog"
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
                          `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${selectedPass.bookingId}`
                        }
                        alt={`Check-in QR code for ${selectedPass.bookingId}`}
                        fill
                        className="object-contain p-1"
                        unoptimized
                      />
                    </div>
                    <p className="text-xs font-medium text-[var(--ink-secondary)] mt-3">
                      Scan at clinic reception on arrival
                    </p>
                  </div>

                  <dl className="space-y-2 text-xs text-[var(--ink-secondary)] mb-5">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[var(--ink-muted)]">Physician</dt>
                      <dd className="font-semibold text-[var(--ink-primary)] text-right">
                        {selectedPass.doctorName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[var(--ink-muted)]">Schedule</dt>
                      <dd className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums text-right">
                        {selectedPass.slotDate}, {selectedPass.slotTime}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[var(--ink-muted)]">Patient</dt>
                      <dd className="text-[var(--ink-primary)] text-right">
                        {selectedPass.patientName}
                      </dd>
                    </div>
                  </dl>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleDownloadSlip(selectedPass)}
                      className="btn-secondary text-xs min-h-[44px]"
                    >
                      Download Slip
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
