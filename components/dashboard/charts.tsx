import { formatMoney, monthLabel } from "@/lib/format";

export interface BarDatum {
  label: string;
  value: number;
  secondary?: number;
  hint?: string;
}

export function BarChart({
  data,
  valueFormatter = (v: number) => String(v),
  height = 180,
  color = "bg-primary",
  secondaryColor = "bg-coral/70",
  showSecondary = false,
}: {
  data: BarDatum[];
  valueFormatter?: (value: number) => string;
  height?: number;
  color?: string;
  secondaryColor?: string;
  showSecondary?: boolean;
}) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.value, d.secondary || 0)));
  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3" style={{ height }}>
        {data.map((item) => {
          const h = Math.round((item.value / max) * 100);
          const h2 = Math.round(((item.secondary || 0) / max) * 100);
          return (
            <div key={item.label} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <div className="relative flex h-full w-full items-end justify-center gap-1">
                <span className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-[10px] font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100 dark:bg-card dark:text-foreground dark:ring-1 dark:ring-border">
                  {item.hint || valueFormatter(item.value)}
                </span>
                {showSecondary && (
                  <div
                    className={`w-2.5 rounded-t-md ${secondaryColor} transition-all sm:w-3`}
                    style={{ height: `${Math.max(h2, item.secondary ? 4 : 0)}%` }}
                  />
                )}
                <div
                  className={`w-4 rounded-t-lg ${color} transition-all duration-500 group-hover:opacity-80 sm:w-6`}
                  style={{ height: `${Math.max(h, item.value > 0 ? 4 : 1.5)}%` }}
                />
              </div>
              <span className="text-[10.5px] font-bold text-muted-foreground">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RevenueTrendChart({
  data,
  currency = true,
}: {
  data: { month: string; value: number; appointments?: number }[];
  currency?: boolean;
}) {
  const chartData: BarDatum[] = data.map((d) => ({
    label: monthLabel(d.month),
    value: d.value,
    hint: `${monthLabel(d.month)}: ${currency ? formatMoney(d.value) : d.value}${d.appointments !== undefined ? ` · ${d.appointments} visits` : ""}`,
  }));
  return (
    <div>
      <BarChart
        data={chartData}
        valueFormatter={(v) => (currency ? formatMoney(v) : String(v))}
        height={190}
      />
    </div>
  );
}

export function HorizontalBreakdown({
  items,
  valueFormatter = (v: number) => String(v),
}: {
  items: { label: string; value: number; hint?: string; tone?: string }[];
  valueFormatter?: (value: number) => string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="space-y-3.5">
      {items.map((item) => (
        <div key={item.label}>
          <div className="flex items-center justify-between gap-3 text-[12.5px]">
            <span className="truncate font-bold">{item.label}</span>
            <span className="shrink-0 font-semibold text-muted-foreground">
              {valueFormatter(item.value)}
              {item.hint ? ` · ${item.hint}` : ""}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
            <div
              className={`h-full rounded-full ${item.tone || "bg-primary"}`}
              style={{ width: `${Math.max(4, Math.round((item.value / max) * 100))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
