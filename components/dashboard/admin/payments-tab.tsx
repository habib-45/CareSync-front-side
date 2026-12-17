"use client";

import * as React from "react";
import { AlertCircle, CreditCard, RefreshCw, Search } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatDateTime, formatMoney, formatTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/spinner";
import { FilterChip, PaginationBar, Pill } from "@/components/dashboard/admin/shared";
import type { Pagination, Payment } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PaymentSummaryRow {
  count: number;
  amount: number;
}

interface AdminPaymentsResponse {
  success: boolean;
  payments: Payment[];
  summary: Record<string, PaymentSummaryRow>;
  pagination: Pagination;
}

const LIMIT = 12;
const PAYMENT_STATUSES = ["paid", "pending", "failed", "cancelled", "refunded"] as const;

const PAYMENT_BADGE: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25",
  pending: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
  failed: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25",
  cancelled: "bg-neutral-200 text-neutral-700 border-neutral-300 dark:bg-neutral-500/15 dark:text-neutral-300 dark:border-neutral-500/25",
  refunded: "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25",
};

// Payments sent to the API are public-safe — the transaction statement is read-only.
export function PaymentsTab() {
  const [status, setStatus] = React.useState("");
  const [gateway, setGateway] = React.useState("");
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<AdminPaymentsResponse | null>(null);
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
    if (gateway) params.set("gateway", gateway);
    if (search) params.set("search", search);
    api<AdminPaymentsResponse>(`/api/admin/payments?${params.toString()}`)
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
  }, [status, gateway, search, page, reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);
  const summary = data?.summary;

  return (
    <div>
      {/* Aggregated summary (independent of table filters) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="surface-card p-5">
          <p className="text-[11.5px] font-bold uppercase tracking-wider text-muted-foreground">Collected (paid)</p>
          <p className="mt-2 font-display text-[30px] font-semibold leading-none tracking-[-0.03em]">
            {loading && !data ? "—" : formatMoney(summary?.paid?.amount || 0)}
          </p>
          <p className="mt-2 text-[11.5px] text-muted-foreground">
            {summary?.paid?.count || 0} successful transaction{summary?.paid?.count === 1 ? "" : "s"}
          </p>
        </div>
        <div className="surface-card p-5">
          <p className="text-[11.5px] font-bold uppercase tracking-wider text-muted-foreground">Pending / failed</p>
          <p className="mt-2 font-display text-[30px] font-semibold leading-none tracking-[-0.03em]">
            {loading && !data ? "—" : (summary?.pending?.count || 0) + (summary?.failed?.count || 0)}
          </p>
          <p className="mt-2 text-[11.5px] text-muted-foreground">
            {summary?.pending?.count || 0} pending · {summary?.failed?.count || 0} failed · {summary?.cancelled?.count || 0} cancelled
          </p>
        </div>
        <div className="surface-card p-5">
          <p className="text-[11.5px] font-bold uppercase tracking-wider text-muted-foreground">Refunded</p>
          <p className="mt-2 font-display text-[30px] font-semibold leading-none tracking-[-0.03em]">
            {loading && !data ? "—" : formatMoney(summary?.refunded?.amount || 0)}
          </p>
          <p className="mt-2 text-[11.5px] text-muted-foreground">
            {summary?.refunded?.count || 0} refund record{summary?.refunded?.count === 1 ? "" : "s"}
          </p>
        </div>
        <div className="surface-card flex flex-col justify-between p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11.5px] font-bold uppercase tracking-wider text-muted-foreground">Total records</p>
            <span className="grid size-9 place-items-center rounded-xl bg-coral/12 text-coral">
              <CreditCard className="size-[18px]" />
            </span>
          </div>
          <p className="mt-2 font-display text-[30px] font-semibold leading-none tracking-[-0.03em]">
            {loading && !data ? "—" : data?.pagination.total ?? 0}
          </p>
          <p className="mt-2 text-[11.5px] text-muted-foreground">Every gateway attempt is stored with transaction ID &amp; booking ref</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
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
          {PAYMENT_STATUSES.map((s) => (
            <FilterChip
              key={s}
              active={status === s}
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
              count={summary?.[s]?.count}
            >
              <span className="capitalize">{s}</span>
            </FilterChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={gateway}
            onChange={(e) => {
              setGateway(e.target.value);
              setPage(1);
            }}
            className="field-select h-10 w-auto min-w-[150px] text-[13px]"
            aria-label="Filter by gateway"
          >
            <option value="">All gateways</option>
            <option value="sslcommerz">SSLCommerz</option>
            <option value="demo">Sandbox (Demo)</option>
          </select>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Txn ID, booking ref, name…"
              className="field-input h-10 w-full pl-9 sm:w-64"
              aria-label="Search transactions"
            />
          </div>
          <Button variant="outline" size="icon-sm" onClick={reload} disabled={loading} aria-label="Refresh transactions">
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
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : !data || data.payments.length === 0 ? (
          <div className="surface-card flex flex-col items-center px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
              <CreditCard className="size-6" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold">No transactions match</h3>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Clear the filters or search with a booking reference like CS-XXXXXX.
            </p>
          </div>
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="hidden grid-cols-12 gap-3 border-b border-border bg-secondary/40 px-5 py-3 text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground lg:grid">
              <span className="col-span-4">Transaction</span>
              <span className="col-span-3">Patient → Specialist</span>
              <span className="col-span-2">Gateway / appt.</span>
              <span className="col-span-2">Amount</span>
              <span className="col-span-1 text-right">Status</span>
            </div>
            <div className="divide-y divide-border">
              {data.payments.map((payment) => {
                const appt = typeof payment.appointment === "object" && payment.appointment ? payment.appointment : null;
                return (
                  <div key={payment.id || payment._id} className="grid gap-3 px-5 py-4 lg:grid-cols-12 lg:items-center">
                    <div className="min-w-0 lg:col-span-4">
                      <p className="break-all font-mono text-[11.5px] font-bold">{payment.transactionId}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                        {payment.bookingRef} · {formatDateTime(payment.paidAt || payment.createdAt)}
                      </p>
                      {payment.bankTransactionId && (
                        <p className="mt-0.5 truncate font-mono text-[10.5px] text-muted-foreground">
                          Bank txn: {payment.bankTransactionId}
                        </p>
                      )}
                    </div>
                    <div className="min-w-0 lg:col-span-3">
                      <p className="truncate text-[13px] font-bold">{payment.patientName}</p>
                      <p className="truncate text-[11.5px] font-semibold text-muted-foreground">Dr. {payment.doctorName}</p>
                    </div>
                    <div className="lg:col-span-2">
                      <p className="text-[12px] font-bold">{payment.gateway === "sslcommerz" ? "SSLCommerz" : "Sandbox (Demo)"}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {appt?.date
                          ? `${formatDate(appt.date)} · ${formatTime(appt.startTime)}${appt.mode ? ` · ${appt.mode}` : ""}`
                          : "Appointment snapshot unavailable"}
                      </p>
                    </div>
                    <div className="lg:col-span-2">
                      <p className="font-display text-lg font-semibold leading-none">{formatMoney(payment.amount)}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{payment.currency || "BDT"}</p>
                    </div>
                    <div className="lg:col-span-1 lg:text-right">
                      <Pill
                        label={<span className="capitalize">{payment.status}</span>}
                        className={PAYMENT_BADGE[payment.status] || PAYMENT_BADGE.pending}
                      />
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
