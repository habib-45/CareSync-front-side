import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  HeartHandshake,
  Layers,
  Lock,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UsersRound,
} from "lucide-react";
import { CtaBand } from "@/components/home/cta-band";
import { StatsStrip } from "@/components/home/stats-strip";
import { Button } from "@/components/ui/button";
import { HOSPITAL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About CareSync",
  description:
    "CareSync is the telehealth and specialist booking platform for Fouad Al-Khateeb Hospital, Cox's Bazar — connecting patients with verified specialists for in-person and online care.",
};

const VALUES = [
  {
    icon: HeartHandshake,
    title: "Care that starts close to home",
    description:
      "Fouad Al-Khateeb Hospital is rooted in Cox's Bazar. CareSync extends that same care team online so patients in Kolatoli, Jhilwanja and beyond can reach specialists without long queues or travel.",
  },
  {
    icon: ShieldCheck,
    title: "Verification before visibility",
    description:
      "No doctor appears in the public directory until a hospital administrator inspects their BMDC registration number and licence document. Badges can be reviewed and revoked at any time.",
  },
  {
    icon: Layers,
    title: "One record across every step",
    description:
      "Appointments, payments, consultation notes, digital prescriptions and reviews live in a single secure record accessible from your role-based dashboard.",
  },
  {
    icon: Sparkles,
    title: "Technology that guides, never guesses",
    description:
      "Our AI Health Assistant helps you find the right department and flags emergency warning signs — then hands you to a verified doctor instead of pretending to be one.",
  },
];

const PLATFORM_FACTS = [
  { label: "Specialist departments", value: "6" },
  { label: "Care delivery modes", value: "OPD + Online" },
  { label: "Languages supported", value: "Bangla · English" },
  { label: "Payment gateways", value: "SSLCommerz · Demo" },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/70">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(115%_95%_at_75%_0%,color-mix(in_oklab,var(--mint)_70%,transparent)_0%,transparent_55%)] dark:bg-[radial-gradient(115%_95%_at_75%_0%,rgba(20,80,70,0.5)_0%,transparent_55%)]" />
          <div className="absolute -left-16 bottom-0 size-72 rounded-full bg-coral/12 blur-3xl" />
          <div className="dot-grid absolute inset-0 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        </div>
        <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow">About CareSync</p>
            <h1 className="mt-3 font-display text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.035em] text-balance sm:text-[3rem]">
              Specialist healthcare for Cox&apos;s Bazar — booked in a few taps.
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
              CareSync is the telehealth and appointment platform built around{" "}
              <strong className="font-semibold text-foreground">Fouad Al-Khateeb Hospital</strong>, Cox&apos;s Bazar. We
              bring the hospital&apos;s specialist OPD online — verified doctors, live availability, secure payments and
              digital prescriptions — so getting expert care is simpler for every family in the district.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button render={<Link href="/doctors" />} size="lg" className="rounded-2xl">
                <Stethoscope className="size-4" /> Find a specialist <ArrowRight className="size-4" />
              </Button>
              <Button render={<Link href="/clinics" />} size="lg" variant="outline" className="rounded-2xl">
                <Building2 className="size-4" /> Explore departments
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] bg-pine p-7 text-white shadow-[var(--shadow-lift)] sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-mint/15 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 left-6 size-44 rounded-full bg-coral/20 blur-3xl" />
              <p className="relative flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-mint">
                <MapPin className="size-3.5" /> Our home
              </p>
              <h2 className="relative mt-3 font-display text-[28px] font-semibold leading-tight tracking-[-0.02em]">
                {HOSPITAL.name}
              </h2>
              <p className="relative mt-1.5 text-[13.5px] leading-relaxed text-white/75">{HOSPITAL.address}</p>
              <div className="relative mt-5 grid gap-2.5 text-[13px]">
                <a
                  href={`tel:${HOSPITAL.hotline.replace(/\s+/g, "")}`}
                  className="flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-2.5 transition hover:bg-white/15"
                >
                  <span className="inline-flex items-center gap-2 font-semibold text-white/80">
                    <PhoneCall className="size-4 text-mint" /> OPD hotline
                  </span>
                  <span className="font-mono text-[12px] font-bold">{HOSPITAL.hotline}</span>
                </a>
                <a
                  href={`tel:${HOSPITAL.emergency.replace(/\s+/g, "")}`}
                  className="flex items-center justify-between rounded-2xl bg-coral px-3.5 py-2.5 transition hover:brightness-105"
                >
                  <span className="inline-flex items-center gap-2 font-semibold text-white/90">
                    <ShieldCheck className="size-4" /> 24/7 Emergency
                  </span>
                  <span className="font-mono text-[12px] font-bold">{HOSPITAL.emergency}</span>
                </a>
              </div>
              <p className="relative mt-5 text-[11.5px] leading-relaxed text-white/55">
                CareSync is an academic full-stack demonstration project. Specialist profiles, ratings and reviews shown
                in the demo dataset are illustrative and affiliated with Fouad Al-Khateeb Hospital, Cox&apos;s Bazar.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="pt-10">
        <StatsStrip />
      </div>

      {/* Story */}
      <section className="section-pad">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Why we built CareSync</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[1.08]">
              The hospital is trusted. Getting an appointment shouldn&apos;t be hard.
            </h2>
          </div>
          <div className="space-y-5 text-[15px] leading-relaxed text-muted-foreground lg:col-span-7">
            <p>
              In Cox&apos;s Bazar, families often travel long distances to see a specialist, wait hours in an OPD queue,
              and carry paper prescriptions that get lost between visits. At the same time, the district&apos;s busy
              consultants juggle phone calls and walk-ins with no simple way to publish real availability.
            </p>
            <p>
              CareSync closes that gap. Patients can search verified specialists at Fouad Al-Khateeb Hospital by
              department, fee, rating or consultation mode, reserve a live slot held exclusively for them, pay securely
              and receive a digital prescription they can download at any time. Doctors get a clean workspace with their
              own schedule, patient queue and practice analytics.
            </p>
            <p>
              Every part of the platform is designed around trust: admin-verified credentials, role-based access, no
              double bookings, transparent fees, and reviews that can only be written by patients who actually completed
              a paid consultation.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-pad border-t border-border/70 bg-secondary/25">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">What guides us</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[1.08]">
              Four principles behind every feature
            </h2>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2">
            {VALUES.map((value) => (
              <article key={value.title} className="surface-card p-6 sm:p-7">
                <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <value.icon className="size-6" />
                </span>
                <h3 className="mt-4 font-display text-[22px] font-semibold tracking-[-0.02em]">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{value.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Platform + roles */}
      <section className="section-pad">
        <div className="container-page grid gap-6 lg:grid-cols-12">
          <div className="surface-card p-6 sm:p-8 lg:col-span-7">
            <p className="eyebrow">The platform</p>
            <h2 className="mt-2.5 font-display text-[28px] font-semibold leading-tight tracking-[-0.02em] sm:text-[32px]">
              Built for three roles, one hospital record
            </h2>
            <div className="mt-5 space-y-4">
              {[
                {
                  icon: UsersRound,
                  title: "Patients",
                  text: "Search and compare specialists, book in-person or online slots, pay securely, download PDF receipts, view e-prescriptions and rebook saved doctors.",
                },
                {
                  icon: Stethoscope,
                  title: "Doctors (Operators)",
                  text: "Publish and manage slots with overlap protection, run the daily patient queue, record attendance and notes, issue digital prescriptions and track earnings analytics.",
                },
                {
                  icon: BadgeCheck,
                  title: "Hospital Administrators",
                  text: "Review doctor credentials, approve or reject applications, toggle badges, manage user roles and suspensions, audit transactions and answer support tickets.",
                },
              ].map((role) => (
                <div key={role.title} className="flex items-start gap-3.5 rounded-2xl bg-secondary/45 p-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <role.icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-[14.5px] font-bold">{role.title}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{role.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="surface-card p-6 sm:p-7">
              <p className="eyebrow">At a glance</p>
              <dl className="mt-4 grid grid-cols-2 gap-3">
                {PLATFORM_FACTS.map((fact) => (
                  <div key={fact.label} className="rounded-2xl border border-border bg-secondary/30 px-4 py-3.5">
                    <dt className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">{fact.label}</dt>
                    <dd className="mt-1 font-display text-lg font-semibold leading-tight">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="surface-card p-6 sm:p-7">
              <span className="grid size-11 place-items-center rounded-2xl bg-coral/12 text-coral">
                <Lock className="size-5" />
              </span>
              <h3 className="mt-3.5 font-display text-xl font-semibold tracking-[-0.02em]">Privacy &amp; safety by default</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                Passwords are hashed, sessions use signed JWTs, every API route enforces role permissions and secrets stay
                in server-side environment variables. Medical emergencies are always routed to the hospital&apos;s 24/7
                emergency line.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="pb-10">
        <CtaBand />
      </div>
    </>
  );
}
