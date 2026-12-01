import { num } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { shared } from "@/lib/i18n/messages/shared";
import { cn } from "@/lib/utils";

// Horizontal ladder from stop to target: red risk area, highlighted buy zone, green upside, and a marker at today's price.
export function ZoneBar({ stop, low, high, target, price, compact, caption = true, lang, className }: {
  stop: number; low: number; high: number; target: number; price: number; compact?: boolean; caption?: boolean; lang: Locale; className?: string;
}) {
  const t = shared[lang].zone;
  const min = Math.min(stop, price) * 0.995;
  const max = Math.max(target, price) * 1.005;
  const at = (v: number) => `${((v - min) / (max - min)) * 100}%`;
  const inZone = price >= low && price <= high;
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="relative h-2 rounded-full bg-muted">
        <div className="absolute inset-y-0 rounded-l-full bg-destructive/25" style={{ left: at(stop), width: `calc(${at(low)} - ${at(stop)})` }} />
        <div className="absolute inset-y-0 bg-success" style={{ left: at(low), width: `calc(${at(high)} - ${at(low)})` }} />
        <div className="absolute inset-y-0 rounded-r-full bg-success/20" style={{ left: at(high), width: `calc(${at(target)} - ${at(high)})` }} />
        <div
          className={cn("absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background shadow", inZone ? "bg-success" : "bg-foreground")}
          style={{ left: at(price) }}
          title={t.lastPrice(num(price))}
        />
      </div>
      {!caption ? null : compact ? (
        <p className="text-xs text-muted-foreground">
          <span className={cn("mr-1 inline-block size-2 rounded-full align-middle", inZone ? "bg-success" : "bg-foreground")} />
          {t.today(num(price))}{inZone ? t.inside : price > high ? t.above : t.below}
        </p>
      ) : (
        <div className="flex flex-wrap justify-between gap-x-3 text-xs tabular-nums text-muted-foreground">
          <span className="text-destructive">{t.stop(num(stop))}</span>
          <span className="font-medium text-success">{t.buy(`${num(low, 0)}–${num(high, 0)}`)}</span>
          <span className="text-success">{t.target(num(target))}</span>
        </div>
      )}
    </div>
  );
}
