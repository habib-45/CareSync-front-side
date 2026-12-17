"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileText,
  HeadphonesIcon,
  MapPin,
  Search,
  ShieldCheck,
  Video,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { departmentName } from "@/lib/constants";
import { formatDateLong, formatMoney, formatTime } from "@/lib/format";
import { downloadPaymentReceipt } from "@/lib/pdf";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import type { Appointment, Payment } from "@/lib/types";
import { cn } from "@/lib/utils";

type ResultStatus = "success" | "fail" | "cancel";

const CONFIG: Record<
  ResultStatus,
  { icon: typeof CheckCircle2; iconBg: string; eyebrow: string; title: string; description: string; accent: string }
> = {
  success: {
    icon: CheckCircle2,
    iconBg: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    eyebrow: "Payment confirmed",
    title: "Your consultation is confirmed!",
    description:
      "We have recorded your payment and confirmed your appointment. Your booking reference and receipt are ready below and in your dashboard.",
    accent: "text-emerald-600 dark:text-emerald-400",
  },
  fail: {
    icon: XCircle,
    iconBg: "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
    eyebrow: "Payment failed",
    title: "Payment could not be completed",
    description:
      "The payment gateway declined or could not verify this transaction. Your booking was not confirmed and the reserved slot has been released automatically — no money was deducted.",
    accent: "text-rose-600 dark:text-rose-400",
  },
  cancel: {
    icon: XCircle,
    iconBg: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    eyebrow: "Payment cancelled",
    title: "Checkout was cancelled",
    description:
      "You cancelled the payment before it completed. Your slot has been released back to the doctor's schedule and no booking was confirmed.",
    accent: "text-amber-700 dark:text-amber-300",
  },
};

export function PaymentResult({ status }: { status: ResultStatus }) {
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [appointment, setAppointment] = React.useState<Appointment | null>(null);
  const [payment, setPayment] = React.useState<Payment | null>(null);
  const [downloading, setDownloading] = React.useState(false);

  const bookingRef = searchParams.get("booking") || "";
  const txn = searchParams.get("txn") || "";
  const reason = searchParams.get("reason") || "";
  const config = CONFIG[status];
  const Icon = config.icon;

  React.useEffect(() => {
    if (status !== "success" || !user || !bookingRef) return;
    let active = true;
    api<{ appointments: Appointment[]; payments: Payment[] }>("/api/appointments/my")
      .then((res) => {
        if (!active) return;
        const match = res.appointments.find((a) => a.bookingRef === bookingRef);
        if (match) setAppointment(match);
        const pay =
          res.payments.find((p) => p.transactionId === txn) ||
          res.payments.find((p) => p.bookingRef === bookingRef && p.status === "paid") ||
          match?.latestPayment ||
          null;
        if (pay) setPayment(pay);
      })
      .catch(() => {
        // Non-blocking: fall back to query references.
      });
    return () => {
      active = false;
    };
  }, [status, user, bookingRef, txn]);

  const receiptPayment: Payment | null =
    payment ||
    appointment?.latestPayment ||
    (bookingRef || txn
      ? ({
          id: txn,
          _id: txn,
          bookingRef,
          transactionId: txn,
          amount: appointment?.fee || 0,
          currency: "BDT",
          gateway: "demo",
          status: "paid",
          patientName: appointment?.patientName || user?.name || "",
          patient: "",
          doctor: "",
          doctorName: appointment?.doctorName || "",
          department: appointment?.department || "",
          createdAt: new Date().toISOString(),
          paidAt: new Date().toISOString(),
        } as Payment)
      : null);

  const handleDownload = async () => {
    if (!receiptPayment) return;
    setDownloading(true);
    try {
      await downloadPaymentReceipt({
        payment: payment,
        bookingRef: bookingRef || receiptPayment.bookingRef,
        transactionId: txn || receiptPayment.transactionId,
        amount: appointment?.fee ?? receiptPayment.amount,
        doctorName: appointment?.doctorName || receiptPayment.doctorName,
        department: appointment?.department || receiptPayment.department,
        date: appointment?.date,
        startTime: appointment?.startTime,
        endTime: appointment?.endTime,
        mode: appointment?.mode,
        patientName: appointment?.patientName || user?.name,
        status,
      });
      toast.success("Receipt PDF downloaded.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="surface-card overflow-hidden">
          <div
            className={cn(
              "relative border-b border-border px-6 py-10 text-center sm:px-10",
              status === "success" && "bg-emerald-50/60 dark:bg-emerald-500/[0.06]",
              status === "fail" && "bg-rose-50/60 dark:bg-rose-500/[0.06]",
              status === "cancel" && "bg-amber-50/60 dark:bg-amber-500/[0.06]"
            )}
          >
            <span className={cn("mx-auto grid size-16 place-items-center rounded-full", config.iconBg)}>
              <Icon className="size-8" strokeWidth={2.1} />
            </span>
            <p className={cn("mt-4 text-[11px] font-bold uppercase tracking-[0.18em]", config.accent)}>{config.eyebrow}</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[38px] sm:leading-[1.1]">
              {config.title}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{config.description}</p>

            {(bookingRef || txn) && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[12px] font-semibold">
                {bookingRef && (
                  <span className="rounded-full border border-border bg-card px-3 py-1.5">
                    Booking: <strong>{bookingRef}</strong>
                  </span>
                )}
                {txn && (
                  <span className="rounded-full border border-border bg-card px-3 py-1.5">
                    Transaction: <strong>{txn}</strong>
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="p-6 sm:p-8">
            {status === "success" && (
              <>
                {authLoading ? (
                  <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                    <Spinner /> Loading your booking details…
                  </div>
                ) : appointment ? (
                  <div className="rounded-2xl border border-border bg-secondary/35 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-display text-xl font-semibold">Appointment summary</h2>
                      <Badge tone="success">Confirmed · Paid</Badge>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="flex items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                          <CalendarDays className="size-4" />
                        </span>
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Date &amp; time</p>
                          <p className="text-[13.5px] font-bold">{formatDateLong(appointment.date)}</p>
                          <p className="text-[12.5px] text-muted-foreground">
                            {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-coral/12 text-coral">
                          <CreditCard className="size-4" />
                        </span>
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Paid amount</p>
                          <p className="text-[13.5px] font-bold">{formatMoney(appointment.fee)}</p>
                          <p className="text-[12.5px] text-muted-foreground">Including all consultation charges</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                          {appointment.mode === "Online" ? <Video className="size-4" /> : <MapPin className="size-4" />}
                        </span>
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Specialist</p>
                          <p className="text-[13.5px] font-bold">Dr. {appointment.doctorName}</p>
                          <p className="text-[12.5px] text-muted-foreground">
                            {departmentName(appointment.department)} · {appointment.mode}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                          <Clock className="size-4" />
                        </span>
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Patient</p>
                          <p className="text-[13.5px] font-bold">{appointment.patientName}</p>
                          <p className="text-[12.5px] text-muted-foreground">{appointment.patientPhone}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-border bg-secondary/35 p-5 text-[13.5px] leading-relaxed text-muted-foreground">
                    {user
                      ? "Your payment is confirmed. Open your patient dashboard to view the full appointment record, prescription after the visit, and receipt download."
                      : "Your payment is confirmed. Log in with the account you used to book to view the appointment record and download your receipt."}
                  </div>
                )}

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      icon: FileText,
                      title: "Digital prescription",
                      text: "Your doctor's prescription and advice appear in your dashboard after the consultation.",
                    },
                    {
                      icon: MapPin,
                      title: appointment?.mode === "Online" ? "Join from anywhere" : "Visit the OPD",
                      text:
                        appointment?.mode === "Online"
                          ? "Be ready at your consultation time and keep your phone nearby."
                          : "Arrive 10 minutes early with previous reports and your medicine list.",
                    },
                    {
                      icon: ShieldCheck,
                      title: "Secure record",
                      text: "Your booking reference, transaction ID and timestamp are stored permanently.",
                    },
                  ].map((item) => (
                    <div key={item.title} className="rounded-2xl border border-border bg-card p-4">
                      <item.icon className="size-5 text-primary" />
                      <p className="mt-2.5 text-[13px] font-bold">{item.title}</p>
                      <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{item.text}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Button
                    onClick={handleDownload}
                    disabled={downloading || (!bookingRef && !txn && !payment)}
                    size="lg"
                    className="rounded-2xl"
                  >
                    {downloading ? <Spinner /> : <Download className="size-4" />}
                    {downloading ? "Preparing PDF…" : "Download PDF receipt"}
                  </Button>
                  {user ? (
                    <Button render={<Link href="/dashboard/patient" />} variant="outline" size="lg" className="rounded-2xl">
                      Go to my appointments <ArrowRight className="size-4" />
                    </Button>
                  ) : (
                    <Button render={<Link href={`/login?redirect=${encodeURIComponent("/dashboard/patient")}`} />} variant="outline" size="lg" className="rounded-2xl">
                      Log in to view booking <ArrowRight className="size-4" />
                    </Button>
                  )}
                </div>
              </>
            )}

            {status !== "success" && (
              <>
                {reason && (
                  <div className="rounded-2xl border border-border bg-secondary/40 px-4 py-3 text-[12.5px] font-medium text-muted-foreground">
                    Gateway reference: <strong className="text-foreground">{reason.replace(/_/g, " ")}</strong>. If any amount
                    was debited by your bank, it is automatically reversed within 5–7 business days.
                  </div>
                )}

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-[13px] font-bold">What happens to my slot?</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                      The slot was held only for this checkout and has now been released, so other patients can book it.
                      You can reserve any available slot again right away.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-[13px] font-bold">Need help with payment?</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                      Contact the hospital OPD hotline at +880 341 523 100 or send a support ticket — our team replies
                      within one business day.
                    </p>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Button render={<Link href="/doctors" />} size="lg" className="rounded-2xl">
                    <Search className="size-4" /> Book another slot
                  </Button>
                  <Button render={<Link href="/dashboard/patient" />} variant="outline" size="lg" className="rounded-2xl">
                    Go to dashboard
                  </Button>
                  <Button render={<Link href="/contact" />} variant="ghost" size="lg" className="rounded-2xl">
                    <HeadphonesIcon className="size-4" /> Contact support
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>

        <p className="mt-5 text-center text-[11.5px] leading-relaxed text-muted-foreground">
          All payments are processed through a secure sandbox gateway. Transaction references are stored in MongoDB and
          shown in your patient dashboard and admin audit log.
        </p>
      </div>
    </section>
  );
}
