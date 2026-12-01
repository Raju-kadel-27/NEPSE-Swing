import { CalendarClock, Divide, GraduationCap, Megaphone, OctagonX, ShieldCheck, Waves } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { oddsFor } from "@/lib/backtest/results";
import { signedPct } from "@/lib/format";
import { DEFAULT_HORIZON } from "@/lib/horizon";
import { localePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { learn, type LessonId } from "@/lib/i18n/messages/learn";
import { pageMeta } from "@/lib/i18n/meta";
import { getLang } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta(lang, "/learn", learn[lang].meta);
}

const STYLE: { id: LessonId; icon: typeof GraduationCap; tone: string }[] = [
  { id: "t3", icon: CalendarClock, tone: "text-primary" },
  { id: "stop-loss", icon: ShieldCheck, tone: "text-success" },
  { id: "circuits", icon: OctagonX, tone: "text-warning" },
  { id: "tips", icon: Megaphone, tone: "text-destructive" },
  { id: "rights", icon: Divide, tone: "text-primary" },
  { id: "pumps", icon: Waves, tone: "text-destructive" },
];

export default async function LearnPage() {
  const lang = await getLang();
  const t = learn[lang];
  const s = oddsFor(DEFAULT_HORIZON);
  const text = t.lessons({ adj: common[lang].horizonAdj[DEFAULT_HORIZON], wins: Math.round(s.winRate * 10), median: signedPct(s.medianNetPct, 1) });
  const all = STYLE.map((l) => ({ ...l, ...text[l.id] }));
  return (
    <div className="space-y-8">
      <PageHeader icon={GraduationCap} eyebrow={t.eyebrow} title={t.title}>
        <p>{t.intro}</p>
      </PageHeader>

      <nav aria-label={t.navAria} className="flex flex-wrap gap-2 text-sm">
        {all.map((l) => (
          <a key={l.id} href={`#${l.id}`} className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 hover:bg-accent">
            <l.icon className={`size-3.5 ${l.tone}`} /> {l.short}
          </a>
        ))}
      </nav>

      <div className="grid gap-4 lg:grid-cols-2">
        {all.map((l) => (
          <article key={l.id} id={l.id} className="flex scroll-mt-24 flex-col gap-3 rounded-2xl border bg-card p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted"><l.icon className={`size-4 ${l.tone}`} /></span>
              {l.title}
            </h2>
            <ul className="space-y-2 text-sm">
              {l.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
            <p className="mt-auto rounded-lg bg-muted/60 px-3 py-2 text-sm font-medium">{l.takeaway}</p>
          </article>
        ))}
      </div>

      <p className="text-sm">
        {t.gotTip} <Link href={localePath(lang, "/check")} className="font-medium text-primary underline-offset-4 hover:underline">{t.checkFirst}</Link>{t.and}{" "}
        <Link href={localePath(lang, "/risks")} className="font-medium text-primary underline-offset-4 hover:underline">{t.readRisks}</Link>{t.end}
      </p>
    </div>
  );
}
