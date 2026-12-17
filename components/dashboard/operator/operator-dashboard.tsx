"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  BarChart3,
  CalendarClock,
  Clock,
  ExternalLink,
  Stethoscope,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { departmentName } from "@/lib/constants";
import { greeting } from "@/lib/format";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { AnalyticsTab } from "@/components/dashboard/operator/analytics-tab";
import { QueueTab } from "@/components/dashboard/operator/queue-tab";
import { ScheduleTab } from "@/components/dashboard/operator/schedule-tab";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type TabKey = "queue" | "schedule" | "analytics";

export function OperatorDashboard() {
  const { user, doctorProfile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const tab: TabKey = rawTab === "schedule" || rawTab === "analytics" ? rawTab : "queue";

  const setTab = (next: TabKey) => {
    const qs = next === "queue" ? "" : `?tab=${next}`;
    router.replace(`${pathname}${qs}`, { scroll: false });
  };

  const tabs: { key: TabKey; label: string; icon: typeof Stethoscope }[] = [
    { key: "queue", label: "Patient queue", icon: Stethoscope },
    { key: "schedule", label: "My schedule", icon: CalendarClock },
    { key: "analytics", label: "Practice analytics", icon: BarChart3 },
  ];

  const approved = doctorProfile?.verificationStatus === "approved";
  const pending = doctorProfile?.verificationStatus === "pending";
  const rejected = doctorProfile?.verificationStatus === "rejected";

  return (
    <>
      <DashboardPageHeader
        eyebrow={`${greeting()}${user ? `, Dr. ${user.name.split(" ")[0]}` : ""}`}
        title="Doctor workspace"
        subtitle={
          doctorProfile
            ? `${departmentName(doctorProfile.department)} · ${doctorProfile.designation || "Specialist"} · Fouad Al-Khateeb Hospital, Cox's Bazar`
            : "Manage today's patient queue, publish consultation slots and track your practice."
        }
        action={
          <>
            {approved && doctorProfile?._id && (
              <Button render={<Link href={`/doctors/${doctorProfile._id}`} />} variant="outline" className="rounded-xl">
                <ExternalLink className="size-4" /> Public profile
              </Button>
            )}
            <Button render={<Link href="/profile" />} className="rounded-xl">
              <BadgeCheck className="size-4" /> Edit specialist profile
            </Button>
          </>
        }
      />

      {doctorProfile && !approved && (
        <div
          className={cn(
            "mb-6 flex flex-col justify-between gap-3 rounded-2xl border p-4 text-[13px] sm:flex-row sm:items-center",
            rejected
              ? "border-destructive/25 bg-destructive/5"
              : "border-amber-300 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10"
          )}
        >
          <div className="flex items-start gap-3">
            <Clock
              className={cn(
                "mt-0.5 size-5 shrink-0",
                rejected ? "text-destructive" : "text-amber-600 dark:text-amber-300"
              )}
            />
            <div>
              <p className={cn("font-bold", rejected ? "text-destructive" : "text-amber-900 dark:text-amber-200")}>
                {pending
                  ? "Verification in progress"
                  : rejected
                    ? "Your specialist application was not approved"
                    : "Your specialist profile is inactive"}
              </p>
              <p className="mt-0.5 text-muted-foreground">
                {pending
                  ? "An administrator is reviewing your credentials. You can set up your profile now — slot publishing unlocks after approval."
                  : rejected
                    ? doctorProfile.rejectionReason
                      ? `Reviewer note: ${doctorProfile.rejectionReason}. Update your credentials in profile settings to resubmit.`
                      : "Update your credentials and licence details in profile settings to resubmit for verification."
                    : "Contact the hospital administration to reactivate your specialist profile."}
              </p>
            </div>
          </div>
          <Button render={<Link href="/profile" />} variant="outline" size="sm" className="shrink-0 rounded-xl">
            Open profile settings
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-b border-border">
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
              {active && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-primary" />}
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {tab === "queue" && <QueueTab />}
        {tab === "schedule" && <ScheduleTab />}
        {tab === "analytics" && <AnalyticsTab />}
      </div>
    </>
  );
}
