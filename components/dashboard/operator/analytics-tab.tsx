"use client";

import * as React from "react";
import {
  AlertCircle,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock,
  IndianRupee,
  RefreshCw,
  Star,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { APPOINTMENT_STATUS_STYLES, departmentName } from "@/lib/constants";
import { formatDate, formatMoney, formatTime, monthLabel } from "@/lib/format";
import { BarChart, HorizontalBreakdown, RevenueTrendChart } from "@/components/dashboard/charts";
import { StatCard } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/spinner";
import type { OperatorAnalytics } from "@/lib/types";
import { cn } from "@/lib/utils";

interface OperatorAnalyticsResponse {
  success: boolean;
  analytics: OperatorAnalytics;
}

export function AnalyticsTab() {
  const [analytics, setAnalytics] = React.useState<OperatorAnalytics | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api<OperatorAnalyticsResponse>("/api/analytics/operator")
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
          <p className="font-bold text-destructive">Could not load practice analytics</p>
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

  const trendRevenue = analytics.trend.map((t) => ({
    month: t.month,
    value: t.revenue,
    appointments: t.appointments,
  }));
  const trendVolume = analytics.trend.map((t) => ({
    label: monthLabel(t.month),
    value: t.appointments,
    secondary: t.completed,
    hint: `${monthLabel(t.month)}: ${t.appointments} booked · ${t.completed} completed`,
  }));
  const totalTrendAppointments = analytics.trend.reduce((s, t) => s + t.appointments, 0);

  const statusBreakdown = [
    { label: "Completed", value: analytics.totalCompleted, tone: "bg-emerald-500" },
    { label: "Upcoming (confirmed / in progress)", value: analytics.upcomingCount, tone: "bg-sky-500" },
    { label: "Pending payment", value: analytics.pendingPaymentCount, tone: "bg-amber-500" },
    { label: "Cancelled", value: analytics.totalCancelled, tone: "bg-rose-400" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/[0.06] px-3.5 py-1.5 text-[12px] font-semibold text-primary">
          <BarChart3 className="size-4" /> Live MongoDB aggregation pipeline · $match → $lookup → $group → $project
        </p>
        <Button variant="outline" size="sm" className="self-start rounded-xl sm:self-auto" onClick={() => setReloadKey((k) => k + 1)} disabled={loading}>
          <RefreshCw className={cn("size-4", loading && "animate-spin")} /> Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={formatMoney(analytics.totalRevenue)}
          hint="Paid, non-cancelled consultations"
          icon={IndianRupee}
          tint="bg-coral/12 text-coral"
        />
        <StatCard
          label="Total appointments"
          value={analytics.totalAppointments}
          hint={`${analytics.totalCompleted} completed · ${analytics.totalCancelled} cancelled`}
          icon={CalendarClock}
          tint="bg-primary/10 text-primary"
        />
        <StatCard
          label="Completion rate"
          value={`${analytics.completionRate}%`}
          hint="Completed ÷ all appointments"
          icon={CheckCircle2}
          tint="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
        />
        <StatCard
          label="Patient rating"
          value={analytics.averageRating ? `${analytics.averageRating.toFixed(1)} / 5` : "No reviews yet"}
          hint={`${analytics.totalReviews} verified review${analytics.totalReviews === 1 ? "" : "s"}`}
          icon={Star}
          tint="bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Unique patients"
          value={analytics.uniquePatients}
          hint="Excluding cancelled bookings"
          icon={Users}
          tint="bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
        />
        <StatCard
          label="Upcoming consultations"
          value={analytics.upcomingCount}
          hint="Confirmed or in progress"
          icon={CalendarClock}
          tint="bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"
        />
        <StatCard
          label="Awaiting payment"
          value={analytics.pendingPaymentCount}
          hint="Unpaid holds that may still convert"
          icon={Clock}
          tint="bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
        />
        <StatCard
          label="Avg. revenue / visit"
          value={
            analytics.totalCompleted + analytics.upcomingCount > 0
              ? formatMoney(Math.round(analytics.totalRevenue / Math.max(1, analytics.totalAppointments - analytics.pendingPaymentCount - analytics.totalCancelled)))
              : formatMoney(0)
          }
          hint="Across paid appointments"
          icon={Wallet}
          tint="bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300"
        />
      </div>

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
            <RevenueTrendChart data={trendRevenue} />
          </div>
          <p className="mt-3 text-[11.5px] text-muted-foreground">
            Total across the 6-month window: {formatMoney(trendRevenue.reduce((s, t) => s + t.value, 0))}
          </p>
        </section>

        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Appointment volume</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">Booked vs completed visits per month</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-primary" /> Booked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-coral/70" /> Completed
              </span>
            </div>
          </div>
          <div className="mt-6">
            <BarChart
              data={trendVolume}
              height={190}
              showSecondary
              valueFormatter={(v) => `${v} appointments`}
            />
          </div>
          <p className="mt-3 text-[11.5px] text-muted-foreground">
            {totalTrendAppointments} appointments booked in the last 6 months.
          </p>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="surface-card p-5 sm:p-6 lg:col-span-2">
          <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Consultation mix</h2>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">Lifetime breakdown by appointment state</p>
          <div className="mt-6">
            <HorizontalBreakdown items={statusBreakdown} />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border/80 pt-5 text-center">
            <div className="rounded-2xl bg-secondary/50 px-3 py-3">
              <p className="font-display text-2xl font-semibold leading-none">{analytics.totalReviews}</p>
              <p className="mt-1 text-[11px] font-bold text-muted-foreground">Patient reviews</p>
            </div>
            <div className="rounded-2xl bg-secondary/50 px-3 py-3">
              <p className="font-display text-2xl font-semibold leading-none">
                {analytics.averageRating ? analytics.averageRating.toFixed(1) : "—"}
              </p>
              <p className="mt-1 text-[11px] font-bold text-muted-foreground">Average rating</p>
            </div>
          </div>
        </section>

        <section className="surface-card overflow-hidden lg:col-span-3">
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Recent consultations</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">Latest 6 bookings across your practice</p>
            </div>
          </div>
          {analytics.recentAppointments.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">No consultations recorded yet.</p>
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
                      <p className="truncate text-[13.5px] font-bold">{item.patientName}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                        {formatDate(item.date)} · {formatTime(item.startTime)} – {formatTime(item.endTime)} ·{" "}
                        {item.mode} · {departmentName(item.department)}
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
      </div>
    </div>
  );
}
