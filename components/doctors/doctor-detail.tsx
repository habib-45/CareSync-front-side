"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Heart,
  Languages,
  MapPin,
  MessageSquareQuote,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage, mediaUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { departmentName, HOSPITAL } from "@/lib/constants";
import { formatDate, formatDateLong, formatMoney, formatTime, initials, relativeTime } from "@/lib/format";
import { departmentMeta } from "@/components/department-meta";
import { Button } from "@/components/ui/button";
import { PageLoader, Skeleton } from "@/components/ui/spinner";
import type { Appointment, Doctor, Review, Slot } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DetailResponse {
  success: boolean;
  doctor: Doctor;
  slots: Slot[];
  reviews: Review[];
}

interface BookingResponse {
  success: boolean;
  message: string;
  appointment: Appointment;
}

interface InitPaymentResponse {
  success: boolean;
  gatewayUrl: string;
  transactionId: string;
}

function StarRow({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-amber-500", className)}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn("size-3.5", i < Math.round(value) ? "fill-current" : "opacity-30")} />
      ))}
    </span>
  );
}

export function DoctorDetail({ id }: { id: string }) {
  const router = useRouter();
  const { user, loading: authLoading, updateUser, refresh } = useAuth();

  const [data, setData] = React.useState<DetailResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);

  const [selectedDate, setSelectedDate] = React.useState("");
  const [selectedSlotId, setSelectedSlotId] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [age, setAge] = React.useState("");
  const [gender, setGender] = React.useState("");
  const [reason, setReason] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [stage, setStage] = React.useState<"idle" | "reserving" | "checkout">("idle");
  const [pendingPayment, setPendingPayment] = React.useState<Appointment | null>(null);
  const [wishlistBusy, setWishlistBusy] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    api<DetailResponse>(`/api/doctors/${id}`, { token: null })
      .then((res) => {
        if (!active) return;
        setData(res);
        const dates = Array.from(new Set((res.slots || []).map((s) => s.date))).sort();
        setSelectedDate((prev) => (prev && dates.includes(prev) ? prev : dates[0] || ""));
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
  }, [id, reloadKey]);

  React.useEffect(() => {
    if (user && !phone) setPhone(user.phone || "");
  }, [user, phone]);

  const doctor = data?.doctor;
  const meta = departmentMeta(doctor?.department);
  const slots = data?.slots ?? [];
  const dates = React.useMemo(() => Array.from(new Set(slots.map((s) => s.date))).sort(), [slots]);
  const slotsForDate = React.useMemo(
    () => slots.filter((s) => s.date === selectedDate),
    [slots, selectedDate]
  );
  const selectedSlot = slots.find((s) => s.id === selectedSlotId) || null;
  const saved = Boolean(doctor && user?.savedDoctors?.includes(doctor.id || doctor._id));
  const canBook = Boolean(user && user.role === "patient");

  const isPast = (date: string, startTime: string) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    if (date > today) return false;
    if (date < today) return true;
    const [h, m] = startTime.split(":").map(Number);
    return h * 60 + m <= now.getHours() * 60 + now.getMinutes();
  };

  const reloadDoctor = () => {
    setSelectedSlotId("");
    setReloadKey((k) => k + 1);
  };

  const toggleWishlist = async () => {
    if (!doctor) return;
    if (!user) {
      toast.info("Please log in as a patient to save specialists.");
      router.push(`/login?redirect=${encodeURIComponent(`/doctors/${id}`)}`);
      return;
    }
    if (user.role !== "patient") {
      toast.info("Saved specialists are available for patient accounts.");
      return;
    }
    setWishlistBusy(true);
    try {
      const res = saved
        ? await api<{ message: string; savedDoctors: string[] }>(`/api/users/me/wishlist/${doctor.id || doctor._id}`, {
            method: "DELETE",
          })
        : await api<{ message: string; savedDoctors: string[] }>(`/api/users/me/wishlist/${doctor.id || doctor._id}`, {
            method: "POST",
          });
      updateUser({ savedDoctors: res.savedDoctors });
      toast.success(res.message);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setWishlistBusy(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Profile link copied to clipboard.");
    } catch {
      toast.error("Could not copy the link on this browser.");
    }
  };

  const startCheckout = async (appointment: Appointment) => {
    setStage("checkout");
    try {
      const res = await api<InitPaymentResponse>("/api/payments/init", {
        method: "POST",
        body: { appointmentId: appointment.id || appointment._id },
      });
      toast.success("Secure checkout created. Redirecting to payment…");
      window.location.assign(res.gatewayUrl);
    } catch (err) {
      toast.error(errorMessage(err));
      setPendingPayment(appointment);
      setStage("idle");
    }
  };

  const submitBooking = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedSlot) {
      toast.error("Please choose an available consultation slot first.");
      return;
    }
    if (!phone.trim() || !/^[+\d][\d\s-]{7,18}$/.test(phone.trim())) {
      toast.error("Please enter a valid contact phone number.");
      return;
    }
    if (reason.trim().length < 5) {
      toast.error("Please briefly describe your symptoms or reason for the visit.");
      return;
    }

    setSubmitting(true);
    setStage("reserving");
    try {
      const res = await api<BookingResponse>("/api/appointments", {
        method: "POST",
        body: {
          slotId: selectedSlot.id || selectedSlot._id,
          patientPhone: phone.trim(),
          patientAge: age === "" ? undefined : Number(age),
          patientGender: gender,
          reason: reason.trim(),
        },
      });
      toast.success(res.message || "Slot reserved. Continue to secure payment.");
      await startCheckout(res.appointment);
    } catch (err) {
      const status = (err as { status?: number }).status;
      toast.error(errorMessage(err));
      if (status === 409 || status === 404) {
        reloadDoctor();
      }
    } finally {
      setSubmitting(false);
      setStage((prev) => (prev === "reserving" ? "idle" : prev));
    }
  };

  if (loading) return <PageLoader label="Loading specialist profile…" />;

  if (error || !doctor) {
    return (
      <section className="container-page py-20">
        <div className="surface-card mx-auto max-w-lg p-10 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
            <Stethoscope className="size-6" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold">Specialist unavailable</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {error || "This specialist profile could not be found or is not yet verified."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button render={<Link href="/doctors" />} className="rounded-xl">
              <ArrowLeft className="size-4" /> Back to specialists
            </Button>
            <Button variant="outline" className="rounded-xl" onClick={() => setReloadKey((k) => k + 1)}>
              <RefreshCw className="size-4" /> Retry
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const avatar = mediaUrl(doctor.avatar || (typeof doctor.user !== "string" ? doctor.user?.avatar : ""));
  const rating = doctor.ratingAvg || 0;
  const reviews = data?.reviews ?? [];
  const ratingBuckets = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  return (
    <>
      <div className="border-b border-border/70 bg-secondary/35">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-4">
          <nav className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-primary">
              Home
            </Link>
            <ChevronRight className="size-3.5" />
            <Link href="/doctors" className="hover:text-primary">
              Find Specialists
            </Link>
            <ChevronRight className="size-3.5" />
            <Link href={`/doctors?department=${doctor.department}`} className="hover:text-primary">
              {departmentName(doctor.department)}
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="text-foreground">Dr. {doctor.name}</span>
          </nav>
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground transition hover:text-primary"
          >
            <Share2 className="size-3.5" /> Share profile
          </button>
        </div>
      </div>

      <section className="container-page py-8 sm:py-10">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Profile header */}
            <div className="surface-card overflow-hidden">
              <div className="relative h-28 bg-gradient-to-r from-mint via-secondary to-sand sm:h-32 dark:from-mint/60 dark:via-secondary dark:to-card">
                <div className="dot-grid absolute inset-0 opacity-30" />
              </div>
              <div className="px-5 pb-6 sm:px-8">
                <div className="-mt-16 flex flex-col gap-5 sm:-mt-20 sm:flex-row sm:items-end">
                  <div className="relative size-32 shrink-0 overflow-hidden rounded-[1.6rem] border-4 border-card bg-secondary shadow-[var(--shadow-lift)] sm:size-40">
                    {avatar ? (
                      <img src={avatar} alt={`Dr. ${doctor.name}`} className="size-full object-cover object-top" />
                    ) : (
                      <div className="grid size-full place-items-center font-display text-4xl font-semibold text-primary">
                        {initials(doctor.name)}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 pb-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {doctor.verificationBadge && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
                          <BadgeCheck className="size-3.5" /> Verified specialist
                        </span>
                      )}
                      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold", meta.iconBg, meta.accent)}>
                        <meta.icon className="size-3.5" /> {departmentName(doctor.department)}
                      </span>
                      {doctor.featured && (
                        <span className="rounded-full bg-coral/12 px-2.5 py-1 text-[11px] font-bold text-coral">Top rated</span>
                      )}
                    </div>
                    <h1 className="mt-2.5 font-display text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-[38px]">
                      Dr. {doctor.name}
                    </h1>
                    <p className="mt-1 text-sm font-semibold text-muted-foreground sm:text-[15px]">{doctor.designation}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 pb-1">
                    <Button
                      variant={saved ? "default" : "outline"}
                      className="rounded-xl"
                      onClick={toggleWishlist}
                      disabled={wishlistBusy || authLoading}
                    >
                      <Heart className={cn("size-4", saved && "fill-current")} />
                      {saved ? "Saved" : "Save specialist"}
                    </Button>
                  </div>
                </div>

                <div className="mt-6 grid gap-3 border-t border-border/80 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 place-items-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                      <Star className="size-4 fill-current" />
                    </span>
                    <div>
                      <p className="text-[13px] font-bold leading-tight">
                        {rating > 0 ? `${rating.toFixed(1)} / 5` : "New specialist"}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {doctor.ratingCount > 0 ? `${doctor.ratingCount} patient reviews` : "Be the first to review"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Stethoscope className="size-4" />
                    </span>
                    <div>
                      <p className="text-[13px] font-bold leading-tight">{doctor.experienceYears} years experience</p>
                      <p className="text-[11px] text-muted-foreground">
                        {doctor.completedConsultations ?? 0}+ consultations completed
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 place-items-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                      <MapPin className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold leading-tight">{doctor.clinicAffiliation}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{doctor.room || doctor.location}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 place-items-center rounded-xl bg-coral/12 text-coral">
                      <CreditCard className="size-4" />
                    </span>
                    <div>
                      <p className="text-[13px] font-bold leading-tight">{formatMoney(doctor.consultationFee)}</p>
                      <p className="text-[11px] text-muted-foreground">
                        Follow-up {formatMoney(doctor.followUpFee)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* About */}
            <div className="surface-card p-6 sm:p-8">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">About Dr. {doctor.name}</h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground">{doctor.bio}</p>

              <div className="mt-7 grid gap-7 md:grid-cols-2">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    <ShieldCheck className="size-4 text-primary" /> Qualifications &amp; credentials
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {(doctor.qualifications || []).map((q) => (
                      <li key={q} className="flex items-start gap-2 text-[13.5px] font-medium text-foreground/85">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                        {q}
                      </li>
                    ))}
                  </ul>
                  <dl className="mt-4 grid grid-cols-1 gap-2 rounded-2xl bg-secondary/60 p-4 text-[12.5px]">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted-foreground">BMDC registration</dt>
                      <dd className="font-bold">{doctor.registrationNumber || "Verified on file"}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted-foreground">Issuing authority</dt>
                      <dd className="font-bold">{doctor.licenseIssuedBy || "Bangladesh Medical & Dental Council"}</dd>
                    </div>
                    {doctor.responseTime && (
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-muted-foreground">Typical response</dt>
                        <dd className="font-bold">{doctor.responseTime}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    <CalendarCheck className="size-4 text-primary" /> Conditions commonly treated
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(doctor.conditionsTreated || []).map((condition) => (
                      <span
                        key={condition}
                        className="rounded-full border border-border bg-card px-3 py-1.5 text-[12px] font-semibold text-foreground/85"
                      >
                        {condition}
                      </span>
                    ))}
                  </div>

                  <h3 className="mt-6 flex items-center gap-2 text-sm font-bold">
                    <Languages className="size-4 text-primary" /> Languages spoken
                  </h3>
                  <p className="mt-2 text-[13.5px] font-medium text-muted-foreground">
                    {(doctor.languages || ["Bangla", "English"]).join(" · ")}
                  </p>

                  <div className="mt-6 rounded-2xl border border-border bg-secondary/40 p-4">
                    <p className="text-[12.5px] font-bold">Consultation modes</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {doctor.inPersonAvailable && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-[12px] font-semibold shadow-sm">
                          <Stethoscope className="size-3.5 text-coral" /> In-person OPD
                        </span>
                      )}
                      {doctor.onlineAvailable && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-[12px] font-semibold shadow-sm">
                          <Video className="size-3.5 text-sky-600" /> Secure online video
                        </span>
                      )}
                    </div>
                    {doctor.availabilityNote && (
                      <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">{doctor.availabilityNote}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="surface-card p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">Patient reviews</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Verified feedback from patients who completed a consultation with Dr. {doctor.name}.
                  </p>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-secondary/70 px-4 py-3">
                  <span className="font-display text-3xl font-semibold leading-none">{rating > 0 ? rating.toFixed(1) : "—"}</span>
                  <div>
                    <StarRow value={rating} />
                    <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">{doctor.ratingCount} reviews</p>
                  </div>
                </div>
              </div>

              {reviews.length > 0 ? (
                <>
                  <div className="mt-5 grid gap-1.5 sm:grid-cols-5">
                    {ratingBuckets.map((bucket) => (
                      <div key={bucket.star} className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                        <span>{bucket.star}★</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-amber-400"
                            style={{ width: `${reviews.length ? Math.round((bucket.count / reviews.length) * 100) : 0}%` }}
                          />
                        </div>
                        <span>{bucket.count}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {reviews.slice(0, 6).map((review) => (
                      <article key={review.id || review._id} className="rounded-2xl border border-border bg-background/60 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                              {initials(review.patientName)}
                            </span>
                            <div>
                              <p className="text-[13px] font-bold leading-tight">{review.patientName}</p>
                              <p className="text-[11px] text-muted-foreground">{relativeTime(review.createdAt)}</p>
                            </div>
                          </div>
                          <StarRow value={review.rating} />
                        </div>
                        <p className="mt-3 text-[13.5px] leading-relaxed text-foreground/85">{review.comment}</p>
                      </article>
                    ))}
                  </div>
                </>
              ) : (
                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
                  <MessageSquareQuote className="size-5 text-primary" />
                  No reviews yet. Reviews can be submitted by patients after a completed consultation.
                </div>
              )}
            </div>
          </div>

          {/* Booking sidebar */}
          <aside className="space-y-5 lg:col-span-4 lg:sticky lg:top-24">
            <div className="surface-card overflow-hidden">
              <div className="border-b border-border bg-gradient-to-r from-primary to-[#0b3d37] px-5 py-4 text-primary-foreground">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-mint">Book a consultation</p>
                    <p className="mt-0.5 font-display text-xl font-semibold leading-tight">Choose a live slot</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-2xl font-semibold leading-none">{formatMoney(doctor.consultationFee)}</p>
                    <p className="text-[10.5px] text-white/60">per consultation</p>
                  </div>
                </div>
              </div>

              <div className="p-5">
                {pendingPayment && (
                  <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-[12.5px] dark:border-amber-500/30 dark:bg-amber-500/10">
                    <p className="font-bold text-amber-900 dark:text-amber-200">Slot reserved — payment not completed</p>
                    <p className="mt-1 text-amber-800/80 dark:text-amber-200/70">
                      Booking {pendingPayment.bookingRef} is held for 30 minutes. Complete payment to confirm.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button size="sm" disabled={stage !== "idle"} onClick={() => startCheckout(pendingPayment)}>
                        {stage === "checkout" ? "Opening checkout…" : "Continue to payment"}
                      </Button>
                      <Button render={<Link href="/dashboard/patient" />} size="sm" variant="outline">
                        My appointments
                      </Button>
                    </div>
                  </div>
                )}

                {!authLoading && !user && (
                  <div className="rounded-2xl border border-border bg-secondary/50 p-4">
                    <p className="text-sm font-bold">Log in to reserve your slot</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                      Patient accounts can book in-person or online consultations and view prescriptions, receipts and
                      history in one dashboard.
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Button
                        render={<Link href={`/login?redirect=${encodeURIComponent(`/doctors/${id}`)}`} />}
                        size="sm"
                        className="flex-1"
                      >
                        Log in
                      </Button>
                      <Button
                        render={<Link href={`/register?redirect=${encodeURIComponent(`/doctors/${id}`)}`} />}
                        size="sm"
                        variant="outline"
                        className="flex-1"
                      >
                        Create account
                      </Button>
                    </div>
                  </div>
                )}

                {!authLoading && user && !canBook && (
                  <div className="rounded-2xl border border-border bg-secondary/50 p-4 text-[12.5px] leading-relaxed text-muted-foreground">
                    You are signed in as <strong className="text-foreground">{user.role === "operator" ? "a doctor / operator" : "an administrator"}</strong>.
                    Appointments can only be booked from a patient account.
                  </div>
                )}

                {canBook && slots.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-border p-6 text-center">
                    <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-secondary text-primary">
                      <CalendarDays className="size-5" />
                    </span>
                    <p className="mt-3 text-sm font-bold">No open slots right now</p>
                    <p className="mt-1 text-[12.5px] text-muted-foreground">
                      Dr. {doctor.name} has not published upcoming slots. Please check back soon or explore other
                      specialists.
                    </p>
                    <Button render={<Link href="/doctors" />} variant="outline" size="sm" className="mt-4">
                      Browse other specialists
                    </Button>
                  </div>
                )}

                {canBook && slots.length > 0 && (
                  <form onSubmit={submitBooking} className="space-y-5">
                    <div>
                      <p className="mb-2 flex items-center justify-between text-[12.5px] font-bold">
                        <span>1. Select date</span>
                        <span className="font-medium text-muted-foreground">{dates.length} upcoming day{dates.length > 1 ? "s" : ""}</span>
                      </p>
                      <div className="flex gap-2 overflow-x-auto pb-1.5">
                        {dates.map((date) => {
                          const d = new Date(`${date}T00:00:00`);
                          const active = selectedDate === date;
                          const openCount = slots.filter((s) => s.date === date && !isPast(s.date, s.startTime)).length;
                          return (
                            <button
                              key={date}
                              type="button"
                              onClick={() => {
                                setSelectedDate(date);
                                setSelectedSlotId("");
                              }}
                              className={cn(
                                "min-w-[72px] shrink-0 rounded-2xl border px-3 py-2.5 text-center transition",
                                active
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-card hover:border-primary/40"
                              )}
                            >
                              <span className={cn("block text-[10.5px] font-bold uppercase tracking-wider", active ? "text-mint" : "text-muted-foreground")}>
                                {d.toLocaleDateString("en-GB", { weekday: "short" })}
                              </span>
                              <span className="mt-0.5 block font-display text-lg font-semibold leading-none">{d.getDate()}</span>
                              <span className={cn("mt-1 block text-[10px] font-semibold", active ? "text-white/70" : "text-muted-foreground")}>
                                {d.toLocaleDateString("en-GB", { month: "short" })}
                              </span>
                              <span className={cn("mt-1 block text-[9.5px] font-bold", active ? "text-mint" : "text-primary/80")}>
                                {openCount} open
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-[12.5px] font-bold">2. Select time · {formatDate(selectedDate)}</p>
                      <div className="grid grid-cols-2 gap-2">
                        {slotsForDate.map((slot) => {
                          const past = isPast(slot.date, slot.startTime);
                          const active = selectedSlotId === (slot.id || slot._id);
                          return (
                            <button
                              key={slot.id || slot._id}
                              type="button"
                              disabled={past}
                              onClick={() => setSelectedSlotId(slot.id || slot._id)}
                              className={cn(
                                "rounded-xl border px-3 py-2.5 text-left transition",
                                active
                                  ? "border-primary bg-primary/10 ring-2 ring-primary/25"
                                  : "border-border bg-card hover:border-primary/40",
                                past && "cursor-not-allowed opacity-40"
                              )}
                            >
                              <span className="block text-[13px] font-bold leading-tight">{formatTime(slot.startTime)}</span>
                              <span className="mt-1 flex items-center gap-1 text-[10.5px] font-semibold text-muted-foreground">
                                {slot.mode === "Online" ? <Video className="size-3" /> : <Stethoscope className="size-3" />}
                                {slot.mode}
                              </span>
                            </button>
                          );
                        })}
                        {slotsForDate.length === 0 && (
                          <p className="col-span-2 rounded-xl border border-dashed border-border p-3 text-center text-xs text-muted-foreground">
                            No slots on this day. Try another date.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3 border-t border-border/80 pt-4">
                      <p className="text-[12.5px] font-bold">3. Patient details</p>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="col-span-2">
                          <label className="field-label" htmlFor="booking-phone">
                            Contact phone
                          </label>
                          <input
                            id="booking-phone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+880 17xx xxx xxx"
                            className="field-input"
                            required
                          />
                        </div>
                        <div>
                          <label className="field-label" htmlFor="booking-age">
                            Age (optional)
                          </label>
                          <input
                            id="booking-age"
                            type="number"
                            min={0}
                            max={120}
                            value={age}
                            onChange={(e) => setAge(e.target.value)}
                            placeholder="e.g. 34"
                            className="field-input"
                          />
                        </div>
                        <div>
                          <label className="field-label" htmlFor="booking-gender">
                            Gender
                          </label>
                          <select id="booking-gender" value={gender} onChange={(e) => setGender(e.target.value)} className="field-select">
                            <option value="">Prefer not to say</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="field-label" htmlFor="booking-reason">
                          Reason for visit / symptoms
                        </label>
                        <textarea
                          id="booking-reason"
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          rows={3}
                          placeholder="Briefly describe your symptoms, how long they have lasted and any relevant history…"
                          className="field-textarea"
                          required
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full rounded-2xl"
                      disabled={submitting || stage !== "idle" || !selectedSlot}
                    >
                      {stage === "reserving" ? (
                        "Reserving your slot…"
                      ) : stage === "checkout" ? (
                        "Opening secure checkout…"
                      ) : (
                        <>
                          <CreditCard className="size-4" />
                          Reserve &amp; pay {selectedSlot ? formatMoney(selectedSlot.fee) : formatMoney(doctor.consultationFee)}
                        </>
                      )}
                    </Button>

                    <ul className="space-y-2 text-[11.5px] leading-relaxed text-muted-foreground">
                      <li className="flex gap-2">
                        <Clock className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        Your slot is held exclusively for 30 minutes while you complete payment.
                      </li>
                      <li className="flex gap-2">
                        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        Double-booking is automatically blocked — if another patient takes this slot, you will be asked to
                        choose again.
                      </li>
                      <li className="flex gap-2">
                        <CreditCard className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        Secure sandbox checkout. Failed or cancelled payments release the slot automatically.
                      </li>
                    </ul>
                  </form>
                )}
              </div>
            </div>

            <div className="surface-card p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Where to find us</p>
              <p className="mt-2 font-display text-lg font-semibold leading-tight">{doctor.clinicAffiliation}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                {doctor.address || HOSPITAL.address}
                {doctor.room ? ` · ${doctor.room}` : ""}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={HOSPITAL.mapEmbedUrl.replace("&output=embed", "")}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] font-semibold transition hover:border-primary/40 hover:text-primary"
                >
                  <MapPin className="size-3.5" /> Open in Maps
                </a>
                <a
                  href={`tel:${HOSPITAL.hotline.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] font-semibold transition hover:border-primary/40 hover:text-primary"
                >
                  <Clock className="size-3.5" /> {HOSPITAL.hotline}
                </a>
              </div>
              <Link
                href="/ai-assistant"
                className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-coral/10 px-4 py-3 text-[12.5px] font-bold text-coral transition hover:bg-coral/15"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="size-4" /> Not sure this is the right specialist?
                </span>
                <ChevronRight className="size-4" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
