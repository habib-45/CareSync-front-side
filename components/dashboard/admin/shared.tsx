"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Pagination } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PaginationBar({
  pagination,
  onPage,
  busy,
}: {
  pagination: Pagination | null;
  onPage: (page: number) => void;
  busy?: boolean;
}) {
  if (!pagination || pagination.total === 0) return null;
  const from = (pagination.page - 1) * pagination.limit + 1;
  const to = Math.min(pagination.total, pagination.page * pagination.limit);
  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 sm:flex-row">
      <p className="text-[12px] font-semibold text-muted-foreground">
        Showing <span className="text-foreground">{from}</span>–<span className="text-foreground">{to}</span> of{" "}
        <span className="text-foreground">{pagination.total}</span>
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="xs"
          className="rounded-lg"
          disabled={!pagination.hasPrev || busy}
          onClick={() => onPage(pagination.page - 1)}
        >
          <ChevronLeft className="size-3.5" /> Previous
        </Button>
        <span className="min-w-[74px] text-center text-[12px] font-bold">
          Page {pagination.page} / {pagination.pages}
        </span>
        <Button
          variant="outline"
          size="xs"
          className="rounded-lg"
          disabled={!pagination.hasNext || busy}
          onClick={() => onPage(pagination.page + 1)}
        >
          Next <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}

export function FilterChip({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground hover:border-primary/35 hover:text-foreground"
      )}
    >
      {children}
      {typeof count === "number" && (
        <span className={cn("text-[11px]", active ? "text-mint" : "text-muted-foreground/70")}>{count}</span>
      )}
    </button>
  );
}

export function Pill({ label, className }: { label: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold",
        className || "border-border bg-secondary text-secondary-foreground"
      )}
    >
      {label}
    </span>
  );
}
