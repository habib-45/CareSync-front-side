"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HOSPITAL } from "@/lib/constants";

/**
 * Route-level error boundary. Next.js 16 passes `retry` (not `reset`) to
 * re-render the failed segment after a transient client or server error.
 */
export default function AppError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  React.useEffect(() => {
    console.error("CareSync route error:", error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest || "") : "";
  const detail = process.env.NODE_ENV !== "production" && error instanceof Error ? error.message : "";

  return (
    <section className="container-page flex flex-col items-center py-20 text-center sm:py-28">
      <span className="grid size-16 place-items-center rounded-3xl bg-coral/12 text-coral">
        <AlertTriangle className="size-8" />
      </span>
      <p className="eyebrow mt-6">Something went wrong</p>
      <h1 className="mt-3 max-w-2xl font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.03em] text-balance sm:text-[2.6rem]">
        This screen hit an unexpected snag.
      </h1>
      <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
        Your bookings and payments are safe. Try loading this page again — if the problem continues, contact the care desk
        or use the hospital hotline below.
      </p>
      {(detail || digest) && (
        <p className="mt-4 max-w-xl break-words rounded-2xl border border-border bg-secondary/50 px-4 py-2.5 font-mono text-[11.5px] text-muted-foreground">
          {detail || `Reference: ${digest}`}
        </p>
      )}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button size="lg" className="rounded-2xl" onClick={() => retry()}>
          <RefreshCw className="size-4" /> Try again
        </Button>
        <Button render={<Link href="/" />} size="lg" variant="outline" className="rounded-2xl">
          <Home className="size-4" /> Back to home
        </Button>
        <Button render={<Link href="/doctors" />} size="lg" variant="ghost" className="rounded-2xl">
          <Stethoscope className="size-4 text-coral" /> Find specialists
        </Button>
      </div>
      <p className="mt-8 text-[12.5px] text-muted-foreground">
        Need urgent help? Call{" "}
        <a href={`tel:${HOSPITAL.hotline.replace(/\s+/g, "")}`} className="font-mono font-bold text-primary hover:underline">
          {HOSPITAL.hotline}
        </a>{" "}
        or the 24/7 emergency line{" "}
        <a href={`tel:${HOSPITAL.emergency.replace(/\s+/g, "")}`} className="font-mono font-bold text-coral hover:underline">
          {HOSPITAL.emergency}
        </a>
        .
      </p>
    </section>
  );
}
