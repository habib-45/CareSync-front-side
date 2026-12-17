"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { departmentName } from "@/lib/constants";
import { formatDate, formatDateLong, formatMoney, formatTime, todayISO } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Modal } from "@/components/ui/modal";
import { Skeleton, Spinner } from "@/components/ui/spinner";
import type { Slot } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MySlotsResponse {
  success: boolean;
  today: string;
  count: number;
  slots: Slot[];
}

type SlotFormState = {
  date: string;
  startTime: string;
  endTime: string;
  fee: string;
  mode: "In-Person" | "Online";
};

const SLOT_STATUS_STYLES: Record<string, { label: string; className: string }> = {
  available: {
    label: "Available",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25",
  },
  reserved: {
    label: "Reserved · awaiting payment",
    className: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
  },
  booked: {
    label: "Booked",
    className: "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/25",
  },
};

function addMinutes(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const total = Math.min(23 * 60 + 59, h * 60 + m + minutes);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function SlotFormModal({
  open,
  onClose,
  editing,
  defaultFee,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  editing: Slot | null;
  defaultFee: number;
  onSaved: () => void;
}) {
  const [form, setForm] = React.useState<SlotFormState>({
    date: todayISO(1),
    startTime: "17:00",
    endTime: "17:30",
    fee: String(defaultFee || 800),
    mode: "In-Person",
  });
  const [busy, setBusy] = React.useState(false);
  const [formError, setFormError] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    setFormError("");
    if (editing) {
      setForm({
        date: editing.date,
        startTime: editing.startTime,
        endTime: editing.endTime,
        fee: String(editing.fee),
        mode: editing.mode,
      });
    } else {
      setForm({
        date: todayISO(1),
        startTime: "17:00",
        endTime: "17:30",
        fee: String(defaultFee || 800),
        mode: "In-Person",
      });
    }
  }, [open, editing, defaultFee]);

  const setStart = (value: string) => {
    setForm((prev) => {
      const duration = Math.max(10, toMinutes(prev.endTime) - toMinutes(prev.startTime) || 30);
      const nextEnd = addMinutes(value, duration);
      const endTime = toMinutes(nextEnd) <= toMinutes(value) ? value : nextEnd;
      return { ...prev, startTime: value, endTime };
    });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!form.date) {
      setFormError("Please select a date.");
      return;
    }
    if (form.date < todayISO()) {
      setFormError("Slots cannot be created for a past date.");
      return;
    }
    if (!form.startTime || !form.endTime) {
      setFormError("Please enter both start and end times.");
      return;
    }
    const duration = toMinutes(form.endTime) - toMinutes(form.startTime);
    if (duration <= 0) {
      setFormError("End time must be later than the start time.");
      return;
    }
    if (duration < 10) {
      setFormError("A consultation slot must be at least 10 minutes long.");
      return;
    }
    if (duration > 240) {
      setFormError("A single slot cannot be longer than 4 hours.");
      return;
    }
    const feeNumber = Number(form.fee);
    if (form.fee === "" || !Number.isFinite(feeNumber) || feeNumber < 0) {
      setFormError("Please enter a valid consultation fee.");
      return;
    }

    setBusy(true);
    try {
      const body = {
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        fee: Math.round(feeNumber),
        mode: form.mode,
      };
      const res = editing
        ? await api<{ message: string }>(`/api/slots/${editing.id || editing._id}`, { method: "PUT", body })
        : await api<{ message: string }>("/api/slots", { method: "POST", body });
      toast.success(res.message || (editing ? "Slot updated." : "Slot published."));
      onSaved();
      onClose();
    } catch (err) {
      const message = errorMessage(err);
      setFormError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const duration = Math.max(0, toMinutes(form.endTime) - toMinutes(form.startTime));

  return (
    <Modal
      open={open}
      onClose={busy ? () => {} : onClose}
      title={editing ? "Edit consultation slot" : "Publish a new consultation slot"}
      description={
        editing
          ? "Only available (unbooked) slots can be edited. Overlapping times are rejected automatically."
          : "Choose when you will see patients. Doctor, department, session owner and hospital affiliation are attached automatically from your verified profile."
      }
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form="slot-form" disabled={busy}>
            {busy ? <Spinner /> : editing ? <CheckCircle2 className="size-4" /> : <Plus className="size-4" />}
            {busy ? "Saving…" : editing ? "Save slot" : "Publish slot"}
          </Button>
        </>
      }
    >
      <form id="slot-form" onSubmit={submit} className="space-y-4" noValidate>
        {formError && (
          <div role="alert" className="rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-[13px] font-semibold text-destructive">
            {formError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="slot-date">
              Date
            </label>
            <input
              id="slot-date"
              type="date"
              min={todayISO()}
              value={form.date}
              onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
              className="field-input"
              disabled={busy}
              required
            />
          </div>
          <div>
            <label className="field-label" htmlFor="slot-fee">
              Consultation fee (BDT)
            </label>
            <input
              id="slot-fee"
              type="number"
              min={0}
              max={100000}
              value={form.fee}
              onChange={(e) => setForm((prev) => ({ ...prev, fee: e.target.value }))}
              className="field-input"
              disabled={busy}
              required
            />
          </div>
          <div>
            <label className="field-label" htmlFor="slot-start">
              Start time (24h)
            </label>
            <input
              id="slot-start"
              type="time"
              value={form.startTime}
              onChange={(e) => setStart(e.target.value)}
              className="field-input"
              disabled={busy}
              required
            />
          </div>
          <div>
            <label className="field-label" htmlFor="slot-end">
              End time (24h)
            </label>
            <input
              id="slot-end"
              type="time"
              value={form.endTime}
              onChange={(e) => setForm((prev) => ({ ...prev, endTime: e.target.value }))}
              className="field-input"
              disabled={busy}
              required
            />
          </div>
        </div>

        <div>
          <p className="field-label">Quick duration</p>
          <div className="flex flex-wrap gap-2">
            {[15, 20, 30, 45, 60].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, endTime: addMinutes(prev.startTime, mins) }))}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12px] font-bold transition",
                  duration === mins
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:border-primary/35 hover:text-foreground"
                )}
                disabled={busy}
              >
                {mins} min
              </button>
            ))}
            <span className="ml-auto self-center text-[12px] font-semibold text-muted-foreground">
              {duration > 0 ? `${duration} minutes · ${formatTime(form.startTime)} – ${formatTime(form.endTime)}` : "Set times"}
            </span>
          </div>
        </div>

        <div>
          <p className="field-label">Consultation mode</p>
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-secondary/60 p-1.5">
            {(["In-Person", "Online"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, mode }))}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-bold transition",
                  form.mode === mode ? "bg-card text-primary shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground"
                )}
                disabled={busy}
              >
                {mode === "Online" ? <Video className="size-4" /> : <CalendarClock className="size-4" />}
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-secondary/35 p-3.5 text-[12px] leading-relaxed text-muted-foreground">
          <p className="font-bold text-foreground">Safeguards applied on save</p>
          <ul className="mt-1.5 list-inside list-disc space-y-1">
            <li>Doctor, department and hospital fields are injected from your session — never from the browser.</li>
            <li>Overlapping slots for the same doctor and date are rejected with a clear conflict message.</li>
            <li>Patients can only see available slots; reserved/booked slots are locked.</li>
          </ul>
        </div>
      </form>
    </Modal>
  );
}

export function ScheduleTab() {
  const { doctorProfile } = useAuth();
  const [data, setData] = React.useState<MySlotsResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [range, setRange] = React.useState<"upcoming" | "past" | "all">("upcoming");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Slot | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Slot | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const canPublish = Boolean(
    doctorProfile && doctorProfile.verificationStatus === "approved" && doctorProfile.isActive !== false
  );

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api<MySlotsResponse>("/api/slots/mine")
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
  const today = data?.today || todayISO();
  const slots = React.useMemo(() => data?.slots ?? [], [data]);

  const filtered = React.useMemo(() => {
    if (range === "upcoming") return slots.filter((s) => s.date >= today);
    if (range === "past") return [...slots].filter((s) => s.date < today).reverse();
    return [...slots].reverse();
  }, [slots, range, today]);

  const grouped = React.useMemo(() => {
    const map = new Map<string, Slot[]>();
    for (const slot of filtered) {
      if (!map.has(slot.date)) map.set(slot.date, []);
      map.get(slot.date)!.push(slot);
    }
    return Array.from(map.entries()).map(([date, list]) => ({
      date,
      slots: list.sort((a, b) => a.startTime.localeCompare(b.startTime)),
    }));
  }, [filtered]);

  const counts = React.useMemo(
    () => ({
      available: slots.filter((s) => s.status === "available" && s.date >= today).length,
      reserved: slots.filter((s) => s.status === "reserved").length,
      booked: slots.filter((s) => s.status === "booked").length,
      upcomingDays: new Set(slots.filter((s) => s.date >= today).map((s) => s.date)).size,
    }),
    [slots, today]
  );

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await api<{ message: string }>(`/api/slots/${deleteTarget.id || deleteTarget._id}`, {
        method: "DELETE",
      });
      toast.success(res.message || "Slot removed.");
      setDeleteTarget(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {!canPublish && doctorProfile && (
        <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-[13px] dark:border-amber-500/30 dark:bg-amber-500/10 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-300" />
            <div>
              <p className="font-bold text-amber-900 dark:text-amber-200">
                {doctorProfile.verificationStatus === "pending"
                  ? "Your specialist profile is pending admin verification"
                  : doctorProfile.verificationStatus === "rejected"
                    ? "Your specialist application needs corrections"
                    : "Your specialist profile is currently inactive"}
              </p>
              <p className="mt-0.5 text-amber-800/80 dark:text-amber-200/70">
                {doctorProfile.verificationStatus === "rejected" && doctorProfile.rejectionReason
                  ? `Reviewer note: ${doctorProfile.rejectionReason}. Update your credentials in profile settings to resubmit.`
                  : "You can prepare your profile now, but publishing consultation slots unlocks once an administrator approves your account."}
              </p>
            </div>
          </div>
          <Button render={<Link href="/profile" />} variant="outline" size="sm" className="shrink-0 rounded-xl">
            Open profile settings
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface-card flex items-center gap-4 p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <CalendarClock className="size-5" />
          </span>
          <div>
            <p className="font-display text-[28px] font-semibold leading-none">{loading && !data ? "—" : counts.available}</p>
            <p className="mt-1 text-[12px] font-bold text-muted-foreground">Open slots (upcoming)</p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-4 p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
            <CheckCircle2 className="size-5" />
          </span>
          <div>
            <p className="font-display text-[28px] font-semibold leading-none">{loading && !data ? "—" : counts.booked}</p>
            <p className="mt-1 text-[12px] font-bold text-muted-foreground">Booked &amp; confirmed</p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-4 p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <Clock className="size-5" />
          </span>
          <div>
            <p className="font-display text-[28px] font-semibold leading-none">{loading && !data ? "—" : counts.reserved}</p>
            <p className="mt-1 text-[12px] font-bold text-muted-foreground">Reserved (awaiting payment)</p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-4 p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
            <CalendarPlus className="size-5" />
          </span>
          <div>
            <p className="font-display text-[28px] font-semibold leading-none">{loading && !data ? "—" : counts.upcomingDays}</p>
            <p className="mt-1 text-[12px] font-bold text-muted-foreground">Clinic days scheduled</p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "upcoming", label: "Upcoming" },
              { key: "past", label: "Past" },
              { key: "all", label: "All slots" },
            ] as { key: typeof range; label: string }[]
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setRange(opt.key)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition",
                range === opt.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/35 hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="rounded-xl" onClick={reload} disabled={loading}>
            <RefreshCw className={cn("size-4", loading && "animate-spin")} /> Refresh
          </Button>
          <Button
            size="sm"
            className="rounded-xl"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            disabled={!canPublish}
            title={!canPublish ? "Available after admin verification" : undefined}
          >
            {canPublish ? <Plus className="size-4" /> : <Lock className="size-4" />}
            Publish new slot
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

      <div className="mt-5 space-y-6">
        {loading && !data ? (
          <div className="surface-card space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : grouped.length === 0 ? (
          <div className="surface-card flex flex-col items-center px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
              <CalendarClock className="size-6" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold">
              {range === "past" ? "No past slots" : "No consultation slots here yet"}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {range === "upcoming"
                ? "Publish your next OPD or online session so patients can reserve a real opening. Slots appear instantly in the public directory."
                : "Switch the range above to see other slots."}
            </p>
            {canPublish && range !== "past" && (
              <Button
                className="mt-5 rounded-xl"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="size-4" /> Publish your first slot
              </Button>
            )}
          </div>
        ) : (
          grouped.map((group) => {
            const d = new Date(`${group.date}T00:00:00`);
            const isToday = group.date === today;
            return (
              <section key={group.date}>
                <div className="mb-2.5 flex items-center gap-3">
                  <div className="flex items-baseline gap-2">
                    <h3 className="font-display text-xl font-semibold tracking-[-0.02em]">
                      {isToday ? "Today" : formatDateLong(group.date)}
                    </h3>
                    {isToday && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                        Today
                      </span>
                    )}
                  </div>
                  <span className="text-[11.5px] font-semibold text-muted-foreground">
                    {d.toLocaleDateString("en-GB", { weekday: "long" })} · {group.slots.length} slot
                    {group.slots.length === 1 ? "" : "s"}
                  </span>
                  <span className="h-px flex-1 bg-border" />
                </div>

                <div className="surface-card divide-y divide-border overflow-hidden">
                  {group.slots.map((slot) => {
                    const id = slot.id || slot._id;
                    const statusStyle = SLOT_STATUS_STYLES[slot.status] || SLOT_STATUS_STYLES.available;
                    const isAvailable = slot.status === "available";
                    const isPast = slot.date < today;
                    const appt = slot.appointment && typeof slot.appointment === "object" ? slot.appointment : null;
                    return (
                      <div key={id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                        <div className="flex w-full shrink-0 items-center gap-3 sm:w-[190px]">
                          <span
                            className={cn(
                              "grid size-10 shrink-0 place-items-center rounded-xl",
                              slot.mode === "Online"
                                ? "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"
                                : "bg-primary/10 text-primary"
                            )}
                          >
                            {slot.mode === "Online" ? <Video className="size-4" /> : <CalendarClock className="size-4" />}
                          </span>
                          <div>
                            <p className="text-[13.5px] font-bold leading-tight">
                              {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                            </p>
                            <p className="text-[11.5px] font-semibold text-muted-foreground">
                              {slot.mode} · {formatMoney(slot.fee)}
                            </p>
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold", statusStyle.className)}>
                            <span className={cn("size-1.5 rounded-full", slot.status === "available" ? "bg-emerald-500" : slot.status === "booked" ? "bg-sky-500" : "bg-amber-500")} />
                            {statusStyle.label}
                          </span>
                          {appt && (
                            <p className="mt-1.5 text-[12px] text-muted-foreground">
                              <span className="font-bold text-foreground">{appt.patientName}</span> · {appt.bookingRef}
                              {appt.patientPhone ? ` · ${appt.patientPhone}` : ""}
                              {appt.status ? ` · ${appt.status}` : ""}
                            </p>
                          )}
                          {!appt && isAvailable && !isPast && (
                            <p className="mt-1.5 text-[12px] text-muted-foreground">
                              Visible to patients in the booking calendar · {departmentName(slot.department)}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {isAvailable ? (
                            <>
                              <Button
                                size="xs"
                                variant="outline"
                                className="rounded-lg"
                                onClick={() => {
                                  setEditing(slot);
                                  setFormOpen(true);
                                }}
                                disabled={isPast}
                              >
                                <Pencil className="size-3.5" /> Edit
                              </Button>
                              <Button
                                size="xs"
                                variant="ghost"
                                className="rounded-lg text-destructive hover:bg-destructive/10"
                                onClick={() => setDeleteTarget(slot)}
                              >
                                <Trash2 className="size-3.5" /> Delete
                              </Button>
                            </>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary/60 px-2.5 py-1.5 text-[11px] font-semibold text-muted-foreground">
                              <Lock className="size-3" /> Locked while {slot.status}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}
      </div>

      <p className="mt-5 text-[11.5px] text-muted-foreground">
        Showing slots for {formatDate(today)} onward. Reserved and booked slots cannot be edited or deleted until the
        linked appointment is cancelled.
      </p>

      <SlotFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editing={editing}
        defaultFee={doctorProfile?.consultationFee || 800}
        onSaved={reload}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        title="Delete this consultation slot?"
        description={
          deleteTarget ? (
            <p>
              The slot on <strong className="text-foreground">{formatDateLong(deleteTarget.date)}</strong> from{" "}
              <strong className="text-foreground">
                {formatTime(deleteTarget.startTime)} to {formatTime(deleteTarget.endTime)}
              </strong>{" "}
              will be removed from the public booking calendar immediately. This cannot be undone.
            </p>
          ) : (
            ""
          )
        }
        confirmLabel={deleting ? "Deleting…" : "Delete slot"}
        cancelLabel="Keep slot"
        busy={deleting}
      />
    </div>
  );
}
