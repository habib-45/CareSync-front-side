"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  BarChart3,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CreditCard,
  ExternalLink,
  Globe,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  ReceiptText,
  Sparkles,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Spinner } from "@/components/ui/spinner";
import { api, mediaUrl } from "@/lib/api";
import { roleHome, useAuth } from "@/lib/auth-context";
import { initials } from "@/lib/format";
import type { DoctorProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: typeof CalendarDays;
  external?: boolean;
}

function navForRole(role: string, doctorProfile: DoctorProfile | null): { workspace: string; items: NavItem[] } {
  if (role === "operator") {
    const publicProfile =
      doctorProfile?._id && doctorProfile.verificationStatus === "approved"
        ? `/doctors/${doctorProfile._id}`
        : "/profile";
    return {
      workspace: "Doctor workspace",
      items: [
        { key: "queue", label: "Patient queue", href: "/dashboard/operator", icon: Stethoscope },
        { key: "schedule", label: "My schedule", href: "/dashboard/operator?tab=schedule", icon: CalendarClock },
        { key: "analytics", label: "Practice analytics", href: "/dashboard/operator?tab=analytics", icon: BarChart3 },
        { key: "profile", label: "Specialist profile", href: publicProfile, icon: ExternalLink },
      ],
    };
  }
  if (role === "admin") {
    return {
      workspace: "Admin console",
      items: [
        { key: "overview", label: "Platform overview", href: "/dashboard/admin", icon: LayoutDashboard },
        { key: "verification", label: "Verification queue", href: "/dashboard/admin?tab=verification", icon: BadgeCheck },
        { key: "users", label: "Users & roles", href: "/dashboard/admin?tab=users", icon: Users },
        { key: "appointments", label: "Appointments", href: "/dashboard/admin?tab=appointments", icon: CalendarDays },
        { key: "payments", label: "Transaction audit", href: "/dashboard/admin?tab=payments", icon: CreditCard },
        { key: "tickets", label: "Support tickets", href: "/dashboard/admin?tab=tickets", icon: MessagesSquare },
      ],
    };
  }
  return {
    workspace: "Patient workspace",
    items: [
      { key: "appointments", label: "My appointments", href: "/dashboard/patient", icon: CalendarDays },
      { key: "payments", label: "Payments & receipts", href: "/dashboard/patient?tab=payments", icon: ReceiptText },
      { key: "saved", label: "Saved specialists", href: "/dashboard/patient?tab=saved", icon: Heart },
      { key: "book", label: "Book a specialist", href: "/doctors", icon: CalendarPlus },
      { key: "ai", label: "AI Health Assistant", href: "/ai-assistant", icon: Sparkles },
    ],
  };
}

function defaultKeyForRole(role: string): string {
  if (role === "operator") return "queue";
  if (role === "admin") return "overview";
  return "appointments";
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, doctorProfile, logout } = useAuth();

  if (!user) return null;

  const { workspace, items } = navForRole(user.role, doctorProfile);
  const tab = searchParams.get("tab") || defaultKeyForRole(user.role);

  const handleLogout = () => {
    logout();
    toast.success("Signed out safely.");
    router.push("/");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] shrink-0 items-center border-b border-border px-5">
        <Logo />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5">
        <p className="px-3 text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{workspace}</p>
        <nav className="mt-3 space-y-1" aria-label="Dashboard navigation">
          {items.map((item) => {
            const active = item.key === tab;
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition",
                  active
                    ? "bg-primary text-primary-foreground shadow-[0_10px_22px_-14px_color-mix(in_oklab,var(--primary)_85%,transparent)]"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <item.icon className={cn("size-[18px] shrink-0", active ? "text-mint" : "text-primary/80")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="my-5 h-px bg-border" />

        <div className="rounded-2xl border border-border bg-secondary/45 p-4">
          <p className="text-[12px] font-bold">Need a hand?</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
            OPD hotline: +880 341 523 100
            <br />
            Emergency: +880 341 523 999 (24/7)
          </p>
        </div>
      </div>

      <div className="shrink-0 border-t border-border p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-secondary/50 p-3">
          {user.avatar ? (
            <img src={mediaUrl(user.avatar)} alt={user.name} className="size-10 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/12 text-sm font-bold text-primary">
              {initials(user.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-bold leading-tight">{user.name}</p>
            <p className="truncate text-[11px] capitalize text-muted-foreground">
              {user.role === "operator" ? "Doctor / Operator" : user.role}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function SidebarWithParams({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <React.Suspense
      fallback={
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <SidebarContent onNavigate={onNavigate} />
    </React.Suspense>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, doctorProfile } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    const expected = roleHome(user.role);
    if (pathname !== expected) {
      router.replace(expected);
    }
  }, [loading, user, pathname, router]);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  if (loading || !user || pathname !== roleHome(user.role)) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3 text-muted-foreground">
        <Spinner className="size-6 text-primary" />
        <p className="text-sm font-medium">Preparing your workspace…</p>
      </div>
    );
  }

  const { workspace } = navForRole(user.role, doctorProfile);

  return (
    <div className="min-h-svh bg-secondary/30 lg:grid lg:grid-cols-[264px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh border-r border-border bg-card lg:block">
        <SidebarWithParams />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-pine/50 backdrop-blur-sm"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-border bg-card shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-5 z-10 grid size-9 place-items-center rounded-full border border-border bg-card"
              aria-label="Close navigation"
            >
              <X className="size-4" />
            </button>
            <SidebarWithParams onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-h-svh min-w-0 flex-col">
        <header className="glass-nav sticky top-0 z-40 flex h-[72px] items-center justify-between gap-3 border-b border-border px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-card lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-[10.5px] font-bold uppercase tracking-[0.15em] text-primary">{workspace}</p>
              <p className="truncate text-sm font-bold text-foreground">Fouad Al-Khateeb Hospital · Cox&apos;s Bazar</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="hidden h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-[12.5px] font-semibold text-muted-foreground transition hover:text-primary sm:inline-flex"
            >
              <Globe className="size-4" /> View website
            </Link>
            <ThemeToggle />
            <Link
              href="/profile"
              className="hidden h-10 items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3.5 text-[12.5px] font-bold transition hover:border-primary/40 sm:inline-flex"
            >
              {user.avatar ? (
                <img src={mediaUrl(user.avatar)} alt="" className="size-8 rounded-full object-cover" />
              ) : (
                <span className="grid size-8 place-items-center rounded-full bg-primary/12 text-[11px] font-bold text-primary">
                  {initials(user.name)}
                </span>
              )}
              Profile
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
