import { signedPct } from "@/lib/format";
import type { Light, MarketHealth } from "@/lib/market-health";
import { cn } from "@/lib/utils";

const TONE: Record<Light, { box: string; on: string; label: string }> = {
  green: { box: "border-success/40 bg-success/5", on: "bg-success shadow-[0_0_12px] shadow-success/60", label: "Green" },
  amber: { box: "border-warning/40 bg-warning/5", on: "bg-warning shadow-[0_0_12px] shadow-warning/60", label: "Amber" },
  red: { box: "border-destructive/40 bg-destructive/5", on: "bg-destructive shadow-[0_0_12px] shadow-destructive/60", label: "Red" },
};

// Vertical red/amber/green lamp; only the current light is lit.
function TrafficLight({ light }: { light: Light }) {
  return (
    <div role="img" aria-label={`${TONE[light].label} light`} className="flex shrink-0 flex-col gap-1.5 rounded-2xl bg-foreground/90 p-2 dark:bg-background">
      {(["red", "amber", "green"] as const).map((l) => (
        <span key={l} className={cn("size-4 rounded-full", l === light ? TONE[l].on : "bg-muted-foreground/30")} />
      ))}
    </div>
  );
}

// Plain-language "should I be buying at all right now?" card.
export function MarketHealthCard({ health, horizonAdj, className }: { health: MarketHealth; horizonAdj: string; className?: string }) {
  const { light, title, advice, facts, pastAvgPct } = health;
  return (
    <section aria-label="Market health today" className={cn("flex gap-4 rounded-2xl border p-4 sm:p-5", TONE[light].box, className)}>
      <TrafficLight light={light} />
      <div className="min-w-0 space-y-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Market health today</p>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="text-sm">{advice}</p>
        {pastAvgPct != null && (
          <p className="text-xs text-muted-foreground">
            In 10 years of data, {horizonAdj} trades started in a market like this averaged{" "}
            <span className={cn("font-semibold tabular-nums", pastAvgPct > 0 ? "text-success" : "text-destructive")}>{signedPct(pastAvgPct, 1)}</span> after costs.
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
