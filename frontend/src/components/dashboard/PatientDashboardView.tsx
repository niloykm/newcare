"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { Download, QrCode, X } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { useStore, StoredAppointment } from "@/store/useStore";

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

  return (
    <div className="space-y-10">
      {/* Patient identity bar */}
      <div className="pb-6 border-b border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {patientUser?.image ? (
            <div className="loom-photo relative w-14 h-14 overflow-hidden bg-[var(--color-paper-2)] shrink-0">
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
            <div className="w-14 h-14 bg-[var(--color-accent)] text-[var(--color-accent-ink)] flex items-center justify-center font-display text-2xl shrink-0">
              {patientUser?.name?.trim().charAt(0).toUpperCase() || "H"}
            </div>
          )}

          <div className="min-w-0">
            <h2 className="font-display text-[1.75rem] font-normal leading-[1.08] text-[var(--color-ink)] truncate">
              {patientUser?.name || "Hannah Morales"}
            </h2>
            <p className="text-sm text-[var(--color-muted)] mt-0.5">
              Patient portal,{" "}
              <span className="font-mono tabular-nums">NC-PT-9021</span>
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

      {/* KPI ledger strip */}
      <div className="border-t-2 border-[var(--color-rule-ink)] border-b border-[var(--color-rule)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-rule)]">
        {[
          { label: "Upcoming visits", value: upcomingAppointments.length },
          { label: "Completed visits", value: completedCount },
          {
            label: "Consultation spend",
            value: `$${totalSpent.toLocaleString("en-US")}`,
          },
          { label: "Total records", value: appointments.length },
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

      {/* Upcoming consultations */}
      <section aria-labelledby="upcoming-heading">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h3
            id="upcoming-heading"
            className="font-display text-[1.75rem] font-normal text-[var(--color-ink)]"
          >
            Upcoming consultations
          </h3>
          <span className="text-sm text-[var(--color-muted)]">
            <span className="font-mono tabular-nums">
              {upcomingAppointments.length}
            </span>{" "}
            scheduled
          </span>
        </div>

        {upcomingAppointments.length === 0 ? (
          <div className="border-t-2 border-[var(--color-rule-ink)] border-b border-[var(--color-rule)] py-10">
            <p className="text-base font-medium text-[var(--color-ink)]">
              No upcoming consultations
            </p>
            <p className="text-sm text-[var(--color-muted)] mt-1 mb-5 max-w-[48ch]">
              Select a board-certified specialist to schedule an in-clinic or video visit.
            </p>
            <Link href="/doctors" className="btn-primary text-sm">
              Browse specialists
            </Link>
          </div>
        ) : (
          <div className="border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
            {upcomingAppointments.map((appt) => {
              const isConfirming = confirmCancelId === appt.id;
              return (
                <article
                  key={appt.id}
                  className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
                >
                  <div className="lg:col-span-5 flex items-start gap-4 min-w-0">
                    <div className="loom-photo relative w-[52px] h-[52px] overflow-hidden bg-[var(--color-paper-2)] shrink-0">
                      <Image
                        src={appt.doctorAvatar}
                        alt={appt.doctorName}
                        fill
                        loading="eager"
                        sizes="52px"
                        className="object-cover object-top"
                        unoptimized
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-display text-[1.375rem] leading-[1.12] text-[var(--color-ink)] truncate">
                        {appt.doctorName}
                      </h4>
                      <p className="text-sm text-[var(--color-ink-2)] mt-0.5">
                        {appt.doctorSpecialty}
                      </p>
                      <p className="text-xs text-[var(--color-muted)] mt-0.5 truncate">
                        {appt.doctorHospital}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-3 text-sm space-y-1">
                    <p className="font-mono font-medium text-[var(--color-ink)] tabular-nums">
                      {appt.slotDate}, {appt.slotTime}
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {appt.consultationType === "HD Video Consultation"
                        ? "Telehealth video"
                        : `In-clinic (${appt.roomNumber || "Suite 402"})`}
                    </p>
                    <p className="font-mono text-xs text-[var(--color-muted)] tabular-nums">
                      {appt.bookingId}
                    </p>
                  </div>

                  <div className="lg:col-span-4 flex flex-wrap items-center gap-2 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedPass(appt)}
                      className="btn-primary text-xs px-3.5 min-h-[44px]"
                    >
                      <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Digital pass</span>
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
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={cancellingId === appt.id}
                          onClick={() => void handleCancelAppointment(appt.id)}
                          className="min-h-[44px] px-3 bg-[var(--color-error)] text-[var(--color-paper)] text-xs font-medium cursor-pointer disabled:opacity-50"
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
                        className="btn-secondary text-xs px-3 min-h-[44px] text-[var(--color-error)] border-[var(--color-error-border)]"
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

      {/* Cancelled and rescheduled */}
      {cancelledAppointments.length > 0 && (
        <section aria-labelledby="cancelled-heading">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h3
              id="cancelled-heading"
              className="font-display text-[1.75rem] font-normal text-[var(--color-ink)]"
            >
              Cancelled and rescheduled
            </h3>
            <span className="text-sm text-[var(--color-muted)]">
              <span className="font-mono tabular-nums">
                {cancelledAppointments.length}
              </span>{" "}
              record{cancelledAppointments.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
            {cancelledAppointments.map((appt) => (
              <div
                key={appt.id}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="loom-photo relative w-11 h-11 overflow-hidden bg-[var(--color-paper-2)] shrink-0">
                    <Image
                      src={appt.doctorAvatar}
                      alt={appt.doctorName}
                      fill
                      loading="eager"
                      sizes="44px"
                      className="object-cover object-top"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[15px] font-medium text-[var(--color-ink)] truncate">
                      {appt.doctorName}
                    </h4>
                    <p className="text-sm text-[var(--color-muted)]">
                      {appt.doctorSpecialty},{" "}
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
                    className="w-11 h-11 min-w-[44px] min-h-[44px] border border-[var(--color-field-edge)] bg-[var(--color-paper)] flex items-center justify-center text-[var(--color-ink)] hover:border-[var(--color-accent-link)] hover:text-[var(--color-accent-link)] cursor-pointer transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Consultation history */}
      {historyAppointments.length > 0 && (
        <section aria-labelledby="history-heading">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h3
              id="history-heading"
              className="font-display text-[1.75rem] font-normal text-[var(--color-ink)]"
            >
              Consultation history
            </h3>
            <span className="text-sm text-[var(--color-muted)]">
              <span className="font-mono tabular-nums">
                {historyAppointments.length}
              </span>{" "}
              completed
            </span>
          </div>

          <div className="border-t-2 border-[var(--color-rule-ink)] divide-y divide-[var(--color-rule)] border-b border-[var(--color-rule)]">
            {historyAppointments.map((appt) => (
              <div
                key={appt.id}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="loom-photo relative w-11 h-11 overflow-hidden bg-[var(--color-paper-2)] shrink-0">
                    <Image
                      src={appt.doctorAvatar}
                      alt={appt.doctorName}
                      fill
                      loading="eager"
                      sizes="44px"
                      className="object-cover object-top"
                      unoptimized
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[15px] font-medium text-[var(--color-ink)] truncate">
                      {appt.doctorName}
                    </h4>
                    <p className="text-sm text-[var(--color-muted)]">
                      {appt.doctorSpecialty},{" "}
                      <span className="font-mono text-xs tabular-nums">
                        {appt.slotDate}, {appt.slotTime}
                      </span>
                    </p>
                    {appt.notes && (
                      <p className="text-sm text-[var(--color-ink-2)] mt-1 max-w-[60ch]">
                        Note: {appt.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
                  <span className="badge-clinical badge-verified">
                    Completed
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDownloadSlip(appt)}
                    aria-label={`Download receipt for ${appt.bookingId}`}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] border border-[var(--color-field-edge)] bg-[var(--color-paper)] flex items-center justify-center text-[var(--color-ink)] hover:border-[var(--color-accent-link)] hover:text-[var(--color-accent-link)] cursor-pointer transition-colors"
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
          <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[var(--color-scrim)]" />
          <Dialog.Content
            data-lenis-prevent
            className="dialog-sheet fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 z-50 w-full sm:w-[calc(100%-2rem)] sm:max-w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 max-h-[90dvh] overflow-y-auto bg-[var(--color-paper)] border-2 border-[var(--color-rule-ink)] focus:outline-none"
          >
            {selectedPass && (
              <>
                <div className="sticky top-0 z-10 bg-[var(--color-paper)] border-b-2 border-[var(--color-rule-ink)] flex items-start justify-between gap-3 p-5">
                  <div>
                    <Dialog.Title className="font-display text-[1.625rem] font-normal leading-tight text-[var(--color-ink)]">
                      Check-in pass
                    </Dialog.Title>
                    <Dialog.Description className="text-xs font-mono tabular-nums text-[var(--color-muted)] mt-1">
                      {selectedPass.bookingId}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close pass dialog"
                      className="w-11 h-11 min-w-[44px] min-h-[44px] border border-[var(--color-field-edge)] flex items-center justify-center text-[var(--color-ink)] hover:border-[var(--color-accent-link)] cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="p-6">
                  <div className="mb-6 p-5 bg-[var(--color-paper-2)] border-t border-b border-[var(--color-rule)] text-center">
                    <div className="relative w-32 h-32 mx-auto bg-[var(--color-qr-plate)] p-2 border border-[var(--color-rule-ink)]">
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
                    <p className="text-xs text-[var(--color-muted)] mt-3">
                      Scan at clinic reception on arrival
                    </p>
                  </div>

                  <dl className="divide-y divide-[var(--color-rule)] border-t border-b border-[var(--color-rule)] text-sm mb-6">
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[var(--color-muted)]">Physician</dt>
                      <dd className="font-medium text-[var(--color-ink)] text-right">
                        {selectedPass.doctorName}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[var(--color-muted)]">Schedule</dt>
                      <dd className="font-mono text-[var(--color-ink)] tabular-nums text-right">
                        {selectedPass.slotDate}, {selectedPass.slotTime}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-3">
                      <dt className="text-[var(--color-muted)]">Patient</dt>
                      <dd className="text-[var(--color-ink)] text-right">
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
