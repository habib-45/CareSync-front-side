"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileHeart,
  FileText,
  Heart,
  IndianRupee,
  MapPin,
  MessageSquareHeart,
  Paperclip,
  Pill,
  ReceiptText,
  RefreshCw,
  Star,
  Stethoscope,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  APPOINTMENT_STATUS_STYLES,
  PAYMENT_STATUS_STYLES,
  departmentName,
  HOSPITAL,
} from "@/lib/constants";
import {
  formatDate,
  formatDateLong,
  formatDateTime,
  formatMoney,
  formatTime,
  greeting,
  todayISO,
} from "@/lib/format";
import { downloadPaymentReceipt, downloadPrescriptionPdf } from "@/lib/pdf";
import { DashboardPageHeader, EmptyState, StatCard } from "@/components/dashboard/page-header";
import { DoctorCard } from "@/components/doctor-card";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Modal } from "@/components/ui/modal";
import { Skeleton, Spinner } from "@/components/ui/spinner";
import type { Appointment, Doctor, Payment, Review } from "@/lib/types";
import { cn } from "@/lib/utils";

type TabKey = "appointments" | "payments" | "saved";
type AppointmentFilter = "all" | "upcoming" | "completed" | "cancelled";

interface MyAppointmentsResponse {
  appointments: Appointment[];
  payments: Payment[];
}

interface WishlistResponse {
  doctors: Doctor[];
}

interface InitPaymentResponse {
  gatewayUrl: string;
  transactionId: string;
}

function StatusPill({ status }: { status: string }) {
  const style = APPOINTMENT_STATUS_STYLES[status] || {
    label: status,
    className: "bg-secondary text-secondary-foreground border-border",
    dot: "bg-muted-foreground",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold",
        style.className
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {style.label}
    </span>
  );
}

function PayStatusPill({ status }: { status: string }) {
  const style = PAYMENT_STATUS_STYLES[status] || {
    label: status,
    className: "bg-secondary text-secondary-foreground border-border",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold", style.className)}>
      {style.label}
    </span>
  );
}

function isUpcoming(a: Appointment): boolean {
  if (a.status === "cancelled" || a.status === "completed") return false;
  const today = todayISO();
  if (a.date > today) return true;
  if (a.date < today) return false;
  const now = new Date();
  const [h, m] = a.startTime.split(":").map(Number);
  return h * 60 + m > now.getHours() * 60 + now.getMinutes();
}

function holdMinutesLeft(holdExpiresAt?: string): number {
  if (!holdExpiresAt) return 0;
  const diff = new Date(holdExpiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 60000));
}

/* ───────────────────────────── Prescription modal ───────────────────────── */

function PrescriptionModal({
  appointment,
  onClose,
}: {
  appointment: Appointment | null;
  onClose: () => void;
}) {
  const [downloading, setDownloading] = React.useState(false);
  if (!appointment) return null;
  const rx = appointment.prescription;
  const profile = typeof appointment.doctorProfile === "object" && appointment.doctorProfile ? appointment.doctorProfile : null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadPrescriptionPdf(appointment);
      toast.success("Prescription PDF downloaded.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Modal
      open={Boolean(appointment)}
      onClose={onClose}
      title={rx ? "Digital prescription" : "Consultation record"}
      description={`Dr. ${appointment.doctorName} · ${departmentName(appointment.department)} · ${formatDateLong(appointment.date)}`}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {rx && (
            <Button onClick={handleDownload} disabled={downloading}>
              {downloading ? <Spinner /> : <Download className="size-4" />}
              {downloading ? "Preparing PDF…" : "Download prescription PDF"}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-3 rounded-2xl bg-secondary/45 p-4 text-[13px] sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Booking reference</p>
            <p className="mt-0.5 font-bold">{appointment.bookingRef}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Patient</p>
            <p className="mt-0.5 font-bold">
              {appointment.patientName}
              {appointment.patientAge ? ` · ${appointment.patientAge} yrs` : ""}
              {appointment.patientGender ? ` · ${appointment.patientGender}` : ""}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Schedule</p>
            <p className="mt-0.5 font-bold">
              {formatDate(appointment.date)} · {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Mode &amp; room</p>
            <p className="mt-0.5 font-bold">
              {appointment.mode}
              {profile?.room ? ` · ${profile.room}` : ""}
            </p>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Presenting concern</p>
          <p className="mt-1 text-sm leading-relaxed">{appointment.reason}</p>
        </div>

        {rx ? (
          <>
            <div className="rounded-2xl border border-primary/15 bg-primary/[0.04] p-4">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-primary">
                <FileHeart className="size-4" /> Diagnosis / clinical impression
              </p>
              <p className="mt-2 text-[14.5px] font-semibold leading-relaxed">{rx.diagnosis}</p>
            </div>

            <div>
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <Pill className="size-4 text-coral" /> Medications ({rx.medications?.length || 0})
              </p>
              <div className="mt-2.5 overflow-hidden rounded-2xl border border-border">
                <div className="hidden grid-cols-12 gap-2 bg-secondary/60 px-4 py-2 text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground sm:grid">
                  <span className="col-span-4">Medication</span>
                  <span className="col-span-2">Dosage</span>
                  <span className="col-span-3">Frequency</span>
                  <span className="col-span-3">Duration</span>
                </div>
                {(rx.medications || []).map((med, i) => (
                  <div key={`${med.name}-${i}`} className="border-t border-border px-4 py-3 first:border-t-0 sm:grid sm:grid-cols-12 sm:gap-2">
                    <div className="sm:col-span-4">
                      <p className="text-[13.5px] font-bold">{med.name}</p>
                      {med.instructions && (
                        <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{med.instructions}</p>
                      )}
                    </div>
                    <p className="mt-1 text-[12.5px] sm:col-span-2 sm:mt-0">
                      <span className="font-semibold text-muted-foreground sm:hidden">Dosage: </span>
                      {med.dosage || "—"}
                    </p>
                    <p className="text-[12.5px] sm:col-span-3">
                      <span className="font-semibold text-muted-foreground sm:hidden">Frequency: </span>
                      {med.frequency || "—"}
                    </p>
                    <p className="text-[12.5px] sm:col-span-3">
                      <span className="font-semibold text-muted-foreground sm:hidden">Duration: </span>
                      {med.duration || "—"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {rx.advice && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Advice &amp; follow-up</p>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground/85">{rx.advice}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
              {rx.followUpDate && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5 font-bold text-primary">
                  <CalendarClock className="size-3.5" /> Follow-up review: {formatDate(rx.followUpDate)}
                </span>
              )}
              {rx.issuedAt && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 font-semibold text-muted-foreground">
                  Issued {formatDateTime(rx.issuedAt)}
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground">
            {appointment.status === "completed"
              ? "No digital prescription was attached to this visit. If you need a copy, please contact the hospital OPD desk."
              : "Your prescription will appear here as soon as the doctor issues it after your consultation."}
          </div>
        )}

        {(appointment.consultationNotes || appointment.notesAttachment?.url) && (
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Consultation notes</p>
            {appointment.consultationNotes ? (
              <p className="mt-1.5 whitespace-pre-line text-[13.5px] leading-relaxed text-foreground/85">
                {appointment.consultationNotes}
              </p>
            ) : (
              <p className="mt-1.5 text-[13px] text-muted-foreground">No written notes were added.</p>
            )}
            {appointment.notesAttachment?.url && (
              <a
                href={appointment.notesAttachment.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-primary hover:underline"
              >
                <Paperclip className="size-3.5" /> {appointment.notesAttachment.name || "View attachment"}
              </a>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ─────────────────────────────── Review modal ───────────────────────────── */

function ReviewModal({
  appointment,
  onClose,
  onDone,
}: {
  appointment: Appointment | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const [checking, setChecking] = React.useState(false);
  const [existing, setExisting] = React.useState<Review | null>(null);
  const [rating, setRating] = React.useState(0);
  const [hover, setHover] = React.useState(0);
  const [comment, setComment] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!appointment) return;
    let active = true;
    setChecking(true);
    setExisting(null);
    setRating(0);
    setHover(0);
    setComment("");
    api<{ review: Review | null }>(`/api/appointments/${appointment.id || appointment._id}`)
      .then((res) => {
        if (active) setExisting(res.review || null);
      })
      .catch(() => {
        // If lookup fails, allow the form; the API still enforces duplicates.
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [appointment]);

  if (!appointment) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!rating) {
      toast.error("Please select a star rating first.");
      return;
    }
    setBusy(true);
    try {
      const res = await api<{ message: string }>(`/api/appointments/${appointment.id || appointment._id}/review`, {
        method: "POST",
        body: { rating, comment: comment.trim() },
      });
      toast.success(res.message || "Thank you for your feedback!");
      onDone();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={Boolean(appointment)}
      onClose={busy ? () => {} : onClose}
      title={existing ? "Your review" : `Rate Dr. ${appointment.doctorName}`}
      description={`Completed consultation on ${formatDateLong(appointment.date)} · ${appointment.bookingRef}`}
      size="md"
      footer={
        existing || checking ? (
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={busy || !rating}>
              {busy ? <Spinner /> : <Star className="size-4" />}
              {busy ? "Submitting…" : "Submit review"}
            </Button>
          </>
        )
      }
    >
      {checking ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
          <Spinner /> Checking this visit…
        </div>
      ) : existing ? (
        <div className="rounded-2xl border border-border bg-secondary/40 p-5">
          <div className="flex items-center gap-1 text-amber-500">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={cn("size-5", i < existing.rating ? "fill-current" : "opacity-25")} />
            ))}
            <span className="ml-2 text-sm font-bold text-foreground">{existing.rating}.0</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-foreground/85">
            {existing.comment || "You rated this consultation without written comments."}
          </p>
          <p className="mt-3 text-[11.5px] text-muted-foreground">Published {formatDateTime(existing.createdAt)}</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <div>
            <p className="field-label">How was your consultation?</p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHover(star)}
                  onMouseLeave={() => setHover(0)}
                  aria-label={`${star} star${star > 1 ? "s" : ""}`}
                  className="rounded-lg p-1 transition hover:scale-110"
                >
                  <Star
                    className={cn(
                      "size-8 transition-colors",
                      star <= (hover || rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/35"
                    )}
                  />
                </button>
              ))}
              {rating > 0 && (
                <span className="ml-2 text-[12.5px] font-bold text-muted-foreground">
                  {["", "Poor", "Fair", "Good", "Very good", "Excellent"][rating]}
                </span>
              )}
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="review-comment">
              Your comments <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              maxLength={600}
              placeholder="Share how the consultation went — waiting time, clarity of advice, bedside manner…"
              className="field-textarea"
            />
            <p className="mt-1 text-right text-[11px] text-muted-foreground">{comment.length}/600</p>
          </div>
          <div className="rounded-2xl bg-secondary/45 p-3.5 text-[12px] leading-relaxed text-muted-foreground">
            Reviews are public on the specialist&apos;s profile and require a completed, paid consultation. You can only
            review each visit once.
          </div>
        </form>
      )}
    </Modal>
  );
}

/* ─────────────────────────────── Main dashboard ─────────────────────────── */

export function PatientDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const tab: TabKey = rawTab === "payments" || rawTab === "saved" ? rawTab : "appointments";

  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [payments, setPayments] = React.useState<Payment[]>([]);
  const [savedDoctors, setSavedDoctors] = React.useState<Doctor[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [savedLoading, setSavedLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [filter, setFilter] = React.useState<AppointmentFilter>("all");
  const [busyId, setBusyId] = React.useState("");
  const [cancelTarget, setCancelTarget] = React.useState<Appointment | null>(null);
  const [cancelReason, setCancelReason] = React.useState("");
  const [cancelling, setCancelling] = React.useState(false);
  const [viewing, setViewing] = React.useState<Appointment | null>(null);
  const [reviewing, setReviewing] = React.useState<Appointment | null>(null);
  const [downloadingId, setDownloadingId] = React.useState("");
  const [removingSaved, setRemovingSaved] = React.useState("");

  const setTab = (next: TabKey) => {
    const qs = next === "appointments" ? "" : `?tab=${next}`;
    router.replace(`${pathname}${qs}`, { scroll: false });
  };

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api<MyAppointmentsResponse>("/api/appointments/my")
      .then((res) => {
        if (!active) return;
        setAppointments(res.appointments || []);
        setPayments(res.payments || []);
      })
      .catch((err) => {
        if (active) setError(errorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  React.useEffect(() => {
    let active = true;
    setSavedLoading(true);
    Promise.all([
      api<WishlistResponse>("/api/users/me/wishlist"),
      api<{ doctors: Doctor[] }>("/api/doctors?limit=24&sort=name", { token: null }).catch(() => ({ doctors: [] as Doctor[] })),
    ])
      .then(([wishlist, catalog]) => {
        if (!active) return;
        const catalogMap = new Map((catalog.doctors || []).map((d) => [String(d.id || d._id), d]));
        const merged = (wishlist.doctors || []).map((d) => catalogMap.get(String(d._id || d.id)) || d);
        setSavedDoctors(merged);
      })
      .catch(() => {
        if (active) setSavedDoctors([]);
      })
      .finally(() => {
        if (active) setSavedLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const refreshAll = () => setReloadKey((k) => k + 1);

  const upcoming = React.useMemo(() => appointments.filter(isUpcoming), [appointments]);
  const completed = React.useMemo(() => appointments.filter((a) => a.status === "completed"), [appointments]);
  const paidTotal = React.useMemo(
    () => payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + Number(p.amount || 0), 0),
    [payments]
  );
  const nextAppointment = React.useMemo(() => {
    const list = appointments
      .filter((a) => ["confirmed", "in-progress"].includes(a.status) && isUpcoming(a))
      .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`));
    return list[0] || null;
  }, [appointments]);

  const counts = React.useMemo(
    () => ({
      all: appointments.length,
      upcoming: upcoming.length,
      completed: completed.length,
      cancelled: appointments.filter((a) => a.status === "cancelled").length,
      pending: appointments.filter((a) => a.status === "pending").length,
    }),
    [appointments, upcoming, completed]
  );

  const filteredAppointments = React.useMemo(() => {
    const list = [...appointments];
    if (filter === "upcoming") return list.filter(isUpcoming);
    if (filter === "completed") return list.filter((a) => a.status === "completed");
    if (filter === "cancelled") return list.filter((a) => a.status === "cancelled");
    return list;
  }, [appointments, filter]);

  const payNow = async (appointment: Appointment) => {
    const id = appointment.id || appointment._id;
    setBusyId(id);
    try {
      const res = await api<InitPaymentResponse>("/api/payments/init", {
        method: "POST",
        body: { appointmentId: id },
      });
      toast.success("Secure checkout ready. Redirecting to payment…");
      window.location.assign(res.gatewayUrl);
    } catch (err) {
      toast.error(errorMessage(err));
      refreshAll();
    } finally {
      setBusyId("");
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await api<{ message: string }>(`/api/appointments/${cancelTarget.id || cancelTarget._id}/cancel`, {
        method: "PATCH",
        body: { reason: cancelReason.trim() || "Cancelled by patient before payment." },
      });
      toast.success(res.message || "Appointment cancelled.");
      setCancelTarget(null);
      setCancelReason("");
      refreshAll();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const handleReceipt = async (payment: Payment) => {
    setDownloadingId(payment.id || payment._id);
    try {
      const match = appointments.find((a) => a.bookingRef === payment.bookingRef);
      await downloadPaymentReceipt({
        payment,
        bookingRef: payment.bookingRef,
        transactionId: payment.transactionId,
        amount: payment.amount,
        doctorName: payment.doctorName,
        department: payment.department,
        date: match?.date,
        startTime: match?.startTime,
        endTime: match?.endTime,
        mode: match?.mode,
        patientName: payment.patientName || user?.name,
      });
      toast.success("Receipt PDF downloaded.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDownloadingId("");
    }
  };

  const removeSaved = async (doctor: Doctor) => {
    const id = doctor.id || doctor._id;
    setRemovingSaved(id);
    try {
      const res = await api<{ message: string }>(`/api/users/me/wishlist/${id}`, { method: "DELETE" });
      toast.success(res.message || "Removed from saved specialists.");
      setSavedDoctors((prev) => prev.filter((d) => String(d.id || d._id) !== String(id)));
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setRemovingSaved("");
    }
  };

  const tabs: { key: TabKey; label: string; icon: typeof CalendarDays; count?: number }[] = [
    { key: "appointments", label: "My appointments", icon: CalendarDays, count: counts.all },
    { key: "payments", label: "Payments & receipts", icon: ReceiptText, count: payments.length },
    { key: "saved", label: "Saved specialists", icon: Heart, count: savedDoctors.length },
  ];

  return (
    <>
      <DashboardPageHeader
        eyebrow={`${greeting()}${user ? `, ${user.name.split(" ")[0]}` : ""}`}
        title="Your care, all in one place"
        subtitle="Track appointments, complete pending payments, download receipts and manage your saved specialists at Fouad Al-Khateeb Hospital."
        action={
          <>
            <Button render={<Link href="/doctors" />} className="rounded-xl">
              <CalendarPlus className="size-4" /> Book a specialist
            </Button>
            <Button render={<Link href="/ai-assistant" />} variant="outline" className="rounded-xl">
              <MessageSquareHeart className="size-4 text-coral" /> Ask AI
            </Button>
          </>
        }
      />

      {error && (
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 p-4 text-sm sm:flex-row sm:items-center">
          <p className="flex items-center gap-2 font-semibold text-destructive">
            <AlertCircle className="size-4 shrink-0" /> {error}
          </p>
          <Button variant="outline" size="sm" onClick={refreshAll}>
            <RefreshCw className="size-3.5" /> Try again
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Upcoming visits"
          value={counts.upcoming}
          hint={
            counts.upcoming > 0
              ? `${counts.pending} awaiting payment`
              : "Nothing booked yet — find a specialist"
          }
          icon={CalendarCheck}
          tint="bg-primary/10 text-primary"
          loading={loading}
        />
        <StatCard
          label="Completed consultations"
          value={completed.length}
          hint="Prescriptions & notes stay available forever"
          icon={CheckCircle2}
          tint="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
          loading={loading}
        />
        <StatCard
          label="Total paid"
          value={formatMoney(paidTotal)}
          hint={`${payments.filter((p) => p.status === "paid").length} successful payment${payments.filter((p) => p.status === "paid").length === 1 ? "" : "s"}`}
          icon={IndianRupee}
          tint="bg-coral/12 text-coral"
          loading={loading}
        />
        <StatCard
          label="Saved specialists"
          value={savedDoctors.length}
          hint="Quick rebooking for follow-ups"
          icon={Heart}
          tint="bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300"
          loading={savedLoading}
        />
      </div>

      {nextAppointment && (
        <div className="mt-6 overflow-hidden rounded-3xl border border-primary/15 bg-pine text-white shadow-[var(--shadow-lift)]">
          <div className="relative flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-7">
            <div className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-mint/15 blur-3xl" />
            <div className="relative flex items-start gap-4">
              <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/10 text-mint">
                <CalendarClock className="size-6" />
              </div>
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-mint">Your next consultation</p>
                <p className="mt-1 font-display text-[22px] font-semibold leading-tight">
                  Dr. {nextAppointment.doctorName} · {departmentName(nextAppointment.department)}
                </p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-white/75">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 text-mint" /> {formatDateLong(nextAppointment.date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5 text-mint" /> {formatTime(nextAppointment.startTime)} –{" "}
                    {formatTime(nextAppointment.endTime)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    {nextAppointment.mode === "Online" ? (
                      <Video className="size-3.5 text-mint" />
                    ) : (
                      <MapPin className="size-3.5 text-mint" />
                    )}
                    {nextAppointment.mode}
                  </span>
                </p>
              </div>
            </div>
            <div className="relative flex shrink-0 flex-wrap gap-2">
              <Button
                size="sm"
                variant="coral"
                className="rounded-xl"
                onClick={() => setViewing(nextAppointment)}
              >
                <FileText className="size-4" /> View details
              </Button>
              <Button
                render={<Link href={`/doctors/${nextAppointment.doctorProfile && typeof nextAppointment.doctorProfile === "object" ? nextAppointment.doctorProfile._id : ""}`} />}
                size="sm"
                variant="outline"
                className="rounded-xl border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                Specialist profile
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-border">
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "relative inline-flex items-center gap-2 rounded-t-xl px-4 py-3 text-[13.5px] font-bold transition",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className="size-4" />
              {item.label}
              {typeof item.count === "number" && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10.5px] font-bold",
                    active ? "bg-primary/12 text-primary" : "bg-secondary text-muted-foreground"
                  )}
                >
                  {item.count}
                </span>
              )}
              {active && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-primary" />}
            </button>
          );
        })}
      </div>

      {/* Appointments tab */}
      {tab === "appointments" && (
        <div className="mt-6">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {(
              [
                { key: "all", label: "All visits" },
                { key: "upcoming", label: "Upcoming" },
                { key: "completed", label: "Completed" },
                { key: "cancelled", label: "Cancelled" },
              ] as { key: AppointmentFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFilter(opt.key)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition",
                  filter === opt.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/35 hover:text-foreground"
                )}
              >
                {opt.label}
                <span className={cn("ml-1.5 text-[11px]", filter === opt.key ? "text-mint" : "text-muted-foreground/70")}>
                  {opt.key === "all" ? counts.all : counts[opt.key]}
                </span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="surface-card p-6">
                  <div className="flex items-center gap-4">
                    <Skeleton className="size-16 rounded-2xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-1/3" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                    <Skeleton className="h-8 w-24 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredAppointments.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title={filter === "all" ? "No appointments yet" : `No ${filter} appointments`}
              description={
                filter === "all"
                  ? "Book your first consultation with a verified specialist at Fouad Al-Khateeb Hospital — in person or online."
                  : "Try a different filter, or book a new consultation to see it here."
              }
              action={
                <Button render={<Link href="/doctors" />} className="rounded-xl">
                  <CalendarPlus className="size-4" /> Find a specialist
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((appointment) => {
                const id = appointment.id || appointment._id;
                const d = new Date(`${appointment.date}T00:00:00`);
                const pending = appointment.status === "pending";
                const holdLeft = pending ? holdMinutesLeft(appointment.holdExpiresAt) : 0;
                const paymentsForThis = payments.filter((p) => p.bookingRef === appointment.bookingRef && p.status === "paid");
                const canReview = appointment.status === "completed";
                const canView = ["completed", "in-progress", "confirmed"].includes(appointment.status);
                return (
                  <article key={id} className="surface-card overflow-hidden">
                    <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:p-6">
                      {/* Date block */}
                      <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:gap-0">
                        <div
                          className={cn(
                            "grid w-16 shrink-0 place-items-center rounded-2xl py-2.5 text-center",
                            appointment.status === "cancelled"
                              ? "bg-secondary text-muted-foreground"
                              : "bg-primary/10 text-primary"
                          )}
                        >
                          <span className="text-[10px] font-bold uppercase tracking-wider">
                            {d.toLocaleDateString("en-GB", { month: "short" })}
                          </span>
                          <span className="font-display text-2xl font-semibold leading-none">{d.getDate()}</span>
                          <span className="mt-0.5 text-[10px] font-semibold text-muted-foreground">
                            {d.toLocaleDateString("en-GB", { weekday: "short" })}
                          </span>
                        </div>
                        <div className="sm:mt-2 sm:text-center">
                          <p className="text-[12.5px] font-bold">{formatTime(appointment.startTime)}</p>
                          <p className="text-[10.5px] text-muted-foreground">to {formatTime(appointment.endTime)}</p>
                        </div>
                      </div>

                      {/* Main info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusPill status={appointment.status} />
                          {appointment.paymentStatus === "paid" && <PayStatusPill status="paid" />}
                          {pending && holdLeft > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                              <Clock className="size-3" /> Slot held · {holdLeft} min left
                            </span>
                          )}
                          {appointment.checkedIn && appointment.status === "confirmed" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                              <CheckCircle2 className="size-3" /> Checked in
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2.5 font-display text-xl font-semibold leading-tight tracking-[-0.02em] sm:text-[22px]">
                          Dr. {appointment.doctorName}
                        </h3>
                        <p className="mt-0.5 text-[12.5px] font-semibold text-muted-foreground">
                          {departmentName(appointment.department)}
                          {typeof appointment.doctorProfile === "object" && appointment.doctorProfile?.designation
                            ? ` · ${appointment.doctorProfile.designation}`
                            : ""}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] font-semibold text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            {appointment.mode === "Online" ? (
                              <Video className="size-3.5 text-sky-600" />
                            ) : (
                              <MapPin className="size-3.5 text-primary" />
                            )}
                            {appointment.mode}
                            {appointment.mode !== "Online" &&
                              typeof appointment.doctorProfile === "object" &&
                              appointment.doctorProfile?.room
                              ? ` · ${appointment.doctorProfile.room}`
                              : ""}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <FileText className="size-3.5 text-primary/70" /> {appointment.bookingRef}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <CreditCard className="size-3.5 text-primary/70" /> {formatMoney(appointment.fee)}
                          </span>
                        </div>

                        <p className="mt-3 line-clamp-2 rounded-xl bg-secondary/45 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-foreground/80">
                          <span className="font-bold">Reason: </span>
                          {appointment.reason}
                        </p>

                        {appointment.prescription && (
                          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-primary/15 bg-primary/[0.04] px-3.5 py-2.5">
                            <FileHeart className="mt-0.5 size-4 shrink-0 text-primary" />
                            <div className="min-w-0">
                              <p className="text-[12px] font-bold text-primary">Prescription available</p>
                              <p className="line-clamp-1 text-[12px] text-muted-foreground">
                                {appointment.prescription.diagnosis}
                                {appointment.prescription.followUpDate
                                  ? ` · Follow-up ${formatDate(appointment.prescription.followUpDate)}`
                                  : ""}
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="mt-4 flex flex-wrap gap-2">
                          {pending && (
                            <>
                              <Button
                                size="sm"
                                className="rounded-xl"
                                onClick={() => payNow(appointment)}
                                disabled={busyId === id}
                              >
                                {busyId === id ? <Spinner /> : <CreditCard className="size-4" />}
                                {busyId === id ? "Opening checkout…" : "Pay now"}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="rounded-xl text-destructive hover:border-destructive/30 hover:bg-destructive/5"
                                onClick={() => {
                                  setCancelTarget(appointment);
                                  setCancelReason("");
                                }}
                                disabled={busyId === id}
                              >
                                <X className="size-4" /> Cancel booking
                              </Button>
                            </>
                          )}
                          {canView && (
                            <Button
                              size="sm"
                              variant={appointment.prescription ? "default" : "outline"}
                              className="rounded-xl"
                              onClick={() => setViewing(appointment)}
                            >
                              <FileHeart className="size-4" />
                              {appointment.prescription ? "View prescription" : "View details"}
                            </Button>
                          )}
                          {canReview && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="rounded-xl"
                              onClick={() => setReviewing(appointment)}
                            >
                              <Star className="size-4 text-amber-500" />
                              {appointment.review ? "View review" : "Leave a review"}
                            </Button>
                          )}
                          {paymentsForThis.length > 0 && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="rounded-xl"
                              onClick={() => handleReceipt(paymentsForThis[0])}
                              disabled={downloadingId === (paymentsForThis[0].id || paymentsForThis[0]._id)}
                            >
                              {downloadingId === (paymentsForThis[0].id || paymentsForThis[0]._id) ? (
                                <Spinner />
                              ) : (
                                <Download className="size-4" />
                              )}
                              Receipt
                            </Button>
                          )}
                          {appointment.status === "cancelled" && (
                            <Button size="sm" variant="outline" className="rounded-xl" render={<Link href="/doctors" />}>
                              <CalendarPlus className="size-4" /> Book again
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Payments tab */}
      {tab === "payments" && (
        <div className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="surface-card p-5">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-muted-foreground">Total paid</p>
              <p className="mt-2 font-display text-[30px] font-semibold leading-none">{formatMoney(paidTotal)}</p>
              <p className="mt-2 text-[11.5px] text-muted-foreground">
                {payments.filter((p) => p.status === "paid").length} successful transactions
              </p>
            </div>
            <div className="surface-card p-5">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-muted-foreground">Latest payment</p>
              <p className="mt-2 font-display text-[30px] font-semibold leading-none">
                {payments[0] ? formatMoney(payments[0].amount) : "—"}
              </p>
              <p className="mt-2 truncate text-[11.5px] text-muted-foreground">
                {payments[0] ? `${payments[0].bookingRef} · ${formatDate(payments[0].paidAt || payments[0].createdAt)}` : "No payments yet"}
              </p>
            </div>
            <div className="surface-card p-5">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-muted-foreground">Receipts available</p>
              <p className="mt-2 font-display text-[30px] font-semibold leading-none">
                {payments.filter((p) => p.status === "paid").length}
              </p>
              <p className="mt-2 text-[11.5px] text-muted-foreground">Download PDF invoices for your records</p>
            </div>
          </div>

          {loading ? (
            <div className="surface-card p-6">
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            </div>
          ) : payments.length === 0 ? (
            <EmptyState
              icon={ReceiptText}
              title="No payments yet"
              description="Once you pay for a consultation, the transaction record and a downloadable PDF receipt will appear here."
              action={
                <Button render={<Link href="/doctors" />} className="rounded-xl">
                  <CalendarPlus className="size-4" /> Book a consultation
                </Button>
              }
            />
          ) : (
            <div className="surface-card overflow-hidden">
              <div className="hidden grid-cols-12 gap-3 border-b border-border bg-secondary/40 px-5 py-3 text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground lg:grid">
                <span className="col-span-3">Transaction</span>
                <span className="col-span-3">Booking</span>
                <span className="col-span-2">Gateway</span>
                <span className="col-span-2">Amount</span>
                <span className="col-span-1">Status</span>
                <span className="col-span-1 text-right">Receipt</span>
              </div>
              <div className="divide-y divide-border">
                {payments.map((payment) => {
                  const pid = payment.id || payment._id;
                  const paid = payment.status === "paid";
                  return (
                    <div key={pid} className="grid gap-3 px-5 py-4 lg:grid-cols-12 lg:items-center">
                      <div className="lg:col-span-3">
                        <p className="break-all font-mono text-[11.5px] font-semibold text-foreground">{payment.transactionId}</p>
                        <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                          {formatDateTime(payment.paidAt || payment.createdAt)}
                        </p>
                      </div>
                      <div className="lg:col-span-3">
                        <p className="text-[13px] font-bold">{payment.bookingRef}</p>
                        <p className="truncate text-[11.5px] text-muted-foreground">Dr. {payment.doctorName}</p>
                      </div>
                      <div className="lg:col-span-2">
                        <span className="rounded-full border border-border bg-secondary/50 px-2.5 py-1 text-[11px] font-bold text-secondary-foreground">
                          {payment.gateway === "sslcommerz" ? "SSLCommerz" : "Sandbox (Demo)"}
                        </span>
                      </div>
                      <div className="lg:col-span-2">
                        <p className="font-display text-lg font-semibold leading-none">{formatMoney(payment.amount)}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{payment.currency || "BDT"}</p>
                      </div>
                      <div className="lg:col-span-1">
                        <PayStatusPill status={payment.status} />
                      </div>
                      <div className="lg:col-span-1 lg:text-right">
                        {paid ? (
                          <Button
                            size="xs"
                            variant="outline"
                            className="rounded-lg"
                            onClick={() => handleReceipt(payment)}
                            disabled={downloadingId === pid}
                          >
                            {downloadingId === pid ? <Spinner /> : <Download className="size-3.5" />}
                            PDF
                          </Button>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">—</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Saved tab */}
      {tab === "saved" && (
        <div className="mt-6">
          {savedLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="surface-card overflow-hidden">
                  <Skeleton className="aspect-[5/4] w-full rounded-none" />
                  <div className="space-y-3 p-5">
                    <Skeleton className="h-6 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : savedDoctors.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="No saved specialists yet"
              description="Tap “Save specialist” on any doctor's profile to keep them here for quick follow-up booking."
              action={
                <Button render={<Link href="/doctors" />} className="rounded-xl">
                  <Stethoscope className="size-4" /> Browse specialists
                </Button>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {savedDoctors.map((doctor) => {
                const id = doctor.id || doctor._id;
                return (
                  <div key={id} className="flex flex-col gap-2">
                    <DoctorCard doctor={doctor} />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="self-end rounded-xl text-muted-foreground hover:text-destructive"
                      onClick={() => removeSaved(doctor)}
                      disabled={removingSaved === id}
                    >
                      {removingSaved === id ? <Spinner /> : <X className="size-4" />}
                      Remove from saved
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Helpful contacts strip */}
      <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-[12.5px] sm:flex-row sm:items-center">
        <p className="flex items-center gap-2 text-muted-foreground">
          <AlertCircle className="size-4 shrink-0 text-coral" />
          Medical emergency? Call <strong className="text-foreground">{HOSPITAL.emergency}</strong> (24/7) or go to the
          nearest emergency department.
        </p>
        <Link href="/contact" className="shrink-0 font-bold text-primary hover:underline">
          Need help with a booking? Contact support →
        </Link>
      </div>

      <PrescriptionModal appointment={viewing} onClose={() => setViewing(null)} />

      <ReviewModal
        appointment={reviewing}
        onClose={() => setReviewing(null)}
        onDone={refreshAll}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => {
          if (!cancelling) {
            setCancelTarget(null);
            setCancelReason("");
          }
        }}
        onConfirm={confirmCancel}
        title="Cancel this pending booking?"
        description={
          <div className="space-y-3">
            <p>
              {cancelTarget
                ? `This will release your reserved slot with Dr. ${cancelTarget.doctorName} on ${formatDateLong(cancelTarget.date)} at ${formatTime(cancelTarget.startTime)}.`
                : ""}
            </p>
            <div>
              <label className="field-label" htmlFor="cancel-reason">
                Reason <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <textarea
                id="cancel-reason"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                rows={2}
                maxLength={300}
                placeholder="e.g. Found another time that suits me better"
                className="field-textarea"
                disabled={cancelling}
              />
            </div>
          </div>
        }
        confirmLabel={cancelling ? "Cancelling…" : "Cancel booking"}
        cancelLabel="Keep booking"
        busy={cancelling}
      />
    </>
  );
}
