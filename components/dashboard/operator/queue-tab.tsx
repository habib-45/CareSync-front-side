"use client";

import * as React from "react";
import {
  AlertCircle,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  FileHeart,
  History,
  MapPin,
  NotebookPen,
  Phone,
  Play,
  RefreshCw,
  Search,
  Stethoscope,
  UserCheck,
  Users,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage, mediaUrl } from "@/lib/api";
import { APPOINTMENT_STATUS_STYLES, departmentName } from "@/lib/constants";
import { formatDate, formatDateLong, formatMoney, formatTime, initials } from "@/lib/format";
import { downloadPrescriptionPdf } from "@/lib/pdf";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Skeleton, Spinner } from "@/components/ui/spinner";
import { NotesModal } from "@/components/dashboard/operator/notes-modal";
import { PrescriptionModal } from "@/components/dashboard/operator/prescription-modal";
import type { Appointment, HistoryVisit } from "@/lib/types";
import { cn } from "@/lib/utils";

interface QueueResponse {
  success: boolean;
  today: string;
  count: number;
  appointments: Appointment[];
}

type QueueFilter = "today" | "upcoming" | "waiting" | "completed" | "all";

function QueueStatusPill({ status }: { status: string }) {
  const style = APPOINTMENT_STATUS_STYLES[status] || {
    label: status,
    className: "bg-secondary text-secondary-foreground border-border",
    dot: "bg-muted-foreground",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold", style.className)}>
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {style.label}
    </span>
  );
}

function HistoryModal({
  appointment,
  onClose,
}: {
  appointment: Appointment | null;
  onClose: () => void;
}) {
  if (!appointment) return null;
  const history: HistoryVisit[] = appointment.patientHistory || [];
  return (
    <Modal
      open={Boolean(appointment)}
      onClose={onClose}
      title={`Patient history · ${appointment.patientName}`}
      description={`${appointment.patientPhone}${appointment.patientAge ? ` · ${appointment.patientAge} yrs` : ""}${appointment.patientGender ? ` · ${appointment.patientGender}` : ""} · ${history.length} previous visit${history.length === 1 ? "" : "s"}`}
      size="lg"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center">
          <History className="mx-auto size-6 text-primary" />
          <p className="mt-3 text-sm font-bold">First recorded visit</p>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            No completed consultations were found for this patient in the CareSync record yet.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((visit) => (
            <article key={visit._id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[13.5px] font-bold">
                    {formatDate(visit.date)} · Dr. {visit.doctorName}
                  </p>
                  <p className="text-[11.5px] font-semibold text-muted-foreground">{departmentName(visit.department)}</p>
                </div>
                {visit.prescription?.diagnosis && (
                  <span className="rounded-full border border-primary/20 bg-primary/8 px-2.5 py-1 text-[11px] font-bold text-primary">
                    {visit.prescription.diagnosis}
                  </span>
                )}
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/80">
                <span className="font-bold">Reason: </span>
                {visit.reason}
              </p>
              {visit.consultationNotes && (
                <p className="mt-2 whitespace-pre-line rounded-xl bg-secondary/45 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-foreground/80">
                  {visit.consultationNotes}
                </p>
              )}
              {visit.prescription?.medications && visit.prescription.medications.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {visit.prescription.medications.map((med, i) => (
                    <span key={`${med.name}-${i}`} className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold">
                      {med.name}
                      {med.dosage ? ` · ${med.dosage}` : ""}
                    </span>
                  ))}
                </div>
              )}
              {visit.notesAttachment?.url && (
                <a
                  href={visit.notesAttachment.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-bold text-primary hover:underline"
                >
                  <FileHeart className="size-3.5" /> {visit.notesAttachment.name || "View attachment"}
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </Modal>
  );
}

export function QueueTab() {
  const [data, setData] = React.useState<QueueResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [filter, setFilter] = React.useState<QueueFilter>("today");
  const [search, setSearch] = React.useState("");
  const [busyId, setBusyId] = React.useState("");
  const [rxTarget, setRxTarget] = React.useState<Appointment | null>(null);
  const [notesTarget, setNotesTarget] = React.useState<Appointment | null>(null);
  const [historyTarget, setHistoryTarget] = React.useState<Appointment | null>(null);
  const [completeTarget, setCompleteTarget] = React.useState<Appointment | null>(null);
  const [completing, setCompleting] = React.useState(false);
  const [downloadingId, setDownloadingId] = React.useState("");

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api<QueueResponse>("/api/appointments/queue")
      .then((res) => {
        if (active) setData(res);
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

  const reload = () => setReloadKey((k) => k + 1);
  const appointments = React.useMemo(() => data?.appointments ?? [], [data]);
  const today = data?.today || "";

  const counts = React.useMemo(() => {
    const todayActive = appointments.filter((a) => a.date === today && a.status !== "cancelled");
    return {
      today: todayActive.length,
      upcoming: appointments.filter(
        (a) => a.date > today && ["pending", "confirmed", "in-progress"].includes(a.status)
      ).length,
      waiting: appointments.filter((a) => a.status === "confirmed" && !a.checkedIn).length,
      inProgress: appointments.filter((a) => a.status === "in-progress").length,
      completed: appointments.filter((a) => a.status === "completed").length,
      all: appointments.length,
    };
  }, [appointments, today]);

  const filtered = React.useMemo(() => {
    let list = [...appointments];
    if (filter === "today") list = list.filter((a) => a.date === today && a.status !== "cancelled");
    else if (filter === "upcoming")
      list = list.filter((a) => a.date > today && ["pending", "confirmed", "in-progress"].includes(a.status));
    else if (filter === "waiting") list = list.filter((a) => a.status === "confirmed" && !a.checkedIn);
    else if (filter === "completed") list = list.filter((a) => a.status === "completed");
    else list = list.sort((a, b) => `${b.date}T${b.startTime}`.localeCompare(`${a.date}T${a.startTime}`));

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((a) =>
        [a.patientName, a.bookingRef, a.patientPhone, a.reason, a.doctorName]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
      );
    }
    if (filter !== "all" && filter !== "completed") {
      list.sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`));
    } else if (filter === "all") {
      // keep newest first for "all"
    }
    return list;
  }, [appointments, filter, search, today]);

  const replaceAppointment = (updated: Appointment) => {
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        appointments: prev.appointments.map((a) =>
          (a.id || a._id) === (updated.id || updated._id) ? { ...a, ...updated, patient: a.patient, patientHistory: a.patientHistory } : a
        ),
      };
    });
  };

  const toggleAttendance = async (appointment: Appointment) => {
    const id = appointment.id || appointment._id;
    setBusyId(id);
    try {
      const res = await api<{ message: string; appointment: Appointment }>(`/api/appointments/${id}/attendance`, {
        method: "PATCH",
        body: { checkedIn: !appointment.checkedIn },
      });
      toast.success(res.message);
      replaceAppointment(res.appointment);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  const startConsultation = async (appointment: Appointment) => {
    const id = appointment.id || appointment._id;
    setBusyId(id);
    try {
      const res = await api<{ message: string; appointment: Appointment }>(`/api/appointments/${id}/status`, {
        method: "PATCH",
        body: { status: "in-progress" },
      });
      toast.success(res.message || "Consultation started.");
      replaceAppointment(res.appointment);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  const confirmComplete = async () => {
    if (!completeTarget) return;
    const id = completeTarget.id || completeTarget._id;
    setCompleting(true);
    try {
      const res = await api<{ message: string; appointment: Appointment }>(`/api/appointments/${id}/status`, {
        method: "PATCH",
        body: { status: "completed" },
      });
      toast.success(res.message || "Consultation completed.");
      replaceAppointment(res.appointment);
      setCompleteTarget(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCompleting(false);
    }
  };

  const downloadRx = async (appointment: Appointment) => {
    const id = appointment.id || appointment._id;
    setDownloadingId(id);
    try {
      await downloadPrescriptionPdf(appointment);
      toast.success("Prescription PDF downloaded.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDownloadingId("");
    }
  };

  const filters: { key: QueueFilter; label: string; count: number }[] = [
    { key: "today", label: "Today's clinic", count: counts.today },
    { key: "waiting", label: "Waiting room", count: counts.waiting },
    { key: "upcoming", label: "Upcoming", count: counts.upcoming },
    { key: "completed", label: "Completed", count: counts.completed },
    { key: "all", label: "All visits", count: counts.all },
  ];

  return (
    <div>
      {/* Summary strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Today's consultations", value: counts.today, icon: CalendarCheck, tint: "bg-primary/10 text-primary" },
          { label: "Waiting room", value: counts.waiting, icon: Users, tint: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
          { label: "In progress", value: counts.inProgress, icon: Stethoscope, tint: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300" },
          { label: "Completed visits", value: counts.completed, icon: CheckCircle2, tint: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" },
        ].map((item) => (
          <div key={item.label} className="surface-card flex items-center gap-4 p-5">
            <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", item.tint)}>
              <item.icon className="size-5" />
            </span>
            <div>
              <p className="font-display text-[28px] font-semibold leading-none">{loading && !data ? "—" : item.value}</p>
              <p className="mt-1 text-[12px] font-bold text-muted-foreground">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition",
                filter === f.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/35 hover:text-foreground"
              )}
            >
              {f.label}
              <span className={cn("text-[11px]", filter === f.key ? "text-mint" : "text-muted-foreground/70")}>{f.count}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient, phone, ref…"
              className="field-input h-10 pl-9"
              aria-label="Search patient queue"
            />
          </div>
          <Button variant="outline" size="icon-sm" onClick={reload} disabled={loading} aria-label="Refresh queue">
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
          </Button>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 p-4 text-sm sm:flex-row sm:items-center">
          <p className="flex items-center gap-2 font-semibold text-destructive">
            <AlertCircle className="size-4" /> {error}
          </p>
          <Button variant="outline" size="sm" onClick={reload}>
            <RefreshCw className="size-3.5" /> Try again
          </Button>
        </div>
      )}

      <div className="mt-5 space-y-4">
        {loading && !data ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="surface-card p-6">
              <div className="flex items-center gap-4">
                <Skeleton className="size-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
                <Skeleton className="h-9 w-28 rounded-xl" />
              </div>
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="surface-card flex flex-col items-center px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
              <CalendarClock className="size-6" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold">
              {search ? "No patients match your search" : "Nothing in this view right now"}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {search
                ? "Try a different name, phone number or booking reference."
                : filter === "today"
                  ? "You have no consultations scheduled for today. Switch to Upcoming or All visits, or publish new slots from My schedule."
                  : "Switch to another filter to see your consultations."}
            </p>
          </div>
        ) : (
          filtered.map((appointment) => {
            const id = appointment.id || appointment._id;
            const patient =
              typeof appointment.patient === "object" && appointment.patient
                ? appointment.patient
                : { name: appointment.patientName, avatar: "", phone: appointment.patientPhone };
            const canAttend = ["confirmed", "in-progress"].includes(appointment.status);
            const canStart = appointment.status === "confirmed";
            const canComplete = ["confirmed", "in-progress"].includes(appointment.status);
            const canDocument = ["confirmed", "in-progress", "completed"].includes(appointment.status);
            const isBusy = busyId === id;
            const holdLeft =
              appointment.status === "pending" && appointment.holdExpiresAt
                ? Math.max(0, Math.ceil((new Date(appointment.holdExpiresAt).getTime() - Date.now()) / 60000))
                : 0;

            return (
              <article key={id} className="surface-card overflow-hidden">
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                      {patient.avatar ? (
                        <img
                          src={mediaUrl(patient.avatar)}
                          alt=""
                          className="size-12 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                          {initials(appointment.patientName)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-[21px] font-semibold leading-tight tracking-[-0.02em]">
                            {appointment.patientName}
                          </h3>
                          <QueueStatusPill status={appointment.status} />
                          {appointment.paymentStatus === "paid" && (
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300">
                              Paid
                            </span>
                          )}
                          {appointment.checkedIn && appointment.status !== "completed" && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300">
                              <UserCheck className="size-3" /> Present
                            </span>
                          )}
                        </div>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] font-semibold text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="size-3.5" /> {appointment.patientPhone}
                          </span>
                          {appointment.patientAge !== undefined && appointment.patientAge !== null && (
                            <span>{appointment.patientAge} yrs</span>
                          )}
                          {appointment.patientGender && <span className="capitalize">{appointment.patientGender}</span>}
                          <span className="font-mono text-[11.5px]">{appointment.bookingRef}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">
                      <div className="rounded-2xl bg-secondary/55 px-3.5 py-2 text-right">
                        <p className="text-[12.5px] font-bold leading-tight">{formatDate(appointment.date)}</p>
                        <p className="text-[11.5px] font-semibold text-muted-foreground">
                          {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11.5px] font-bold">
                        {appointment.mode === "Online" ? (
                          <Video className="size-3.5 text-sky-600" />
                        ) : (
                          <MapPin className="size-3.5 text-primary" />
                        )}
                        {appointment.mode}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-secondary/45 px-3.5 py-2.5 text-[12.5px] leading-relaxed">
                      <span className="font-bold">Reason for visit: </span>
                      <span className="text-foreground/80">{appointment.reason}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-border px-3.5 py-2.5 text-[12px] font-semibold text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5 text-primary/70" /> {formatMoney(appointment.fee)}
                      </span>
                      {appointment.latestPayment?.transactionId ? (
                        <span className="inline-flex items-center gap-1.5 truncate font-mono text-[11px]">
                          Txn {appointment.latestPayment.transactionId}
                        </span>
                      ) : (
                        <span>{appointment.status === "pending" ? `Awaiting payment · hold ${holdLeft} min` : "No transaction"}</span>
                      )}
                    </div>
                  </div>

                  {appointment.prescription && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-primary/15 bg-primary/[0.04] px-3.5 py-2.5 text-[12.5px]">
                      <FileHeart className="size-4 shrink-0 text-primary" />
                      <span className="font-bold text-primary">Rx issued:</span>
                      <span className="text-foreground/80">{appointment.prescription.diagnosis}</span>
                      <span className="text-muted-foreground">
                        · {appointment.prescription.medications?.length || 0} medication
                        {(appointment.prescription.medications?.length || 0) === 1 ? "" : "s"}
                      </span>
                    </div>
                  )}

                  {appointment.consultationNotes && (
                    <p className="mt-3 line-clamp-2 whitespace-pre-line rounded-xl border border-border bg-card px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
                      <span className="font-bold text-foreground">Notes: </span>
                      {appointment.consultationNotes}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/80 pt-4">
                    {canStart && (
                      <Button size="sm" className="rounded-xl" onClick={() => startConsultation(appointment)} disabled={isBusy}>
                        {isBusy ? <Spinner /> : <Play className="size-4" />}
                        Start consultation
                      </Button>
                    )}
                    {canComplete && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
                        onClick={() => setCompleteTarget(appointment)}
                        disabled={isBusy}
                      >
                        <CheckCircle2 className="size-4" /> Complete visit
                      </Button>
                    )}
                    {canAttend && (
                      <Button
                        size="sm"
                        variant={appointment.checkedIn ? "soft" : "outline"}
                        className="rounded-xl"
                        onClick={() => toggleAttendance(appointment)}
                        disabled={isBusy}
                      >
                        <UserCheck className="size-4" />
                        {appointment.checkedIn ? "Present · undo check-in" : "Mark patient present"}
                      </Button>
                    )}
                    {canDocument && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-xl"
                          onClick={() => setRxTarget(appointment)}
                        >
                          <FileHeart className="size-4" />
                          {appointment.prescription ? "Edit prescription" : "Write prescription"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-xl"
                          onClick={() => setNotesTarget(appointment)}
                        >
                          <NotebookPen className="size-4" />
                          {appointment.consultationNotes ? "Edit notes" : "Add notes"}
                        </Button>
                      </>
                    )}
                    {appointment.prescription && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="rounded-xl"
                        onClick={() => downloadRx(appointment)}
                        disabled={downloadingId === id}
                      >
                        {downloadingId === id ? <Spinner /> : <Download className="size-4" />}
                        Rx PDF
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-xl"
                      onClick={() => setHistoryTarget(appointment)}
                    >
                      <History className="size-4" />
                      History ({(appointment.patientHistory || []).length})
                    </Button>
                    {appointment.status === "pending" && (
                      <span className="ml-auto text-[11.5px] font-semibold text-amber-700 dark:text-amber-300">
                        Consultation unlocks once the patient completes payment
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      <PrescriptionModal
        appointment={rxTarget}
        onClose={() => setRxTarget(null)}
        onSaved={replaceAppointment}
      />
      <NotesModal
        appointment={notesTarget}
        onClose={() => setNotesTarget(null)}
        onSaved={replaceAppointment}
      />
      <HistoryModal appointment={historyTarget} onClose={() => setHistoryTarget(null)} />

      <ConfirmDialog
        open={Boolean(completeTarget)}
        onClose={() => {
          if (!completing) setCompleteTarget(null);
        }}
        onConfirm={confirmComplete}
        title="Mark this consultation as completed?"
        description={
          completeTarget ? (
            <div className="space-y-2">
              <p>
                This will close the visit for <strong className="text-foreground">{completeTarget.patientName}</strong>{" "}
                ({completeTarget.bookingRef}) on {formatDateLong(completeTarget.date)}.
              </p>
              <p>
                You can still add or update the prescription and consultation notes afterwards, and the patient will be
                able to leave a review.
              </p>
            </div>
          ) : (
            ""
          )
        }
        confirmLabel={completing ? "Completing…" : "Complete consultation"}
        cancelLabel="Not yet"
        tone="primary"
        busy={completing}
      />
    </div>
  );
}
