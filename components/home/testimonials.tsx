import { Quote, Star } from "lucide-react";

const TESTIMONIALS = [
  {
    quote:
      "I booked Dr. Arifur Rahman for my blood pressure review from Kolatoli. The slot was confirmed instantly, the OPD was on time, and the prescription appeared in my phone before I left the hospital.",
    name: "Farhan Chowdhury",
    role: "School teacher · Kolatoli, Cox's Bazar",
    initials: "FC",
    tint: "bg-primary/10 text-primary",
    doctor: "Cardiology",
  },
  {
    quote:
      "My son had a fever for four days. Instead of travelling to the hospital twice, we had an online consultation with Dr. Sadia Islam. She explained exactly when to come in — and he improved by the next evening.",
    name: "Priya Barua",
    role: "Parent · Hotel Motel Zone, Cox's Bazar",
    initials: "PB",
    tint: "bg-coral/15 text-coral",
    doctor: "Pediatrics",
  },
  {
    quote:
      "The AI assistant helped me understand that my migraines needed a neurologist, not just painkillers. Booking Dr. Tanvir Ahmed took two minutes and the digital prescription is saved in my dashboard for follow-up.",
    name: "Jannatul Ferdous",
    role: "Bank officer · Baharchhara, Cox's Bazar",
    initials: "JF",
    tint: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    doctor: "Neurology",
  },
];

export function Testimonials() {
  return (
    <section className="section-pad bg-secondary/40">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center">Patient stories</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-[42px] sm:leading-[1.08]">
            Trusted by families across Cox&apos;s Bazar
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            Real experiences from patients who booked, paid and consulted through CareSync at Fouad Al-Khateeb Hospital.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <figure key={item.name} className="surface-card relative flex flex-col p-7">
              <Quote className="absolute right-6 top-6 size-9 text-primary/10" />
              <div className="flex items-center gap-1 text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-[14.5px] leading-relaxed text-foreground/85">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-border/80 pt-5">
                <span className={`grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold ${item.tint}`}>
                  {item.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{item.name}</p>
                  <p className="truncate text-[11.5px] text-muted-foreground">{item.role}</p>
                </div>
                <span className="ml-auto shrink-0 rounded-full bg-secondary px-2.5 py-1 text-[10.5px] font-bold text-secondary-foreground">
                  {item.doctor}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
