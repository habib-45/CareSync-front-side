import Link from "next/link";
import { ArrowRight, Compass, Home, Search, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(110%_90%_at_50%_0%,color-mix(in_oklab,var(--mint)_70%,transparent)_0%,transparent_60%)] dark:bg-[radial-gradient(110%_90%_at_50%_0%,rgba(20,80,70,0.5)_0%,transparent_60%)]" />
        <div className="dot-grid absolute inset-0 opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>
      <div className="container-page flex flex-col items-center py-20 text-center sm:py-28">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-1.5 text-[12px] font-bold text-primary backdrop-blur">
          <Compass className="size-4" /> Error 404 · Page not found
        </span>
        <p className="mt-6 font-display text-[5.5rem] font-semibold leading-none tracking-[-0.05em] text-primary/15 dark:text-primary/25 sm:text-[8rem]">
          404
        </p>
        <h1 className="-mt-3 max-w-2xl font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.03em] text-balance sm:text-[2.75rem]">
          This page has stepped out of the clinic.
        </h1>
        <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
          The link may be broken, or the page may have moved. Let&apos;s get you back to booking care at Fouad Al-Khateeb
          Hospital, Cox&apos;s Bazar.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button render={<Link href="/" />} size="lg" className="rounded-2xl">
            <Home className="size-4" /> Back to home
          </Button>
          <Button render={<Link href="/doctors" />} size="lg" variant="outline" className="rounded-2xl">
            <Search className="size-4" /> Find specialists
          </Button>
          <Button render={<Link href="/ai-assistant" />} size="lg" variant="ghost" className="rounded-2xl">
            <Stethoscope className="size-4 text-coral" /> Ask the AI assistant <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
