import { History } from "lucide-react";
import type { Stats } from "@/lib/backtest";
import { MIN_SYMBOL_TRADES } from "@/lib/backtest/results";
import type { Locale } from "@/lib/i18n/config";
import { shared } from "@/lib/i18n/messages/shared";
import { cn } from "@/lib/utils";

const pct = (x: number) => `${x >= 0 ? "+" : ""}${x.toFixed(1)}%`;

// How this stock's past buy signals turned out in the backtest.
export function TrackRecord({ symbol, stats, from, lang, className }: { symbol: string; stats?: Stats; from: string; lang: Locale; className?: string }) {
  const t = shared[lang].track;
  if (!stats || stats.n < MIN_SYMBOL_TRADES) {
    return (
      <p className={cn("flex items-center gap-2 text-xs text-muted-foreground", className)}>
        <History className="size-3.5 shrink-0" /> {t.tooFew(symbol)}
      </p>
    );
  }
  const good = stats.avgNetPct > 0;
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 text-sm", className)}>
      <History className="size-4 shrink-0 text-muted-foreground" />
      <span>
        {t.pastSignals(symbol, from.slice(0, 4))} <span className="font-semibold tabular-nums">{t.ofN(Math.round(stats.winRate * stats.n), stats.n)}</span> {t.madeMoney}{" "}
        <span className={cn("font-semibold tabular-nums", good ? "text-success" : "text-destructive")}>{pct(stats.avgNetPct)}</span> {t.perTrade}
      </span>
    </p>
  );
}
