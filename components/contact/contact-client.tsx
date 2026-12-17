"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquareHeart,
  PhoneCall,
  Send,
  ShieldAlert,
  Ticket,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { HOSPITAL } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { ContactTicket } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ContactResponse {
  success: boolean;
  message: string;
  ticket: ContactTicket;
}

const CATEGORIES = [
  { value: "general", label: "General query" },
  { value: "appointment", label: "Appointment help" },
  { value: "payment", label: "Payment / refund" },
  { value: "technical", label: "Technical issue" },
  { value: "feedback", label: "Feedback" },
] as const;

type Category = (typeof CATEGORIES)[number]["value"];

const FAQS = [
  {
    q: "How quickly will I hear back?",
    a: "The care desk replies within one business day. Every message receives a ticket reference (TKT-XXXXXX) so you can follow up by phone or email.",
  },
  {
    q: "Can I reschedule or cancel a booking?",
    a: "Pending (unpaid) appointments can be cancelled instantly from your patient dashboard. For paid bookings, contact the OPD desk with your booking reference.",
  },
  {
    q: "Do you offer online consultations?",
    a: "Yes. Many specialists at Fouad Al-Khateeb Hospital offer secure online consultations alongside in-person OPD visits — check the mode on each doctor's profile.",
  },
];

export function ContactClient() {
  const { user } = useAuth();

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [category, setCategory] = React.useState<Category>("general");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [prefilled, setPrefilled] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [ticket, setTicket] = React.useState<ContactTicket | null>(null);

  React.useEffect(() => {
    if (!user || prefilled) return;
    setName((prev) => prev || user.name || "");
    setEmail((prev) => prev || user.email || "");
    setPhone((prev) => prev || user.phone || "");
    setPrefilled(true);
  }, [user, prefilled]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (name.trim().length < 2) errors.name = "Please enter your full name (at least 2 characters).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Please enter a valid email address.";
    if (subject.trim().length < 3) errors.subject = "Please enter a subject (at least 3 characters).";
    if (message.trim().length < 10) errors.message = "Please describe your query in at least 10 characters.";
    if (message.trim().length > 2500) errors.message = "Message must be under 2500 characters.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (!validate()) {
      setFormError("Please fix the highlighted fields and try again.");
      return;
    }
    setBusy(true);
    try {
      const res = await api<ContactResponse>("/api/contact", {
        method: "POST",
        body: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
          category,
        },
        token: null,
      });
      setTicket(res.ticket);
      toast.success(res.message || "Support ticket created.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const msg = errorMessage(err);
      setFormError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const resetForm = () => {
    setTicket(null);
    setSubject("");
    setMessage("");
    setCategory("general");
    setFieldErrors({});
    setFormError("");
  };

  return (
    <div>
      {/* Hero band */}
      <section className="relative overflow-hidden border-b border-border/70">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(110%_90%_at_15%_0%,color-mix(in_oklab,var(--mint)_70%,transparent)_0%,transparent_55%)] dark:bg-[radial-gradient(110%_90%_at_15%_0%,rgba(20,80,70,0.5)_0%,transparent_55%)]" />
          <div className="dot-grid absolute inset-0 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        </div>
        <div className="container-page py-12 sm:py-16">
          <p className="eyebrow">Contact &amp; support</p>
          <h1 className="mt-3 max-w-3xl font-display text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.035em] text-balance sm:text-[3rem]">
            We&apos;re here for every question — before, during and after your visit.
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            Reach the Fouad Al-Khateeb Hospital care desk by phone, email or the secure message form below. Every
            message creates a tracked support ticket so nothing gets lost.
          </p>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Form / success */}
          <div className="lg:col-span-7">
            {ticket ? (
              <div className="surface-card overflow-hidden">
                <div className="relative overflow-hidden rounded-t-[inherit] bg-pine px-6 py-8 text-white sm:px-8">
                  <div className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-mint/15 blur-3xl" />
                  <span className="relative grid size-12 place-items-center rounded-2xl bg-mint text-pine">
                    <CheckCircle2 className="size-6" />
                  </span>
                  <h2 className="relative mt-4 font-display text-[28px] font-semibold leading-tight tracking-[-0.02em]">
                    Message received — ticket created
                  </h2>
                  <p className="relative mt-2 max-w-xl text-[14px] leading-relaxed text-white/75">
                    Thank you, {ticket.name.split(" ")[0]}. Our care desk will reply to{" "}
                    <strong className="font-semibold text-white">{ticket.email}</strong> within one business day.
                  </p>
                </div>
                <div className="space-y-5 p-6 sm:p-8">
                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-primary/20 bg-primary/[0.05] p-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Your ticket reference</p>
                      <p className="mt-1 font-mono text-2xl font-bold tracking-wide text-primary">{ticket.ticketRef}</p>
                    </div>
                    <span className="inline-flex items-center gap-2 self-start rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[12px] font-bold text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 sm:self-auto">
                      <Clock className="size-3.5" /> Open · awaiting review
                    </span>
                  </div>

                  <dl className="grid gap-4 text-[13px] sm:grid-cols-2">
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Subject</dt>
                      <dd className="mt-0.5 font-bold">{ticket.subject}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Category</dt>
                      <dd className="mt-0.5 font-semibold capitalize">{ticket.category.replace("-", " ")}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Submitted</dt>
                      <dd className="mt-0.5 font-semibold">{formatDateTime(ticket.createdAt)}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Contact</dt>
                      <dd className="mt-0.5 truncate font-semibold">{ticket.email}{ticket.phone ? ` · ${ticket.phone}` : ""}</dd>
                    </div>
                  </dl>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Your message</p>
                    <p className="mt-1.5 whitespace-pre-line rounded-2xl bg-secondary/45 px-4 py-3.5 text-[13.5px] leading-relaxed text-foreground/85">
                      {ticket.message}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-border pt-5">
                    <Button onClick={resetForm} className="rounded-xl">
                      <Send className="size-4" /> Send another message
                    </Button>
                    <Button render={<Link href="/doctors" />} variant="outline" className="rounded-xl">
                      Browse specialists <ArrowRight className="size-4" />
                    </Button>
                    <Button render={<Link href="/dashboard/patient" />} variant="ghost" className="rounded-xl">
                      Go to my dashboard
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="surface-card p-5 sm:p-8" noValidate>
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-coral/12 text-coral">
                    <MessageSquareHeart className="size-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-[24px] font-semibold leading-tight tracking-[-0.02em]">
                      Send us a message
                    </h2>
                    <p className="text-[12.5px] text-muted-foreground">
                      {user ? `Signed in as ${user.email} — details pre-filled.` : "We reply within one business day."}
                    </p>
                  </div>
                </div>

                {formError && (
                  <div role="alert" className="mt-5 flex items-start gap-2 rounded-2xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-[13px] font-semibold text-destructive">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" /> {formError}
                  </div>
                )}

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor="ct-name">
                      Full name
                    </label>
                    <input
                      id="ct-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={cn("field-input", fieldErrors.name && "border-destructive focus:border-destructive")}
                      placeholder="Your full name"
                      maxLength={80}
                      disabled={busy}
                      aria-invalid={Boolean(fieldErrors.name)}
                    />
                    {fieldErrors.name && <p className="mt-1 text-[11.5px] font-semibold text-destructive">{fieldErrors.name}</p>}
                  </div>
                  <div>
                    <label className="field-label" htmlFor="ct-email">
                      Email address
                    </label>
                    <input
                      id="ct-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={cn("field-input", fieldErrors.email && "border-destructive focus:border-destructive")}
                      placeholder="you@example.com"
                      maxLength={120}
                      disabled={busy}
                      aria-invalid={Boolean(fieldErrors.email)}
                    />
                    {fieldErrors.email && <p className="mt-1 text-[11.5px] font-semibold text-destructive">{fieldErrors.email}</p>}
                  </div>
                  <div>
                    <label className="field-label" htmlFor="ct-phone">
                      Phone <span className="font-normal text-muted-foreground">(optional)</span>
                    </label>
                    <input
                      id="ct-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="field-input"
                      placeholder="+880 1XXX XXXXXX"
                      maxLength={24}
                      disabled={busy}
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="ct-category">
                      What is this about?
                    </label>
                    <select
                      id="ct-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                      className="field-select"
                      disabled={busy}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="field-label" htmlFor="ct-subject">
                      Subject
                    </label>
                    <input
                      id="ct-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className={cn("field-input", fieldErrors.subject && "border-destructive focus:border-destructive")}
                      placeholder="e.g. Need help rescheduling my cardiology appointment"
                      maxLength={140}
                      disabled={busy}
                      aria-invalid={Boolean(fieldErrors.subject)}
                    />
                    {fieldErrors.subject && <p className="mt-1 text-[11.5px] font-semibold text-destructive">{fieldErrors.subject}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="field-label" htmlFor="ct-message">
                      How can we help?
                    </label>
                    <textarea
                      id="ct-message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={6}
                      maxLength={2500}
                      className={cn("field-textarea", fieldErrors.message && "border-destructive focus:border-destructive")}
                      placeholder="Share your booking reference, the doctor or department involved, and as much detail as you can…"
                      disabled={busy}
                      aria-invalid={Boolean(fieldErrors.message)}
                    />
                    <div className="mt-1 flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-destructive">{fieldErrors.message || ""}</span>
                      <span className="text-muted-foreground">{message.length}/2500</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-border pt-5 sm:flex-row sm:items-center">
                  <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-muted-foreground">
                    <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-coral" />
                    Please don&apos;t include sensitive medical reports here. For emergencies call {HOSPITAL.emergency}.
                  </p>
                  <Button type="submit" size="lg" className="w-full shrink-0 rounded-xl sm:w-auto" disabled={busy}>
                    {busy ? <Spinner /> : <Send className="size-4" />}
                    {busy ? "Sending…" : "Submit ticket"}
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-5 lg:col-span-5">
            <section className="surface-card p-5 sm:p-6">
              <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Reach us directly</h2>
              <div className="mt-4 space-y-3">
                <a
                  href={`tel:${HOSPITAL.emergency.replace(/\s+/g, "")}`}
                  className="flex items-center gap-3.5 rounded-2xl bg-coral px-4 py-3.5 text-white transition hover:brightness-105"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15">
                    <ShieldAlert className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white/75">Emergency · 24/7</p>
                    <p className="font-mono text-[15px] font-bold">{HOSPITAL.emergency}</p>
                  </div>
                </a>
                <a
                  href={`tel:${HOSPITAL.hotline.replace(/\s+/g, "")}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-border bg-card px-4 py-3.5 transition hover:border-primary/35"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <PhoneCall className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Hospital hotline</p>
                    <p className="font-mono text-[14px] font-bold">{HOSPITAL.hotline}</p>
                  </div>
                </a>
                <a
                  href={`mailto:${HOSPITAL.supportEmail}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-border bg-card px-4 py-3.5 transition hover:border-primary/35"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Mail className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Care desk email</p>
                    <p className="truncate text-[13.5px] font-bold">{HOSPITAL.supportEmail}</p>
                  </div>
                </a>
                <div className="flex items-start gap-3.5 rounded-2xl border border-border bg-card px-4 py-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <MapPin className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Visit us</p>
                    <p className="text-[13.5px] font-bold leading-snug">{HOSPITAL.name}</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{HOSPITAL.address}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-[12px]">
                <div className="rounded-xl bg-secondary/50 px-3 py-2.5">
                  <p className="flex items-center gap-1.5 font-bold"><Clock className="size-3.5 text-primary" /> OPD hours</p>
                  <p className="mt-1 text-muted-foreground">Sun–Thu · 8:00 AM – 10:00 PM</p>
                </div>
                <div className="rounded-xl bg-secondary/50 px-3 py-2.5">
                  <p className="flex items-center gap-1.5 font-bold"><Ticket className="size-3.5 text-primary" /> Online support</p>
                  <p className="mt-1 text-muted-foreground">Replies within 1 business day</p>
                </div>
              </div>
            </section>

            <section className="surface-card overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-[-0.02em]">Find the hospital</h2>
                  <p className="text-[11.5px] text-muted-foreground">{HOSPITAL.address}</p>
                </div>
                <MapPin className="size-5 shrink-0 text-coral" />
              </div>
              <div className="aspect-[16/11] w-full bg-secondary">
                <iframe
                  title={`Map showing ${HOSPITAL.name}, Cox's Bazar`}
                  src={HOSPITAL.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="size-full border-0"
                  allowFullScreen
                />
              </div>
            </section>

            <section className="surface-card p-5 sm:p-6">
              <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Quick answers</h2>
              <div className="mt-3 divide-y divide-border">
                {FAQS.map((faq) => (
                  <div key={faq.q} className="py-3.5 first:pt-0 last:pb-0">
                    <p className="text-[13px] font-bold">{faq.q}</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{faq.a}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-4 text-[12px] font-bold">
                <Link href="/ai-assistant" className="text-primary hover:underline">Try the AI Health Assistant →</Link>
                <Link href="/how-it-works" className="text-primary hover:underline">How booking works →</Link>
              </div>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}
