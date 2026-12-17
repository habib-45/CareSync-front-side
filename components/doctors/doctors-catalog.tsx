"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  MapPin,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import { DEPARTMENTS, SORT_OPTIONS, departmentName } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import { departmentMeta } from "@/components/department-meta";
import { DoctorCard } from "@/components/doctor-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/spinner";
import type { Doctor, Pagination } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CatalogResponse {
  success: boolean;
  doctors: Doctor[];
  pagination: Pagination;
  feeRange: { min: number; max: number };
}

const DEFAULTS = {
  search: "",
  department: "",
  mode: "",
  minFee: "",
  maxFee: "",
  location: "",
  minRating: "",
  verified: "",
  sort: "recommended",
  page: "1",
};

type FilterKey = keyof typeof DEFAULTS;

export function DoctorsCatalog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const params = React.useMemo(() => {
    const get = (key: FilterKey) => searchParams.get(key) ?? DEFAULTS[key];
    return {
      search: get("search"),
      department: get("department"),
      mode: get("mode"),
      minFee: get("minFee"),
      maxFee: get("maxFee"),
      location: get("location"),
      minRating: get("minRating"),
      verified: get("verified"),
      sort: get("sort"),
      page: Math.max(1, Number(get("page")) || 1),
    };
  }, [searchParams]);

  const [searchText, setSearchText] = React.useState(params.search);
  const [locationText, setLocationText] = React.useState(params.location);
  const [minFeeText, setMinFeeText] = React.useState(params.minFee);
  const [maxFeeText, setMaxFeeText] = React.useState(params.maxFee);
  const [data, setData] = React.useState<CatalogResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  // Keep local text inputs in sync when the URL changes from outside (header, footer links, back button).
  React.useEffect(() => {
    setSearchText(params.search);
    setLocationText(params.location);
    setMinFeeText(params.minFee);
    setMaxFeeText(params.maxFee);
  }, [params.search, params.location, params.minFee, params.maxFee]);

  const buildHref = React.useCallback(
    (patch: Partial<Record<FilterKey, string>>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        const clean = (value ?? "").trim();
        if (!clean || clean === DEFAULTS[key as FilterKey]) next.delete(key);
        else next.set(key, clean);
      }
      if (resetPage && !("page" in patch)) next.delete("page");
      const qs = next.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [pathname, searchParams]
  );

  const updateFilters = React.useCallback(
    (patch: Partial<Record<FilterKey, string>>, resetPage = true, scroll = false) => {
      router.replace(buildHref(patch, resetPage), { scroll });
    },
    [buildHref, router]
  );

  // Debounced text filters.
  React.useEffect(() => {
    if (searchText.trim() === params.search) return;
    const timer = setTimeout(() => updateFilters({ search: searchText }), 380);
    return () => clearTimeout(timer);
  }, [searchText, params.search, updateFilters]);

  React.useEffect(() => {
    if (locationText.trim() === params.location) return;
    const timer = setTimeout(() => updateFilters({ location: locationText }), 450);
    return () => clearTimeout(timer);
  }, [locationText, params.location, updateFilters]);

  React.useEffect(() => {
    if (minFeeText.trim() === params.minFee && maxFeeText.trim() === params.maxFee) return;
    const timer = setTimeout(() => {
      updateFilters({ minFee: minFeeText, maxFee: maxFeeText });
    }, 500);
    return () => clearTimeout(timer);
  }, [minFeeText, maxFeeText, params.minFee, params.maxFee, updateFilters]);

  // Server-side compound query.
  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const query = new URLSearchParams();
    query.set("page", String(params.page));
    query.set("limit", "9");
    for (const key of ["search", "department", "mode", "minFee", "maxFee", "location", "minRating", "verified", "sort"] as const) {
      if (params[key]) query.set(key, String(params[key]));
    }
    api<CatalogResponse>(`/api/doctors?${query.toString()}`, { token: null })
      .then((res) => {
        if (!active) return;
        setData(res);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load specialists.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params, reloadKey]);

  const activeChips = React.useMemo(() => {
    const chips: { key: FilterKey; label: string }[] = [];
    if (params.search) chips.push({ key: "search", label: `Search: “${params.search}”` });
    if (params.department) chips.push({ key: "department", label: departmentName(params.department) });
    if (params.mode) chips.push({ key: "mode", label: params.mode === "online" ? "Online" : "In-person" });
    if (params.minFee || params.maxFee) {
      chips.push({
        key: "minFee",
        label: `Fee: ${params.minFee ? formatMoney(params.minFee) : "৳0"} – ${params.maxFee ? formatMoney(params.maxFee) : "Any"}`,
      });
    }
    if (params.location) chips.push({ key: "location", label: `Location: ${params.location}` });
    if (params.minRating) chips.push({ key: "minRating", label: `${params.minRating}+ rating` });
    if (params.verified === "true") chips.push({ key: "verified", label: "Verified badge" });
    return chips;
  }, [params]);

  const hasActiveFilters = activeChips.length > 0 || params.sort !== "recommended";
  const doctors = data?.doctors ?? [];
  const pagination = data?.pagination;
  const feeRange = data?.feeRange;

  const clearAll = () => {
    setSearchText("");
    setLocationText("");
    setMinFeeText("");
    setMaxFeeText("");
    router.replace(pathname, { scroll: false });
  };

  const removeChip = (key: FilterKey) => {
    if (key === "minFee") {
      setMinFeeText("");
      setMaxFeeText("");
      updateFilters({ minFee: "", maxFee: "" });
      return;
    }
    if (key === "search") setSearchText("");
    if (key === "location") setLocationText("");
    updateFilters({ [key]: "" });
  };

  const goToPage = (page: number) => {
    updateFilters({ page: String(page) }, false, true);
  };

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <p className="field-label flex items-center gap-1.5">
          <Search className="size-3.5 text-primary" /> Search
        </p>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Doctor, condition, symptom…"
            className="field-input pl-9"
            aria-label="Search specialists"
          />
        </div>
      </div>

      <div>
        <p className="field-label">Department</p>
        <div className="grid gap-1">
          <button
            type="button"
            onClick={() => updateFilters({ department: "" })}
            className={cn(
              "flex items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] font-semibold transition",
              !params.department ? "bg-primary/10 text-primary" : "hover:bg-secondary"
            )}
          >
            All departments
            {data && !params.department && (
              <span className="text-[11px] font-bold text-primary/70">{data.pagination.total}</span>
            )}
          </button>
          {DEPARTMENTS.map((dept) => {
            const meta = departmentMeta(dept.slug);
            const active = params.department === dept.slug;
            return (
              <button
                key={dept.slug}
                type="button"
                onClick={() => updateFilters({ department: active ? "" : dept.slug })}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-semibold transition",
                  active ? "bg-primary/10 text-primary" : "hover:bg-secondary"
                )}
              >
                <meta.icon className={cn("size-4", active ? "text-primary" : "text-muted-foreground")} />
                {dept.name}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="field-label">Consultation mode</p>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-secondary/70 p-1">
          {[
            { value: "", label: "Any" },
            { value: "online", label: "Online" },
            { value: "in-person", label: "In-person" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateFilters({ mode: opt.value })}
              className={cn(
                "rounded-lg px-2 py-1.5 text-[12px] font-bold transition",
                params.mode === opt.value ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <p className="field-label">Consultation fee (BDT)</p>
          {feeRange && feeRange.max > 0 && (
            <span className="mb-1.5 text-[10.5px] font-semibold text-muted-foreground">
              {formatMoney(feeRange.min)} – {formatMoney(feeRange.max)}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={minFeeText}
            onChange={(e) => setMinFeeText(e.target.value)}
            placeholder="Min"
            className="field-input"
            aria-label="Minimum fee"
          />
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={maxFeeText}
            onChange={(e) => setMaxFeeText(e.target.value)}
            placeholder="Max"
            className="field-input"
            aria-label="Maximum fee"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[
            { label: "Under ৳900", min: "", max: "900" },
            { label: "৳900 – ৳1,200", min: "900", max: "1200" },
            { label: "৳1,200+", min: "1200", max: "" },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setMinFeeText(preset.min);
                setMaxFeeText(preset.max);
                updateFilters({ minFee: preset.min, maxFee: preset.max });
              }}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                params.minFee === preset.min && params.maxFee === preset.max
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="field-label flex items-center gap-1.5">
          <MapPin className="size-3.5 text-primary" /> Location / area
        </p>
        <input
          value={locationText}
          onChange={(e) => setLocationText(e.target.value)}
          placeholder="e.g. Cox's Bazar, Kolatoli"
          className="field-input"
          aria-label="Filter by location"
        />
      </div>

      <div>
        <p className="field-label flex items-center gap-1.5">
          <Star className="size-3.5 text-amber-500" /> Minimum rating
        </p>
        <select
          value={params.minRating}
          onChange={(e) => updateFilters({ minRating: e.target.value })}
          className="field-select"
          aria-label="Minimum rating"
        >
          <option value="">Any rating</option>
          <option value="4.8">4.8 & above</option>
          <option value="4.5">4.5 & above</option>
          <option value="4">4.0 & above</option>
          <option value="3">3.0 & above</option>
        </select>
      </div>

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-secondary/40 px-3.5 py-3">
        <span className="text-[13px] font-semibold">Verification badge only</span>
        <input
          type="checkbox"
          checked={params.verified === "true"}
          onChange={(e) => updateFilters({ verified: e.target.checked ? "true" : "" })}
          className="size-4 accent-[var(--primary)]"
        />
      </label>

      {hasActiveFilters && (
        <Button variant="outline" className="w-full rounded-xl" onClick={clearAll}>
          <X className="size-4" /> Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      {/* Page heading band */}
      <section className="relative overflow-hidden border-b border-border/70 bg-secondary/40">
        <div className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-mint/60 blur-3xl dark:bg-mint/30" />
        <div className="container-page relative py-12 sm:py-16">
          <p className="eyebrow">Find specialists</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-balance sm:text-5xl">
            Book a verified specialist at Fouad Al-Khateeb Hospital
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            Filter by department, fee, location, rating or consultation mode. Results update instantly from our live
            specialist directory in Cox&apos;s Bazar.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
            <span className="rounded-full border border-border bg-card px-3 py-1.5">
              {pagination ? `${pagination.total} specialist${pagination.total === 1 ? "" : "s"} found` : "Loading specialists…"}
            </span>
            <span className="rounded-full border border-border bg-card px-3 py-1.5">In-person OPD &amp; online</span>
            <span className="rounded-full border border-border bg-card px-3 py-1.5">All fees in BDT</span>
          </div>
        </div>
      </section>

      <section className="container-page py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Desktop filters */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="surface-card sticky top-24 p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold">
                  <SlidersHorizontal className="size-4 text-primary" /> Refine results
                </h2>
                {hasActiveFilters && (
                  <button type="button" onClick={clearAll} className="text-[11.5px] font-bold text-coral hover:underline">
                    Reset
                  </button>
                )}
              </div>
              {filterPanel}
            </div>
          </aside>

          <div className="lg:col-span-9">
            {/* Toolbar */}
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  className="rounded-xl lg:hidden"
                  onClick={() => setMobileFiltersOpen((v) => !v)}
                >
                  <Filter className="size-4" /> Filters
                  {activeChips.length > 0 && (
                    <span className="grid size-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      {activeChips.length}
                    </span>
                  )}
                </Button>
                <p className="text-sm text-muted-foreground">
                  {loading && !data ? (
                    "Searching…"
                  ) : (
                    <>
                      Showing <strong className="font-bold text-foreground">{doctors.length}</strong> of{" "}
                      <strong className="font-bold text-foreground">{pagination?.total ?? 0}</strong> specialist
                      {(pagination?.total ?? 0) === 1 ? "" : "s"}
                      {pagination && pagination.pages > 1 ? ` · Page ${pagination.page} of ${pagination.pages}` : ""}
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="sort" className="shrink-0 text-xs font-bold text-muted-foreground">
                  Sort by
                </label>
                <select
                  id="sort"
                  value={params.sort}
                  onChange={(e) => updateFilters({ sort: e.target.value })}
                  className="field-select h-10 w-[180px]"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Mobile filter drawer-inline */}
            {mobileFiltersOpen && (
              <div className="surface-card mb-6 p-5 lg:hidden">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-bold">
                    <SlidersHorizontal className="size-4 text-primary" /> Refine results
                  </h2>
                  <button type="button" onClick={() => setMobileFiltersOpen(false)} className="text-xs font-bold text-primary">
                    Done
                  </button>
                </div>
                {filterPanel}
              </div>
            )}

            {/* Active chips */}
            {activeChips.length > 0 && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key + chip.label}
                    type="button"
                    onClick={() => removeChip(chip.key)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5 text-[12px] font-semibold text-primary transition hover:bg-primary/15"
                  >
                    {chip.label}
                    <X className="size-3.5" />
                  </button>
                ))}
                <button type="button" onClick={clearAll} className="text-[12px] font-bold text-coral hover:underline">
                  Clear all
                </button>
              </div>
            )}

            {/* Results */}
            {error && (
              <div className="surface-card flex flex-col items-start justify-between gap-3 border-destructive/25 bg-destructive/5 p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="font-bold text-destructive">We couldn&apos;t load the specialist directory.</p>
                  <p className="mt-1 text-sm text-muted-foreground">{error}</p>
                </div>
                <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
                  <RefreshCw className="size-4" /> Try again
                </Button>
              </div>
            )}

            {loading && !data ? (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="surface-card overflow-hidden">
                    <Skeleton className="aspect-[5/4] w-full rounded-none" />
                    <div className="space-y-3 p-5">
                      <Skeleton className="h-6 w-2/3" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : doctors.length > 0 ? (
              <div className={cn("grid gap-5 transition-opacity md:grid-cols-2 xl:grid-cols-3", loading && "opacity-60")}>
                {doctors.map((doctor) => (
                  <DoctorCard key={doctor._id || doctor.id} doctor={doctor} />
                ))}
              </div>
            ) : (
              !error && (
                <div className="surface-card flex flex-col items-center px-6 py-16 text-center">
                  <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
                    <Search className="size-6" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-semibold">No specialists match those filters</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                    Try widening the fee range, clearing the location or searching for a broader term such as a department
                    name.
                  </p>
                  <Button className="mt-6 rounded-xl" onClick={clearAll}>
                    <X className="size-4" /> Clear filters
                  </Button>
                </div>
              )
            )}

            {/* Pagination */}
            {pagination && pagination.pages > 1 && !error && (
              <div className="mt-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
                <p className="text-xs font-medium text-muted-foreground">
                  Page {pagination.page} of {pagination.pages} · {pagination.total} verified specialists
                </p>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    disabled={!pagination.hasPrev || loading}
                    onClick={() => goToPage(pagination.page - 1)}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                    .filter(
                      (page) =>
                        page === 1 ||
                        page === pagination.pages ||
                        Math.abs(page - pagination.page) <= 1
                    )
                    .map((page, index, list) => (
                      <React.Fragment key={page}>
                        {index > 0 && list[index - 1] !== page - 1 && (
                          <span className="px-1 text-xs text-muted-foreground">…</span>
                        )}
                        <button
                          type="button"
                          onClick={() => goToPage(page)}
                          disabled={loading}
                          className={cn(
                            "grid size-9 place-items-center rounded-xl text-[13px] font-bold transition",
                            page === pagination.page
                              ? "bg-primary text-primary-foreground"
                              : "border border-border bg-card text-foreground hover:border-primary/40"
                          )}
                        >
                          {page}
                        </button>
                      </React.Fragment>
                    ))}
                  <Button
                    variant="outline"
                    size="icon-sm"
                    disabled={!pagination.hasNext || loading}
                    onClick={() => goToPage(pagination.page + 1)}
                    aria-label="Next page"
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
