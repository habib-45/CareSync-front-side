"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarPlus,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useAuth, roleHome } from "@/lib/auth-context";
import { initials } from "@/lib/format";
import { mediaUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find Specialists" },
  { href: "/clinics", label: "Clinics & Departments" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/ai-assistant", label: "AI Assistant", accent: true },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!menuOpen) return;
    const onClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setMobileOpen(false);
    toast.success("Signed out safely. See you soon!");
    router.push("/");
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-all duration-300",
        scrolled ? "glass-nav border-border/80 shadow-[0_12px_34px_-28px_rgba(15,61,56,0.5)]" : "border-transparent bg-background/70 backdrop-blur-md"
      )}
    >
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition-colors",
                isActive(link.href)
                  ? "bg-primary/9 text-primary"
                  : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
              )}
            >
              {link.accent && <Sparkles className="size-3.5 text-coral" />}
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {loading ? (
            <div className="hidden h-10 w-28 rounded-full bg-muted sm:block" />
          ) : user ? (
            <div className="relative hidden sm:block" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 text-left transition hover:border-primary/40"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                {user.avatar ? (
                  <img
                    src={mediaUrl(user.avatar)}
                    alt={user.name}
                    className="size-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="grid size-8 place-items-center rounded-full bg-primary/12 text-xs font-bold text-primary">
                    {initials(user.name)}
                  </span>
                )}
                <span className="max-w-[110px] truncate text-[13px] font-semibold">{user.name.split(" ")[0]}</span>
                <ChevronDown className={cn("size-3.5 text-muted-foreground transition", menuOpen && "rotate-180")} />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-[var(--shadow-lift)]"
                >
                  <div className="px-3 py-2.5">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    <span className="mt-2 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                      {user.role === "operator" ? "Doctor / Operator" : user.role}
                    </span>
                  </div>
                  <div className="my-1 h-px bg-border" />
                  <Link
                    href={roleHome(user.role)}
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition hover:bg-secondary"
                  >
                    <LayoutDashboard className="size-4 text-primary" /> Dashboard
                  </Link>
                  <Link
                    href="/profile"
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition hover:bg-secondary"
                  >
                    <Settings className="size-4 text-primary" /> Profile settings
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-semibold text-destructive transition hover:bg-destructive/10"
                  >
                    <LogOut className="size-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-[13.5px] font-semibold text-foreground transition hover:bg-secondary"
              >
                Log in
              </Link>
              <Button render={<Link href="/doctors" />} size="sm" className="rounded-full px-4">
                Book a Specialist
              </Button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full border border-border bg-card/70 xl:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background/95 backdrop-blur-xl xl:hidden">
          <nav className="container-page flex max-h-[calc(100svh-72px)] flex-col gap-1 overflow-y-auto py-4" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                  isActive(link.href) ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary"
                )}
              >
                {link.accent && <Sparkles className="size-4 text-coral" />}
                {link.label}
              </Link>
            ))}
            <div className="my-3 h-px bg-border" />
            {user ? (
              <>
                <div className="mb-2 flex items-center gap-3 px-2">
                  <span className="grid size-10 place-items-center rounded-full bg-primary/12 text-sm font-bold text-primary">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <Link href={roleHome(user.role)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold hover:bg-secondary">
                  My dashboard
                </Link>
                <Link href="/profile" className="rounded-xl px-3.5 py-2.5 text-sm font-semibold hover:bg-secondary">
                  Profile settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="size-4" /> Sign out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button render={<Link href="/login" />} variant="outline" className="rounded-xl">
                  Log in
                </Button>
                <Button render={<Link href="/register" />} className="rounded-xl">
                  <CalendarPlus className="size-4" /> Register
                </Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
