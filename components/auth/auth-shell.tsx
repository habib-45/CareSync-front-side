import Link from "next/link";
import { ArrowLeft, BadgeCheck, CalendarCheck, FileHeart, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";
import { HOSPITAL } from "@/lib/constants";

export function AuthShell({
  title,
  subtitle,
  children,
  asideTitle = "Care that keeps up with your life.",
  asideText = "Book verified specialists at Fouad Al-Khateeb Hospital, Cox's Bazar — in person or online — and keep every prescription, receipt and follow-up in one calm place.",
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  asideTitle?: string;
  asideText?: string;
}) {
  return (
    <section className="container-page py-8 sm:py-12 lg:py-16">
      <div className="surface-card grid overflow-hidden lg:grid-cols-12">
        {/* Left brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-pine p-10 text-white lg:col-span-5 lg:flex xl:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-mint/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 size-80 rounded-full bg-coral/20 blur-3xl" />
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-10" />

          <div className="relative">
            <Logo inverted />
            <h2 className="mt-14 font-display text-[38px] font-semibold leading-[1.08] tracking-[-0.03em] text-balance xl:text-[44px]">
              {asideTitle}
            </h2>
            <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-white/70">{asideText}</p>

            <ul className="mt-9 space-y-4">
              {[
                { icon: BadgeCheck, title: "Verified specialists only", text: "Admin-reviewed BMDC credentials and transparent fees." },
                { icon: CalendarCheck, title: "Live slots, zero double-booking", text: "Reserve a real opening and get instant confirmation." },
                { icon: FileHeart, title: "Digital prescriptions & receipts", text: "Every visit, medicine and payment in your dashboard." },
                { icon: ShieldCheck, title: "Secure checkout", text: "SSLCommerz sandbox ready with downloadable PDF invoices." },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-mint">
                    <item.icon className="size-[18px]" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-bold">{item.title}</p>
                    <p className="text-[12px] leading-relaxed text-white/60">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-10 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
            <p className="text-[12.5px] leading-relaxed text-white/75">
              &ldquo;Booking through CareSync was smooth and the consultation started on time. The prescription appeared in
              the app right away.&rdquo;
            </p>
            <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.12em] text-mint">
              Patient review · {HOSPITAL.name}
            </p>
          </div>
        </div>

        {/* Right form panel */}
        <div className="p-6 sm:p-10 lg:col-span-7 xl:p-12">
          <div className="mx-auto w-full max-w-lg">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition hover:text-primary"
            >
              <ArrowLeft className="size-3.5" /> Back to home
            </Link>
            <h1 className="mt-5 font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{title}</h1>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
