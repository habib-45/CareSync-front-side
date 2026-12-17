"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  UserPlus,
  UserRound,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { startGoogleOAuth } from "@/lib/oauth";
import { roleHome, useAuth } from "@/lib/auth-context";
import { DEPARTMENTS } from "@/lib/constants";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { PublicConfig } from "@/lib/types";
import { cn } from "@/lib/utils";

function safeRedirect(value: string | null): string {
  if (!value) return "";
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  return "";
}

function passwordChecks(password: string) {
  return [
    { label: "At least 6 characters", ok: password.length >= 6 },
    { label: "One uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "One lowercase letter", ok: /[a-z]/.test(password) },
  ];
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register, user, loading: authLoading } = useAuth();
  const redirect = safeRedirect(searchParams.get("redirect"));

  const [role, setRole] = React.useState<"patient" | "operator">("patient");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [department, setDepartment] = React.useState("general-medicine");
  const [designation, setDesignation] = React.useState("Consultant Specialist");
  const [registrationNumber, setRegistrationNumber] = React.useState("");
  const [consultationFee, setConsultationFee] = React.useState("800");
  const [experienceYears, setExperienceYears] = React.useState("5");
  const [busy, setBusy] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const [oauthEnabled, setOauthEnabled] = React.useState(true);

  const checks = passwordChecks(password);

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
    if (name.trim().length < 2) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (!checks.every((c) => c.ok)) {
      setFormError("Password must be at least 6 characters and include both uppercase and lowercase letters.");
      return;
    }
    if (password !== confirm) {
      setFormError("Passwords do not match.");
      return;
    }
    if (role === "operator" && registrationNumber.trim().length < 3) {
      setFormError("Please enter your BMDC registration number so our admin team can verify your application.");
      return;
    }

    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        phone: phone.trim(),
      };
      if (role === "operator") {
        payload.department = department;
        payload.designation = designation.trim() || "Consultant Specialist";
        payload.registrationNumber = registrationNumber.trim();
        payload.consultationFee = Number(consultationFee) || 800;
        payload.experienceYears = Number(experienceYears) || 0;
      }
      const result = await register(payload);
      toast.success(result.message || "Your CareSync account is ready.");
      if (result.user.role === "operator") {
        toast.info("Your specialist profile is pending admin verification. You can complete your profile meanwhile.");
      }
      router.replace(redirect || roleHome(result.user.role));
    } catch (err) {
      const message = errorMessage(err);
      setFormError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const googleRegister = () => {
    if (!oauthEnabled) {
      toast.error("Google sign-up is not configured on this server. Use the form instead.");
      return;
    }
    startGoogleOAuth();
  };

  return (
    <AuthShell
      title="Create your CareSync account"
      subtitle="Join as a patient to book consultations, or apply as a specialist to publish your clinic schedule."
      asideTitle="One account for every visit, prescription and receipt."
      asideText="Patients book and pay securely in minutes. Doctors manage slots, queues and digital prescriptions. Administrators keep the platform safe and verified."
    >
      {/* Role switch */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-secondary/70 p-1.5">
        {[
          { value: "patient" as const, label: "I'm a Patient", icon: UserRound, hint: "Book consultations" },
          { value: "operator" as const, label: "I'm a Doctor", icon: Stethoscope, hint: "Apply to practise" },
        ].map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setRole(opt.value)}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition",
              role === opt.value ? "bg-card shadow-sm ring-1 ring-border" : "hover:bg-card/50"
            )}
          >
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-xl",
                role === opt.value ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground"
              )}
            >
              <opt.icon className="size-[18px]" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-bold">{opt.label}</span>
              <span className="block truncate text-[10.5px] text-muted-foreground">{opt.hint}</span>
            </span>
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
        {formError && (
          <div role="alert" className="rounded-2xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-[13px] font-semibold text-destructive">
            {formError}
          </div>
        )}

        {role === "operator" && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[12.5px] leading-relaxed text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
            <strong>Specialist verification required.</strong> New doctor profiles start as <em>pending review</em>.
            You can set up your profile after signing up, and an administrator will verify your BMDC registration
            before your slots go live.
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="reg-name">
              Full name
            </label>
            <input
              id="reg-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={role === "operator" ? "Dr. Full Name" : "Your full name"}
              autoComplete="name"
              className="field-input"
              required
            />
          </div>
          <div>
            <label className="field-label" htmlFor="reg-phone">
              Phone <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="reg-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 17xx xxx xxx"
                autoComplete="tel"
                className="field-input pl-10"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="reg-email">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className="field-input pl-10"
              required
            />
          </div>
        </div>

        {role === "operator" && (
          <div className="grid gap-4 rounded-2xl border border-border bg-secondary/35 p-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="reg-dept">
                Department
              </label>
              <select id="reg-dept" value={department} onChange={(e) => setDepartment(e.target.value)} className="field-select">
                {DEPARTMENTS.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="reg-designation">
                Designation
              </label>
              <input
                id="reg-designation"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="Consultant Specialist"
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="reg-number">
                BMDC registration no.
              </label>
              <input
                id="reg-number"
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                placeholder="e.g. BMDC A-12345"
                className="field-input"
                required={role === "operator"}
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="field-label" htmlFor="reg-fee">
                  Fee (BDT)
                </label>
                <input
                  id="reg-fee"
                  type="number"
                  min={0}
                  value={consultationFee}
                  onChange={(e) => setConsultationFee(e.target.value)}
                  className="field-input"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="reg-exp">
                  Experience
                </label>
                <input
                  id="reg-exp"
                  type="number"
                  min={0}
                  max={70}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="field-input"
                />
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="reg-password">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                autoComplete="new-password"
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
          <div>
            <label className="field-label" htmlFor="reg-confirm">
              Confirm password
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat your password"
              autoComplete="new-password"
              className={cn("field-input", confirm && password !== confirm && "border-destructive focus:border-destructive focus:ring-destructive/20")}
              required
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {checks.map((check) => (
            <span
              key={check.label}
              className={cn(
                "inline-flex items-center gap-1.5 text-[11.5px] font-semibold transition-colors",
                check.ok ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
              )}
            >
              <span
                className={cn(
                  "grid size-4 place-items-center rounded-full border",
                  check.ok ? "border-emerald-500 bg-emerald-500 text-white" : "border-border"
                )}
              >
                {check.ok && <Check className="size-2.5" strokeWidth={3} />}
              </span>
              {check.label}
            </span>
          ))}
        </div>

        <Button type="submit" size="lg" className="w-full rounded-2xl" disabled={busy}>
          {busy ? <Spinner /> : <UserPlus className="size-4" />}
          {busy ? "Creating your account…" : role === "operator" ? "Submit specialist application" : "Create patient account"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">or continue with</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <button
        type="button"
        onClick={googleRegister}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-border bg-card text-sm font-bold transition hover:border-primary/35 hover:bg-secondary/50"
      >
        <svg className="size-[18px]" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.3H12v4.4h6.5c-.1 1.1-.8 2.7-2.4 3.8l-.1.1 3.5 2.7.2.1c2.2-2.1 3.8-5.1 3.8-8.8Z" />
          <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.8-2.9l-3.7-2.9c-1 .7-2.3 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-4.9l-.1.1-3.6 2.8-.1.1C3.4 21.3 7.4 24 12 24Z" />
          <path fill="#FBBC05" d="M5.3 14.5c-.3-.7-.4-1.5-.4-2.5s.2-1.8.4-2.5V9.4L1.5 6.6C.6 8.2 0 10 0 12s.6 3.8 1.5 5.4l3.8-2.9Z" />
          <path fill="#EA4335" d="M12 4.7c2.2 0 3.7.9 4.6 1.7l3.3-3.2C17.9 1.3 15.2 0 12 0 7.4 0 3.4 2.7 1.5 6.6l3.8 2.9C6.2 6.8 8.9 4.7 12 4.7Z" />
        </svg>
        Sign up with Google (patient account)
      </button>

      <p className="mt-6 text-center text-[13.5px] text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`}
          className="font-bold text-primary hover:underline"
        >
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
