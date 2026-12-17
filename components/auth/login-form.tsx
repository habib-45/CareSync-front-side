"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, LogIn, Mail, ShieldCheck, UserRound, Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { startGoogleOAuth } from "@/lib/oauth";
import { roleHome, useAuth } from "@/lib/auth-context";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { PublicConfig } from "@/lib/types";
import { cn } from "@/lib/utils";

const OAUTH_ERRORS: Record<string, string> = {
  google_not_configured: "Google sign-in is not configured on the server yet. Please use email and password.",
  google_cancelled: "Google sign-in was cancelled.",
  google_state_mismatch: "Google sign-in expired or could not be verified. Please try again.",
  google_exchange_failed: "Google sign-in could not be completed. Please try again.",
  google_profile_failed: "We could not read your Google profile. Please try again.",
  google_unavailable: "Google sign-in is temporarily unavailable. Please try again shortly.",
  account_suspended: "This account is suspended. Please contact CareSync support.",
};

const DEMO_ACCOUNTS = [
  {
    role: "Patient",
    email: "patient@caresync.com",
    password: "Patient@123",
    description: "Book, pay, view prescriptions & receipts",
    icon: UserRound,
    tint: "bg-primary/10 text-primary",
  },
  {
    role: "Doctor / Operator",
    email: "dr.arif@caresync.com",
    password: "Doctor@123",
    description: "Slots, patient queue & earnings analytics",
    icon: Stethoscope,
    tint: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  },
  {
    role: "Admin",
    email: "admin@caresync.com",
    password: "Admin@1234",
    description: "Verification, users, payments & tickets",
    icon: ShieldCheck,
    tint: "bg-coral/12 text-coral",
  },
];

function safeRedirect(value: string | null): string {
  if (!value) return "";
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  return "";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user, loading: authLoading } = useAuth();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const [oauthEnabled, setOauthEnabled] = React.useState(true);
  const [googleBusy, setGoogleBusy] = React.useState(false);

  const redirect = safeRedirect(searchParams.get("redirect"));
  const oauthError = searchParams.get("error");

  React.useEffect(() => {
    if (oauthError) {
      toast.error(OAUTH_ERRORS[oauthError] || "Sign-in could not be completed.");
    }
  }, [oauthError]);

  React.useEffect(() => {
    api<{ config: PublicConfig }>("/api/config", { token: null })
      .then((res) => setOauthEnabled(Boolean(res.config.googleOAuthEnabled)))
      .catch(() => setOauthEnabled(false));
  }, []);

  React.useEffect(() => {
    if (!authLoading && user) {
      router.replace(redirect || roleHome(user.role));
    }
  }, [authLoading, user, redirect, router]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!email.trim() || !password) {
      setFormError("Please enter both your email and password.");
      return;
    }
    setBusy(true);
    try {
      const result = await login(email.trim(), password);
      toast.success(`Welcome back, ${result.user.name.split(" ")[0]}!`);
      router.replace(redirect || roleHome(result.user.role));
    } catch (err) {
      const message = errorMessage(err);
      setFormError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const attemptDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setFormError("");
    setBusy(true);
    try {
      const result = await login(demoEmail, demoPassword);
      toast.success(`Welcome back, ${result.user.name.split(" ")[0]}!`);
      router.replace(redirect || roleHome(result.user.role));
    } catch (err) {
      const message = errorMessage(err);
      setFormError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const googleLogin = () => {
    if (!oauthEnabled) {
      toast.error("Google sign-in is not configured on this server. Use email and password instead.");
      return;
    }
    setGoogleBusy(true);
    startGoogleOAuth();
  };

  return (
    <AuthShell
      title="Welcome back to CareSync"
      subtitle="Sign in to manage appointments, prescriptions, payments — or your practice."
    >
      <div className="space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Try a demo account
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((demo) => (
            <button
              key={demo.email}
              type="button"
              disabled={busy}
              onClick={() => attemptDemoLogin(demo.email, demo.password)}
              className="group rounded-2xl border border-border bg-secondary/35 p-3 text-left transition hover:border-primary/35 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className={cn("inline-grid size-8 place-items-center rounded-xl", demo.tint)}>
                <demo.icon className="size-4" />
              </span>
              <p className="mt-2 text-[12.5px] font-bold leading-tight">{demo.role}</p>
              <p className="mt-0.5 text-[10.5px] leading-snug text-muted-foreground">{demo.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">or sign in with email</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        {formError && (
          <div role="alert" className="rounded-2xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-[13px] font-semibold text-destructive">
            {formError}
          </div>
        )}

        <div>
          <label className="field-label" htmlFor="login-email">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="field-input pl-10"
              required
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="field-label" htmlFor="login-password">
              Password
            </label>
            <span className="mb-1.5 text-[11px] font-medium text-muted-foreground">Min 6 chars · upper &amp; lower case</span>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="field-input pl-10 pr-11"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition hover:bg-secondary hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full rounded-2xl" disabled={busy}>
          {busy ? <Spinner /> : <LogIn className="size-4" />}
          {busy ? "Signing in…" : "Sign in to CareSync"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">or continue with</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <button
        type="button"
        onClick={googleLogin}
        disabled={googleBusy}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-border bg-card text-sm font-bold transition hover:border-primary/35 hover:bg-secondary/50 disabled:opacity-60"
      >
        <svg className="size-[18px]" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.3H12v4.4h6.5c-.1 1.1-.8 2.7-2.4 3.8l-.1.1 3.5 2.7.2.1c2.2-2.1 3.8-5.1 3.8-8.8Z" />
          <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.8-2.9l-3.7-2.9c-1 .7-2.3 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-4.9l-.1.1-3.6 2.8-.1.1C3.4 21.3 7.4 24 12 24Z" />
          <path fill="#FBBC05" d="M5.3 14.5c-.3-.7-.4-1.5-.4-2.5s.2-1.8.4-2.5V9.4L1.5 6.6C.6 8.2 0 10 0 12s.6 3.8 1.5 5.4l3.8-2.9Z" />
          <path fill="#EA4335" d="M12 4.7c2.2 0 3.7.9 4.6 1.7l3.3-3.2C17.9 1.3 15.2 0 12 0 7.4 0 3.4 2.7 1.5 6.6l3.8 2.9C6.2 6.8 8.9 4.7 12 4.7Z" />
        </svg>
        {googleBusy ? "Redirecting to Google…" : "Continue with Google"}
      </button>

      <p className="mt-6 text-center text-[13.5px] text-muted-foreground">
        New to CareSync?{" "}
        <Link
          href={`/register${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`}
          className="font-bold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
