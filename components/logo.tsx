import Link from "next/link";
import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/",
  compact = false,
  inverted = false,
  className,
}: {
  href?: string;
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)} aria-label="CareSync home">
      <span
        className={cn(
          "relative grid size-10 shrink-0 place-items-center rounded-[13px] bg-primary text-primary-foreground shadow-[0_10px_20px_-10px_color-mix(in_oklab,var(--primary)_85%,transparent)] transition-transform duration-300 group-hover:-rotate-6",
          inverted && "bg-white/15 text-mint shadow-none ring-1 ring-white/20"
        )}
      >
        <HeartPulse className="size-[21px]" strokeWidth={2.2} />
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-background bg-coral" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display text-[22px] font-semibold tracking-[-0.03em] text-foreground",
              inverted && "text-white"
            )}
          >
            Care<span className="text-coral">Sync</span>
          </span>
          <span
            className={cn(
              "mt-1 text-[9.5px] font-bold uppercase tracking-[0.18em] text-muted-foreground",
              inverted && "text-white/55"
            )}
          >
            Fouad Al-Khateeb Hospital
          </span>
        </span>
      )}
    </Link>
  );
}
