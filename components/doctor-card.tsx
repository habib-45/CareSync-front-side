import Link from "next/link";
import { BadgeCheck, CalendarCheck, MapPin, Star, Video } from "lucide-react";
import { departmentMeta } from "@/components/department-meta";
import { departmentName } from "@/lib/constants";
import { formatMoney, initials } from "@/lib/format";
import { mediaUrl } from "@/lib/api";
import type { Doctor } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DoctorCard({ doctor, className }: { doctor: Doctor; className?: string }) {
  const meta = departmentMeta(doctor.department);
  const avatar = mediaUrl(doctor.avatar || (typeof doctor.user !== "string" ? doctor.user?.avatar : ""));
  const rating = doctor.ratingAvg || 0;

  return (
    <article
      className={cn(
        "surface-card group relative flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[var(--shadow-lift)]",
        className
      )}
    >
      <Link href={`/doctors/${doctor.id || doctor._id}`} className="relative block">
        <div className="relative aspect-[5/4] overflow-hidden bg-secondary">
          {avatar ? (
            <img
              src={avatar}
              alt={`Dr. ${doctor.name}`}
              loading="lazy"
              className="size-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.045]"
            />
          ) : (
            <div className="grid size-full place-items-center bg-gradient-to-br from-mint to-secondary font-display text-4xl font-semibold text-primary">
              {initials(doctor.name)}
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 to-transparent" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {doctor.verificationBadge && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold text-primary shadow-sm backdrop-blur dark:bg-pine/90 dark:text-mint">
                <BadgeCheck className="size-3.5" /> Verified
              </span>
            )}
            {doctor.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-coral px-2.5 py-1 text-[10.5px] font-bold text-white shadow-sm">
                Top rated
              </span>
            )}
          </div>
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-foreground backdrop-blur dark:bg-pine/85 dark:text-white">
            <span className={cn("size-1.5 rounded-full", doctor.onlineAvailable ? "bg-emerald-500" : "bg-amber-500")} />
            {doctor.onlineAvailable && doctor.inPersonAvailable
              ? "Online & In-person"
              : doctor.onlineAvailable
                ? "Online"
                : "In-person"}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link href={`/doctors/${doctor.id || doctor._id}`} className="block">
              <h3 className="truncate font-display text-[19px] font-semibold leading-snug tracking-[-0.015em] transition-colors group-hover:text-primary">
                Dr. {doctor.name}
              </h3>
            </Link>
            <p className="mt-0.5 line-clamp-1 text-[12.5px] font-medium text-muted-foreground">{doctor.designation}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <Star className="size-3.5 fill-current" />
            {rating > 0 ? rating.toFixed(1) : "New"}
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold", meta.iconBg, meta.accent)}>
            <meta.icon className="size-3.5" />
            {departmentName(doctor.department)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-secondary-foreground">
            <CalendarCheck className="size-3.5" /> {doctor.experienceYears} yrs exp
          </span>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-primary/70" />
          <span className="truncate">{doctor.clinicAffiliation || "Fouad Al-Khateeb Hospital, Cox's Bazar"}</span>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-border/80 pt-4">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">Consultation fee</p>
            <p className="mt-0.5 font-display text-xl font-semibold leading-none text-foreground">
              {formatMoney(doctor.consultationFee)}
              <span className="ml-1 font-sans text-[11px] font-medium text-muted-foreground">/ visit</span>
            </p>
          </div>
          <Link
            href={`/doctors/${doctor.id || doctor._id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-[12.5px] font-bold text-primary-foreground transition hover:bg-primary/90"
          >
            {doctor.onlineAvailable ? <Video className="size-3.5" /> : <CalendarCheck className="size-3.5" />}
            Book now
          </Link>
        </div>
      </div>
    </article>
  );
}
