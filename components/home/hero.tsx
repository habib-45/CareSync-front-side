"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEPARTMENTS } from "@/lib/constants";

const QUICK_SEARCHES = ["Cardiology", "Migraine", "Child fever", "Skin allergy", "Knee pain"];

// hero page

export function Hero() {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [department, setDepartment] = React.useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (department) params.set("department", department);
    router.push(`/doctors${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const quickSearch = (term: string) => {
    const match = DEPARTMENTS.find((d) => d.name.toLowerCase() === term.toLowerCase());
    const params = new URLSearchParams();
    if (match) params.set("department", match.slug);
    else params.set("search", term);
    router.push(`/doctors?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_10%_0%,color-mix(in_oklab,var(--mint)_65%,transparent)_0%,transparent_55%)] dark:bg-[radial-gradient(120%_90%_at_10%_0%,rgba(20,80,70,0.55)_0%,transparent_55%)]" />
        <div className="absolute -right-24 top-10 size-[460px] rounded-full bg-coral/15 blur-3xl" />
        <div className="absolute -left-24 bottom-0 size-[340px] rounded-full bg-mint-strong/25 blur-3xl" />
        <div className="dot-grid absolute inset-x-0 top-0 h-[420px] opacity-[0.35] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>

      <div className="container-page grid items-center gap-12 pb-16 pt-10 lg:grid-cols-12 lg:gap-8 lg:pb-24 lg:pt-16">
        <motion.div
          className="lg:col-span-7"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-1.5 text-[12px] font-semibold text-primary shadow-[var(--shadow-soft)] backdrop-blur">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            Fouad Al-Khateeb Hospital · Cox&apos;s Bazar
            <span className="hidden text-muted-foreground sm:inline">· OPD &amp; online booking open</span>
          </div>

          <h1 className="mt-6 font-display text-[2.65rem] font-semibold leading-[1.03] tracking-[-0.035em] text-balance sm:text-6xl lg:text-[4.15rem]">
            Specialist care,
            <br />
            close to home —{" "}
            <span className="relative inline-block whitespace-nowrap text-coral">
              one tap away.
              <svg
                className="absolute -bottom-2 left-0 h-3 w-full text-coral/45"
                viewBox="0 0 300 12"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M2 9C68 2 165 1 298 6" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-muted-foreground sm:text-base">
            Book verified specialists at <strong className="font-semibold text-foreground">Fouad Al-Khateeb Hospital</strong> in
            Cox&apos;s Bazar — visit the OPD in person or consult securely from home. Real-time slots, digital
            prescriptions and transparent fees, all in one place.
          </p>

          <form
            onSubmit={submit}
            className="mt-8 flex max-w-2xl flex-col gap-2 rounded-[22px] border border-border/90 bg-card p-2 shadow-[var(--shadow-lift)] sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Doctor, condition or symptom…"
                aria-label="Search doctors, conditions or symptoms"
                className="h-12 w-full rounded-2xl border-0 bg-transparent pl-11 pr-3 text-sm font-medium text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
              />
            </div>
            <div className="hidden h-7 w-px bg-border sm:block" />
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              aria-label="Filter by department"
              className="h-12 rounded-2xl border border-border bg-secondary/50 px-3.5 text-[13px] font-semibold text-foreground focus:border-ring focus:outline-none sm:w-[168px] sm:border-0 sm:bg-transparent"
            >
              <option value="">All departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
            <Button type="submit" size="lg" className="h-12 rounded-2xl px-6">
              <Search className="size-4" /> Search
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[12.5px]">
            <span className="font-semibold text-muted-foreground">Popular:</span>
            {QUICK_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => quickSearch(term)}
                className="rounded-full border border-border bg-card/60 px-3 py-1 font-semibold text-foreground/80 transition hover:border-primary/35 hover:bg-primary/5 hover:text-primary"
              >
                {term}
              </button>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {["arif-rahman", "sadia-islam", "maliha-rahman", "tanvir-ahmed"].map((slug) => (
                  <img
                    key={slug}
                    src={`/images/doctors/${slug}.jpg`}
                    alt=""
                    className="size-9 rounded-full border-2 border-background object-cover object-top"
                  />
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-3.5 fill-current" />
                  ))}
                  <span className="ml-1 text-xs font-bold text-foreground">4.9</span>
                </div>
                <p className="text-[11.5px] text-muted-foreground">from 90+ verified patient reviews</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" /> BMDC-verified specialists
            </div>
          </div>
        </motion.div>

        {/* Hero collage */}
        <motion.div
          className="relative mx-auto h-[480px] w-full max-w-[480px] sm:h-[540px] lg:col-span-5"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="absolute left-1/2 top-1/2 size-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-mint sm:size-[390px] dark:bg-mint/60" />
          <div className="absolute left-1/2 top-1/2 size-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-primary/25 sm:size-[440px]" />

          <div className="absolute right-2 top-6 w-[74%] max-w-[330px] rotate-[1.5deg] overflow-hidden rounded-[2rem] border-[6px] border-card bg-card shadow-[var(--shadow-lift)] sm:right-4">
            <img
              src="/images/consultation.jpg"
              alt="Doctor consulting a patient at Fouad Al-Khateeb Hospital"
              className="aspect-[4/5] w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-pine/90 via-pine/40 to-transparent p-5 pt-16 text-white">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-mint">Now booking</p>
              <p className="mt-1 font-display text-lg font-semibold leading-tight">OPD &amp; online consultations</p>
            </div>
          </div>

          <motion.div
            className="absolute left-0 top-8 z-10 w-[190px] rounded-2xl border border-border/80 bg-card/95 p-3.5 shadow-[var(--shadow-lift)] backdrop-blur sm:left-2 sm:w-[212px]"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <BadgeCheck className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-bold leading-tight">Verified specialist</p>
                <p className="truncate text-[11px] text-muted-foreground">BMDC registration checked</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="absolute bottom-16 right-0 z-10 w-[228px] rounded-2xl border border-border/80 bg-card/95 p-4 shadow-[var(--shadow-lift)] backdrop-blur sm:-right-2"
            animate={{ y: [0, 9, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                <CalendarCheck className="size-3" /> Confirmed
              </span>
              <span className="text-[11px] font-semibold text-muted-foreground">Tomorrow</span>
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <img src="/images/doctors/arif-rahman.jpg" alt="" className="size-10 rounded-full object-cover object-top" />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold">Dr. Arifur Rahman</p>
                <p className="text-[11px] text-muted-foreground">Cardiology · 5:00 PM</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-secondary/70 px-2.5 py-1.5 text-[11px] font-semibold text-secondary-foreground">
              <Video className="size-3.5 text-primary" /> In-person OPD · Room 204
            </div>
          </motion.div>

          <motion.div
            className="absolute bottom-2 left-2 z-10 flex items-center gap-2.5 rounded-2xl border border-border/80 bg-card/95 px-3.5 py-2.5 shadow-[var(--shadow-lift)] backdrop-blur sm:left-6"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
          >
            <span className="grid size-8 place-items-center rounded-full bg-coral/15 text-coral">
              <Sparkles className="size-4" />
            </span>
            <div>
              <p className="text-[12px] font-bold leading-tight">AI Health Assistant</p>
              <p className="text-[10.5px] text-muted-foreground">Not sure who to see? Ask in seconds</p>
            </div>
            <Link href="/ai-assistant" aria-label="Open AI Health Assistant" className="ml-1 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground">
              <ArrowRight className="size-3.5" />
            </Link>
          </motion.div>

          <div className="absolute right-10 top-0 z-10 hidden items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11.5px] font-bold shadow-[var(--shadow-soft)] sm:flex">
            <MapPin className="size-3.5 text-coral" /> Kolatoli, Cox&apos;s Bazar
          </div>
        </motion.div>
      </div>

      <div className="container-page">
        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-border/70 bg-card/70 px-6 py-5 backdrop-blur sm:flex-row sm:px-8">
          <div className="flex items-center gap-3 text-left">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <Stethoscope className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold">Affiliated with Fouad Al-Khateeb Hospital, Cox&apos;s Bazar</p>
              <p className="text-xs text-muted-foreground">Specialist OPD · 24/7 emergency · In-person &amp; telehealth consultations</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-primary" /> Secure checkout
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck className="size-4 text-primary" /> Instant confirmation
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="size-4 text-primary" /> Admin-verified profiles
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
