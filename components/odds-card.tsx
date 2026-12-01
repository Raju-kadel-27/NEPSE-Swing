import { Scale, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { backtestFor, losesOnAverage, oddsFor } from "@/lib/backtest/results";
import { signedPct } from "@/lib/format";
import { daysToExit, type Horizon } from "@/lib/horizon";
import { type Locale, localePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { shared } from "@/lib/i18n/messages/shared";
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
export function OddsCard({ horizon, lang, className }: { horizon: Horizon; lang: Locale; className?: string }) {
  const t = shared[lang].odds;
  const adj = common[lang].horizonAdj[horizon.key];
  const s = oddsFor(horizon.key);
  const bt = backtestFor(horizon.key);
  const losing = losesOnAverage(horizon.key);
  const winsOf10 = Math.round(s.winRate * 10);
  const tone = (x: number) => (x > 0 ? "good" : x < 0 ? "bad" : undefined);

  return (
    <section aria-label={t.aria} className={cn("rounded-2xl border bg-card p-4 sm:p-5", losing && "border-destructive/40 bg-destructive/5", className)}>
      <div className="flex items-start gap-3">
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", losing ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary")}>
          {losing ? <TriangleAlert className="size-4" /> : <Scale className="size-4" />}
        </span>
        <div className="min-w-0 space-y-1">
          <h2 className="font-semibold tracking-tight">
            {losing ? t.lostTitle(adj) : t.title}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t.intro(bt.from.slice(0, 4), bt.to.slice(0, 4), s.n.toLocaleString("en-IN"), adj)}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Fact value={t.winsOf10(winsOf10)} label={t.madeMoney} />
        <Fact value={signedPct(s.medianNetPct, 1)} label={t.typical} tone={tone(s.medianNetPct)} />
        <Fact value={signedPct(s.avgNetPct, 1)} label={s.avgNetPct > 0 && s.avgNetPct > s.medianNetPct ? t.averageLifted : t.average} tone={tone(s.avgNetPct)} />
        <Fact value={`${Math.round(s.stopRate * 100)}%`} label={t.hitStop} />
      </div>

      <p className="mt-4 border-t pt-3 text-sm">
        {losing
          ? t.shortWarning(adj, daysToExit(horizon))
          : t.streaks}
        <Link href={localePath(lang, "/risks")} className="font-medium text-primary underline-offset-4 hover:underline">{common[lang].readRisks}</Link>
      </p>
    </section>
  );
}
