import { signedPct } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { simple } from "@/lib/i18n/messages/simple";
import type { Light, MarketHealth } from "@/lib/market-health";
import { cn } from "@/lib/utils";

const TONE: Record<Light, { box: string; dot: string; ink: string }> = {
  green: { box: "border-success/30 bg-success/8", dot: "bg-success text-success", ink: "text-success" },
  amber: { box: "border-warning/40 bg-warning/10", dot: "bg-warning text-warning", ink: "text-foreground" },
  red: { box: "border-destructive/30 bg-destructive/8", dot: "bg-destructive text-destructive", ink: "text-destructive" },
};

// "Is today a good day to buy?": one light, one sentence, and the past odds as ten dots.
export function TodayLight({ health, lang, className }: { health: MarketHealth; lang: Locale; className?: string }) {
  const t = simple[lang].light;
  const tone = TONE[health.light];
  const wins = health.past ? Math.round(health.past.winRate * 10) : null;
  return (
    <section aria-label={t.question} className={cn("animate-rise flex flex-col gap-4 rounded-3xl border p-5 sm:p-7", tone.box, className)}>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{t.question}</p>
      <div className="flex items-center gap-4">
        <span aria-hidden className={cn("animate-glow size-6 shrink-0 rounded-full sm:size-7", tone.dot)} />
        <h1 className={cn("text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl", tone.ink)}>{health.title}</h1>
      </div>
      <p className="max-w-2xl text-base leading-relaxed sm:text-lg">{health.advice}</p>
      {wins != null && health.past && (
        <div className="flex flex-wrap items-center gap-3 self-start rounded-2xl bg-background/70 px-4 py-3">
          <div role="img" aria-label={t.oddsAria(wins)} className="flex gap-1">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={cn("size-2.5 rounded-[3px] sm:size-3", i < wins ? "bg-success" : "bg-muted-foreground/25")} />
            ))}
          </div>
          <p className="text-sm">
            {t.odds(wins)} <span className="text-muted-foreground">{t.typical(signedPct(health.past.medianNetPct, 1))}</span>
          </p>
        </div>
      )}
    </section>
  );
}
