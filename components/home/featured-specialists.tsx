"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { DoctorCard } from "@/components/doctor-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/spinner";
import type { Doctor } from "@/lib/types";

export function FeaturedSpecialists() {
  const [doctors, setDoctors] = React.useState<Doctor[] | null>(null);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    setError("");
    api<{ doctors: Doctor[] }>("/api/doctors/featured?limit=6", { token: null })
      .then((data) => {
        if (active) setDoctors(data.doctors || []);
      })
      .catch((err) => {
        if (!active) return;
        setDoctors([]);
        setError(err instanceof Error ? err.message : "Could not load specialists.");
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  return (
    <section className="relative overflow-hidden bg-secondary/45 py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -left-20 top-10 size-72 rounded-full bg-mint/50 blur-3xl dark:bg-mint/30" />
      <div className="container-page relative">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">Meet your specialists</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[42px] sm:leading-[1.08]">
              Experienced doctors, chosen by patients
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              Each profile below belongs to a consultant practising at Fouad Al-Khateeb Hospital, Cox&apos;s Bazar —
              with verified credentials, clear fees and live slot availability.
            </p>
          </div>
          <Button render={<Link href="/doctors" />} variant="outline" className="shrink-0 self-start rounded-full sm:self-auto" size="lg">
            View all specialists <ArrowRight className="size-4" />
          </Button>
        </div>

        {error && (
          <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm sm:flex-row sm:items-center">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
              <RefreshCw className="size-3.5" /> Try again
            </Button>
          </div>
        )}

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors === null
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="surface-card overflow-hidden p-0">
                  <Skeleton className="aspect-[5/4] w-full rounded-none" />
                  <div className="space-y-3 p-5">
                    <Skeleton className="h-6 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>
              ))
            : doctors.map((doctor) => <DoctorCard key={doctor._id || doctor.id} doctor={doctor} />)}
        </div>

        {doctors !== null && doctors.length === 0 && !error && (
          <p className="mt-10 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No specialists are published yet. Run the seed script on the API to load the demo catalogue.
          </p>
        )}
      </div>
    </section>
  );
}
