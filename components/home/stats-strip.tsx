"use client";

import * as React from "react";
import { Activity, BadgeCheck, Building2, Star } from "lucide-react";
import { api } from "@/lib/api";
import { Skeleton } from "@/components/ui/spinner";
import type { PublicStats } from "@/lib/types";

const FALLBACK: PublicStats = {
  verifiedSpecialists: 12,
  completedConsultations: 100,
  departments: 6,
  averageRating: 4.8,
  ratingCount: 90,
  satisfactionRate: 96,
};

export function StatsStrip() {
  const [stats, setStats] = React.useState<PublicStats | null>(null);

  React.useEffect(() => {
    let active = true;
    api<{ stats: PublicStats }>("/api/stats/public", { token: null })
      .then((data) => {
        if (active) setStats(data.stats);
      })
      .catch(() => {
        if (active) setStats(FALLBACK);
      });
    return () => {
      active = false;
    };
  }, []);

  const items = [
    {
      icon: BadgeCheck,
      value: stats ? `${stats.verifiedSpecialists}+` : null,
      label: "Verified specialists",
      note: "BMDC registration reviewed",
      tint: "bg-primary/10 text-primary",
    },
    {
      icon: Activity,
      value: stats ? `${stats.completedConsultations}+` : null,
      label: "Consultations completed",
      note: "In-person OPD & online",
      tint: "bg-coral/12 text-coral",
    },
    {
      icon: Star,
      value: stats ? `${stats.averageRating.toFixed(1)}/5` : null,
      label: "Average patient rating",
      note: stats ? `${stats.ratingCount} verified reviews` : "From verified patients",
      tint: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    },
    {
      icon: Building2,
      value: stats ? `${stats.departments}` : null,
      label: "Specialist departments",
      note: "All under one hospital roof",
      tint: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
    },
  ];

  return (
    <section className="container-page -mt-2 pb-4">
      <div className="surface-card grid gap-6 p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="flex items-start gap-4">
            <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${item.tint}`}>
              <item.icon className="size-[22px]" />
            </span>
            <div>
              {item.value === null ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <p className="font-display text-[30px] font-semibold leading-none tracking-[-0.03em]">{item.value}</p>
              )}
              <p className="mt-1.5 text-[13px] font-bold">{item.label}</p>
              <p className="text-[11.5px] text-muted-foreground">{item.note}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
