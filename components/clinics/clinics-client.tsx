"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Clock,
  MapPin,
  PhoneCall,
  ShieldAlert,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { DEPARTMENTS, HOSPITAL } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import { departmentMeta } from "@/components/department-meta";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/spinner";
import type { DepartmentInfo, PartnerCenter } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ClinicsResponse {
  success: boolean;
  departments: { slug: string; name: string; doctors: number; avgFee: number }[];
  centers: PartnerCenter[];
}

const FALLBACK_CENTERS: PartnerCenter[] = [
  {
    id: "fakh",
    name: HOSPITAL.name,
    type: "Flagship Hospital Partner",
    address: HOSPITAL.address,
    phone: HOSPITAL.hotline,
    hours: "Outpatient: 8:00 AM – 10:00 PM · Emergency: 24/7",
    services: ["Specialist OPD", "24/7 Emergency", "In-patient care", "Telehealth studio"],
    primary: true,
  },
];

export function ClinicsClient() {
  const [departments, setDepartments] = React.useState<DepartmentInfo[] | null>(null);
  const [centers, setCenters] = React.useState<PartnerCenter[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      api<{ departments: DepartmentInfo[] }>("/api/doctors/departments", { token: null }),
      api<ClinicsResponse>("/api/doctors/clinics", { token: null }),
    ])
      .then(([deptRes, clinicRes]) => {
        if (!active) return;
        setDepartments(deptRes.departments || []);
        setCenters(clinicRes.centers || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(errorMessage(err));
        setDepartments(
          DEPARTMENTS.map((d) => ({
            ...d,
            conditions: [...d.conditions],
            doctors: 0,
            avgFee: 0,
            avgRating: 0,
            totalReviews: 0,
          }))
        );
        setCenters(FALLBACK_CENTERS);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/70">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(115%_95%_at_85%_0%,color-mix(in_oklab,var(--mint)_70%,transparent)_0%,transparent_55%)] dark:bg-[radial-gradient(115%_95%_at_85%_0%,rgba(20,80,70,0.5)_0%,transparent_55%)]" />
          <div className="absolute -left-20 top-10 size-72 rounded-full bg-coral/12 blur-3xl" />
          <div className="dot-grid absolute inset-0 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        </div>
        <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow">Clinics &amp; departments</p>
            <h1 className="mt-3 font-display text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.035em] text-balance sm:text-[3rem]">
              One hospital campus in Cox&apos;s Bazar. Six connected specialties.
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
              Every CareSync specialist is affiliated with{" "}
              <strong className="font-semibold text-foreground">Fouad Al-Khateeb Hospital</strong> on Hospital Road,
              Kolatoli. Explore what each department treats, then jump straight to its verified consultants and live
              slots.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button render={<Link href="/doctors" />} size="lg" className="rounded-2xl">
                <Stethoscope className="size-4" /> Browse all specialists <ArrowRight className="size-4" />
              </Button>
              <Button render={<Link href="/contact" />} size="lg" variant="outline" className="rounded-2xl">
                <MapPin className="size-4" /> Plan your visit
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="surface-card relative overflow-hidden p-6 sm:p-7">
              <div className="flex items-start gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
                  <Building2 className="size-6" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-coral">Flagship care partner</p>
                  <h2 className="mt-1 font-display text-[24px] font-semibold leading-tight tracking-[-0.02em]">
                    {HOSPITAL.name}
                  </h2>
                  <p className="mt-1 text-[12.5px] font-semibold text-muted-foreground">{HOSPITAL.address}</p>
                </div>
              </div>
              <div className="mt-5 grid gap-2.5 text-[12.5px]">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-secondary/50 px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-2 font-semibold text-muted-foreground">
                    <Clock className="size-4 text-primary" /> Outpatient (OPD)
                  </span>
                  <span className="font-bold">8:00 AM – 10:00 PM</span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-secondary/50 px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-2 font-semibold text-muted-foreground">
                    <ShieldAlert className="size-4 text-coral" /> Emergency
                  </span>
                  <span className="font-bold">24 / 7</span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-secondary/50 px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-2 font-semibold text-muted-foreground">
                    <PhoneCall className="size-4 text-primary" /> Hotline
                  </span>
                  <a href={`tel:${HOSPITAL.hotline.replace(/\s+/g, "")}`} className="font-mono text-[12px] font-bold text-primary hover:underline">
                    {HOSPITAL.hotline}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Departments */}
      <section className="section-pad">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">Specialist departments</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[1.08]">
                Explore care by department
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                Doctor counts, average fees and ratings below are calculated live from the hospital&apos;s specialist
                directory.
              </p>
            </div>
          </div>

          {error && (
            <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-[13px] dark:border-amber-500/30 dark:bg-amber-500/10 sm:flex-row sm:items-center">
              <p className="font-semibold text-amber-900 dark:text-amber-200">
                Showing built-in department information — live directory unavailable ({error}).
              </p>
              <Button variant="outline" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
                Retry
              </Button>
            </div>
          )}

          <div className="mt-9 space-y-5">
            {loading && !departments
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="surface-card p-6">
                    <div className="flex items-center gap-4">
                      <Skeleton className="size-14 rounded-2xl" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-6 w-1/3" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    </div>
                  </div>
                ))
              : (departments || []).map((dept, index) => {
                  const meta = departmentMeta(dept.slug);
                  const tags = dept.conditions || [];
                  return (
                    <article
                      key={dept.slug}
                      className={cn(
                        "surface-card group overflow-hidden p-5 transition hover:border-primary/25 hover:shadow-[var(--shadow-lift)] sm:p-7",
                        index === 0 && "border-primary/25"
                      )}
                    >
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
                        <div className="flex min-w-0 flex-1 items-start gap-4">
                          <span className={cn("grid size-14 shrink-0 place-items-center rounded-2xl", meta.iconBg, meta.accent)}>
                            <meta.icon className="size-7" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-[25px] font-semibold leading-tight tracking-[-0.02em]">
                                {dept.name}
                              </h3>
                              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
                                {dept.tagline}
                              </span>
                            </div>
                            <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-muted-foreground">
                              {meta.blurb}. {dept.description}
                            </p>
                            <div className="mt-3.5 flex flex-wrap gap-1.5">
                              {tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-full border border-border bg-secondary/45 px-2.5 py-1 text-[11.5px] font-semibold text-foreground/80"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col gap-3 border-t border-border/80 pt-4 lg:w-[250px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                          <div className="grid grid-cols-3 gap-2 text-center lg:grid-cols-1 lg:gap-2">
                            <div className="rounded-xl bg-secondary/50 px-2 py-2.5 lg:flex lg:items-center lg:justify-between lg:px-3.5 lg:text-left">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground lg:text-[11px]">Doctors</p>
                              <p className="font-display text-lg font-semibold leading-none lg:text-[17px]">{dept.doctors || "—"}</p>
                            </div>
                            <div className="rounded-xl bg-secondary/50 px-2 py-2.5 lg:flex lg:items-center lg:justify-between lg:px-3.5 lg:text-left">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground lg:text-[11px]">Avg. fee</p>
                              <p className="font-display text-lg font-semibold leading-none lg:text-[17px]">
                                {dept.avgFee > 0 ? formatMoney(dept.avgFee) : "—"}
                              </p>
                            </div>
                            <div className="rounded-xl bg-secondary/50 px-2 py-2.5 lg:flex lg:items-center lg:justify-between lg:px-3.5 lg:text-left">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground lg:text-[11px]">Rating</p>
                              <p className="inline-flex items-center justify-center gap-1 font-display text-lg font-semibold leading-none lg:text-[17px]">
                                {dept.avgRating > 0 ? (
                                  <>
                                    <Star className="size-3.5 fill-amber-400 text-amber-400" /> {dept.avgRating.toFixed(1)}
                                  </>
                                ) : (
                                  "—"
                                )}
                              </p>
                            </div>
                          </div>
                          <Button render={<Link href={`/doctors?department=${dept.slug}`} />} className="w-full rounded-xl">
                            View {dept.name} specialists <ArrowUpRight className="size-4" />
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
          </div>
        </div>
      </section>

      {/* Partner centers */}
      <section className="section-pad border-t border-border/70 bg-secondary/25">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">Care network in Cox&apos;s Bazar</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[1.08]">
              Hospital campus &amp; partner services
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              Consultations happen at Fouad Al-Khateeb Hospital, with diagnostics, pharmacy and telehealth support from
              partner services around Kolatoli and Jhilwanja so your care continues smoothly after the visit.
            </p>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2">
            {(loading && centers.length === 0 ? FALLBACK_CENTERS : centers).map((center) => (
              <article
                key={center.id}
                className={cn(
                  "surface-card flex flex-col p-6",
                  center.primary && "border-primary/30 bg-pine text-white"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p
                      className={cn(
                        "text-[10.5px] font-bold uppercase tracking-[0.14em]",
                        center.primary ? "text-mint" : "text-coral"
                      )}
                    >
                      {center.type}
                    </p>
                    <h3 className="mt-1.5 font-display text-[22px] font-semibold leading-tight tracking-[-0.02em]">
                      {center.name}
                    </h3>
                  </div>
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-2xl",
                      center.primary ? "bg-white/10 text-mint" : "bg-primary/10 text-primary"
                    )}
                  >
                    {center.id.includes("telehealth") ? <Video className="size-5" /> : center.primary ? <Building2 className="size-5" /> : <Stethoscope className="size-5" />}
                  </span>
                </div>

                <div className={cn("mt-4 space-y-2 text-[12.5px]", center.primary ? "text-white/80" : "text-muted-foreground")}>
                  <p className="flex items-start gap-2">
                    <MapPin className={cn("mt-0.5 size-3.5 shrink-0", center.primary ? "text-mint" : "text-primary")} />
                    {center.address}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className={cn("size-3.5 shrink-0", center.primary ? "text-mint" : "text-primary")} />
                    {center.hours}
                  </p>
                  <p className="flex items-center gap-2">
                    <PhoneCall className={cn("size-3.5 shrink-0", center.primary ? "text-mint" : "text-primary")} />
                    <a href={`tel:${center.phone.replace(/\s+/g, "")}`} className="font-semibold hover:underline">
                      {center.phone}
                    </a>
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(center.services || []).map((service) => (
                    <span
                      key={service}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                        center.primary
                          ? "border-white/15 bg-white/10 text-white/85"
                          : "border-border bg-secondary/50 text-foreground/80"
                      )}
                    >
                      {service}
                    </span>
                  ))}
                </div>

                <div className={cn("mt-5 flex flex-wrap gap-2 border-t pt-4", center.primary ? "border-white/15" : "border-border/80")}>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(center.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-bold transition",
                      center.primary
                        ? "bg-white text-pine hover:bg-mint"
                        : "border border-border bg-card text-foreground hover:border-primary/35 hover:text-primary"
                    )}
                  >
                    <MapPin className="size-3.5" /> Open in Google Maps
                  </a>
                  {center.primary && (
                    <Link
                      href="/doctors"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-[12.5px] font-bold text-white transition hover:bg-white/20"
                    >
                      Book a specialist <ArrowRight className="size-3.5" />
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
