"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { departmentMeta } from "@/components/department-meta";
import { DEPARTMENTS } from "@/lib/constants";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { DepartmentInfo } from "@/lib/types";

export function DepartmentsSection({
  heading = "Care for every chapter of life",
  eyebrow = "Departments at Fouad Al-Khateeb Hospital",
  showAllLink = true,
}: {
  heading?: string;
  eyebrow?: string;
  showAllLink?: boolean;
}) {
  const [departments, setDepartments] = React.useState<DepartmentInfo[] | null>(null);

  React.useEffect(() => {
    let active = true;
    api<{ departments: DepartmentInfo[] }>("/api/doctors/departments", { token: null })
      .then((data) => {
        if (active) setDepartments(data.departments);
      })
      .catch(() => {
        if (active) setDepartments([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const list: DepartmentInfo[] =
    departments && departments.length > 0
      ? departments
      : DEPARTMENTS.map((d) => ({ ...d, conditions: [...d.conditions], doctors: 0, avgFee: 0, avgRating: 0, totalReviews: 0 }));

  return (
    <section className="section-pad">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[42px] sm:leading-[1.08]">
              {heading}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              Six specialist departments, one connected care team. Every doctor is verified by our clinical admin before
              appearing in the catalogue.
            </p>
          </div>
          {showAllLink && (
            <Link
              href="/clinics"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-border bg-card px-4 py-2.5 text-[13px] font-bold text-foreground transition hover:border-primary/40 hover:text-primary sm:self-auto"
            >
              Explore clinics &amp; departments <ArrowUpRight className="size-4" />
            </Link>
          )}
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((dept) => {
            const meta = departmentMeta(dept.slug);
            return (
              <Link
                key={dept.slug}
                href={`/doctors?department=${dept.slug}`}
                className="surface-card group relative overflow-hidden p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[var(--shadow-lift)]"
              >
                <div className="flex items-start justify-between">
                  <span className={`grid size-12 place-items-center rounded-2xl ${meta.iconBg} ${meta.accent}`}>
                    <meta.icon className="size-6" />
                  </span>
                  <span className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
                <h3 className="mt-5 font-display text-[22px] font-semibold tracking-[-0.02em]">{dept.name}</h3>
                <p className="mt-0.5 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">{dept.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{meta.blurb}. {dept.description}</p>

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border/80 pt-4 text-xs font-semibold">
                  <span className="text-primary">{dept.doctors > 0 ? `${dept.doctors} specialist${dept.doctors > 1 ? "s" : ""}` : "Specialists available"}</span>
                  {dept.avgFee > 0 && (
                    <span className="text-muted-foreground">From {formatMoney(dept.avgFee)} avg.</span>
                  )}
                  <span className="ml-auto inline-flex items-center gap-1 text-muted-foreground">
                    {meta.highlight}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-6 flex justify-center sm:hidden">
          <Link href="/doctors" className="inline-flex items-center gap-2 text-sm font-bold text-primary">
            Browse all specialists <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
