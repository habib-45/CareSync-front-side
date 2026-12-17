import Link from "next/link";
import { ArrowRight, PhoneCall, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HOSPITAL } from "@/lib/constants";

export function CtaBand() {
  return (
    <section className="container-page pb-4">
      <div className="relative overflow-hidden rounded-[2.2rem] border border-primary/15 bg-gradient-to-br from-mint via-card to-sand p-8 sm:p-12 lg:p-16 dark:from-mint/70 dark:via-card dark:to-card">
        <div className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full bg-coral/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 size-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow">Your health can&apos;t wait in a queue</p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-balance sm:text-[40px]">
              Book a verified specialist at Fouad Al-Khateeb Hospital today.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              In-person OPD or secure online consultation — choose a time that works for you, pay securely, and receive
              your prescription digitally.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row">
            <Button render={<Link href="/doctors" />} size="xl" className="rounded-2xl">
              Find a specialist <ArrowRight className="size-4" />
            </Button>
            <Button render={<Link href="/ai-assistant" />} variant="outline" size="xl" className="rounded-2xl bg-card/70">
              <Sparkles className="size-4 text-coral" /> Ask AI Assistant
            </Button>
          </div>
        </div>

        <div className="relative mt-9 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-primary/10 pt-6 text-[13px] font-semibold text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <PhoneCall className="size-4 text-primary" /> OPD hotline:{" "}
            <a href={`tel:${HOSPITAL.hotline.replace(/\s/g, "")}`} className="text-foreground hover:text-primary">
              {HOSPITAL.hotline}
            </a>
          </span>
          <span className="inline-flex items-center gap-2">
            <PhoneCall className="size-4 text-coral" /> 24/7 Emergency:{" "}
            <a href={`tel:${HOSPITAL.emergency.replace(/\s/g, "")}`} className="text-foreground hover:text-primary">
              {HOSPITAL.emergency}
            </a>
          </span>
          <span className="text-muted-foreground/80">{HOSPITAL.address}</span>
        </div>
      </div>
    </section>
  );
}
