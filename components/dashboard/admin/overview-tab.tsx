"use client";

import * as React from "react";
import {
  AlertCircle,
  BadgeCheck,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  RefreshCw,
  Star,
  TrendingUp,
  Users,
  UsersRound,
} from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { APPOINTMENT_STATUS_STYLES, departmentName, VERIFICATION_STYLES } from "@/lib/constants";
import { formatDate, formatDateTime, formatMoney, formatTime, monthLabel } from "@/lib/format";
import { BarChart, HorizontalBreakdown, RevenueTrendChart } from "@/components/dashboard/charts";
import { StatCard } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/spinner";
import type { AdminAnalytics } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AdminAnalyticsResponse {
  success: boolean;
  analytics: AdminAnalytics;
}

export function OverviewTab({ onJump }: { onJump: (tab: string) => void }) {
  const [analytics, setAnalytics] = React.useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api<AdminAnalyticsResponse>("/api/analytics/admin")
      .then((res) => {
        if (active) setAnalytics(res.analytics);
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

  if (error) {
    return (
      <div className="surface-card flex flex-col items-start justify-between gap-3 border-destructive/25 bg-destructive/5 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-bold text-destructive">Could not load platform analytics</p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
        </div>
        <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
          <RefreshCw className="size-4" /> Try again
        </Button>
      </div>
    );
  }

  if (loading && !analytics) {
    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="surface-card p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-4 h-8 w-28" />
              <Skeleton className="mt-3 h-3 w-36" />
            </div>
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="surface-card p-6">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-6 h-48 w-full" />
          </div>
          <div className="surface-card p-6">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-6 h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  const t = analytics.totals;
  const revenueTrend = analytics.monthly.map((m) => ({
    month: m.month,
    value: m.revenue,
    appointments: m.appointments,
  }));
  const volumeBars = analytics.monthly.map((m) => ({
    label: monthLabel(m.month),
    value: m.appointments,
    secondary: m.completed,
    hint: `${monthLabel(m.month)}: ${m.appointments} booked · ${m.completed} completed`,
  }));

  const statusItems = analytics.statusBreakdown.map((row) => {
    const style = APPOINTMENT_STATUS_STYLES[row.status];
    const tone =
      row.status === "completed"
        ? "bg-emerald-500"
        : row.status === "confirmed"
          ? "bg-sky-500"
          : row.status === "in-progress"
            ? "bg-violet-500"
            : row.status === "pending"
              ? "bg-amber-500"
              : "bg-rose-400";
    return {
      label: style?.label || row.status,
      value: row.count,
      tone,
    };
  });

  const departmentBars = analytics.byDepartment.slice(0, 6).map((d) => ({
    label: departmentName(d.department).split(" ")[0],
    value: d.appointments,
    secondary: d.completed,
    hint: `${departmentName(d.department)}: ${d.appointments} visits · ${formatMoney(d.revenue)} revenue`,
  }));

  const userRoleBreakdown = [
    { label: "Patients", value: analytics.users.byRole.patient || 0, tone: "bg-primary" },
    { label: "Operators (doctors)", value: analytics.users.byRole.operator || 0, tone: "bg-coral" },
    { label: "Administrators", value: analytics.users.byRole.admin || 0, tone: "bg-violet-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/[0.06] px-3.5 py-1.5 text-[12px] font-semibold text-primary">
          <BarChart3 className="size-4" /> Platform-wide MongoDB $facet aggregation across appointments, users, doctors,
          payments &amp; reviews
        </p>
        <Button
          variant="outline"
          size="sm"
          className="self-start rounded-xl sm:self-auto"
          onClick={() => setReloadKey((k) => k + 1)}
          disabled={loading}
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} /> Refresh
        </Button>
      </div>

      {/* Primary totals */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Platform revenue"
          value={formatMoney(t.totalRevenue)}
          hint={`${t.paidBookings} paid booking${t.paidBookings === 1 ? "" : "s"} (excl. cancelled)`}
          icon={IndianRupee}
          tint="bg-coral/12 text-coral"
        />
        <StatCard
          label="Total appointments"
          value={t.totalAppointments}
          hint={`${t.completionRate}% completion · ${t.cancellationRate}% cancellation`}
          icon={CalendarClock}
          tint="bg-primary/10 text-primary"
        />
        <StatCard
          label="Registered users"
          value={analytics.users.total}
          hint={`${analytics.users.suspended} suspended account${analytics.users.suspended === 1 ? "" : "s"}`}
          icon={Users}
          tint="bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
        />
        <StatCard
          label="Verified specialists"
          value={analytics.doctors.approved}
          hint={`${analytics.doctors.total} total profiles · ${analytics.doctors.pending} awaiting review`}
          icon={BadgeCheck}
          tint="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
        />
      </div>

      {/* Status counters row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {[
          { label: "Completed", value: t.completed, tone: "text-emerald-700 dark:text-emerald-300" },
          { label: "Confirmed", value: t.confirmed, tone: "text-sky-700 dark:text-sky-300" },
          { label: "In progress", value: t.inProgress, tone: "text-violet-700 dark:text-violet-300" },
          { label: "Pending payment", value: t.pending, tone: "text-amber-700 dark:text-amber-300" },
          { label: "Cancelled", value: t.cancelled, tone: "text-rose-700 dark:text-rose-300" },
          { label: "Pending doctors", value: analytics.doctors.pending, tone: "text-coral" },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onJump(item.label === "Pending doctors" ? "verification" : "appointments")}
            className="rounded-2xl border border-border bg-card px-4 py-3.5 text-left transition hover:border-primary/30 hover:shadow-[var(--shadow-card)]"
          >
            <p className={cn("font-display text-[26px] font-semibold leading-none tracking-[-0.02em]", item.tone)}>
              {item.value}
            </p>
            <p className="mt-1.5 text-[11.5px] font-bold text-muted-foreground">{item.label}</p>
          </button>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Revenue trend</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">Monthly paid consultation revenue (last 6 months)</p>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-coral/12 text-coral">
              <TrendingUp className="size-5" />
            </span>
          </div>
          <div className="mt-6">
            <RevenueTrendChart data={revenueTrend} />
          </div>
          <p className="mt-3 text-[11.5px] text-muted-foreground">
            6-month total: {formatMoney(revenueTrend.reduce((s, r) => s + r.value, 0))}
          </p>
        </section>

        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Booking volume</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">Booked vs completed visits per month</p>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
              <BarChart3 className="size-5" />
            </span>
          </div>
          <div className="mt-6">
            <BarChart data={volumeBars} height={190} showSecondary valueFormatter={(v) => `${v} booked`} />
          </div>
          <p className="mt-3 text-[11.5px] text-muted-foreground">
            Paid bookings in window: {analytics.monthly.reduce((s, m) => s + m.completed, 0)} completed consultations.
          </p>
        </section>
      </div>

      {/* Breakdowns */}
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="surface-card p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Appointment states</h2>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">All-time status distribution</p>
          <div className="mt-5">
            <HorizontalBreakdown items={statusItems} />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border/80 pt-4 text-center">
            <div className="rounded-2xl bg-secondary/50 px-3 py-3">
              <p className="font-display text-2xl font-semibold leading-none">{analytics.reviews.avgRating.toFixed(1)}</p>
              <p className="mt-1 text-[11px] font-bold text-muted-foreground">Avg. rating ({analytics.reviews.totalReviews})</p>
            </div>
            <div className="rounded-2xl bg-secondary/50 px-3 py-3">
              <p className="font-display text-2xl font-semibold leading-none">{analytics.reviews.satisfactionRate}%</p>
              <p className="mt-1 text-[11px] font-bold text-muted-foreground">4–5★ satisfaction</p>
            </div>
          </div>
        </section>

        <section className="surface-card p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Community</h2>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">Accounts by role and payment outcomes</p>
          <div className="mt-5">
            <HorizontalBreakdown items={userRoleBreakdown} />
          </div>
          <div className="mt-5 border-t border-border/80 pt-4">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Payment records</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(analytics.payments).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between rounded-xl bg-secondary/45 px-3 py-2 text-[12px]">
                  <span className="font-semibold capitalize text-muted-foreground">{status}</span>
                  <span className="font-bold">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="surface-card p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Top departments</h2>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">Appointments and completions by specialty</p>
          {departmentBars.length === 0 ? (
            <p className="mt-8 text-center text-sm text-muted-foreground">No department activity yet.</p>
          ) : (
            <div className="mt-6">
              <BarChart data={departmentBars} height={170} showSecondary valueFormatter={(v) => `${v} visits`} />
            </div>
          )}
        </section>
      </div>

      {/* Top doctors + verification snapshot */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="surface-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Top specialists by revenue</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">Paid, non-cancelled consultations</p>
            </div>
            <Star className="size-5 text-amber-500" />
          </div>
          {analytics.topDoctorsByRevenue.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">No paid consultations yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {analytics.topDoctorsByRevenue.map((doc, index) => (
                <div key={`${doc.doctorName}-${index}`} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary/10 text-[12px] font-bold text-primary">
                    #{index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-bold">{doc.doctorName}</p>
                    <p className="text-[11.5px] font-semibold text-muted-foreground">
                      {departmentName(doc.department)} · {doc.paidAppointments} paid visit{doc.paidAppointments === 1 ? "" : "s"}
                    </p>
                  </div>
                  <p className="shrink-0 font-display text-lg font-semibold">{formatMoney(doc.revenue)}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Specialist verification</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">Credential review pipeline</p>
            </div>
            <Button variant="outline" size="xs" className="rounded-lg" onClick={() => onJump("verification")}>
              Open queue
            </Button>
          </div>
          <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
            {(["approved", "pending", "rejected"] as const).map((key) => {
              const style = VERIFICATION_STYLES[key];
              return (
                <div key={key} className="rounded-2xl border border-border bg-secondary/30 px-4 py-4">
                  <p className="font-display text-[28px] font-semibold leading-none">
                    {analytics.doctors[key]}
                  </p>
                  <p className={cn("mt-2 inline-flex rounded-full border px-2 py-0.5 text-[10.5px] font-bold", style.className)}>
                    {style.label}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="border-t border-border px-5 py-4 text-[12.5px] text-muted-foreground sm:px-6">
            <span className="font-bold text-foreground">{analytics.doctors.suspended}</span> specialist profile
            {analytics.doctors.suspended === 1 ? " is" : "s are"} currently suspended and delisted from the public catalog.
          </div>
        </section>
      </div>

      {/* Recent appointments */}
      <section className="surface-card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Latest bookings</h2>
            <p className="mt-0.5 text-[12.5px] text-muted-foreground">Most recent 7 consultations across the platform</p>
          </div>
          <Button variant="outline" size="xs" className="rounded-lg" onClick={() => onJump("appointments")}>
            View all
          </Button>
        </div>
        {analytics.recentAppointments.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No appointments booked yet.</p>
        ) : (
          <div className="divide-y divide-border">
            {analytics.recentAppointments.map((item) => {
              const style = APPOINTMENT_STATUS_STYLES[item.status] || {
                label: item.status,
                className: "bg-secondary text-secondary-foreground border-border",
                dot: "bg-muted-foreground",
              };
              return (
                <div key={item.id} className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-bold">
                      {item.patientName} <span className="font-semibold text-muted-foreground">→</span> {item.doctorName}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                      {item.bookingRef} · {departmentName(item.department)} · {formatDate(item.date)} ·{" "}
                      {formatTime(item.startTime)} · booked {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[12.5px] font-bold">{formatMoney(item.fee)}</span>
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold", style.className)}>
                      <span className={cn("size-1.5 rounded-full", style.dot)} />
                      {style.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick links */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { tab: "verification", label: "Review doctors", hint: `${analytics.doctors.pending} pending application${analytics.doctors.pending === 1 ? "" : "s"}`, icon: BadgeCheck },
          { tab: "users", label: "Manage users", hint: `${analytics.users.total} accounts · ${analytics.users.suspended} suspended`, icon: UsersRound },
          { tab: "payments", label: "Audit transactions", hint: `${analytics.payments.paid || 0} paid payments recorded`, icon: CreditCard },
          { tab: "tickets", label: "Support desk", hint: "Reply to patient inquiries", icon: CheckCircle2 },
        ].map((item) => (
          <button
            key={item.tab}
            type="button"
            onClick={() => onJump(item.tab)}
            className="surface-card flex items-center gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/30"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
              <item.icon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold">{item.label}</p>
              <p className="truncate text-[11.5px] text-muted-foreground">{item.hint}</p>
            </div>
          </button>
        ))}
      </div>

      {loading && (
        <p className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
          <AlertCircle className="size-3.5" /> Refreshing analytics…
        </p>
      )}
    </div>
  );
}
