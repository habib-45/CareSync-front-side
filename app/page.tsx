import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { StatsStrip } from "@/components/home/stats-strip";
import { DepartmentsSection } from "@/components/home/departments-section";
import { FeaturedSpecialists } from "@/components/home/featured-specialists";
import { HowItWorksSteps } from "@/components/how-it-works-steps";
import { AiPromo } from "@/components/home/ai-promo";
import { Testimonials } from "@/components/home/testimonials";
import { CtaBand } from "@/components/home/cta-band";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "CareSync — Book Verified Specialists at Fouad Al-Khateeb Hospital, Cox's Bazar",
  description:
    "Book in-person or online consultations with verified specialists at Fouad Al-Khateeb Hospital, Cox's Bazar. Live slots, secure payments, digital prescriptions and an AI health assistant.",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <StatsStrip />
      <DepartmentsSection />
      <FeaturedSpecialists />

      <section className="section-pad">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">How CareSync works</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[42px] sm:leading-[1.08]">
                From symptoms to prescription in four simple steps
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                No queues, no phone tag. Search a specialist, reserve a live slot, pay securely and walk in — or log in
                from home.
              </p>
            </div>
            <Button render={<Link href="/how-it-works" />} variant="outline" className="shrink-0 self-start rounded-full sm:self-auto">
              See the full journey <ArrowRight className="size-4" />
            </Button>
          </div>
          <div className="mt-10">
            <HowItWorksSteps compact />
          </div>
        </div>
      </section>

      <AiPromo />
      <Testimonials />
      <CtaBand />
    </>
  );
}
