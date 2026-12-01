import { Scale, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { backtestFor, losesOnAverage, oddsFor } from "@/lib/backtest/results";
import { signedPct } from "@/lib/format";
import { daysToExit, type Horizon } from "@/lib/horizon";
import { cn } from "@/lib/utils";

function Fact({ value, label, tone }: { value: string; label: string; tone?: "good" | "bad" }) {
  return (
    <div className="min-w-0">
      <p className={cn("text-xl font-semibold tabular-nums", tone === "good" && "text-success", tone === "bad" && "text-destructive")}>{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

// Plain-language odds of following the picks for this hold period, from the backtest.
export function OddsCard({ horizon, className }: { horizon: Horizon; className?: string }) {
  const s = oddsFor(horizon.key);
  const bt = backtestFor(horizon.key);
  const losing = losesOnAverage(horizon.key);
  const winsOf10 = Math.round(s.winRate * 10);
  const tone = (x: number) => (x > 0 ? "good" : x < 0 ? "bad" : undefined);

  return (
    <section aria-label="The honest odds" className={cn("rounded-2xl border bg-card p-4 sm:p-5", losing && "border-destructive/40 bg-destructive/5", className)}>
      <div className="flex items-start gap-3">
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", losing ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary")}>
          {losing ? <TriangleAlert className="size-4" /> : <Scale className="size-4" />}
        </span>
        <div className="min-w-0 space-y-1">
          <h2 className="font-semibold tracking-tight">
            {losing ? `Warning: ${horizon.adj} trades lost money on average` : "The honest odds: no stock is a sure thing"}
          </h2>
          <p className="text-sm text-muted-foreground">
            We replayed these exact rules on every NEPSE stock from {bt.from.slice(0, 4)} to {bt.to.slice(0, 4)} ({s.n.toLocaleString("en-IN")} trades,
            after fees and tax). For a {horizon.adj} hold:
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Fact value={`${winsOf10} in 10`} label="trades made money" />
        <Fact value={signedPct(s.medianNetPct, 1)} label="the typical trade (half did worse)" tone={tone(s.medianNetPct)} />
        <Fact value={signedPct(s.avgNetPct, 1)} label={s.avgNetPct > 0 && s.avgNetPct > s.medianNetPct ?"the average trade (a few big winners lift it)" : "the average trade"} tone={tone(s.avgNetPct)} />
        <Fact value={`${Math.round(s.stopRate * 100)}%`} label="of trades hit the stop-loss" />
      </div>

      <p className="mt-4 border-t pt-3 text-sm">
        {losing
          ? `Shares can only be sold 3 trading days after you buy, so a ${horizon.adj} trade leaves just ${daysToExit(horizon)} trading day${daysToExit(horizon) === 1 ? "" : "s"} to get out. Pick 2 or 3 months instead. `
          : "Losses are normal and come in streaks. Put only a small part of your money in each stock, always use the stop-loss, and never borrow to invest. "}
        <Link href="/risks" className="font-medium text-primary underline-offset-4 hover:underline">Read the risks</Link>
      </p>
    </section>
  );
}
