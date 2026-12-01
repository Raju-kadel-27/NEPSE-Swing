import { signedPct } from "@/lib/format";
import type { Light, MarketHealth } from "@/lib/market-health";
import type { Locale } from "@/lib/i18n/config";
import { home } from "@/lib/i18n/messages/home";
import { cn } from "@/lib/utils";

const TONE: Record<Light, { box: string; on: string }> = {
  green: { box: "border-success/40 bg-success/5", on: "bg-success shadow-[0_0_12px] shadow-success/60" },
  amber: { box: "border-warning/40 bg-warning/5", on: "bg-warning shadow-[0_0_12px] shadow-warning/60" },
  red: { box: "border-destructive/40 bg-destructive/5", on: "bg-destructive shadow-[0_0_12px] shadow-destructive/60" },
};

// Vertical red/amber/green lamp; only the current light is lit.
function TrafficLight({ light, label }: { light: Light; label: string }) {
  return (
    <div role="img" aria-label={label} className="flex shrink-0 flex-col gap-1.5 rounded-2xl bg-foreground/90 p-2 dark:bg-background">
      {(["red", "amber", "green"] as const).map((l) => (
        <span key={l} className={cn("size-4 rounded-full", l === light ? TONE[l].on : "bg-muted-foreground/30")} />
      ))}
    </div>
  );
}

// Plain-language "should I be buying at all right now?" card.
export function MarketHealthCard({ health, horizonAdj, lang, className }: { health: MarketHealth; horizonAdj: string; lang: Locale; className?: string }) {
  const { light, title, advice, facts, pastAvgPct } = health;
  const t = home[lang].health;
  return (
    <section aria-label={t.aria} className={cn("flex gap-4 rounded-2xl border p-4 sm:p-5", TONE[light].box, className)}>
      <TrafficLight light={light} label={t.light[light]} />
      <div className="min-w-0 space-y-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{t.eyebrow}</p>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="text-sm">{advice}</p>
        {pastAvgPct != null && (
          <p className="text-xs text-muted-foreground">
            {t.past(horizonAdj)}{" "}
            <span className={cn("font-semibold tabular-nums", pastAvgPct > 0 ? "text-success" : "text-destructive")}>{signedPct(pastAvgPct, 1)}</span> {t.afterCosts}
          </p>
        )}
        {facts.length > 0 && (
          <ul className="list-disc space-y-0.5 pl-4 text-xs text-muted-foreground">
            {facts.map((f) => <li key={f}>{f}</li>)}
          </ul>
        )}
      </div>
    </section>
  );
}
