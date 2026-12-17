import Link from "next/link";
import { Clock, Mail, MapPin, PhoneCall, ShieldCheck, Siren } from "lucide-react";
import { Logo } from "@/components/logo";
import { DEPARTMENTS, HOSPITAL } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="relative mt-20 overflow-hidden bg-pine text-white">
      <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-mint/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 size-96 rounded-full bg-coral/10 blur-3xl" />

      <div className="container-page relative grid gap-12 py-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo inverted />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
            CareSync connects patients across Cox&apos;s Bazar with verified specialists at {HOSPITAL.name} — for
            in-person OPD visits and secure online consultations, with digital prescriptions and transparent payment
            records.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-mint">
            <ShieldCheck className="size-4" /> Verified specialists · Secure payments
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-mint">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/70">
            {[
              ["Find Specialists", "/doctors"],
              ["Clinics & Departments", "/clinics"],
              ["How It Works", "/how-it-works"],
              ["AI Health Assistant", "/ai-assistant"],
              ["About CareSync", "/about"],
              ["Contact & Support", "/contact"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="transition hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-mint">Departments</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-white/70">
            {DEPARTMENTS.map((dept) => (
              <li key={dept.slug}>
                <Link href={`/doctors?department=${dept.slug}`} className="transition hover:text-white">
                  {dept.name}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <p className="flex items-center gap-2 text-xs font-bold text-coral">
              <Siren className="size-4" /> 24/7 Emergency
            </p>
            <a href={`tel:${HOSPITAL.emergency.replace(/\s/g, "")}`} className="mt-1.5 block text-lg font-bold tracking-tight">
              {HOSPITAL.emergency}
            </a>
          </div>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-mint">Visit the hospital</h3>
          <ul className="mt-4 space-y-3.5 text-sm text-white/70">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-mint" />
              <span>{HOSPITAL.address}</span>
            </li>
            <li className="flex gap-3">
              <PhoneCall className="mt-0.5 size-4 shrink-0 text-mint" />
              <span>
                <a href={`tel:${HOSPITAL.hotline.replace(/\s/g, "")}`} className="hover:text-white">
                  {HOSPITAL.hotline}
                </a>{" "}
                <span className="text-white/45">(OPD hotline)</span>
              </span>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-mint" />
              <a href={`mailto:${HOSPITAL.supportEmail}`} className="hover:text-white">
                {HOSPITAL.supportEmail}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-mint" />
              <span>OPD: 8:00 AM – 10:00 PM · Emergency: 24/7</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} CareSync · {HOSPITAL.name}, Cox&apos;s Bazar. Academic demonstration project.</p>
          <p>Demo profiles and sample documents are illustrative; not for real clinical use.</p>
        </div>
      </div>
    </footer>
  );
}
