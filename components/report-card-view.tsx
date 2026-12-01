import { CircleCheck, CircleHelp, CircleX, TriangleAlert } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { simple } from "@/lib/i18n/messages/simple";
import type { Level, ReportCard } from "@/lib/report-card";
import { cn } from "@/lib/utils";

const ICON: Record<Level, { icon: typeof CircleCheck; tone: string }> = {
  good: { icon: CircleCheck, tone: "text-success" },
  warn: { icon: TriangleAlert, tone: "text-warning" },
  bad: { icon: CircleX, tone: "text-destructive" },
  info: { icon: CircleHelp, tone: "text-muted-foreground" },
};

const BOX: Record<ReportCard["level"], string> = {
  good: "border-success/35 bg-success/6",
  warn: "border-warning/40 bg-warning/8",
  bad: "border-destructive/30 bg-destructive/6",
};

// Stock page top: one verdict and five yes/no checks in plain words.
export function ReportCardView({ card, lang, className }: { card: ReportCard; lang: Locale; className?: string }) {
  const t = simple[lang].report;
  const V = ICON[card.level];
  return (
    <section aria-labelledby="report-h" className={cn("animate-rise space-y-4 rounded-3xl border-2 p-5 sm:p-6", BOX[card.level], className)}>
      <div className="space-y-1">
        <p id="report-h" className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{t.title} · {t.sub}</p>
        <p className={cn("flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl", V.tone === "text-warning" ? "text-foreground" : V.tone)}>
          <V.icon className={cn("size-7 shrink-0", V.tone)} /> {card.verdict}
        </p>
        <p className="text-base sm:text-lg">{card.text}</p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {card.checks.map((c, i) => {
          const I = ICON[c.level];
          return (
            <li key={c.key} style={{ animationDelay: `${150 + i * 70}ms` }} className="animate-rise flex gap-3 rounded-2xl bg-background/80 p-3.5 lg:flex-col lg:gap-2">
              <I.icon className={cn("size-6 shrink-0", I.tone)} aria-hidden />
              <div className="min-w-0 space-y-0.5">
                <p className="font-semibold leading-snug">{c.title}</p>
                <p className="text-sm text-muted-foreground">{c.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
