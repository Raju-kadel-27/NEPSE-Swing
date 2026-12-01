import { InfoTip } from "@/components/info-tip";
import { Sparkline } from "@/components/sparkline";
import { num } from "@/lib/format";
import { type MoneyCondition, TIGHT_RATE } from "@/lib/scoring/money";
import type { Regime } from "@/lib/scoring/regime";
import type { Locale } from "@/lib/i18n/config";
import { home } from "@/lib/i18n/messages/home";
import { cn } from "@/lib/utils";

const REGIME_TONE: Record<Regime, string> = {
  bull: "bg-success/12 text-success ring-success/25",
  neutral: "bg-warning/12 text-warning ring-warning/25",
  bear: "bg-destructive/12 text-destructive ring-destructive/25",
};

function Cell({ label, tip, children, className }: { label: string; tip?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2 p-4", className)}>
      <p className="flex items-center gap-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
        {tip && <InfoTip text={tip} />}
      </p>
      {children}
    </div>
  );
}

// Market overview: our equal-weight index, today's mood (regime + breadth), and how many stocks rose or fell.
export function MarketStrip({ points, last, changePct, up, down, flat, checked, money, lang }: {
  points: number[]; last: { index: number; breadth: number; regime: Regime } | null; changePct: number | null;
  up: number; down: number; flat: number; checked: number; money: MoneyCondition | null; lang: Locale;
}) {
  const t = home[lang].strip;
  const total = up + down + flat || 1;
  const chg = changePct ?? 0;
  return (
    <section aria-label={t.aria} className="grid grid-cols-2 divide-border overflow-hidden rounded-2xl border bg-card lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:divide-x [&>*:nth-child(n+2)]:border-t lg:[&>*:nth-child(n+2)]:border-t-0">
      <Cell label={t.index} tip={t.indexTip} className="col-span-2 lg:col-span-1">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">{last ? num(last.index, 0) : "–"}</p>
            {changePct != null && (
              <p className={cn("text-sm font-medium tabular-nums", chg > 0 ? "text-success" : chg < 0 ? "text-destructive" : "text-muted-foreground")}>
                {chg > 0 ? "+" : ""}{chg.toFixed(2)}% <span className="font-normal text-muted-foreground">{t.today}</span>
              </p>
            )}
          </div>
          <Sparkline points={points} height={44} className="max-w-56" />
        </div>
      </Cell>
      <Cell label={t.mood} tip={t.moodTip(TIGHT_RATE)}>
        {last ? (
          <>
            <span className={cn("inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-sm font-semibold ring-1 ring-inset", REGIME_TONE[last.regime])}>
              {t.regime[last.regime]}
            </span>
            <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground tabular-nums">{Math.round(last.breadth * 100)}%</span> {t.breadth}</p>
            {money && (
              <p className="text-xs text-muted-foreground">
                {t.interbank} <span className={cn("font-medium tabular-nums", money.tight ? "text-destructive" : "text-foreground")}>{money.rate}%</span>
                {money.tight ? t.tight : t.easy}
              </p>
            )}
          </>
        ) : <p className="text-sm text-muted-foreground">{t.noHistory}</p>}
      </Cell>
      <Cell label={t.todayLabel}>
        <p className="text-sm tabular-nums">
          <span className="font-semibold text-success">{t.up(up)}</span>
          <span className="text-muted-foreground"> · </span>
          <span className="font-semibold text-destructive">{t.down(down)}</span>
          {flat > 0 && <span className="text-muted-foreground"> · {t.flat(flat)}</span>}
        </p>
        <div className="flex h-1.5 overflow-hidden rounded-full bg-muted" role="img" aria-label={t.moveAria(up, down, flat)}>
          <div className="bg-success" style={{ width: `${(up / total) * 100}%` }} />
          <div className="bg-muted-foreground/30" style={{ width: `${(flat / total) * 100}%` }} />
          <div className="bg-destructive" style={{ width: `${(down / total) * 100}%` }} />
        </div>
      </Cell>
      <Cell label={t.coverage} className="col-span-2 lg:col-span-1">
        <p className="text-sm"><span className="font-semibold tabular-nums">{checked}</span> <span className="text-muted-foreground">{t.scored}</span></p>
      </Cell>
    </section>
  );
}
