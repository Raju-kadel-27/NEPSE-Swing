import { CalendarCheck, CalendarClock, CalendarX, Flame } from "lucide-react";
import { InfoTip } from "@/components/info-tip";
import type { Locale } from "@/lib/i18n/config";
import { shared } from "@/lib/i18n/messages/shared";
import { shortDay } from "@/lib/market";
import type { Pick } from "@/lib/types";
import { cn } from "@/lib/utils";

const pill = "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1";

// Quarterly results status during the reporting window: published, due soon, or overdue.
export function ResultsBadge({ p, lang, className }: { p: Pick; lang: Locale; className?: string }) {
  const { results: t, glossary: g } = shared[lang];
  const r = p.results;
  if (!r.inSeason || r.status === "unknown") return null;
  const q = r.expected.split(" ")[0];
  if (r.status === "reported") {
    return <span className={cn(pill, "bg-muted text-muted-foreground ring-border", className)}><CalendarCheck className="size-3" />{t.out(q)}</span>;
  }
  if (r.status === "pending") {
    return (
      <span className={cn(pill, "bg-warning/10 text-warning ring-warning/25", className)}>
        <CalendarClock className="size-3" />{t.due(q, shortDay(r.due))}
        <InfoTip text={g.resultsDue} />
      </span>
    );
  }
  return (
    <span className={cn(pill, "bg-destructive/10 text-destructive ring-destructive/20", className)}>
      <CalendarX className="size-3" />{t.overdue(r.latest ?? "")}
      <InfoTip text={g.resultsOverdue} />
    </span>
  );
}

// Quiet accumulation: volume building while the price climbs steadily.
export function AccumulationBadge({ p, lang, className }: { p: Pick; lang: Locale; className?: string }) {
  const { results: t, glossary: g } = shared[lang];
  const a = p.accumulation;
  if (!a) return null;
  return (
    <span className={cn(pill, "bg-primary/10 text-primary ring-primary/25", className)}>
      <Flame className="size-3" />{t.unusual}
      <InfoTip text={`${t.accumulationDetail(a.volRatio, a.ret10Pct, a.upVolPct)} ${g.accumulation}`} />
    </span>
  );
}
