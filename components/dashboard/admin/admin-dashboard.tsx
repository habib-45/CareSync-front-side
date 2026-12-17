"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  MessagesSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { greeting } from "@/lib/format";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { AppointmentsTab } from "@/components/dashboard/admin/appointments-tab";
import { OverviewTab } from "@/components/dashboard/admin/overview-tab";
import { PaymentsTab } from "@/components/dashboard/admin/payments-tab";
import { TicketsTab } from "@/components/dashboard/admin/tickets-tab";
import { UsersTab } from "@/components/dashboard/admin/users-tab";
import { VerificationTab } from "@/components/dashboard/admin/verification-tab";
import { cn } from "@/lib/utils";

type TabKey = "overview" | "verification" | "users" | "appointments" | "payments" | "tickets";

const TAB_KEYS: TabKey[] = ["overview", "verification", "users", "appointments", "payments", "tickets"];

const TABS: { key: TabKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "overview", label: "Platform overview", icon: LayoutDashboard },
  { key: "verification", label: "Verification queue", icon: BadgeCheck },
  { key: "users", label: "Users & roles", icon: Users },
  { key: "appointments", label: "Appointments", icon: CalendarDays },
  { key: "payments", label: "Transaction audit", icon: CreditCard },
  { key: "tickets", label: "Support tickets", icon: MessagesSquare },
];

export function AdminDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const tab: TabKey = TAB_KEYS.includes(rawTab as TabKey) ? (rawTab as TabKey) : "overview";

  const setTab = React.useCallback(
    (next: string) => {
      const valid = TAB_KEYS.includes(next as TabKey) ? (next as TabKey) : "overview";
      const qs = valid === "overview" ? "" : `?tab=${valid}`;
      router.replace(`${pathname}${qs}`, { scroll: false });
    },
    [pathname, router]
  );

  return (
    <>
      <DashboardPageHeader
        eyebrow={`${greeting()}${user ? `, ${user.name.split(" ")[0]}` : ""}`}
        title="Admin console"
        subtitle="Verify specialists, manage roles and access, audit payment transactions and keep CareSync — Fouad Al-Khateeb Hospital running safely."
        action={
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3.5 py-2 text-[12px] font-bold text-violet-800 dark:border-violet-500/25 dark:bg-violet-500/15 dark:text-violet-300">
            <ShieldCheck className="size-4" /> Administrator access
          </span>
        }
      />

      <div className="flex flex-wrap items-center gap-1 border-b border-border">
        {TABS.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "relative inline-flex items-center gap-2 rounded-t-xl px-3.5 py-3 text-[13px] font-bold transition",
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
        {tab === "overview" && <OverviewTab onJump={setTab} />}
        {tab === "verification" && <VerificationTab />}
        {tab === "users" && <UsersTab />}
        {tab === "appointments" && <AppointmentsTab />}
        {tab === "payments" && <PaymentsTab />}
        {tab === "tickets" && <TicketsTab />}
      </div>
    </>
  );
}
