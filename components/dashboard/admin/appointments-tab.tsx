"use client";

import * as React from "react";
import { AlertCircle, CalendarDays, RefreshCw, Search, Stethoscope, Video, MapPin } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { APPOINTMENT_STATUS_STYLES, departmentName, PAYMENT_STATUS_STYLES } from "@/lib/constants";
import { formatDate, formatDateTime, formatMoney, formatTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/spinner";
import { FilterChip, PaginationBar, Pill } from "@/components/dashboard/admin/shared";
import type { Appointment, Pagination } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AdminAppointmentsResponse {
  success: boolean;
  appointments: Appointment[];
  pagination: Pagination;
}

const LIMIT = 10;
const STATUSES = ["pending", "confirmed", "in-progress", "completed", "cancelled"] as const;

export function AppointmentsTab() {
  const [status, setStatus] = React.useState("");
  const [paymentStatus, setPaymentStatus] = React.useState("");
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<AdminAppointmentsResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (status) params.set("status", status);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    if (search) params.set("search", search);
    api<AdminAppointmentsResponse>(`/api/admin/appointments?${params.toString()}`)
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
  }, [status, paymentStatus, search, page, reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);

  return (
    <div>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={status === ""}
            onClick={() => {
              setStatus("");
              setPage(1);
            }}
          >
            All statuses
          </FilterChip>
          {STATUSES.map((s) => (
            <FilterChip
              key={s}
              active={status === s}
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
            >
              {APPOINTMENT_STATUS_STYLES[s].label}
            </FilterChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
            className="field-select h-10 w-auto min-w-[140px] text-[13px]"
            aria-label="Filter by payment status"
          >
            <option value="">Any payment</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="refunded">Refunded</option>
          </select>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search ref, patient, doctor…"
              className="field-input h-10 w-full pl-9 sm:w-64"
              aria-label="Search appointments"
            />
          </div>
          <Button variant="outline" size="icon-sm" onClick={reload} disabled={loading} aria-label="Refresh appointments">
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

      <div className="mt-5">
        {loading && !data ? (
          <div className="surface-card space-y-3 p-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : !data || data.appointments.length === 0 ? (
          <div className="surface-card flex flex-col items-center px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
              <CalendarDays className="size-6" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold">No appointments found</h3>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {search ? "No booking matches your search. Try a different booking reference or patient name." : "Try clearing the status or payment filters."}
            </p>
          </div>
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="hidden grid-cols-12 gap-3 border-b border-border bg-secondary/40 px-5 py-3 text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground lg:grid">
              <span className="col-span-3">Booking</span>
              <span className="col-span-3">Patient &amp; specialist</span>
              <span className="col-span-2">Schedule</span>
              <span className="col-span-1">Fee</span>
              <span className="col-span-3 text-right">Status</span>
            </div>
            <div className="divide-y divide-border">
              {data.appointments.map((a) => {
                const id = a.id || a._id;
                const style = APPOINTMENT_STATUS_STYLES[a.status] || {
                  label: a.status,
                  className: "bg-secondary text-secondary-foreground border-border",
                  dot: "bg-muted-foreground",
                };
                const payStyle = PAYMENT_STATUS_STYLES[a.paymentStatus] || PAYMENT_STATUS_STYLES.unpaid;
                return (
                  <div key={id} className="grid gap-3 px-5 py-4 lg:grid-cols-12 lg:items-center">
                    <div className="min-w-0 lg:col-span-3">
                      <p className="font-mono text-[12px] font-bold">{a.bookingRef}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted-foreground">Booked {formatDateTime(a.createdAt)}</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-muted-foreground">
                        {a.mode === "Online" ? <Video className="size-3 text-sky-600" /> : <MapPin className="size-3 text-primary" />}
                        {a.mode}
                      </p>
                    </div>
                    <div className="min-w-0 lg:col-span-3">
                      <p className="truncate text-[13.5px] font-bold">{a.patientName}</p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-[12px] font-semibold text-muted-foreground">
                        <Stethoscope className="size-3.5 shrink-0 text-primary/70" />
                        {a.doctorName}
                      </p>
                      <p className="truncate text-[11.5px] text-muted-foreground">
                        {departmentName(a.department)}
                        {a.patientPhone ? ` · ${a.patientPhone}` : ""}
                      </p>
                    </div>
                    <div className="lg:col-span-2">
                      <p className="text-[13px] font-bold">{formatDate(a.date)}</p>
                      <p className="text-[11.5px] font-semibold text-muted-foreground">
                        {formatTime(a.startTime)} – {formatTime(a.endTime)}
                      </p>
                    </div>
                    <div className="lg:col-span-1">
                      <p className="font-display text-lg font-semibold leading-none">{formatMoney(a.fee)}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 lg:col-span-3 lg:justify-end">
                      <Pill
                        label={
                          <>
                            <span className={cn("size-1.5 rounded-full", style.dot)} />
                            {style.label}
                          </>
                        }
                        className={style.className}
                      />
                      <Pill label={payStyle.label} className={payStyle.className} />
                      {a.checkedIn && (
                        <Pill
                          label="Checked in"
                          className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300"
                        />
                      )}
                      {a.prescription && (
                        <Pill
                          label="Rx issued"
                          className="border-primary/20 bg-primary/8 text-primary"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <PaginationBar pagination={data?.pagination || null} onPage={setPage} busy={loading} />
    </div>
  );
}
