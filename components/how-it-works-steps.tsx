import { CalendarCheck, CreditCard, Search, Stethoscope, Video } from "lucide-react";
import { cn } from "@/lib/utils";

export const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Search & compare specialists",
    description:
      "Filter by department, consultation fee, rating, mode or location. Every profile shows qualifications, registration number and real patient reviews.",
    icon: Search,
    details: [
      "Six departments at Fouad Al-Khateeb Hospital",
      "Filter by fee, rating, experience and consultation mode",
      "Verified badge for admin-approved specialists",
    ],
  },
  {
    step: "02",
    title: "Pick a live consultation slot",
    description:
      "See only genuinely available slots published by the doctor. Choose an in-person OPD visit or a secure online consultation that fits your day.",
    icon: CalendarCheck,
    details: [
      "Real-time availability over the next several days",
      "Each slot is reserved exclusively while you pay",
      "Overlap protection prevents double bookings",
    ],
  },
  {
    step: "03",
    title: "Pay securely & get confirmed",
    description:
      "Complete checkout through the payment gateway. Your booking reference, transaction ID and status are recorded instantly and your slot is confirmed.",
    icon: CreditCard,
    details: [
      "SSLCommerz sandbox or built-in demo gateway",
      "Instant confirmation with unique booking reference",
      "Downloadable PDF receipt for every paid visit",
    ],
  },
  {
    step: "04",
    title: "Consult & receive your e-prescription",
    description:
      "Visit the OPD room or join the online consultation. Your doctor records notes and issues a digital prescription that appears in your dashboard right away.",
    icon: Stethoscope,
    details: [
      "Digital prescription with medicines, advice & follow-up",
      "Consultation notes and attachments saved to your record",
      "Leave a verified review after your visit",
    ],
  },
] as const;

export function HowItWorksSteps({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cn("grid gap-5", compact ? "md:grid-cols-2 lg:grid-cols-4" : "lg:grid-cols-2")}>
      {HOW_IT_WORKS_STEPS.map((item, index) => (
        <article
          key={item.step}
          className={cn(
            "surface-card relative overflow-hidden p-6",
            !compact && "sm:p-8"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-[0_12px_24px_-14px_color-mix(in_oklab,var(--primary)_85%,transparent)]">
              <item.icon className="size-[22px]" />
            </span>
            <span className="font-display text-[40px] font-semibold leading-none text-primary/12 dark:text-primary/20">
              {item.step}
            </span>
          </div>
          <h3 className={cn("mt-5 font-display font-semibold tracking-[-0.02em]", compact ? "text-[20px]" : "text-2xl")}>
            {item.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
          {!compact && (
            <ul className="mt-5 space-y-2.5 border-t border-border/80 pt-5">
              {item.details.map((detail) => (
                <li key={detail} className="flex items-start gap-2.5 text-[13.5px] font-medium">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-coral" />
                  {detail}
                </li>
              ))}
            </ul>
          )}
          {compact && index < HOW_IT_WORKS_STEPS.length - 1 && (
            <span className="absolute -right-2 top-1/2 hidden size-4 -translate-y-1/2 rotate-45 border-r border-t border-border bg-background lg:block" />
          )}
        </article>
      ))}
    </div>
  );
}

export function ConsultationModes() {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="surface-card p-6 sm:p-8">
        <span className="grid size-12 place-items-center rounded-2xl bg-coral/12 text-coral">
          <Stethoscope className="size-6" />
        </span>
        <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em]">In-person OPD visit</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          Meet your specialist at Fouad Al-Khateeb Hospital, Kolatoli. Room numbers are shown on your booking and
          confirmation receipt. Arrive 10 minutes early with previous reports and your medicine list.
        </p>
      </div>
      <div className="surface-card p-6 sm:p-8">
        <span className="grid size-12 place-items-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
          <Video className="size-6" />
        </span>
        <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em]">Secure online consultation</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          Consult from home anywhere in Cox&apos;s Bazar or beyond. Your booking dashboard shows the confirmed time,
          and the doctor&apos;s e-prescription and advice appear online immediately after the consultation.
        </p>
      </div>
    </div>
  );
}
