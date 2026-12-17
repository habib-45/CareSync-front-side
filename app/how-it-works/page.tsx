import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileHeart,
  Lock,
  MessageSquareHeart,
  ShieldCheck,
  Star,
  Stethoscope,
  Timer,
} from "lucide-react";
import { ConsultationModes, HowItWorksSteps } from "@/components/how-it-works-steps";
import { CtaBand } from "@/components/home/cta-band";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "See how CareSync works for patients and doctors at Fouad Al-Khateeb Hospital, Cox's Bazar — search, reserve a live slot, pay securely, consult and receive a digital prescription.",
};

const DOCTOR_STEPS = [
  {
    step: "01",
    icon: ClipboardList,
    title: "Register as an operator",
    description:
      "Create a doctor (operator) account with your department, designation, BMDC registration number and licence document link.",
  },
  {
    step: "02",
    icon: BadgeCheck,
    title: "Get verified by the hospital admin",
    description:
      "An administrator inspects your credentials and approves your specialist profile. Approved doctors receive a verification badge and appear in the public directory.",
  },
  {
    step: "03",
    icon: CalendarClock,
    title: "Publish consultation slots",
    description:
      "Open in-person OPD or online video slots in seconds. Doctor, department and hospital affiliation are attached automatically from your session, and overlapping times are rejected.",
  },
  {
    step: "04",
    icon: FileHeart,
    title: "Consult, prescribe & track earnings",
    description:
      "Manage your daily patient queue, mark attendance, advance visits from pending to completed, issue digital prescriptions with PDF downloads and review aggregation-powered analytics.",
  },
];

const TRUST_POINTS = [
  {
    icon: Lock,
    title: "Role-based security",
    description:
      "JWT authentication with server-side role middleware keeps patient records, doctor tools and admin actions strictly separated.",
  },
  {
    icon: Timer,
    title: "Fair slot holds",
    description:
      "When you reserve a slot it is held exclusively for 30 minutes while you pay. Unpaid holds expire automatically and release the slot back to the calendar.",
  },
  {
    icon: CreditCard,
    title: "Transparent payments",
    description:
      "Every checkout creates a payment record with a unique transaction ID, booking reference, gateway, amount, status and timestamp — downloadable as a PDF receipt.",
  },
  {
    icon: Star,
    title: "Verified reviews only",
    description:
      "Only patients with a completed, paid consultation can leave a single review — so ratings reflect real visits.",
  },
];

const FAQS = [
  {
    q: "How do I book a specialist at Fouad Al-Khateeb Hospital?",
    a: "Open Find Specialists, filter by department, fee, mode or search by condition, pick a doctor and choose an available slot. Reserve it, complete payment and your booking is confirmed instantly with a reference like CS-XXXXXX.",
  },
  {
    q: "What happens if I don't pay in time?",
    a: "Your appointment starts as Pending and your slot is held for 30 minutes. If payment isn't completed, the hold expires and the slot is released for other patients. You can pay or cancel any pending booking from your patient dashboard.",
  },
  {
    q: "Can I cancel a confirmed appointment?",
    a: "Patients can self-cancel pending (unpaid) appointments directly. For paid bookings, contact the OPD desk on the hotline with your booking reference so the team can assist with rescheduling or refunds.",
  },
  {
    q: "How do online consultations work?",
    a: "Choose a specialist with Online mode enabled and pick an online slot. After payment, your dashboard shows the confirmed time and the doctor records consultation notes and an e-prescription that you can view and download as a PDF.",
  },
  {
    q: "Is the AI Health Assistant a doctor?",
    a: "No. The assistant gives general guidance — it suggests a department, flags emergency warning signs and matches verified specialists — but it does not diagnose or prescribe. Always consult a licensed physician.",
  },
  {
    q: "How do I become a listed specialist?",
    a: "Register for an Operator (Doctor) account, complete your specialist profile with your department, registration number and licence document, then wait for admin approval. Once approved you can publish slots and appear in the directory.",
  },
  {
    q: "Which payment methods are supported?",
    a: "CareSync supports SSLCommerz (bKash, Nagad, cards and bank) when sandbox/live credentials are configured. In local demo mode a built-in CareSync Sandbox checkout completes the same server-side payment flow so you can test end-to-end.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/70">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(115%_95%_at_20%_0%,color-mix(in_oklab,var(--mint)_70%,transparent)_0%,transparent_55%)] dark:bg-[radial-gradient(115%_95%_at_20%_0%,rgba(20,80,70,0.5)_0%,transparent_55%)]" />
          <div className="absolute -right-16 top-8 size-80 rounded-full bg-coral/12 blur-3xl" />
          <div className="dot-grid absolute inset-0 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        </div>
        <div className="container-page py-12 sm:py-16">
          <p className="eyebrow">How CareSync works</p>
          <h1 className="mt-3 max-w-3xl font-display text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.035em] text-balance sm:text-[3rem]">
            From symptoms to prescription — clear, secure and four steps away.
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            CareSync connects patients in Cox&apos;s Bazar with verified specialists at Fouad Al-Khateeb Hospital. Here is
            exactly what happens at every step, whether you&apos;re booking a visit or practising as a doctor.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button render={<Link href="/doctors" />} size="lg" className="rounded-2xl">
              <Stethoscope className="size-4" /> Find a specialist <ArrowRight className="size-4" />
            </Button>
            <Button render={<Link href="/ai-assistant" />} size="lg" variant="outline" className="rounded-2xl">
              <MessageSquareHeart className="size-4 text-coral" /> Not sure who to see? Ask AI
            </Button>
          </div>
        </div>
      </section>

      {/* Patient steps */}
      <section className="section-pad">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">For patients</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[1.08]">
              Your visit, step by step
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              No queues, no phone tag. Every step is transparent and tracked in your patient dashboard.
            </p>
          </div>
          <div className="mt-9">
            <HowItWorksSteps />
          </div>
        </div>
      </section>

      {/* Consultation modes */}
      <section className="section-pad border-t border-border/70 bg-secondary/25">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">Two ways to consult</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[1.08]">
              Visit the OPD or consult from home
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              Each specialist publishes the modes they offer. Choose whichever fits your day — the fee and confirmation are
              shown before you pay.
            </p>
          </div>
          <div className="mt-9">
            <ConsultationModes />
          </div>
        </div>
      </section>

      {/* Doctor steps */}
      <section className="section-pad">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">For doctors &amp; operators</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[1.08]">
                Run your practice inside the hospital
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                A complete doctor workspace: credential verification, slot management, patient queue, digital prescriptions
                and earnings analytics.
              </p>
            </div>
            <Button render={<Link href="/register" />} variant="outline" className="shrink-0 self-start rounded-full sm:self-auto">
              Register as a doctor <ArrowRight className="size-4" />
            </Button>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2">
            {DOCTOR_STEPS.map((item) => (
              <article key={item.step} className="surface-card relative overflow-hidden p-6 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl bg-coral/12 text-coral">
                    <item.icon className="size-6" />
                  </span>
                  <span className="font-display text-[40px] font-semibold leading-none text-primary/12 dark:text-primary/20">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[22px] font-semibold tracking-[-0.02em]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & safety */}
      <section className="section-pad border-t border-border/70 bg-secondary/25">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">Built on trust</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[1.08]">
              Safeguards working behind every booking
            </h2>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2">
            {TRUST_POINTS.map((point) => (
              <article key={point.title} className="surface-card flex items-start gap-4 p-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <point.icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold tracking-[-0.02em]">{point.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{point.description}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-primary/15 bg-card px-5 py-4 text-[12.5px] font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-primary" /> Admin-verified doctors</span>
            <span className="inline-flex items-center gap-2"><CheckCircle2 className="size-4 text-primary" /> No double bookings</span>
            <span className="inline-flex items-center gap-2"><CalendarPlus className="size-4 text-primary" /> Self-service cancellation on unpaid holds</span>
            <span className="inline-flex items-center gap-2"><FileHeart className="size-4 text-coral" /> Downloadable e-prescriptions</span>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-pad">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <p className="eyebrow">Frequently asked questions</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[1.08]">
                Everything you might be wondering
              </h2>
            </div>
            <div className="mt-9 space-y-3">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group surface-card overflow-hidden px-5 py-1 sm:px-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-[15px] font-bold [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <span className="grid size-7 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition group-open:rotate-45 group-open:border-primary group-open:text-primary">
                      +
                    </span>
                  </summary>
                  <p className="pb-5 text-[13.5px] leading-relaxed text-muted-foreground">{faq.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-7 text-center text-[13px] text-muted-foreground">
              Still need help?{" "}
              <Link href="/contact" className="font-bold text-primary hover:underline">
                Contact the care desk
              </Link>{" "}
              or call the hospital hotline.
            </p>
          </div>
        </div>
      </section>

      <div className="pb-10">
        <CtaBand />
      </div>
    </>
  );
}
