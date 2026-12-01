import { Clock } from "lucide-react";
import Link from "next/link";
import { losesOnAverage } from "@/lib/backtest/results";
import { type Horizon, HORIZON_KEYS, HORIZONS, horizonQuery } from "@/lib/horizon";
import { type Locale, localePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { cn } from "@/lib/utils";

// Segmented "How long will you hold?" control; each option is a plain link that sets ?h=. A red dot marks periods that lost money in the backtest.
// basePath is the English path; the picker adds the language prefix.
export function HorizonPicker({ current, basePath = "/", lang, className }: { current: Horizon; basePath?: string; lang: Locale; className?: string }) {
  const t = common[lang];
  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3", className)}>
      <span className="inline-flex items-center gap-1.5 text-sm font-medium">
        <Clock className="size-4 text-muted-foreground" />
        {t.horizonPicker.question}
      </span>
      <nav aria-label={t.horizonPicker.aria} className="inline-grid grid-cols-6 rounded-lg bg-muted p-1">
        {HORIZON_KEYS.map((k) => {
          const h = HORIZONS[k];
          const active = h.key === current.key;
          const losing = losesOnAverage(k);
          return (
            <Link
              key={k}
              href={localePath(lang, `${basePath}${horizonQuery(h)}`)}
              scroll={false}
              replace
              aria-current={active ? "page" : undefined}
              title={losing ? t.horizonPicker.lostTitle(t.horizonLabel[k]) : t.horizonLabel[k]}
              className={cn(
                "relative rounded-md px-2.5 py-1.5 text-center text-sm font-medium tabular-nums transition-colors sm:px-3",
                active ? "bg-background text-foreground shadow-sm ring-1 ring-foreground/10" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {h.short}
              {losing && <span aria-label={t.horizonPicker.lost} className="absolute top-1 right-1 size-1.5 rounded-full bg-destructive" />}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
